import {StyleSheet} from 'react-native';

export const makeActivityStyles=color=>StyleSheet.create({
  metric:{flexGrow:1,flexBasis:96,minWidth:96,padding:10,gap:3,
    backgroundColor:color.field,borderWidth:1,borderColor:color.line,borderRadius:10},
  value:{color:color.ink,fontSize:24,fontWeight:'800'},
  weekTrack:{height:7,backgroundColor:color.line,borderRadius:4,overflow:'hidden'},
  weekFill:{height:7,backgroundColor:color.accent},
});
export const weekProgress=(days,target)=>({width:(Math.min(1,days/Math.max(target,1))*100)+'%'});
