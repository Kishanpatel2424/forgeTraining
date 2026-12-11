export const liftOptions={
  drill:{name:'High-hang pull drill',guidance:'Practice the starting position and controlled pull with a technique stick or unloaded implement.'},
  clean:{name:'Power clean',guidance:'Use coached setup and receiving-position drills first. End the set if technique changes.'},
  hinge:{name:'Dumbbell Romanian deadlift',guidance:'Use a controlled hinge as a strength alternative to a technical catch.'},
};
export const defaultLift={movement:'drill',weekday:0,sets:3,reps:3,rest:120,kg:0,incrementKg:1,rir:3,coached:false};
const integer=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
const load=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;

export function validLiftProgram(data) {
  return !!data&&Object.hasOwn(liftOptions,data.movement)&&integer(data.weekday,0,6)&&
    integer(data.sets,1,6)&&integer(data.reps,1,5)&&integer(data.rest,30,300)&&
    load(data.kg,0,500)&&load(data.incrementKg,0.1,10)&&integer(data.rir,1,6)&&
    typeof data.coached==='boolean'&&(data.movement!=='clean'||data.coached);
}
export const validLiftSnapshot=value=>validLiftProgram(value)&&load(value.sessionKg,0,500);

export function nextLift(program,workouts) {
  const last=workouts.filter(row=>row.data.status==='complete'&&row.data.liftProgram?.movement===program.movement)
    .sort((a,b)=>b.day.localeCompare(a.day)||b.id.localeCompare(a.id))[0];
  if(!last||Object.keys(defaultLift).some(key=>last.data.liftProgram[key]!==program[key]))
    return {kg:program.kg,reason:'Start with the saved prescription.'};
  const previous=last.data.liftProgram;
  const working=last.data.sets.filter(set=>set.name===liftOptions[program.movement].name);
  const completed=working.length===program.sets&&working.every(set=>set.reps===program.reps&&
    set.kg!==null&&Math.abs(set.kg-previous.sessionKg)<0.005&&set.form&&set.rir!==null&&set.rir>=program.rir);
  if(last.data.fatigue==='High')return {kg:previous.sessionKg,reason:'High fatigue was recorded. Consider reducing the load or repeating a light technique session.'};
  if(program.movement==='drill'||!completed||previous.sessionKg===0)
    return {kg:previous.sessionKg,reason:'Repeat or reduce the load. An increase requires every set at the planned load, good form, and the target reps in reserve.'};
  const kg=Math.min(500,Math.round((previous.sessionKg+program.incrementKg)*100)/100);
  return {kg,reason:'All planned sets met the load, technique, and effort targets. Review this small increase before logging.'};
}

export const liftMinutes=program=>Math.ceil(8+(program.sets*60+(program.sets-1)*program.rest)/60);
export function liftAvailability(program,slot,workoutProfile,highFatigue) {
  if(!slot?.window)return 'No approved training window can fit this lift.';
  if(slot.weeklyLimit)return 'Weekly training-day target already met.';
  if(slot.protectedDay||slot.bowlingRecovery||highFatigue)return 'Keep this window easy due to competition or recent fatigue.';
  if(slot.budget<liftMinutes(program))return 'The available window is too short for preparation, sets, and rest.';
  return liftEquipmentIssue(program,workoutProfile);
}
export function liftEquipmentIssue(program,workoutProfile) {
  const avoid=workoutProfile.avoid.toLowerCase().split(/[,\n]/).map(x=>x.trim()).filter(Boolean);
  const name=liftOptions[program.movement].name.toLowerCase();
  const patterns=program.movement==='hinge'?['hinge','deadlift']:['power clean','olympic lift'];
  if(avoid.some(term=>name.includes(term)||patterns.includes(term)))return 'This movement matches an exercise exclusion.';
  if(program.movement==='clean'&&!workoutProfile.equipment.includes('Barbell'))return 'A barbell is required for this power-clean session.';
  if(program.movement==='hinge'&&!workoutProfile.equipment.includes('Dumbbells'))return 'Dumbbells are required for this hinge option.';
  return null;
}
export function liftWorkout(program,kg) {
  const {name}=liftOptions[program.movement];
  return {
    title:name+' · Lift program',conditioning:null,liftProgram:{...program,sessionKg:kg},
    moves:[{name,pattern:'lift-program',sets:program.sets,min:program.reps,max:program.reps,
      rest:program.rest,target:program.rir,kg}],
  };
}
