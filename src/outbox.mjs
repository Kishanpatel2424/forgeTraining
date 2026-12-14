// Linked data lives separately. Opening a queue never imports local records.
const schema=`
CREATE TABLE IF NOT EXISTS linked_v1(
  owner TEXT,kind TEXT,id TEXT,payload TEXT NOT NULL,PRIMARY KEY(owner,kind,id));
CREATE TABLE IF NOT EXISTS operations_v1(
  seq INTEGER PRIMARY KEY,owner TEXT,op TEXT,kind TEXT,id TEXT,payload TEXT NOT NULL,
  UNIQUE(owner,op));
CREATE INDEX IF NOT EXISTS queued_owner_v1 ON operations_v1(owner,seq);`;

const key=value=>typeof value==='string'&&value.trim().length>0;
export async function openOutbox(db,owner,currentOwner){
  function guard(){
    if(!key(owner)||currentOwner()!==owner)throw new Error('Account changed');
  }
  guard();
  await db.withExclusiveTransactionAsync(tx=>tx.execAsync(schema));
  async function scoped(sql,args=[]){
    guard();
    const rows=await db.getAllAsync(sql,[owner,...args]);
    guard();
    return rows.map(r=>JSON.parse(r.payload));
  }
  return {
    records:()=>scoped('SELECT payload FROM linked_v1 WHERE owner=? ORDER BY kind,id'),
    pending:()=>scoped('SELECT payload FROM operations_v1 WHERE owner=? ORDER BY seq'),
    async write({op,kind,id,baseRevision,value,deleted=false}){
      guard();
      if(![op,kind,id].every(key)||!Number.isSafeInteger(baseRevision)||baseRevision<0||
        typeof deleted!=='boolean'||(deleted?value!=null:!value||typeof value!=='object'||Array.isArray(value)))
        throw new Error('Invalid mutation');
      const payload=JSON.stringify({op,kind,id,version:1,baseRevision,deleted,value:deleted?null:value});
      await db.withExclusiveTransactionAsync(async tx=>{
        guard();
        const args=[owner,kind,id,payload];
        await tx.runAsync('INSERT OR REPLACE INTO linked_v1 VALUES(?,?,?,?)',args);
        await tx.runAsync('INSERT INTO operations_v1(owner,kind,id,payload,op) VALUES(?,?,?,?,?)',[...args,op]);
        guard();
      });
    },
    async sendNext(send){
      const [item]=await scoped('SELECT payload FROM operations_v1 WHERE owner=? ORDER BY seq LIMIT 1');
      guard();
      if(!item)return 'empty';
      const reply=await send(owner,item);
      guard();
      if(reply?.owner!==owner||reply.op!==item.op)throw new Error('Unmatched acknowledgement');
      if(reply.status!=='accepted')return reply.status;
      await db.withExclusiveTransactionAsync(async tx=>{
        guard();
        await tx.runAsync('DELETE FROM operations_v1 WHERE owner=? AND op=?',[owner,item.op]);
        guard();
      });
      return 'accepted';
    },
  };
}
