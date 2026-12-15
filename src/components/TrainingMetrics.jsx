import React from 'react';
import {View,Text,StyleSheet} from 'react-native';
import {useTheme} from '../styles/theme-context.jsx';
export function MetricTiles({items}){
 const {color}=useTheme();
 return <View style={s.row}>{items.map(({label,value})=><View key={label} style={[s.tile,{backgroundColor:color.field,borderColor:color.line}]}>
 <Text style={[s.value,{color:color.ink}]}>{value??'—'}</Text><Text style={{color:color.muted}}>{label}</Text></View>)}</View>;
}
export function GoalTrack({value,total,label}){
 const {color}=useTheme();
 const fraction=total>0?Math.max(0,Math.min(1,value/total)):0;
 return <View accessible accessibilityLabel={label+': '+value+' of '+total}>
 <Text style={{color:color.ink,marginBottom:8}}>{label} · {value} / {total}</Text>
 <View style={[s.track,{backgroundColor:color.field}]}><View style={[s.fill,{backgroundColor:color.accent,width:(fraction*100)+'%'}]}/></View></View>;
}
const s=StyleSheet.create({row:{flexDirection:'row',flexWrap:'wrap',gap:8},tile:{flexGrow:1,flexBasis:88,borderWidth:1,borderRadius:16,padding:12},value:{fontSize:26,fontWeight:'800',fontVariant:['tabular-nums']},track:{height:12,borderRadius:6,overflow:'hidden'},fill:{height:12,borderRadius:6}});
