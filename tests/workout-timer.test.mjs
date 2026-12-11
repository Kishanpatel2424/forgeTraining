import test from 'node:test';
import assert from 'node:assert/strict';
import {remainingSeconds,startTimer,timerAfterEntry,validWorkoutTimer} from '../src/workout-timer.mjs';

const now=1000000;
const first={name:'Goblet squat',reps:10};
const data={prescription:[{name:first.name,rest:90,sets:2}]};

test('a workout countdown catches up based on the clock after suspension',()=>{
  const timer=JSON.parse(JSON.stringify(startTimer('wod',360,now)));
  assert.equal(remainingSeconds(timer,now+90500),270);
  assert.equal(remainingSeconds(timer,now+500000),0);
  assert.equal(remainingSeconds(timer,now-50000),360);
  assert.equal(validWorkoutTimer({...timer,seconds:-1}),false);
});

test('rest starts only for a saved strength set with more sets prescribed',()=>{
  const rest=timerAfterEntry(data,first,[first],now);
  assert.deepEqual(rest,startTimer('rest',90,now));
  assert.equal(timerAfterEntry({...data,timer:rest},first,[first,first],now),null);
  assert.equal(timerAfterEntry(data,{name:'Circuit',reps:null},[],now),null);
  const active=startTimer('wod',360,now);
  assert.equal(timerAfterEntry({...data,timer:active},first,[first],now+1000),active);
});
