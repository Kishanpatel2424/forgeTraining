import React,{useRef,useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Input,Row,Title} from '../ui.jsx';
import {validDailyActivity} from '../daily-activity.mjs';

const fields=[
  ['steps','Steps'],
  ['activeKcal','Active calories (kcal)'],
  ['totalKcal','Total calories burned (kcal)'],
  ['effort','Overall effort (1–10)'],
];
const numeric=value=>!String(value).trim()?null:/^\d+$/.test(String(value).trim())?Number(value):NaN;

export default function ActivityEntry({day,record,put,onClose}) {
  const [form,setForm]=useState(()=>Object.fromEntries(fields.map(([key])=>[key,String(record?.data[key]??'')])));
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  async function save() {
    if(saving.current)return;
    const data=Object.fromEntries(fields.map(([key])=>[key,numeric(form[key])]));
    if(!validDailyActivity(data)){
      Alert.alert('Check activity totals','Use whole numbers and an effort rating from 1 to 10. Total calories cannot be lower than active calories.');
      return;
    }
    saving.current=true;
    setBusy(true);
    try{if(await put({kind:'daily-activity',id:day,day,data}))onClose();}
    finally{saving.current=false;setBusy(false);}
  }

  return <Card>
    <Title>Edit daily totals</Title>
    <Body muted>Enter readings from your tracker if available. Active calories are included in total calories. Leave unknown values blank.</Body>
    {fields.map(([key,label])=><Input key={key} label={label} value={form[key]} numeric maxLength={6}
      onChange={value=>setForm(old=>({...old,[key]:value}))}/>)}
    <Row><Button primary label="Save daily totals" disabled={busy} onPress={save}/>
      <Button label="Cancel" disabled={busy} onPress={onClose}/></Row>
  </Card>;
}
