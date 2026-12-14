import test from 'node:test';
import assert from 'node:assert/strict';
import {openOutbox} from '../src/outbox.mjs';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
function adapter(file) {
  const sqlite=new DatabaseSync(file);
  const db={
    close:()=>sqlite.close(),
    execAsync:async sql=>sqlite.exec(sql),
    getFirstAsync:async (sql,args=[])=>sqlite.prepare(sql).get(...args),
    getAllAsync:async (sql,args)=>sqlite.prepare(sql).all(...args),
    runAsync:async (sql,args)=>sqlite.prepare(sql).run(...args),
    async withExclusiveTransactionAsync(fn) {
      sqlite.exec('BEGIN EXCLUSIVE');
      try {await fn(db);sqlite.exec('COMMIT');}
      catch(error){sqlite.exec('ROLLBACK');throw error;}
    },
  };
  return db;
}
const fixture=t=>{
  const dir=mkdtempSync(join(tmpdir(),'forge-db-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return join(dir,'forge.db');
};

const item={op:'one',kind:'workout',id:'w',baseRevision:0,value:{title:'Day one'}};
test('rollback, reopen, replay, tombstone and owner isolation',async t=>{
  const path=fixture(t);
  let db=adapter(path), owner='a';
  const open=()=>openOutbox(db,owner,()=>owner);
  const first=await open();
  await first.write(item);
  await assert.rejects(first.write({...item,value:{title:'wrong'}}));
  db.close();
  db=adapter(path);
  t.after(()=>db.close());
  const a=await open();
  assert.deepEqual((await a.records())[0].value,item.value);
  await a.write({...item,op:'two',baseRevision:1,deleted:true,value:null});
  assert.equal((await a.records())[0].deleted,true);
  const accepted=new Set();
  const server=async(user,data)=>{
    const id=user+data.op;
    if(!accepted.has(id)){accepted.add(id);throw Error('Lost response');}
    return {owner:user,op:data.op,status:'accepted'};
  };
  await assert.rejects(a.sendNext(server));
  assert.equal(await a.sendNext(server),'accepted');
  assert.deepEqual((await a.pending()).map(x=>x.op),['two']);
  await assert.rejects(a.sendNext(async()=>{owner='b';return {owner:'a',op:'two',status:'accepted'};}));
  await assert.rejects(a.records());
  const b=await open();
  assert.deepEqual(await b.pending(),[]);
  await b.write(item);
  owner='a';
  assert.equal((await a.pending()).length,1);
  assert.equal((await a.records())[0].deleted,true);
});
