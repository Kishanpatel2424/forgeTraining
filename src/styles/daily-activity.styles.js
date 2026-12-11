import {StyleSheet} from 'react-native';
import {ringDots,ringSize} from '../activity-ring.mjs';

const diameter=7;
const radius=ringSize/2-10;
export const ringPositions=Array.from({length:ringDots},(_,index)=>{
  const angle=index/ringDots*2*Math.PI-Math.PI/2;
  return {left:ringSize/2+Math.cos(angle)*radius-diameter/2,
    top:ringSize/2+Math.sin(angle)*radius-diameter/2};
});

export const makeActivityStyles=color=>StyleSheet.create({
  metric:{flexGrow:1,flexBasis:96,minWidth:96,padding:10,gap:3,
    backgroundColor:color.field,borderWidth:1,borderColor:color.line,borderRadius:10},
  value:{color:color.ink,fontSize:24,fontWeight:'800'},
  dateControls:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:7},
  ring:{width:ringSize,height:ringSize,alignItems:'center',justifyContent:'center'},
  ringValue:{color:color.ink,fontSize:21,fontWeight:'800',textAlign:'center'},
  ringCaption:{color:color.muted,fontSize:11,textAlign:'center'},
  dot:{position:'absolute',height:diameter,width:diameter,borderRadius:diameter/2},
  legendDot:{height:diameter,width:diameter,borderRadius:diameter/2},
  track:{backgroundColor:color.line},
  accent:{backgroundColor:color.accent},
  light:{backgroundColor:color.ink},
  muted:{backgroundColor:color.muted},
  summary:{flex:1,minWidth:135,gap:6},
});
