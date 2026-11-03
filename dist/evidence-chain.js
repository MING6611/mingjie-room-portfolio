export function chainSegments(count){
  const n=Math.max(0,Math.min(5,Number.isFinite(count)?Math.floor(count):0));
  const points=[[50,8],[150,104],[250,8],[350,104],[450,8]];
  return points.slice(1,n).map((p,i)=>({index:i+1,from:points[i],to:p}));
}
export function drawEvidenceChain(svg,count,animate=false){
  const previous=Number(svg.dataset.count||0);
  svg.dataset.count=String(count);
  svg.innerHTML=chainSegments(count).map(({index,from:a,to:b})=>`<g><path class="thread-shadow" d="M${a.join(' ')} L${b.join(' ')}"/><path pathLength="1" class="evidence-string${animate&&index>=previous?' string-arrives':''}" d="M${a.join(' ')} L${b.join(' ')}"/></g>`).join('');
}
