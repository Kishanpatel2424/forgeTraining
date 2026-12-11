import {StyleSheet} from 'react-native';

export const makeComponentStyles=color=>StyleSheet.create({
  brand:{fontWeight:'900',letterSpacing:2,color:color.accent,fontSize:17},
  card:{backgroundColor:color.panel,borderColor:color.line,borderWidth:1,borderRadius:15,padding:15,gap:10},
  hero:{backgroundColor:color.hero,borderColor:color.line,borderWidth:1,borderRadius:18,padding:19,gap:9},
  heading:{color:color.ink,fontSize:34,fontWeight:'900',letterSpacing:-1.2},
  title:{color:color.ink,fontSize:19,fontWeight:'800'},
  text:{color:color.ink,fontSize:16,lineHeight:23},
  muted:{color:color.muted,fontSize:15,lineHeight:22},
  label:{color:color.ink,fontSize:15,fontWeight:'700'},
  emphasis:{color:color.accent,fontSize:18,fontWeight:'850'},
  stack:{gap:6}, row:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:7},
  button:{minHeight:48,minWidth:48,paddingHorizontal:12,paddingVertical:9,borderWidth:1,borderColor:color.line,borderRadius:9,justifyContent:'center',alignItems:'center'},
  active:{backgroundColor:color.accent,borderColor:color.accent},
  input:{borderColor:color.line,borderWidth:1,borderRadius:9,minHeight:48,padding:11,color:color.ink,fontSize:17,backgroundColor:color.field},
  disabledButton:{opacity:0.5},
  pressedButton:{opacity:0.72},
  activeLabel:{color:color.onAccent},
  multilineInput:{minHeight:92,textAlignVertical:'top'},
  barItem:{gap:4,marginBottom:4},
  barTrack:{height:7,backgroundColor:color.line,borderRadius:4,overflow:'hidden'},
  barFill:{height:7,backgroundColor:color.accent},
});


export const chartWidth = (value, max) => ({width:(value/max*100)+'%'});
