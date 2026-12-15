import test from 'node:test';
import assert from 'node:assert/strict';
import {weekBounds,weeklyMetrics,sessionMetrics,goalFraction} from '../src/dashboard-metrics.mjs';
test('week boundaries across year',()=>assert.deepEqual(weekBounds('2027-01-01'),['2026-12-28','2027-01-03']));
test('weekly days deduplicate and exclude active and old sessions',()=>{const row=(day,status)=>({day,data:{status}});assert.deepEqual(weeklyMetrics([row('2026-12-28','complete'),row('2026-12-28','complete'),row('2026-12-27','complete'),row('2027-01-01','active')],'2027-01-01'),{sessions:2,days:1,active:1});});
test('summary separates conditioning and loaded volume',()=>assert.deepEqual(sessionMetrics([{reps:10,kg:20},{reps:5,kg:null},{reps:null,seconds:60}]),{sets:2,reps:15,volumeKg:200,conditioningSeconds:60}));
test('goal clamps and rejects invalid totals',()=>{assert.equal(goalFraction(8,4),1);assert.equal(goalFraction(-1,4),0);assert.equal(goalFraction(1,0),0);assert.equal(goalFraction(NaN,4),0);});
