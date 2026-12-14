import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/training.mjs';
import {buildPrompt} from '../src/ai-prompt.mjs';
import {parseDraft,problems} from '../src/ai-import.mjs';
const date='2026-12-14',context={profile:defaults};
const json=buildPrompt(context,{profile:true},date).split('\n')[1];
const [session]=parseDraft(json);
const check=(s,ctx=context)=>problems([s],ctx,date);
test('the actual example round trips with optional code fences',()=>{
  assert.deepEqual(parseDraft('```json\n'+json+'\n```'),[session]);
  assert.deepEqual(check(session),[]);
});
test('malformed input and unknown fields are rejected',()=>{
  for(const text of ['bad','x'.repeat(24001),'{}',json.replace('"sets":2','"sets":-2'),
    json.replace(date,'2026-02-30'),json.replace('"reps":8','"reps":8,"kg":50')])
    assert.throws(()=>parseDraft(text));
});
test('local constraints apply even if omitted from prompt',()=>{
  for(const profile of [{...defaults,equipment:[]},{...defaults,avoid:'squat'}])
    assert.ok(check(session,{profile}).length);
  const lift={...session.strength[0],name:'Back squat'};
  assert.ok(check({...session,strength:[lift]},{profile:{...defaults,equipment:['Barbell']}}).length);
  assert.ok(check({...session,minutes:5}).length);
  assert.ok(check({...session,strength:Array(6).fill(session.strength[0])}).some(x=>x.includes('set count')));
  assert.ok(problems([session,session],context,date).length);
  assert.ok(check(session,{...context,workouts:[{day:date}]}).length);
});
test('approved windows respect practice, rest and overrides',()=>{
  const window={weekday:0,type:'training',minutes:30,startMinute:600};
  const ctx={...context,schedule:{id:'local',data:{entries:[window]}}};
  assert.deepEqual(check(session,ctx),[]);
  for(const entries of [[],[window,{...window,type:'practice'}],[window,{...window,type:'rest'}]])
    assert.ok(check(session,{...ctx,overrides:[{day:date,data:{templateId:'local',entries}}]}).length);
});
