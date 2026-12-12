import * as THREE from 'three';

export const RESUME_FOLDER='ST_Papers_KateFiles01.mo';

// Use the original two paper faces and clipboard. Only replace their print.
export function prepareResumePaper(mesh,texture){
 const geometry=mesh.geometry.clone();
 geometry.computeBoundingBox();
 const {min,max}=geometry.boundingBox,positions=geometry.attributes.position;
 const paperWidth=max.x-min.x,paperHeight=max.z-min.z;
 const uv=new Float32Array(positions.count*2);
 for(let i=0;i<positions.count;i++){
  // The photo corner (u=1, v=1) sits at the globe side. The chair is at v=0.
  uv[i*2]=(max.x-positions.getX(i))/paperWidth;
  uv[i*2+1]=(positions.getZ(i)-min.z)/paperHeight;
 }
 const source=texture.image;
 if(source?.width&&source?.height){
  const canvas=document.createElement('canvas');
  canvas.width=768;
  canvas.height=Math.round(canvas.width*paperHeight/paperWidth);
  const context=canvas.getContext('2d');
  if(context){
   const scale=Math.min(canvas.width/source.width,canvas.height/source.height);
   const w=source.width*scale,h=source.height*scale;
   context.fillStyle='#fff';
   context.fillRect(0,0,canvas.width,canvas.height);
   context.drawImage(source,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
   texture.image=canvas;
   texture.needsUpdate=true;
  }
 }
 geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 mesh.geometry=geometry;
 mesh.material=new THREE.MeshStandardMaterial({map:texture,roughness:.94,metalness:0});
 mesh.userData.item='resume';
}

export async function installDeskResume(root,renderer){
 let folder;
 root.traverse(node=>{if((node.userData.name||node.name)===RESUME_FOLDER)folder=node});
 if(!folder)return null;
 const loader=new THREE.TextureLoader();
 const [english,chinese]=await Promise.all([
  loader.loadAsync('assets/resume/resume-en.png'),
  loader.loadAsync('assets/resume/resume-cn.png')
 ]);
 for(const texture of [english,chinese]){
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 }
 let faces=0;
 folder.traverse(mesh=>{
  if(!mesh.isMesh)return;
  mesh.userData.item='resume';
  if(mesh.material?.name==='ST_Papers_KateFiles01_B'){
   const isLooseSheet=(mesh.parent?.userData.name||mesh.parent?.name)==='ST_Papers_KateFiles01B.mo'||(mesh.userData.name||mesh.name)==='ST_Papers_KateFiles01B.mo';
   prepareResumePaper(mesh,isLooseSheet?chinese:english);
   faces++;
  }
 });
 if(faces!==2)console.warn('桌面简历纸面数量与原模型不一致。',faces);
 return folder.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.012,0));
}
