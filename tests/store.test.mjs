import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {backupOf,benchmarkTypes,comparable,openStore,validateBackup} from '../src/store.mjs';
import {defaults,recommend,volume,week} from '../src/training.mjs';
import {workoutCsv} from '../src/transfer.mjs';

function adapter(file) {
  const sqlite=new DatabaseSync(file);
  const db={
    close:()=>sqlite.close(),
    execAsync:async sql=>sqlite.exec(sql),
    getFirstAsync:async (sql,args=[])=>sqlite.prepare(sql).get(...args),
    getAllAsync:async sql=>sqlite.prepare(sql).all(),
    runAsync:async (sql,args)=>sqlite.prepare(sql).run(...args),
    async withExclusiveTransactionAsync(fn) {
      sqlite.exec('BEGIN EXCLUSIVE');
      try {await fn(db);sqlite.exec('COMMIT');}
      catch(error){sqlite.exec('ROLLBACK');throw error;}
    },
  };
  return db;
}
const fixture=t=>{
  const dir=mkdtempSync(join(tmpdir(),'forge-db-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return join(dir,'forge.db');
};
const day='2026-12-10';
const profile={kind:'profile',id:'local',day,data:{...defaults}};
const benchmark={kind:'benchmark',id:'b1',day,data:{type:'run',variation:'Outdoor run',distance:1609.344,result:510,notes:''}};
const set={name:'Goblet squat',variation:'',kg:20,reps:12,rir:3,seconds:null,distance:null,rounds:null,intervals:null,form:true,notes:'=unsafe'};
const workout={kind:'workout',id:'w1',day,data:{title:'Training',status:'active',fatigue:'Normal',notes:'',sets:[set]}};
const plan={kind:'plan',id:'0',day,data:week(defaults)[0]};
const measurement={kind:'measurement',id:day,day,data:{kg:78}};

test('benchmarks, workout entries, profile, plan and measurements persist without reseeding',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  assert.deepEqual(await store.list(),[]);
  for(const row of [profile,benchmark,workout,plan,measurement])await store.put(row);
  const expected=await store.list();
  db.close();
  db=adapter(path);store=await openStore(db);
  assert.deepEqual(await store.list(),expected);
  await store.put({...workout,data:{...workout.data,status:'complete',sets:[set,{...set,reps:10}]}});
  db.close();
  db=adapter(path);store=await openStore(db);
  const rows=await store.list();
  assert.equal(rows.length,5);
  assert.equal(rows.find(r=>r.id==='w1').data.sets.length,2);
  assert.equal(rows.find(r=>r.id==='w1').data.status,'complete');
  assert.equal((await db.getFirstAsync('PRAGMA user_version')).user_version,8);
  db.close();
});
test('version-two databases upgrade without losing workouts or any benchmark type',async t=>{
  const path=fixture(t);
  let db=adapter(path);
  await db.execAsync(`CREATE TABLE records (
    kind TEXT NOT NULL CHECK (kind IN ('profile','benchmark','plan','workout','measurement')),
    id TEXT NOT NULL,
    day TEXT NOT NULL,
    payload TEXT NOT NULL CHECK (json_valid(payload)),
    PRIMARY KEY (kind, id)
  );
  CREATE INDEX records_kind_day ON records(kind, day DESC, id DESC);
  PRAGMA user_version=2;`);
  const benchmarks=Object.entries(benchmarkTypes).map(([type,info])=>({
    ...benchmark,id:type,data:{type,distance:info.distance,variation:info.variations[0],result:8,notes:''},
  }));
  for(const r of [workout,...benchmarks])await db.runAsync('INSERT INTO records VALUES (?,?,?,?)',
    [r.kind,r.id,r.day,JSON.stringify(r.data)]);
  db.close();
  db=adapter(path);
  let store=await openStore(db);
  assert.equal((await db.getFirstAsync('PRAGMA user_version')).user_version,8);
  for(const record of [workout,...benchmarks])assert.deepEqual((await store.list()).find(r=>r.id===record.id),record);
  await store.put(schedule);
  await store.put(override);
  const records=await store.list();
  db.close();
  db=adapter(path);
  store=await openStore(db);
  assert.deepEqual(await store.list(),records);
  db.close();
});

const schedule={kind:'schedule',id:'local',day,data:{timeZone:'America/New_York',entries:[
  {type:'training',weekday:0,startMinute:1080,minutes:45},
]}};
const override={kind:'schedule-override',id:'local:2026-12-07',day:'2026-12-07',data:{templateId:'local',entries:[
  {type:'competition',weekday:5,startMinute:null,minutes:null},
]}};

test('schedule backups round-trip, while orphan overrides and malformed inputs are rejected',async t=>{
  const db=adapter(fixture(t));
  t.after(()=>db.close());
  const store=await openStore(db);
  await assert.rejects(store.put(override),/recurring schedule first/);
  await store.restore({format:'forge-mobile',version:1,records:[workout,benchmark]});
  await store.put(schedule);
  await store.put(override);
  const records=await store.list();
  const exported=JSON.parse(JSON.stringify(backupOf(records)));
  assert.equal(exported.version,2);
  await assert.rejects(store.restore({...exported,records:[override]}));
  assert.equal(validateBackup({...exported,version:1}),false);
  await assert.rejects(store.put({...schedule,data:{...schedule.data,timeZone:'Invalid/Zone'}}));
  await assert.rejects(store.put({...override,id:'local:2026-12-08',day:'2026-12-08'}));
  await assert.rejects(store.put({...schedule,data:{...schedule.data,entries:[
    {type:'training',weekday:0,startMinute:1430,minutes:45},
  ]}}));
  assert.deepEqual(await store.list(),records);
  await store.restore({format:'forge-mobile',version:1,records:[]});
  await store.restore(exported);
  assert.deepEqual(await store.list(),records);
  assert.equal(workoutCsv(records,'kg'),workoutCsv([workout],'kg'));
});

test('JSON round trip, invalid restore and interrupted restore preserve the correct records',async t=>{
  const db=adapter(fixture(t));
  const store=await openStore(db);
  t.after(()=>db.close());
  await store.put(profile);
  await store.put(workout);
  const saved=JSON.parse(JSON.stringify(backupOf(await store.list())));
  await store.put(benchmark);
  await assert.rejects(store.restore({format:'forge-mobile',version:1,records:[profile,profile]}));
  assert.equal((await store.list()).length,3);
  await db.execAsync("CREATE TRIGGER interrupt_restore BEFORE INSERT ON records WHEN NEW.kind='workout' BEGIN SELECT RAISE(ABORT,'injected write failure'); END;");
  await assert.rejects(store.restore(saved),/injected write failure/);
  assert.equal((await store.list()).length,3);
  await db.execAsync('DROP TRIGGER interrupt_restore;');
  assert.ok(validateBackup(saved));
  await store.restore(saved);
  assert.deepEqual(await store.list(),saved.records);
  const csv=workoutCsv(saved.records,'kg');
  assert.match(csv,/"20","12","3"/);
  assert.match(csv,/"'=unsafe"/);
});
test('benchmarks compare by exact distance and variation; lifting progression needs good form',()=>{
  assert.ok(comparable(benchmark.data,{...benchmark.data,result:510}));
  assert.ok(!comparable(benchmark.data,{...benchmark.data,variation:'Treadmill run'}));
  assert.ok(!comparable(benchmark.data,{...benchmark.data,distance:1000}));
  const squat=week(defaults)[0].moves[0];
  const session={id:'w',date:day,sets:[set,set],fatigue:'Normal'};
  assert.equal(recommend(squat,[session],'kg').kg,21);
  assert.equal(recommend(squat,[{...session,fatigue:'High'}],'kg').kg,19);
  assert.equal(recommend(squat,[{...session,sets:[set,{...set,form:false}]}],'kg').kg,20);
  assert.equal(volume([set,set]),480);
});

test('active workout timers persist through reopening and backups',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  const timer={kind:'wod',seconds:360,startedAt:1_800_000_000_000};
  const active={...workout,data:{...workout.data,timer}};
  await store.put(active);
  db.close();
  db=adapter(path);
  t.after(()=>db.close());
  store=await openStore(db);
  assert.deepEqual(await store.list(),[active]);
  const backup=backupOf(await store.list());
  await assert.rejects(store.put({...active,data:{...active.data,status:'complete'}}));
  await store.put({...active,data:{...active.data,status:'complete',timer:null}});
  assert.equal((await store.list())[0].data.timer,null);
  await store.restore(backup);
  assert.deepEqual(await store.list(),[active]);
});

