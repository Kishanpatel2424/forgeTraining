import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultLift,liftAvailability,liftMinutes,liftWorkout,nextLift,validLiftProgram} from '../src/lift-program.mjs';
import {defaults} from '../src/training.mjs';

const program={...defaultLift,movement:'clean',coached:true,kg:20};
const actual={name:'Power clean',kg:20,reps:3,form:true,rir:3};
const completion={id:'1',day:'2026-12-10',data:{status:'complete',fatigue:'Normal',sets:[actual,actual,actual],liftProgram:{...program,sessionKg:20}}};

test('increase requires a completed prescription, acceptable effort and matching technique',()=>{
  assert.equal(validLiftProgram({...program,coached:false}),false);
  assert.equal(nextLift(program,[completion]).kg,21);
  for(const row of [
    {...completion.data,status:'active'},
    {...completion.data,fatigue:'High'},
    {...completion.data,sets:[actual,actual]},
    {...completion.data,sets:[actual,actual,{...actual,form:false}]},
    {...completion.data,sets:[actual,actual,{...actual,rir:null}]},
    {...completion.data,sets:[actual,actual,{...actual,kg:25}]},
  ]) assert.equal(nextLift(program,[{...completion,data:row}]).kg,20);
  assert.equal(nextLift({...program,kg:17},[completion]).kg,17);
});

test('calendar lift placement respects time, equipment, fatigue and priority competition',()=>{
  const slot={window:{minutes:30},budget:30};
  const profile={...defaults,equipment:['Barbell']};
  assert.equal(liftAvailability(program,slot,profile,false),null);
  assert.match(liftAvailability(program,{...slot,budget:liftMinutes(program)-1},profile,false),/short/);
  assert.match(liftAvailability(program,{...slot,protectedDay:true},profile,false),/competition/);
  assert.match(liftAvailability(program,{...slot,weeklyLimit:true},profile,false),/target/);
  assert.match(liftAvailability(program,slot,defaults,false),/barbell/);
  assert.match(liftAvailability(program,slot,{...profile,avoid:'power clean'},false),/exclusion/);
  assert.equal(liftWorkout(program,17.5).liftProgram.sessionKg,17.5);
});
