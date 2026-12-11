import test from 'node:test';
import assert from 'node:assert/strict';
import {benchmarkConditions,compareBenchmarkAttempts,validCrossFitAttempt,workPerAttempt} from '../src/crossfit.mjs';

const cindy=benchmarkConditions('cindy','prescribed');
const scaled=benchmarkConditions('cindy','scaled',{cap:600,setup:'Ring height 95 cm, bench 40 cm'});
const score=(conditions,score)=>({conditions,score,notes:''});

test('Cindy preserves the prescribed cap and excludes unlike attempts from direct comparisons',()=>{
  assert.equal(cindy.cap,1200);
  assert.deepEqual(cindy.moves.map(m=>m.reps),[5,10,15]);
  const a=score(cindy,{status:'rounds',rounds:5,reps:12});
  const b=score(cindy,{status:'rounds',rounds:4,reps:18});
  assert.ok(validCrossFitAttempt(a));
  assert.deepEqual(compareBenchmarkAttempts(a,b),{unit:'reps',change:24});
  assert.equal(compareBenchmarkAttempts(a,score(scaled,b.score)),null);
  assert.equal(validCrossFitAttempt({...a,conditions:{...cindy,cap:600}}),false);
});

test('Fran stores both official loads and compares capped work separately from finish time',()=>{
  const fran=benchmarkConditions('fran','prescribed95');
  assert.equal(fran.moves[0].loadLb,95);
  assert.equal(benchmarkConditions('fran','prescribed65').moves[0].loadLb,65);
  assert.equal(workPerAttempt(fran.moves),90);
  const c=benchmarkConditions('fran','scaled',{cap:480,loadLb:35,setup:'Low rings'});
  const timed=score(c,{status:'finished',seconds:450}), capped=score(c,{status:'capped',reps:75});
  assert.ok(validCrossFitAttempt(timed));
  assert.ok(validCrossFitAttempt(capped));
  assert.equal(compareBenchmarkAttempts(timed,capped),null);
  assert.equal(compareBenchmarkAttempts(capped,score({...c,setup:'High rings'},capped.score)),null);
  assert.equal(validCrossFitAttempt(score(c,{status:'finished',seconds:481})),false);
});
