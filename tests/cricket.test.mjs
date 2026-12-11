import test from 'node:test';
import assert from 'node:assert/strict';
import {bowlingSummary,validBowlingSession} from '../src/cricket.mjs';
import {allocateWeek} from '../src/session-allocation.mjs';
import {defaults} from '../src/training.mjs';

const log=(id,day,type,deliveries,effort='Unknown',recovery='Unknown')=>({
  id,day,data:{type,deliveries,minutes:null,effort,recovery,notes:''},
});

test('practice and match totals count each session once and preserve unknown versus zero',()=>{
  const practice=log('p','2026-12-09','practice',24);
  const match=log('m','2026-12-10','match',null);
  const zero=log('zero','2026-12-11','match',0);
  const older=log('old','2026-12-04','practice',80);
  assert.deepEqual(bowlingSummary([practice,practice,match,zero,older],'2026-12-05','2026-12-11'),{
    practice:{deliveries:24,unknown:0,sessions:1},match:{deliveries:0,unknown:1,sessions:2},
  });
  assert.equal(validBowlingSession(zero.data),true);
  assert.equal(validBowlingSession({...practice.data,deliveries:-1}),false);
});

const calendar={weekStart:'2026-12-07',entries:[
  {date:'2026-12-07',type:'training',minutes:22,startMinute:null},
  {date:'2026-12-09',type:'training',minutes:45,startMinute:null},
  {date:'2026-12-11',type:'training',minutes:45,startMinute:null},
]};
const options={profile:{...defaults,minutes:45},calendar,asOf:'2026-12-10'};

test('a batter and pace bowler can receive different lift priorities within the same budget',()=>{
  const batting=allocateWeek({...options,cricketRole:'batting'});
  const pace=allocateWeek({...options,cricketRole:'pace'});
  assert.notDeepEqual(batting[0].workout.moves.map(m=>m.name),pace[0].workout.moves.map(m=>m.name));
  assert.ok(pace[0].workout.estimatedMinutes<=22);
});

test('recent demanding pace bowling defers hard work without using a universal delivery threshold',()=>{
  const bowlingSessions=[log('p','2026-12-10','practice',null,'Hard')];
  const pace=allocateWeek({...options,cricketRole:'pace',bowlingSessions});
  assert.equal(pace[4].workout.title,'Easy recovery');
  assert.match(pace[4].reason,/bowling/);
  assert.notEqual(pace[2].workout.title,'Easy recovery');
  const batting=allocateWeek({...options,cricketRole:'batting',bowlingSessions});
  assert.notEqual(batting[4].workout.title,'Easy recovery');
  const easy=allocateWeek({...options,cricketRole:'pace',bowlingSessions:[log('m','2026-12-10','match',60,'Easy','Recovered')]});
  assert.notEqual(easy[4].workout.title,'Easy recovery');
});
