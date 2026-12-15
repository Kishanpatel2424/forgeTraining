import {choices} from './training.mjs';
const definitions=[
 ['full','Full body strength','Strength',['squat','push','pull','hinge']],
 ['upper','Upper body strength','Strength',['push','pull','core']],
 ['lower','Lower body strength','Strength',['squat','hinge','core']],
 ['mixed','Strength and conditioning','Mixed',['squat','push','pull']],
 ['engine','Steady conditioning','Conditioning',[]],
 ['core','Core control','Strength',['core']],
];
export function templates(profile){
 const avoid=String(profile.avoid||'').toLowerCase().split(/[,\n]/).map(x=>x.trim()).filter(Boolean);
 return definitions.flatMap(([id,title,category,patterns])=>{
 const moves=patterns.flatMap(pattern=>{const [name]=choices(pattern,profile);return name?[{pattern,name,sets:2,min:8,max:12,rest:pattern==='core'?45:90,target:3,kg:null}]:[];});
 const station=profile.equipment.includes('Run space')&&!avoid.some(x=>'easy run or walk'.includes(x))?'easy run or walk':!avoid.some(x=>'brisk march'.includes(x))?'brisk march':null;
 const conditioning=category!=='Strength'&&station?{title:'Timed circuit',minutes:category==='Conditioning'?12:6,text:'Alternate 30 seconds of '+station+' and 30 seconds easy. Keep a sustainable pace.'}:null;
 if(!moves.length&&!conditioning||category==='Mixed'&&(!moves.length||!conditioning))return [];
 return [{id,category,title,rest:false,moves,conditioning,purpose:'Practice repeatable work at a manageable effort.',warmupMinutes:4,cooldownMinutes:3,estimatedMinutes:7+moves.reduce((n,m)=>n+Math.ceil((30+60*m.sets+(m.sets-1)*m.rest)/60),0)+(conditioning?.minutes||0)}];
 });
}
export function searchTemplates(items,query='',category='All'){
 const q=query.trim().toLowerCase();
 return items.filter(t=>(category==='All'||t.category===category)&&[t.title,t.category,...t.moves.map(m=>m.name),t.conditioning?.text||''].some(x=>x.toLowerCase().includes(q)));
}
