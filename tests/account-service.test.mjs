import test from 'node:test';
import assert from 'node:assert/strict';
import {testAccountService} from '../src/account-service.mjs';
const service=()=>testAccountService(async token=>token==='invalid'?null:
  {sub:token,exp:token==='expired'?1:100},()=>2000);
const op={kind:'workout',id:'same',version:1,baseRevision:0,op:'one',deleted:false,value:{title:'A'}};
test('list, read, replay, edit and deletion are isolated by verified owner',async()=>{
  const api=service();
  const reply=await api.mutate('a',op);
  assert.deepEqual(await api.mutate('a',op),reply);
  assert.equal(await api.read('b',op.kind,op.id),null);
  assert.deepEqual(await api.list('b'),[]);
  await assert.rejects(api.mutate('b',{...op,owner:'a'}));
  await assert.rejects(api.mutate('a',{...op,value:{title:'B'}}));
  const remove={...op,op:'two',baseRevision:1,deleted:true,value:null};
  assert.equal((await api.mutate('b',remove)).status,'conflict');
  await api.mutate('b',{...op,value:{title:'B'}});
  await api.mutate('a',remove);
  assert.deepEqual(await api.list('a'),[]);
  assert.equal((await api.read('b',op.kind,op.id)).value.title,'B');
  assert.equal((await api.mutate('a',{...op,op:'three'})).status,'conflict');
});
test('expired or invalid identities cannot list, read or write',async()=>{
  const api=service();
  for(const token of ['expired','invalid']){
    await assert.rejects(api.list(token));
    await assert.rejects(api.read(token,op.kind,op.id));
    await assert.rejects(api.mutate(token,op));
  }
});
