import test from 'node:test';
import assert from 'node:assert/strict';
import {ringDots,ringSegments} from '../src/activity-ring.mjs';

test('a training circle fills in proportion to the goal',()=>{
  const points=ringSegments([3,1]);
  assert.equal(points.length,ringDots);
  assert.equal(points.filter(x=>x===0).length,21);
  assert.ok(ringSegments([4,0]).every(x=>x===0));
  assert.ok(ringSegments([0,4]).every(x=>x===1));
});
test('intensity categories keep proportions and do not invent readings on an empty day',()=>{
  assert.deepEqual(ringSegments([2,3,1,0],6),[0,0,1,1,1,2]);
  assert.ok(ringSegments([0,0,0,0]).every(x=>x===-1));
});
