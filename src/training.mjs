export const defaults = {experience:'New',goal:'Muscle + strength',equipment:['Dumbbells'],days:3,minutes:35,unit:'lb',avoid:'',estimated:false};
export const empty = () => ({version:1,profile:null,plans:{},sessions:[],body:[],draft:null});
export const pounds = 0.45359237;
export const dayNames = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const today = () => {
  const now = new Date();
  return [now.getFullYear(), now.getMonth()+1, now.getDate()].map((part,index)=>String(part).padStart(index===0?4:2,'0')).join('-');
};
export const round = value => Math.round(value*100)/100;
export const toDisplay = (kg,unit) => kg == null ? '' : round(unit==='lb' ? kg/pounds : kg);
export const toKg = (weight,unit) => unit==='lb' ? weight*pounds : weight;
const moves = {
  squat:[['Barbell','Back squat'],['Dumbbells','Goblet squat'],['Bands','Band squat'],['','Sit-to-stand']],
  hinge:[['Barbell','Barbell deadlift'],['Dumbbells','Dumbbell deadlift'],['Bands','Band Romanian deadlift'],['','Glute bridge']],
  push:[['Barbell','Barbell bench press'],['Dumbbells','Dumbbell floor press'],['Bands','Band chest press'],['','Incline push-up']],
  pull:[['Dumbbells','One-arm dumbbell row'],['Barbell','Barbell row'],['Bands','Band row'],['','Prone W raise']],
  core:[['','Dead bug'],['','Bird dog']]
};
export function choices(pattern,profile){
  const excluded=profile.avoid.toLowerCase().split(/[,\n]/).map(item=>item.trim()).filter(Boolean);
  return (moves[pattern] || []).filter(([gear,name])=>(!gear || profile.equipment.includes(gear) && (gear!=='Barbell' || profile.experience!=='New')) && !excluded.some(word=>name.toLowerCase().includes(word)||pattern===word)).map(([,name])=>name);
}
const schedules={2:[0,3],3:[0,2,5],4:[0,1,3,5],5:[0,1,3,4,5]};
export function week(profile) {
  const days=schedules[profile.days] || schedules[3];
  return dayNames.map((_,index)=>{
    const slot=days.indexOf(index);
    if(slot<0) return {title:'Recovery day',moves:[],rest:true};
    const conditioningOnly=profile.days===5 && slot===4;
    const upper=profile.days>=4 && slot%2===1;
    const full=profile.days<=3;
    const patterns=conditioningOnly?['core']:full?(slot%2===0?['squat','push','pull','core']:['hinge','pull','push','core']):upper?['push','pull','core']:['squat','hinge','core'];
    const short=profile.minutes<=25;
    const target=profile.experience==='New'?3:2;
    const lifts=patterns.slice(0, short?3:4).flatMap(pattern=>{
      const [name]=choices(pattern,profile);
      if(!name)return [];
      const strength=profile.goal==='Max strength' && profile.experience!=='New' && pattern!=='core';
      return [{pattern,name,sets:short||profile.experience==='New'||pattern==='core'?2:3,min:strength?5:8,max:strength?8:12,rest:strength?150:pattern==='core'?45:90,target,kg:null}];
    });
    const block=short?4:profile.experience==='New'?6:8;
    const station=profile.equipment.includes('Run space') && !/run/i.test(profile.avoid)?'easy run or walk':'brisk march';
    const assist=choices('squat',profile).includes('Sit-to-stand')?'6 sit-to-stands each round':'20 seconds of easy movement each round';
    const format=slot===0?'Timed circuit':(profile.experience==='New'||slot%2)?'EMOM':'AMRAP';
    const conditioning=(slot===0 || slot===days.length-1 || profile.goal==='Conditioning')?{
      title:format,minutes:block,
      text:format==='Timed circuit'? 'Cycle 30 seconds of '+station+' and 30 seconds easy for '+block+' minutes.':
        format==='EMOM'?'At the start of odd minutes, do 25 seconds of '+station+'. On even minutes, do '+assist.replace(' each round','')+'. Rest until the next minute.':
        'Repeat 30 seconds of '+station+' and '+assist+' for '+block+' minutes. Count complete rounds and keep a steady pace.'
    }:null;
    return {rest:false,title:conditioningOnly?'Conditioning & core':full?(slot%2===0?'Full body · Squat focus':'Full body · Hinge focus'):upper?'Upper body strength':'Lower body strength',moves:lifts,conditioning,
      purpose:conditioningOnly?'Build steady conditioning and practice trunk control.':['Muscle + strength','Muscle gain'].includes(profile.goal)?'Practice foundational movement patterns and accumulate controlled work for muscle and strength.':profile.goal==='Max strength'?'Practice repeatable sets with room to spare and gradually increase load.':'Build strength while keeping enough energy for conditioning.'};
  });
}
export function recommend(exercise,sessions,unit){
  if(exercise.kg!=null) return {kg:exercise.kg,text:'Your chosen load. Adjust it any time.'};
  const recent=sessions.filter(s=>s.kind!=='Baseline').sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))
    .map(session=>({session,rows:session.sets.filter(s=>s.name===exercise.name&&!s.variation&&s.kg!=null&&s.reps>0)})).filter(entry=>entry.rows.length).slice(0,2);
  if(!recent.length){
    const baseline=sessions.filter(s=>s.kind==='Baseline').sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))
      .flatMap(s=>s.sets.filter(set=>set.name===exercise.name&&set.reps>0&&set.kg!=null))[0];
    if(baseline)return {kg:baseline.kg,text:'Start at your baseline load if you can leave '+exercise.target+' reps in reserve.'};
    return {kg:null,text:'Start light or use bodyweight. Leave about '+exercise.target+' reps in reserve (RIR).'};
  }
  const {session,rows}=recent[0];
  const kg=Math.min(...rows.map(s=>s.kg));
  if(!kg)return {kg:0,text:'Keep bodyweight and aim for controlled reps.'};
  const misses=entry=>entry.rows.length<exercise.sets || entry.rows.some(s=>s.reps<exercise.min);
  if(session.fatigue==='High'||(recent.length===2&&recent.every(misses)))return {kg:kg*.95,text:'Try about 5% less after high fatigue or two sessions below target. Round to available equipment.'};
  if(rows.length>=exercise.sets&&rows.every(s=>s.kg===kg&&s.reps>=exercise.max&&s.form&&s.rir!=null&&s.rir>=exercise.target)){
    return {kg:kg+toKg(unit==='lb'?2.5:1,unit),text:'All sets reached the top with good form and enough reps in reserve. Try the smallest available increase.'};
  }
  return {kg,text:'Hold the last load while you build reps with good form.'};
}
export const volume = sets => sets.reduce((sum,set)=>sum+(set.reps||0)*(set.kg||0),0);
export const suitable = set => set.kg>0 && set.reps>=2 && set.reps<=10;
export const estimated = set => set.kg*(1+set.reps/30);

export function movementEquipment(name) {
  return Object.values(moves).flat().find(([,movement])=>movement===name)?.[0];
}
