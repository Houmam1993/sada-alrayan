/* Sada Alrayan: motion and behaviour. The page is complete without this file; every block checks its elements. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const G=!!(window.gsap&&window.ScrollTrigger),calm=matchMedia("(prefers-reduced-motion: reduce)").matches,move=G&&!calm;
const small=matchMedia("(max-width:800px)");
root.classList.add("js");

/* The seam. t is the logo bar's lean (across / down). f=0 shows the whole photo, f=1 hides it. Only transforms move, so the GPU does the work. */
const LEAN=.62;
function seam(cut){
  const inn=cut.firstElementChild;let W=1,H=1,f=1;
  const o={measure(){const p=cut.parentElement;W=p.clientWidth;H=p.clientHeight;cut.style.right="auto";cut.style.width=Math.ceil(W+LEAN*H)+"px";inn.style.width=W+"px";o.set(f)},
    set(v){f=v;const x=f*(W+LEAN*H);cut.style.transform=`matrix(1,0,${-LEAN},1,${x},0)`;inn.style.transform=`matrix(1,0,${LEAN},1,${-x},0)`},
    /* f that puts the middle of the seam at a share of the width */
    at(m){return(m*W+LEAN*H/2)/(W+LEAN*H)}};
  o.measure();return o;
}
const seams=[],make=c=>{const s=seam(c);seams.push(s);return s};

