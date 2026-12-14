import {resolveWeek} from './calendar.mjs';
import {choices,today} from './training.mjs';
import {shiftCalendarDay} from './session-allocation.mjs';

export const patterns=['squat','hinge','push','pull','core'];
export const cardio=['Easy march','Easy walk','Easy run'];
export function options(profile){
  const moves=patterns.flatMap(pattern=>choices(pattern,profile));
  const avoid=profile.avoid.toLowerCase().split(/[,\n]/).map(s=>s.trim()).filter(Boolean);
  const conditioning=cardio.filter(name=>(name!=='Easy run'||profile.equipment.includes('Run space'))&&
    !avoid.some(word=>name.toLowerCase().includes(word)||['cardio','conditioning','endurance'].includes(word)));
  return {moves,conditioning};
}

export function localDay(schedule,now=new Date()){
  if(!schedule)return today();
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:schedule.data.timeZone,
    year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
}
export function eventsFor({schedule,overrides=[]},date){
  return schedule?resolveWeek(schedule,overrides,date).entries.filter(e=>e.date===date):[];
}

export function buildPrompt(context,include={},start=localDay(context.schedule)){
  const {profile,workouts=[],benchmarks=[]}=context;
  const dates=Array.from({length:7},(_,i)=>shiftCalendarDay(start,i));
  const info={dates,maxSessions:profile.days,maxMinutes:profile.minutes};
  if(include.profile)Object.assign(info,{goal:profile.goal,experience:profile.experience,equipment:profile.equipment});
  if(include.schedule&&context.schedule)info.calendar=dates.flatMap(date=>eventsFor(context,date)
    .map(({type,startMinute,minutes})=>({date,type,startMinute,minutes})));
  if(include.history)info.recent=workouts.filter(r=>r.data.status==='complete').slice(0,3)
    .map(r=>({date:r.day,entries:r.data.sets.length}));
  if(include.benchmarks)info.benchmarks=benchmarks.slice(0,3)
    .map(({day,data})=>({date:day,type:data.type,result:data.result,distance:data.distance}));
  // Never interpolate notes, exclusions, custom movement labels or the entire profile.
  const allowed=include.profile?options(profile):options({equipment:[],experience:'New',avoid:''});
  const sample={sessions:[{date:start,title:'Strength practice',minutes:20,
    strength:allowed.moves.length?[{name:allowed.moves[0],sets:2,reps:8,rest:60,rir:3}]:[],
    conditioning:allowed.conditioning.length?{name:allowed.conditioning[0],minutes:5}:null}]};
  return [
    'Suggest a workout plan. Return only JSON matching this example with exactly these fields.',
    JSON.stringify(sample),
    'Use distinct listed dates. Respect training windows and avoid other events. If a calendar is supplied, use only dates with training windows.',
    'Use only names below. Use [] for no strength or null for no conditioning. Include at least one section.',
    'Use whole numbers. Sets 1-5, reps 1-20, rest 0-300 seconds, rir 1-8 (reps in reserve). No weights or extra instructions.',
    'Allow 5 min warm-up, 1 min per set, 30 seconds per movement setup, rest between sets and conditioning minutes within total minutes.',
    'Available choices: '+JSON.stringify(allowed),
    'Constraints: '+JSON.stringify(info),
  ].join('\n');
}
