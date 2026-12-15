import {weeklyMetrics} from './dashboard-metrics.mjs';
import {MetricTiles,GoalTrack,GoalRing} from './components/TrainingMetrics.jsx';
import React,{useState} from 'react';
import {Alert} from 'react-native';
import {Body,Button,Card,Choice,Hero,Input,Row,Title} from './ui.jsx';
import {choices,dayNames,recommend,toDisplay,toKg,today,week} from './training.mjs';
import {effortScopes,validEffortTarget} from './session-effort.mjs';
import {PlannedEffort} from './SessionEffort.jsx';

export function Preferences({profile,onSave}) {
  const [form,setForm]=useState(profile);
  const field=(key,value)=>setForm(current=>({...current,[key]:value}));
  return <Card>
    <Title>Training preferences</Title>
    <Choice label="Main goal" values={['Muscle gain','Max strength','Conditioning','Muscle + strength']} value={form.goal} onChange={x=>field('goal',x)}/>
    <Choice label="Experience" values={['New','Intermediate','Experienced']} value={form.experience} onChange={x=>field('experience',x)}/>
    <Body>Available equipment</Body>
    <Row>{['Dumbbells','Barbell','Bands','Run space'].map(x=><Button key={x} label={x} selected={form.equipment.includes(x)}
      onPress={()=>field('equipment',form.equipment.includes(x)?form.equipment.filter(g=>g!==x):[...form.equipment,x])}/>)}</Row>
    <Body muted>Bodyweight options are available. Select barbell only if you also have the setup you need for safe squats or presses.</Body>
    <Choice label="Workout days per week" values={[2,3,4,5]} value={form.days} onChange={x=>field('days',x)}/>
    <Choice label="Typical session length (minutes)" values={[20,25,35,45,60]} value={form.minutes} onChange={x=>field('minutes',x)}/>
    <Choice label="Preferred weight units" values={[['lb','Pounds'],['kg','Kilograms']]} value={form.unit} onChange={x=>field('unit',x)}/>
    <Input label="Movements to avoid or modify (comma-separated)" value={form.avoid} onChange={x=>field('avoid',x)} maxLength={240}/>
    <Choice label="Estimated one-rep max in progress" values={[[false,'Off'],[true,'On']]} value={form.estimated} onChange={x=>field('estimated',x)}/>
    <Button primary label="Save preferences" onPress={()=>onSave({...form,avoid:form.avoid.trim()})}/>
  </Card>;
}

