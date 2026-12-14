import {isCalendarDate} from './calendar.mjs';

// Input sessions use stable program IDs. Only proposed placements can move.
// The caller supplies windows from allocateWeek and a local calendar date.
export function previewReplan(state,placements,slots,today){
  if(!isCalendarDate(today))throw new Error('Invalid date');
  const allowed=new Map(slots.filter(s=>s.window&&s.workout).map(s=>[s.date,s]));
  const existing=new Map(state.sessions.map(s=>[s.id,s]));
  const fixed=state.sessions.filter(s=>s.status!=='planned'||s.date<=today);
  const occupied=new Set(fixed.map(s=>s.date));
  const next=[...fixed], changes=[], seen=new Set();
  if(existing.size!==state.sessions.length)throw new Error('Duplicate session');
  for(const {id,date,workout} of placements){
    const old=existing.get(id);
    const slot=allowed.get(date);
    if(!id||seen.has(id)||fixed.includes(old)||!isCalendarDate(date)||date<=today||
       occupied.has(date)||!slot)throw new Error('Unavailable placement');
    const session=old??{id,workout,status:'planned'};
    if(!(session.workout?.estimatedMinutes>0&&session.workout.estimatedMinutes<=slot.budget)||
       ((slot.protectedDay||slot.bowlingRecovery)&&session.workout.title!=='Easy recovery'))
      throw new Error('Workout does not fit');
    seen.add(id);
    occupied.add(date);
    next.push({...session,date});
    if(old?.date!==date)changes.push({id,type:old?'moved':'added',from:old?.date,to:date});
  }
  for(const s of state.sessions){
    if(!fixed.includes(s)&&!seen.has(s.id))changes.push({id:s.id,type:'omitted',from:s.date});
  }
  return {before:JSON.stringify(state),today,changes,sessions:next};
}

// Invoke inside the caller's write transaction after re-reading the current revision.
export function applyReplan(current,preview,today,approved=false){
  if(approved!==true)return current;
  if(today!==preview.today||JSON.stringify(current)!==preview.before)throw new Error('Review the updated plan');
  return {...current,sessions:preview.sessions,revision:current.revision+1};
}
