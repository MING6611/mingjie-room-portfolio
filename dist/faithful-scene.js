import * as THREE from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export async function loadFaithfulScene(scene,renderer,onProgress){
 const [info,gltf]=await Promise.all([fetch('assets/original-scene.json').then(r=>r.json()),new GLTFLoader().loadAsync('assets/faithful/office.gltf',onProgress)]);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 const lights=[];
 for(const source of info.lights){if(source.hidden)continue;let light;const color=new THREE.Color().setRGB(...source.color,THREE.LinearSRGBColorSpace);
 if(source.type==='SUN'){light=new THREE.DirectionalLight(color,source.energy*.35);const center=new THREE.Vector3(0,1.4,-3.2),direction=new THREE.Vector3(...source.direction);light.position.copy(center).addScaledVector(direction,-16);light.target.position.copy(center);scene.add(light.target);light.castShadow=true;light.shadow.mapSize.set(4096,4096);Object.assign(light.shadow.camera,{left:-7,right:7,top:8,bottom:-8,near:.1,far:36});light.shadow.bias=-.00015;light.shadow.normalBias=.018;}
 else if(source.type==='POINT'){light=new THREE.PointLight(color,source.energy/(4*Math.PI),14,2);light.position.fromArray(source.position);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.radius=10;light.shadow.bias=-.0002;light.shadow.normalBias=.006;light.shadow.camera.near=.05;light.shadow.camera.far=15;}
 else{light=new THREE.PointLight(color,source.energy*.07,14,2);light.position.fromArray(source.position);}
 light.name=source.name;scene.add(light);lights.push(light);
 }
 // Low-level indirect illumination approximates the source's environment bounce.
 const probe=await new HDRLoader().loadAsync('assets/room-probe.hdr');probe.mapping=THREE.EquirectangularReflectionMapping;scene.environment=probe;scene.environmentIntensity=.82;
 const root=gltf.scene;
 root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];o.castShadow=true;o.receiveShadow=true;for(const m of mats){
 if(m.map)m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 if(m.normalMap)m.normalMap.anisotropy=4;
 if(m.name==='LightBlock'){m.colorWrite=false;m.depthWrite=false;o.renderOrder=1000;o.userData.lightBlock=true;}
 if(info.materials[m.name]?.shadowTransparent||/Glass/.test(m.name))o.castShadow=false;
 if(/EMMI/.test(m.name)){m.emissive=new THREE.Color(1,.59,.37);m.emissiveMap=m.map;m.emissiveIntensity=.25;o.castShadow=false;}
 }
 let parent=o;while(parent){const source=info.objects[parent.name]||info.objects[parent.name.replace(/_mo$/,'.mo')];if(source?.hideRender){o.visible=false;break}parent=parent.parent}
 });scene.add(root);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;return {root,info,lights};
}

export function createScenePipeline(scene,camera,renderer,width,height){
 const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
 const ao=new SSAOPass(scene,camera,width,height);ao.kernelRadius=.18;ao.minDistance=.001;ao.maxDistance=.12;composer.addPass(ao);
 composer.addPass(new UnrealBloomPass(new THREE.Vector2(width,height),.15,.3,1));composer.addPass(new OutputPass());
 return {render:()=>composer.render(),resize:(w,h)=>{composer.setSize(w,h);ao.setSize(w,h)}};
}
