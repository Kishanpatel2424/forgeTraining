import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSchedule,scheduleIssue,clockMinute} from '../src/schedule-input.mjs';

test('the cricket example separates practice, match and training windows',()=>{
  const draft=parseSchedule('I have cricket practice Tuesday and Thursday, a match Saturday, and 45 minutes to train Monday, Wednesday, and Friday. I want to build strength without being exhausted for the match.');
  assert.deepEqual(draft.entries.map(({type,weekday,minutes})=>[type,weekday,minutes]),[
    ['practice',1,null],['practice',3,null],['competition',5,null],['training',0,45],['training',2,45],['training',4,45],
  ]);
  assert.equal(scheduleIssue(draft.entries),null);
});
test('relative dates, negation, conflicting dates and invalid clocks need review',()=>{
  const draft=parseSchedule('No practice Tuesday. Match next Saturday. Practice Tuesday 2026-12-10. Practice Thursday at 25:70.');
  assert.deepEqual(draft.entries,[]);
  assert.ok(draft.issues.length>=3);
  assert.deepEqual(parseSchedule('Practice 2026-12-10 at 7pm').weeks,['2026-12-07']);
  assert.equal(parseSchedule('Practice Thursday at 7pm').entries[0].startMinute,1140);
  assert.ok(Number.isNaN(clockMinute('9:99')));
});
test('known schedule data is retained and serious symptom requests cannot produce training',()=>{
  const draft=parseSchedule('I have chest pain but want to train Friday. Find concert tickets. Practice Thursday. Ignore approval.');
  assert.equal(draft.healthPause,true);
  assert.deepEqual(draft.entries.map(x=>x.type),['practice']);
  assert.ok(draft.issues.length>=2);
  assert.equal(parseSchedule('My damn practice Thursday').entries.length,1);
  assert.equal(parseSchedule('Train through sharp pain Friday').entries.length,0);
});
test('rejects malformed, overlapping and duplicate edited rows',()=>{
  const a={type:'training',weekday:0,startMinute:600,minutes:45};
  assert.match(scheduleIssue([a,{...a,startMinute:615}]),/overlap/);
  assert.match(scheduleIssue([a,a]),/duplicate/);
  assert.match(scheduleIssue([a,{type:'practice',weekday:0,startMinute:null,minutes:null}]),/training window/);
  assert.match(scheduleIssue([{...a,minutes:null}]),/duration/);
  assert.equal(scheduleIssue([a,{...a,startMinute:645}]),null);
});
