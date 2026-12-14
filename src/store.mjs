import {validSession,parseDraft,problems} from './ai-import.mjs';
import {defaults} from './training.mjs';
import {validActualEffort,validEffortTarget,validPlannedEffort,validSessionEffort} from './session-effort.mjs';
import {validDailyActivity} from './daily-activity.mjs';
import {validLiftProgram,validLiftSnapshot} from './lift-program.mjs';
import {validCrossFitAttempt} from './crossfit.mjs';
import {validBowlingSession,validCricketRole} from './cricket.mjs';
import {scheduleIssue} from './schedule-input.mjs';
import {isTheme} from './themes.mjs';
import {validWorkoutTimer} from './workout-timer.mjs';
import {isCalendarDate as date, validEntries, validTimeZone, weekStart} from './calendar.mjs';

// The schema only changes inside versioned migrations. Opening an existing
// database does not write or seed any data.
const originalKinds = ['profile','benchmark','plan','workout','measurement'];
const calendarKinds = [...originalKinds,'schedule','schedule-override'];
const cricketKinds = [...calendarKinds,'cricket-profile','bowling-session'];
const benchmarkKinds = [...cricketKinds,'crossfit-attempt'];
const liftKinds = [...benchmarkKinds,'lift-program'];
const activityKinds = [...liftKinds,'daily-activity'];
const kinds = [...activityKinds,'dated-plan'];
const extendKinds = allowed => `ALTER TABLE records RENAME TO records_previous;
    CREATE TABLE records (
      kind TEXT NOT NULL CHECK (kind IN (${allowed.map(kind=>"'"+kind+"'").join(',')})),
      id TEXT NOT NULL,
      day TEXT NOT NULL,
      payload TEXT NOT NULL CHECK (json_valid(payload)),
      PRIMARY KEY (kind, id)
    );
    INSERT INTO records(kind,id,day,payload)
      SELECT kind,id,day,payload FROM records_previous;
    DROP TABLE records_previous;
    CREATE INDEX records_kind_day ON records(kind, day DESC, id DESC);`;
const migrations = [
  `CREATE TABLE records (
    kind TEXT NOT NULL CHECK (kind IN ('profile','benchmark','plan','workout','measurement')),
    id TEXT NOT NULL,
    day TEXT NOT NULL,
    payload TEXT NOT NULL CHECK (json_valid(payload)),
    PRIMARY KEY (kind, id)
  );`,
  `CREATE INDEX records_kind_day ON records(kind, day DESC, id DESC);`,
  extendKinds(calendarKinds),
  extendKinds(cricketKinds),
  extendKinds(benchmarkKinds),
  extendKinds(liftKinds),
  extendKinds(activityKinds),
  extendKinds(kinds),
];
const insert = `INSERT INTO records(kind,id,day,payload) VALUES (?,?,?,?)
  ON CONFLICT(kind,id) DO UPDATE SET day=excluded.day,payload=excluded.payload`;