test('all appearance options survive profile persistence and JSON restore',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  await store.put(profile);
  for(const theme of ['midnight','stone','graphite']) {
    const expected={...profile,data:{...profile.data,theme}};
    await store.put(expected);
    const snapshot=backupOf(await store.list());
    db.close();
    db=adapter(path);store=await openStore(db);
    assert.deepEqual(await store.list(),[expected]);
    await store.restore({format:'forge-mobile',version:1,records:[profile]});
    assert.deepEqual(await store.list(),[profile]);
    await store.restore(snapshot);
    assert.deepEqual(await store.list(),[expected]);
  }
  await assert.rejects(store.put({...profile,data:{...profile.data,theme:'unknown'}}));
  db.close();
});

test('schedule approval saves only the selected scope and rejects stale previews',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  await store.put(workout);
  const request={scope:'recurring',templateId:'local',timeZone:'America/New_York',day,entries:schedule.data.entries};
  await store.approveSchedule(request);
  await assert.rejects(store.approveSchedule(request),/schedule changed/);
  const expectedTemplate=(await store.list()).find(row=>row.kind==='schedule');
  const weekRequest={...request,scope:'week',targetWeek:override.day,expectedTemplate,entries:override.data.entries};
  await db.execAsync("CREATE TRIGGER abort_override BEFORE INSERT ON records WHEN NEW.kind='schedule-override' BEGIN SELECT RAISE(ABORT,'test failure'); END;");
  await assert.rejects(store.approveSchedule(weekRequest),/test failure/);
  assert.equal((await store.list()).length,2);
  await db.execAsync('DROP TRIGGER abort_override;');
  await store.approveSchedule(weekRequest);
  await assert.rejects(store.approveSchedule(weekRequest),/schedule changed/);
  db.close();
  db=adapter(path);store=await openStore(db);
  const rows=await store.list();
  assert.deepEqual(rows.find(r=>r.kind==='workout'),workout);
  assert.deepEqual(rows.find(r=>r.kind==='schedule'),expectedTemplate);
  assert.deepEqual(rows.find(r=>r.kind==='schedule-override'),override);
  db.close();
});

