const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const events = ['practice', 'competition', 'training', 'rest', 'unavailable'];

export function isCalendarDate(value) {
  return typeof value === 'string' && datePattern.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}

function dateFormatter(timeZone) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone, calendar:'gregory', numberingSystem:'latn',
    year:'numeric', month:'2-digit', day:'2-digit',
  });
}

export function validTimeZone(value) {
  if (typeof value !== 'string' || !/^[A-Za-z][A-Za-z0-9_+/-]{0,99}$/.test(value)) return false;
  try { dateFormatter(value); return true; }
  catch { return false; }
}

function midnight(day) {
  return new Date(day+'T00:00:00.000Z');
}

export function weekStart(day) {
  if (!isCalendarDate(day)) throw new RangeError('Expected a local calendar date.');
  const date=midnight(day);
  date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
  const monday=date.toISOString().slice(0,10);
  if (!isCalendarDate(monday)) throw new RangeError('Week is outside the supported date range.');
  return monday;
}

export function weekStartAt(instant, timeZone) {
  const parts=Object.fromEntries(dateFormatter(timeZone).formatToParts(instant)
    .map(({type,value})=>[type,value]));
  return weekStart(parts.year.padStart(4,'0')+'-'+parts.month+'-'+parts.day);
}

export function validEntries(entries) {
  return Array.isArray(entries) && entries.length<=100 && entries.every(entry=>{
    if (!entry || !events.includes(entry.type) || !Number.isInteger(entry.weekday) ||
        entry.weekday<0 || entry.weekday>6) return false;
    const {startMinute, minutes, type} = entry;
    return (startMinute===null || Number.isInteger(startMinute) && startMinute>=0 && startMinute<1440) &&
      (minutes===null ? type!=='training' : Number.isInteger(minutes) && minutes>=1 && minutes<=1440 &&
        (startMinute===null || startMinute+minutes<=1440));
  });
}

// An override replaces the approved template for one local week. UTC date
// arithmetic keeps civil dates stable across DST without changing wall times.
export function resolveWeek(template, overrides, day) {
  const start=weekStart(day);
  const override=overrides.find(record=>record.data.templateId===template.id && record.day===start);
  return {
    weekStart:start,
    timeZone:template.data.timeZone,
    entries:(override?.data.entries ?? template.data.entries).map(entry=>{
      const date=midnight(start);
      date.setUTCDate(date.getUTCDate()+entry.weekday);
      return {...entry,date:date.toISOString().slice(0,10)};
    }),
  };
}
