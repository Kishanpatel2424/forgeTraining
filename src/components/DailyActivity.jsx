import React,{useState} from 'react';
import {Text,View} from 'react-native';
import {Body,Button,Card,Row,Title} from '../ui.jsx';
import {useTheme} from '../styles/theme-context.jsx';
import {summarizeActivity} from '../daily-activity.mjs';
import {today} from '../training.mjs';
import ActivityEntry from './ActivityEntry.jsx';
import ActivityRing,{ActivityRingLegend} from './ActivityRing.jsx';

const fullDate=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});
const dateFor=day=>new Date(day+'T12:00:00Z');

export default function DailyActivity({workouts,target,records,put}) {
  const [picked,setPicked]=useState(null);
  const [editing,setEditing]=useState(false);
  const end=today();
  const {days,trainingDays}=summarizeActivity(workouts,end);
  const index=days.findIndex(item=>item.day===picked);
  const activeIndex=index<0?days.length-1:index;
  const active=days[activeIndex];
  function moveDay(offset) {
    const next=days[activeIndex+offset];
    if(next){setPicked(next.day);setEditing(false);}
  }
  const {activity}=useTheme();
  const record=records.find(row=>row.day===active.day);
  const readings=record?.data;
  const trackerMetrics=[[readings?.steps,'Steps'],[readings?.activeKcal,'Active kcal'],[readings?.totalKcal,'Total kcal']];
  const metrics=[
    [active.workouts,'Workouts'],
    [Math.round(active.conditioningSeconds/6)/10,'Conditioning min'],
    [active.strengthSets,'Strength sets'],
  ];
  const intensity=[['accent',active.rir.high,'High'],['light',active.rir.moderate,'Moderate'],['muted',active.rir.low,'Low'],['track',active.rir.unknown,'Unrated']];
  const rated=active.strengthSets-active.rir.unknown;
  return <Card>
    <Title>Daily activity</Title>
    <View style={activity.dateControls}>
      <Button label="Previous day" disabled={activeIndex===0} onPress={()=>moveDay(-1)}/>
      <Button label="Next day" disabled={activeIndex===days.length-1} onPress={()=>moveDay(1)}/>
    </View>
    <Body>{active.day===end?'Today · ':''}{fullDate.format(dateFor(active.day))}</Body>
    <Title>Daily totals</Title>
    <Row>{trackerMetrics.map(([value,label])=><View key={label} style={activity.metric}>
      <Text style={activity.value}>{value==null?'—':value.toLocaleString()}</Text><Body muted>{label}</Body>
    </View>)}</Row>
    <Body muted>Manually entered tracker totals · — means no entry.</Body>
    {editing?<ActivityEntry key={active.day} day={active.day} record={record} put={put} onClose={()=>setEditing(false)}/>:
      <Button label="Edit daily totals" onPress={()=>setEditing(true)}/>}
    <Title>Completed workouts</Title>
    <Row>{metrics.map(([value,label])=><View key={label} style={activity.metric}>
      <Text style={activity.value}>{value}</Text><Body muted>{label}</Body>
    </View>)}</Row>
    {!active.workouts&&<Body muted>No completed workouts on this day.</Body>}
    <Title>Intensity summary</Title>
    <Body>Overall effort · {readings?.effort==null?'Not entered':readings.effort+' / 10 (self-rated)'}</Body>
    <Row>
      <ActivityRing values={intensity.map(([,count])=>count)} tones={intensity.map(([tone])=>tone)}
        label={intensity.map(([,count,label])=>count+' '+label.toLowerCase()).join(', ')+' strength sets'}
        value={rated} caption="rated sets"/>
      <View style={activity.summary}>
        {intensity.map(([tone,count,label])=><ActivityRingLegend key={label} tone={tone}>{label} · {count}</ActivityRingLegend>)}
      </View>
    </Row>
    <Body muted>Strength-set effort uses reps in reserve: 0–1 high, 2–3 moderate, and 4+ low.</Body>
    <Title>Last 7 days</Title>
    <Row>
      <ActivityRing values={[Math.min(trainingDays,target),Math.max(0,target-trainingDays)]} tones={['accent','track']}
        value={trainingDays+'/'+target} caption="training days" label={trainingDays+' of '+target+' target training days'}/>
      <View style={activity.summary}><Body>{trainingDays} of {target} target training days</Body>
        <Body muted>Rolling seven-day training goal.</Body></View>
    </Row>
    <Body muted>Totals come from completed Forge workouts. Conditioning minutes count timed entries you logged.</Body>
  </Card>;
}
