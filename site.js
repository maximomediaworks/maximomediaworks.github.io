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
/* Books: the crew. Pick one and it does something. The approved picture itself is bent a little by code while it moves, then it is the plain picture again.
   Measures below are parts of the character's own height: x from its middle, y up from its feet. Less motion asked for: only the words change. */
const crew=document.querySelector('.crew');
if(crew){
  const pals=[...crew.querySelectorAll('.pal')], told=crew.querySelector('.told'), room=crew.querySelector('.room'), by={}; pals.forEach(p=>by[p.dataset.k]=p);
  const S=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, sin=Math.sin, PI=Math.PI, hump=(t,a,b)=>t<=a||t>=b?0:sin(PI*(t-a)/(b-a)), fade=(t,a,b,r)=>S(a,a+r,t)*S(b,b-r,t);
  const turn=(P,cx,cy,a)=>{const c=Math.cos(a),s=sin(a),x=P[0]-cx,y=P[1]-cy;P[0]=cx+c*x+s*y;P[1]=cy-s*x+c*y};
  /* bend(P,t): where in the picture each spot comes from. move(t): [right, up, wide, tall, tilt] of the whole character. */
  const acts={
    rooster:{d:2.1,bend(P,t){const g=fade(t,.45,1.55,.14),b=fade(t,.05,.45,.15); P[1]/=1+.13*g*S(.3,.75,P[1])-.07*b; P[0]+=(.16*g-.05*b)*P[1]*P[1]; if(P[1]>.84)P[0]+=.018*g*sin(t*46)*S(.84,.95,P[1])},move:t=>[0,.05*hump(t,.42,.7),1,1,0],also(){pals.forEach((p,i)=>p!==by.rooster&&!p.busy&&play(p,hopp,540+((i*37)%90)))}},
    sheep:{d:2.3,bend(P,t){const g=S(.1,.45,t)*S(2.1,1.5,t)+(t>.45&&t<1.5?.10*sin((t-.45)*22)*Math.exp(-(t-.45)*3.4):0),k=S(.13,.24,P[1])*S(.68,.56,P[1])+.8*S(.8,.88,P[1]); P[0]/=1+.21*g*k; if(P[1]>.86)P[1]=.86+(P[1]-.86)/(1+.3*g)},move:()=>[0,0,1,1,0]},
    hedgehog:{d:3.9,bend(P,t){if(t>1.5&&t<2.9)P[0]+=.02*sin(t*9)*S(.2,1,P[1])},move:t=>{const y=t<.3?-.8*S(.06,.3,t):t<1.35?-.8:t<1.75?-.8+.42*S(1.35,1.75,t):t<2.5?-.38:t<2.7?-.38-.42*S(2.5,2.7,t):t<3.2?-.8:-.8*S(3.75,3.2,t);return[0,y,1,1,t>1.75&&t<2.5?.09*hump(t,1.75,2.5):0]},still:1},
    bear:{d:2.2,bend(P,t){const g=fade(t,.15,1.9,.25),r=Math.hypot(P[0]/.27,(P[1]-.34)/.2); if(r<1){const k=(1-r*r)*g; P[0]-=P[0]*.24*k*(.6+.5*sin(t*30)); P[1]+=.024*k*sin(t*34+1)} if(P[1]>.5)P[0]+=.007*g*sin(t*30)},move:t=>[.006*fade(t,.15,1.9,.2)*sin(t*37),0,1,1,0]},
    mouse:{d:2.7,bend(P,t){},move:(t,p)=>{const q=p.getBoundingClientRect(),r=p.parentNode.getBoundingClientRect(),h=q.height,R=(r.right-q.left)/h+1,L=(q.right-r.left)/h+1,go=x=>Math.abs(sin(x*13));
      if(t<.2)return[0,-.0,1+.12*S(0,.2,t),1-.16*S(0,.2,t),0]; if(t<.85){const k=(t-.2)/.65;return[R*k*k,.13*go(t),1,1,.24]} if(t<1.45)return[-99,0,1,1,0]; if(t<2.25){const k=1-(t-1.45)/.8;return[-L*k,.13*go(t),1,1,.2*S(0,.2,k)]} return[0,0,1+.1*hump(t,2.25,2.5),1-.12*hump(t,2.25,2.5),0]},z:3,
      mid(p){const b=p.querySelector('.bite');b.style.opacity=1;clearTimeout(p.off);p.off=setTimeout(()=>b.style.opacity=0,5000)}},
    kitten:{d:1.5,bend(P,t){const m=S(.86,.9,P[1]); P[0]+=.02*m*hump(t,.4,.62)-.014*m*hump(t,.62,.85); const k=clamp((P[0]-.1)/.17); if(k)P[1]-=k*Math.sqrt(k)*S(.42,.3,P[1])*(.2*hump(t,.33,.72)-.07*hump(t,.72,1.05))},move:()=>[0,0,1,1,0]},
    puppy:{d:2.6,bend(P,t){const g=fade(t,.05,2.45,.22),w=sin(t*27),k=S(.004,.034,-(P[0]+.17)-.45*(P[1]-.16))*S(.42,.37,P[1])*S(.08,.13,P[1]); if(k)turn(P,-.17,.2,(-.12+.3*w)*g*k); P[0]+=.035*g*sin(t*27-.9)*sin(PI*clamp(P[1]*1.1))*S(0,.12,P[1]); const e=S(.13,.21,Math.abs(P[0]))*S(.5,.6,P[1])*S(.86,.76,P[1]); P[0]-=.02*e*g*sin(t*27-1.6)},move:t=>[0,.13*hump(t,.55,.9)+.17*hump(t,1.0,1.4)+.1*hump(t,1.5,1.8),1,1,0]},
    bell:{d:2.4,bend(P,t){const g=fade(t,.12,2.2,.12)*Math.exp(-Math.max(0,t-1)*1.1),r=Math.hypot(P[0]+.003,P[1]-.395),k=S(.095,.052,r); if(k)turn(P,-.003,.465,.55*g*sin(t*21)*k); if(P[1]>.84){const s=P[0]<0?-1:1,e=S(.84,.93,P[1])*S(.08,.15,Math.abs(P[0])); turn(P,s*.165,.88,-s*.17*g*e*Math.abs(sin(t*10.5)))}},move:t=>[0,.05*hump(t,.12,.36)+.05*hump(t,.42,.66)+.04*hump(t,.72,.94),1,1,.035*fade(t,.1,1.4,.2)*sin(t*10.5)]},
    bunny:{d:2.5,bend(P,t){const g=fade(t,.05,2.35,.1); if(P[1]>.74){const s=P[0]<0?-1:1; turn(P,s*.11,.76,s*.075*g*sin(t*17)*S(.74,.84,P[1]))}},move:t=>{const a=[[.12,.6,.42],[.68,1.16,.5],[1.24,1.72,.55],[1.8,2.2,.24]];let y=0,q=0;for(const[u,v,h]of a){y+=h*hump(t,u,v);q+=hump(t,v-.03,v+.09)}q+=hump(t,.0,.13);return[0,y,1+.09*q-.05*(y>.1),1-.11*q+.05*(y>.1),0]}}
  };
  const hopp={d:.5,move:t=>{const y=hump(t,.04,.34),q=hump(t,.34,.5);return[0,.13*y,1-.03*y+.05*q,1+.05*y-.07*q,0]}};
  const ready=p=>{const H=Math.round(p.offsetHeight*Math.min(devicePixelRatio||1,2)*1.15);if(p.ok&&p.at===H)return p.ok;p.at=H;return p.ok=(async()=>{
    const m=p.querySelector('img'); m.loading='eager'; await m.decode(); const h=Math.min(m.naturalHeight,H),w=Math.round(h*m.naturalWidth/m.naturalHeight),c=document.createElement('canvas'); c.width=w;c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.drawImage(m,0,0,w,h);
    const T=acts[p.dataset.k].tail; let tail=0;
    if(T){tail=document.createElement('canvas');tail.width=w;tail.height=h;const q=tail.getContext('2d'),path=(z,e)=>{z.beginPath();e.forEach((o,i)=>i?z.lineTo(...o):z.moveTo(...o));z.closePath()};
      q.save();path(q,T.edge);q.clip();q.drawImage(m,0,0);q.restore(); q.fillStyle='#cb8a49';path(q,T.hid);q.fill(); q.strokeStyle='#38181e';q.lineWidth=6;q.lineCap='round';for(const[u,v]of[[0,1],[3,2]]){q.beginPath();q.moveTo(...T.hid[u]);q.lineTo(...T.hid[v]);q.stroke()}
      g.globalCompositeOperation='destination-out';path(g,T.edge);g.fill()}
    return{w,h,tail,T,d:g.getImageData(0,0,w,h).data}})()};
  /* draws the picture bent by the act: the bend is worked out every 8 dots and filled in between */
  const draw=(cv,g,out,src,act,t)=>{
    const W=cv.width,H=cv.height,Q=8,nx=Math.ceil(W/Q)+1,ny=Math.ceil(H/Q)+1,X=new Float32Array(nx*ny),Y=new Float32Array(nx*ny),P=[0,0],un=H/1.25,sc=src.h,half=src.w/2;
    for(let j=0,k=0;j<ny;j++)for(let i=0;i<nx;i++,k++){P[0]=(i*Q-W/2)/un;P[1]=(H-j*Q)/un;act.bend(P,t);X[k]=P[0]*sc+half-.5;Y[k]=(1-P[1])*sc-.5}
    const o=out.data,s=src.d,sw=src.w,sh=src.h; let n=0;
    for(let y=0;y<H;y++){const j=y>>3,fy=(y&7)/8,r=j*nx;for(let x=0;x<W;x++,n+=4){
      const i=r+(x>>3),fx=(x&7)/8,a=(1-fx)*(1-fy),b=fx*(1-fy),c=(1-fx)*fy,d=fx*fy,u=X[i]*a+X[i+1]*b+X[i+nx]*c+X[i+nx+1]*d,v=Y[i]*a+Y[i+1]*b+Y[i+nx]*c+Y[i+nx+1]*d;
      if(u<0||v<0||u>=sw-1||v>=sh-1){o[n+3]=0;continue}
      const x0=u|0,y0=v|0,p=u-x0,q=v-y0,k=(y0*sw+x0)*4,l=k+sw*4,A=s[k+3]*(1-p)*(1-q),B=s[k+7]*p*(1-q),C=s[l+3]*(1-p)*q,D=s[l+7]*p*q,T=A+B+C+D;
      if(T<1){o[n+3]=0;continue}
      o[n]=(s[k]*A+s[k+4]*B+s[l]*C+s[l+4]*D)/T;o[n+1]=(s[k+1]*A+s[k+5]*B+s[l+1]*C+s[l+5]*D)/T;o[n+2]=(s[k+2]*A+s[k+6]*B+s[l+2]*C+s[l+6]*D)/T;o[n+3]=T}}
    g.putImageData(out,0,0);
    if(src.tail){const k=un/src.h;g.save();g.globalCompositeOperation='destination-over';g.translate(W/2-src.w/2*k,H-un);g.scale(k,k);g.translate(...src.T.at);g.rotate(src.T.ang(t));g.translate(-src.T.at[0],-src.T.at[1]);g.drawImage(src.tail,0,0);g.restore()}};
  const play=async(p,act,late=0)=>{
    if(p.busy||calm)return; p.busy=true;
    const m=p.querySelector('img'), src=act.bend?await ready(p):0; let cv,g,out;
    if(src){const r=p.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2); cv=document.createElement('canvas'); cv.height=Math.round(p.offsetHeight*1.25*d); cv.width=Math.round(p.offsetWidth*1.5*d); g=cv.getContext('2d'); out=g.createImageData(cv.width,cv.height); draw(cv,g,out,src,act,0); p.append(cv); m.style.visibility='hidden'}
    const el=cv||m, h=p.offsetHeight; let t0=0; let half=false; const was=p.style.zIndex; if(act.z){p.style.zIndex=20;p.classList.add('away')} if(act.also)act.also();
    const step=now=>{
      if(!t0)t0=now+late; const t=Math.max(0,(now-t0)/1000);
      if(t>=act.d||!p.isConnected){if(cv)cv.remove();m.style.visibility='';m.style.transform='';p.style.zIndex=was;p.classList.remove('away');p.busy=false;const b=p.querySelector('.bite');if(b)b.style.transform='';return}
      if(cv)draw(cv,g,out,src,act,t); if(act.mid&&!half&&t>1.44){half=true;act.mid(p)}
      const [x,y,a,b,r]=act.move(t,p), tr=`translate(${x*h}px,${-y*h}px) rotate(${r}rad) scale(${a},${b})`; el.style.transform=tr; const c=p.querySelector('.bite'); if(c)c.style.transform=`translate(${x*h}px,${-y*h}px)`;
      
      requestAnimationFrame(step)};
    requestAnimationFrame(step)};
  const c=document.createElementNS('http://www.w3.org/2000/svg','svg'); c.setAttribute('viewBox','0 0 40 40'); c.setAttribute('class','bite'); c.innerHTML='<defs><radialGradient id="ck" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#f0c078"/><stop offset=".65" stop-color="#cf914a"/><stop offset="1" stop-color="#9c6230"/></radialGradient></defs><circle cx="20" cy="20" r="17.5" fill="url(#ck)"/><g fill="#4b2a18"><circle cx="13" cy="14" r="3"/><circle cx="25" cy="11" r="2.4"/><circle cx="28" cy="23" r="3"/><circle cx="16" cy="26" r="2.8"/><circle cx="20" cy="18.5" r="1.9"/></g>'; by.mouse.append(c);
  const bub=crew.querySelector('.bub'), lift={bunny:.5,puppy:.12,rooster:.1}; let up=null,off=0;
  const say=(p,full)=>{
    clearTimeout(off); bub.querySelector('b').textContent=p.dataset.n; bub.querySelector('span').textContent=full?p.dataset.l:''; bub.classList.toggle('name',!full);
    const r=room.getBoundingClientRect(),q=p.getBoundingClientRect(),w=bub.offsetWidth,h=bub.offsetHeight,x=q.left-r.left+q.width/2,l=Math.max(8,Math.min(r.width-w-8,x-w/2));
    bub.style.left=l+'px'; bub.style.top=Math.max(6,q.top-r.top-h-15-(full?q.height*(lift[p.dataset.k]||0):0))+'px'; bub.style.setProperty('--t',Math.max(20,Math.min(w-20,x-l))+'px'); bub.classList.add('on');
    up=full?p:null; if(full)off=setTimeout(hide,7000)};
  const hide=()=>{up=null;bub.classList.remove('on')};
  pals.forEach(p=>{
    p.addEventListener('click',()=>{say(p,1);play(p,acts[p.dataset.k])});
    p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&up!==p)say(p,0)});
    p.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!up)hide()})});
  addEventListener('resize',hide);
  if(matchMedia('(hover:hover)').matches&&!calm)room.addEventListener('pointermove',e=>{const r=room.getBoundingClientRect();room.style.setProperty('--mx',(((e.clientX-r.left)/r.width-.5)*-22).toFixed(1))});
  let hint=true; new IntersectionObserver((e,o)=>{if(!e[e.length-1].isIntersecting)return;o.disconnect();pals.forEach(ready);setTimeout(()=>{if(hint){say(by.puppy,1);play(by.puppy,acts.puppy)}},900)},{threshold:.6}).observe(room);
  for(const a of ['click','pointermove'])room.addEventListener(a,()=>hint=false,{once:true});
}
})();
