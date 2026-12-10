import React,{useState} from 'react';
import {Alert} from 'react-native';
import {Bars,Body,Button,Card,Choice,Hero,Input,Row,Title} from './ui.jsx';
import {benchmarkTypes,comparable,id} from './store.mjs';
import {today,round} from './training.mjs';

function format(value,timed) {
  if(!timed)return value+' reps';
  const total=round(value);
  const seconds=round(total%60);
  return Math.floor(total/60)+':'+(seconds<10?'0':'')+seconds;
}

export default function Benchmarks({records,put,onDone}) {
  const [type,setType]=useState('run');
  const [preset,setPreset]=useState(benchmarkTypes.run.variations[0]);
  const [setup,setSetup]=useState('');
  const [day,setDay]=useState(today());
  const [result,setResult]=useState('');
  const [notes,setNotes]=useState('');
  const [busy,setBusy]=useState(false);
  const info=benchmarkTypes[type];
  const attempts=records.filter(r=>r.data.type===type);
  const variation=preset + (setup.trim()?' · '+setup.trim().replace(/\s+/g,' '):'');
  const matches=attempts.filter(r=>comparable(r.data,{type,variation,distance:info.distance}));
  const baseline=matches.at(-1),latest=matches[0],previous=matches[1];
  const completed=new Set(records.map(r=>r.data.type)).size;
  const compare=(label,other)=>{
    const difference=round(latest.data.result-other.data.result);
    const description=difference===0?'same result':info.distance?
      Math.abs(difference)+' s '+(difference<0?'faster':'slower'):
      Math.abs(difference)+' '+(Math.abs(difference)===1?'rep':'reps')+' '+(difference>0?'more':'fewer');
    return <Body>{label} ({other.day}) · {format(other.data.result,info.distance)} · {description}</Body>;
  };
  async function save() {
    const input=result.trim().replace(',','.');
    const parts=input.split(':');
    const value=parts.length===2&&/^\d+$/.test(parts[0])&&/^\d{1,2}(\.\d+)?$/.test(parts[1])&&Number(parts[1])<60?
      Number(parts[0])*60+Number(parts[1]):parts.length===1&&/^\d+(\.\d+)?$/.test(input)?Number(input):NaN;
    if(!Number.isFinite(value)||!info.distance&&parts.length!==1){
      Alert.alert('Check the result',info.distance?'Enter seconds or a time like 8:35.':'Enter a whole number of controlled reps.');
      return;
    }
    setBusy(true);
    try {
      if(await put({kind:'benchmark',id:id(),day,data:{type,variation,distance:info.distance,result:value,notes}})){
        setResult('');setNotes('');
      }
    } finally {setBusy(false);}
  }
  return <>
    <Hero title="Fitness baseline"><Body muted>{completed} of 4 benchmarks recorded. Spread attempts across days, rest between hard efforts, skip unsuitable tests, and stop if you feel pain.</Body></Hero>
    <Card>
      <Choice label="Benchmark" values={Object.entries(benchmarkTypes).map(([key,item])=>[key,item.title])} value={type}
        onChange={key=>{setType(key);setPreset(benchmarkTypes[key].variations[0]);setSetup('');setResult('');setNotes('');}}/>
      <Body>{info.instructions}</Body>
      <Choice label="Variation" values={info.variations} value={preset} onChange={setPreset}/>
      <Input label="Setup detail for repeat attempts (optional)" value={setup} onChange={setSetup} maxLength={55}/>
      <Input label="Date (YYYY-MM-DD)" value={day} onChange={setDay} maxLength={10}/>
      <Input label={info.distance?'Time (m:ss or seconds)':'Controlled reps'} value={result} onChange={setResult} numeric={!info.distance} maxLength={10}/>
      <Input label="Notes (optional)" value={notes} onChange={setNotes} maxLength={500}/>
      <Row><Button primary label="Save benchmark" disabled={busy} onPress={save}/><Button label="Go to plan" onPress={onDone}/></Row>
    </Card>
    <Card>
      <Title>{variation}</Title>
      <Body muted>Comparisons use the same distance and variation. Use the same setup detail to match earlier results.</Body>
      {latest&&<Body>Latest ({latest.day}) · {format(latest.data.result,info.distance)}</Body>}
      {baseline&&latest.id!==baseline.id&&compare('Baseline',baseline)}
      {previous&&previous.id!==baseline.id&&compare('Previous',previous)}
      <Bars label={info.unit} points={[...matches].reverse().map(r=>({id:r.id,caption:r.day,value:r.data.result}))}/>
    </Card>
    {attempts.length>0&&<Card><Title>All attempts</Title>
      {attempts.map(r=><Body key={r.id}>{r.day} · {r.data.variation} · {format(r.data.result,info.distance)}{r.data.notes?' · '+r.data.notes:''}</Body>)}
    </Card>}
  </>;
}
