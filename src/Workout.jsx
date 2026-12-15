import {overview,recordEffort} from './workout-review.mjs';
import {workoutEffort} from './session-effort.mjs';
import React,{useEffect,useRef,useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Choice,Emphasis,Hero,Input,Row,Title} from './ui.jsx';
import {toDisplay,toKg,round} from './training.mjs';
import {remainingSeconds,startTimer,timerAfterEntry} from './workout-timer.mjs';
import {sessionMetrics} from './dashboard-metrics.mjs';
import {MetricTiles,GoalTrack,GoalRing} from './components/TrainingMetrics.jsx';
import ExerciseSketch from './components/ExerciseSketch.jsx';
import FlipCounter from './components/FlipCounter.jsx';
import {repDisplay,timerDisplay,stepReps} from './flip-counter.mjs';
import SessionEffort,{PlannedEffort} from './SessionEffort.jsx';

const blank=(name,weight='')=>({name:name||'',variation:'',weight,reps:'',rir:'',seconds:'',distance:'',rounds:'',intervals:'',notes:'',form:false});
const numeric=x=>String(x).trim()===''?null:Number(String(x).replace(',','.'));

function Timer({timer,conditioning,rest,busy,save}) {
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{
    if(!timer)return;
    setNow(Date.now());
    const tick=setInterval(()=>setNow(Date.now()),250);
    return ()=>clearInterval(tick);
  },[timer?.startedAt,timer?.kind,timer?.seconds]);
  const left=timer?remainingSeconds(timer,now):0;
  const wodMinutes=conditioning?.minutes??10;
  const start=(kind,seconds)=>{
    if(timer && left){
      Alert.alert('Replace current timer?', 'The active countdown will stop.', [
        {text:'Cancel',style:'cancel'},{text:'Replace',onPress:()=>save(startTimer(kind,seconds))},
      ]);
    }else save(startTimer(kind,seconds));
  };
  return <Card><Title>{timer?.kind==='wod'?'WOD timer':'Workout timer'}</Title>
    {timer?<><FlipCounter value={timerDisplay(left)} label="Time remaining"/>{!left&&<Body>Time complete</Body>}</>:<Emphasis>Ready</Emphasis>}
    <Row>
      <Button label={'Rest '+rest+'s'} disabled={busy} onPress={()=>start('rest',rest)}/>
      <Button label={'Start WOD · '+wodMinutes+' min'} disabled={busy} onPress={()=>start('wod',wodMinutes*60)}/>
      {timer&&<Button label="Clear timer" disabled={busy} onPress={()=>save(null)}/>}
    </Row>
  </Card>;
}

