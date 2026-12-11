const movement=(name,reps,loadLb=null)=>({name,reps,loadLb});
export const catalog={
  cindy:{
    name:'Cindy',version:1,format:'rounds',cap:1200,description:'Repeat the circuit at a sustainable pace.',
    source:'https://www.crossfit.com/benchmark/cindy',
    variants:{
      prescribed:[movement('Pull-up',5),movement('Push-up',10),movement('Air squat',15)],
      scaled:[movement('Ring row',5),movement('Incline push-up',10),movement('Air squat',15)],
    },
  },
  fran:{
    name:'Fran',version:1,format:'time',cap:null,description:'Complete the paired movements as 21, 15, then 9 reps.',
    source:'https://www.crossfit.com/benchmark/fran',
    variants:{
      prescribed95:[movement('Thruster',[21,15,9],95),movement('Pull-up',[21,15,9])],
      prescribed65:[movement('Thruster',[21,15,9],65),movement('Pull-up',[21,15,9])],
      scaled:[movement('Dumbbell thruster',[21,15,9]),movement('Ring row',[21,15,9])],
    },
  },
};
export const variantLabels={prescribed:'Prescribed',prescribed95:'Prescribed · 95 lb',prescribed65:'Prescribed · 65 lb',scaled:'Scaled'};
export const workPerAttempt=moves=>moves.reduce((total,{reps})=>total+(Array.isArray(reps)?reps.reduce((n,r)=>n+r,0):reps),0);
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;

export function benchmarkConditions(key,variant,{cap,loadLb,setup}={}) {
  const definition=Object.hasOwn(catalog,key)?catalog[key]:null;
  const moves=definition&&Object.hasOwn(definition.variants,variant)?definition.variants[variant]:null;
  if(!moves)return null;
  const scaled=variant==='scaled';
  const recordedCap=scaled?cap:definition.cap;
  if(recordedCap!==null&&!integer(recordedCap,1,7200) || definition.format==='rounds'&&recordedCap===null)return null;
  if(scaled&&(!setup?.trim()||setup.length>200))return null;
  if(key==='fran'&&scaled&&(!Number.isFinite(loadLb)||loadLb<0||loadLb>1000))return null;
  return {key,version:definition.version,variant,format:definition.format,cap:recordedCap,setup:scaled?setup.trim().replace(/\s+/g,' '):'',
    moves:moves.map(move=>({...move,reps:Array.isArray(move.reps)?[...move.reps]:move.reps,
      ...(key==='fran'&&scaled&&move.name==='Dumbbell thruster'?{loadLb}:{}),
    }))};
}

function validMovement(move) {
  return !!move && typeof move.name==='string' && move.name.length>0 && move.name.length<=100 &&
    (move.loadLb===null||Number.isFinite(move.loadLb)&&move.loadLb>=0&&move.loadLb<=1000) &&
    (integer(move.reps,1,999)||Array.isArray(move.reps)&&move.reps.length>0&&move.reps.length<=10&&move.reps.every(rep=>integer(rep,1,999)));
}
export function validCrossFitAttempt(data) {
  const c=data?.conditions, score=data?.score;
  if(!c||!Object.hasOwn(catalog,c.key)||!integer(c.version,1,999)||!Object.hasOwn(variantLabels,c.variant)||
      !['rounds','time'].includes(c.format)||typeof c.setup!=='string'||c.setup.length>200||
      c.cap!==null&&!integer(c.cap,1,7200)||!Array.isArray(c.moves)||c.moves.length<2||c.moves.length>10||
      !c.moves.every(validMovement)||!score||typeof data.notes!=='string'||data.notes.length>500)return false;
  if(c.version===catalog[c.key].version){
    const expected=benchmarkConditions(c.key,c.variant,{cap:c.cap,loadLb:c.moves[0].loadLb,setup:c.setup});
    if(!expected||!sameBenchmarkConditions(c,expected))return false;
  }
  const work=workPerAttempt(c.moves);
  if(c.format==='rounds')return c.cap!==null&&score.status==='rounds'&&integer(score.rounds,0,999)&&integer(score.reps,0,work-1);
  if(score.status==='finished')return integer(score.seconds,1,c.cap??7200);
  return score.status==='capped'&&c.cap!==null&&integer(score.reps,0,work-1);
}

export function sameBenchmarkConditions(a,b) {
  const fingerprint=c=>JSON.stringify([c.key,c.version,c.variant,c.format,c.cap,c.setup,c.moves.map(m=>[m.name,m.reps,m.loadLb])]);
  return fingerprint(a)===fingerprint(b);
}

export function compareBenchmarkAttempts(current,previous) {
  const a=current.score,b=previous.score;
  if(!sameBenchmarkConditions(current.conditions,previous.conditions)||a.status!==b.status)return null;
  if(a.status==='rounds')return {unit:'reps',change:(a.rounds-b.rounds)*workPerAttempt(current.conditions.moves)+a.reps-b.reps};
  if(a.status==='finished')return {unit:'seconds faster',change:b.seconds-a.seconds};
  return {unit:'reps at cap',change:a.reps-b.reps};
}
