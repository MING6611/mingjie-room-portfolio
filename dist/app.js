import * as THREE from 'three';
import {initStudyMusic} from './study-music.js?v=20261104-music1';
import {identifyStudyObject} from './scene-interactions.js?v=20261203-portfolio';
import {installWallPortrait} from './wall-portrait.js';
import {installDeskResume} from './desk-resume.js?v=20261203-page-turn';
import {mountResumeReader} from './resume-reader.js?v=20261104-resume2';
import {mountPortfolioReader} from './portfolio-reader.js?v=20261203-page-turn';
import {dissolveTitle} from './opening.js';
import {loadFaithfulScene,createScenePipeline} from './faithful-scene.js?v=20261103-content1';
import {data,icons} from './data.js?v=20261103-home1';
import {validProgress,collectClue,canInvestigate,terminalReady,resumeReady} from './game-state.js?v=20261104-resume1';
import {chapters,mountPuzzle} from './puzzles.js?v=20261103-home1';
const $=s=>document.querySelector(s),SAVE='jm-archive-game-v2';
const studyMusic=initStudyMusic();
let found=[];try{found=validProgress(JSON.parse(localStorage.getItem(SAVE)||'[]'))}catch{}
let started=false,active=null,ready=false,flight=null,drag=null,root,renderer,camera,scene,pipeline,cleanup=()=>{},reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,lastFocus=null,restartArmed=false,collectionToken=0;
let roomHintCursor=0;
const hintLevels=[0,0,0,0,0],homePos=new THREE.Vector3(1.5979,1.1379,-7.2374),homeLook=new THREE.Vector3(.3757,.8192,-2.3996),look=homeLook.clone(),raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const modal=$('#inspection');let toastTimer;document.querySelectorAll('.game-ui').forEach(el=>el.inert=true);
const roomLocationHints={about:'看看书桌上的手记，那里也许留着一份个人资料。',work:'工作经历收在侧边书柜的档案里，转动视角找找那些文件夹。',honors:'窗帘左边的墙上，风景画下方挂着一张奖状。去那里看看。',skills:'创作工具的记录藏在左侧书架，试着查看那些藏书。',contact:'四份资料已经收齐。书桌上的电脑，现在可以调查了。'};
let guideState={text:'桌上的手记，似乎留下了什么。',action:()=>showHint(),extra:''};
function paintGuide(){
 const e=$('#guidance-text');e.textContent=guideState.text;e.disabled=!guideState.action;e.onclick=guideState.action;
 const extra=$('#guidance-extra');extra.textContent=guideState.extra;
 if(started&&active===null&&$('#ending').hidden){const back=document.createElement('button');back.id='return-room-view';back.textContent='回到房间全景';back.title='恢复初始视角（Esc）';back.onclick=()=>{closeEnding(false);closeInspection()};extra.append(back)}
}
function guide(text,action=null,extra=''){clearTimeout(toastTimer);guideState={text,action,extra};paintGuide()}
function roomGuide(){const missing=data.slice(0,4).find(d=>!found.includes(d.id));const text=found.includes('contact')?'五份资料已收齐。前方小桌上的简历，现在可以打开了。':missing?roomLocationHints[missing.id]:roomLocationHints.contact;guide(text,showHint,'拖动环顾 · 按 H 查看其他寻找提示。')}
function toast(text){clearTimeout(toastTimer);$('#guidance-text').textContent=text;$('#guidance-text').disabled=true;$('#guidance-extra').textContent='';toastTimer=setTimeout(paintGuide,3000)}
function parkEvidence(){if($('#evidence'))$('#experience').append($('#evidence'))}
function dossierThread(){return `<div class="dossier-records" aria-label="已收集 ${found.length} 份资料">${data.map(d=>`<span class="${found.includes(d.id)?'lit':''}" title="${d.name}"><svg viewBox="0 0 30 30" aria-hidden="true">${icons[d.id]}</svg></span>`).join('')}</div>`}
function save(animate=false){try{localStorage.setItem(SAVE,JSON.stringify(found))}catch{}update(animate)}
function update(animate=false){
 if(active===null)roomGuide();const n=found.length;
 $('#progress').textContent=`0${n} / 05`;$('#collection-count').textContent=`${n} / 5`;
 $('#collection').setAttribute('aria-label',`主线资料已收集 ${n} 份，共 5 份`);
 $('#chapter-label').textContent='自由探索';$('#mission-title').textContent='在房间里发现线索';$('#mission-copy').textContent='按自己的顺序调查物件，收齐资料后开启电脑。';
 $('#chain-caption').textContent=terminalReady(found)?'资料已收齐，可以查看桌上的电脑。':'资料已归档，回房间继续探索。';
 $('#start-label').textContent=n?'继续故事':'开启故事';$('#start-english').textContent=n?'CONTINUE':'BEGIN';$('#title-restart').hidden=!n;
 data.forEach((d,i)=>{const b=$(`[data-item="${d.id}"]`),seen=found.includes(d.id),record=$(`[data-record="${d.id}"]`),accessible=seen||i===4;
 b.classList.toggle('seen',seen);b.classList.remove('current');b.classList.toggle('locked',!seen);b.classList.toggle('just-collected',animate&&d.id===found.at(-1));
 b.disabled=!accessible;b.setAttribute('aria-label',seen?`重读${d.name}`:i===4?'查看电脑':'尚未发现的资料');b.querySelector('.item-name').textContent=seen?d.name:i===4?'桌上的电脑':'尚未发现';
 const status=seen?'已归档':i===4?(terminalReady(found)?'等待输入密码':'未解锁'):'未发现';
 record.disabled=!accessible;record.classList.toggle('lit',seen);record.classList.toggle('just-found',animate&&d.id===found.at(-1));record.setAttribute('aria-label',`${d.name}，${status}`);record.title=`${d.name} · ${status}`;record.querySelector('.record-name').textContent=`${d.name} · ${status}`;
 d.marker.classList.toggle('seen',seen);d.marker.classList.toggle('intro-cue',i===0&&!seen);d.marker.querySelector('.dot span').textContent=seen?'✓':'';d.marker.querySelector('small').textContent=seen?'已归档':'调查';
 });
}
for(const [i,d] of data.entries()){const b=document.createElement('button');b.className='item';b.dataset.item=d.id;b.innerHTML=`<span class="evidence-photo"><span class="icon"><svg viewBox="0 0 30 30">${icons[d.id]}</svg></span></span><span class="item-num">0${i+1}</span><span class="item-name"></span><span class="evidence-pin" aria-hidden="true"></span>`;b.onclick=()=>{if(found.includes(d.id)){active=i;lastFocus=b;showArchive(i)}else if(i===4)investigate(i);else toast('回到房间，寻找还未发现的物件。')};$('#items').append(b);const m=document.createElement('button');m.className='marker';m.onpointerenter=()=>setHover(d.id);m.onpointerleave=()=>setHover(null);m.setAttribute('aria-label',`调查${d.object}`);m.innerHTML=`<span class="dot"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 8 8"/></svg><span></span></span><span class="label"><small>调查</small>${d.object}</span>`;m.onclick=()=>investigate(i);$('#markers').append(m);d.marker=m;d.vector=new THREE.Vector3(...d.point)}
for(const [i,d] of data.entries()){const button=document.createElement('button');button.className='collection-record';button.dataset.record=d.id;button.innerHTML=`<svg viewBox="0 0 30 30" aria-hidden="true">${icons[d.id]}</svg><span class="record-name"></span>`;button.onclick=()=>{if(found.includes(d.id)){lastFocus=button;showArchive(i)}else if(i===4)investigate(i)};$('#collection-icons').append(button)}
update();
const resumePaper={id:'resume',vector:new THREE.Vector3(1.88,.70,-5.91)};
resumePaper.marker=document.createElement('button');resumePaper.marker.className='marker side-marker';resumePaper.marker.setAttribute('aria-label','查看桌上的中英文简历');resumePaper.marker.onclick=showResume;resumePaper.marker.onpointerenter=()=>setHover('resume');resumePaper.marker.onpointerleave=()=>setHover(null);$('#markers').append(resumePaper.marker);
const portrait={id:'portrait',pos:[-1.8,2.1,-.6],look:[-1.887,2.127,1.6],vector:new THREE.Vector3(-1.887,2.127,1.6)};
portrait.marker=document.createElement('button');portrait.marker.className='marker side-marker';portrait.marker.setAttribute('aria-label','查看墙上的个人画像');portrait.marker.onclick=investigatePortrait;portrait.marker.onpointerenter=()=>setHover('portrait');portrait.marker.onpointerleave=()=>setHover(null);$('#markers').append(portrait.marker);
const portfolioMarkers=[
 {label:'通过地球仪查看作品集',vector:new THREE.Vector3(2.22,.94,-5.34)},
 {label:'通过画笔查看作品集',vector:new THREE.Vector3(2.26,.80,-5.84)}
].map(target=>{
 const marker=document.createElement('button');
 marker.className='marker side-marker';
 marker.setAttribute('aria-label',target.label);
 marker.onclick=showPortfolio;
 marker.onpointerenter=()=>setHover('portfolio');
 marker.onpointerleave=()=>setHover(null);
 $('#markers').append(marker);
 return {id:'portfolio',vector:target.vector,marker};
});
function travel(pos,target,done){flight=null;if(!ready){done?.();return}const end=new THREE.Vector3(...pos),targetLook=new THREE.Vector3(...target);if(reduced){camera.position.copy(end);look.copy(targetLook);camera.lookAt(look);done?.();return}flight={start:performance.now(),duration:1750,from:camera.position.clone(),to:end,fromLook:look.clone(),toLook:targetLook,done};}
let entering=false;
async function enterGame(reset=false){if(entering||started)return;entering=true;studyMusic.begin();if(reset){found=[];hintLevels.fill(0);save()}$('#intro').inert=true;document.body.classList.add('entering');travel([homePos.x-.06,homePos.y,homePos.z+.28],homeLook.toArray());try{await dissolveTitle(reduced)}finally{start(true);document.body.classList.remove('entering');entering=false}}
function start(skipTravel=false){started=true;document.querySelectorAll('.game-ui').forEach(el=>el.inert=false);document.body.classList.add('playing');$('#intro').inert=true;$('#intro').setAttribute('aria-hidden','true');if(!skipTravel)travel(homePos.toArray(),homeLook.toArray());$('#guidance-text').focus({preventScroll:true});roomGuide()}
function setModal(){modal.hidden=false;document.body.classList.add('inspecting');$('#hint-box').hidden=true;$('#close-inspection').focus({preventScroll:true})}
function investigate(i){
 if(document.body.classList.contains('collecting'))return;if(!started)start();
 if(!canInvestigate(data[i].id,found)){toast('这里暂时没有新的线索，先看看当前的物件。');return}
 lastFocus=document.activeElement;cleanup();cleanup=()=>{};parkEvidence();active=i;
 $('#hint-box').hidden=true;modal.hidden=true;document.body.classList.remove('inspecting','journal-view','book-view');setHover(null);
 const view=data[i];
 travel(view.pos,view.look,()=>{
  if(found.includes(data[i].id)){showArchive(i);return}
  if(i===4&&!terminalReady(found)){showLockedComputer();return}
  $('#inspection-kicker').textContent=`OBJECT 0${i+1} / INVESTIGATE`;
  guide(chapters[i].instruction,showHint);cleanup=mountPuzzle(i,()=>recoverClue(i),showHint,(text,solved)=>guide(text,solved?null:showHint,solved?'正在打开档案…':'需要提示时按 H。'));
  setModal();
 });
}
async function recoverClue(i){
 const next=collectClue(data[i].id,found);if(next.length===found.length)return;
 const token=++collectionToken;found=next;save(true);document.body.classList.add('collecting');
 guide(`线索已找到，正在打开${data[i].name}。`);
 await new Promise(resolve=>setTimeout(resolve,reduced?0:180));
 if(token!==collectionToken)return;document.body.classList.remove('collecting');
 if(i===4)showEnding();else showArchive(i);
}
function showEnding(){closeInspection(false);$('#ending').hidden=false;document.body.classList.add('ending-open');$('#ending-email').focus({preventScroll:true})}
function closeEnding(returnHome=true){
 const wasOpen=!$('#ending').hidden;$('#ending').hidden=true;document.body.classList.remove('ending-open');
 if(wasOpen&&returnHome){closeInspection();return}
 $('#guidance-text').focus({preventScroll:true});roomGuide();
}
function updateMailDraft(){const subject=$('#email-subject').value.trim(),body=$('#email-body').value;$('#ending-email').href=`mailto:jiamingjie@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;const gmail=new URL('https://mail.google.com/mail/');gmail.search=new URLSearchParams({view:'cm',fs:'1',to:'jiamingjie@gmail.com',su:subject,body}).toString();$('#gmail-compose').href=gmail.href}
$('#ending-email').onclick=()=>{$('#mail-launch-status').textContent='正在请求打开系统邮件；若没有反应，请选择右侧的 Gmail 网页入口。'};
$('#email-subject').oninput=updateMailDraft;$('#email-body').oninput=updateMailDraft;updateMailDraft();
$('#close-ending').onclick=()=>closeEnding();$('#ending-replay').onclick=restartGame;$('#ending-reread').onclick=()=>{closeEnding(false);lastFocus=$('#locate');showArchive(0)};
function showArchive(i){
 if(i===4){if(found.includes('contact'))showEnding();else investigate(4);return}
 cleanup();cleanup=()=>{};parkEvidence();document.body.classList.add('journal-view');document.body.classList.remove('book-view');active=i;flight=null;const d=data[i];
 $('#inspection-kicker').textContent='ARCHIVE / RECOVERED';
 $('#inspection-body').innerHTML=`<div class="archive-layout"><div class="archive-cover"><div class="archive-photo" style="background-image:${d.photo?`url(${d.photo})`:'none'}"><span>档案</span></div><div><p>FILE / COLLECTED</p><h3>${d.name}</h3></div>${dossierThread()}<div id="dossier-index"></div></div><article class="archive-content">${d.html.replace('id="panel-title"','id="inspection-title"')}<div class="next-clue"><span>资料已归档</span><p>${terminalReady(found)?'四份资料已经收齐。回房间看看桌上的电脑吧。':'其他故事，仍藏在这间书房里。按自己的节奏继续发现。'}</p><button id="return-exploring" class="solid">返回房间，继续探索 →</button></div></article></div>`;
 $('#dossier-index').append($('#evidence'));setModal();$('#inspection-body').scrollTop=0;$('#return-exploring').onclick=()=>closeInspection();
}
function showLockedComputer(){
 $('#inspection-body').innerHTML=`<div class="puzzle-layout"><div class="puzzle-art"><div class="computer-monitor lock-monitor"><div class="monitor-camera" aria-hidden="true"></div><div class="computer-screen lock-screen prerequisite-screen"><span class="lock-topline">个人电脑 / PRIVATE DESKTOP</span><svg class="prerequisite-lock" viewBox="0 0 26 30" aria-hidden="true"><rect x="4" y="13" width="18" height="14" rx="2"/><path d="M8 13V8a5 5 0 0 1 10 0v5M13 18v4"/></svg><h2 id="inspection-title">资料尚未收齐</h2><p>已找到 ${found.filter(id=>id!=='contact').length} / 4 份资料<br>这间书房里，还有 ${4-found.filter(id=>id!=='contact').length} 段故事等你发现。</p><p class="prerequisite-note">收齐资料后，即可解锁密码输入。</p><button id="return-exploring" class="prerequisite-return">返回房间，继续探索</button></div><div class="monitor-chin" aria-hidden="true"></div></div></div></div>`;
 guide('电脑里的最后一份档案，需要先收齐房间里的四份资料。',showHint);setModal();$('#return-exploring').onclick=()=>closeInspection();
}
function investigatePortrait(){
 if(!started||document.body.classList.contains('collecting'))return;
 lastFocus=document.activeElement;cleanup();cleanup=()=>{};parkEvidence();active='portrait';modal.hidden=true;document.body.classList.remove('inspecting','journal-view');setHover(null);
 travel(portrait.pos,portrait.look,()=>{$('#inspection-body').innerHTML=`<figure class="portrait-record"><img src="assets/personal-portrait.jpg" alt="贾明洁的个人照片"><figcaption><p class="eyebrow">A MOMENT / 房间里的小发现</p><h2 id="inspection-title">故事之外，也是我。</h2><p>一张照片，留在书房的一角。</p><button id="return-exploring" class="prerequisite-return">返回房间，继续探索</button></figcaption></figure>`;guide('这张照片，可以慢慢看。',null,'支线发现 · 不计入主线资料。');setModal();$('#return-exploring').onclick=()=>closeInspection()});
}
function showResume(){
 if(!started||document.body.classList.contains('collecting'))return;
 if(!resumeReady(found)){toast(`收齐五份资料后，才能查看完整简历。当前 ${found.length} / 5。`);return}
 lastFocus=document.activeElement;cleanup();cleanup=()=>{};parkEvidence();flight=null;active='resume';setHover(null);
 document.body.classList.remove('journal-view','book-view');document.body.classList.add('resume-view');
 cleanup=mountResumeReader($('#inspection-body'));
 setModal();$('#inspection-body').scrollTop=0;$('#inspection-body').scrollLeft=0;
}
function showPortfolio(){
 if(!started||!ready||active!==null||flight||document.body.classList.contains('collecting'))return;
 lastFocus=document.activeElement;
 parkEvidence();
 active='portfolio';
 setHover(null);
 document.body.classList.add('portfolio-view');
 cleanup=()=>document.body.classList.remove('portfolio-view');
 const body=$('#inspection-body');
 mountPortfolioReader(body);
 body.scrollTop=0;
 setModal();
}
function closeInspection(returnHome=true){cleanup();cleanup=()=>{};parkEvidence();document.body.classList.remove('journal-view','book-view','resume-view');flight=null;modal.hidden=true;document.body.classList.remove('inspecting');$('#hint-box').hidden=true;active=null;if(returnHome)travel(homePos.toArray(),homeLook.toArray());if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});else $('#guidance-text').focus({preventScroll:true});roomGuide()}
function restartGame(){collectionToken++;closeEnding(false);document.body.classList.remove('collecting');closeInspection(false);$('#settings-panel').hidden=true;document.body.classList.remove('paused');found=[];hintLevels.fill(0);roomHintCursor=0;drag=null;lastFocus=null;restartArmed=false;$('#restart').innerHTML='重新开始探索 <span>↺</span>';$('#inspection-body').replaceChildren();save();start();toast('新一轮探索开始。先看看桌上的手记。')}
$('#replay-anytime').onclick=restartGame;$('#replay-inspection').onclick=restartGame;
function locate(){showHint()}
function showHint(){
 if(active==='resume'||active==='portfolio'){return}
 if(active==='portrait'){guide('这是一处支线发现，不影响主线收集。');return}
 if(active===4&&!terminalReady(found)){guide(`还差 ${4-found.filter(id=>id!=='contact').length} 份资料。先在书房里找找其他可调查的物件。`,showHint,'返回房间后按 H，获取探索提示。');return}
 if(active===null){
  if(found.includes('contact')){guide('前方小桌上放着完整简历。也可以看看窗帘右边墙上的人物画像。',showHint,'按 J 重读档案。');return}
  const missing=data.slice(0,4).filter(d=>!found.includes(d.id));
  const target=missing.length?missing[roomHintCursor++%missing.length]:data[4];
  guide(roomLocationHints[target.id],showHint,'按 H 查看其他寻找提示。');return;
 }
 const i=active;
 if(found.includes(data[i].id)){toast('这份档案已经收好，回到房间后继续寻找。');return}
 const level=Math.min(hintLevels[i],2);hintLevels[i]=(level+1)%3;
 guide(chapters[i].hints[level],showHint,'按 H 查看其他提示。');
}
$('#journal').onclick=()=>{if(document.body.classList.contains('collecting'))return;if(!found.length){toast('还没有收集资料。先在房间里找找可调查的物件。');return}lastFocus=$('#journal');showArchive(data.findIndex(d=>d.id===found.at(-1)))};
$('#start').onclick=()=>enterGame();$('#title-restart').onclick=()=>enterGame(true);$('#title-settings').onclick=pause;$('#locate').onclick=locate;$('#home').onclick=()=>closeInspection();$('#close-inspection').onclick=()=>closeInspection();$('#hint').onclick=showHint;$('#dismiss-hint').onclick=()=>$('#hint-box').hidden=true;
$('#brand').onclick=e=>{e.preventDefault();if(entering)return;collectionToken++;document.body.classList.remove('collecting');closeEnding(false);closeInspection();started=false;document.querySelectorAll('.game-ui').forEach(el=>el.inert=true);document.body.classList.remove('playing');$('#intro').inert=false;$('#intro').removeAttribute('aria-hidden');travel(homePos.toArray(),homeLook.toArray());$('#start').focus()};
function pause(){for(const id of ['menu-current','menu-journal','menu-hint','menu-home'])$('#'+id).disabled=!started;$('#resume').textContent=started?'继续探索 →':'返回标题 →';lastFocus=document.activeElement;$('#settings-panel').hidden=false;document.body.classList.add('paused');$('#close-settings').focus();restartArmed=false;$('#restart').innerHTML='重新开始探索 <span>↺</span>'}
function resume(){$('#settings-panel').hidden=true;document.body.classList.remove('paused');if(lastFocus?.isConnected)lastFocus.focus()}
$('#menu-current').onclick=()=>{resume();showHint()};$('#menu-journal').onclick=()=>{resume();$('#journal').click()};$('#menu-hint').onclick=()=>{resume();showHint()};$('#menu-home').onclick=()=>{resume();closeEnding(false);closeInspection()};$('#menu-title').onclick=()=>{resume();$('#brand').click()};
$('#settings').onclick=pause;$('#close-settings').onclick=resume;$('#resume').onclick=resume;function updateMotion(){document.body.classList.toggle('reduced-motion',reduced);$('#motion').setAttribute('aria-pressed',String(reduced));$('#motion span').textContent=reduced?'开启':'关闭'}updateMotion();$('#motion').onclick=()=>{reduced=!reduced;updateMotion()};$('#restart').onclick=()=>{if(!restartArmed){restartArmed=true;$('#restart').innerHTML='确认清除本游戏进度？ <span>再次点击</span>';return}restartGame()};
document.addEventListener('keydown',e=>{if(entering){if(e.key==='Tab'||e.key==='Escape')e.preventDefault();return}if(e.key==='Escape'){if(!$('#settings-panel').hidden)resume();else if(!$('#ending').hidden)closeEnding();else if(!$('#hint-box').hidden)$('#hint-box').hidden=true;else closeInspection();return}if(e.key.toLowerCase()==='j'&&started&&$('#settings-panel').hidden&&$('#ending').hidden){e.preventDefault();$('#journal').click()}if(e.key.toLowerCase()==='h'&&started&&$('#settings-panel').hidden&&$('#ending').hidden){e.preventDefault();showHint()}if(e.key==='Tab'){const dialog=!$('#settings-panel').hidden?$('#settings-panel'):!$('#ending').hidden?$('#ending'):!modal.hidden?modal:null;if(dialog){const nodes=[...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled)'),...(!$('#ending').hidden||!$('#settings-panel').hidden?[]:[$('#guidance-text')])].filter(el=>el.getClientRects().length);if(!$('#hint-box').hidden)nodes.push(...$('#hint-box').querySelectorAll('button'));if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0]?.focus()}}}});
function captureEvidencePhotos(){
 const savedPosition=camera.position.clone(),savedLook=look.clone();
 try{for(const d of data){camera.position.set(...d.pos);camera.lookAt(new THREE.Vector3(...d.look));pipeline.render();d.photo=renderer.domElement.toDataURL('image/webp',.7);const item=$(`[data-item="${d.id}"]`);item.querySelector('.evidence-photo').style.backgroundImage=`url(${d.photo})`;item.classList.add('photo-ready')}}catch(error){console.warn('线索照片暂时不可用，将使用档案图标。',error)}
 camera.position.copy(savedPosition);camera.lookAt(savedLook);pipeline.render();
}
let hoveredId=null,highlighted=[];
function setHover(id){
 if(id&&((!['portrait','resume','portfolio'].includes(id)&&!canInvestigate(id,found))||active!==null||!$('#ending').hidden||!$('#settings-panel').hidden))id=null;
 if(hoveredId===id)return;for(const [m,color,intensity] of highlighted){m.emissive.copy(color);m.emissiveIntensity=intensity}highlighted=[];hoveredId=id;
 if(renderer)renderer.domElement.style.cursor=id?'pointer':'grab';if(!id)return;
 for(const group of [root])group?.traverse(o=>{if(!o.isMesh||o.userData.item!==id)return;let p=o;while(p){if(!p.visible)return;p=p.parent}if(!o.userData.hoverMaterials){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.userData.hoverMaterials=true}for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(!m.emissive)continue;highlighted.push([m,m.emissive.clone(),m.emissiveIntensity]);m.emissive.set('#aa8752');m.emissiveIntensity=.11}});
}
function pickItem(e){
 const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);
 return raycaster.intersectObjects([root].filter(Boolean),true).find(h=>{let p=h.object;while(p){if(!p.visible)return false;p=p.parent}return !h.object.userData.lightBlock});
}
function init(){scene=new THREE.Scene();scene.background=new THREE.Color('#050608');renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,$('#experience').clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;$('#scene').append(renderer.domElement);camera=new THREE.PerspectiveCamera(innerWidth<700?62:51,innerWidth/$('#experience').clientHeight,.03,100);camera.position.copy(homePos);camera.lookAt(look);
pipeline=createScenePipeline(scene,camera,renderer,innerWidth,$('#experience').clientHeight);
const dustGeometry=new THREE.BufferGeometry();const positions=new Float32Array(180*3);for(let i=0;i<180;i++){positions[i*3]=(Math.random()-.5)*5;positions[i*3+1]=Math.random()*3.8;positions[i*3+2]=-Math.random()*7}dustGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));const dust=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:0xbad9db,size:.009,transparent:true,opacity:.32,depthWrite:false}));scene.add(dust);
loadFaithfulScene(scene,renderer,p=>{if(p.total)$('#load-text').textContent=`正在载入模型 ${Math.round(p.loaded/p.total*100)}% · 随后准备材质`;}).then(async result=>{root=result.root;const resumePoint=await installDeskResume(root,renderer).catch(error=>console.warn('桌面简历暂时无法载入。',error));if(resumePoint)resumePaper.vector.copy(resumePoint);await installWallPortrait(root,renderer).catch(error=>console.warn('墙面油画暂时无法载入。',error));root.traverse(o=>{if(!o.isMesh||o.userData.lightBlock)return;let parent=o;while(parent){const item=identifyStudyObject(parent.userData.name||parent.name,data);if(item){o.userData.item=item;break}parent=parent.parent}});const computerFill=new THREE.PointLight(0xffddba,.3,1.8,2);computerFill.position.set(.7,1.45,-1.4);scene.add(computerFill);captureEvidencePhotos();renderer.shadowMap.needsUpdate=true;ready=true;$('#loading').hidden=true;}).catch(e=>{console.error(e);$('#loading').hidden=true;toast('场景暂时无法载入，可以稍后重新载入场景。')});
renderer.domElement.addEventListener('pointerdown',e=>{if(!started||active!==null||flight||!$('#settings-panel').hidden||!$('#ending').hidden)return;drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!drag){if(started&&active===null&&!flight&&$('#settings-panel').hidden&&$('#ending').hidden)setHover(pickItem(e)?.object.userData.item||null);return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)drag.moved=true;if(drag.moved){const s=new THREE.Spherical().setFromVector3(look.clone().sub(camera.position));s.theta-=dx*.003;s.phi=THREE.MathUtils.clamp(s.phi+dy*.003,.65,2.2);look.copy(camera.position).add(new THREE.Vector3().setFromSpherical(s))}});
renderer.domElement.addEventListener('pointerup',e=>{
 if(!drag)return;
 const clicked=!drag.moved;
 drag=null;
 if(!clicked||!root)return;
 const id=pickItem(e)?.object.userData.item;
 if(id==='resume')showResume();
 else if(id==='portrait')investigatePortrait();
 else if(id==='portfolio')showPortfolio();
 else if(id)investigate(data.findIndex(d=>d.id===id));
});
renderer.domElement.addEventListener('pointercancel',()=>drag=null);renderer.domElement.addEventListener('pointerleave',()=>setHover(null));
window.addEventListener('resize',()=>{const h=$('#experience').clientHeight;camera.aspect=innerWidth/h;camera.fov=innerWidth<700?62:51;camera.updateProjectionMatrix();renderer.setSize(innerWidth,h);pipeline?.resize(innerWidth,h)});
const markers=[...data,portrait,resumePaper,...portfolioMarkers];
const projected=new THREE.Vector3();let previous=0;function frame(time){requestAnimationFrame(frame);const dt=Math.min((time-previous)/1000,.05);previous=time;if(flight){const f=flight,t=Math.min((time-f.start)/f.duration,1),e=t*t*t*(t*(t*6-15)+10);camera.position.lerpVectors(f.from,f.to,e);camera.position.y+=Math.sin(Math.PI*e)*.28;look.lerpVectors(f.fromLook,f.toLook,e);if(t>=1){flight=null;f.done?.()}}if(!reduced)dust.rotation.y+=dt*.004;camera.lookAt(look);camera.updateMatrixWorld();const h=$('#experience').clientHeight;for(const d of markers){projected.copy(d.vector).project(camera);const x=(projected.x*.5+.5)*innerWidth,y=(-projected.y*.5+.5)*h;const visible=started&&ready&&active===null&&!flight&&$('#settings-panel').hidden&&$('#ending').hidden&&projected.z<1&&projected.z>0&&x>25&&x<innerWidth-65&&y>55&&y<h-(d.id==='resume'?30:80);d.marker.classList.toggle('hovered',hoveredId===d.id);d.marker.style.opacity=visible?'1':'0';d.marker.style.pointerEvents=visible?'auto':'none';d.marker.tabIndex=visible?0:-1;d.marker.setAttribute('aria-hidden',String(!visible));d.marker.style.left=x+'px';d.marker.style.top=y+'px'}pipeline.render()}requestAnimationFrame(frame);
}
try{init()}catch(e){console.error(e);$('#loading').hidden=true;toast('当前设备无法显示 3D，可以稍后重新载入场景。')}
