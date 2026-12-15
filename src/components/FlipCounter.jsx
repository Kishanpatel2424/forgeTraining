import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,StyleSheet,Text,View} from 'react-native';
import {useTheme} from '../styles/theme-context.jsx';
import {dynamicColors,dynamicTokens as t} from '../styles/dynamic-tokens.mjs';
import {flipDuration} from '../flip-counter.mjs';

function Half({digit,bottom,c,style}){
 return <Animated.View style={[s.half,bottom?s.bottom:s.top,{backgroundColor:c.face},style]}>
 <View style={[s.full,bottom&&{top:-t.digitHeight/2}]}><Text allowFontScaling={false} style={[s.number,{color:c.ink}]}>{digit}</Text></View></Animated.View>;
}
function Digit({digit,motion,c}){
 const last=useRef(digit);
 const [old,setOld]=useState(digit);
 const p=useRef(new Animated.Value(1)).current;
 useEffect(()=>{
 const prior=last.current;last.current=digit;p.stopAnimation();
 if(!motion||prior===digit){setOld(digit);p.setValue(1);return;}
 setOld(prior);p.setValue(0);
 const anim=Animated.timing(p,{toValue:1,duration:flipDuration,easing:Easing.linear,useNativeDriver:true});
 anim.start(({finished})=>{if(finished)setOld(digit);});return ()=>anim.stop();
 },[digit,motion,p]);
 const top=p.interpolate({inputRange:[0,.5,1],outputRange:['0deg','-90deg','-90deg']});
 const bottom=p.interpolate({inputRange:[0,.5,1],outputRange:['90deg','90deg','0deg']});
 const topOpacity=p.interpolate({inputRange:[0,.499,.5,1],outputRange:[1,1,0,0]});
 const bottomOpacity=p.interpolate({inputRange:[0,.499,.5,1],outputRange:[0,0,1,1]});
 return <View style={[s.digit,{backgroundColor:c.face,borderColor:c.edge}]}>
 <Half digit={digit} c={c}/><Half digit={old} bottom c={c}/>
 <Half digit={old} c={c} style={{opacity:topOpacity,transform:[{perspective:300},{translateY:t.digitHeight/4},{rotateX:top},{translateY:-t.digitHeight/4}]}}/>
 <Half digit={digit} bottom c={c} style={{opacity:bottomOpacity,transform:[{perspective:300},{translateY:-t.digitHeight/4},{rotateX:bottom},{translateY:t.digitHeight/4}]}}/>
 <View style={[s.hinge,{backgroundColor:c.hinge}]}/></View>;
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
 half:{position:'absolute',left:0,right:0,height:t.digitHeight/2,overflow:'hidden'},
 top:{top:0},bottom:{top:t.digitHeight/2},full:{position:'absolute',top:0,left:0,right:0,height:t.digitHeight,justifyContent:'center',alignItems:'center'},
 number:{fontSize:t.digitSize,fontWeight:'800',fontVariant:['tabular-nums']},
 hinge:{position:'absolute',left:0,right:0,top:'50%',height:2},
 colon:{fontSize:30,fontWeight:'700'}
});
