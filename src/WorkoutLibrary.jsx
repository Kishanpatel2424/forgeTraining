import React,{useState} from 'react';
import {Body,Button,Card,Choice,Hero,Input,Title} from './ui.jsx';
import {templates,searchTemplates} from './workout-library.mjs';
import {MetricTiles} from './components/TrainingMetrics.jsx';
import ExerciseSketch from './components/ExerciseSketch.jsx';
export default function WorkoutLibrary({profile,onStart,onHistory}){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All'),[expanded,setExpanded]=useState(null);
 const items=searchTemplates(templates(profile),query,category);
 return <><Hero title="Workout library"><Body muted>Ready-to-start templates adapted to your equipment and movement preferences.</Body><Button label="Workout history" onPress={onHistory}/></Hero>
 <Card><Input label="Search templates or movements" value={query} onChange={setQuery}/><Choice label="Training type" values={['All','Strength','Conditioning','Mixed']} value={category} onChange={setCategory}/></Card>
 {!items.length&&<Card><Body>No matching templates. Try another search or review your training preferences.</Body></Card>}
 {items.map(t=><Card key={t.id}><Title>{t.title}</Title><Body muted>{t.category} · estimated {t.estimatedMinutes} min</Body>
 <MetricTiles items={[{label:'Movements',value:t.moves.length},{label:'Sets',value:t.moves.reduce((n,m)=>n+m.sets,0)},{label:'Conditioning min',value:t.conditioning?.minutes||0}]}/>
 <Button label={expanded===t.id?'Hide preview':'Preview workout'} onPress={()=>setExpanded(expanded===t.id?null:t.id)}/>
 {expanded===t.id&&<>{t.moves.map(m=><Card key={m.name}><ExerciseSketch name={m.name}/><Body>{m.sets} × {m.min}–{m.max} reps · {m.rest}s rest · {m.target} RIR</Body></Card>)}{t.conditioning&&<Body>{t.conditioning.text}</Body>}<Body muted>Warm up and cool down. Choose a manageable load.</Body></>}
 <Button primary label="Start template" onPress={()=>onStart(t)}/></Card>)}</>;
}
