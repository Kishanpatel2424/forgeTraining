import React,{useRef,useState} from 'react';
import {Alert,Linking} from 'react-native';
import {Body,Button,Card,Choice,Hero,Input,Title} from './ui.jsx';
import {benchmarkConditions,catalog,compareBenchmarkAttempts,validCrossFitAttempt,variantLabels} from './crossfit.mjs';
import {isCalendarDate} from './calendar.mjs';
import {id} from './store.mjs';
import {today} from './training.mjs';

const number=text=>text.trim()===''?null:Number(text);
const scoreText=score=>score.status==='rounds'?score.rounds+' rounds + '+score.reps+' reps':
  score.status==='finished'?Math.floor(score.seconds/60)+':'+String(score.seconds%60).padStart(2,'0')+' finish':score.reps+' reps at cap';

export default function CrossFitBenchmarks({attempts,put}) {
  const [key,setKey]=useState('cindy');
  const [variant,setVariant]=useState('prescribed');
  const [cap,setCap]=useState('600');
  const [setup,setSetup]=useState('');
  const [load,setLoad]=useState('');
  const [rounds,setRounds]=useState('');
  const [result,setResult]=useState('');
  const [status,setStatus]=useState('finished');
  const [day,setDay]=useState(today);
  const [notes,setNotes]=useState('');
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  const def=catalog[key];
  const scaled=variant==='scaled';
  const selected=attempts.filter(row=>row.data.conditions.key===key);
  const latest=selected[0];
  const prior=selected.slice(1).find(row=>compareBenchmarkAttempts(latest.data,row.data)!==null);
  const comparison=prior&&compareBenchmarkAttempts(latest.data,prior.data);
  const clearResult=()=>{setRounds('');setResult('');setNotes('');};

  async function save() {
    if(saving.current)return;
    const conditions=benchmarkConditions(key,variant,{cap:number(cap),loadLb:number(load),setup});
    const score=def.format==='rounds'?{status:'rounds',rounds:number(rounds),reps:number(result)??0}:
      status==='finished'?{status,seconds:number(result)}:{status,reps:number(result)};
    const data={conditions,score,notes};
    if(!isCalendarDate(day)||day>today()||!validCrossFitAttempt(data)){
      Alert.alert('Check the attempt','Use a valid date, benchmark score, and any required scaling details.');
      return;
    }
    saving.current=true;
    setBusy(true);
    try{if(await put({kind:'crossfit-attempt',id:id(),day,data}))clearResult();}
    finally{saving.current=false;setBusy(false);}
  }

  return <>
    <Hero title="CrossFit benchmarks"><Body muted>Record occasional repeatable assessments. Your original fitness baseline stays separate.</Body></Hero>
    <Card>
      <Choice label="Benchmark" values={Object.entries(catalog).map(([id,item])=>[id,item.name])} value={key} onChange={next=>{
        setKey(next);setVariant(Object.keys(catalog[next].variants)[0]);setCap(next==='cindy'?'600':'');setSetup('');setLoad('');setStatus('finished');clearResult();
      }}/>
      <Body>{def.description}</Body>
      <Choice label="Workout version" values={Object.keys(def.variants).map(x=>[x,variantLabels[x]])} value={variant} onChange={next=>{setVariant(next);setStatus('finished');clearResult();}}/>
      {def.variants[variant].map(move=><Body key={move.name}>{move.name} · {Array.isArray(move.reps)?move.reps.join('–'):move.reps} reps{move.loadLb===null?'':' · '+move.loadLb+' lb'}</Body>)}
      {!scaled&&def.cap!==null&&<Body>Fixed time cap · {def.cap/60} min</Body>}
      <Button label={'Open official '+def.name+' description'} onPress={()=>Linking.openURL(def.source).catch(()=>Alert.alert('Could not open source'))}/>
    </Card>
    <Card>
      <Title>Record attempt</Title>
      {scaled&&<>
        <Input label={def.format==='rounds'?'Time cap in seconds':'Time cap in seconds (optional)'} value={cap} numeric onChange={value=>{setCap(value);if(!value.trim())setStatus('finished');}}/>
        {key==='fran'&&<Input label="Dumbbell load, total (lb)" value={load} numeric onChange={setLoad}/>}
        <Input label="Scaling setup (assistance, angle or range)" value={setup} onChange={setSetup} maxLength={200}/>
      </>}
      {def.format==='rounds'?<Input label="Completed rounds" value={rounds} numeric onChange={setRounds}/>:
        scaled&&number(cap)>0&&<Choice label="Result type" values={[['finished','Finished'],['capped','At time cap']]} value={status} onChange={setStatus}/>}
      <Input label={def.format==='rounds'?'Extra reps (optional)':status==='finished'?'Finish time in seconds':'Completed reps at cap'} value={result} numeric onChange={setResult}/>
      <Input label="Date (YYYY-MM-DD)" value={day} onChange={setDay} maxLength={10}/>
      <Input label="Notes (optional)" value={notes} onChange={setNotes} maxLength={500}/>
      <Button primary label="Save benchmark attempt" disabled={busy} onPress={save}/>
    </Card>
    <Card>
      <Title>Recent attempts</Title>
      {comparison?<Body>{latest.day} vs {prior.day} · {comparison.change>0?'+':''}{comparison.change} {comparison.unit}</Body>:
        <Body muted>Direct comparisons require the same movements, loads, scaling setup, time cap and score type.</Body>}
      {selected.map(row=>{
        const c=row.data.conditions;
        const load=c.moves[0].loadLb;
        return <Body key={row.id}>{row.day} · {variantLabels[c.variant]} · {scoreText(row.data.score)}
          {c.cap?' · '+c.cap+'s cap':''}{c.variant==='scaled'&&load!==null?' · '+load+' lb':''}{c.setup?' · '+c.setup:''}</Body>;
      })}
    </Card>
  </>;
}
