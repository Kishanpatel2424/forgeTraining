export const effortScopes=[['wod','WOD only'],['session','Full session']];
export const effortScopeLabel=scope=>effortScopes.find(([id])=>id===scope)?.[1];
const whole=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;

export function validEffortTarget(target,conditioning) {
  return !!target&&!!effortScopeLabel(target.scope)&&(target.scope!=='wod'||!!conditioning)&&
    whole(target.min,0,10)&&whole(target.max,target.min,10);
}
export function validSessionEffort(effort,conditioning) {
  return !!effort&&!!effortScopeLabel(effort.scope)&&(effort.scope!=='wod'||!!conditioning)&&
    whole(effort.rating,0,10)&&(effort.seconds===null||whole(effort.seconds,1,86400))&&
    Number.isSafeInteger(effort.recordedAt)&&effort.recordedAt>0;
}
export function sessionLoad(effort,duration) {
  if(!effort||!duration||(!effortScopeLabel(effort.scope)&&effort.scope!=='metcon')||effort.scope!==duration.scope||
    !whole(effort.rating,0,10)||!whole(duration.seconds,1,86400))return null;
  return duration.seconds/60*effort.rating;
}
export function effortDescription(rating) {
  if(rating<=2)return 'Very easy';
  if(rating<=4)return 'Easy to moderate';
  if(rating<=6)return 'Moderate to challenging';
  if(rating<=8)return 'Hard';
  return rating===9?'Very hard':'Maximal';
}

// Scoped records take precedence. Legacy entries are read without rewriting history.
export function workoutEffort(workout) {
  const scoped = (saved, legacy) => {
    if (saved !== undefined) return saved;
    if (!legacy) return {};
    const {scope, ...values} = legacy;
    return {[scope === 'wod' ? 'metcon' : 'session']: values};
  };
  return {
    actual: scoped(workout.actualEffort, workout.sessionEffort),
    planned: scoped(workout.plannedEffort, workout.effortTarget),
  };
}

function validScopedEntries(entries, conditioning, validEntry) {
  return !!entries && typeof entries === 'object' && !Array.isArray(entries) &&
    Object.entries(entries).every(([scope, entry]) =>
      (scope === 'session' || scope === 'metcon' && !!conditioning) &&
      !!entry && typeof entry === 'object' && !Array.isArray(entry) && validEntry(entry));
}

export function validActualEffort(entries, conditioning) {
  return validScopedEntries(entries, conditioning, entry =>
    (entry.rating === null || whole(entry.rating, 0, 10)) &&
    (entry.seconds === null || whole(entry.seconds, 1, 86400)) &&
    Number.isSafeInteger(entry.recordedAt) && entry.recordedAt > 0);
}

export function validPlannedEffort(entries, conditioning) {
  return validScopedEntries(entries, conditioning, entry =>
    whole(entry.min, 0, 10) && whole(entry.max, entry.min, 10));
}
