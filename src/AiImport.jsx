import React,{useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Choice,Input,Title} from './ui.jsx';
import {parseDraft,problems,toWorkout} from './ai-import.mjs';
import {localDay,options} from './ai-prompt.mjs';

function Session({session:s,choices,change}){
  const [index,setIndex]=useState(null);
  return <>
    <Title>{s.date} · {s.title}</Title>
    <Body>{s.minutes} minutes total · 5 min warm-up</Body>
    {s.strength.map((m,i)=><React.Fragment key={i}>
      <Body>{m.name} · {m.sets} × {m.reps} reps · {m.rest}s rest · {m.rir} reps in reserve</Body>
      {change&&<Button label={index===i?'Hide choices':'Substitute '+m.name}
        onPress={()=>setIndex(index===i?null:i)}/>}
      {change&&index===i&&<Choice label="Available movements" values={choices.moves} value={m.name}
        onChange={name=>{
          change({...s,strength:s.strength.map((v,j)=>j===i?{...v,name}:v)});
          setIndex(null);
        }}/>}
    </React.Fragment>)}
    {s.conditioning&&<>
      <Body>{s.conditioning.name} · {s.conditioning.minutes} min</Body>
      {change&&<Choice label="Conditioning options" values={choices.conditioning} value={s.conditioning.name}
        onChange={name=>change({...s,conditioning:{...s.conditioning,name}})}/>}
    </>}
  </>;
}

export default function AiImport({context}){
  const [raw,setRaw]=useState('');
  const [sessions,setSessions]=useState(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const today=localDay(context.schedule);
  const choices=options(context.profile);
  function edit(value){setRaw(value);setSessions(null);setError('');}
  function review(){
    try{setSessions(parseDraft(raw));setError('');}
    catch(e){setSessions(null);setError(e.message);}
  }
  function replace(i,session){
    const next=sessions.map((s,j)=>i===j?session:s);
    setRaw(JSON.stringify({sessions:next},null,2));
    setSessions(next);
  }
  const issues=sessions?problems(sessions,context,today):[];
  for(const s of sessions??[]){
    if(context.saved.some(r=>r.day===s.date))issues.push(s.date+' · A saved plan already exists.');
  }
  function approve(){
    if(!sessions||issues.length||busy)return;
    Alert.alert('Save these dates?',sessions.map(s=>s.date+' · '+s.title).join('\n')+
      '\nYour recurring plan stays unchanged.',[
      {text:'Cancel',style:'cancel'},
      {text:'Approve and save',onPress:async()=>{
        setBusy(true);
        try{if(await context.onApprove(sessions))edit('');}
        finally{setBusy(false);}
      }},
    ]);
  }
  return <>
    <Card>
      <Title>2 · Import a suggestion</Title>
      <Body muted>Paste JSON only. Edit dates, sets or durations here and check again. Forge checks local settings even if omitted from the prompt. Checks cannot guarantee safety.</Body>
      <Input label="Editable JSON response" value={raw} multiline maxLength={24001} onChange={edit}/>
      <Button primary label="Check draft" disabled={busy} onPress={review}/>
      <Button label="Clear response" disabled={busy} onPress={()=>edit('')}/>
      {!!error&&<Body>{error}</Body>}
    </Card>
    {sessions&&<>
      <Card>
        <Title>3 · Review every session</Title>
        {!context.schedule&&<Body>No calendar is configured. Confirm your availability manually.</Body>}
        {issues.map((issue,i)=><Body key={i}>{issue}</Body>)}
      </Card>
      {sessions.map((s,i)=><Card key={i}><Session session={s} choices={choices}
        change={busy?null:next=>replace(i,next)}/></Card>)}
      <Button primary label="Save reviewed plan" disabled={busy||issues.length>0} onPress={approve}/>
    </>}
    {!!context.saved.length&&<Title>Saved on this device</Title>}
    {[...context.saved].sort((a,b)=>a.day.localeCompare(b.day)).map(({day,data})=>{
      const conflicts=day===today?problems([data],context,today):[];
      return <Card key={day}>
        <Session session={data}/>
        {conflicts.map((message,i)=><Body key={i}>{message}</Body>)}
        {day===today&&!conflicts.length&&<Button primary label="Start today's workout"
          onPress={()=>context.onStart(toWorkout(data),day)}/>}
        <Button label="Remove saved plan" onPress={()=>Alert.alert('Remove '+day+'?',
          'Logged workouts stay on this device.',[{text:'Cancel',style:'cancel'},
            {text:'Remove',style:'destructive',onPress:()=>context.onRemove(day)}])}/>
      </Card>;
    })}
  </>;
}
