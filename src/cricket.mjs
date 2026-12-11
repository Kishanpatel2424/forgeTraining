export const cricketRoles={
  none:'General training',batting:'Batting',pace:'Pace bowling',spin:'Spin bowling',fielding:'Fielding',
};
export const bowlingTypes={practice:'Practice',match:'Match'};
export const effortOptions=['Unknown','Easy','Moderate','Hard'];
export const recoveryOptions=['Unknown','Recovered','Tired','Poor'];

export const validCricketRole=role=>typeof role==='string'&&Object.hasOwn(cricketRoles,role);
const optionalInt=(value,min,max)=>value===null||Number.isInteger(value)&&value>=min&&value<=max;
export function validBowlingSession(value) {
  return !!value&&Object.hasOwn(bowlingTypes,value.type)&&
    optionalInt(value.deliveries,0,9999)&&optionalInt(value.minutes,1,1440)&&
    effortOptions.includes(value.effort)&&recoveryOptions.includes(value.recovery)&&
    typeof value.notes==='string'&&value.notes.length<=500;
}

export function bowlingSummary(records,from,to) {
  const totals={practice:{deliveries:0,unknown:0,sessions:0},match:{deliveries:0,unknown:0,sessions:0}};
  const seen=new Set();
  for(const row of records) {
    if(row.day<from||row.day>to||seen.has(row.id))continue;
    seen.add(row.id);
    const total=totals[row.data.type];
    total.sessions++;
    if(row.data.deliveries===null)total.unknown++;
    else total.deliveries+=row.data.deliveries;
  }
  return totals;
}

const priorities={
  batting:['squat','push'],pace:['hinge','core'],spin:['core','pull'],fielding:['squat','pull'],
};
export function prioritizeCricketMoves(moves,role) {
  const preferred=priorities[role];
  if(!preferred)return moves;
  const rank=move=>{
    const index=preferred.indexOf(move.pattern);
    return index<0?preferred.length:index;
  };
  return [...moves].sort((a,b)=>rank(a)-rank(b));
}

export function needsBowlingRecovery(role,records,from,date,asOf) {
  // A conservative training-planning default derived from logged effort, not a delivery limit.
  return role==='pace'&&records.some(({day,data})=>day>=from&&day<=date&&day<=asOf&&
    (data.effort==='Hard'||['Tired','Poor'].includes(data.recovery)));
}
