// A brief gold-ink dissolve. Local fonts and bounded particles keep entry self-contained.
export function dissolveTitle(reduced){
  if(reduced)return Promise.resolve();
  const canvas=document.querySelector('#title-dust'),ctx=canvas.getContext('2d');
  if(!ctx)return Promise.resolve();
  const w=innerWidth,h=document.querySelector('#experience').clientHeight,dpr=Math.min(devicePixelRatio,1.5);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.scale(dpr,dpr);
  const mask=document.createElement('canvas');mask.width=w;mask.height=h;
  const ink=mask.getContext('2d',{willReadFrequently:true});if(!ink)return Promise.resolve();
  ink.fillStyle='#fff';ink.textBaseline='middle';
  document.querySelectorAll('.dissolve-ink').forEach(el=>{
    const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
    ink.font=`${style.fontVariant} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ink.fillText(el.textContent,rect.left,rect.top+rect.height*.55);
  });
  const pixels=ink.getImageData(0,0,w,h).data,points=[];
  for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5){
    if(pixels[(y*w+x)*4+3]>100&&Math.random()>.35)points.push({x,y,vx:20+Math.random()*65,vy:12+Math.random()*55,size:.4+Math.random()*.9,delay:Math.random()*.3,phase:Math.random()*6.28});
  }
  const particles=points.filter((_,i)=>i%Math.max(1,Math.ceil(points.length/1500))===0);
  return new Promise(resolve=>{
    const begin=performance.now();let frame,finished=false;
    const finish=()=>{if(finished)return;finished=true;cancelAnimationFrame(frame);clearTimeout(fallback);ctx.clearRect(0,0,w,h);canvas.width=0;canvas.height=0;resolve()};
    const fallback=setTimeout(finish,2500);
    function draw(now){
      const t=(now-begin)/1000;ctx.clearRect(0,0,w,h);
      if(t>=2.05){finish();return}
      for(const p of particles){const age=Math.max(0,t-p.delay),life=Math.min(age/1.8,1);if(!age||life>=1)continue;
        ctx.globalAlpha=Math.sin(Math.PI*life)*.65;ctx.fillStyle='#dbc18a';
        ctx.beginPath();ctx.arc(p.x+p.vx*age*age,p.y-p.vy*age+Math.sin(age*2+p.phase)*age*6,p.size*(1-life*.6),0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  });
}
