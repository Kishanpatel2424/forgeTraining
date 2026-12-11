import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeActivity,validDailyActivity} from '../src/daily-activity.mjs';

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
  assert.deepEqual(report.days.at(-2),{day:'2026-12-10',workouts:2,strengthSets:2,conditioningSeconds:600,rir:{high:0,moderate:0,low:0,unknown:2}});
  assert.deepEqual(report.days.at(-1),{day:'2026-12-11',workouts:0,strengthSets:0,conditioningSeconds:0,rir:{high:0,moderate:0,low:0,unknown:0}});
  assert.equal(report.days.find(x=>x.day==='2026-12-07').conditioningSeconds,0);
});
test('rolling seven days include year boundaries and exclude earlier records',()=>{
  const report=summarizeActivity([workout('2026-12-27',[{reps:4}]),workout('2026-12-26',[{reps:4}])],'2027-01-02');
  assert.equal(report.days.length,7);
  assert.equal(report.days[0].day,'2026-12-27');
  assert.equal(report.days.at(-1).day,'2027-01-02');
  assert.equal(report.trainingDays,1);
});

test('daily intensity groups only rated strength sets and preserves missing tracker values',()=>{
  const {days}=summarizeActivity([workout('2026-12-11',[
    {reps:8,rir:0},{reps:8,rir:1},{reps:8,rir:2},{reps:8,rir:3},{reps:8,rir:4},{reps:8,rir:null},{seconds:60,rir:0},
  ])],'2026-12-11');
  assert.deepEqual(days.at(-1).rir,{high:2,moderate:2,low:1,unknown:1});
  assert.ok(validDailyActivity({steps:0,activeKcal:null,totalKcal:null,effort:null}));
  assert.ok(validDailyActivity({steps:8426,activeKcal:476,totalKcal:2180,effort:7}));
  assert.equal(validDailyActivity({steps:8426,activeKcal:600,totalKcal:500,effort:7}),false);
  assert.equal(validDailyActivity({steps:8426,activeKcal:null,totalKcal:null,effort:11}),false);
});