const query = 'SELECT kind,id,day,payload FROM records ORDER BY day DESC,id DESC';
const string = (x, max=500) => typeof x === 'string' && x.length <= max;
const number = (x,min=0,max=1e8) => typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;
const optional = x => x === null || number(x);
const integer = (x,min,max) => Number.isInteger(x) && number(x,min,max);
const oneOf = (x,list) => list.includes(x);
const named = (x,max=100) => string(x,max) && x.trim().length > 0;
export const benchmarkTypes = {
  run: {title:'One-mile run', distance:1609.344, unit:'seconds', variations:['Outdoor run','Treadmill run','Outdoor run/walk','Treadmill run/walk'], instructions:'Use the same measured course or treadmill setup. Warm up with easy walking or jogging, then sustain a manageable pace.'},
  row: {title:'1,000-meter row', distance:1000, unit:'seconds', variations:['Indoor rower'], instructions:'Use the same machine and resistance setting. Warm up easily and use controlled strokes. Note the setting for your next attempt.'},
  pull: {title:'Pull-ups', distance:0, unit:'reps', variations:['Unassisted pull-up','Band-assisted pull-up','Machine-assisted pull-up','Inverted row'], instructions:'Use the same grip and range of motion. Stop when you cannot finish another controlled rep. Record the band or assistance setting as part of the variation.'},
  push: {title:'Push-ups', distance:0, unit:'reps', variations:['Standard push-up','Incline push-up','Knee push-up','Wall push-up'], instructions:'Use a consistent hand position and range of motion. Stop when form changes. Record incline height or setup as part of the variation.'},
};
export const id = () => Date.now().toString(36).padStart(10,'0') + '-' + Math.random().toString(36).slice(2,11);
const setIsValid = s => s && named(s.name) && string(s.variation,100) && string(s.notes) && typeof s.form === 'boolean' &&
  ['kg','reps','rir','seconds','distance','rounds','intervals'].every(key=>optional(s[key])) &&
  (s.reps === null || integer(s.reps,1,999)) && (s.rir === null || integer(s.rir,0,20)) &&
  (s.intervals === null || integer(s.intervals,0,9999)) &&
  (s.reps > 0 || s.seconds > 0 || s.distance > 0 || s.rounds > 0 || s.intervals > 0);
const conditionIsValid = c => c == null || named(c.title) && named(c.text,400) && integer(c.minutes,1,90);
function validRecord(r) {
  if (!r || !kinds.includes(r.kind) || !named(r.id,112) || !date(r.day) || !r.data || typeof r.data !== 'object') return false;
  const v = r.data;
  switch (r.kind) {
    case 'schedule': return named(r.id) && validTimeZone(v.timeZone) && validEntries(v.entries);
    case 'schedule-override': return named(v.templateId) && r.id === v.templateId+':'+r.day &&
      new Date(r.day+'T00:00:00.000Z').getUTCDay() === 1 && validEntries(v.entries);
    case 'dated-plan': return r.id===r.day&&validSession(v)&&v.date===r.day;
    case 'daily-activity': return r.id===r.day&&validDailyActivity(v);
    case 'lift-program': return r.id==='local'&&validLiftProgram(v);
    case 'crossfit-attempt': return validCrossFitAttempt(v);
    case 'cricket-profile': return r.id==='local'&&validCricketRole(v.role);
    case 'bowling-session': return validBowlingSession(v);
    case 'profile': return r.id === 'local' && oneOf(v.experience,['New','Intermediate','Experienced']) &&
      oneOf(v.goal,['Muscle gain','Max strength','Conditioning','Muscle + strength']) && Array.isArray(v.equipment) &&
      v.equipment.every(x=>oneOf(x,['Dumbbells','Barbell','Bands','Run space'])) && integer(v.days,2,5) &&
      oneOf(v.minutes,[20,25,35,45,60]) && oneOf(v.unit,['kg','lb']) && string(v.avoid,240) && typeof v.estimated === 'boolean' && (v.theme===undefined || isTheme(v.theme));
    case 'benchmark': return Object.hasOwn(benchmarkTypes,v.type) && named(v.variation) && string(v.notes) &&
      v.distance === benchmarkTypes[v.type].distance && (v.distance ? number(v.result,0.01,86400) : integer(v.result,0,999));
    case 'measurement': return number(v.kg,0.1,700);
    case 'plan': return /^[0-6]$/.test(r.id) && named(v.title) && (v.rest === true || named(v.purpose,500)) &&
      Array.isArray(v.moves) && v.moves.length <= 20 && typeof v.rest === 'boolean' && conditionIsValid(v.conditioning) &&
      (v.effortTarget==null||!v.rest&&validEffortTarget(v.effortTarget,v.conditioning)) &&
      v.moves.every(m=>m && named(m.name) && string(m.pattern,40) && integer(m.sets,1,12) &&
        integer(m.min,1,100) && integer(m.max,m.min,100) && integer(m.rest,0,900) && integer(m.target,1,8) && optional(m.kg));
    case 'workout': return named(v.title) && oneOf(v.fatigue,['Low','Normal','High']) && string(v.notes) &&
      oneOf(v.status,['active','complete']) && Array.isArray(v.sets) && v.sets.length <= 300 && v.sets.every(setIsValid) &&
      (v.status==='active'||v.sets.length>0) && conditionIsValid(v.conditioning) &&
      (v.timer==null||v.status==='active'&&validWorkoutTimer(v.timer)) &&
      (v.effortTarget===undefined||validEffortTarget(v.effortTarget,v.conditioning)) &&
      (v.plannedEffort===undefined||validPlannedEffort(v.plannedEffort,v.conditioning)) &&
      (v.actualEffort===undefined||validActualEffort(v.actualEffort,v.conditioning)&&
        (v.status==='complete'||v.actualEffort.session===undefined)) &&
      (v.sessionEffort===undefined||v.status==='complete'&&validSessionEffort(v.sessionEffort,v.conditioning)) &&
      (v.liftProgram===undefined||validLiftSnapshot(v.liftProgram)) &&
      (v.targets===undefined||Array.isArray(v.targets)&&v.targets.every(x=>named(x))) &&
      (v.prescription===undefined||Array.isArray(v.prescription)&&v.prescription.length<=20&&v.prescription.every(m=>
        m&&named(m.name)&&integer(m.sets,1,12)&&integer(m.min,1,100)&&integer(m.max,m.min,100)&&
        integer(m.rest,0,900)&&integer(m.target,1,8)&&optional(m.kg)));
  }
}
export function validateBackup(backup) {
  if (!backup || backup.format !== 'forge-mobile' || ![1,2,3,4,5,6,7,8,9].includes(backup.version) || !Array.isArray(backup.records) ||
      backup.records.length > 25000 || !backup.records.every(validRecord)) return false;
  const keys = backup.records.map(record=>JSON.stringify([record.kind,record.id]));
  const templates = new Set(backup.records.filter(r=>r.kind==='schedule').map(r=>r.id));
  return new Set(keys).size === keys.length && backup.records.every(record=>
    ([originalKinds,calendarKinds,cricketKinds,benchmarkKinds,liftKinds,activityKinds,activityKinds,activityKinds,kinds][backup.version-1].includes(record.kind)) &&
    (record.kind!=='schedule-override' || templates.has(record.data.templateId)) &&
    (backup.version>=5||record.kind!=='workout'||record.data.liftProgram===undefined) &&
    (backup.version>=7||!hasEffort(record)) &&
    (backup.version>=8||!hasScopedEffort(record)));
}
const write = (db,r) => db.runAsync(insert,[r.kind,r.id,r.day,JSON.stringify(r.data)]);

