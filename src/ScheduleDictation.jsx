import React,{useEffect,useRef,useState} from 'react';
import {AppState} from 'react-native';
import {Body,Button,Row} from './ui.jsx';
import {startScheduleDictation} from './schedule-dictation.mjs';

export default function ScheduleDictation({onTranscript,onBusy}) {
  const [listening,setListening]=useState(false);
  const [notice,setNotice]=useState('');
  const cancel=useRef(null);
  const generation=useRef(0);
  const clear=()=>{
    generation.current++;
    cancel.current?.();
    cancel.current=null;
  };
  const stop=()=>{clear();setListening(false);onBusy(false);};
  useEffect(()=>{
    const subscription=AppState.addEventListener('change',status=>{
      if(status==='background')stop();
    });
    return ()=>{subscription.remove();clear();};
  },[onBusy]);

  async function listen() {
    if(listening)return;
    const token=++generation.current;
    setNotice('');
    setListening(true);
    onBusy(true);
    let engine;
    try {
      const module=await import('expo-speech-recognition');
      engine=module.ExpoSpeechRecognitionModule;
    } catch {
      // Expo Go and builds without the native module still support typing.
    }
    if(token!==generation.current)return;
    cancel.current=startScheduleDictation(engine,result=>{
      if(token!==generation.current)return;
      setListening(false);
      onBusy(false);
      setNotice(result.error??'Review and edit the transcript before previewing.');
      if(result.text)onTranscript(result.text);
    });
  }
  return <>
    <Row>
      <Button label={listening?'Dictating…':'Dictate schedule'} disabled={listening} onPress={listen}/>
      {listening&&<Button label="Cancel dictation" onPress={stop}/>}
    </Row>
    <Body muted>English on-device speech only. If it is unavailable, type your schedule.</Body>
    {!!notice&&<Body muted>{notice}</Body>}
  </>;
}
