import test from 'node:test';
import assert from 'node:assert/strict';
import {loadMusicPreferences} from '../dist/study-music.js';
test('music defaults quietly and keeps mute and volume preferences separate from game progress',()=>{
 assert.deepEqual(loadMusicPreferences({getItem:()=>null}),{enabled:true,volume:.2});
 assert.deepEqual(loadMusicPreferences({getItem:()=>'{broken'}),{enabled:true,volume:.2});
 assert.deepEqual(loadMusicPreferences({getItem:()=>'{"enabled":false,"volume":0.12}'}),{enabled:false,volume:.12});
 assert.deepEqual(loadMusicPreferences({getItem:()=>'{"enabled":true,"volume":99}'}),{enabled:true,volume:1});
 assert.deepEqual(loadMusicPreferences({getItem:()=>'{"volume":-10}'}),{enabled:true,volume:0});
 assert.deepEqual(loadMusicPreferences(undefined),{enabled:true,volume:.2});
});
