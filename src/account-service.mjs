// Reference implementation for disposable integration tests only.
// Production needs a verified identity provider and transactional ownership policies.
export function testAccountService(verify,now=Date.now){
  const accounts=new Map();
  async function account(token){
    const claims=await verify(token);
    if(typeof claims?.sub!=='string'||!claims.sub.trim()||!Number.isFinite(claims.exp)||
       claims.exp*1000<=now())throw new Error('Sign in again');
    const owner=claims.sub;
    if(!accounts.has(owner))accounts.set(owner,{owner,records:new Map(),receipts:new Map()});
    return accounts.get(owner);
  }
  const clone=data=>JSON.parse(JSON.stringify(data));
  const key=(kind,id)=>JSON.stringify([kind,id]);
  return {
    async list(token){
      const {records}=await account(token);
      return clone([...records.values()].filter(row=>!row.deleted));
    },
    async read(token,kind,id){
      const row=(await account(token)).records.get(key(kind,id));
      return row&&!row.deleted?clone(row):null;
    },
    async mutate(token,input){
      const {owner,records,receipts}=await account(token);
      const data=clone(input);
      const {op,kind,id,version,baseRevision,deleted,value}=data;
      if(Object.hasOwn(data,'owner')||version!==1||![op,kind,id].every(x=>typeof x==='string'&&x.trim())||
        !Number.isSafeInteger(baseRevision)||baseRevision<0||typeof deleted!=='boolean'||
        (deleted?value!==null:!value||typeof value!=='object'||Array.isArray(value)))throw new Error('Invalid operation');
      const fingerprint=JSON.stringify([kind,id,version,baseRevision,deleted,value]);
      const previous=receipts.get(op);
      if(previous){
        if(previous.fingerprint!==fingerprint)throw new Error('Operation reused');
        return clone(previous.reply);
      }
      const address=key(kind,id);
      const revision=records.get(address)?.revision??0;
      if(baseRevision!==revision)return {owner,op,status:'conflict',revision};
      const reply={owner,op,status:'accepted',revision:revision+1};
      records.set(address,{kind,id,deleted,value,revision:reply.revision});
      receipts.set(op,{fingerprint,reply});
      return clone(reply);
    },
  };
}
