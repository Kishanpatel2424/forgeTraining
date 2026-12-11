import test from 'node:test';
import assert from 'node:assert/strict';
import {allocateWeek} from '../src/session-allocation.mjs';
import {defaults} from '../src/training.mjs';

const start='2026-12-07';
const profile={...defaults,minutes:45};
const event=(day,type,minutes=null,startMinute=null)=>({date:'2026-12-'+String(day).padStart(2,'0'),type,minutes,startMinute});
const allocate=(entries,config={})=>allocateWeek({profile,calendar:{weekStart:start,entries},...config});

test('allocates bounded workouts only on approved windows without assuming equipment',()=>{
  const slots=allocate([event(7,'training',20),event(9,'training',45),event(12,'competition')],{
    profile:{...profile,equipment:[],avoid:'squat, push-up'},
  });
  assert.equal(slots.length,7);
  assert.ok(slots[0].workout.moves.length);
  for(const slot of slots.filter(slot=>slot.workout)){
    const {workout}=slot;
    assert.ok(workout.estimatedMinutes<=slot.window.minutes);
    const seconds=(workout.warmupMinutes+workout.cooldownMinutes+(workout.conditioning?.minutes??0))*60+
      workout.moves.reduce((total,move)=>total+30+move.sets*60+(move.sets-1)*move.rest,0);
    assert.ok(seconds<=slot.window.minutes*60);
    assert.ok(workout.moves.every(move=>!['squat','push'].includes(move.pattern)));
    assert.ok(workout.moves.every(move=>!/dumbbell|barbell|band/i.test(move.name)));
  }
  assert.equal(slots[5].workout,undefined);
});

test('unknown commitments and overlapping timed windows defer training',()=>{
  const slots=allocate([
    event(7,'training',30,600),event(7,'practice',null,480),
    event(8,'training',30,600),event(8,'practice',45,620),
    event(9,'training',30,600),event(9,'practice',45,555),
  ]);
  assert.equal(slots[0].workout,undefined);
  assert.match(slots[0].reason,/unknown/);
  assert.equal(slots[1].workout,undefined);
  assert.ok(slots[2].workout);
});
test('switches to easy work before competition even across a week boundary',()=>{
  const slots=allocate([event(11,'training',45),event(12,'competition'),event(13,'training',45)],{
    nextCalendar:{entries:[event(14,'competition')]},
  });
  for(const i of [4,6]){
    assert.equal(slots[i].workout.title,'Easy recovery');
    assert.deepEqual(slots[i].workout.moves,[]);
    assert.match(slots[i].reason,/Competition/);
  }
});
test('respects fatigue, cardio exclusions, weekly training days and tiny windows',()=>{
  assert.equal(allocate([event(7,'training',45)],{highFatigue:true})[0].workout.title,'Easy recovery');
  assert.equal(allocate([event(7,'training',45)],{highFatigue:true,profile:{...profile,avoid:'cardio'}})[0].workout,undefined);
  assert.equal(allocate([event(7,'training',9)])[0].workout,undefined);
  const slots=allocate([7,8,9,10].map(day=>event(day,'training',45)),{profile:{...profile,days:2}});
  assert.equal(slots.filter(slot=>slot.workout).length,2);
  assert.match(slots[2].reason,/target/);
});
test('conditioning priority reserves the cardio block within a shorter window',()=>{
  const workout=allocate([event(7,'training',20)],{profile:{...profile,goal:'Conditioning'}})[0].workout;
  assert.equal(workout.conditioning.minutes,10);
  assert.equal(workout.estimatedMinutes,20);
  assert.deepEqual(workout.moves,[]);
});
