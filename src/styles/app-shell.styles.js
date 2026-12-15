import {StyleSheet} from 'react-native';

export const makeShellStyles = color => StyleSheet.create({
  root:{flex:1,backgroundColor:color.bg},
  content:{padding:16,gap:12,paddingBottom:24},
  notice:{paddingHorizontal:16,paddingVertical:6},
  noticeText:{color:color.accent},
  nav:{flexDirection:'row',borderWidth:1,borderRadius:24,marginHorizontal:10,marginBottom:6,padding:4,borderColor:color.line,backgroundColor:color.nav},
  tab:{flex:1,minHeight:56,justifyContent:'center',alignItems:'center',borderRadius:18,borderWidth:1,borderColor:'transparent'},
  activeTab:{borderColor:color.accent,backgroundColor:color.field},
  tabText:{color:color.muted,fontWeight:'750',textAlign:'center'},
  activeTabText:{color:color.accent},
});
