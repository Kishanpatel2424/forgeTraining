import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,StyleSheet,Text,View} from 'react-native';
import {useTheme} from '../styles/theme-context.jsx';
import {dynamicColors,dynamicTokens as t} from '../styles/dynamic-tokens.mjs';
import {flipDuration} from '../flip-counter.mjs';

function Digit({digit,motion,c}){
  const previous=useRef(digit);
  const progress=useRef(new Animated.Value(1)).current;
  useEffect(()=>{
    if(previous.current===digit)return;
    previous.current=digit;
    progress.stopAnimation();
    progress.setValue(motion?0:1);
    if(!motion)return;
    const animation=Animated.timing(progress,{toValue:1,duration:flipDuration,easing:Easing.out(Easing.cubic),useNativeDriver:true});
    animation.start();
    return ()=>animation.stop();
  },[digit,motion,progress]);
  useEffect(()=>{if(!motion){progress.stopAnimation();progress.setValue(1);}},[motion,progress]);
  const rotateX=progress.interpolate({inputRange:[0,1],outputRange:['-75deg','0deg']});
  return <View style={[s.digit,{backgroundColor:c.face,borderColor:c.edge}]}>
    <Animated.View style={[s.face,{transform:[{perspective:300},{rotateX}]}]}>
      <Text allowFontScaling={false} style={[s.number,{color:c.ink}]}>{digit}</Text>
    </Animated.View>
    <View style={[s.hinge,{backgroundColor:c.hinge}]}/>
  </View>;
}
export default function FlipCounter({value,label}){
  const {color}=useTheme();
  const c=dynamicColors(color);
  const [motion,setMotion]=useState(false);
  const [active,setActive]=useState(AppState.currentState==='active');
  useEffect(()=>{
    let live=true,changed=false;
    const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',v=>{changed=true;setMotion(!v);});
    AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live&&!changed)setMotion(!v);}).catch(()=>{});
    const app=AppState.addEventListener('change',v=>setActive(v==='active'));
    return ()=>{live=false;sub.remove();app.remove();};
  },[]);
  const chars=Array.from(String(value));
  return <View accessible accessibilityLabel={label+': '+value} style={s.row}>
    {chars.map((digit,i)=>digit===':'?<Text key={'colon-'+i} style={[s.colon,{color:c.ink}]}>:</Text>:
      <Digit key={chars.length-i} digit={digit} motion={motion&&active} c={c}/>)}
  </View>;
}
const s=StyleSheet.create({
 row:{flexDirection:'row',justifyContent:'center',alignItems:'center',flexWrap:'wrap',gap:t.gap},
 digit:{width:t.digitWidth,height:t.digitHeight,borderRadius:10,borderWidth:1,overflow:'hidden',justifyContent:'center'},
 face:{flex:1,justifyContent:'center',alignItems:'center'},
 number:{fontSize:t.digitSize,fontWeight:'800',fontVariant:['tabular-nums']},
 hinge:{position:'absolute',left:0,right:0,top:'50%',height:2},
 colon:{fontSize:30,fontWeight:'700'}
});
