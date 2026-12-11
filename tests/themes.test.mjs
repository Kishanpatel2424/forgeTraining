import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultTheme,themeChoices,themeId,themes} from '../src/themes.mjs';

function luminance(hex) {
  const channels=hex.match(/[0-9a-f]{2}/g).map(x=>parseInt(x,16)/255);
  const weights=[0.2126,0.7152,0.0722];
  return channels.reduce((sum,v,i)=>sum+weights[i]*(v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4),0);
}
function contrast(a,b) {
  const x=luminance(a), y=luminance(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}
test('legacy profiles default to graphite and every named option can be selected',()=>{
  assert.equal(themeId(undefined),defaultTheme);
  assert.equal(themeId('unknown'),defaultTheme);
  for(const [id,name] of themeChoices) {
    assert.equal(themeId(id),id);
    assert.equal(themes[id].name,name);
  }
  assert.equal(themeChoices.length,3);
});
test('primary and secondary text have at least 4.5:1 contrast on their surfaces',()=>{
  for(const theme of Object.values(themes)) {
    for(const surface of [theme.bg,theme.panel,theme.hero,theme.field,theme.nav]) {
      assert.ok(contrast(theme.ink,surface)>=4.5,theme.name+' primary text');
      assert.ok(contrast(theme.muted,surface)>=4.5,theme.name+' secondary text');
    }
    assert.ok(contrast(theme.onAccent,theme.accent)>=4.5,theme.name+' button text');
    for(const surface of [theme.bg,theme.hero,theme.panel,theme.nav]) {
      assert.ok(contrast(theme.accent,surface)>=4.5,theme.name+' accent text');
    }
  }
});
