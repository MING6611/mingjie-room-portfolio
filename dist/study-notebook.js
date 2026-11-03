import * as THREE from 'three';

// A scene object: both its cover and its flexible leaf turn around the spine.
export function createStudyNotebook(root,scene,renderer){
 const candidates=[];
 root.traverse(o=>{if(o.isMesh&&o.name.includes('Agenda01'))candidates.push(o)});
 const eye=new THREE.Vector3(1.5979,1.1379,-7.2374);
 candidates.sort((a,b)=>new THREE.Box3().setFromObject(a).getCenter(new THREE.Vector3()).distanceTo(eye)-new THREE.Box3().setFromObject(b).getCenter(new THREE.Vector3()).distanceTo(eye));
 const source=candidates[0],box=source?new THREE.Box3().setFromObject(source):null;
 const center=box?.getCenter(new THREE.Vector3())||new THREE.Vector3(-.23,.78,-.99);
 if(source)source.visible=false;
 const group=new THREE.Group();group.name='InteractiveStudyNotebook';
 group.position.set(center.x-.145,(box?.max.y??center.y)+.008,center.z);
 const width=.29,depth=.40,baseY=.027;
 function leatherTexture(){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#30241c';x.fillRect(0,0,512,512);
  let seed=718;for(let i=0;i<26000;i++){seed=(seed*16807)%2147483647;const a=seed%512;seed=(seed*16807)%2147483647;const b=seed%512;x.fillStyle=i%3?'#ffffff08':'#00000018';x.fillRect(a,b,1,1)}
  x.strokeStyle='#8c75524d';x.lineWidth=1;for(const p of [14,21])x.strokeRect(p,p,512-p*2,512-p*2);
  x.setLineDash([3,5]);x.strokeStyle='#ad987d55';x.strokeRect(9,9,494,494);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 }
 const leather=new THREE.MeshStandardMaterial({map:leatherTexture(),roughness:.83,metalness:.02,color:0xbba58c});
 const paper=new THREE.MeshStandardMaterial({color:0xcbbf9f,roughness:1});
 const inkColor='#514531';
 function pageTexture(side){
  const c=document.createElement('canvas');c.width=768;c.height=1024;const x=c.getContext('2d');x.fillStyle='#d5c8aa';x.fillRect(0,0,768,1024);
  const g=x.createLinearGradient(0,0,768,0);g.addColorStop(0,'#5a3d2628');g.addColorStop(.15,'#ffffff06');g.addColorStop(1,'#735b2f0d');x.fillStyle=g;x.fillRect(0,0,768,1024);
  x.strokeStyle='#7d6a4130';x.lineWidth=1;for(let i=160;i<950;i+=52){x.beginPath();x.moveTo(64,i);x.lineTo(710,i);x.stroke()}
  x.fillStyle=inkColor;x.font='28px "Songti SC",serif';x.fillText(side==='revealed'?'个人档案 · 01':'调查手记',68,109);
  if(side==='revealed'){
   x.save();x.translate(390,380);x.rotate(-.065);x.fillStyle='#b6aa8a';x.fillRect(-254,-188,508,376);x.fillStyle='#403c34';x.fillRect(-235,-170,470,300);
   x.strokeStyle='#8f8877';x.lineWidth=4;for(let i=0;i<6;i++){x.beginPath();x.moveTo(-200+i*70,100);x.lineTo(-200+i*70,-45-i%2*60);x.stroke()}x.beginPath();x.moveTo(-210,100);x.lineTo(220,100);x.stroke();x.font='22px Georgia';x.fillStyle='#5a4d39';x.fillText('A story worth discovering.',-190,163);x.restore();
   x.font='47px "Songti SC",serif';x.fillStyle=inkColor;x.fillText('贾明洁',75,680);
   x.font='25px "Songti SC",serif';['视觉传达设计','2021 — 2025','故事，从这里开始。'].forEach((t,i)=>x.fillText(t,75,754+i*54));
  }else{
   x.font='italic 31px Georgia';x.fillStyle='#79684c';['Ideas begin with a question.','A place, a memory, a new story.','Look a little closer.'].forEach((t,i)=>x.fillText(t,65,228+i*83));
   x.strokeStyle='#85714e66';for(let i=0;i<8;i++){x.beginPath();x.moveTo(75,540+i*36);x.bezierCurveTo(160,520+i*36,240,570+i*36,420+(i%3)*75,538+i*36);x.stroke()}
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
 }
 const leftMat=new THREE.MeshStandardMaterial({map:pageTexture('notes'),roughness:1,side:THREE.DoubleSide});
 const rightMat=new THREE.MeshStandardMaterial({map:pageTexture('revealed'),roughness:1,side:THREE.DoubleSide});
 function mesh(geo,mat,x,y,z,parent=group){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.userData.item='about';parent.add(m);return m}
 mesh(new THREE.BoxGeometry(width+.018,.014,depth+.018),leather,width/2,0,0);
 mesh(new THREE.BoxGeometry(width-.008,.023,depth-.014),paper,width/2,.018,0);
 const right=mesh(new THREE.PlaneGeometry(width-.012,depth-.018),rightMat,width/2,baseY+.005,0);right.rotation.x=-Math.PI/2;
 const coverPivot=new THREE.Group();coverPivot.position.y=.043;group.add(coverPivot);
 mesh(new THREE.BoxGeometry(width+.018,.014,depth+.018),leather,width/2,0,0,coverPivot);
 const liner=mesh(new THREE.PlaneGeometry(width-.012,depth-.018),leftMat,width/2,-.008,0,coverPivot);liner.rotation.x=Math.PI/2;
 const leafGeometry=new THREE.PlaneGeometry(width-.012,depth-.018,32,16);leafGeometry.rotateX(-Math.PI/2);leafGeometry.translate((width-.012)/2,0,0);
 const initial=leafGeometry.attributes.position.array.slice();
 const leaf=mesh(leafGeometry,leftMat,0,baseY+.009,0);
 // Binding and a narrow ribbon remain physically attached to the notebook.
 mesh(new THREE.BoxGeometry(.014,.036,depth+.008),leather,-.007,.017,0);
 mesh(new THREE.BoxGeometry(.012,.002,depth*.65),new THREE.MeshStandardMaterial({color:0x674845,roughness:1}),width*.7,.030,depth*.24);
 scene.add(group);
 let cover=0,leafTurn=0,animation=null,opened=false,revealed=false;
 function updateLeaf(v){const a=leafGeometry.attributes.position;for(let i=0;i<a.count;i++){const x=initial[i*3],z=initial[i*3+2],theta=v*Math.PI;const bend=Math.sin(x/width*Math.PI)*Math.sin(theta)*.075;a.setXYZ(i,x*Math.cos(theta),Math.sin(theta)*x+bend,z+Math.sin(theta)*Math.sin(x/width*Math.PI)*.009)}a.needsUpdate=true;leafGeometry.computeVertexNormals()}
 function animate(kind,to,reduced){if(animation){animation.resolve(false);animation=null}if(reduced){if(kind==='cover')cover=to;else leafTurn=to;coverPivot.rotation.z=cover*Math.PI;updateLeaf(leafTurn);renderer.shadowMap.needsUpdate=true;return Promise.resolve(true)}return new Promise(resolve=>animation={kind,to,from:kind==='cover'?cover:leafTurn,start:performance.now(),duration:kind==='cover'?1250:1550,resolve})}
 return {
  group,
  get position(){return group.position.clone().add(new THREE.Vector3(width/2,.045,0))},
  view(camera){const target=group.position.clone().add(new THREE.Vector3(0,.025,0));const distance=Math.max(.68,.75/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect));return {pos:target.clone().add(new THREE.Vector3(.025,distance*.82,-distance*.59)).toArray(),look:target.toArray()}},
  async open(reduced){const ok=await animate('cover',.98,reduced);if(ok)opened=true;return ok},
  async turn(reduced){if(!opened)return false;const ok=await animate('leaf',.96,reduced);if(ok)revealed=true;return ok},
  reset(){if(animation){animation.resolve(false);animation=null}cover=leafTurn=0;opened=revealed=false;coverPivot.rotation.z=0;updateLeaf(0);renderer.shadowMap.needsUpdate=true},
  tick(time){if(!animation)return;const a=animation,p=Math.min(1,(time-a.start)/a.duration),t=p*p*(3-2*p),v=a.from+(a.to-a.from)*t;if(a.kind==='cover'){cover=v;coverPivot.rotation.z=v*Math.PI}else{leafTurn=v;updateLeaf(v)}if(p===1){animation=null;renderer.shadowMap.needsUpdate=true;a.resolve(true)}},
  get state(){return revealed?'revealed':opened?'open':'closed'}
 };
}
