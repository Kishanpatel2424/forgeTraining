import AiImport from './AiImport.jsx';
import React,{useState} from 'react';
import {Alert} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {Body,Button,Card,Hero,Input,Title} from './ui.jsx';
import {buildPrompt} from './ai-prompt.mjs';

export default function AiPlanner(context){
  const [include,setInclude]=useState({});
  const [text,setText]=useState('');
  async function copy(){
    try{
      if(await Clipboard.setStringAsync(text)===false)throw Error();
      Alert.alert('Prompt copied','Paste into your chosen chat. Copy the JSON reply back to Forge.');
    }catch{Alert.alert('Copy unavailable','Select and copy the prompt manually.');}
  }
  return <>
    <Hero title="AI workout planner"><Body>Use ChatGPT, Claude or Gemini manually. Forge sends nothing automatically.</Body></Hero>
    <Card>
      <Title>1 · Choose what to share</Title>
      <Body muted>Dates and time limits are included. By default the prompt uses bodyweight options. Other services handle pasted information under their own terms.</Body>
      {Object.entries({profile:'Goal, experience, equipment and filtered exercises',schedule:'Calendar windows and events',
        history:'Recent workout dates and entry counts',benchmarks:'Recent benchmark results'}).map(([key,label])=>
        <Button key={key} label={(include[key]?'Included · ':'Include ')+label} selected={!!include[key]}
          disabled={key==='schedule'&&!context.schedule}
          onPress={()=>{setInclude({...include,[key]:!include[key]});setText('');}}/>)}
      <Button label="Generate editable prompt" onPress={()=>setText(buildPrompt(context,include))}/>
      {!!text&&<>
        <Input multiline label="Review before copying. Add sport or event details here if desired." value={text} maxLength={12000} onChange={setText}/>
        <Button primary label="Copy prompt" onPress={copy}/>
      </>}
    </Card>
    <AiImport context={context}/>
  </>;
}
