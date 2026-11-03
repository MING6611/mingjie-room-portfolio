import test from 'node:test';
import assert from 'node:assert/strict';
import {terminalPasswordCorrect} from '../dist/game-state.js';
test('only the specified four digit computer password unlocks the final clue',()=>{
 assert.equal(terminalPasswordCorrect('2708'),true);
 for(const value of ['',2708,'2608','02708','2708 ','27 08',null,undefined])assert.equal(terminalPasswordCorrect(value),false);
});
