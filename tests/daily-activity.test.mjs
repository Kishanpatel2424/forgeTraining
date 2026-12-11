import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeActivity} from '../src/daily-activity.mjs';

const workout=(day,sets,status='complete')=>({day,data:{status,sets}});
test('daily totals count completed sessions, logged strength sets and timed conditioning',()=>{
  const report=summarizeActivity([
    workout('2026-12-10',[{reps:8},{reps:8},{seconds:420},{rounds:3}]),
    workout('2026-12-10',[{seconds:180}]),
    workout('2026-12-11',[{reps:10}], 'active'),
    workout('2026-12-07',[{reps:12,seconds:30}]),
    workout('2026-12-12',[{seconds:100}]),
  ],'2026-12-11');
  assert.equal(report.trainingDays,2);
  assert.deepEqual(report.days.at(-2),{day:'2026-12-10',workouts:2,strengthSets:2,conditioningSeconds:600});
  assert.deepEqual(report.days.at(-1),{day:'2026-12-11',workouts:0,strengthSets:0,conditioningSeconds:0});
  assert.equal(report.days.find(x=>x.day==='2026-12-07').conditioningSeconds,0);
});
test('rolling seven days include year boundaries and exclude earlier records',()=>{
  const report=summarizeActivity([workout('2026-12-27',[{reps:4}]),workout('2026-12-26',[{reps:4}])],'2027-01-02');
  assert.equal(report.days.length,7);
  assert.equal(report.days[0].day,'2026-12-27');
  assert.equal(report.days.at(-1).day,'2027-01-02');
  assert.equal(report.trainingDays,1);
});
