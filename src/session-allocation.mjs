import {week} from './training.mjs';
import {cricketRoles,needsBowlingRecovery,prioritizeCricketMoves} from './cricket.mjs';

const warmupMinutes=8;
const cooldownMinutes=2;
const recoveryMinimum=8;
const prepSeconds=(warmupMinutes+cooldownMinutes)*60;

export function shiftCalendarDay(day,offset) {
  const date=new Date(day+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+offset);
  return date.toISOString().slice(0,10);
}

function conflicts(window,events) {
  return events.some(event=>event.type==='rest' ||
    window.startMinute===null || event.startMinute===null || event.minutes===null ||
    window.startMinute<event.startMinute+event.minutes &&
      event.startMinute<window.startMinute+window.minutes);
}

function easyMovement(profile) {
  const avoid=profile.avoid.toLowerCase().split(/[,\n]/).map(value=>value.trim()).filter(Boolean);
  if(avoid.some(term=>['aerobic','cardio','conditioning','endurance','locomotion'].includes(term)))return null;
  return ['easy walk','easy march'].find(move=>!avoid.some(term=>move.includes(term)))??null;
}

function strengthCost(move,sets) {
  // Reserve one minute per working set, 30 seconds for setup, and every inter-set rest.
  return 30+sets*60+(sets-1)*move.rest;
}

function fitWorkout(template,profile,minutes,movement) {
  let remaining=minutes*60-prepSeconds;
  const conditioningGoal=profile.goal==='Conditioning'&&movement;
  const cap=conditioningGoal?Math.min(12,Math.floor(remaining/60)):0;
  const priorityMinutes=cap>=4?cap:0;
  remaining-=priorityMinutes*60;
  const moves=[];
  for (const move of template.moves) {
    const sets=Math.min(move.sets,Math.floor((remaining-30+move.rest)/(60+move.rest)));
    // Keep at least two work sets when there is room for a lift.
    if(sets<2)continue;
    moves.push({...move,sets,progressionSets:move.sets});
    remaining-=strengthCost(move,sets);
  }
  const optional=template.conditioning?Math.min(template.conditioning.minutes,Math.floor(remaining/60)):0;
  const conditioningMinutes=priorityMinutes||(movement&&moves.length&&optional>=4?optional:0);
  if(!moves.length&&!conditioningMinutes)return null;
  return {
    title:moves.length?template.title:'Steady conditioning',
    moves,
    warmupMinutes,
    cooldownMinutes,
    estimatedMinutes:Math.ceil((minutes*60-remaining+(priorityMinutes?0:conditioningMinutes*60))/60),
    conditioning:conditioningMinutes?{
      title:'Steady conditioning',minutes:conditioningMinutes,
      text:'Keep a conversational effort with an '+movement+'.',
    }:null,
  };
}

function recoveryWorkout(minutes,movement) {
  if(!movement||minutes<recoveryMinimum)return null;
  const easy=Math.min(15,minutes-4);
  return {
    title:'Easy recovery',moves:[],warmupMinutes:2,cooldownMinutes:2,estimatedMinutes:easy+4,
    conditioning:{title:'Easy recovery',minutes:easy,text:'Keep a conversational effort with an '+movement+'.'},
  };
}

export function allocateWeek({profile,calendar,nextCalendar,highFatigue=false,cricketRole='none',bowlingSessions=[],asOf=calendar.weekStart}) {
  const {entries,weekStart}=calendar;
  const competitionDates=new Set([...entries,...(nextCalendar?.entries??[])]
    .filter(event=>event.type==='competition').map(event=>event.date));
  const templates=week(profile).filter(day=>!day.rest).map(template=>({
    ...template,moves:prioritizeCricketMoves(template.moves,cricketRole),
  }));
  const movement=easyMovement(profile);
  const slots=Array.from({length:7},(_,index)=>{
    const date=shiftCalendarDay(weekStart,index);
    const today=entries.filter(event=>event.date===date);
    const windows=today.filter(event=>event.type==='training');
    const commitments=today.filter(event=>event.type!=='training');
    const candidates=windows.filter(window=>!conflicts(window,commitments))
      .sort((a,b)=>b.minutes-a.minutes||(a.startMinute??1440)-(b.startMinute??1440));
    const window=candidates[0];
    if(!windows.length)return {date,commitments,reason:commitments.length?'No training window around the scheduled commitments.':'No training window approved.'};
    if(!window)return {date,commitments,reason:'Training window conflicts with an existing commitment or its timing is unknown.'};
    const protectedDay=competitionDates.has(date)||competitionDates.has(shiftCalendarDay(date,1));
    const bowlingRecovery=needsBowlingRecovery(cricketRole,bowlingSessions,shiftCalendarDay(date,-2),date,asOf);
    return {date,commitments,window,budget:Math.min(window.minutes,profile.minutes),protectedDay,bowlingRecovery};
  });

  let used=0;
  // Prefer normal windows before offering easy work around competition.
  const isProtected=slot=>slot.protectedDay||slot.bowlingRecovery;
  for(const slot of [...slots].sort((a,b)=>Number(!!isProtected(a))-Number(!!isProtected(b)))){
    if(!slot.window)continue;
    if(used>=profile.days){slot.weeklyLimit=true;slot.reason='Weekly training-day target already met.';continue;}
    const light=highFatigue||isProtected(slot);
    const template=templates[used%templates.length];
    const workout=light?recoveryWorkout(slot.budget,movement):fitWorkout(template,profile,slot.budget,movement);
    if(!workout){
      slot.reason=light?'Keep this window open for recovery. No suitable easy session fits.':'No suitable session fits the time budget with preparation and rest.';
      continue;
    }
    used++;
    slot.workout=workout;
    slot.reason=highFatigue?'Recent high fatigue. Only easy work is suggested.':
      slot.protectedDay?'Competition is today or tomorrow. Only easy work is suggested.':
      slot.bowlingRecovery?'Recent bowling effort or recovery favors easy work.':
      cricketRole!=='none'?'Fits the approved window. Exercise priority reflects '+cricketRoles[cricketRole].toLowerCase()+'.':
      'Fits the approved window, equipment, and training goal.';
  }
  return slots;
}