test('cricket records reopen, retain IDs when edited, and restore with older workouts',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  const cricket={kind:'cricket-profile',id:'local',day,data:{role:'pace'}};
  const session={kind:'bowling-session',id:'practice-1',day,data:{
    type:'practice',deliveries:null,minutes:35,effort:'Hard',recovery:'Tired',notes:'Felt tired after practice',
  }};
  await store.restore({format:'forge-mobile',version:2,records:[workout,schedule,override]});
  await store.put(cricket);
  await store.put(session);
  const edited={...session,data:{...session.data,deliveries:30}};
  await store.put(edited);
  const rows=await store.list();
  const backup=backupOf(rows);
  assert.equal(backup.version,3);
  assert.equal(validateBackup({...backup,version:2}),false);
  assert.equal(rows.filter(x=>x.kind==='bowling-session').length,1);
  db.close();
  db=adapter(path);store=await openStore(db);
  assert.deepEqual(await store.list(),rows);
  await assert.rejects(store.put({...edited,data:{...edited.data,deliveries:-1}}));
  await store.restore({format:'forge-mobile',version:2,records:[workout]});
  await store.restore(JSON.parse(JSON.stringify(backup)));
  assert.deepEqual(await store.list(),rows);
  assert.equal(workoutCsv(rows,'kg'),workoutCsv([workout],'kg'));
  db.close();
});

