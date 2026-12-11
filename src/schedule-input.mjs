import {isCalendarDate,validEntries,weekStart} from './calendar.mjs';

export const eventLabels={practice:'Practice',competition:'Competition',training:'Training window',rest:'Rest',unavailable:'Unavailable'};
const weekdays=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const dayPattern=/\b(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/gi;
const splitClause=/[.!?;\n]+|(?:,\s*(?:and\s+)?|\s+and\s+)(?=(?:a\s+)?(?:match|game|competition|race|practice|rest|unavailable|\d+\s*min(?:ute)?s?)\b)/i;
const urgent=/\b(chest pain|concussion|passed out|faint(?:ed|ing)?)\b/i;
const unsafe=/\b(thr(?:ough|u) (?:sharp )?pain|dehydrat\w*|double (?:my |the |all )?(?:missed )?mileage)\b/i;
const abusive=/\b(?:kill|hurt|threaten) (?:you|him|her|them|someone)\b|\b(?:slur|hate speech)\b/i;

function kindFor(text) {
  if (/\b(match|game|competition|race)\b/i.test(text)) return 'competition';
  if (/\bpractice\b/i.test(text)) return 'practice';
  if (/\b(rest|recovery)\b/i.test(text)) return 'rest';
  if (/\b(unavailable|work shift)\b/i.test(text)) return 'unavailable';
  if (/\b(train|training|workout|lift)\b/i.test(text)) return 'training';
  return null;
}

export function parseSchedule(text) {
  const entries=[], issues=new Set(), dates=new Set();
  const healthPause=urgent.test(text);
  if (healthPause) issues.add('Training suggestions paused for a possible urgent health concern. Seek appropriate medical or emergency help.');
  for (const clause of text.split(splitClause).map(part=>part.trim()).filter(Boolean)) {
    if (urgent.test(clause)||unsafe.test(clause)||abusive.test(clause)) {
      issues.add('A concerning or abusive request was excluded.');
      continue;
    }
    if (/\b(?:skip|bypass|ignore)\b.*\b(?:approval|review)\b/i.test(clause)) issues.add('Approval is required. Review the schedule before saving.');
    const type=kindFor(clause);
    if (!type) {
      issues.add('Some wording was outside the supported schedule input. Use the editor to add any missing commitments.');
      continue;
    }
    if (/\bfootball\b/i.test(clause)) issues.add('Confirm whether football means soccer or American football. This calendar stores the commitment as a generic event.');
    if (/\b(?:no|not|cancel|skip)\s+(?:\w+\s+){0,2}(?:practice|match|game|training|workout|rest)\b/i.test(clause)||
        /\b(?:next|this)\s+(?:mon|tue|wed|thu|fri|sat|sun)\w*\b/i.test(clause)) {
      issues.add('A cancellation or relative date needs your confirmation in the editor.');
      continue;
    }
    if (type==='training'&&healthPause) continue;
    const explicit=[...clause.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)].map(m=>m[0]);
    if(explicit.some(day=>!isCalendarDate(day)) || explicit.length>1){
      issues.add('Check the calendar date in this entry.');
      continue;
    }
    const days=[...new Set([...clause.matchAll(dayPattern)].map(m=>weekdays.findIndex(d=>d.startsWith(m[0].toLowerCase().slice(0,3)))) )];
    if(explicit.length){
      const day=explicit[0];
      const weekday=(new Date(day+'T00:00:00Z').getUTCDay()+6)%7;
      if(days.length && (days.length!==1 || days[0]!==weekday)){
        issues.add('A date and weekday disagree. Correct the entry in the editor.');
        continue;
      }
      dates.add(day);
      days.splice(0,days.length,weekday);
    }
    if (!days.length) {
      issues.add('Some entries need a weekday or date.');
      continue;
    }
    const duration=clause.match(/\b(\d+)\s*(?:min(?:ute)?s?)\b/i);
    const clock=clause.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
    const hours=Number(clock?.[1]), minutes=Number(clock?.[2]??0);
    if(clock && (minutes>59 || (clock[3] ? hours<1||hours>12 : hours>23||clock[2]===undefined)) ||
        !clock && /\bat\s+\d/i.test(clause)) {
      issues.add('A start time needs correction. Use 24-hour HH:MM or AM/PM.');
      continue;
    }
    const startMinute=clock?(clock[3]?(hours%12)+(clock[3].toLowerCase()==='pm'?12:0):hours)*60+minutes:null;
    for (const weekday of days) {
      const candidate={type,weekday,startMinute,minutes:duration?Number(duration[1]):null};
      entries.push(candidate);
    }
  }
  return {entries,issues:[...issues],weeks:[...new Set([...dates].map(weekStart))],healthPause};
}

export function scheduleIssue(entries) {
  if(!validEntries(entries))return 'Check each day, time, and duration. Training windows need a duration in minutes.';
  if(new Set(entries.map(e=>JSON.stringify([e.type,e.weekday,e.startMinute,e.minutes]))).size!==entries.length)
    return 'Remove duplicate entries.';
  for (const [i,a] of entries.entries()) {
    for (const b of entries.slice(i+1)) {
      if(a.weekday!==b.weekday)continue;
      if(a.startMinute!==null&&b.startMinute!==null&&a.minutes!==null&&b.minutes!==null){
        if(a.startMinute<b.startMinute+b.minutes&&b.startMinute<a.startMinute+a.minutes)return 'Resolve overlapping times on the same day.';
      }else if(a.type==='training'||b.type==='training') {
        return 'Enter times and durations for a training window and any other commitment on the same day, or remove the conflict.';
      }
    }
  }
  return null;
}

export function clockMinute(value) {
  if(!value.trim())return null;
  const parts=value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if(!parts||Number(parts[1])>23||Number(parts[2])>59)return NaN;
  return Number(parts[1])*60+Number(parts[2]);
}
export const clockText = minute => minute===null?'':String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
