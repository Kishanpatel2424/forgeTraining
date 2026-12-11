import React,{useRef,useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Choice,Hero,Input,Row,Title} from './ui.jsx';
import {isCalendarDate} from './calendar.mjs';
import {bowlingSummary,bowlingTypes,cricketRoles,effortOptions,recoveryOptions,validBowlingSession} from './cricket.mjs';
import {shiftCalendarDay} from './session-allocation.mjs';
import {id} from './store.mjs';
import {today} from './training.mjs';

const emptyLog=()=>({type:'practice',day:today(),deliveries:'',minutes:'',effort:'Unknown',recovery:'Unknown',notes:''});
const parseInteger=value=>!String(value).trim()?null:/^\d+$/.test(String(value).trim())?Number(value):NaN;

export default function Cricket({profile,sessions,put}) {
  const [role,setRole]=useState(profile?.data.role??'none');
  const [draft,setDraft]=useState(emptyLog);
  const [editingId,setEditingId]=useState(null);
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  const now=today();
  const totals=bowlingSummary(sessions,shiftCalendarDay(now,-6),now);
  const set=(key,value)=>setDraft(current=>({...current,[key]:value}));

  async function persist(record) {
    if(saving.current)return false;
    saving.current=true;
    setBusy(true);
    try{return await put(record);}
    finally{saving.current=false;setBusy(false);}
  }
  function clearDraft() {
    setEditingId(null);
    setDraft(emptyLog());
  }
  function edit(row) {
    setEditingId(row.id);
    setDraft({...row.data,day:row.day,deliveries:String(row.data.deliveries??''),minutes:String(row.data.minutes??'')});
  }
  async function saveLog() {
    const {day,...details}=draft;
    const data={...details,deliveries:parseInteger(details.deliveries),minutes:parseInteger(details.minutes),notes:details.notes.trim()};
    if(!isCalendarDate(day)||day>now||!validBowlingSession(data)){
      Alert.alert('Check bowling session','Use today or a past date, whole numbers for counts, and a valid duration. Leave a count blank if unknown.');
      return;
    }
    if(await persist({kind:'bowling-session',id:editingId??id(),day,data}))clearDraft();
  }

  return <>
    <Hero title="Cricket training"><Body muted>Choose the role you want the calendar to consider when it suggests supplemental training.</Body></Hero>
    <Card>
      <Choice label="Cricket focus" values={Object.entries(cricketRoles)} value={role} onChange={setRole}/>
      <Button label="Save cricket focus" disabled={busy} onPress={()=>persist({kind:'cricket-profile',id:'local',day:today(),data:{role}})}/>
    </Card>
    <Card>
      <Title>Bowling in the last 7 days</Title>
      {Object.entries(totals).map(([type,total])=><Body key={type}>
        {bowlingTypes[type]} · {total.deliveries} known deliveries across {total.sessions} sessions{total.unknown?' · '+total.unknown+' without a count':''}
      </Body>)}
      <Body muted>Log practice and matches separately. Counts are a record of what you did. Forge uses reported effort and recovery to suggest easier work after demanding pace bowling.</Body>
    </Card>
    <Card>
      <Title>{editingId?'Edit bowling session':'Log bowling session'}</Title>
      <Choice label="Session type" values={Object.entries(bowlingTypes)} value={draft.type} onChange={v=>set('type',v)}/>
      <Input label="Date (YYYY-MM-DD)" value={draft.day} onChange={v=>set('day',v)} maxLength={10}/>
      <Input label="Deliveries (optional)" value={draft.deliveries} onChange={v=>set('deliveries',v)} numeric maxLength={4}/>
      <Input label="Duration in minutes (optional)" value={draft.minutes} onChange={v=>set('minutes',v)} numeric maxLength={4}/>
      <Choice label="Effort" values={effortOptions} value={draft.effort} onChange={v=>set('effort',v)}/>
      <Choice label="Recovery" values={recoveryOptions} value={draft.recovery} onChange={v=>set('recovery',v)}/>
      <Input label="Recovery notes (optional)" value={draft.notes} onChange={v=>set('notes',v)} multiline maxLength={500}/>
      <Row>
        <Button primary label="Save bowling session" disabled={busy} onPress={saveLog}/>
        {editingId&&<Button label="Cancel edit" disabled={busy} onPress={clearDraft}/>}
      </Row>
    </Card>
    <Card>
      <Title>Bowling history</Title>
      {!sessions.length&&<Body muted>No bowling sessions logged.</Body>}
      {sessions.map(row=><Row key={row.id}>
        <Body>{row.day} · {bowlingTypes[row.data.type]} · {row.data.deliveries??'Unknown'} deliveries</Body>
        <Button label="Edit session" disabled={busy} onPress={()=>edit(row)}/>
      </Row>)}
    </Card>
  </>;
}