let lenis=null;
if(G){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true})}
if(move&&window.Lenis){lenis=new Lenis({lerp:.1});lenis.on("scroll",ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}

/* header: always white with the full-colour logo; tucks away while reading down */
const head=$(".top");let last=scrollY;
const onScroll=()=>{const y=scrollY,lim=$(".hero")?60:innerHeight*.5;head.classList.toggle("solid",y>30);if(Math.abs(y-last)>4){head.classList.toggle("hide",y>last&&y>lim);last=y}};
addEventListener("scroll",onScroll,{passive:true});onScroll();
const burger=$(".burger"),menu=o=>{root.classList.toggle("menu",o);burger.setAttribute("aria-expanded",o);if(lenis)o?lenis.stop():lenis.start()};
burger.addEventListener("click",()=>menu(!root.classList.contains("menu")));
addEventListener("keydown",e=>{if(e.key==="Escape"&&root.classList.contains("menu"))menu(false)});

/* home hero: the client's logo, drawn exactly, opens into the finished room. A canvas lies over the photo; the logo's bars are holes in it. */
const hero=$(".hero[data-logo]");
if(hero){
  const cv=$("canvas",hero),c=cv.getContext("2d"),mk=$(".mk",hero),grey=hero.classList.contains("grey"),copy=$(".copy",hero);
  const D={bar1:"M627.1 -2.3L667 62C683 88 688.6 120 688.6 146C688.6 172 681.5 195 669.6 214.5L458.5 553.9 369.9 696.3 281.6 554.9Z",bar2:"M752.7 201.2L837 337C845 350 852 361 860 373C846 368 832 378 819.5 394.5L591.4 759.4 409.3 759.4Z",bar3:"M883.6 413.8L970.4 555 843 759.4 668 759.4Z",fold:"M458.5 553.9L498.3 614.4 409.3 759.2 369.9 696.3Z"};
  /* colours measured along each bar in the logo file: angle, start, end, stops */
  const C={bar1:[122.5,-333,382,"35b1cb 35b1cb 35b1cb 0baac7 00a4c0 009dbc 0094b4 0086a4 007793 006986 006885"],bar2:[125,-262,383,"0facc8 03a7c3 00a1be 019bba 0090b0 0183a1 007692 006986 006885 006885 006885"],bar3:[120,-79,320,"36b1ca 34b1cb 0baac7 00a4c2 009fbd 009bba 0090af 0185a2 017894 016c88 026682"],fold:[35,696,769,"455859 495c5d 516467 5a6d71 64777b 6a7e81 6e8185 708387 728589 74878b 74888e"]},AT=[0,3,7,11,15,19,23,27,31,35,39];
  const B={};for(const k in D){const [t,a,b,s]=C[k],r=t*Math.PI/180,x=Math.cos(r),y=Math.sin(r),g=c.createLinearGradient(x*a,y*a,x*b,y*b);s.split(" ").forEach((h,i)=>g.addColorStop((AT[i]+.5)/40,"#"+h));B[k]={p:new Path2D(D[k]),g}}
  const bars=["bar1","bar2","bar3"],P=[646,512],AX=[-.5275,.8495];   /* P: middle of the centre bar, where the camera goes in. AX: the bars' direction */
  const st={p:0,a:[1,1,1],f:1};let W=1,H=1,r=1,L={x:0,y:0,k:1},S=20;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
  const measure=()=>{const s=cv.parentElement;W=s.clientWidth;H=s.clientHeight;r=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*r);cv.height=Math.round(H*r);const m=mk.getBoundingClientRect(),q=s.getBoundingClientRect();const k=Math.min(m.width/690,m.height/763);L={x:m.left-q.left+(m.width-690*k)/2,y:m.top-q.top+(m.height-763*k)/2,k};S=(W/2*.85+H/2*.53)/(76*L.k)*1.25;draw()};
  const draw=()=>{
    const z=ease(clamp((st.p-.1)/.9)),s=Math.exp(Math.log(S)*z),fade=grey?0:1-ease(clamp(st.p/.34));
    const px=L.x+(P[0]-281)*L.k,py=L.y+(P[1]+3)*L.k,m=ease(clamp(z*1.5)),k=L.k*s,tx=px+(W/2-px)*m-P[0]*k,ty=py+(H/2-py)*m-P[1]*k;
    const cam=()=>c.setTransform(k*r,0,0,k*r,tx*r,ty*r);
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation="source-over";c.clearRect(0,0,cv.width,cv.height);
    if(z>=.995)return;
    c.fillStyle=grey?"#747579":"#fff";c.fillRect(0,0,cv.width,cv.height);cam();
    bars.forEach((b,i)=>{const v=st.a[i];if(v<=0)return;c.save();
      if(v<1){/* each bar grows from its foot, along its own direction */const t=AX[0]*400+AX[1]*760-(1-0)*v*960,n=[-AX[1],AX[0]],o=[AX[0]*t,AX[1]*t];c.beginPath();[[-2e3,0],[2e3,0],[2e3,2e3],[-2e3,2e3]].forEach(([u,w],j)=>c[j?"lineTo":"moveTo"](o[0]+n[0]*u+AX[0]*w,o[1]+n[1]*u+AX[1]*w));c.clip()}
      c.globalCompositeOperation="destination-out";c.fillStyle="#000";c.fill(B[b].p);
      if(fade>0){c.globalCompositeOperation="source-over";c.globalAlpha=fade;c.fillStyle=B[b].g;c.fill(B[b].p)}
      c.restore()});
    c.globalCompositeOperation="source-over";c.globalAlpha=st.f;if(st.f>0){c.fillStyle=B.fold.g;c.fill(B.fold.p)}
  };
  measure();addEventListener("resize",measure);
  if(move){
    st.a=[0,0,0];st.f=0;draw();
    [0,1,2].forEach(i=>gsap.to(st.a,{[i]:1,duration:1.35,delay:.15+i*.14,ease:"expo.inOut",onUpdate:draw}));gsap.to(st,{f:1,duration:.6,delay:1.35,ease:"power2.out",onUpdate:draw});
    const words=$$("h1 span,p,.btn",copy);
    gsap.fromTo(words,{y:30,opacity:0},{y:0,opacity:1,duration:1.1,stagger:.08,delay:.7,ease:"expo.out"});
    /* the words leave as the logo opens and come back in white over the finished room, then everything holds before the page moves on */
    gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:hero,start:"top top",end:"bottom bottom",scrub:.6,invalidateOnRefresh:true}})
      .to(st,{p:1,duration:.68,onUpdate:()=>{draw();hero.classList.toggle("done",st.p>.5)}},0)
      .fromTo($(".room",hero),{scale:1.12},{scale:1,duration:.74},0)
      .fromTo(copy,{autoAlpha:1,y:0},{autoAlpha:0,y:-24,duration:.12,immediateRender:false},.02)
      .to($(".dim",hero),{opacity:1,duration:.16},.56)
      .fromTo(copy,{autoAlpha:0,y:36},{autoAlpha:1,y:0,duration:.16,ease:"power2.out",immediateRender:false},.62)
      .to({},{duration:.22});
  }else hero.style.height="auto";
}

