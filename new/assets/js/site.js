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

/* the entrance. Scrolling is walking: the wall comes closer and passes, the room behind it grows more slowly because it is further away */
const enter=$(".enter");
if(enter&&!move)enter.style.height="auto";
else if(enter){
  const stick=$(".stick",enter),wall=$(".wall",enter),room=$(".room",enter),img=$("img",room),say=$(".say",enter),st={t:0},far=.68;
  let W,H,cx,cy,near,door,pic,o;
  const walk=()=>{
    const e=st.t*st.t,k=1+(near-1)*e,edge=(v,c,max)=>Math.min(max,Math.max(0,c+(v-c)*k)),l=edge(door.l,cx,W),r=edge(door.r,cx,W),t=edge(door.t,cy,H),b=edge(door.b,cy,H);
    /* the room grows more slowly than the wall, but always fills the doorway */
    const need=Math.max((o[0]-l)/(o[0]-pic.l),(r-o[0])/(pic.l+pic.w-o[0]),(o[1]-t)/(o[1]-pic.t),(b-o[1])/(pic.t+pic.h-o[1])),s=Math.max(far+(1.06-far)*Math.sin(st.t*Math.PI/2),need*1.03);
    wall.style.transform=`scale(${k})`;wall.style.visibility=st.t>=1?"hidden":"";room.style.transform=`scale(${s})`};
  const measure=()=>{
    W=stick.clientWidth;H=stick.clientHeight;const j=$(".jamb",wall).offsetWidth,up=W<H;
    door={l:$(".l",wall).offsetWidth,r:$(".r",wall).offsetLeft,t:$(".t",wall).offsetHeight,b:$(".l",wall).offsetHeight};
    [cx,cy]=getComputedStyle(wall).transformOrigin.split(" ").map(parseFloat);
    /* how close the wall must come before the doorway is wider and taller than the screen */
    near=1.03*Math.max(cx/(cx-door.l-j),(W-cx)/(door.r-cx),cy/(cy-door.t-j),(H-cy)/(door.b-cy));
    /* the whole photo, a little larger than the screen, set further back at first */
    const w=Math.max(W,H*4/3)*1.03,h=w*.75;pic={l:(W-w)*(up?.58:.5),t:(H-h)*.5,w,h};o=up?[W*.5,H]:[W,H*.56];
    Object.assign(img.style,{position:"absolute",maxWidth:"none",width:w+"px",height:h+"px",left:pic.l+"px",top:pic.t+"px"});room.style.transformOrigin=o[0]+"px "+o[1]+"px";walk()};
  measure();ScrollTrigger.addEventListener("refreshInit",measure);
  gsap.fromTo([...$$("h1,p,.acts",say)],{y:26,opacity:0},{y:0,opacity:1,duration:1.2,stagger:.1,delay:.15,ease:"expo.out"});
  gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:enter,start:"top top",end:"bottom bottom",scrub:.5,invalidateOnRefresh:true}})
    .to(st,{t:1,duration:.74,onUpdate:walk},0)
    .fromTo(say,{autoAlpha:1,x:0},{autoAlpha:0,x:()=>-innerWidth*.12,duration:.24,immediateRender:false},.02)
    .fromTo($(".in",enter),{autoAlpha:0},{autoAlpha:1,duration:.1},.74)
    .to({},{duration:.14});
  /* looking around: the room shifts a little behind the doorway */
  if(matchMedia("(hover:hover)").matches){const x=gsap.quickTo(img,"x",{duration:1.2,ease:"power3"}),y=gsap.quickTo(img,"y",{duration:1.2,ease:"power3"});
    enter.addEventListener("pointermove",e=>{x((.5-e.clientX/innerWidth)*innerWidth*.014);y((.5-e.clientY/innerHeight)*innerHeight*.014)})}
}
if(move)$$(".hall .door img").forEach(m=>gsap.fromTo(m,{yPercent:-5.5},{yPercent:0,ease:"none",scrollTrigger:{trigger:m.closest(".hall"),start:"top bottom",end:"bottom top",scrub:true}}));

/* opening a project: the photo you click becomes the top of its page, in browsers that can do it */
$$(".doors a,.grid a,.next h2 a,.enter .in").forEach(a=>a.addEventListener("click",()=>{const r=a.matches(".in")?$(".enter .room"):a.closest(".next")?$(".next .door"):$(".room",a);$$(".case .room").forEach(x=>x.style.viewTransitionName="none");if(r)r.style.viewTransitionName="room"}));
addEventListener("pageshow",e=>{if(e.persisted)$$(".room,.door").forEach(r=>r.style.viewTransitionName="")});

/* project filter */
const fb=$$(".filters button");
fb.forEach(b=>b.addEventListener("click",()=>{fb.forEach(x=>x.setAttribute("aria-pressed",x===b));const f=b.dataset.f;$$(".grid a").forEach(a=>a.hidden=!!f&&a.dataset.c!==f);if(move)ScrollTrigger.refresh()}));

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
