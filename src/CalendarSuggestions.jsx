import React,{useState} from 'react';
import {Body,Button,Card,Choice,Row,Title} from './ui.jsx';
import {resolveWeek,weekStartAt} from './calendar.mjs';
import {allocateWeek,shiftCalendarDay} from './session-allocation.mjs';
import {clockText,eventLabels} from './schedule-input.mjs';
import {dayNames,recommend,today,toDisplay} from './training.mjs';
import {liftAvailability,liftMinutes,liftOptions,liftWorkout,nextLift} from './lift-program.mjs';

const weeks=[['current','This week'],['next','Next week']];

export default function CalendarSuggestions({profile,template,overrides,workouts,cricketRole,bowlingSessions,liftProgram,onStart}) {
  const [selection,setSelection]=useState('current');
  const start=weekStartAt(new Date(),template.data.timeZone);
  const shown=selection==='next'?shiftCalendarDay(start,7):start;
  const calendar=resolveWeek(template,overrides,shown);
  const nextCalendar=resolveWeek(template,overrides,shiftCalendarDay(shown,7));
  const recent=workouts.filter(row=>row.data.status==='complete')
    .map(row=>({...row.data,id:row.id,date:row.day}))
    .sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
  const lift=liftProgram?nextLift(liftProgram,workouts):null;
  const slots=allocateWeek({profile,calendar,nextCalendar,cricketRole,bowlingSessions,asOf:today(),highFatigue:recent[0]?.fatigue==='High'});
  return <Card>
    <Title>Calendar suggestions</Title>
    <Choice label="Approved calendar" values={weeks} value={selection} onChange={setSelection}/>
    <Body muted>Week of {shown} · {calendar.timeZone}</Body>
    {slots.map((slot,index)=>{
      const isLiftDay=liftProgram?.weekday===index;
      const logged=isLiftDay&&workouts.some(row=>row.day===slot.date&&row.data.liftProgram?.movement===liftProgram.movement);
      const liftBlock=isLiftDay?(logged?'A lift session is already in the workout log for this day.':
        liftAvailability(liftProgram,slot,profile,recent[0]?.fatigue==='High')):null;
      return <Card key={slot.date}>
      <Title>{dayNames[index]} · {slot.date}</Title>
      {slot.commitments.map((event,i)=><Body key={i}>
        {eventLabels[event.type]}{event.startMinute===null?' · time unspecified':' · '+clockText(event.startMinute)}
      </Body>)}
      {slot.window&&<Body muted>Window · {slot.window.minutes} min{slot.window.startMinute===null?'':' at '+clockText(slot.window.startMinute)}</Body>}
      <Body muted>{slot.reason}</Body>
      {isLiftDay&&<Card>
        <Title>Recurring lift · {liftOptions[liftProgram.movement].name}</Title>
        <Body muted>{liftBlock??('Alternative session · about '+liftMinutes(liftProgram)+' min. Choose one session for this window.')}</Body>
        {!liftBlock&&<Body>{liftProgram.sets} × {liftProgram.reps} · {toDisplay(lift.kg,profile.unit)} {profile.unit} · {liftProgram.rest}s rest</Body>}
        {!liftBlock&&selection==='current'&&<Button label="Log this lift instead" onPress={()=>onStart(liftWorkout(liftProgram,lift.kg))}/>}
      </Card>}
      {slot.workout&&<>
        <Title>{slot.workout.title} · about {slot.workout.estimatedMinutes} min</Title>
        <Body>Warm-up · {slot.workout.warmupMinutes} min including practice sets where needed</Body>
        {slot.workout.moves.map(move=><Body key={move.pattern}>{move.name} · {move.sets} × {move.min}–{move.max} reps · {move.rest}s rest</Body>)}
        {slot.workout.conditioning&&<Body>{slot.workout.conditioning.title} · {slot.workout.conditioning.minutes} min · {slot.workout.conditioning.text}</Body>}
        <Body>Cool-down · {slot.workout.cooldownMinutes} min</Body>
        {selection==='current'&&<Row><Button primary label="Log this workout now" onPress={()=>onStart({
          ...slot.workout,moves:slot.workout.moves.map(({progressionSets,...move})=>{
            const advice=recommend({...move,sets:progressionSets},recent,profile.unit);
            return {...move,kg:advice.kg};
          }),
        })}/></Row>}
      </>}
    </Card>;})}
  </Card>;
}
