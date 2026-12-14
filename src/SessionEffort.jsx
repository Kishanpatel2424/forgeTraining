import React,{useRef,useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Choice,Input,Row,Title} from './ui.jsx';
import {effortDescription,effortScopeLabel,workoutEffort,sessionLoad,validActualEffort} from './session-effort.mjs';

const ratings=Array.from({length:11},(_,rating)=>rating);
const displayTarget=target=>effortScopeLabel(target.scope)+' · '+target.min+'–'+target.max+'/10';
export function PlannedEffort({target}) {
  return <Body muted>Planned effort · {target?displayTarget(target):'No target set'}</Body>;
}

export default function SessionEffort({workout,busy,onSave,scope}) {
  const saved=workoutEffort(workout);
  const actual=saved.actual[scope];
  const target=saved.planned[scope];
  const [editing,setEditing]=useState(!actual);
  const [rating,setRating]=useState(actual?.rating??null);
  const [seconds,setSeconds]=useState(actual?.seconds==null?'':String(actual.seconds));
  const saving=useRef(false);
  const load=actual?sessionLoad({...actual,scope},{scope,seconds:actual.seconds}):null;
  const above=actual&&target&&actual.rating>target.max;

  async function save(skip=false) {
    if(saving.current)return;
    const data={rating:skip?null:rating,seconds:!skip&&seconds.trim()?Number(seconds):null,recordedAt:Date.now()};
    if(!validActualEffort({[scope]:data},workout.conditioning)){
      Alert.alert('Check your effort entry','Choose an effort and enter a whole number of elapsed seconds, or leave duration blank.');
      return;
    }
    saving.current=true;
    try{if(await onSave(data)){setEditing(false);setRating(data.rating);setSeconds(data.seconds==null?'':String(data.seconds));};}
    finally{saving.current=false;}
  }

  return <Card>
    <Title>{scope==='session'?'Full session':'Conditioning block'}</Title>
    <PlannedEffort target={target&&{...target,scope:scope==='metcon'?'wod':'session'}}/>
    {actual&&<>
      <Body>{actual.rating===null?'Rating skipped':'Actual effort · '+actual.rating+'/10 · '+effortDescription(actual.rating)}</Body>
      {actual.seconds!==null&&<Body>Elapsed duration · {Math.floor(actual.seconds/60)} min {actual.seconds%60} sec</Body>}
      {load!==null&&<Body>Estimated session load · {Math.round(load*10)/10} AU</Body>}
      {load!==null&&<Body muted>Arbitrary units for tracking your own sessions. This does not estimate calories.</Body>}
      {above&&<Body muted>That felt harder than planned. Next time, consider a lower load, shorter duration, or more rest.</Body>}
    </>}
    {editing?<>
      <Title>{scope==='session'?'How hard was the whole workout?':'How hard was the conditioning block?'}</Title>
      <Choice label="Effort from 0 to 10" values={ratings} value={rating} onChange={setRating}/>
      <Body muted>{rating===null?'0–2 very easy · 3–4 easy to moderate · 5–6 moderate to challenging · 7–8 hard · 9 very hard · 10 maximal':effortDescription(rating)}</Body>
      <Input label="Actual elapsed seconds (optional)" value={seconds} onChange={setSeconds} numeric maxLength={5}/>
      <Body muted>{scope==='session'?'Include normal rest for the full session.':'Enter elapsed conditioning time, including rest within the WOD. Use the actual stop time if you ended early.'}</Body>
      <Row><Button primary label="Save effort" disabled={busy||rating===null} onPress={()=>save()}/>
        <Button label={actual?'Cancel':'Skip'} disabled={busy} onPress={()=>{
          if(!actual){save(true);return;}
          setRating(actual?.rating??null);
          setSeconds(actual?.seconds==null?'':String(actual.seconds));
          setEditing(false);
        }}/></Row>
    </>:<Button label={actual?'Edit effort':'Add effort rating'} onPress={()=>setEditing(true)}/>}
  </Card>;
}
