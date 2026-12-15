import React from 'react';
import {View,Text,StyleSheet} from 'react-native';
import {useTheme} from '../styles/theme-context.jsx';
const poses={
 bridge:[[20,75,50,48],[50,48,76,52],[76,52,87,80],[20,75,42,80]],
 bird:[[30,42,64,42],[64,42,82,42],[82,42,96,42],[30,42,30,80],[64,42,64,80],[30,42,7,42]],
 push:[[22,36,72,60],[72,60,94,80],[36,43,44,63],[44,63,44,80]],
 press:[[50,22,50,57],[50,57,35,91],[50,57,65,91],[50,30,72,30],[72,30,92,30]],
 prone:[[20,66,66,66],[66,66,92,70],[35,66,23,48],[23,48,8,57]],
 hinge:[[32,30,55,51],[55,51,68,72],[68,72,68,94],[55,51,47,74],[47,74,47,94],[40,37,30,65],[30,65,30,82]],
 row:[[28,32,57,51],[57,51,70,72],[70,72,70,94],[57,51,48,75],[48,75,48,94],[38,39,55,35],[55,35,48,57]],
 floor:[[18,62,48,62],[48,62,70,43],[70,43,87,63],[32,62,32,39],[32,39,32,21],[43,62,43,39],[43,39,43,21]],
 core:[[25,63,54,63],[54,63,54,38],[54,38,77,38],[35,63,35,32],[54,63,78,65]],
 squat:[[50,22,50,48],[50,48,27,66],[27,66,43,90],[50,48,72,66],[72,66,58,90],[50,30,78,32],[78,32,94,32]],
 run:[[55,22,44,51],[44,51,70,65],[70,65,89,50],[44,51,25,72],[25,72,9,85],[53,29,72,40],[72,40,88,25],[53,29,30,38],[30,38,20,23]],
 bench:[[22,54,65,54],[65,54,82,70],[82,70,82,91],[40,54,40,32],[40,32,40,13],[55,54,55,32],[55,32,55,13],[12,13,86,13],[12,63,70,63]],
};
export default function ExerciseSketch({name}){
 const {color}=useTheme();const key=/bench press/i.test(name)?'bench':/squat|sit-to-stand/i.test(name)?'squat':/^(run|running|sprint)(\b|$)/i.test(name)?'run':/deadlift/i.test(name)?'hinge':/\brow\b/i.test(name)?'row':/floor press/i.test(name)?'floor':/dead bug/i.test(name)?'core':/glute bridge/i.test(name)?'bridge':/bird dog/i.test(name)?'bird':/push-up/i.test(name)?'push':/chest press/i.test(name)?'press':/prone W raise/i.test(name)?'prone':null;
 const lines=poses[key];const head=key==='bench'?[14,54]:key==='run'?[59,13]:key==='hinge'||key==='row'?[24,23]:key==='floor'||key==='core'?[10,63]:key==='bridge'?[10,75]:key==='bird'?[20,42]:key==='push'?[13,30]:key==='prone'?[10,66]:[50,13];
 return <View style={[s.card,{backgroundColor:color.field}]}>
 {lines&&<View accessible={false} style={s.canvas}>{lines.map(([x,y,a,b],i)=><View key={i} style={{position:'absolute',left:(x+a)/2-Math.hypot(a-x,b-y)/2,top:(y+b)/2-3,width:Math.hypot(a-x,b-y),height:6,borderRadius:3,backgroundColor:color.accent,transform:[{rotate:Math.atan2(b-y,a-x)+'rad'}]}}/>)}<View style={{position:'absolute',left:head[0]-9,top:head[1]-9,width:18,height:18,borderRadius:9,backgroundColor:color.ink}}/></View>}
 <Text style={{color:color.ink,fontWeight:'700',textAlign:'center'}}>{name||'Choose an exercise'}</Text>
 {lines&&<Text style={{color:color.muted,textAlign:'center'}}>Stylized movement sketch · not a form guide</Text>}
 </View>;
}
const s=StyleSheet.create({card:{padding:12,borderRadius:16,alignItems:'center',gap:8},canvas:{width:100,height:100,transform:[{scale:1.25}],marginVertical:14}});
