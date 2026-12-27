/* Maximo Media Works: the pieces rise off the water, as the sticks do in the opening film. */
(()=>{
document.querySelectorAll('.year').forEach(e=>e.textContent=Math.max(2026,new Date().getFullYear()));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const top=document.querySelector('.top'), film=document.querySelector('.film');
const bar=()=>top.classList.toggle('solid',scrollY>(film?innerHeight*.6:20)); addEventListener('scroll',bar,{passive:true}); bar();

if(film){
  const v=film.querySelector('video'), done=()=>film.classList.add('done');
  if(calm){v.remove();done()}
  else{v.addEventListener('ended',done);const at=+v.dataset.words||1e9;v.addEventListener('timeupdate',()=>v.currentTime>=at&&done());v.addEventListener('error',done);const p=v.play();if(p)p.catch(done);setTimeout(done,9000);addEventListener('scroll',()=>scrollY>80&&done(),{passive:true})}
}

const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)), rgba=(h,a)=>`rgba(${hex(h)},${a})`;
const ease=x=>1-Math.pow(1-x,3), clamp=x=>Math.max(0,Math.min(1,x));

class Scene{
  constructor(el){
    this.el=el; this.c=el.querySelector('canvas'); this.g=this.c.getContext('2d'); this.stage=el.querySelector('.stage');
    const s=JSON.parse(this.c.dataset.scene); this.glow=s.glow; this.dust=s.dust; this.items=s.items.map(i=>({...i,img:Object.assign(new Image(),{src:i.src,onload:()=>{this.last=-1;this.draw(performance.now())}})}));
    this.off=document.createElement('canvas'); this.o=this.off.getContext('2d'); this.last=-1; this.on=false;
    /* a piece with an href is a link: a clear button sits over it and moves with it */
    for(const it of this.items)if(it.href){const a=it.a=document.createElement('a');a.className='tap';a.href=it.href;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',it.say);el.append(a);}
    let r=7; const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
    this.bits=Array.from({length:70},()=>[rnd(),rnd(),rnd(),rnd()]);
    new ResizeObserver(()=>this.size()).observe(el); this.size();
    new IntersectionObserver(e=>{this.on=e[0].isIntersecting;if(this.on)kick()}).observe(el);
  }
  size(){
    const b=this.el.getBoundingClientRect(), s=this.stage.getBoundingClientRect();
    this.d=Math.min(devicePixelRatio||1,1.5); this.w=b.width; this.h=b.height;
    this.c.width=Math.round(b.width*this.d); this.c.height=Math.round(b.height*this.d);
    this.sx=s.left-b.left; this.sy=s.top-b.top; this.sw=s.width; this.sh=s.height;
    this.hz=Math.round(this.sy+this.sh*.86);           /* the waterline */
    this.off.width=this.c.width; this.off.height=Math.round(this.hz*this.d); this.last=-1; this.draw(performance.now());
  }
  lift(){
    if(calm)return 1;
    const y=this.el.getBoundingClientRect().top+this.sy+this.sh*.55; return clamp((innerHeight*1.12-y)/(innerHeight*.62));
  }
  pieces(p){
    const o=this.o; o.setTransform(this.d,0,0,this.d,0,0); o.clearRect(0,0,this.w,this.hz);
    const n=this.items.length;
    for(const it of this.items){
      const im=it.img; if(!im.naturalWidth)continue;
      const k=ease(clamp(p*(1+.25*(n-1))-.25*it.go)); let h=this.sh*it.h, w=h*im.naturalWidth/im.naturalHeight;
      const cap=this.sw*(it.w||.6); if(w>cap){h*=cap/w;w=cap}
      const x=this.sx+this.sw*it.x-w/2, y=this.hz-(h+(it.up||0)*this.sh)*k;
      if(it.halo){const gr=o.createRadialGradient(x+w/2,y+h*.45,0,x+w/2,y+h*.45,h*.75);gr.addColorStop(0,rgba(this.glow,.34*k));gr.addColorStop(1,rgba(this.glow,0));o.fillStyle=gr;o.fillRect(x-h,y-h*.5,w+2*h,h*2)}
      if(it.a)it.a.style.cssText=`left:${x+w*.17}px;top:${y}px;width:${w*.66}px;height:${Math.max(0,this.hz-y)}px`;
      o.drawImage(im,x,y,w,h);
    }
  }
  draw(t){
    const g=this.g,d=this.d,W=this.w,H=this.h,hz=this.hz,p=this.lift(); if(!W)return; t=calm?0:t/1000;
    if(Math.abs(p-this.last)>.0008){this.pieces(p);this.last=p}
    g.setTransform(d,0,0,d,0,0);
    let gr=g.createLinearGradient(0,0,0,hz); gr.addColorStop(0,'#050b13'); gr.addColorStop(.6,'#071321'); gr.addColorStop(1,'#0e2438'); g.fillStyle=gr; g.fillRect(0,0,W,hz);
    const cx=this.sx+this.sw/2, R=Math.max(this.sw*.78,W*.42);
    g.save(); g.beginPath(); g.rect(0,0,W,hz); g.clip(); g.translate(cx,hz); g.scale(1,.62);
    gr=g.createRadialGradient(0,0,0,0,0,R); gr.addColorStop(0,rgba(this.glow,.62)); gr.addColorStop(.4,rgba(this.glow,.24)); gr.addColorStop(1,rgba(this.glow,0)); g.fillStyle=gr; g.fillRect(-R,-R,2*R,R); g.restore();
    /* snow or gold dust */
    if(this.dust)for(const [a,b,c,e] of this.bits){
      const up=this.dust==='gold', y=((b+(up?-1:1)*t*(.012+.02*c))%1+1)%1*hz, x=(a*W+Math.sin(t*.5+e*9)*18), s=up?1+1.6*c:1.4+2.6*c; const far=Math.max(this.sx-x,x-this.sx-this.sw,0); if(this.w>860?far>30:y<this.sy)continue;
      g.globalAlpha=(up?.25+.5*Math.abs(Math.sin(t*.8+e*8)):.35+.5*c)*(up?1:.8); g.fillStyle=up?'#f3c983':'#fff'; g.beginPath(); g.arc(x,y,s,0,7); g.fill();
    } g.globalAlpha=1;
    /* water */
    gr=g.createLinearGradient(0,hz,0,H); gr.addColorStop(0,'#0d2a40'); gr.addColorStop(.5,'#081827'); gr.addColorStop(1,'#050b13'); g.fillStyle=gr; g.fillRect(0,hz,W,H-hz);
    const deep=Math.min(H-hz,this.sh*.62), st=2;
    for(let y=0;y<deep;y+=st){
      const q=y/deep, sy=hz-(y+st)*1.12; if(sy<0)break;
      const dx=Math.sin(y*.22/(1+q*2.4)+t*1.7)*(1+q*11)+Math.sin(y*.07-t*.9)*(q*6);
      g.globalAlpha=.6*(1-q)*(1-q*.35); g.drawImage(this.off,0,sy*d,this.off.width,st*d,dx,hz+y,W,st+.4);
    }
    g.globalAlpha=1; g.drawImage(this.off,0,0,this.off.width,this.off.height,0,0,W,hz);
    /* light on the water */
    g.fillStyle=this.glow; for(const [a,b,c,e] of this.bits){ if(e>.75)continue; const q=b*b, x=cx+(a-.5)*this.sw*(1.1+q), w=(14+70*c)*(.4+q); g.globalAlpha=Math.max(0,Math.sin(t*(.7+c)+e*20))*.42*(1-q); g.fillRect(x-w/2,hz+3+q*(H-hz)*.85,w,1.6) }
    g.globalAlpha=.55; gr=g.createLinearGradient(cx-R,0,cx+R,0); gr.addColorStop(0,rgba(this.glow,0)); gr.addColorStop(.5,this.glow); gr.addColorStop(1,rgba(this.glow,0)); g.fillStyle=gr; g.fillRect(cx-R,hz-1,2*R,1.6); g.globalAlpha=1;
  }
}
const all=[...document.querySelectorAll('.scene')].map(e=>new Scene(e)); let run=false;
function tick(t){const a=all.filter(s=>s.on); if(!a.length||document.hidden){run=false;return} a.forEach(s=>s.draw(t)); requestAnimationFrame(tick)}
function kick(){if(run||calm)return;run=true;requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',kick);

/* Watch: a click plays the video where it is, with sound; one at a time; the cover comes back at the end. Nothing loads before the click. */
let now=null;
const shut=()=>{if(!now)return;const {v,b}=now;now=null;v.pause();v.removeAttribute('src');v.load();v.remove();b.hidden=false};
document.querySelectorAll('.vid').forEach(box=>{
  const b=box.querySelector('button');
  b.addEventListener('click',()=>{
    shut();
    const v=document.createElement('video'); v.src=box.dataset.v; v.controls=true; v.playsInline=true; v.preload='auto'; v.poster=b.querySelector('img').src;
    v.setAttribute('controlslist','nodownload'); v.setAttribute('aria-label',b.getAttribute('aria-label').slice(5));
    v.addEventListener('ended',()=>{if(now&&now.v===v){if(document.fullscreenElement)document.exitFullscreen();shut();b.focus({preventScroll:true})}});
    v.addEventListener('error',()=>{if(now&&now.v===v)shut()});
    now={v,b}; b.hidden=true; box.append(v); v.focus({preventScroll:true}); const p=v.play(); if(p)p.catch(()=>{});
    new IntersectionObserver((e,o)=>{if(!v.isConnected)return o.disconnect();if(!e[e.length-1].isIntersecting&&!document.fullscreenElement)v.pause()}).observe(box);
  });
});
/* About us: Max rides while he is on the screen and stops when he isn't. A visitor who asks for less motion sees only the picture. */
const max=document.querySelector('video.max');
if(max&&!calm)new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting){const p=max.play();if(p)p.catch(()=>{})}else max.pause()},{threshold:.25}).observe(max);
/* Shop: the framed TV shows three real pictures from each set, then the next set, while it is on the screen. The pictures hold still; only the fade between them moves.
   The name, the line and the Etsy link always match the picture. It waits while the mouse or the keyboard is on it. Less motion asked for: no fade. */
