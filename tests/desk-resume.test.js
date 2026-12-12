import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installDeskResume,RESUME_FOLDER} from '../dist/desk-resume.js';
import {identifyStudyObject} from '../dist/scene-interactions.js';
import {ORDER,resumeReady} from '../dist/game-state.js';

test('complete resume requires all five distinct records, including the unlocked computer',()=>{
 for(let mask=0;mask<32;mask++){
  const records=ORDER.filter((_,i)=>mask&(1<<i));
  assert.equal(resumeReady(records),mask===31);
 }
 assert.equal(resumeReady(['about','work','honors','skills','skills']),false);
 assert.equal(resumeReady([...ORDER].reverse()),true);
});

test('real scene clipboard receives two resume faces without changing its geometry or other papers',async()=>{
 const base=new URL('../dist/assets/faithful/',import.meta.url);
 const gltf=JSON.parse(await readFile(new URL('office.gltf',base),'utf8'));
 const binary=await readFile(new URL('office.bin',base));
 gltf.buffers[0].uri=`data:application/octet-stream;base64,${binary.toString('base64')}`;
 // Geometry integration only: avoid loading the unrelated room textures in Node.
 gltf.materials=gltf.materials.map(m=>({name:m.name,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1]}}));
 gltf.images=[];gltf.textures=[];
 globalThis.ProgressEvent??=class ProgressEvent{constructor(type,init){this.type=type;Object.assign(this,init)}};
 const {scene}=await new GLTFLoader().parseAsync(JSON.stringify(gltf),'');
 scene.updateMatrixWorld(true);
 let folder;scene.traverse(n=>{if(n.userData.name===RESUME_FOLDER)folder=n});
 assert.ok(folder);
 const faces=[];folder.traverse(n=>{if(n.isMesh&&n.material.name==='ST_Papers_KateFiles01_B')faces.push(n)});
 assert.equal(faces.length,2);
 const before=faces.map(n=>Array.from(n.geometry.attributes.position.array));
 const load=THREE.TextureLoader.prototype.loadAsync;
 const textures=[];
 THREE.TextureLoader.prototype.loadAsync=async path=>{const t=new THREE.Texture();t.name=path;textures.push(t);return t};
 try{
  const point=await installDeskResume(scene,{capabilities:{getMaxAnisotropy:()=>8}});
  assert.ok(point.distanceTo(new THREE.Vector3(1.88,.699,-5.909))<.005);
  assert.equal(textures.length,2);
  assert.deepEqual(new Set(faces.map(n=>n.material.map.name)),new Set(['assets/resume/resume-en.png','assets/resume/resume-cn.png']));
  faces.forEach((n,i)=>{
   assert.equal(n.userData.item,'resume');
   assert.deepEqual(Array.from(n.geometry.attributes.position.array),before[i]);
   const uv=Array.from(n.geometry.attributes.uv.array);
   assert.equal(Math.min(...uv),0);assert.equal(Math.max(...uv),1);
  });
  assert.equal(identifyStudyObject(RESUME_FOLDER,[]),'resume');
  assert.equal(identifyStudyObject('ST_Papers_GrantPetition01.mo',[]),null);
 }finally{THREE.TextureLoader.prototype.loadAsync=load}
});
