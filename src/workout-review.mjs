import {movementEquipment} from './training.mjs';
import {workoutEffort,validActualEffort} from './session-effort.mjs';

export function snapshot(plan) {
  const {purpose,warmupMinutes,cooldownMinutes,estimatedMinutes}=plan;
  return {purpose,warmupMinutes,cooldownMinutes,estimatedMinutes,
    ...(plan.effortTarget?{plannedEffort:workoutEffort(plan).planned}:{})};
}

export function overview(data) {
  const sections=[], gear=new Set();
  let seconds=0;
  function timed(label,minutes) {
    if(Number.isFinite(minutes)&&minutes>0){
      seconds+=minutes*60;
      sections.push(label+' · '+minutes+' min');
    }
  }
  timed('Warm-up',data.warmupMinutes);
  for(const move of data.prescription??[]){
    const equipment=movementEquipment(move.name);
    if(equipment)gear.add(equipment);
    seconds+=30+60*move.sets+(move.sets-1)*move.rest;
    sections.push((move.section==='skill'?'Skill':'Strength')+' · '+move.name+' · '+
      move.sets+' × '+move.min+'–'+move.max+' reps · '+move.target+' RIR · '+move.rest+' s rest');
    if(typeof move.scaling==='string'&&move.scaling)sections.push('Scale · '+move.scaling);
  }
  const block=data.conditioning;
  if(block){
    const label=block.title==='Easy recovery'?'Recovery':block.title==='Steady conditioning'?'Endurance':'Metcon';
    timed(label+' · '+block.title,block.minutes);
    sections.push(block.text);
    if(typeof block.scaling==='string'&&block.scaling)sections.push('Scale · '+block.scaling);
  }
  timed('Cool-down',data.cooldownMinutes);
  return {sections,gear:[...gear],minutes:Number.isFinite(data.estimatedMinutes)&&data.estimatedMinutes>0?
    data.estimatedMinutes:Math.ceil(seconds/60)};
}

export function recordEffort(workout,scope,entry) {
  const actualEffort={...workoutEffort(workout).actual,[scope]:entry};
  if(!validActualEffort(actualEffort,workout.conditioning)||
     (scope==='session'&&workout.status!=='complete'))throw new Error('Invalid effort');
  const {sessionEffort,...rest}=workout;
  return {...rest,actualEffort};
}