function Editor({workout,profile,save,cancel}) {
  const [form,setForm]=useState(()=>({...workout,moves:workout.moves.map(move=>({...move,load:toDisplay(move.kg,profile.unit)}))}));
  const field=(key,value)=>setForm(current=>({...current,[key]:value}));
  const update=(index,key,value)=>setForm(current=>({...current,moves:current.moves.map((m,i)=>i===index?{...m,[key]:value}:m)}));
  const condition=(key,value)=>setForm(current=>({...current,conditioning:{...current.conditioning,[key]:value}}));
  async function commit() {
    const moves=form.moves.map(({load,...m})=>({...m,name:m.name.trim(),sets:Number(m.sets),min:Number(m.min),max:Number(m.max),
      rest:Number(m.rest),target:Number(m.target),kg:String(load).trim()===''?null:toKg(Number(String(load).replace(',','.')),profile.unit)}));
    const conditioning=form.conditioning?{...form.conditioning,minutes:Number(form.conditioning.minutes)}:null;
    let effortTarget;
    if(form.effortTarget){
      const {scope,min,max}=form.effortTarget;
      effortTarget={scope,min:min===''?NaN:Number(min),max:max===''?NaN:Number(max)};
      if(!validEffortTarget(effortTarget,conditioning)){
        Alert.alert('Check planned effort','Enter a range from 0 to 10. WOD targets require a conditioning block.');
        return;
      }
    }
    await save({...form,moves,conditioning,effortTarget,title:form.title.trim(),purpose:form.rest?'':form.purpose});
  }
  return <Card>
    <Title>Edit training day</Title>
    <Input label="Workout name" value={form.title} onChange={x=>field('title',x)}/>
    <Input label="Purpose" value={form.purpose} onChange={x=>field('purpose',x)} maxLength={500}/>
    {form.moves.map((move,index)=><Card key={index}>
      <Title>Exercise {index+1}</Title>
      <Choice label="Equipment-based alternatives" values={choices(move.pattern,profile)} value={move.name} onChange={x=>update(index,'name',x)}/>
      <Input label="Exercise name" value={move.name} onChange={x=>update(index,'name',x)}/>
      {[['sets','Sets'],['min','Minimum reps'],['max','Maximum reps'],['rest','Rest seconds'],['target','Target reps in reserve'],['load','Load override ('+profile.unit+')']].map(([key,label])=>
        <Input key={key} label={label} value={move[key]} numeric onChange={x=>update(index,key,x)}/>)}
      <Button label="Remove exercise" onPress={()=>field('moves',form.moves.filter((_,i)=>i!==index))}/>
    </Card>)}
    <Button label="Add exercise" onPress={()=>field('moves',[...form.moves,{pattern:'custom',name:'',sets:2,min:8,max:12,rest:90,target:3,load:''}])}/>
    {form.conditioning?<Card>
      <Choice label="Conditioning format" values={['Timed circuit','EMOM','AMRAP']} value={form.conditioning.title} onChange={x=>condition('title',x)}/>
      <Input label="Minutes" value={form.conditioning.minutes} numeric onChange={x=>condition('minutes',x)}/>
      <Input label="Instructions" value={form.conditioning.text} onChange={x=>condition('text',x)} maxLength={400}/>
      <Button label="Remove conditioning" onPress={()=>field('conditioning',null)}/>
    </Card>:<Button label="Add conditioning" onPress={()=>field('conditioning',{title:'Timed circuit',minutes:6,text:'Alternate 30 seconds brisk and 30 seconds easy.'})}/>}
    {form.effortTarget?<Card>
      <Title>Planned effort</Title>
      <Choice label="Applies to" values={form.conditioning?effortScopes:[effortScopes[1]]} value={form.effortTarget.scope}
        onChange={scope=>field('effortTarget',{...form.effortTarget,scope})}/>
      <Input label="Minimum effort (0–10)" value={form.effortTarget.min} numeric onChange={min=>field('effortTarget',{...form.effortTarget,min})}/>
      <Input label="Maximum effort (0–10)" value={form.effortTarget.max} numeric onChange={max=>field('effortTarget',{...form.effortTarget,max})}/>
      <Button label="Remove effort target" onPress={()=>field('effortTarget',undefined)}/>
    </Card>:<Button label="Add planned effort" onPress={()=>field('effortTarget',{scope:form.conditioning?'wod':'session',min:'',max:''})}/>}
    <Row><Button primary label="Save changes" onPress={commit}/><Button label="Cancel" onPress={cancel}/></Row>
  </Card>;
}
export function Plan({profile,plans,workouts,put,onStart,onBench}) {
  const [day,setDay]=useState(0);
  const [edit,setEdit]=useState(false);
  const [skipped,setSkipped]=useState([]);
  const sample=week(profile);
  const workout=plans.find(r=>r.id===String(day))?.data||sample[day];
  const recent=workouts.filter(r=>r.data.status==='complete').map(r=>({...r.data,id:r.id,date:r.day}));
  const metrics=weeklyMetrics(workouts,today());
  const tired=recent[0]?.fatigue==='High';
  const save=async data=>{
    if(await put({kind:'plan',id:String(day),day:today(),data})){setEdit(false);setSkipped([]);}
  };
  const start=light=>{
    const moves=workout.moves.filter((_,i)=>!skipped.includes(i)).map(m=>({...m,sets:Math.max(1,m.sets-(light?1:0)),kg:recommend(m,recent,profile.unit).kg}));
    if(!moves.length&&(!workout.conditioning||light)){Alert.alert('Choose an exercise or conditioning block');return;}
    onStart({...workout,moves,conditioning:light?null:workout.conditioning,effortTarget:light?undefined:workout.effortTarget});
  };
  return <>
    <Hero title="Your training week"><Body muted>{profile.days} planned training days · around {profile.minutes} minutes each</Body>
      <Button label="Fitness baseline" onPress={onBench}/>
    </Hero>
    <Card><Title>This week</Title><GoalRing label="Training days" value={metrics.days} total={profile.days}/><MetricTiles items={[{label:'Sessions this week',value:metrics.sessions},{label:'Active workouts',value:metrics.active},{label:'Planned minutes',value:profile.minutes}]}/><Body muted>Selected day · {dayNames[day]} · {workout.title}</Body><GoalTrack label="Exercises included" value={workout.moves.length-skipped.length} total={workout.moves.length}/></Card>
    <Choice label="Sample schedule" values={dayNames.map((name,i)=>[i,name.slice(0,3)])} value={day}
      onChange={i=>{setDay(i);setSkipped([]);setEdit(false);}}/>
    {edit?<Editor key={day} workout={workout} profile={profile} save={save} cancel={()=>setEdit(false)}/>:
      <Card>
        <Title>{dayNames[day]} · {workout.title}</Title>
        {workout.rest?<Body muted>Rest or take an easy walk. Resume hard training when recovered.</Body>:<>
          <Body>{workout.purpose}</Body>
          <PlannedEffort target={workout.effortTarget}/>
          <Body muted>Warm-up · 4–6 minutes easy movement, then 1–2 light practice sets before the first lift.</Body>
          {tired&&<Body muted>High fatigue last session. Try fewer sets, a lighter load, or a rest day.</Body>}
          {workout.moves.map((move,index)=>{
            const rec=recommend(move,recent,profile.unit);
            return <Card key={index}><Title>{move.name}</Title>
              <Body>{move.sets} × {move.min}–{move.max} reps · {move.rest}s rest · {move.target} reps in reserve</Body>
              {rec.kg!=null&&<Body>Suggested load · {toDisplay(rec.kg,profile.unit)} {profile.unit}</Body>}
              <Body muted>{rec.text}</Body>
              <Button label={skipped.includes(index)?'Include this exercise':'Skip this exercise'} selected={skipped.includes(index)}
                onPress={()=>setSkipped(current=>current.includes(index)?current.filter(i=>i!==index):[...current,index])}/>
            </Card>;
          })}
          {workout.conditioning&&<Card><Title>{workout.conditioning.title} · {workout.conditioning.minutes} min</Title>
            <Body>{workout.conditioning.text}</Body>
            <Body muted>Keep the pace sustainable. In an EMOM, begin at the top of each minute. In an AMRAP, count completed rounds by the time cap.</Body>
          </Card>}
          <Row><Button primary label="Start workout" onPress={()=>start(false)}/>
            {tired&&<Button label="Start lighter session" onPress={()=>start(true)}/>}
            <Button label="Rest this day" onPress={()=>save({rest:true,title:'Recovery day',moves:[]})}/>
          </Row>
        </>}
        <Row>
          {!workout.rest&&<Button label="Edit day" onPress={()=>setEdit(true)}/>}
          {plans.some(r=>r.id===String(day))&&<Button label="Reset to sample" onPress={()=>save(sample[day])}/>}
          {workout.rest&&<Button label="Add training day" onPress={()=>save({rest:false,title:'Custom workout',purpose:'Practice manageable sets and leave reps in reserve.',moves:[]}).then(()=>setEdit(true))}/>}
        </Row>
      </Card>}
    <Card><Title>How progression works</Title>
      <Body muted>When you hit the top of the rep range on every prescribed set at the same load, with good form and enough reps in reserve, Forge suggests a small increase. Two misses or high fatigue suggest reducing the load. Otherwise, keep it steady. Use the load override whenever you need it.</Body>
      <Body muted>Benchmarks track conditioning and bodyweight performance. Start your first lift with a manageable load and use your logged sets to establish a lifting baseline.</Body>
    </Card>
  </>;
}
