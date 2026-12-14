import test from 'node:test';
import assert from 'node:assert/strict';
import {benchmarkConditions} from '../src/crossfit.mjs';
import {projectScore,rankLike} from '../src/leaderboard.mjs';
const consent={optIn:true,submit:true,resultId:'private',displayName:'Runner 5'};
const record={id:'private',kind:'crossfit-attempt',day:'2026-12-14',data:{
  conditions:benchmarkConditions('cindy','prescribed'),notes:'private',
  score:{status:'rounds',rounds:4,reps:2,extra:'private'}}};
test('requires specific consent, strips nested metadata and reconfirms free text',()=>{
  for(const change of [{optIn:false},{submit:false},{resultId:'other'},{displayName:' '}])
    assert.throws(()=>projectScore(record,{...consent,...change}));
  const result=projectScore(record,consent);
  assert.ok(!JSON.stringify(result).includes('private'));
  const scaled={...record,data:{...record.data,conditions:benchmarkConditions('cindy','scaled',{cap:600,setup:'Bands'})}};
  assert.throws(()=>projectScore(scaled,consent));
  const other=projectScore(scaled,{...consent,publicSetup:'Bands'});
  assert.equal(rankLike(result,[other]).length,0);
});
test('sort by total work, then stable public identifier',()=>{
  const row=projectScore(record,consent);
  const a={...row,publicId:'a'}, b={...a,publicId:'b'}, c={...a,publicId:'c',score:{...a.score,rounds:5}};
  assert.deepEqual(rankLike(row,[b,a,c]),[c,a,b]);
});
test('faster finishes win within the same load',()=>{
  const row=(variant,seconds)=>projectScore({...record,data:{...record.data,
    conditions:benchmarkConditions('fran',variant),score:{status:'finished',seconds}}},consent);
  const fast=row('prescribed95',180),slow=row('prescribed95',250);
  assert.deepEqual(rankLike(fast,[slow,row('prescribed65',150),fast]),[fast,slow]);
});
