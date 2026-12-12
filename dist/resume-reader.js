// Keep both rendered PDF pages loaded and cross-fade their ink on one white sheet.
export function mountResumeReader(host){
 host.innerHTML=`<div class="resume-reader"><div class="resume-reader-toolbar"><h2 id="inspection-title">贾明洁 · 个人简历</h2><div class="resume-zoom"><button id="resume-zoom" aria-pressed="false">放大阅读 ＋</button></div></div><div class="resume-pages"><p id="resume-language" class="resume-language" aria-live="polite">中文简历 <span>CHINESE</span></p><button id="resume-page-toggle" class="resume-sheet" aria-label="当前为中文简历，点击纸张切换英文" aria-describedby="resume-switch-hint" aria-pressed="false"><img class="resume-image resume-chinese" src="assets/resume/resume-cn.png" width="1697" height="2400" lang="zh-CN" alt="贾明洁中文 AI 方向简历" draggable="false"><img class="resume-image resume-english" src="assets/resume/resume-en.png" width="1697" height="2400" lang="en" alt="Mingjie Jia — English AI résumé" aria-hidden="true" draggable="false"></button><aside id="resume-switch-hint" class="resume-switch-hint"><span>点击纸张</span><span id="resume-switch-target">切换英文</span></aside></div></div>`;
 const reader=host.querySelector('.resume-reader'),sheet=host.querySelector('#resume-page-toggle');
 const chinese=host.querySelector('.resume-chinese'),english=host.querySelector('.resume-english');
 const language=host.querySelector('#resume-language'),target=host.querySelector('#resume-switch-target'),zoom=host.querySelector('#resume-zoom');
 let isEnglish=false;
 sheet.onclick=()=>{
  isEnglish=!isEnglish;
  sheet.classList.toggle('is-english',isEnglish);
  sheet.setAttribute('aria-pressed',String(isEnglish));
  sheet.setAttribute('aria-label',isEnglish?'当前为英文简历，点击纸张切换中文':'当前为中文简历，点击纸张切换英文');
  sheet.lang=isEnglish?'en':'zh-CN';
  chinese.setAttribute('aria-hidden',String(isEnglish));english.setAttribute('aria-hidden',String(!isEnglish));
  language.innerHTML=isEnglish?'英文简历 <span>ENGLISH</span>':'中文简历 <span>CHINESE</span>';
  target.textContent=isEnglish?'切换中文':'切换英文';
 };
 zoom.onclick=()=>{
  const enlarged=reader.classList.toggle('zoomed');
  zoom.setAttribute('aria-pressed',String(enlarged));zoom.textContent=enlarged?'适合窗口 －':'放大阅读 ＋';
  if(!enlarged)host.scrollLeft=0;
 };
 return ()=>{sheet.onclick=null;zoom.onclick=null};
}
