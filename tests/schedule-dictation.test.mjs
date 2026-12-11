import test from 'node:test';
import assert from 'node:assert/strict';
import {startScheduleDictation} from '../src/schedule-dictation.mjs';
import {parseSchedule} from '../src/schedule-input.mjs';

const nextTick=()=>new Promise(resolve=>setImmediate(resolve));
function mock(overrides={}) {
  const events=new Map();
  return {
    events,starts:[],aborts:0,supportsOnDeviceRecognition:()=>true,isRecognitionAvailable:()=>true,
    requestPermissionsAsync:async()=>({granted:true}), getStateAsync:async()=>'inactive',
    addListener(name,callback){events.set(name,callback);return {remove:()=>events.delete(name)};},
    start(options){this.starts.push(options);}, abort(){this.aborts++;},...overrides,
  };
}

test('on-device dictation passes only a final transcript to the editable schedule draft',async()=>{
  const native=mock(), results=[];
  startScheduleDictation(native,result=>results.push(result));
  await nextTick();
  assert.deepEqual(native.starts,[{lang:'en-US',interimResults:false,continuous:false,requiresOnDeviceRecognition:true}]);
  native.events.get('result')({isFinal:false,results:[{transcript:'Practice Wednesday'}]});
  assert.deepEqual(results,[]);
  native.events.get('result')({isFinal:true,results:[{transcript:'No practice Tuesday. Practice Thursday.'}]});
  assert.deepEqual(results,[]);
  native.events.get('end')();
  assert.deepEqual(parseSchedule(results[0].text).entries.map(entry=>entry.weekday),[3]);
  assert.equal(native.events.size,0);
});

test('unsupported speech, denied permission and cancellation never start fallback recognition',async()=>{
  for(const native of [mock({supportsOnDeviceRecognition:()=>false}),mock({requestPermissionsAsync:async()=>({granted:false})})]){
    const results=[];
    startScheduleDictation(native,result=>results.push(result));
    await nextTick();
    assert.match(results[0].error,/type your schedule/);
    assert.equal(native.starts.length,0);
  }
  const native=mock(), results=[];
  const cancel=startScheduleDictation(native,result=>results.push(result));
  await nextTick();
  const late=native.events.get('end');
  cancel();
  late();
  assert.equal(native.aborts,1);
  assert.deepEqual(results,[]);
  assert.equal(native.events.size,0);
});

test('leaving during permission approval does not open the microphone',async()=>{
  const native=mock(), results=[];
  const cancel=startScheduleDictation(native,result=>results.push(result));
  cancel();
  await nextTick();
  assert.equal(native.starts.length,0);
  assert.deepEqual(results,[]);
});
