const maxSeconds=24*60*60;
export function validWorkoutTimer(timer) {
  return timer != null && ['rest','wod'].includes(timer.kind) &&
    Number.isSafeInteger(timer.startedAt) && timer.startedAt>0 &&
    Number.isInteger(timer.seconds) && timer.seconds>0 && timer.seconds<=maxSeconds &&
    Number.isSafeInteger(timer.startedAt+timer.seconds*1000);
}

export function startTimer(kind,seconds,startedAt=Date.now()) {
  const timer={kind,seconds,startedAt};
  if(!validWorkoutTimer(timer))throw new RangeError('Invalid timer.');
  return timer;
}

export function remainingSeconds(timer,now=Date.now()) {
  return Math.min(timer.seconds,Math.max(0,Math.ceil((timer.startedAt+timer.seconds*1000-now)/1000)));
}

export function timerAfterEntry(data,set,sets,now=Date.now()) {
  if(data.timer?.kind==='wod' && remainingSeconds(data.timer,now)>0)return data.timer;
  const goal=data.prescription?.find(move=>move.name===set.name);
  const completed=sets.filter(entry=>entry.name===set.name&&entry.reps>0).length;
  if(set.reps>0 && goal?.rest>0 && completed<goal.sets)return startTimer('rest',goal.rest,now);
  return data.timer?.kind==='wod'?data.timer:null;
}
