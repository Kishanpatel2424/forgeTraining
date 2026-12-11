import {useEffect,useRef,useState} from 'react';
import {AppState,PermissionsAndroid,Platform} from 'react-native';
import {requireNativeModule} from 'expo';
import {Body,Button,Card,Title} from './ui.jsx';
import {selectLockScreenTimer} from './lock-screen-timer.mjs';

let native;
function nativeTimer() {
  if(Platform.OS!=='android')return null;
  if(native===undefined){
    try {
      const module=requireNativeModule('ForgeLockScreenTimer');
      native=module.available()?module:null;
    } catch {
      native=null;
    }
  }
  return native;
}

export function useLockScreenTimer(workouts,ready) {
  const module=nativeTimer();
  const [enabled,setEnabled]=useState(()=>!!module?.enabled());
  const timer=enabled?selectLockScreenTimer(workouts):null;
  const deadline=timer?.deadline;
  const kind=timer?.kind;
  useEffect(()=>{
    if(!module||!ready)return;
    const sync=()=>{
      try {module.sync(deadline??null,kind??null);}
      catch { /* Notification failures do not affect the saved workout or timer. */ }
    };
    sync();
    const subscription=AppState.addEventListener('change',state=>{if(state==='active')sync();});
    return ()=>subscription.remove();
  },[module,ready,deadline,kind]);

  async function toggle() {
    if(!module)return false;
    if(!enabled&&Number(Platform.Version)>=33){
      const answer=await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      if(answer!==PermissionsAndroid.RESULTS.GRANTED)return false;
    }
    if(!module.setEnabled(!enabled))return false;
    setEnabled(!enabled);
    return true;
  }
  return {available:!!module,enabled,toggle};
}

export function LockScreenSetting({settings}) {
  const [message,setMessage]=useState('');
  const [pending,setPending]=useState(false);
  const changing=useRef(false);
  const toggle=async()=>{
    if(changing.current)return;
    changing.current=true;
    setPending(true);
    try{
      setMessage(await settings.toggle()?'':'Allow notifications in Android settings to use the lock-screen timer.');
    }catch{
      setMessage('Lock-screen timer settings are unavailable. In-app timers still work.');
    }finally{changing.current=false;setPending(false);}
  };
  return <Card>
    <Title>Lock-screen timer</Title>
    <Body muted>{settings.available?
      'Show a generic countdown on Android while a WOD or rest timer is active. Your phone’s lock-screen notification settings control visibility.':
      'This build uses in-app timers. Lock-screen countdowns require a supported Android standalone build.'}</Body>
    {settings.available&&<Button label={settings.enabled?'Turn off lock-screen timer':'Show timer on the lock screen'}
      selected={settings.enabled} disabled={pending} onPress={toggle}/>}
    {!!message&&<Body>{message}</Body>}
  </Card>;
}
