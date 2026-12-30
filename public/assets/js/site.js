/* Sada Alrayan: movement and behaviour. The pages are complete without this file; every block checks its elements. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const move=!!(window.gsap&&window.ScrollTrigger)&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
let lenis=null;
if(move){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  if(window.Lenis){lenis=new Lenis({lerp:.1});lenis.on("scroll",ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}}

/* header: steps aside while reading down, returns on the way up */
const head=$(".top"),scene=$(".scene");let last=scrollY;
const onScroll=()=>{const y=scrollY;head.classList.toggle("solid",y>10);if(Math.abs(y-last)>4){head.classList.toggle("hide",y>last&&y>120);last=y}};
addEventListener("scroll",onScroll,{passive:true});onScroll();
const burger=$(".burger"),menu=o=>{root.classList.toggle("menu",o);burger.setAttribute("aria-expanded",o);if(lenis)o?lenis.stop():lenis.start()};
burger.addEventListener("click",()=>menu(!root.classList.contains("menu")));
addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});

/* full-screen photos: the next photo wipes in over the last one while the letters of the title scatter and settle */
const letters=s=>$$(".w>span",s),rest=s=>$$(".kind,.pill",s);
const settleIn=(s,at)=>gsap.timeline()
  .fromTo(letters(s),{autoAlpha:0,x:()=>gsap.utils.random(-26,26),y:()=>gsap.utils.random(-14,14)},{autoAlpha:1,x:0,y:0,duration:.9,ease:"power3.out",stagger:{amount:.55,from:"random"}},at)
  .fromTo(rest(s),{autoAlpha:0,x:-18},{autoAlpha:1,x:0,duration:.8,ease:"power2.out",stagger:.12},at+.25);
