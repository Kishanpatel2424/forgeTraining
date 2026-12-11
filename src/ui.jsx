import React,{createContext,useContext} from 'react';
import {Pressable, StyleSheet, Text, TextInput, View} from 'react-native';

import {defaultTheme,themeId,themes} from './themes.mjs';

const makeStyles=color=>StyleSheet.create({
  root:{flex:1,backgroundColor:color.bg}, content:{padding:16,gap:12,paddingBottom:24},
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
  nav:{flexDirection:'row',borderTopWidth:1,borderColor:color.line,backgroundColor:color.nav},
  tab:{flex:1,minHeight:56,justifyContent:'center',alignItems:'center',borderTopWidth:2,borderColor:'transparent'},
});

const themeStyles=Object.fromEntries(Object.entries(themes).map(([id,color])=>[id,{color,styles:makeStyles(color)}]));
export const getTheme=value=>themeStyles[themeId(value)];
export const ThemeContext=createContext(getTheme(defaultTheme));
export const useTheme=()=>useContext(ThemeContext);
export function Body({children,muted=false}) {
  const {styles}=useTheme();
  return <Text style={muted?styles.muted:styles.text}>{children}</Text>;
}
export function Title({children}) {
  const {styles}=useTheme();
  return <Text accessibilityRole="header" style={styles.title}>{children}</Text>;
}
export function Card({children}) {
  const {styles}=useTheme();
  return <View style={styles.card}>{children}</View>;
}
export function Row({children}) {
  const {styles}=useTheme();
  return <View style={styles.row}>{children}</View>;
}
export function Emphasis({children}) {
  const {styles}=useTheme();
  return <Text style={styles.emphasis}>{children}</Text>;
}
export function Hero({title,children}) {
  const {styles}=useTheme();
  return <View style={styles.hero}><Text style={styles.brand}>FORGE TRAINING</Text><Text accessibilityRole="header" style={styles.heading}>{title}</Text>{children}</View>;
}
export function Button({label,onPress,primary=false,selected,disabled=false}) {
  const {color,styles}=useTheme();
  const active=primary||selected;
  return <Pressable accessibilityRole="button" disabled={disabled}
    accessibilityState={{disabled,selected}} onPress={onPress}
    style={({pressed})=>[styles.button,active&&styles.active,{opacity:disabled?0.5:pressed?0.72:1}]}>
    <Text style={[styles.label,active&&{color:color.onAccent}]}>{label}</Text>
  </Pressable>;
}
export function Input({label,value,onChange,numeric=false,maxLength=100,multiline=false}) {
  const {color,styles}=useTheme();
  return <View style={styles.stack}><Text style={styles.label}>{label}</Text><TextInput accessibilityLabel={label}
    style={[styles.input,multiline&&{minHeight:92,textAlignVertical:'top'}]} multiline={multiline} value={String(value??'')} onChangeText={onChange} placeholderTextColor={color.muted}
    keyboardAppearance={color.keyboard} keyboardType={numeric?'decimal-pad':'default'} autoCapitalize={numeric?'none':'sentences'} maxLength={maxLength}/></View>;
}
export function Choice({label,values,value,onChange}) {
  const {styles}=useTheme();
  return <View style={styles.stack}><Text style={styles.label}>{label}</Text><Row>
    {values.map(item=>{
      const [key,text]=Array.isArray(item)?item:[item,String(item)];
      return <Button key={key} label={text} selected={value===key} onPress={()=>onChange(key)}/>;
    })}
  </Row></View>;
}
export function Bars({points,label}) {
  const {color,styles}=useTheme();
  if(!points.length)return <Body muted>No matching records yet.</Body>;
  const values=points.slice(-8);
  const max=Math.max(1,...values.map(p=>p.value));
  return <View accessibilityLabel={label} style={styles.stack}>
    {values.map(({id,caption,value})=><View key={id} style={{gap:4,marginBottom:4}}>
      <Body>{caption} · {Math.round(value*100)/100} {label}</Body>
      <View style={{height:7,backgroundColor:color.line,borderRadius:4,overflow:'hidden'}}>
        <View style={{height:7,width:(value/max*100)+'%',backgroundColor:color.accent}}/>
      </View>
    </View>)}
  </View>;
}
