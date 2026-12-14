import {benchmarkConditions,validCrossFitAttempt,compareBenchmarkAttempts,catalog} from './crossfit.mjs';
import {isCalendarDate} from './calendar.mjs';

// Call only on explicit submission. Ordinary sync has no dependency on this module.
export function projectScore(record,consent){
  if(consent?.optIn!==true||consent?.submit!==true||!record?.id||consent.resultId!==record.id||
    record.kind!=='crossfit-attempt'||!isCalendarDate(record.day))throw new Error('Confirm this result');
  const displayName=consent.displayName;
  if(typeof displayName!=='string'||!/^[-\p{L}\p{N}_ ]{2,32}$/u.test(displayName)||
    displayName!==displayName.trim())throw new Error('Choose a display name');
  if(!validCrossFitAttempt(record.data))throw new Error('Invalid result');
  const {conditions:c,score:s}=record.data;
  if(c.version!==catalog[c.key].version)throw new Error('Unsupported version');
  if(c.variant==='scaled'&&consent.publicSetup!==c.setup)throw new Error('Review the public setup text');
  // Rebuild from catalog fields so private nested metadata cannot pass through.
  const conditions=benchmarkConditions(c.key,c.variant,{setup:c.setup,cap:c.cap,loadLb:c.moves[0].loadLb});
  const score=s.status==='rounds'?{status:s.status,rounds:s.rounds,reps:s.reps}:
    s.status==='finished'?{status:s.status,seconds:s.seconds}:{status:s.status,reps:s.reps};
  return {day:record.day,displayName,conditions,score,label:'Self-reported'};
}

// Public submission IDs are separate from private workout IDs.
export function rankLike(reference,rows){
  return rows.filter(row=>compareBenchmarkAttempts(reference,row)!==null)
    .sort((a,b)=>compareBenchmarkAttempts(b,a).change||
      (a.publicId<b.publicId?-1:a.publicId>b.publicId?1:0));
}
