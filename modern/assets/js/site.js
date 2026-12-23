/* Sada Alrayan: movement and behaviour. The pages are complete without this file; every block checks its elements. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const move=!!(window.gsap&&window.ScrollTrigger)&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
let lenis=null;
if(move){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  if(window.Lenis){lenis=new Lenis({lerp:.1});lenis.on("scroll",ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}}

/* header: steps aside while reading down, returns on the way up */
const head=$(".top");let last=scrollY;
const onScroll=()=>{const y=scrollY;head.classList.toggle("solid",y>40);if(Math.abs(y-last)>4){head.classList.toggle("hide",y>last&&y>80);last=y}};
addEventListener("scroll",onScroll,{passive:true});onScroll();
const burger=$(".burger"),menu=o=>{root.classList.toggle("menu",o);burger.setAttribute("aria-expanded",o);if(lenis)o?lenis.stop():lenis.start()};
burger.addEventListener("click",()=>menu(!root.classList.contains("menu")));
addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});

/* the slider. The chosen small photo grows from its own place until it fills the frame; the headline then rises word by word */
const hero=$(".hero");
if(hero){
  const STAY=6.5,box=$(".box",hero),slides=$$(".slide",hero),ths=$$(".th",hero),hold=$(".hold",hero),clock={t:0};
  let at=0,z=1,busy=null,timer=null,held=false,reading=false,seen=true;
  const words=s=>$$(".w>span",s),rest=s=>$$("p,.acts",s);
  /* the slides wait while they are paused, off the screen, on a hidden tab, or in use with the keyboard */
  const settle=()=>{if(timer)timer.paused(held||reading||!seen||document.hidden)};
  const run=()=>{if(timer)timer.kill();clock.t=0;ths.forEach(t=>t.style.setProperty("--t",0));if(!move)return;
    timer=gsap.to(clock,{t:1,duration:STAY,ease:"none",onUpdate:()=>ths[at].style.setProperty("--t",clock.t),onComplete:()=>go(at+1)});settle()};
  const go=n=>{
    n=(n+slides.length)%slides.length;if(n===at)return;if(busy)busy.progress(1);
    const from=slides[at],to=slides[n],pic=$(".pic",to),img=$("img",pic),B=box.getBoundingClientRect(),T=ths[n].getBoundingClientRect();
    at=n;ths.forEach((t,k)=>t.classList.toggle("on",k===n));from.inert=true;to.inert=false;to.style.zIndex=++z;to.classList.add("on");
    const end=()=>{slides.forEach(s=>s!==to&&s.classList.remove("on"));pic.style.clipPath="";busy=null};
    if(!move){end();return}
    const i=[T.top-B.top,B.right-T.right,B.bottom-T.bottom,T.left-B.left].map(v=>Math.max(0,v)),r=parseFloat(getComputedStyle(box).borderTopLeftRadius),c={v:0};
    const clip=()=>{pic.style.clipPath=`inset(${i.map(x=>x*(1-c.v)+"px").join(" ")} round ${16+(r-16)*c.v}px)`};clip();
    busy=gsap.timeline({onComplete:end})
      .to([...words(from),...rest(from)],{autoAlpha:0,duration:.35,ease:"power1.out"},0)
      .to(c,{v:1,duration:1.25,ease:"expo.inOut",onUpdate:clip},0)
      .fromTo(img,{scale:1.35},{scale:1,duration:1.9,ease:"power3.out"},.1)
      .set(words(to),{autoAlpha:1},0).fromTo(words(to),{yPercent:115},{yPercent:0,duration:1,stagger:.055,ease:"expo.out"},.62)
      .fromTo(rest(to),{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.8,stagger:.08,ease:"power2.out"},.95);
    run()};
  ths.forEach((t,k)=>t.addEventListener("click",()=>go(k)));
  hold.hidden=!move;hold.addEventListener("click",()=>{held=!held;hold.setAttribute("aria-pressed",held);hold.setAttribute("aria-label",held?"Play the slides":"Pause the slides");settle()});
  box.addEventListener("focusin",e=>{reading=e.target.matches(":focus-visible");settle()});box.addEventListener("focusout",()=>{reading=false;settle()});
  document.addEventListener("visibilitychange",settle);new IntersectionObserver(e=>{seen=e[0].isIntersecting;settle()},{threshold:.3}).observe(box);
  let x0=0,y0=0;box.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  box.addEventListener("touchend",e=>{const t=e.changedTouches[0],d=t.clientX-x0;if(Math.abs(d)>50&&Math.abs(d)>Math.abs(t.clientY-y0)*1.4)go(at+(d<0?1:-1))},{passive:true});
  if(move){const s=slides[0];gsap.from(words(s),{yPercent:115,duration:1.1,stagger:.055,delay:.15,ease:"expo.out"});gsap.from(rest(s),{autoAlpha:0,y:18,duration:.9,stagger:.08,delay:.55,ease:"power2.out"});gsap.from($("img",s),{scale:1.14,duration:2.2,ease:"power3.out"})}
  /* fetch the other large photos once the page itself is ready */
  const fetchAll=()=>$$(".pic img",hero).forEach(i=>{i.loading="eager"});document.readyState==="complete"?fetchAll():addEventListener("load",fetchAll);
  run();
}

