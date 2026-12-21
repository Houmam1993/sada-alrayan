/* Sada Alrayan — shared behaviour. Every block checks that its elements exist. */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const G=!!(window.gsap&&window.ScrollTrigger);
const anim=G&&!reduce;
if(!anim)document.documentElement.classList.add("no-anim");
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
let lenis=null;

/* smooth scroll */
if(G)gsap.registerPlugin(ScrollTrigger);
if(anim&&window.Lenis){
  lenis=new Lenis({lerp:.085,wheelMultiplier:.9});
  lenis.on("scroll",ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
}

/* in-page anchors glide; links to other pages are left alone */
document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');if(!a)return;
  const id=a.getAttribute("href"),el=id.length>1&&$(id);
  if(el&&lenis){e.preventDefault();setMenu(false);lenis.scrollTo(el,{duration:1.4})}
});

/* header */
const top=$(".top"),hero=$(".hero");
const setTop=()=>{if(!top)return;const lim=hero?hero.offsetHeight-innerHeight*1.05:40;top.classList.toggle("solid",scrollY>lim)};
addEventListener("scroll",setTop,{passive:true});setTop();

/* menu */
const menu=$("#menu"),mb=$(".menu-btn");
function setMenu(o){if(!menu)return;menu.classList.toggle("open",o);mb&&mb.setAttribute("aria-expanded",o);if(lenis)o?lenis.stop():lenis.start()}
mb&&mb.addEventListener("click",()=>setMenu(true));
$("#menu .x")&&$("#menu .x").addEventListener("click",()=>setMenu(false));
$$("#menu a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});

/* cursor */
const cu=$(".cur");
if(cu&&G&&matchMedia("(hover:hover) and (pointer:fine)").matches){
  const qx=gsap.quickTo(cu,"x",{duration:.5,ease:"power3"}),qy=gsap.quickTo(cu,"y",{duration:.5,ease:"power3"});
  addEventListener("pointermove",e=>{cu.style.opacity=1;qx(e.clientX);qy(e.clientY);cu.classList.toggle("big",!!e.target.closest("[data-cursor]"))});
}

/* loader (first visit to the home page only) and hero intro */
const loader=$("#loader");
function heroIntro(d){
  if(!anim||!hero)return;
  gsap.from(".hero h1 .ln>span",{yPercent:110,duration:1.3,stagger:.1,ease:"expo.out",delay:d});
  gsap.from(".hero .copy p,.hero .cta,.hero .foot",{opacity:0,y:24,duration:1.1,stagger:.08,ease:"power3.out",delay:d+.3});
}
if(loader){
  if(anim&&!store.get("sa-seen")){
    store.set("sa-seen","1");loader.style.animation="none";
    const ps=loader.querySelectorAll("path");
    ps.forEach(p=>{const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L});
    const c={v:0},n=loader.querySelector(".count");
    gsap.timeline()
      .to(ps,{strokeDashoffset:0,duration:1.2,stagger:.15,ease:"power2.inOut"},0)
      .to(c,{v:100,duration:1.5,ease:"power2.inOut",onUpdate:()=>n.textContent=Math.round(c.v)},0)
      .to(ps,{fill:"#9fd3df",duration:.4},1.15)
      .to(loader,{clipPath:"inset(0 0 100% 0)",duration:1,ease:"expo.inOut"},1.65)
      .set(loader,{display:"none"});
    heroIntro(2.1);
  }else{loader.style.display="none";heroIntro(.15)}
}

/* home hero: the camera zooms through the logo's middle bar until the photo fills the screen (scrubbed) */
if(hero){
  const ph=$(".hero .mark"),svg=$(".hero .full"),img=$("#himg"),mg=$("#hmg"),fold=$("#hfold"),shade=$(".hero .shade"),cap=$(".hero .cap"),copy=$(".hero .copy");
  const VB=[67,-2,692,763],P=[435,520],SMAX=30;
  let L={W:1440,H:900,x:0,y:0,k:1};
  const st={p:0};
  const layout=()=>{const W=innerWidth,H=hero.querySelector(".stage").clientHeight,r=ph.getBoundingClientRect();svg.setAttribute("viewBox",`0 0 ${W} ${H}`);img.setAttribute("width",W);img.setAttribute("height",H);L={W,H,x:r.left,y:r.top-(hero.querySelector(".stage").getBoundingClientRect().top),k:r.width/VB[2]};draw()};
  const draw=()=>{
    const p=st.p,e=p*p*(3-2*p),s=Math.exp(Math.log(SMAX)*p*p);
    const px=L.x+(P[0]-VB[0])*L.k,py=L.y+(P[1]-VB[1])*L.k;
    const tx=px+(L.W/2-px)*e,ty=py+(L.H/2-py)*e;
    const t=`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)}) translate(${(-px).toFixed(2)} ${(-py).toFixed(2)}) translate(${L.x.toFixed(2)} ${L.y.toFixed(2)}) scale(${L.k.toFixed(5)}) translate(${-VB[0]} ${-VB[1]})`;
    mg.setAttribute("transform",t);fold.setAttribute("transform",t);
  };
  layout();addEventListener("resize",layout);
  if(anim){
    gsap.from(svg,{opacity:0,duration:1.8,ease:"power2.out",delay:store.get("sa-seen")&&loader&&loader.style.display==="none"?.1:2});
    const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:hero,start:"top top",end:"bottom bottom",scrub:1.2,onUpdate:s=>top&&top.classList.toggle("dark",s.progress>.5)}});
    tl.to(st,{p:1,duration:.8,ease:"power1.inOut",onUpdate:draw},0)
      .to(fold,{opacity:0,duration:.12},.02)
      .to(copy,{y:-140,opacity:0,duration:.3,ease:"power1.in"},0)
      .to(".hero .foot",{opacity:0,duration:.1},0)
      .fromTo(img,{scale:1.08,transformOrigin:"50% 50%"},{scale:1,duration:.9},0)
      .to(shade,{opacity:1,duration:.2},.66)
      .fromTo(cap,{opacity:0,y:50},{opacity:1,y:0,duration:.18,ease:"power2.out"},.78)
      .to({},{duration:.05});
  }else{st.p=1;draw();fold.style.opacity=0;shade.style.opacity=1;cap.style.opacity=1;copy.style.display="none";top&&top.classList.add("dark")}
}

