import test from 'node:test';
import assert from 'node:assert/strict';
import {effortDescription,sessionLoad,validEffortTarget,validSessionEffort,workoutEffort} from '../src/session-effort.mjs';

test('load requires comparable scope and actual duration, with zero as a valid effort',()=>{
  assert.equal(sessionLoad({scope:'wod',rating:8},{scope:'wod',seconds:600}),80);
  assert.equal(sessionLoad({scope:'session',rating:5},{scope:'session',seconds:2400}),200);
  assert.equal(sessionLoad({scope:'wod',rating:0},{scope:'wod',seconds:30}),0);
  assert.equal(sessionLoad({scope:'wod',rating:8},{scope:'wod',seconds:30}),4);
  assert.equal(sessionLoad({scope:'wod',rating:8},{scope:'session',seconds:600}),null);
  assert.equal(sessionLoad({scope:'wod',rating:8},{scope:'wod',seconds:null}),null);
  assert.equal(sessionLoad(null,{scope:'wod',seconds:600}),null);
});

test('validates targets, actual effort, and the availability of a WOD scope',()=>{
  assert.equal(effortDescription(0),'Very easy');
  assert.equal(effortDescription(8),'Hard');
  assert.equal(effortDescription(10),'Maximal');
  assert.ok(validEffortTarget({scope:'wod',min:6,max:7},{}));
  assert.equal(validEffortTarget({scope:'wod',min:6,max:7},null),false);
  assert.equal(validEffortTarget({scope:'session',min:8,max:7},null),false);
  const actual={scope:'session',rating:0,seconds:null,recordedAt:1000};
  assert.ok(validSessionEffort(actual,null));
  assert.equal(validSessionEffort({...actual,rating:11},null),false);
});

test('reads legacy scopes without using a time cap as elapsed duration',()=>{
  const target={scope:'session',min:5,max:7};
  const effort={scope:'wod',rating:8,seconds:null,recordedAt:123};
  const workout={conditioning:{minutes:10},effortTarget:target,sessionEffort:effort};
  const {actual,planned}=workoutEffort(workout);
  assert.deepEqual(actual,{metcon:{rating:8,seconds:null,recordedAt:123}});
  assert.deepEqual(planned,{session:{min:5,max:7}});
  assert.equal(sessionLoad({scope:'metcon',...actual.metcon},{scope:'metcon',seconds:actual.metcon.seconds}),null);
  assert.equal(sessionLoad({scope:'metcon',rating:8},{scope:'metcon',seconds:600}),80);
  assert.deepEqual(workoutEffort({...workout,actualEffort:{}}).actual,{});
});
