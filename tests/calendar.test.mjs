import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveWeek, weekStart, weekStartAt} from '../src/calendar.mjs';

const training={type:'training',weekday:0,startMinute:1080,minutes:45};
const competition={type:'competition',weekday:6,startMinute:540,minutes:null};
const schedule={id:'local',data:{timeZone:'America/New_York',entries:[training]}};
const overrides=[{day:'2026-12-28',data:{templateId:'local',entries:[competition]}}];

test('one-week overrides stay scoped to the template and week across a year boundary',()=>{
  assert.deepEqual(resolveWeek(schedule,overrides,'2026-12-27').entries,[{...training,date:'2026-12-21'}]);
  assert.deepEqual(resolveWeek(schedule,overrides,'2027-01-01').entries,[{...competition,date:'2027-01-03'}]);
  assert.deepEqual(resolveWeek(schedule,overrides,'2027-01-04').entries,[{...training,date:'2027-01-04'}]);
  assert.deepEqual(resolveWeek({...schedule,id:'other'},overrides,'2027-01-01').entries,[{...training,date:'2026-12-28'}]);
  assert.deepEqual(resolveWeek(schedule,[{day:'2026-12-28',data:{templateId:'local',entries:[]}}],'2027-01-01').entries,[]);
  assert.throws(()=>weekStart('2026-02-29'),RangeError);
});

test('local week and wall-clock times remain stable through a daylight-saving transition',()=>{
  const zone=schedule.data.timeZone;
  assert.equal(weekStartAt(new Date('2026-03-09T03:59:59Z'),zone),'2026-03-02');
  assert.equal(weekStartAt(new Date('2026-03-09T04:00:00Z'),zone),'2026-03-09');
  const changed=[{day:'2026-03-02',data:{templateId:'local',entries:[competition]}}];
  assert.deepEqual(resolveWeek(schedule,changed,'2026-03-08').entries,[{...competition,date:'2026-03-08'}]);
  assert.deepEqual(resolveWeek(schedule,changed,'2026-03-09').entries,[{...training,date:'2026-03-09'}]);
});