const tv=document.querySelector('.tvset');
if(tv){
  const sets=JSON.parse(tv.dataset.sets), list=sets.flatMap(s=>s.pics.map(p=>({s,p}))), box=tv.querySelector('.screen'), line=tv.querySelector('.line'), name=line.querySelector('b'), words=line.querySelector('span');
  let k=0, on=false, hold=false, busy=false, t=0;
  const load=i=>{const m=new Image(1280,720); m.src=list[i].p[0]; m.alt=list[i].p[1]+', on a framed TV'; return m.decode().then(()=>m)};
  const wait=()=>{clearTimeout(t); if(on&&!hold&&!document.hidden)t=setTimeout(step,3200)};
  const step=async()=>{
    if(busy)return; busy=true; const n=(k+1)%list.length, was=box.querySelector('img:last-of-type');
    try{
      const m=await load(n); if(!on||hold){busy=false;return}
      const {s}=list[n], fresh=s!==list[k].s; k=n; m.style.opacity=0; box.append(m); m.offsetWidth; m.style.opacity=1; tv.href=s.href;
      if(fresh){line.style.opacity=0;setTimeout(()=>{name.textContent=s.name;words.textContent=s.line;line.style.opacity=1},350)}
      setTimeout(()=>{was.remove();busy=false},800);
    }catch(e){busy=false}
    wait();
  };
  new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;wait()},{threshold:.5}).observe(box);
  for(const [a,b] of [['pointerenter',1],['pointerleave',0],['focus',1],['blur',0]])tv.addEventListener(a,e=>{hold=!!b&&(a==='focus'?tv.matches(':focus-visible'):e.pointerType==='mouse');wait()});
  document.addEventListener('visibilitychange',wait);
}
/* Books: the page colors itself as you scroll, and goes back to plain lines when you scroll up. color-map.webp says when each dot gets its color (red x 16 + green / 16, out of 4000).
   Less motion asked for: the page rests half colored. */
