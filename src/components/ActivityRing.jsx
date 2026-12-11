import React from 'react';
import {Text,View} from 'react-native';
import {Body,Row} from '../ui.jsx';
import {useTheme} from '../styles/theme-context.jsx';
import {ringPositions} from '../styles/daily-activity.styles.js';
import {ringSegments} from '../activity-ring.mjs';

export default function ActivityRing({values,tones,value,caption,label}) {
  const {activity}=useTheme();
  return <View accessible accessibilityLabel={label} style={activity.ring}>
    {ringSegments(values).map((group,index)=><View key={index}
      style={[activity.dot,ringPositions[index],activity[tones[group]??'track']]}/>)}
    <Text style={activity.ringValue}>{value}</Text>
    <Text style={activity.ringCaption}>{caption}</Text>
  </View>;
}

export function ActivityRingLegend({tone,children}) {
  const {activity}=useTheme();
  return <Row><View style={[activity.legendDot,activity[tone]]}/><Body>{children}</Body></Row>;
}
