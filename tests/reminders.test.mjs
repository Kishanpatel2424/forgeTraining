import test from 'node:test';
import assert from 'node:assert/strict';
import {quietAt,reconcile} from '../src/reminders.mjs';
const p={timeZone:'America/New_York',tone:'playful',types:['start','effort','missed'],start:1320,end:420};
const e={id:'a',type:'start',at:Date.parse('2026-03-08T11:00Z'),title:'Private'};
test('overnight silence follows local time through DST',()=>{
  assert.ok(quietAt(p,Date.parse('2026-03-08T06:59Z')));
  assert.ok(quietAt(p,Date.parse('2026-03-08T07:01Z')));
  assert.equal(quietAt(p,e.at),false);
  assert.ok(quietAt({...p,timeZone:'America/Los_Angeles'},e.at));
});
test('denial and disabling clear only owned reminders, rescheduling is idempotent',()=>{
  const {upsert}=reconcile(p,'granted',[e,e],[]);
  assert.equal(upsert.length,1);
  assert.ok(!upsert[0].body.includes(e.title));
  assert.deepEqual(reconcile(p,'granted',[e],upsert),{upsert:[],cancel:[]});
  for(const [prefs,status,events] of [[p,'denied',[e]],[{...p,tone:'off'},'granted',[e]],
    [p,'granted',[{...e,completed:true}]],[p,'granted',[{...e,type:'effort',scope:'session',promptOpen:true}]]])
    assert.deepEqual(reconcile(prefs,status,events,[...upsert,{id:'other'}]),{upsert:[],cancel:[upsert[0].id]});
  assert.equal(reconcile(p,'granted',[{...e,at:e.at+60000}],upsert).upsert.length,1);
});
