import test from 'node:test';
import assert from 'node:assert/strict';
import {ORDER,validProgress,collectClue,canInvestigate,terminalReady,papersCleared,timelineCorrect,connectionCorrect} from '../dist/game-state.js';
test('saved progress retains independent records and removes invalid or duplicate entries',()=>{
 assert.deepEqual(validProgress(null),[]);
 assert.deepEqual(validProgress(['honors','unknown','about','honors','contact']),['honors','about']);
 assert.deepEqual(validProgress(['about','work','honors','skills','contact']),ORDER);
 assert.deepEqual(validProgress(['skills','about','work','honors','contact']),['skills','about','work','honors','contact']);
});
function permutations(items){return items.length?items.flatMap((v,i)=>permutations(items.filter((_,j)=>i!==j)).map(rest=>[v,...rest])):[[]]}
test('all 24 exploration orders work and the computer requires all four unique records',()=>{
 for(const order of permutations(ORDER.slice(0,4))){let found=[];
  for(const id of order){assert.equal(canInvestigate(id,found),true);assert.equal(canInvestigate('contact',found),true);assert.equal(terminalReady(found),false);assert.deepEqual(collectClue('contact',found),found);found=collectClue(id,found);assert.deepEqual(collectClue(id,found),found)}
  assert.equal(terminalReady(found),true);found=collectClue('contact',found);assert.equal(found.length,5);assert.deepEqual(collectClue('contact',found),found);
 }
 assert.equal(canInvestigate('portrait',[]),false);assert.deepEqual(collectClue('portrait',['honors']),['honors']);
 assert.equal(terminalReady(['about','about','about','work']),false);
});
test('both paper covers must move before revealing evidence',()=>{assert.equal(papersCleared([{x:140,y:0},{x:0,y:0}]),false);assert.equal(papersCleared([{x:140,y:0},{x:-140,y:0}]),true)});
test('timeline and wiring reject incorrect solutions',()=>{assert.equal(timelineCorrect([0,1,3,2]),false);assert.equal(timelineCorrect([0,1,2]),false);assert.equal(timelineCorrect([0,1,2,3]),true);assert.equal(connectionCorrect(0,1),false);assert.equal(connectionCorrect(2,2),true);assert.equal(connectionCorrect(null,null),false);assert.equal(connectionCorrect(9,9),false)});
