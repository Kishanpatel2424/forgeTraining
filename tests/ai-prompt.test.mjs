import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPrompt,localDay} from '../src/ai-prompt.mjs';
import {defaults} from '../src/training.mjs';
const start='2026-12-14';
const ctx={profile:{...defaults,avoid:'PRIVATE',name:'PRIVATE'},schedule:{id:'local',data:{
  timeZone:'America/New_York',entries:[{weekday:0,type:'practice',minutes:60,startMinute:600,notes:'PRIVATE'}]}},
  workouts:[{day:start,data:{status:'complete',sets:[{name:'PRIVATE'}],notes:'PRIVATE'}}],
  benchmarks:[{day:start,data:{type:'run',result:300,variation:'PRIVATE'}}]};
test('only share selected fields',()=>{
  assert.doesNotMatch(buildPrompt(ctx,{},start),/PRIVATE|Dumbbells|"type":"practice"|recent|benchmarks/);
  const full=buildPrompt(ctx,{profile:true,schedule:true,history:true,benchmarks:true},start);
  assert.doesNotMatch(full,/PRIVATE/);
  for(const word of ['Dumbbells','"type":"practice"','recent','benchmarks'])assert.ok(full.includes(word));
});
test('schedule time zone controls date across midnight',()=>{
  assert.equal(localDay(ctx.schedule,new Date('2026-12-15T03:00Z')),start);
});
