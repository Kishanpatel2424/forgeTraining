import test from 'node:test';
import assert from 'node:assert/strict';
import {overview,recordEffort,snapshot} from '../src/workout-review.mjs';
import {sessionLoad} from '../src/session-effort.mjs';

test('only prescribed sections and lift equipment appear',()=>{
  const prescription=[{name:'Goblet squat',sets:3,min:5,max:8,rest:90,target:2}];
  assert.deepEqual(overview({prescription}),{gear:['Dumbbells'],minutes:7,
    sections:['Strength · Goblet squat · 3 × 5–8 reps · 2 RIR · 90 s rest']});
  const plan=snapshot({warmupMinutes:3,cooldownMinutes:2,effortTarget:{scope:'wod',min:4,max:6}});
  assert.deepEqual(plan.plannedEffort,{metcon:{min:4,max:6}});
  const mixed=overview({...plan,prescription,conditioning:{title:'EMOM',minutes:12,text:'Bike'}});
  assert.equal(mixed.minutes,24);
  assert.equal(mixed.sections.length,5);
});

test('early stop and independent full workout edit preserve both scopes',()=>{
  const active={status:'active',conditioning:{minutes:15}};
  const entry={rating:8,seconds:600,recordedAt:1};
  assert.throws(()=>recordEffort(active,'session',entry));
  const partial=recordEffort(active,'metcon',entry);
  const finished=recordEffort({...partial,status:'complete'},'session',{rating:5,seconds:2400,recordedAt:2});
  for(const [scope,expected] of [['metcon',80],['session',200]]){
    const value={scope,...finished.actualEffort[scope]};
    assert.equal(sessionLoad(value,value),expected);
  }
  const skipped=recordEffort(finished,'metcon',{rating:null,seconds:null,recordedAt:3});
  assert.deepEqual(skipped.actualEffort.session,finished.actualEffort.session);
  assert.equal(skipped.actualEffort.metcon.seconds,null);
});
