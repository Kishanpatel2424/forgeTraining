export const ringSize=112;
export const ringDots=28;

export function ringSegments(values,count=ringDots) {
  const total=values.reduce((sum,value)=>sum+value,0);
  if(!total)return Array(count).fill(-1);
  const cutoffs=[];
  let running=0;
  for(const value of values){
    running+=value;
    cutoffs.push(Math.round(running/total*count));
  }
  return Array.from({length:count},(_,index)=>cutoffs.findIndex(cutoff=>index<cutoff));
}