/* hero, fourth idea: the sample board. Pieces of one finished room lie on a table like material samples, then each is fitted in its place until the room is whole. */
const board=$(".hero.board");
if(board&&!move){board.classList.add("still");board.style.height="auto"}
else if(board){
  const cv=$("canvas",board),c=cv.getContext("2d"),img=$(".room",board),copy=$(".copy",board),names=$(".names",board);
  /* cell: the piece's place in the photo (left, top, right, bottom; the outer edges run on to the screen's edge). at: where the sample shows the photo from, z: how closely.
     wide / tall: the sample's place on the table (middle x and y, width, height as shares of the screen), its turn in degrees, and how far it follows the pointer.
     go: when it is fitted, in building order. drop: its turn to land when the page opens. */
  const E=9,T=[
    {n:"Flooring",  cell:[-E,.73,.31,E],  at:[.13,.885], z:1,   wide:[.115,.845,.15,.2,-4,.7],                              go:0,  drop:6},
    {n:"Curtains",  cell:[-E,-E,.31,.73], at:[.245,.42], z:1,   wide:[.085,.4,.13,.4,2.5,1],    tall:[.14,.73,.22,.13,-4,1],   go:.07,drop:1},
    {n:"Joinery",   cell:[.8,-E,E,E],     at:[.955,.4], z:1.05,  wide:[.925,.36,.11,.36,-2.5,.8],                             go:.13,drop:4},
    {n:"Stone",     cell:[.31,.6,.8,.73], at:[.69,.648], z:1.4,wide:[.875,.8,.2,.19,3,1.1],    tall:[.72,.735,.44,.11,3,1],    go:.2, drop:5},
    {n:"Upholstery",cell:[.31,.73,.8,E],  at:[.6,.775],  z:1.75,wide:[.655,.87,.13,.19,-3,.7],  tall:[.34,.885,.4,.12,-3,.8], go:.27,drop:3},
    {n:"Planting",  cell:[.31,.36,.47,.6],at:[.38,.43],  z:.95, wide:[.335,.86,.1,.21,2,1.2],   tall:[.81,.895,.24,.13,4,1],   go:.34,drop:2},
    {n:"Art",       cell:[.47,.36,.8,.6], at:[.67,.455], z:.9,  wide:[.75,.25,.12,.29,2,1],   tall:[.82,.2,.25,.16,3,1],     go:.41,drop:7},
    {n:"Lighting",  cell:[.31,-E,.8,.36], at:[.535,.275],z:.8,  wide:[.37,.23,.31,.19,-2,1.3], tall:[.33,.185,.56,.12,-3,1.1], go:.5, drop:0}];
  const PW=1280,PH=960,st={p:0,dx:0,dy:0};let W=1,H=1,r=1,K=1,ox=0,oy=0,upright=false,ready=false;const pic=new Image;   /* a plain copy: with srcset the browser reports a scaled size */
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,mix=(a,b,t)=>a+(b-a)*t;
  /* one soft shadow, drawn once and stretched under every sample */
  const sh=document.createElement("canvas");sh.width=sh.height=160;
  {const q=sh.getContext("2d");q.shadowColor="rgba(30,28,26,.6)";q.shadowBlur=26;q.shadowOffsetX=400;q.fillRect(-370,30,100,100)}
  T.forEach(t=>{t.in=0;t.el=document.createElement("span");t.el.textContent=t.n;names.append(t.el)});
  const measure=()=>{
    const s=cv.parentElement;W=s.clientWidth;H=s.clientHeight;upright=W<H;r=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*r);cv.height=Math.round(H*r);
    K=Math.max(W/PW,H/PH);ox=cl(W/2-(upright?.55:.5)*PW*K,W-PW*K,0);oy=(H-PH*K)/2;
    const low=Math.max(0,(upright?66:78)-.085*H);   /* on short screens the samples start below the header */
    T.forEach(t=>{
      const [a,b,x,y]=t.cell,L=Math.max(0,ox+a*PW*K),U=Math.max(0,oy+b*PH*K),R=Math.min(W,ox+x*PW*K),B=Math.min(H,oy+y*PH*K);
      t.end=R-L>1&&B-U>1?[(L+R)/2,(U+B)/2,R-L,B-U]:null;
      const s=t.s=upright?t.tall:t.wide,side=t.cell[0]<0?-1:1;
      /* no sample on this screen: the piece comes in from the side. no place in this crop: the sample leaves by the side */
      t.from=s?[s[0]*W,low+s[1]*(H-low),s[2]*W,s[3]*(H-low)]:t.end&&[side<0?-t.end[2]:W+t.end[2],t.end[1],t.end[2],t.end[3]];
      t.to=t.end||(t.from&&[side<0?-t.from[2]*1.2:W+t.from[2]*1.2,t.from[1],t.from[2],t.from[3]]);t.el.hidden=!s});
    draw()};
  const draw=()=>{
    if(!ready)return;const iw=pic.naturalWidth,q=iw/PW;
    c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W,H);
    if(st.p>=.9){c.drawImage(pic,0,0,iw,pic.naturalHeight,ox,oy,PW*K,PH*K);return}
    T.forEach((t,i)=>{
      if(!t.from)return;
      const e=ease(cl((st.p-t.go*.8)/.46)),s=t.s,far=s?s[5]*(1-e):0,up=1-t.in;
      const x=mix(t.from[0],t.to[0],e)+st.dx*far*16,y=mix(t.from[1],t.to[1],e)+st.dy*far*12+up*46,w=mix(t.from[2],t.to[2],e)+.6*e,h=mix(t.from[3],t.to[3],e)+.6*e;
      const k=mix(K*t.z*(upright?.8:1),K,e),u=mix(t.at[0]*PW,t.end?(t.end[0]-ox)/K:t.at[0]*PW,e),v=mix(t.at[1]*PH,t.end?(t.end[1]-oy)/K:t.at[1]*PH,e);
      const sw=Math.min(w/k,PW),sv=Math.min(h/k,PH),sx=cl(u-sw/2,0,PW-sw),sy=cl(v-sv/2,0,PH-sv),turn=(s?s[4]:0)*(1-e)*Math.PI/180+up*.05*(i%2?1:-1);
      c.save();c.translate(x,y);c.rotate(turn);
      if(e<1){const m=Math.min(w,h)*.16+10;c.globalAlpha=t.in*(1-e)*.8;c.drawImage(sh,-w/2-m,-h/2-m*.55,w+2*m,h+2*m)}
      c.globalAlpha=t.in;c.drawImage(pic,sx*q,sy*q,sw*q,sv*q,-w/2,-h/2,w,h);c.restore();
      if(s){t.el.style.opacity=t.in*(1-cl(st.p/.05));t.el.style.transform=`translate(${x}px,${y}px) rotate(${turn}rad) translate(${-w/2}px,${h/2+7}px)`}
    })};
  const start=()=>{ready=true;T.forEach(t=>gsap.to(t,{in:1,duration:1.25,delay:.1+t.drop*.09,ease:"expo.out",onUpdate:draw}))};
  measure();addEventListener("resize",measure);
  pic.addEventListener("load",start,{once:true});
  const load=()=>pic.src=img.currentSrc||img.src;
  if(img.complete&&img.naturalWidth)load();else img.addEventListener("load",load,{once:true});
  if(matchMedia("(hover:hover)").matches)board.addEventListener("pointermove",e=>{if(st.p<.6)gsap.to(st,{dx:e.clientX/W*2-1,dy:e.clientY/H*2-1,duration:1.4,ease:"power3.out",overwrite:"auto",onUpdate:draw})});
  gsap.fromTo($$("h1 span,p,.btn",copy),{y:26,opacity:0},{y:0,opacity:1,duration:1.1,stagger:.08,delay:.55,ease:"expo.out"});
  /* the pieces are fitted while the room is still dim, the light goes on once the last one is in, and the words return */
  const fit={v:0};
  gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:board,start:"top top",end:"bottom bottom",scrub:.6,invalidateOnRefresh:true}})
    .to(fit,{v:.9,duration:.7,onUpdate:()=>{st.p=fit.v;draw();board.classList.toggle("done",st.p>.5)}},0)
    .fromTo(copy,{autoAlpha:1,y:0},{autoAlpha:0,y:-24,duration:.09,immediateRender:false},.01)
    .fromTo($(".dusk",board),{opacity:0},{opacity:1,duration:.3},.2)
    .to($(".dusk",board),{opacity:0,duration:.1},.62)
    .to($(".dim",board),{opacity:1,duration:.12},.72)
    .fromTo(copy,{autoAlpha:0,y:36},{autoAlpha:1,y:0,duration:.14,ease:"power2.out",immediateRender:false},.75)
    .to({},{duration:.14});
}