/* statement words light up while reading */
const stmt=$("#stmt");
if(stmt){
  stmt.innerHTML=stmt.innerHTML.replace(/(<em>.*?<\/em>)|([^\s<]+)/g,(m,em,w)=>`<span class="w">${em||w}</span>`);
  const ws=[...stmt.querySelectorAll(".w")];
  if(anim)gsap.to(ws,{opacity:1,stagger:.1,ease:"none",scrollTrigger:{trigger:stmt,start:"top 80%",end:"bottom 50%",scrub:.8}});
  else ws.forEach(w=>w.style.opacity=1);
}

/* counters */
if(anim)$$(".nums b[data-n]").forEach(b=>{const n=+b.dataset.n,s=b.dataset.s||"",o={v:b.dataset.from?+b.dataset.from:0};b.textContent=Math.round(o.v)+s;ScrollTrigger.create({trigger:b,start:"top 90%",once:true,onEnter:()=>gsap.to(o,{v:n,duration:2.4,ease:"power3.out",onUpdate:()=>b.textContent=Math.round(o.v)+s})})});

/* featured work: one full banner; the next project wipes up over it as you scroll */
const work=$(".work");
if(work){
  const slides=$$(".work .slide"),imgs=slides.map(s=>s.querySelector("img")),ts=$$(".work .t"),dots=$$(".work .dots button"),num=$(".work .count b"),n=slides.length;
  let act=-1;
  const set=i=>{if(i===act)return;ts.forEach((t,k)=>t.classList.toggle("on",k===i));dots.forEach((d,k)=>d.setAttribute("aria-current",k===i));slides.forEach((s,k)=>s.classList.toggle("on",k===i));if(num)num.textContent=String(i+1).padStart(2,"0");act=i};
  set(0);
  if(anim){
    const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:work,start:"top top",end:"bottom bottom",scrub:1,onUpdate:s=>set(Math.min(n-1,Math.round(s.progress*(n-1))))}});
    imgs.forEach((im,k)=>tl.fromTo(im,{scale:1.14},{scale:1,duration:1.4},Math.max(0,k-.4)));
    slides.forEach((s,k)=>{if(k)tl.fromTo(s,{clipPath:"inset(100% 0% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:.6,ease:"power2.inOut"},k-.6)});
  }else{
    const upd=()=>{const r=work.getBoundingClientRect(),tot=work.offsetHeight-innerHeight;set(Math.min(n-1,Math.floor(Math.max(0,-r.top/tot)*n)))};
    addEventListener("scroll",upd,{passive:true});upd();
  }
  dots.forEach((d,k)=>d.addEventListener("click",()=>{const y=work.offsetTop+(work.offsetHeight-innerHeight)*k/(n-1);lenis?lenis.scrollTo(y,{duration:1.6}):scrollTo({top:y,behavior:"smooth"})}));
}

/* craft: the sticky photo follows the trade in view */
const its=$$(".craft .it"),fr=$$(".craft .frame img");
if(its.length&&fr.length){
  let a=0;its[0].classList.add("on");
  const set=i=>{if(i===a||i<0)return;fr.forEach((im,k)=>{im.classList.toggle("was",k===a);im.classList.toggle("on",k===i)});its.forEach((it,k)=>it.classList.toggle("on",k===i));a=i};
  const craftIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)set(its.indexOf(e.target))}),{rootMargin:"-45% 0px -45% 0px"});
  its.forEach(it=>craftIO.observe(it));
}

