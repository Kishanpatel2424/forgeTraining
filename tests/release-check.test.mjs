import test from 'node:test';
import assert from 'node:assert/strict';
import {template,blockers} from '../scripts/release-check.mjs';
test('pending evidence fails closed and iOS lock screen is tracked separately',()=>{
  const report=template();
  assert.ok(blockers(report).includes('android.lock-screen'));
  assert.ok(!blockers(report).includes('ios.lock-screen'));
  assert.ok(blockers(null).length>0);
  for(const row of Object.values(report)){
    Object.assign(row,{device:'test',os:'test',build:'test'});
    for(const result of Object.values(row.results))Object.assign(result,{status:'pass',evidence:'fixture'});
  }
  assert.deepEqual(blockers(report),[]);
  report.android.results.restart.status='failed';
  report.ios.results.restart.evidence=' ';
  report.operations.build='older';
  assert.deepEqual(blockers(report),['android.restart','ios.restart','inconsistent release identifier']);
});
