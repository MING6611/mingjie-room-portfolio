import test from 'node:test';
import assert from 'node:assert/strict';
import {terminalPasswordCorrect} from '../dist/game-state.js';
test('only the specified four digit computer password unlocks the final clue',()=>{
 assert.equal(terminalPasswordCorrect('2608'),true);
 for(const value of ['',2608,'2708','02608','2608 ','26 08',null,undefined])assert.equal(terminalPasswordCorrect(value),false);
});
