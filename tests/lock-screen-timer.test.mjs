import test from 'node:test';
import assert from 'node:assert/strict';
import {selectLockScreenTimer} from '../src/lock-screen-timer.mjs';

const timer=(kind,startedAt,seconds,status='active')=>({data:{status,timer:{kind,startedAt,seconds}}});
const now=1000000;
test('lock screen uses one deadline from the latest active unexpired timer',()=>{
  assert.deepEqual(selectLockScreenTimer([
    timer('rest',now-2000,90),timer('wod',now-1000,600),timer('rest',now,60,'complete'),
  ],now),{kind:'wod',deadline:now+599000});
});
test('finish, clear and expiry give no lock-screen countdown',()=>{
  assert.equal(selectLockScreenTimer([
    timer('wod',now-600000,600),timer('wod',now-500,600,'complete'),
    {data:{status:'active',timer:null}},timer('unknown',now,60),
  ],now),null);
});
