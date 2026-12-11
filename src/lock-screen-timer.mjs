import {validWorkoutTimer} from './workout-timer.mjs';

export function selectLockScreenTimer(workouts,now=Date.now()) {
  let latest=null;
  for(const {data} of workouts) {
    const timer=data.timer;
    if(data.status!=='active'||!validWorkoutTimer(timer))continue;
    const deadline=timer.startedAt+timer.seconds*1000;
    if(deadline<=now||deadline-now>86400000)continue;
    if(!latest||timer.startedAt>latest.startedAt)latest={kind:timer.kind,deadline,startedAt:timer.startedAt};
  }
  return latest?{kind:latest.kind,deadline:latest.deadline}:null;
}
