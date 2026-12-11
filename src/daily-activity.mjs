import {shiftCalendarDay} from './session-allocation.mjs';

export function summarizeActivity(workouts,endDay) {
  const days=Array.from({length:7},(_,index)=>({
    day:shiftCalendarDay(endDay,index-6),workouts:0,strengthSets:0,conditioningSeconds:0,
  }));
  const byDay=new Map(days.map(item=>[item.day,item]));
  for(const row of workouts) {
    if(row.data.status!=='complete')continue;
    const item=byDay.get(row.day);
    if(!item)continue;
    item.workouts++;
    for(const entry of row.data.sets) {
      if(entry.reps>0)item.strengthSets++;
      else if(entry.seconds>0)item.conditioningSeconds+=entry.seconds;
    }
  }
  return {days,trainingDays:days.filter(day=>day.workouts>0).length};
}
