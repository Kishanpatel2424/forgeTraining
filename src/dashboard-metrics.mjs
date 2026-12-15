export function weekBounds(day){
 const d=new Date(day+'T12:00:00Z');if(!Number.isFinite(d.getTime()))throw new Error('Invalid day');
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);const start=d.toISOString().slice(0,10);
 d.setUTCDate(d.getUTCDate()+6);return [start,d.toISOString().slice(0,10)];
}
export function weeklyMetrics(records,day){
 const [start,end]=weekBounds(day);
 const done=records.filter(r=>r.day>=start&&r.day<=end&&r.data.status==='complete');
 return {sessions:done.length,days:new Set(done.map(r=>r.day)).size,active:records.filter(r=>r.data.status==='active').length};
}
export function sessionMetrics(sets){
 const strength=sets.filter(s=>Number.isInteger(s.reps)&&s.reps>0);
 return {sets:strength.length,reps:strength.reduce((n,s)=>n+s.reps,0),volumeKg:strength.reduce((n,s)=>n+s.reps*(Number.isFinite(s.kg)&&s.kg>0?s.kg:0),0),conditioningSeconds:sets.filter(s=>s.reps==null).reduce((n,s)=>n+(Number.isFinite(s.seconds)&&s.seconds>0?s.seconds:0),0)};
}
export function goalFraction(value,total){return Number.isFinite(value)&&Number.isFinite(total)&&total>0?Math.max(0,Math.min(1,value/total)):0;}
