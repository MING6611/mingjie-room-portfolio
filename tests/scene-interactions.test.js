import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {data} from '../dist/data.js';
import {identifyStudyObject,PORTRAIT_FRAME} from '../dist/scene-interactions.js';
const gltf=JSON.parse(fs.readFileSync(new URL('../dist/assets/faithful/office.gltf',import.meta.url)));
test('the visible certificate and painting above it both open honors, separate from the portrait',()=>{
 for(const name of ['ST_Deco_Frame07.mo.003','ST_Deco_Frame06.mo']){
  assert.ok(gltf.nodes.some(node=>node.name===name));
  assert.equal(identifyStudyObject(name,data),'honors');
 }
 assert.equal(identifyStudyObject(PORTRAIT_FRAME,data),'portrait');
 assert.equal(identifyStudyObject('ST_Deco_Frame05.mo.001',data),null);
});
test('the honors hotspot and camera target belong to the visible certificate',()=>{
 const certificate=gltf.nodes.find(node=>node.name==='ST_Deco_Frame07.mo.003');const honors=data.find(d=>d.id==='honors');
 for(let axis=0;axis<3;axis++)assert.ok(Math.abs(certificate.translation[axis]-honors.point[axis])<.01);
 assert.ok(fs.existsSync(new URL('../dist/assets/personal-portrait-victorian-v1.png',import.meta.url)));
});
