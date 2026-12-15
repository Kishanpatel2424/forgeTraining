import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/training.mjs';
import {templates,searchTemplates} from '../src/workout-library.mjs';
test('templates respect equipment and avoidance',()=>{
 const items=templates({...defaults,equipment:[],avoid:'squat, hinge'});
 assert.ok(items.length);assert.ok(items.every(t=>t.moves.every(m=>!['squat','hinge'].includes(m.pattern))));
 assert.ok(items.every(t=>t.moves.every(m=>!/barbell|dumbbell|band/i.test(m.name))));
});
test('search and categories combine',()=>{
 const items=templates(defaults);
 assert.ok(searchTemplates(items,'upper','Strength').length);
 assert.equal(searchTemplates(items,'upper','Conditioning').length,0);
 assert.equal(searchTemplates(items,'not a workout').length,0);
});
test('no empty sessions and unique IDs',()=>{
 const items=templates(defaults);assert.equal(new Set(items.map(t=>t.id)).size,items.length);
 assert.ok(items.every(t=>t.moves.length||t.conditioning));
});
