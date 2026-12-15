import {goalFraction} from '../dashboard-metrics.mjs';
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
 const fraction=goalFraction(value,total);
 return <View accessible accessibilityLabel={label+': '+value+' of '+total}>
 <Text style={{color:color.ink,marginBottom:8}}>{label} · {value} / {total}</Text>
 <View style={[s.track,{backgroundColor:color.field}]}><View style={[s.fill,{backgroundColor:color.accent,width:(fraction*100)+'%'}]}/></View></View>;
}
const s=StyleSheet.create({row:{flexDirection:'row',flexWrap:'wrap',gap:8},tile:{flexGrow:1,flexBasis:88,borderWidth:1,borderRadius:16,padding:12},value:{fontSize:26,fontWeight:'800',fontVariant:['tabular-nums']},track:{height:12,borderRadius:6,overflow:'hidden'},fill:{height:12,borderRadius:6}});

export function GoalRing({value,total,label}){
 const {color}=useTheme();const fraction=goalFraction(value,total);
 return <View accessible accessibilityLabel={label+': '+value+' of '+total} style={{alignItems:'center',padding:8}}>
 <View style={{width:168,height:168,alignItems:'center',justifyContent:'center'}}>
 {Array.from({length:48},(_,i)=>{const a=i*Math.PI/24-Math.PI/2;return <View key={i} style={{position:'absolute',left:80+73*Math.cos(a),top:80+73*Math.sin(a),width:8,height:8,borderRadius:4,backgroundColor:i<Math.round(fraction*48)?color.accent:color.line}}/>;})}
 <Text style={{color:color.ink,fontSize:36,fontWeight:'800'}}>{value}/{total}</Text>
 <Text style={{color:color.muted,textAlign:'center',maxWidth:110}}>{label}</Text></View></View>;
}
