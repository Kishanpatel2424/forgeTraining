export const defaultTheme = 'graphite';

export const themes = {
  midnight: {
    name:'Midnight blue', statusBar:'light-content', keyboard:'dark',
    bg:'#101725', panel:'#1c2638', hero:'#192a42', field:'#121b2b', nav:'#151f30',
    line:'#526783', ink:'#f4f7ff', muted:'#a9b7ce', accent:'#83b8ff', onAccent:'#102444',
  },
  stone: {
    name:'Warm stone', statusBar:'dark-content', keyboard:'light',
    bg:'#fbf7ef', panel:'#eee5d8', hero:'#f3e8d9', field:'#fffaf2', nav:'#f1e8dc',
    line:'#897363', ink:'#2b2520', muted:'#63564b', accent:'#903f29', onAccent:'#fff8ee',
  },
  graphite: {
    name:'Graphite + orange', statusBar:'light-content', keyboard:'dark',
    bg:'#191818', panel:'#2a2725', hero:'#302721', field:'#211e1c', nav:'#211f1d',
    line:'#706057', ink:'#fff5ed', muted:'#bfb0a6', accent:'#ffab72', onAccent:'#382013',
  },
};

export const isTheme = value => typeof value==='string' && Object.hasOwn(themes,value);
export const themeId = value => isTheme(value)?value:defaultTheme;
export const themeChoices = Object.entries(themes).map(([id,theme])=>[id,theme.name]);
