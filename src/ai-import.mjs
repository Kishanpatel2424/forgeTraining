import {isCalendarDate} from './calendar.mjs';
import {shiftCalendarDay} from './session-allocation.mjs';
import {movementEquipment} from './training.mjs';
import {eventsFor,localDay,options} from './ai-prompt.mjs';

const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const label=v=>typeof v==='string'&&v.trim().length>0&&v.length<=80&&!/[\x00-\x1F\u202a-\u202e\u2066-\u2069]/.test(v);
function exact(obj,keys){
  return !!obj&&typeof obj==='object'&&!Array.isArray(obj)&&
    Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
}

export function validSession(s){
  return exact(s,['date','title','minutes','strength','conditioning'])&&isCalendarDate(s.date)&&
    label(s.title)&&integer(s.minutes,5,60)&&Array.isArray(s.strength)&&s.strength.length<=8&&
    s.strength.every(m=>exact(m,['name','sets','reps','rest','rir'])&&label(m.name)&&
      integer(m.sets,1,5)&&integer(m.reps,1,20)&&integer(m.rest,0,300)&&integer(m.rir,1,8))&&
    (s.conditioning===null?s.strength.length>0:exact(s.conditioning,['name','minutes'])&&
      label(s.conditioning.name)&&integer(s.conditioning.minutes,1,60));
}

export function parseDraft(text){
  if(typeof text!=='string'||text.length>24000)throw Error('Use at most 24,000 characters.');
  let data;
  try{data=JSON.parse(text.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'));}
  catch{throw Error('Paste only the JSON response. Check commas and quotation marks.');}
  if(!exact(data,['sessions'])||!Array.isArray(data.sessions)||!integer(data.sessions.length,1,5))
    throw Error('Expected one sessions array containing 1–5 workouts.');
  data.sessions.forEach((s,i)=>{
    if(!validSession(s))throw Error('Session '+(i+1)+': check date, title, minutes, strength and conditioning against the prompt. Remove extra fields such as weights or instructions.');
  });
  return data.sessions;
}

function fits(events,minutes){
  return events.some(w=>w.type==='training'&&w.minutes>=minutes&&events.every(e=>
    e.type==='training'||(e.type!=='rest'&&w.startMinute!==null&&e.startMinute!==null&&e.minutes!==null&&
      (w.startMinute+minutes<=e.startMinute||w.startMinute>=e.startMinute+e.minutes))));
}

export function problems(sessions,context,start=localDay(context.schedule)){
  const {profile,schedule,workouts=[]}=context;
  const allowed=options(profile);
  const issues=[];
  const dates=new Set();
  if(sessions.length>profile.days)issues.push('Too many sessions for your weekly target.');
  for(const s of sessions){
    const flag=reason=>issues.push(s.date+' · '+reason);
    if(s.date<start||s.date>shiftCalendarDay(start,6))flag('Choose a date within the next seven days.');
    if(dates.has(s.date))flag('Only one workout per date.');
    dates.add(s.date);
    if(workouts.some(w=>w.day===s.date))flag('A workout already exists on this date.');
    if(schedule&&!fits(eventsFor(context,s.date),s.minutes))flag('No available approved training window.');
    if(s.minutes>profile.minutes)flag('Exceeds your session time limit.');
    let seconds=300+(s.conditioning?.minutes??0)*60,sets=0;
    for(const m of s.strength){
      if(!allowed.moves.includes(m.name)){
        const gear=movementEquipment(m.name);
        flag(m.name+(gear&&!profile.equipment.includes(gear)?' requires '+gear+'.':' is unknown, excluded or outside your experience level.'));
      }
      seconds+=30+60*m.sets+m.rest*(m.sets-1);
      sets+=m.sets;
    }
    if(s.conditioning&&!allowed.conditioning.includes(s.conditioning.name))
      flag('Choose an available conditioning exercise.');
    if(seconds>s.minutes*60)flag('Allow at least '+Math.ceil(seconds/60)+' minutes for these sections.');
    if(sets>(profile.experience==='New'?10:20))flag('High set count for this draft. Reduce volume before importing.');
  }
  return issues;
}

export function toWorkout(s){
  return {title:s.title,purpose:'Reviewed training suggestion',estimatedMinutes:s.minutes,warmupMinutes:5,
    moves:s.strength.map(({name,sets,reps,rest,rir})=>({name,sets,min:reps,max:reps,rest,target:rir,kg:null})),
    conditioning:s.conditioning?{title:s.conditioning.name,minutes:s.conditioning.minutes,
      text:s.conditioning.name+' for '+s.conditioning.minutes+' minutes. Log actual time.'}:null};
}