/* services: the photo follows the line you point at */
const li=$$(".does .list a"),shots=$$(".show img");let front=2;
li.forEach((a,i)=>["pointerenter","focus"].forEach(v=>a.addEventListener(v,()=>{if(a.classList.contains("on"))return;li.forEach(x=>x.classList.toggle("on",x===a));shots.forEach((x,k)=>x.classList.toggle("on",k===i));shots[i].style.zIndex=++front})));

/* project filter */
const fb=$$(".filters button");
fb.forEach(b=>b.addEventListener("click",()=>{fb.forEach(x=>x.setAttribute("aria-pressed",x===b));const f=b.dataset.f;const all=$$(".grid a"),on=all.filter(a=>!f||a.dataset.c===f),wide={4:[0,3],5:[0],9:[0,3,4]}[on.length]||[];
  /* the wide tiles move so that every row stays full */
  all.forEach(a=>{const k=on.indexOf(a);a.hidden=k<0;a.classList.toggle("wide",wide.includes(k))});if(move)ScrollTrigger.refresh()}));

/* photo viewer */
const ph=$$(".row button");
if(ph.length){
  const d=document.createElement("dialog"),img=new Image();let i=0;d.setAttribute("aria-label","Photo viewer");
  const show=k=>{i=(k+ph.length)%ph.length;const s=$("img",ph[i]);img.src=s.getAttribute("src");img.alt=s.alt};
  const bt=(c,t,fn)=>{const b=document.createElement("button");b.className=c;b.type="button";b.textContent=t;b.addEventListener("click",fn);return b};
  d.append(img,bt("x","Close",()=>d.close()),bt("p","Previous",()=>show(i-1)),bt("n","Next",()=>show(i+1)));document.body.append(d);
  d.addEventListener("click",e=>{if(e.target===d)d.close()});d.addEventListener("close",()=>{if(lenis)lenis.start();ph[i].focus({preventScroll:true})});
  d.addEventListener("keydown",e=>{if(e.key==="ArrowRight")show(i+1);if(e.key==="ArrowLeft")show(i-1)});
  ph.forEach((b,k)=>b.addEventListener("click",()=>{show(k);d.showModal();if(lenis)lenis.stop()}));
}
$$(".yr").forEach(y=>y.textContent=new Date().getFullYear());

/* contact form: there is no server yet, so the request is handed to WhatsApp or email */
const f=$("#enquiry"),done=$("#done");
if(f){
  const like=JSON.parse($("#projects").textContent)[new URLSearchParams(location.search).get("about")];
  if(like){const l=$(".like",f);l.textContent="You liked "+like+". We will have it in front of us when we call.";l.hidden=false}
  f.addEventListener("submit",e=>{
    e.preventDefault();const ok=f.checkValidity();f.classList.toggle("bad",!ok);$(".err",f).hidden=ok;if(!ok){$(":invalid:not(fieldset)",f).focus();return}
    const v=id=>$("#"+id).value.trim(),type=$("input[name=type]:checked",f).value;
    const text=`Consultation request from the website\nName: ${v("name")}\nPhone: ${v("phone")}\nProject: ${type}${like?"\nLiked: "+like:""}${v("msg")?"\n\n"+v("msg"):""}`;
    const p=document.createElement("p"),row=document.createElement("div");p.textContent="Your request is ready. Choose how to send it to our team.";
    [["Send on WhatsApp",`https://wa.me/${f.dataset.wa}?text=`+encodeURIComponent(text)],["Send by email",`mailto:${f.dataset.mail}?subject=`+encodeURIComponent("Consultation request: "+type)+"&body="+encodeURIComponent(text)]].forEach(([t,h],k)=>{const a=document.createElement("a");a.className=k?"btn ghost":"btn";a.href=h;a.textContent=t;if(h.startsWith("http")){a.target="_blank";a.rel="noopener"}row.append(a)});
    done.replaceChildren(p,row);done.hidden=false;
  });
}
}
