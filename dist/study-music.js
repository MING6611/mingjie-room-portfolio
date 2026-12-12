const KEY='jm-study-music-v1',DEFAULT_VOLUME=.20;
export function loadMusicPreferences(storage){
 try{const value=JSON.parse(storage.getItem(KEY)||'null');return {enabled:typeof value?.enabled==='boolean'?value.enabled:true,volume:typeof value?.volume==='number'&&Number.isFinite(value.volume)?Math.max(0,Math.min(1,value.volume)):DEFAULT_VOLUME}}catch{return {enabled:true,volume:DEFAULT_VOLUME}}
}
export function initStudyMusic(){
 const audio=document.querySelector('#study-music'),toggle=document.querySelector('#music-toggle'),slider=document.querySelector('#music-volume'),output=document.querySelector('#music-volume-value'),status=document.querySelector('#music-status');
 let storage;try{storage=window.localStorage}catch{}
 const prefs=loadMusicPreferences(storage);
 let context,gain,allowed=false,blocked=false,failed=false,pauseTimer,request=0;
 function persist(){try{storage?.setItem(KEY,JSON.stringify(prefs))}catch{}}
 function paint(){
  toggle.setAttribute('aria-pressed',String(prefs.enabled&&allowed&&!blocked));toggle.querySelector('span').textContent=!prefs.enabled?'关闭':!allowed?'试听':blocked?'点击播放':'开启';
  slider.value=String(Math.round(prefs.volume*100));slider.disabled=!prefs.enabled;output.value=`${Math.round(prefs.volume*100)}%`;
  status.textContent=!prefs.enabled?'音乐已关闭。':failed?'音乐暂时无法载入，点击背景音乐可重试。':blocked?'点击背景音乐，开始播放。':!allowed?'进入游戏时轻声响起，也可以点击试听。':!prefs.volume?'音量为 0。':document.hidden?'切换到其他页面时自动暂停。':audio.paused?'音乐正在准备…':'柔和钢琴 · 循环播放';
  audio.dataset.playback=audio.paused?'paused':'playing';
 }
 function ensureGraph(){
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!context&&AudioContext){context=new AudioContext();const source=context.createMediaElementSource(audio);gain=context.createGain();gain.gain.value=0;source.connect(gain);gain.connect(context.destination)}
 }
 function fade(target,seconds){
  if(gain){const now=context.currentTime;gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(target,now+seconds)}else audio.volume=target;
 }
 async function reconcile(){
  const token=++request;clearTimeout(pauseTimer);
  if(!allowed||!prefs.enabled||prefs.volume===0||document.hidden){fade(0,.35);pauseTimer=setTimeout(()=>{if(token===request){audio.pause();paint()}},380);paint();return}
  try{
   ensureGraph();if(failed){audio.load();failed=false}
   // Both calls happen in the original click event, before awaiting either promise.
   const resume=context?.resume(),play=audio.play();await Promise.all([resume,play]);
   if(token!==request)return;blocked=false;fade(prefs.volume,1.6);paint();
  }catch{if(token!==request)return;blocked=true;fade(0,.1);paint()}
 }
 function begin(){allowed=true;reconcile()}
 toggle.onclick=()=>{if(prefs.enabled&&(!allowed||blocked)){begin();return}prefs.enabled=!prefs.enabled;allowed=true;persist();reconcile()};
 slider.oninput=()=>{prefs.volume=Math.max(0,Math.min(1,Number(slider.value)/100));persist();if(allowed&&!audio.paused&&prefs.enabled&&!document.hidden){fade(prefs.volume,.18);if(!prefs.volume)reconcile();else paint()}else reconcile()};
 audio.addEventListener('playing',paint);audio.addEventListener('pause',paint);audio.addEventListener('error',()=>{failed=true;blocked=true;paint()});
 document.addEventListener('visibilitychange',reconcile);
 window.addEventListener('pagehide',()=>{request++;clearTimeout(pauseTimer);audio.pause()});
 window.addEventListener('pageshow',()=>{if(allowed)reconcile()});
 paint();return {begin};
}
