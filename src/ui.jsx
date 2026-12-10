import React from 'react';
import {Pressable, StyleSheet, Text, TextInput, View} from 'react-native';

export const color={bg:'#141615',panel:'#202320',line:'#3e453d',ink:'#f0f2e9',muted:'#b7c0b3',lime:'#d6fa73',dark:'#18200e'};
export const styles=StyleSheet.create({
  root:{flex:1,backgroundColor:color.bg}, content:{padding:16,gap:12,paddingBottom:24},
  brand:{fontWeight:'900',letterSpacing:2,color:color.lime,fontSize:17},
  card:{backgroundColor:color.panel,borderColor:color.line,borderWidth:1,borderRadius:15,padding:15,gap:10},
  hero:{backgroundColor:'#27321f',borderColor:'#465338',borderWidth:1,borderRadius:18,padding:19,gap:9},
  heading:{color:color.ink,fontSize:34,fontWeight:'900',letterSpacing:-1.2},
  title:{color:color.ink,fontSize:19,fontWeight:'800'},
  text:{color:color.ink,fontSize:16,lineHeight:23},
  muted:{color:color.muted,fontSize:15,lineHeight:22},
  label:{color:color.ink,fontSize:15,fontWeight:'700'},
  emphasis:{color:color.lime,fontSize:18,fontWeight:'850'},
  stack:{gap:6}, row:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:7},
  button:{minHeight:48,minWidth:48,paddingHorizontal:12,paddingVertical:9,borderWidth:1,borderColor:color.line,borderRadius:9,justifyContent:'center',alignItems:'center'},
  active:{backgroundColor:color.lime,borderColor:color.lime},
  input:{borderColor:color.line,borderWidth:1,borderRadius:9,minHeight:48,padding:11,color:color.ink,fontSize:17,backgroundColor:'#171a17'},
  nav:{flexDirection:'row',borderTopWidth:1,borderColor:color.line,backgroundColor:'#181b18'},
  tab:{flex:1,minHeight:56,justifyContent:'center',alignItems:'center',borderTopWidth:2,borderColor:'transparent'},
});
export const Body=({children,muted=false})=><Text style={muted?styles.muted:styles.text}>{children}</Text>;
export const Title=({children})=><Text accessibilityRole="header" style={styles.title}>{children}</Text>;
export const Card=({children})=><View style={styles.card}>{children}</View>;
export const Row=({children})=><View style={styles.row}>{children}</View>;
export function Hero({title,children}) {
  return <View style={styles.hero}><Text style={styles.brand}>FORGE TRAINING</Text><Text accessibilityRole="header" style={styles.heading}>{title}</Text>{children}</View>;
}
export function Button({label,onPress,primary=false,selected,disabled=false}) {
  const active=primary||selected;
  return <Pressable accessibilityRole="button" disabled={disabled}
    accessibilityState={{disabled,selected}} onPress={onPress}
    style={({pressed})=>[styles.button,active&&styles.active,{opacity:disabled?0.5:pressed?0.72:1}]}>
    <Text style={[styles.label,active&&{color:color.dark}]}>{label}</Text>
  </Pressable>;
}
export function Input({label,value,onChange,numeric=false,maxLength=100}) {
  return <View style={styles.stack}><Text style={styles.label}>{label}</Text><TextInput accessibilityLabel={label}
    style={styles.input} value={String(value??'')} onChangeText={onChange} placeholderTextColor={color.muted}
    keyboardType={numeric?'decimal-pad':'default'} autoCapitalize={numeric?'none':'sentences'} maxLength={maxLength}/></View>;
}
export function Choice({label,values,value,onChange}) {
  return <View style={styles.stack}><Text style={styles.label}>{label}</Text><Row>
    {values.map(item=>{
      const [key,text]=Array.isArray(item)?item:[item,String(item)];
      return <Button key={key} label={text} selected={value===key} onPress={()=>onChange(key)}/>;
    })}
  </Row></View>;
}
export function Bars({points,label}) {
  if(!points.length)return <Body muted>No matching records yet.</Body>;
  const values=points.slice(-8);
  const max=Math.max(1,...values.map(p=>p.value));
  return <View accessibilityLabel={label} style={styles.stack}>
    {values.map(({id,caption,value})=><View key={id} style={{gap:4,marginBottom:4}}>
      <Body>{caption} · {Math.round(value*100)/100} {label}</Body>
      <View style={{height:7,backgroundColor:color.line,borderRadius:4,overflow:'hidden'}}>
        <View style={{height:7,width:(value/max*100)+'%',backgroundColor:color.lime}}/>
      </View>
    </View>)}
  </View>;
}
