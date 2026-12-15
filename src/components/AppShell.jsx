import React from 'react';
import {Pressable,ScrollView,StatusBar,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTheme} from '../styles/theme-context.jsx';

const symbols={plan:'⌂',benchmark:'◎',log:'▤',progress:'▥',more:'⋯'};
function TabBar({tabs,activeTab,onTab}) {
  const {shell}=useTheme();
  if(!tabs.length)return null;
  return <View accessibilityRole="tablist" style={shell.nav}>
    {tabs.map(([id,label])=>{
      const selected=activeTab===id;
      return <Pressable key={id} onPress={()=>onTab(id)} accessibilityRole="tab"
        accessibilityState={{selected}} style={[shell.tab,selected&&shell.activeTab]}>
        <Text accessible={false} style={[shell.tabText,selected&&shell.activeTabText,{fontSize:22}]}>{symbols[id]}</Text><Text style={[shell.tabText,selected&&shell.activeTabText]}>{label}</Text>
      </Pressable>;
    })}
  </View>;
}

export default function AppShell({screenKey,notice,tabs,activeTab,onTab,children}) {
  const {color,shell}=useTheme();
  return <SafeAreaView style={shell.root}>
    <StatusBar barStyle={color.statusBar} backgroundColor={color.bg}/>
    <ScrollView key={screenKey} style={shell.root} contentContainerStyle={shell.content} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
    {!!notice&&<View accessible accessibilityLiveRegion="polite" style={shell.notice}>
      <Text style={shell.noticeText}>{notice}</Text>
    </View>}
    <TabBar tabs={tabs} activeTab={activeTab} onTab={onTab}/>
  </SafeAreaView>;
}
