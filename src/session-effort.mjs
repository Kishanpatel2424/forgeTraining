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
  if(!effort||!duration||!effortScopeLabel(effort.scope)||effort.scope!==duration.scope||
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
