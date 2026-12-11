const message='On-device dictation is unavailable for English on this device. You can still type your schedule.';

export function startScheduleDictation(engine,notify) {
  let active=true;
  let started=false;
  const listeners=[];
  const finish=result=>{
    if(!active)return;
    active=false;
    for(const listener of listeners)listener.remove();
    notify(result);
  };
  void (async()=>{
    try {
      if(!engine?.supportsOnDeviceRecognition()||!engine.isRecognitionAvailable()){
        finish({error:message});return;
      }
      const permission=await engine.requestPermissionsAsync();
      if(!active)return;
      if(!permission.granted){
        finish({error:'Microphone or speech permission was denied. You can still type your schedule.'});return;
      }
      if(await engine.getStateAsync()!=='inactive'){
        finish({error:'A speech session is still ending. Try again or type your schedule.'});return;
      }
      if(!active)return;
      let transcript='';
      listeners.push(
        engine.addListener('result',event=>{
          if(event.isFinal&&typeof event.results?.[0]?.transcript==='string')transcript=event.results[0].transcript.trim();
        }),
        engine.addListener('error',()=>finish({error:message})),
        engine.addListener('end',()=>{
          if(transcript.length>1200)finish({error:'That dictation is too long. Try a shorter schedule or type it.'});
          else if(transcript)finish({text:transcript});
          else finish({error:'No final speech was recognized. Try again or type your schedule.'});
        }),
      );
      engine.start({lang:'en-US',interimResults:false,continuous:false,requiresOnDeviceRecognition:true});
      started=true;
    }catch{
      finish({error:message});
    }
  })();
  return ()=>{
    if(!active)return;
    active=false;
    for(const listener of listeners)listener.remove();
    if(started)engine.abort();
  };
}