function Editor({record,profile,put}) {
  const data=record.data;
  const review=overview(data);
  const summary=sessionMetrics(data.sets);
  const [ended,setEnded]=useState(false);
  const first=data.targets?.[0];
  const loadFor=name=>toDisplay(data.prescription?.find(move=>move.name===name)?.kg,profile.unit);
  const [form,setForm]=useState(()=>blank(first,loadFor(first)));
  const [entry,setEntry]=useState(null);
  const [mode,setMode]=useState(first&&first===data.conditioning?.title?'Conditioning':'Strength');
  const [details,setDetails]=useState(false);
  const [showMetadata,setShowMetadata]=useState(false);
  const [title,setTitle]=useState(data.title);
  const [day,setDay]=useState(record.day);
  const [fatigue,setFatigue]=useState(data.fatigue);
  const [notes,setNotes]=useState(data.notes);
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  const field=(key,x)=>setForm(old=>({...old,[key]:x}));
  const target=data.prescription?.find(move=>move.name===form.name);
  const distanceUnit=profile.unit==='kg'?1000:1609.344;
  function useSet(set,index) {
    setForm({...set,weight:toDisplay(set.kg,profile.unit),distance:set.distance==null?'':Number((set.distance/distanceUnit).toFixed(5))});
    setMode(set.reps==null?'Conditioning':'Strength');
    setDetails(!!(set.notes||set.variation));
    setEntry(index);
  }
  async function commit(next,completion=false) {
    if(saving.current)return false;
    saving.current=true;
    setBusy(true);
    try {
      return await put({...record,day,data:{...next,title:title.trim(),fatigue,notes,status:completion?'complete':data.status,...(completion?{timer:null}:{})}});
    } finally {saving.current=false;setBusy(false);}
  }
  async function log() {
    const old=entry==null?null:data.sets[entry];
    const load=numeric(form.weight), distance=numeric(form.distance);
    const set={
      name:form.name.trim(),variation:form.variation.trim(),notes:form.notes,form:form.form,
      kg:mode!=='Strength'||load===null?null:old&&load===toDisplay(old.kg,profile.unit)?old.kg:toKg(load,profile.unit),
      reps:mode==='Strength'?numeric(form.reps):null,rir:mode==='Strength'?numeric(form.rir):null,
      seconds:mode==='Conditioning'?numeric(form.seconds):null,
      distance:mode==='Conditioning'&&distance!==null?
        old?.distance!=null&&distance===Number((old.distance/distanceUnit).toFixed(5))?old.distance:distance*distanceUnit:null,
      rounds:mode==='Conditioning'?numeric(form.rounds):null,intervals:mode==='Conditioning'?numeric(form.intervals):null
    };
    if(!set.name||!(set.reps>0||set.seconds>0||set.distance>0||set.rounds>0||set.intervals>0)||
      (set.reps!==null&&(!Number.isInteger(set.reps)||set.reps>999))||
      (set.rir!==null&&(!Number.isInteger(set.rir)||set.rir<0||set.rir>20))||
      (set.intervals!==null&&!Number.isInteger(set.intervals))) {
      Alert.alert('Check the entry','Enter an exercise and valid reps, time, distance, rounds, or intervals.');
      return;
    }
    const sets=[...data.sets];
    if(entry==null)sets.push(set);else sets[entry]=set;
    const next=data.status==='active' && entry==null
      ? {...data,sets,timer:timerAfterEntry(data,set,sets)}
      : {...data,sets};
    if(await commit(next)){
      if(mode==='Conditioning')setEnded(true);
      setEntry(null);
      setForm(oldForm=>({...oldForm,reps:'',rir:'',form:false,notes:'',seconds:'',distance:'',rounds:'',intervals:''}));
    }
  }
  function finish() {
    if(!data.sets.length){Alert.alert('Log at least one set or conditioning result first');return;}
    if(!form.reps&&!form.seconds&&!form.distance&&!form.rounds&&!form.intervals){commit(data,true);return;}
    Alert.alert('Finish with saved entries?','The entry currently in the form has not been saved.',[
      {text:'Keep logging',style:'cancel'},{text:'Finish workout',onPress:()=>commit(data,true)}
    ]);
  }
  return <>
    <Card>
      <Title>{data.title}</Title>
      {data.status==='complete'&&<><Title>Workout complete</Title><MetricTiles items={[{label:'Strength sets',value:summary.sets},{label:'Loaded volume ('+profile.unit+')',value:toDisplay(summary.volumeKg,profile.unit)},{label:'Logged conditioning min',value:round(summary.conditioningSeconds/60)}]}/></>}
      <MetricTiles items={[{label:'Saved entries',value:data.sets.length},{label:'Strength reps',value:data.sets.reduce((n,s)=>n+(s.reps||0),0)},{label:'Conditioning entries',value:data.sets.filter(s=>s.reps==null).length}]}/>
      {typeof data.purpose==='string'&&!!data.purpose&&<Body>{data.purpose}</Body>}
      {review.minutes>0&&<Body muted>Estimated · {review.minutes} min</Body>}
      {!!review.gear.length&&<Body>Lift equipment · {review.gear.join(', ')}</Body>}
      {review.sections.map((line,i)=><Body key={i}>{line}</Body>)}
      {Object.entries(workoutEffort(data).planned).map(([scope,target])=>
        <PlannedEffort key={scope} target={{...target,scope:scope==='metcon'?'wod':'session'}}/>)}
      <Body muted>Log each set or conditioning result below. Ratings are optional.</Body>
    </Card>
    <Card>
      <Title>{data.status==='active'?'Workout in progress':'Edit saved workout'}</Title>
      <Button label={showMetadata?'Hide workout details':'Edit workout details'} onPress={()=>setShowMetadata(x=>!x)}/>
      {showMetadata&&<>

      <Input label="Workout name" value={title} onChange={setTitle}/>
      <Input label="Date (YYYY-MM-DD)" value={day} onChange={setDay} maxLength={10}/>
      <Choice label="Overall fatigue" values={['Low','Normal','High']} value={fatigue} onChange={setFatigue}/>
      <Input label="Workout notes" value={notes} onChange={setNotes} maxLength={500}/>
      <Button label="Save workout details" disabled={busy} onPress={()=>commit(data)}/></>}
    </Card>
    {data.status==='active'&&<Timer timer={data.timer} conditioning={data.conditioning} rest={target?.rest||90} busy={busy} save={timer=>commit({...data,timer})}/>}

    <Card>
      <Title>{entry===null?'Log an entry':'Edit entry '+(entry+1)}</Title>
      <Choice label="Entry type" values={['Strength','Conditioning']} value={mode} onChange={setMode}/>
      {data.targets?.length>0&&<Choice label="Planned exercises" values={[...new Set(data.targets)]} value={form.name} onChange={name=>{
        setMode(name===data.conditioning?.title?'Conditioning':'Strength');
        setForm(blank(name,loadFor(name)));
        setEntry(null);
      }}/>}
      {target&&<Body muted>{data.sets.filter(s=>s.name===target.name&&s.reps>0).length} / {target.sets} sets logged · {target.min}–{target.max} reps · {target.rest}s rest · {target.target} RIR</Body>}
      <Input label="Exercise" value={form.name} onChange={x=>field('name',x)}/>
      {mode==='Strength'?<>
        <Input label={'Load ('+profile.unit+') · leave blank for bodyweight'} value={form.weight} numeric onChange={x=>field('weight',x)}/>
        <ExerciseSketch name={form.name}/>
        <FlipCounter value={repDisplay(form.reps)} label="Repetitions"/>
        {target?.max>0&&<GoalTrack label="Rep target" value={/^\d{1,3}$/.test(String(form.reps))?Number(form.reps):0} total={target.max}/>}
        {target?.sets>0&&<GoalRing label="Sets saved" value={data.sets.filter(s=>s.name===target.name&&s.reps>0).length} total={target.sets}/>} 
        <Row><Button label="− Rep" disabled={busy} onPress={()=>setForm(old=>({...old,reps:stepReps(old.reps,-1)}))}/><Button label="+ Rep" disabled={busy} onPress={()=>setForm(old=>({...old,reps:stepReps(old.reps,1)}))}/></Row>
        <Input label="Reps" value={form.reps} numeric onChange={x=>field('reps',x)}/>
        <Input label="Reps in reserve (optional)" value={form.rir} numeric onChange={x=>field('rir',x)}/>
        <Button label="Good form" selected={form.form} onPress={()=>field('form',!form.form)}/>
      </>:<>
        <Input label="Time (seconds)" value={form.seconds} numeric onChange={x=>field('seconds',x)}/>
        <Input label={'Distance ('+(profile.unit==='kg'?'km':'mi')+')'} value={form.distance} numeric onChange={x=>field('distance',x)}/>
        <Input label="Rounds" value={form.rounds} numeric onChange={x=>field('rounds',x)}/>
        <Input label="Intervals completed" value={form.intervals} numeric onChange={x=>field('intervals',x)}/>
      </>}
      <Button label={details?'Hide variation and notes':'Add variation or notes'} onPress={()=>setDetails(!details)}/>
      {details&&<>
        <Input label="Movement variation" value={form.variation} onChange={x=>field('variation',x)}/>
        <Input label="Entry notes" value={form.notes} onChange={x=>field('notes',x)} maxLength={500}/>
      </>}
      <Button primary disabled={busy} label={entry===null?'Save entry':'Save edited entry'} onPress={log}/>
    </Card>
    <Card>
      <Title>Saved entries · {data.sets.length}</Title>
      {data.sets.map((s,index)=><Row key={index}>
        <Body>{s.name}{s.variation?' · '+s.variation:''}{s.reps!=null?' · '+s.reps+' reps':''}
          {s.kg!=null?' · '+toDisplay(s.kg,profile.unit)+' '+profile.unit:''}{s.seconds!=null?' · '+s.seconds+' s':''}
          {s.distance!=null?' · '+round(s.distance)+' m':''}{s.rounds!=null?' · '+s.rounds+' rounds':''}
          {s.intervals!=null?' · '+s.intervals+' intervals':''}</Body>
        <Button label={'Edit '+(index+1)} disabled={busy} onPress={()=>useSet(s,index)}/>
      </Row>)}
      {data.status==='active'&&<Button primary label="Finish workout" disabled={busy} onPress={finish}/>}
    </Card>
    {data.conditioning&&(ended||data.status==='complete'||workoutEffort(data).actual.metcon||
      data.sets.some(set=>set.reps==null)?
      <SessionEffort scope="metcon" workout={data} busy={busy} onSave={entry=>commit(recordEffort(data,'metcon',entry))}/>:
      <Button label="End conditioning and rate effort" disabled={busy} onPress={()=>setEnded(true)}/>)}
    {data.status==='complete'&&<SessionEffort scope="session" workout={data} busy={busy}
      onSave={entry=>commit(recordEffort(data,'session',entry))}/>}
  </>;
}
export default function Workout({workouts,selected,setSelected,onNew,profile,put}) {
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('All');
  const visible=workouts.filter(r=>(filter==='All'||r.data.status===(filter==='Active'?'active':'complete'))&&[r.data.title,r.day,...r.data.sets.map(s=>s.name)].some(v=>String(v).toLowerCase().includes(query.trim().toLowerCase())));
  const open=workouts.find(r=>r.id===selected);
  return <>
    <Hero title="Workout log"><Body muted>Each saved entry is written to SQLite immediately.</Body></Hero>
    {open?<><Button label="Back to workout history" onPress={()=>setSelected(null)}/><Editor key={open.id} record={open} profile={profile} put={put}/></>:
      <Card><Title>Workout library & history</Title><Input label="Search workouts or exercises" value={query} onChange={setQuery}/><Choice label="Status" values={['All','Active','Completed']} value={filter} onChange={setFilter}/><Button primary label="New workout" onPress={()=>onNew(null)}/>
        {!workouts.length&&<Body muted>Saved sessions will appear here.</Body>}
        {!visible.length&&workouts.length>0&&<Body muted>No matching workouts.</Body>}{visible.map(r=><Row key={r.id}><Body>{r.day} · {r.data.sets.length} entries</Body>
          <Button label={(r.data.status==='active'?'Resume ':'Edit ')+r.data.title} onPress={()=>setSelected(r.id)}/>
        </Row>)}
      </Card>}
  </>;
}
