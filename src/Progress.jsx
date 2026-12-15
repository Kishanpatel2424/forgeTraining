import {MetricTiles} from './components/TrainingMetrics.jsx';
import React,{useState} from 'react';
import {Bars,Body,Button,Card,Choice,Hero,Title} from './ui.jsx';
import {estimated,suitable,toDisplay,volume} from './training.mjs';
import DailyActivity from './components/DailyActivity.jsx';

const exerciseKey=s=>JSON.stringify([s.name,s.variation]);
const labelOf=key=>JSON.parse(key).filter(Boolean).join(' · ');
const caption=r=>r.day+' · '+r.data.title;
const metrics=[['volume','Volume load'],['reps','Reps at fixed load'],['load','Load at fixed reps']];

export default function Progress({workouts,profile,activityRecords,put,onBench}) {
  const [move,setMove]=useState('');
  const [metric,setMetric]=useState('volume');
  const [fixed,setFixed]=useState(null);
  const [a,setA]=useState(null);
  const [b,setB]=useState(null);
  const done=workouts.filter(r=>r.data.status==='complete');
  const sets=done.flatMap(r=>r.data.sets.filter(s=>s.reps>0));
  const keys=[...new Set(sets.map(exerciseKey))].sort();
  const chosen=keys.includes(move)?move:keys[0];
  const selected=sets.filter(s=>exerciseKey(s)===chosen);
  const weight=kg=>toDisplay(kg,profile.unit);
  const values=[...new Set(selected.map(s=>metric==='reps'?(s.kg==null?'Bodyweight':weight(s.kg)):s.reps))]
    .sort((a,b)=>typeof a===typeof b?(typeof a==='number'?a-b:String(a).localeCompare(String(b))):typeof a==='number'?-1:1);
  const filter=values.includes(fixed)?fixed:values[0];
  const getSets=r=>r.data.sets.filter(s=>s.reps>0&&exerciseKey(s)===chosen);
  const points=[...done].reverse().flatMap(session=>{
    const matches=getSets(session).filter(s=>metric==='volume'?s.kg>0:metric==='reps'?(s.kg==null?'Bodyweight':weight(s.kg))===filter:s.reps===filter&&s.kg!=null);
    if(!matches.length)return [];
    const value=metric==='volume'?weight(volume(matches)):metric==='reps'?Math.max(...matches.map(s=>s.reps)):weight(Math.max(...matches.map(s=>s.kg)));
    return [{id:session.id,caption:session.day,value}];
  });
  const estimates=selected.filter(suitable).map(estimated);
  const personalReps=[...new Set(selected.map(s=>s.reps))].sort((a,b)=>a-b);
  const comparable=done.filter(r=>getSets(r).length);
  const left=comparable.find(r=>r.id===a)||comparable[0];
  const right=comparable.find(r=>r.id===b)||comparable[1];
  function comparison() {
    if(!left||!right||left.id===right.id)return <Body muted>Choose two different sessions with results for this exercise.</Body>;
    const totals=r=>{const rows=getSets(r);return {
      reps:rows.reduce((n,s)=>n+s.reps,0),load:Math.max(...rows.map(s=>s.kg||0)),volume:volume(rows),
    };};
    const l=totals(left),r=totals(right);
    return <>
      {[l,r].map((value,i)=><Body key={i}>{i===0?'A':'B'} · {value.reps} total reps · {weight(value.load)} {profile.unit} heaviest · {weight(value.volume)} {profile.unit} volume load</Body>)}
      <Body muted>{(l.reps-r.reps)*(l.load-r.load)<0?'One session had more reps and the other reached a heavier load. Heavier work gives more practice with high force, while more reps increase repetition work.':'Reps, load, and volume describe different parts of the work.'} These results alone cannot establish which session built more muscle.</Body>
    </>;
  }
  return <>
    <Hero title="Training progress"><Body muted>{done.length} completed workouts</Body>
      <Button label="Benchmark results" onPress={onBench}/>
    </Hero>
    <Card><Title>Training totals</Title><MetricTiles items={[{label:'Sessions',value:done.length},{label:'Strength sets',value:sets.length},{label:'Reps',value:sets.reduce((n,s)=>n+s.reps,0)}]}/></Card>
    <DailyActivity workouts={workouts} target={profile.days} records={activityRecords} put={put}/>
    <Card>
      <Title>Exercise trends</Title>
      {keys.length>0&&<>
        <Choice label="Exercise" values={keys.map(key=>[key,labelOf(key)])} value={chosen} onChange={setMove}/>
        <Choice label="Metric" values={metrics} value={metric} onChange={x=>{setMetric(x);setFixed(null);}}/>
        {metric!=='volume'&&<Choice label={metric==='reps'?'Fixed load ('+profile.unit+')':'Fixed reps'} values={values} value={filter} onChange={setFixed}/>}
      </>}
      <Bars points={points} label={metric==='reps'?'reps':profile.unit}/>
      <Body muted>Volume load sums reps × external weight across sets. For identical sets it is sets × reps × weight. It does not directly measure muscle growth.</Body>
    </Card>
    <Card><Title>Personal records</Title>
      {!personalReps.length&&<Body muted>Log sets to establish records.</Body>}
      {personalReps.map(reps=>{
        const loaded=selected.filter(s=>s.reps===reps&&s.kg!=null).map(s=>s.kg);
        return <Body key={reps}>{reps} reps · {loaded.length?weight(Math.max(...loaded))+' '+profile.unit:'Bodyweight / no load entered'}</Body>;
      })}
      {profile.estimated&&<><Body>Estimated one-rep max · {estimates.length?weight(Math.max(...estimates))+' '+profile.unit:'No eligible sets'}</Body>
        <Body muted>Epley estimate from loaded sets of 2–10 reps. Higher reps or sets far from maximal effort make it less reliable.</Body></>}
    </Card>
    <Card><Title>Compare sessions</Title>
      {comparable.length>=2&&<>
        <Choice label="Session A" values={comparable.map(r=>[r.id,caption(r)])} value={left.id} onChange={setA}/>
        <Choice label="Session B" values={comparable.map(r=>[r.id,caption(r)])} value={right.id} onChange={setB}/>
      </>}
      {comparison()}
    </Card>
  </>;
}
