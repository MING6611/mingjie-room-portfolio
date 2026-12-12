const PAGE_COUNT=47;

export function mountPortfolioReader(container){
 container.innerHTML=`
  <section class="portfolio-reader" aria-labelledby="inspection-title">
   <h2 id="inspection-title">贾明洁 · 作品集</h2>
   <figure class="portfolio-page">
    <img alt="" decoding="async">
    <button class="portfolio-turn portfolio-turn-prev" type="button" aria-label="上一页"></button>
    <button class="portfolio-turn portfolio-turn-next" type="button" aria-label="下一页"></button>
    <figcaption class="portfolio-error" role="status" hidden>这页暂时无法加载，请试着重新打开作品集。</figcaption>
   </figure>
   <output class="sr-only" aria-live="polite"></output>
  </section>`;
 const image=container.querySelector('.portfolio-page img');
 const error=container.querySelector('.portfolio-error');
 const count=container.querySelector('.portfolio-reader output');
 const [previous,next]=container.querySelectorAll('.portfolio-turn');
 let page=1;

 function showPage(){
  error.hidden=true;
  image.alt=`贾明洁作品集，第 ${page} 页`;
  image.src=`assets/portfolio/folio-${String(page).padStart(2,'0')}.jpg`;
  count.textContent=`第 ${page} 页，共 ${PAGE_COUNT} 页`;
  previous.setAttribute('aria-disabled',String(page===1));
  next.setAttribute('aria-disabled',String(page===PAGE_COUNT));
 }
 function turn(step){
  const target=page+step;
  if(target<1||target>PAGE_COUNT)return;
  page=target;
  showPage();
 }
 image.onerror=()=>{error.hidden=false};
 previous.onclick=()=>turn(-1);
 next.onclick=()=>turn(1);
 showPage();
}