test('CrossFit attempts reopen and survive JSON restore with the original baseline',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  const {benchmarkConditions}=await import('../src/crossfit.mjs');
  const attempt={kind:'crossfit-attempt',id:'cindy-1',day,data:{
    conditions:benchmarkConditions('cindy','prescribed'),score:{status:'rounds',rounds:4,reps:12},notes:'',
  }};
  await store.put(benchmark);
  await store.put(attempt);
  const expected=await store.list();
  db.close();
  db=adapter(path);store=await openStore(db);
  assert.deepEqual(await store.list(),expected);
  const backup=backupOf(expected);
  assert.equal(backup.version,4);
  await store.restore({format:'forge-mobile',version:2,records:[benchmark]});
  await store.restore(JSON.parse(JSON.stringify(backup)));
  assert.deepEqual(await store.list(),expected);
  db.close();
});

test('editing a lift program preserves logged prescriptions across reopen and restore',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  const {defaultLift,liftWorkout}=await import('../src/lift-program.mjs');
  const initial={...defaultLift,movement:'clean',coached:true,kg:20};
  await store.put({kind:'lift-program',id:'local',day,data:initial});
  const linked={...workout,data:{...workout.data,liftProgram:liftWorkout(initial,20).liftProgram}};
  await store.put(linked);
  await store.put({kind:'lift-program',id:'local',day,data:{...initial,kg:22}});
  const expected=await store.list();
  db.close();
  db=adapter(path);store=await openStore(db);
  assert.equal((await store.list()).find(row=>row.id===linked.id).data.liftProgram.sessionKg,20);
  const backup=backupOf(expected);
  assert.equal(backup.version,5);
  await store.restore({format:'forge-mobile',version:2,records:[benchmark]});
  await store.restore(backup);
  assert.deepEqual(await store.list(),expected);
  db.close();
});

test('daily totals update by calendar date and survive backup and reopening',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  await store.put(workout);
  const activity={kind:'daily-activity',id:day,day,data:{steps:0,activeKcal:null,totalKcal:null,effort:null}};
  await store.put(activity);
  await store.put({...activity,data:{steps:8426,activeKcal:476,totalKcal:2180,effort:7}});
  await assert.rejects(store.put({...activity,id:'another-key'}));
  const rows=await store.list();
  assert.equal(rows.length,2);
  assert.equal(rows.find(row=>row.kind==='daily-activity').data.steps,8426);
  db.close();
  db=adapter(path);store=await openStore(db);
  assert.deepEqual(await store.list(),rows);
  const snapshot=backupOf(rows);
  assert.equal(snapshot.version,6);
  assert.equal(validateBackup({...snapshot,version:5}),false);
  await store.restore({format:'forge-mobile',version:5,records:[workout]});
  await store.restore(JSON.parse(JSON.stringify(snapshot)));
  assert.deepEqual(await store.list(),rows);
  assert.equal(workoutCsv(rows,'kg'),workoutCsv([workout],'kg'));
  db.close();
});

test('planned and actual effort reopen and restore independently from legacy workout history',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  const effortTarget={scope:'session',min:5,max:7};
  const sessionEffort={scope:'session',rating:0,seconds:600,recordedAt:1000};
  const planned={...plan,data:{...plan.data,effortTarget}};
  const rated={...workout,data:{...workout.data,status:'complete',effortTarget,sessionEffort}};
  await store.put(planned);
  await assert.rejects(store.put({...rated,data:{...rated.data,status:'active'}}));
  await store.put(rated);
  const rows=await store.list();
  db.close();
  db=adapter(path);store=await openStore(db);
  assert.deepEqual(await store.list(),rows);
  const backup=backupOf(rows);
  assert.equal(backup.version,7);
  assert.equal(validateBackup({...backup,version:6}),false);
  await store.restore({format:'forge-mobile',version:6,records:[workout]});
  await store.restore(JSON.parse(JSON.stringify(backup)));
  assert.deepEqual(await store.list(),rows);
  db.close();
});

