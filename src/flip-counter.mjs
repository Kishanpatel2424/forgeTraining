export const flipDuration=220;
export function repDisplay(value){
  const raw=String(value??'').trim();
  return /^\d{1,3}$/.test(raw)?String(Number(raw)).padStart(2,'0'):'––';
}
export function timerDisplay(seconds){
  const n=Number.isFinite(seconds)?Math.max(0,Math.floor(seconds)):0;
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
export function stepReps(value,delta){
  const raw=String(value??'').trim();
  if(raw!==''&&!/^\d{1,3}$/.test(raw))return value;
  return String(Math.min(999,Math.max(0,Number(raw)+delta)));
}
