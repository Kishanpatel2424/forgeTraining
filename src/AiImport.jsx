import React,{useState} from 'react';
import {Body,Button,Card,Input,Title} from './ui.jsx';
import {parseDraft,problems} from './ai-import.mjs';

export default function AiImport({context}){
  const [raw,setRaw]=useState('');
  const [sessions,setSessions]=useState(null);
  const [error,setError]=useState('');
  function edit(value){setRaw(value);setSessions(null);setError('');}
  function review(){
    try{setSessions(parseDraft(raw));setError('');}
    catch(e){setSessions(null);setError(e.message);}
  }
  const issues=sessions?problems(sessions,context):[];
  return <>
    <Card>
      <Title>2 · Import a suggestion</Title>
      <Body muted>Paste JSON only. Forge checks your local settings even if you left them out of the prompt. These checks cannot guarantee safety.</Body>
      <Input label="Editable JSON response" value={raw} multiline maxLength={24001} onChange={edit}/>
      <Button primary label="Check draft" onPress={review}/>
      <Button label="Clear response" onPress={()=>edit('')}/>
      {!!error&&<Body>{error}</Body>}
    </Card>
    {sessions&&<Card>
      <Title>{issues.length?'Revise before saving':'Draft checks passed'}</Title>
      {!context.schedule&&<Body>No schedule is configured. Confirm dates manually.</Body>}
      {issues.map((issue,i)=><Body key={i}>{issue}</Body>)}
      {sessions.map((s,i)=><Body key={i}>{s.date} · {s.title} · {s.minutes} min</Body>)}
    </Card>}
  </>;
}
