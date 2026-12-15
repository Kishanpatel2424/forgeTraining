import test from 'node:test';
import assert from 'node:assert/strict';
import {repDisplay,timerDisplay,stepReps,flipDuration} from '../src/flip-counter.mjs';
test('rep formatting preserves invalid and empty states',()=>{
 assert.equal(repDisplay(''),'––');assert.equal(repDisplay('9'),'09');assert.equal(repDisplay('10'),'10');assert.equal(repDisplay('100'),'100');assert.equal(repDisplay('1.5'),'––');
});
test('timer handles boundaries',()=>{
 assert.equal(timerDisplay(60),'01:00');assert.equal(timerDisplay(59),'00:59');assert.equal(timerDisplay(-1),'00:00');assert.equal(timerDisplay(6000),'100:00');
});
test('manual steps are bounded and do not overwrite invalid input',()=>{
 assert.equal(stepReps('',1),'1');assert.equal(stepReps('9',1),'10');assert.equal(stepReps('999',1),'999');assert.equal(stepReps('0',-1),'0');assert.equal(stepReps('1.5',1),'1.5');assert.equal(flipDuration,220);
});