/* hero, second idea: a white sheet folded back along the logo's angle, with the logo's grey fold as its edge */
const fold=$(".hero.fold");
if(fold){
  const s=make($(".cut",fold)),bd=$(".band",fold),st={in:0,p:0},rest=()=>small.matches?.8:.6;
  const draw=()=>{const f=(1+(s.at(rest())-1)*st.in)*(1-st.p),W=fold.clientWidth,H=$(".stick",fold).clientHeight;s.set(f);bd.style.transform=`matrix(1,0,${-LEAN},1,${f*(W+LEAN*H)-bd.offsetWidth+1},0)`};
  if(move){gsap.to(st,{in:1,duration:1.7,delay:.2,ease:"expo.inOut",onUpdate:draw});gsap.from($$("h1 span,p,.btn",fold),{y:34,opacity:0,duration:1.1,stagger:.08,delay:.4,ease:"expo.out"});
    gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:fold,start:"top top",end:"bottom bottom",scrub:.6}}).to(st,{p:1,duration:.85,ease:"sine.inOut",onUpdate:draw},0).fromTo($(".copy",fold),{x:0,opacity:1},{x:-160,immediateRender:false,opacity:0,duration:.3,ease:"power1.in"},.02).to({},{duration:.15})}
  else{st.in=1;fold.style.height="auto"}
  draw();addEventListener("resize",()=>{s.measure();draw()});
}