if(scene&&move){const s=$(".slide",scene);settleIn(s,.15);gsap.fromTo($("img",s),{scale:1.14},{scale:1,duration:2.4,ease:"power3.out"})}
if(scene&&scene.classList.contains("many")){
  const STAY=6500,slides=$$(".slide",scene),ths=$$(".th",scene),big=$(".big",scene),hold=$(".hold",scene);
  let at=0,z=1,busy=null,timer=null,held=false,reading=false,seen=true;
  /* the slides wait while they are paused, off the screen, on a hidden tab, or in use with the keyboard */
  const plan=()=>{clearTimeout(timer);if(move&&!held&&!reading&&seen&&!document.hidden)timer=setTimeout(()=>go(at+1,1),STAY)};
  const go=(n,dir)=>{
    n=(n+slides.length)%slides.length;if(n===at)return;dir=dir||(n>at?1:-1);if(busy)busy.progress(1);
    const from=slides[at],to=slides[n],pic=$(".pic",to),img=$("img",to),old=$("img",from);
    at=n;ths.forEach((t,k)=>t.classList.toggle("on",k===n));from.inert=true;to.inert=false;to.style.zIndex=++z;to.classList.add("on");big.textContent=String(n+1).padStart(2,"0");
    const end=()=>{slides.forEach(s=>s!==to&&s.classList.remove("on"));if(move){gsap.set(pic,{clearProps:"clipPath"});gsap.set(old,{clearProps:"transform"})}busy=null};
    if(!move){end();return}
    busy=gsap.timeline({onComplete:end})
      .to(letters(from),{autoAlpha:0,x:()=>gsap.utils.random(-22,22),duration:.4,ease:"power1.in",stagger:{amount:.25,from:"random"}},0)
      .to(rest(from),{autoAlpha:0,duration:.35},0)
      .fromTo(pic,{clipPath:dir>0?"inset(0% 0% 0% 100%)":"inset(0% 100% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:1.35,ease:"expo.inOut"},.1)
      .fromTo(img,{xPercent:26*dir,scale:1.16},{xPercent:0,scale:1,duration:1.6,ease:"expo.inOut"},.1)
      .to(old,{xPercent:-14*dir,duration:1.35,ease:"expo.inOut"},.1)
      .add(settleIn(to,0),.95);
    plan()};
  ths.forEach((t,k)=>t.addEventListener("click",()=>go(k)));$(".prev",scene).addEventListener("click",()=>go(at-1,-1));$(".next",scene).addEventListener("click",()=>go(at+1,1));
  hold.hidden=!move;hold.addEventListener("click",()=>{held=!held;hold.setAttribute("aria-pressed",held);hold.setAttribute("aria-label",held?"Play the slides":"Pause the slides");plan()});
  scene.addEventListener("focusin",e=>{reading=e.target.matches(":focus-visible");plan()});scene.addEventListener("focusout",()=>{reading=false;plan()});
  document.addEventListener("visibilitychange",plan);new IntersectionObserver(e=>{seen=e[0].isIntersecting;plan()},{threshold:.3}).observe(scene);
  let x0=0,y0=0;scene.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  scene.addEventListener("touchend",e=>{const t=e.changedTouches[0],d=t.clientX-x0;if(Math.abs(d)>50&&Math.abs(d)>Math.abs(t.clientY-y0)*1.4)go(at+(d<0?1:-1),d<0?1:-1)},{passive:true});
  /* fetch the other large photos once the page itself is ready */
  const fetchAll=()=>$$(".pic img",scene).forEach(i=>{i.loading="eager";if(i.decode)i.decode().catch(()=>{})});document.readyState==="complete"?fetchAll():addEventListener("load",fetchAll);
}

/* on the way down: photo bands drift, figures count up */
if(move){
  $$(".wide img").forEach(i=>gsap.fromTo(i,{yPercent:-19},{yPercent:0,ease:"none",scrollTrigger:{trigger:i.parentNode,start:"top bottom",end:"bottom top",scrub:true}}));
  if(scene)gsap.to($$(".slide .copy",scene),{autoAlpha:0,ease:"none",scrollTrigger:{trigger:scene,start:"25% top",end:"75% top",scrub:true}});
  $$("[data-n]").forEach(d=>{const n=+d.dataset.n,c={v:0};ScrollTrigger.create({trigger:d,start:"top 92%",once:true,onEnter:()=>gsap.to(c,{v:n,duration:1.6,ease:"power2.out",onUpdate:()=>d.textContent=Math.round(c.v)+"+"})})});
  if(matchMedia("(hover:hover) and (pointer:fine)").matches){
    const b=document.createElement("div");b.className="ball";b.setAttribute("aria-hidden","true");document.body.append(b);
    const x=gsap.quickTo(b,"x",{duration:.45,ease:"power3"}),y=gsap.quickTo(b,"y",{duration:.45,ease:"power3"}),s=gsap.quickTo(b,"scale",{duration:.4,ease:"power3"});
    addEventListener("pointermove",e=>{b.style.opacity=1;x(e.clientX);y(e.clientY);s(e.target.closest("a,button,input,select,textarea")?.45:1)},{passive:true});
    document.documentElement.addEventListener("pointerleave",()=>b.style.opacity=0);
  }
}

/* project filter; the address can ask for one kind, e.g. projects/#Commercial */
const fb=$$(".filters button"),pick=f=>{fb.forEach(x=>x.setAttribute("aria-pressed",x.dataset.f===f));$$(".grid a").forEach(a=>a.hidden=!!f&&a.dataset.c!==f);if(move)ScrollTrigger.refresh()};
fb.forEach(b=>b.addEventListener("click",()=>pick(b.dataset.f)));
if(fb.length){const f=location.hash.slice(1);if(fb.some(b=>b.dataset.f===f))pick(f)}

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

/* consultation form: send.php emails the request. If that fails, the visitor gets it ready to send by WhatsApp or email, so it is never lost. */
const f=$("#enquiry"),done=$("#done");
if(f){
  let busy=false;f.noValidate=true;
  const like=JSON.parse($("#projects").textContent)[new URLSearchParams(location.search).get("about")],button=$("[type=submit]",f),v=id=>$("#"+id).value.trim();
  if(like){const l=$(".like",f);l.textContent="You liked "+like+". We will have it in front of us when we call.";l.hidden=false;f.elements.liked.value=like}
  const say=(title,text,links)=>{
    const b=document.createElement("b"),p=document.createElement("p"),row=document.createElement("div");b.textContent=title;p.textContent=text;
    links.forEach(([t,h],k)=>{const a=document.createElement("a");a.className=k?"pill":"pill fill";a.style.paddingLeft="26px";a.href=h;a.textContent=t;if(h.startsWith("http")){a.target="_blank";a.rel="noopener"}row.append(a)});
    done.replaceChildren(b,p,row);done.hidden=false;done.focus({preventScroll:true});if(done.getBoundingClientRect().bottom>innerHeight-80)done.scrollIntoView({block:"center",behavior:"smooth"})};
  const chat=t=>`https://wa.me/${f.dataset.wa}?text=`+encodeURIComponent(t);
  f.addEventListener("submit",async e=>{
    e.preventDefault();if(busy)return;
    const ok=f.checkValidity();f.classList.toggle("bad",!ok);$(".err",f).hidden=ok;if(!ok){$(":invalid",f).focus();return}
    busy=true;button.setAttribute("aria-busy",true);done.hidden=true;let sent=false;
    try{const r=await fetch(f.action,{method:"POST",body:new FormData(f),headers:{Accept:"application/json"},signal:AbortSignal.timeout?AbortSignal.timeout(20000):undefined});sent=r.ok&&(await r.json()).ok===true}catch(_){}
    busy=false;button.removeAttribute("aria-busy");
    if(sent){say("Thank you, "+v("name")+".","Your request is with our team and we will call you soon. If you need a faster answer, message us.",[["Open WhatsApp",chat("Hello Sada Alrayan, I just sent a request on your website. My name is "+v("name")+".")]]);["name","phone","msg"].forEach(i=>$("#"+i).value="");return}
    const text=`Consultation request from the website\nName: ${v("name")}\nPhone: ${v("phone")}\nProject: ${v("type")}${like?"\nLiked: "+like:""}${v("msg")?"\n\n"+v("msg"):""}`;
    say("One more step","We could not send it from here. Your request is written and ready: choose how to send it.",[["Send on WhatsApp",chat(text)],["Send by email",`mailto:${f.dataset.mail}?subject=`+encodeURIComponent("Consultation request: "+v("type"))+"&body="+encodeURIComponent(text)]]);
  });
}
}
