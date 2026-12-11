import React,{useState} from 'react';
import {Text,View} from 'react-native';
import {Body,Button,Card,Row,Title} from '../ui.jsx';
import {useTheme} from '../styles/theme-context.jsx';
import {weekProgress} from '../styles/daily-activity.styles.js';
import {summarizeActivity} from '../daily-activity.mjs';
import {today} from '../training.mjs';

const shortDate=new Intl.DateTimeFormat(undefined,{weekday:'short',day:'numeric',timeZone:'UTC'});
const fullDate=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});
const dateFor=day=>new Date(day+'T12:00:00Z');

export default function DailyActivity({workouts,target}) {
  const [picked,setPicked]=useState(null);
  const end=today();
  const {days,trainingDays}=summarizeActivity(workouts,end);
  const active=days.find(item=>item.day===picked)??days.at(-1);
  const {activity}=useTheme();
  const metrics=[
    [active.workouts,'Workouts'],
    [Math.round(active.conditioningSeconds/6)/10,'Conditioning min'],
    [active.strengthSets,'Strength sets'],
  ];
  return <Card>
    <Title>Daily activity</Title>
    <Row>{days.map(item=><Button key={item.day}
      label={item.day===end?'Today':shortDate.format(dateFor(item.day))}
      selected={item.day===active.day} onPress={()=>setPicked(item.day)}/>)}</Row>
    <Body muted>{fullDate.format(dateFor(active.day))}</Body>
    <Row>{metrics.map(([value,label])=><View key={label} style={activity.metric}>
      <Text style={activity.value}>{value}</Text><Body muted>{label}</Body>
    </View>)}</Row>
    {!active.workouts&&<Body muted>No completed workouts on this day.</Body>}
    <Title>Last 7 days</Title>
    <Body>{trainingDays} of {target} target training days</Body>
    <View accessible accessibilityLabel={trainingDays+' of '+target+' target training days'} style={activity.weekTrack}>
      <View style={[activity.weekFill,weekProgress(trainingDays,target)]}/>
    </View>
    <Body muted>Totals come from completed Forge workouts. Conditioning minutes count timed entries you logged.</Body>
  </Card>;
}