/* project pages: the photo is cut in once along the logo's angle */
const opener=$(".phero .cut");
if(opener){const s=make(opener),st={f:move?1:0};s.set(st.f);if(move){gsap.to(st,{f:0,duration:1.5,delay:.1,ease:"expo.inOut",onUpdate:()=>s.set(st.f)});gsap.from(".phero h1",{y:44,opacity:0,duration:1.1,delay:.9,ease:"expo.out"})}addEventListener("resize",()=>s.measure())}

/* studio page: the same idea across one wide picture */
const wide=$(".wide .cut");
if(wide){const s=make(wide);if(move){const st={f:1};s.set(1);gsap.to(st,{f:0,ease:"none",onUpdate:()=>s.set(st.f),scrollTrigger:{trigger:".wide",start:"top 65%",end:"bottom 85%",scrub:.6}})}else s.set(s.at(.4));addEventListener("resize",s.measure)}

/* selected projects: one full banner, each project cut in over the last along the logo's angle */
const work=$(".work");
if(work){
  const S=$$(".slide .cut",work).map(make),I=$$(".inset .cut",work).map(make),T=$$(".t",work),im=$$(".slide img",work),n=S.length;let on=-1;
  const say=i=>{if(i===on)return;const was=on;on=i;T.forEach((t,k)=>{if(k!==i&&k!==was)t.style.visibility="hidden"});
    if(!move){T.forEach((t,k)=>t.style.visibility=k===i?"visible":"hidden");return}
    if(was>=0)gsap.to(T[was],{opacity:0,y:-24,duration:.3,overwrite:true,onComplete:()=>{T[was].style.visibility="hidden"}});
    T[i].style.visibility="visible";gsap.fromTo(T[i],{opacity:0,y:44},{opacity:1,y:0,duration:.9,delay:was>=0?.18:0,ease:"expo.out",overwrite:true})};
  const paint=p=>{const x=p*(n-1);S.forEach((s,k)=>{const f=k?1-Math.min(1,Math.max(0,(x-(k-1)-.12)/.76)):0;const g=f*f*(3-2*f);s.set(g);I[k]&&I[k].set(k?Math.min(1,g*1.25):0)});say(Math.min(n-1,Math.round(x)))};
  const now=()=>{const r=work.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))};
  if(move){const st={p:0};gsap.to(st,{p:1,ease:"none",onUpdate:()=>paint(st.p),scrollTrigger:{trigger:work,start:"top top",end:"bottom bottom",scrub:.6}});
    im.forEach((m,k)=>gsap.fromTo(m,{scale:1.1},{scale:1,ease:"none",scrollTrigger:{trigger:work,start:()=>"top+="+work.offsetHeight*(k-1)/n+" top",end:()=>"top+="+work.offsetHeight*(k+1)/n+" top",scrub:.6}}))}
  else addEventListener("scroll",()=>paint(now()),{passive:true});
  paint(now());addEventListener("resize",()=>{[...S,...I].forEach(s=>s.measure());paint(now())});
}

