import React from 'react';
import {Pressable,Text,TextInput,View} from 'react-native';
import {useTheme} from './styles/theme-context.jsx';
import {chartWidth} from './styles/components.styles.js';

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
  const {styles}=useTheme();
  const active=primary||selected;
  return <Pressable accessibilityRole="button" disabled={disabled}
    accessibilityState={{disabled,selected}} onPress={onPress}
    style={({pressed})=>[styles.button,active&&styles.active,disabled?styles.disabledButton:pressed&&styles.pressedButton]}>
    <Text style={[styles.label,active&&styles.activeLabel]}>{label}</Text>
  </Pressable>;
}
function Field({label,children}) {
  const {styles}=useTheme();
  return <View style={styles.stack}><Text style={styles.label}>{label}</Text>{children}</View>;
}
export function Input({label,value,onChange,numeric=false,maxLength=100,multiline=false}) {
  const {color,styles}=useTheme();
  return <Field label={label}><TextInput accessibilityLabel={label}
    style={[styles.input,multiline&&styles.multilineInput]} multiline={multiline} value={String(value??'')} onChangeText={onChange} placeholderTextColor={color.muted}
    keyboardAppearance={color.keyboard} keyboardType={numeric?'decimal-pad':'default'} autoCapitalize={numeric?'none':'sentences'} maxLength={maxLength}/></Field>;
}
export function Choice({label,values,value,onChange}) {
  return <Field label={label}><Row>
    {values.map(item=>{
      const [key,text]=Array.isArray(item)?item:[item,String(item)];
      return <Button key={key} label={text} selected={value===key} onPress={()=>onChange(key)}/>;
    })}
  </Row></Field>;
}
export function Bars({points,label}) {
  const {styles}=useTheme();
  if(!points.length)return <Body muted>No matching records yet.</Body>;
  const values=points.slice(-8);
  const max=Math.max(1,...values.map(p=>p.value));
  return <View accessibilityLabel={label} style={styles.stack}>
    {values.map(({id,caption,value})=><View key={id} style={styles.barItem}>
      <Body>{caption} · {Math.round(value*100)/100} {label}</Body>
      <View style={styles.barTrack}>
        <View style={[styles.barFill,chartWidth(value,max)]}/>
      </View>
    </View>)}
  </View>;
}