test('scoped effort preserves separate ratings and prescriptions across SQLite reopen and backup restore',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  const metcon={rating:0,seconds:600,recordedAt:1000};
  const session={rating:null,seconds:2400,recordedAt:2000};
  const data={...workout.data,status:'complete',conditioning:{title:'Circuit',text:'Three rounds',minutes:12},
    actualEffort:{metcon,session},plannedEffort:{metcon:{min:6,max:7},session:{min:5,max:6}}};
  const rated={...workout,data};

  await assert.rejects(store.put({...rated,data:{...data,conditioning:null}}));
  await assert.rejects(store.put({...rated,data:{...data,status:'active'}}));
  await assert.rejects(store.put({...rated,data:{...data,actualEffort:{metcon:{...metcon,seconds:-1}}}}));
  await assert.rejects(store.put({...rated,data:{...data,actualEffort:{unexpected:session}}}));
  await store.put({...rated,data:{...data,status:'active',actualEffort:{metcon}}});
  await store.put(rated);
  db.close();

  db=adapter(path);store=await openStore(db);
  const records=await store.list();
  assert.deepEqual(records,[rated]);
  const backup=backupOf(records);
  assert.equal(backup.version,8);
  assert.equal(validateBackup({...backup,version:7}),false);
  await store.restore({format:'forge-mobile',version:7,records:[workout]});
  await store.restore(JSON.parse(JSON.stringify(backup)));
  assert.deepEqual(await store.list(),records);
  db.close();
});

import {buildPrompt,localDay} from '../src/ai-prompt.mjs';
import {parseDraft,toWorkout} from '../src/ai-import.mjs';
import {shiftCalendarDay} from '../src/session-allocation.mjs';
test('reviewed dates survive reopening and backup without changing weekly plans',async t=>{
  const path=fixture(t);
  let db=adapter(path),store=await openStore(db);
  const start=localDay();
  const [a]=parseDraft(buildPrompt({profile:defaults},{profile:true},start).split('\n')[1]);
  const b={...a,date:shiftCalendarDay(start,1)};
  await store.put(plan);
  await assert.rejects(store.approveDraft([a]));
  await assert.rejects(store.put({kind:'dated-plan',day:start,id:start,data:a}));
  await assert.rejects(store.approveDraft([a,{...b,minutes:5}],true));
  assert.deepEqual(await store.list(),[plan]);
  await store.approveDraft([a,b],true);
  db.close();
  db=adapter(path);store=await openStore(db);
  const rows=await store.list();
  assert.equal(rows.length,3);
  assert.deepEqual(rows.find(r=>r.kind==='plan'),plan);
  const saved=backupOf(rows);
  assert.equal(saved.version,9);
  assert.equal(validateBackup({...saved,version:8}),false);
  await store.removeDraft(start);
  await assert.rejects(store.approveDraft([a,b],true));
  assert.equal((await store.list()).length,2);
  await store.restore(saved);
  assert.deepEqual(await store.list(),rows);
  assert.equal(toWorkout(a).moves[0].target,a.strength[0].rir);
  await store.removeDraft(start);
  await store.put({...profile,data:{...defaults,equipment:[]}});
  await assert.rejects(store.approveDraft([a],true));
  db.close();
});

test('schema seven upgrade retains existing records and supports dated imports',async t=>{
  const db=adapter(fixture(t));
  t.after(()=>db.close());
  await db.execAsync(`CREATE TABLE records(kind TEXT,id TEXT,day TEXT,payload TEXT,PRIMARY KEY(kind,id));
    CREATE INDEX records_kind_day ON records(kind,day DESC,id DESC);
    PRAGMA user_version=7;`);
  await db.runAsync('INSERT INTO records VALUES(?,?,?,?)',[workout.kind,workout.id,workout.day,JSON.stringify(workout.data)]);
  const store=await openStore(db);
  assert.deepEqual(await store.list(),[workout]);
  const start=shiftCalendarDay(localDay(),1);
  const sessions=parseDraft(buildPrompt({profile:defaults},{},start).split('\n')[1]);
  await store.approveDraft(sessions,true);
  assert.equal((await store.list()).length,2);
});