/* four stages of one room */
$$(".stages").forEach(b=>{
  const C=$$(".cut",b).map(make),lay=p=>C.forEach((s,k)=>{const q=Math.min(1,Math.max(0,p*1.5-k*.25));s.set(1+(s.at((k+1)/4)-1)*q)});
  if(move){const st={p:0};lay(0);gsap.to(st,{p:1,ease:"none",onUpdate:()=>lay(st.p),scrollTrigger:{trigger:b,start:"top 85%",end:"top 12%",scrub:.6}});addEventListener("resize",()=>{C.forEach(s=>s.measure());lay(st.p)})}
  else{lay(1);addEventListener("resize",()=>{C.forEach(s=>s.measure());lay(1)})}
});

/* project list with a preview */
const rows=$$(".list>a:not(.lnk)"),pv=$$(".view img");
rows.forEach((r,i)=>["pointerenter","focus"].forEach(v=>r.addEventListener(v,()=>{rows.forEach((x,k)=>x.classList.toggle("on",k===i));pv.forEach((x,k)=>x.classList.toggle("on",k===i))})));

/* materials */
const bs=$$(".strips button"),pick=b=>bs.forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-expanded",x===b)});
bs.forEach(b=>{b.addEventListener("click",()=>pick(b));b.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")pick(b)})});

/* quiet parallax and counting */
if(move){
  [[".echo .a img",7],[".echo .b img",-6],[".end .art img",7],[".story figure",-5]].forEach(([s,d])=>$$(s).forEach(m=>gsap.fromTo(m,{yPercent:-d,scale:m.tagName==="IMG"?1.16:1},{yPercent:d,scale:m.tagName==="IMG"?1.16:1,ease:"none",scrollTrigger:{trigger:m.parentElement,start:"top bottom",end:"bottom top",scrub:true}})));
  $$("[data-n]").forEach(d=>{const n=+d.dataset.n,o={v:n*.6};ScrollTrigger.create({trigger:d,start:"top 92%",once:true,onEnter:()=>gsap.to(o,{v:n,duration:1.6,ease:"power3.out",onUpdate:()=>{d.textContent=Math.round(o.v)+"+"}})})});
  addEventListener("load",()=>ScrollTrigger.refresh());
  $$("details").forEach(d=>d.addEventListener("toggle",()=>ScrollTrigger.refresh()));
}

/* project filter */
const fb=$$(".filters button"),grid=$(".grid");
fb.forEach(b=>b.addEventListener("click",()=>{fb.forEach(x=>x.setAttribute("aria-pressed",x===b));const f=b.dataset.f;grid.classList.toggle("f",!!f);$$("a",grid).forEach(a=>a.hidden=!!f&&a.dataset.c!==f);if(G)ScrollTrigger.refresh()}));

/* photo viewer */
const ph=$$(".gal .row button");
if(ph.length){
  const d=document.createElement("dialog"),img=new Image(),ar=$(".ar");let i=0;d.classList.toggle("lo",!!$(".gal.small"));d.setAttribute("aria-label","Photo viewer");
  const show=k=>{i=(k+ph.length)%ph.length;const s=$("img",ph[i]);img.src=s.getAttribute("src");img.alt=s.alt};
  const bt=(c,l,fn)=>{const b=document.createElement("button");b.className=c;b.type="button";b.setAttribute("aria-label",l);if(c==="x")b.textContent="Close";else b.append(ar.cloneNode(true));b.addEventListener("click",fn);return b};
  d.append(img,bt("x","Close",()=>d.close()),bt("p","Previous photo",()=>show(i-1)),bt("n","Next photo",()=>show(i+1)));document.body.append(d);
  d.addEventListener("click",e=>{if(e.target===d)d.close()});d.addEventListener("close",()=>{if(lenis)lenis.start();ph[i].focus({preventScroll:true})});
  d.addEventListener("keydown",e=>{if(e.key==="ArrowRight")show(i+1);if(e.key==="ArrowLeft")show(i-1)});
  ph.forEach((b,k)=>b.addEventListener("click",()=>{show(k);d.showModal();if(lenis)lenis.stop()}));
}
$$(".yr").forEach(y=>y.textContent=new Date().getFullYear());

/* contact form: there is no server yet, so the request is handed to WhatsApp or email */
const f=$("#enquiry"),done=$("#done");
if(f)f.addEventListener("submit",e=>{
  e.preventDefault();const ok=f.checkValidity();f.classList.toggle("bad",!ok);$(".err",f).hidden=ok;if(!ok){$(":invalid:not(fieldset)",f).focus();return}
  const v=id=>$("#"+id).value.trim(),type=$("input[name=type]:checked",f).value;
  const text=`Consultation request from the website\nName: ${v("name")}\nPhone: ${v("phone")}\nEmail: ${v("email")||"-"}\nProject: ${type}\nArea: ${v("area")||"-"}\n\n${v("msg")}`;
  const p=document.createElement("p"),row=document.createElement("div");p.textContent="Your request is ready. Choose how to send it to our team.";
  [["Send on WhatsApp","https://wa.me/971555048423?text="+encodeURIComponent(text)],["Send by email","mailto:sadaalrayan@gmail.com?subject="+encodeURIComponent("Consultation request: "+type)+"&body="+encodeURIComponent(text)]].forEach(([t,h])=>{const a=document.createElement("a");a.className="btn";a.href=h;a.textContent=t;if(h.startsWith("http")){a.target="_blank";a.rel="noopener"}row.append(a)});
  done.replaceChildren(p,row);done.hidden=false;
});
}
