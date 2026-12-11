import {shiftCalendarDay} from './session-allocation.mjs';

const optionalWhole=(value,min,max)=>value===null||Number.isInteger(value)&&value>=min&&value<=max;
export function validDailyActivity(data) {
  return !!data && optionalWhole(data.steps,0,999999) && optionalWhole(data.activeKcal,0,50000) &&
    optionalWhole(data.totalKcal,0,50000) && optionalWhole(data.effort,1,10) &&
    (data.activeKcal===null || data.totalKcal===null || data.activeKcal<=data.totalKcal);
}

export function summarizeActivity(workouts,endDay) {
  const days=Array.from({length:7},(_,index)=>({
    day:shiftCalendarDay(endDay,index-6),workouts:0,strengthSets:0,conditioningSeconds:0,rir:{high:0,moderate:0,low:0,unknown:0},
  }));
  const byDay=new Map(days.map(item=>[item.day,item]));
  for(const row of workouts) {
    if(row.data.status!=='complete')continue;
    const item=byDay.get(row.day);
    if(!item)continue;
    item.workouts++;
    for(const entry of row.data.sets) {
      if(entry.reps>0){
        item.strengthSets++;
        const group=entry.rir==null?'unknown':entry.rir<=1?'high':entry.rir<=3?'moderate':'low';
        item.rir[group]++;
      }else if(entry.seconds>0)item.conditioningSeconds+=entry.seconds;
    }
  }
  return {days,trainingDays:days.filter(day=>day.workouts>0).length};
}