const tint=document.querySelector('.tint');
if(tint){
  const cv=tint.querySelector('canvas'), g=cv.getContext('2d',{willReadFrequently:true}), N=1000; let out=null,A,B,T,at=-1,run2=false;
  if(calm)tint.classList.add('calm');
  const goal=()=>{if(calm)return .62; const r=tint.getBoundingClientRect(), go=r.height-innerHeight; return clamp((-r.top/go-.03)/.87)};
  const paint=p=>{
    const q=p*4040, d=out.data;
    for(let i=0,k=0;k<T.length;i+=4,k++){
      let a=(q-T[k])/16; a=a<=0?0:a>=1?1:a;
      d[i]=A[i]+(B[i]-A[i])*a; d[i+1]=A[i+1]+(B[i+1]-A[i+1])*a; d[i+2]=A[i+2]+(B[i+2]-A[i+2])*a;
    }
    g.putImageData(out,0,0); tint.classList.toggle('done',p>.985);
  };
  const frame=()=>{
    const p=goal(); if(at<0||calm)at=p; else at+=(p-at)*.22; if(Math.abs(p-at)<.0006)at=p;
    paint(at); if(at!==p)requestAnimationFrame(frame); else run2=false;
  };
  const wake=()=>{if(out&&!run2&&(goal()!==at)){run2=true;requestAnimationFrame(frame)}};
  const get=async f=>{const m=new Image(); m.src='img/'+f; await m.decode(); g.drawImage(m,0,0,N,N); const d=g.getImageData(0,0,N,N); g.clearRect(0,0,N,N); return d};
  new IntersectionObserver(async(e,o)=>{
    if(!e.some(x=>x.isIntersecting))return; o.disconnect();
    try{const l=await get('color-lines.webp'), c=await get('color-done.webp'), m=(await get('color-map.webp')).data; A=l.data; B=c.data; T=new Uint16Array(N*N); for(let k=0;k<T.length;k++)T[k]=m[4*k]*16+(m[4*k+1]>>4); out=l; A=new Uint8ClampedArray(A); addEventListener('scroll',wake,{passive:true}); addEventListener('resize',wake); wake()}catch(x){tint.classList.add('calm')}
  },{rootMargin:'100% 0px'}).observe(tint);
}
})();
