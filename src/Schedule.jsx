import React,{useRef,useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Choice,Hero,Input,Row,Title} from './ui.jsx';
import {isCalendarDate,resolveWeek,validTimeZone,weekStart,weekStartAt} from './calendar.mjs';
import {clockMinute,clockText,eventLabels,parseSchedule,scheduleIssue} from './schedule-input.mjs';
import {dayNames,today} from './training.mjs';
import ScheduleDictation from './ScheduleDictation.jsx';

const scopes=[['recurring','Repeats weekly'],['week','This week only']];
const days=dayNames.map((name,index)=>[index,name.slice(0,3)]);
const types=Object.entries(eventLabels);
const localId='local';
function toForm(entries) {
  return entries.map(e=>({...e,start:clockText(e.startMinute),duration:String(e.minutes??'')}));
}
function fromForm(rows) {
  return rows.map(({type,weekday,start,duration})=>({
    type,weekday,startMinute:clockMinute(start),
    minutes:duration.trim()===''?null:/^\d+$/.test(duration.trim())?Number(duration):NaN,
  }));
}

export default function Schedule({template,overrides,onSave,onClose}) {
  const [source,setSource]=useState('');
  const [dictating,setDictating]=useState(false);
  const [reviewedSource,setReviewedSource]=useState('');
  const [scope,setScope]=useState('');
  const deviceZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  const [timeZone,setTimeZone]=useState(template?.data.timeZone||deviceZone);
  const [targetWeek,setTargetWeek]=useState(()=>weekStartAt(new Date(),template?.data.timeZone||deviceZone));
  const [rows,setRows]=useState(()=>toForm(template?.data.entries??[]));
  const [issues,setIssues]=useState([]);
  const [acknowledged,setAcknowledged]=useState(false);
  const [healthPause,setHealthPause]=useState(false);
  const [datedWeeks,setDatedWeeks]=useState([]);
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  const dateOk=isCalendarDate(targetWeek)&&weekStart(targetWeek)===targetWeek;
  const current=scope==='week'&&template&&dateOk?resolveWeek(template,overrides,targetWeek).entries:template?.data.entries??[];
  const proposed=fromForm(rows);
  const warning=scheduleIssue(proposed);
  const healthBlocked=healthPause&&proposed.some(entry=>entry.type==='training');
  const scopeBlocked=scope==='week'&&(!dateOk||!template);
  const dateBlocked=datedWeeks.length>0&&(scope!=='week'||datedWeeks.length!==1||datedWeeks[0]!==targetWeek);
  const sourceNeedsPreview=!!source.trim()&&source!==reviewedSource;
  const canSave=!sourceNeedsPreview&&!dictating&&!!scope&&!scopeBlocked&&!dateBlocked&&!warning&&!healthBlocked&&
    (scope==='week'||validTimeZone(timeZone))&&(issues.length===0||acknowledged);

  function interpret() {
    const draft=parseSchedule(source);
    setReviewedSource(source);
    setRows(toForm(draft.entries));
    setIssues(draft.issues);
    setDatedWeeks(draft.weeks);
    setHealthPause(draft.healthPause);
    setAcknowledged(false);
    if(draft.weeks.length===1){
      setScope('week');
      setTargetWeek(draft.weeks[0]);
    }
  }
  const update=(index,changes)=>setRows(all=>all.map((entry,i)=>i===index?{...entry,...changes}:entry));

  async function approve() {
    if(!canSave||saving.current)return;
    saving.current=true;
    setBusy(true);
    try {
      await onSave({
        scope,templateId:localId,timeZone,day:today(),targetWeek,entries:proposed,
        expectedTemplate:template,expectedOverride:overrides.find(r=>r.day===targetWeek),
      });
    } finally {
      saving.current=false;
      setBusy(false);
    }
  }

  return <>
    <Hero title="Schedule"><Body muted>Review your entries before saving a recurring schedule or a change for one week.</Body></Hero>
    <Card>
      <Input label="Describe your schedule" value={source} onChange={setSource} maxLength={1200} multiline/>
      <Body muted>Example: Cricket practice Tuesday and Thursday, a match Saturday, and 45 minutes to train Monday, Wednesday, and Friday.</Body>
      <ScheduleDictation onTranscript={setSource} onBusy={setDictating}/>
      {sourceNeedsPreview&&<Body muted>Preview the updated text before approving this schedule.</Body>}
      <Button label="Preview typed schedule" disabled={!source.trim()||busy||dictating} onPress={interpret}/>
    </Card>
    <Card>
      <Choice label="Save scope" values={scopes} value={scope} onChange={setScope}/>
      {scope==='week'?<>
        <Input label="Monday of this week (YYYY-MM-DD)" value={targetWeek} onChange={setTargetWeek} maxLength={10}/>
        <Body muted>Time zone · {template?.data.timeZone??timeZone}</Body>
        {!template&&<Body>Save a recurring schedule first. It can be empty.</Body>}
        {!dateOk&&<Body>Enter a Monday in YYYY-MM-DD format.</Body>}
      </>:<Input label="Time zone" value={timeZone} onChange={setTimeZone}/>}
      {dateBlocked&&<Body>The dated input needs one matching week. Edit the text and preview it again, or use one week at a time.</Body>}
      <Button label="Copy approved entries into editor" disabled={busy||scopeBlocked} onPress={()=>setRows(toForm(current))}/>
    </Card>
    <Card>
      <Title>Currently approved</Title>
      {current.length?current.map((entry,i)=><Body key={i}>{dayNames[entry.weekday]} · {eventLabels[entry.type]}{entry.startMinute===null?'':' · '+clockText(entry.startMinute)}{entry.minutes===null?'':' · '+entry.minutes+' min'}</Body>):<Body muted>No entries for this scope.</Body>}
    </Card>
    <Card>
      <Title>Proposed entries</Title>
      {issues.map(issue=><Body key={issue}>{issue}</Body>)}
      {!!issues.length&&<Button label={acknowledged?'Warnings reviewed':'I reviewed the warnings'} selected={acknowledged} onPress={()=>setAcknowledged(true)}/>}
      {!rows.length&&<Body muted>Saving an empty schedule clears the entries for the selected scope.</Body>}
      {rows.map((entry,i)=><Card key={i}>
        <Choice label="Day" values={days} value={entry.weekday} onChange={weekday=>update(i,{weekday})}/>
        <Choice label="Type" values={types} value={entry.type} onChange={type=>update(i,{type})}/>
        <Input label="Start (HH:MM, optional)" value={entry.start} onChange={start=>update(i,{start})} maxLength={5}/>
        <Input label="Minutes" value={entry.duration} onChange={duration=>update(i,{duration})} numeric maxLength={4}/>
        <Button label="Remove entry" onPress={()=>setRows(all=>all.filter((_,index)=>index!==i))}/>
      </Card>)}
      <Button label="Add entry" disabled={busy||rows.length>=100} onPress={()=>setRows(all=>[...all,{type:'training',weekday:0,start:'',duration:''}])}/>
      {warning&&<Body>{warning}</Body>}
      {healthBlocked&&<Body>Remove the training windows before approving this request.</Body>}
      <Row>
        <Button primary label="Approve and save" disabled={busy||!canSave} onPress={()=>{
          if(rows.length||!current.length)approve();
          else Alert.alert('Clear approved entries?','This clears the selected schedule scope.',[
            {text:'Cancel',style:'cancel'},{text:'Clear entries',onPress:approve},
          ]);
        }}/>
        <Button label="Cancel" disabled={busy} onPress={onClose}/>
      </Row>
    </Card>
  </>;
}
