import {toDisplay} from './training.mjs';
const cell=value=>{
  const content=String(value??'');
  const guarded=typeof value==='string'&&/^\s*[=+\-@]/.test(content)?"'"+content:content;
  return '"'+guarded.replaceAll('"','""')+'"';
};
export function workoutCsv(records,unit) {
  const header=['Date','Workout','Status','Fatigue','Workout notes','Entry','Exercise','Variation','Load ('+unit+')','Reps','RIR','Seconds','Distance (m)','Rounds','Intervals','Good form','Entry notes'];
  const rows=records.filter(r=>r.kind==='workout').flatMap(r=>r.data.sets.map((s,i)=>[
    r.day,r.data.title,r.data.status,r.data.fatigue,r.data.notes,i+1,s.name,s.variation,toDisplay(s.kg,unit),s.reps,s.rir,s.seconds,s.distance,s.rounds,s.intervals,s.form?'Yes':'',s.notes,
  ]));
  return '\ufeff'+[header,...rows].map(row=>row.map(cell).join(',')).join('\r\n');
}
