import test from 'node:test';
import assert from 'node:assert/strict';
import {chainSegments,drawEvidenceChain} from '../dist/evidence-chain.js';
test('the evidence chain only connects clues already collected and clears on replay',()=>{
 const svg={dataset:{},innerHTML:''};
 drawEvidenceChain(svg,0);assert.equal(svg.innerHTML,'');
 drawEvidenceChain(svg,1,true);assert.equal(svg.innerHTML,'');
 drawEvidenceChain(svg,2,true);assert.equal((svg.innerHTML.match(/class="evidence-string/g)||[]).length,1);assert.match(svg.innerHTML,/string-arrives/);
 drawEvidenceChain(svg,5);assert.equal((svg.innerHTML.match(/class="evidence-string/g)||[]).length,4);assert.doesNotMatch(svg.innerHTML,/string-arrives/);
 drawEvidenceChain(svg,0);assert.equal(svg.innerHTML,'');
});
test('adjacent threads form one continuous chain ending at the final envelope',()=>{
 const s=chainSegments(5);assert.equal(s.length,4);
 for(let i=1;i<s.length;i++)assert.deepEqual(s[i-1].to,s[i].from);
 assert.deepEqual(chainSegments(NaN),[]);assert.deepEqual(chainSegments(-1),[]);assert.equal(chainSegments(99).length,4);
});
