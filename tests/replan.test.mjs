import test from 'node:test';
import assert from 'node:assert/strict';
import {previewReplan,applyReplan} from '../src/replan.mjs';
const today='2026-12-14', date='2026-12-16', workout={title:'Lifts',estimatedMinutes:30};
const slots=[{date,window:{},workout,budget:30}];
const state={revision:1,recurrence:'weekly',sessions:[
  {id:'a',date,status:'planned',workout},{id:'b',date:today,status:'complete'},
  {id:'c',date:'2026-12-17',status:'planned',workout}]};
test('preview preserves history and substitutions, cancel and stale approval are safe',()=>{
  const preview=previewReplan(state,[{id:'c',date}],slots,today);
  assert.deepEqual(preview.changes.map(c=>c.type),['moved','omitted']);
  assert.equal(applyReplan(state,preview,today),state);
  const saved=applyReplan(state,preview,today,true);
  assert.equal(saved.sessions[0],state.sessions[1]);
  assert.equal(saved.sessions[1].workout,workout);
  assert.equal(saved.recurrence,'weekly');
  assert.throws(()=>applyReplan({...state,revision:2},preview,today,true));
  assert.throws(()=>applyReplan(state,preview,date,true));
});
test('reject collisions, completed IDs, excess time and competition windows',()=>{
  for(const changes of [[{id:'b',date}],[{id:'a',date},{id:'c',date}],
    [{id:'new',date,workout:{estimatedMinutes:31}}]])
    assert.throws(()=>previewReplan(state,changes,slots,today));
  assert.throws(()=>previewReplan(state,[{id:'a',date}],[{...slots[0],protectedDay:true}],today));
  assert.equal(previewReplan(state,[{id:'new',date,workout}],slots,today).changes[0].type,'added');
});
