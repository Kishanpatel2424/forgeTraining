import React,{useRef,useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Choice,Hero,Input,Title} from './ui.jsx';
import {defaultLift,liftEquipmentIssue,liftMinutes,liftOptions,liftWorkout,nextLift,validLiftProgram} from './lift-program.mjs';
import {dayNames,toDisplay,toKg,today} from './training.mjs';

const movements=Object.entries(liftOptions).map(([id,item])=>[id,item.name]);
const days=dayNames.map((day,index)=>[index,day]);
const numeric=value=>String(value).trim()===''?NaN:Number(String(value).replace(',','.'));

export default function LiftProgram({program,profile,workouts,put,onStart}) {
  const [form,setForm]=useState(()=>{
    const saved=program?.data??defaultLift;
    return {...saved,load:toDisplay(saved.kg,profile.unit),increment:toDisplay(saved.incrementKg,profile.unit)};
  });
  const [override,setOverride]=useState('');
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  const field=(key,value)=>setForm(current=>({...current,[key]:value}));
  const saved=program?.data;
  const recent=workouts.filter(row=>row.data.liftProgram&&row.data.status==='complete');
  const suggestion=saved?nextLift(saved,recent):null;
  const blocked=saved?liftEquipmentIssue(saved,profile):null;

  async function save() {
    if(saving.current)return;
    const {movement,weekday,coached}=form;
    const data={movement,weekday,coached,sets:numeric(form.sets),reps:numeric(form.reps),rest:numeric(form.rest),
      rir:numeric(form.rir),kg:toKg(numeric(form.load),profile.unit),incrementKg:toKg(numeric(form.increment),profile.unit)};
    if(!validLiftProgram(data)){
      Alert.alert('Check lift prescription','Confirm coaching for power cleans and enter valid sets, reps, rest, load, increment and effort.');
      return;
    }
    saving.current=true;setBusy(true);
    try{if(await put({kind:'lift-program',id:'local',day:today(),data}))setOverride('');}
    finally{saving.current=false;setBusy(false);}
  }
  function start() {
    const kg=override.trim()===''?suggestion.kg:toKg(numeric(override),profile.unit);
    if(!Number.isFinite(kg)||kg<0||kg>500){Alert.alert('Check the session load');return;}
    onStart(liftWorkout(saved,kg));
  }

  return <>
    <Hero title="Lift program"><Body muted>Plan a repeatable lift session. Use the workout log for actual sets, good form, reps in reserve and technique notes.</Body></Hero>
    {saved&&<Card>
      <Title>{liftOptions[saved.movement].name}</Title>
      <Body>{dayNames[saved.weekday]} · {saved.sets} × {saved.reps} · {saved.rest}s rest · about {liftMinutes(saved)} min</Body>
      <Body>Suggested load · {toDisplay(suggestion.kg,profile.unit)} {profile.unit}</Body>
      <Body muted>{suggestion.reason}</Body>
      {blocked&&<Body>{blocked}</Body>}
      <Input label={'Session load override ('+profile.unit+')'} value={override} onChange={setOverride} numeric/>
      <Button primary label="Start standalone lift session" disabled={busy||!!blocked} onPress={start}/>
    </Card>}
    <Card>
      <Title>Recurring prescription</Title>
      <Choice label="Movement" values={movements} value={form.movement} onChange={value=>{
        if(value===form.movement)return;
        setForm(current=>({...current,movement:value,load:'0',coached:false}));
      }}/>
      <Body muted>{liftOptions[form.movement].guidance}</Body>
      {form.movement==='clean'&&<Button label="I practiced this lift with a qualified coach" selected={form.coached} onPress={()=>field('coached',!form.coached)}/>}
      <Choice label="Preferred weekday" values={days} value={form.weekday} onChange={value=>field('weekday',value)}/>
      {[['sets','Sets'],['reps','Reps per set'],['rest','Rest seconds'],['rir','Minimum reps in reserve'],
        ['load','Starting load ('+profile.unit+')'],['increment','Load increment ('+profile.unit+')']].map(([key,label])=>
        <Input key={key} label={label} value={form[key]} onChange={value=>field(key,value)} numeric/>)}
      <Button label="Save recurring lift" disabled={busy} onPress={save}/>
    </Card>
    <Card>
      <Title>Completed lift sessions</Title>
      {!recent.length&&<Body muted>No completed lift sessions yet.</Body>}
      {recent.map(row=><Body key={row.id}>{row.day} · {liftOptions[row.data.liftProgram.movement].name} · {row.data.sets.length} entries · planned {toDisplay(row.data.liftProgram.sessionKg,profile.unit)} {profile.unit}</Body>)}
    </Card>
  </>;
}
