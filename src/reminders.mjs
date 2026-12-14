import {validTimeZone} from './calendar.mjs';

const copy={
  encouraging:['Your next session is ready.','Nice work showing up.'],
  playful:['Your sneakers would love some fresh air.','Your water bottle approves.'],
  sarcastic:['Plot twist. The gym bag has a purpose.','The couch has agreed to take you back.'],
};
const types=['start','effort','complete','missed'];
const minute=n=>Number.isInteger(n)&&n>=0&&n<1440;
export function validPreferences(p){
  return !!p&&validTimeZone(p.timeZone)&&Array.isArray(p.types)&&p.types.every(t=>types.includes(t))&&
    (p.tone==='off'||Object.hasOwn(copy,p.tone))&&minute(p.start)&&minute(p.end);
}
export function quietAt(p,instant){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:p.timeZone,hourCycle:'h23',
    hour:'2-digit',minute:'2-digit'}).formatToParts(instant);
  const value=type=>Number(parts.find(p=>p.type===type).value);
  const now=value('hour')*60+value('minute');
  return p.start<=p.end?now>=p.start&&now<p.end:now>=p.start||now<p.end;
}

// Reconcile only Forge-owned scheduled IDs. Never include workout data on the lock screen.
export function reconcile(p,permission,events,existing){
  const desired=new Map();
  if(validPreferences(p)&&permission==='granted'&&p.tone!=='off'){
    for(const {id,type,at,deleted,completed,promptOpen,scope} of events){
      if(!id||deleted||!Number.isSafeInteger(at)||!p.types.includes(type)||quietAt(p,at))continue;
      if((type==='start'||type==='missed')&&completed||type==='complete'&&!completed)continue;
      if(type==='effort'&&(promptOpen||!['session','metcon'].includes(scope)))continue;
      const key='forge:'+encodeURIComponent(id)+':'+type+(type==='effort'?':'+scope:'');
      const [start,complete]=copy[p.tone];
      const body={start,complete,missed:'Plans change. Rest or choose a new time.',
        effort:'How did that feel? You can record it whenever you like.'}[type];
      desired.set(key,{id:key,at,body});
    }
  }
  const old=new Map(existing.map(item=>[item.id,item]));
  return {
    cancel:[...old.keys()].filter(id=>id.startsWith('forge:')&&!desired.has(id)),
    upsert:[...desired.values()].filter(e=>old.get(e.id)?.at!==e.at||old.get(e.id)?.body!==e.body),
  };
}