export async function openStore(db) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  await db.withExclusiveTransactionAsync(async tx => {
    const current = (await tx.getFirstAsync('PRAGMA user_version')).user_version;
    if (current > migrations.length) throw new Error('Update Forge to open this database.');
    for (let index=current; index<migrations.length; index++) {
      await tx.execAsync(migrations[index]);
      await tx.execAsync('PRAGMA user_version = '+(index+1));
    }
  });

  return {
    async list() {
      return (await db.getAllAsync(query)).map(row=>({...row,data:JSON.parse(row.payload)}))
        .map(({kind,id,day,data})=>({kind,id,day,data}));
    },
    async put(record) {
      if(record?.kind==='dated-plan')throw Error('Review the draft before saving.');
      if (!validRecord(record)) throw new Error('Check the values in this entry.');
      if (record.kind!=='schedule-override') {
        await write(db,record);
        return;
      }
      await db.withExclusiveTransactionAsync(async tx=>{
        if (!await tx.getFirstAsync('SELECT 1 FROM records WHERE kind=? AND id=?',
          ['schedule',record.data.templateId])) throw new Error('Save the recurring schedule first.');
        await write(tx,record);
      });
    },
    async approveSchedule({scope,templateId,timeZone,day,targetWeek,entries,expectedTemplate,expectedOverride}) {
      if (!['recurring','week'].includes(scope) || !date(day) ||
          scope==='week' && (!date(targetWeek) || weekStart(targetWeek)!==targetWeek))
        throw new Error('Select a valid schedule scope and week.');
      const issue=scheduleIssue(entries);
      if(issue)throw new Error(issue);
      const approved=entries.map(({type,weekday,startMinute,minutes})=>({type,weekday,startMinute,minutes}));
      const overrideId=templateId+':'+targetWeek;
      const recurring=scope==='recurring';
      const record=recurring?
        {kind:'schedule',id:templateId,day,data:{timeZone,entries:approved}}:
        {kind:'schedule-override',id:overrideId,day:targetWeek,data:{templateId,entries:approved}};
      if(!validRecord(record))throw new Error('Check the schedule details.');
      await db.withExclusiveTransactionAsync(async tx=>{
        const get=(kind,id)=>tx.getFirstAsync('SELECT day,payload FROM records WHERE kind=? AND id=?',[kind,id]);
        const matches=(saved,expected)=>!saved?!expected:
          !!expected&&saved.day===expected.day&&saved.payload===JSON.stringify(expected.data);
        const template=await get('schedule',templateId);
        const override=recurring?null:await get('schedule-override',overrideId);
        if(!matches(template,expectedTemplate)||(!recurring&&!matches(override,expectedOverride)))
          throw new Error('The approved schedule changed. Reopen the editor to review the latest version.');
        if(!recurring&&!template)throw new Error('Approve a recurring schedule first.');
        await write(tx,record);
      });
    },
    async approveDraft(input,approved=false) {
      if(approved!==true)throw Error('Approval required.');
      const sessions=parseDraft(JSON.stringify({sessions:input}));
      await db.withExclusiveTransactionAsync(async tx=>{
        const rows=(await tx.getAllAsync("SELECT kind,id,day,payload FROM records WHERE kind IN ('profile','schedule','schedule-override','workout','dated-plan')"))
          .map(({kind,id,day,payload})=>({kind,id,day,data:kind==='workout'?null:JSON.parse(payload)}));
        const byKind=kind=>rows.filter(r=>r.kind===kind);
        const context={profile:byKind('profile')[0]?.data??defaults,
          schedule:byKind('schedule').find(r=>r.id==='local'),overrides:byKind('schedule-override'),
          workouts:byKind('workout')};
        const issues=problems(sessions,context);
        if(issues.length)throw Error(issues.join('\n'));
        for(const data of sessions){
          if(byKind('dated-plan').some(r=>r.day===data.date))throw Error('A saved plan already exists for '+data.date);
          await write(tx,{kind:'dated-plan',day:data.date,id:data.date,data});
        }
      });
    },
    async removeDraft(day){
      if(!date(day))throw Error('Invalid date');
      await db.runAsync("DELETE FROM records WHERE kind='dated-plan' AND id=?",[day]);
    },
    async restore(backup) {
      if (!validateBackup(backup)) throw new Error('Choose a valid Forge mobile JSON backup.');
      await db.withExclusiveTransactionAsync(async tx => {
        await tx.execAsync('DELETE FROM records');
        for (const row of backup.records) await write(tx,row);
      });
    },
  };
}
const hasEffort=record=>(record.kind==='workout'||record.kind==='plan')&&
  (record.data.effortTarget!=null||record.data.sessionEffort!==undefined);
const hasScopedEffort=record=>record.kind==='workout'&&
  (record.data.plannedEffort!==undefined||record.data.actualEffort!==undefined);
export const backupOf = records => ({format:'forge-mobile',version:records.some(r=>r.kind==='dated-plan')?9:records.some(hasScopedEffort)?8:records.some(hasEffort)?7:records.some(record=>record.kind==='daily-activity')?6:records.some(record=>record.kind==='lift-program'||record.kind==='workout'&&record.data.liftProgram!==undefined)?5:records.some(record=>record.kind==='crossfit-attempt')?4:records.some(record=>!calendarKinds.includes(record.kind))?3:2,records});
export const comparable = (a,b) => a.type===b.type && a.distance===b.distance && a.variation===b.variation;
