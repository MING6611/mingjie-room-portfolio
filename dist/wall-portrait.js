import * as THREE from 'three';
import {PORTRAIT_FRAME} from './scene-interactions.js';
export async function installWallPortrait(root,renderer){
 let frame;
 root.traverse(node=>{if((node.userData.name||node.name)===PORTRAIT_FRAME)frame=node});
 if(!frame||frame.getObjectByName('PersonalPortraitCanvas'))return;
 const texture=await new THREE.TextureLoader().loadAsync('assets/personal-portrait-victorian-v1.png');
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 // The source frame's recessed canvas spans ±.4483 by ±.6536 in local space.
 // Cover just that face, keeping the original frame geometry and its material.
 const width=.8966,height=1.3072,imageRatio=texture.image.width/texture.image.height,canvasRatio=width/height;
 if(imageRatio>canvasRatio){texture.repeat.x=canvasRatio/imageRatio;texture.offset.x=(1-texture.repeat.x)/2}
 else{texture.repeat.y=imageRatio/canvasRatio;texture.offset.y=(1-texture.repeat.y)/2}
 const material=new THREE.MeshStandardMaterial({map:texture,roughness:.92,metalness:0});
 const painting=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
 painting.name='PersonalPortraitCanvas';painting.position.z=.0015;painting.userData.item='portrait';painting.receiveShadow=true;
 frame.add(painting);
}