/* project filters */
const fb=$$(".filters button");
fb.forEach(b=>b.addEventListener("click",()=>{fb.forEach(x=>x.setAttribute("aria-pressed",x===b));const f=b.dataset.f;$$(".pcard").forEach(c=>c.hidden=!(f==="all"||c.dataset.c===f));G&&ScrollTrigger.refresh()}));

/* general motion */
if(anim){
  $$(".phero h1 .ln>span").forEach((s,i)=>gsap.from(s,{yPercent:110,duration:1.3,ease:"expo.out",delay:.25+i*.1}));
  $$(".phero .lead,.phero .crumbs,.phero .pmeta,.phero .filters").forEach(el=>gsap.from(el,{opacity:0,y:24,duration:1.1,ease:"power3.out",delay:.55}));
  $$("[data-r]").forEach(el=>gsap.from(el,{y:50,opacity:0,duration:1.3,ease:"expo.out",scrollTrigger:{trigger:el,start:"top 90%"}}));
  $$(".banner img,.split .pic img,.svc-detail .pic img,.cta-band img").forEach(im=>gsap.fromTo(im,{yPercent:-8},{yPercent:4,ease:"none",scrollTrigger:{trigger:im.parentElement,start:"top bottom",end:"bottom top",scrub:1}}));
  $$(".gal figure,.pcard .ph,.svc-detail .pic,.split .pic").forEach(f=>gsap.fromTo(f,{clipPath:"inset(10% 5% 10% 5%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:1.5,ease:"expo.out",scrollTrigger:{trigger:f,start:"top 88%"}}));
  $$(".dark .ghost").forEach(g=>gsap.fromTo(g,{yPercent:-10,rotate:-4},{yPercent:14,rotate:4,ease:"none",scrollTrigger:{trigger:g.parentElement,start:"top bottom",end:"bottom top",scrub:1}}));
  $$(".track-line i").forEach(l=>gsap.fromTo(l,{scaleX:0},{scaleX:1,ease:"none",scrollTrigger:{trigger:l,start:"top 85%",end:"top 40%",scrub:1}}));
  $$(".steps").forEach(s=>gsap.from(s.children,{y:40,opacity:0,duration:1.1,stagger:.12,ease:"power3.out",scrollTrigger:{trigger:s,start:"top 85%"}}));
  $$(".marq div").forEach(m=>{m.innerHTML+=m.innerHTML;gsap.fromTo(m,{xPercent:0},{xPercent:-50,ease:"none",scrollTrigger:{trigger:m.parentElement,start:"top bottom",end:"bottom top",scrub:1}})});
  const wmEl=$("footer .wm");wmEl&&gsap.from(wmEl,{yPercent:70,ease:"none",scrollTrigger:{trigger:"footer",start:"top bottom",end:"bottom bottom",scrub:1}});
  addEventListener("load",()=>ScrollTrigger.refresh());
}

/* footer wordmark fits the width */
const wm=$("footer .wm");
const fit=()=>{if(!wm)return;wm.style.fontSize="100px";wm.style.fontSize=(100*wm.parentElement.clientWidth/wm.scrollWidth*.995).toFixed(1)+"px"};
fit();addEventListener("resize",fit);document.fonts&&document.fonts.ready.then(()=>{fit();G&&ScrollTrigger.refresh()});
$$(".yr").forEach(y=>y.textContent=new Date().getFullYear());

/* contact form: no server yet, so the request is handed to WhatsApp or email */
const f=$("#enquiry"),done=$("#done");
if(f){f.addEventListener("submit",e=>{
  e.preventDefault();if(!f.reportValidity())return;
  const v=id=>$("#"+id).value.trim(),type=(f.querySelector("input[name=type]:checked")||{}).value||"-";
  const text=`New consultation request from the website\nName: ${v("name")}\nPhone: ${v("phone")}\nEmail: ${v("email")||"-"}\nProject: ${type}\nArea: ${v("area")||"-"}\n\n${v("msg")}`;
  const wa="https://wa.me/971555048423?text="+encodeURIComponent(text);
  const ml="mailto:sadaalrayan@gmail.com?subject="+encodeURIComponent("Consultation request: "+type)+"&body="+encodeURIComponent(text);
  done.hidden=false;done.replaceChildren();
  const p=document.createElement("p");const b=document.createElement("b");b.textContent="Thank you. ";p.append(b,"Your request is ready. Choose how to send it and our team will be in touch.");
  const row=document.createElement("div");
  [["Send on WhatsApp",wa,"btn"],["Send by email",ml,"btn line"]].forEach(([t,h,c])=>{const a=document.createElement("a");a.className=c;a.href=h;a.textContent=t;if(h.startsWith("http")){a.target="_blank";a.rel="noopener"}row.append(a)});
  done.append(p,row);
})}
}
