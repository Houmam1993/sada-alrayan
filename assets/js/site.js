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

/* header: clear over a full-screen photo, white after it, tucked away while reading down */
const head=$(".top"),over=$(".hero")||$(".phero");let last=scrollY;
const onScroll=()=>{const y=scrollY;head.classList.toggle("solid",!over||y>over.offsetHeight-90);if(Math.abs(y-last)>6){head.classList.toggle("hide",y>last&&y>innerHeight*.5);last=y}};
addEventListener("scroll",onScroll,{passive:true});onScroll();
const burger=$(".burger"),menu=o=>{root.classList.toggle("menu",o);burger.setAttribute("aria-expanded",o);if(lenis)o?lenis.stop():lenis.start()};
burger.addEventListener("click",()=>menu(!root.classList.contains("menu")));
addEventListener("keydown",e=>{if(e.key==="Escape"&&root.classList.contains("menu"))menu(false)});

/* hero and project openers: the drawing appears, the finished room slides in to rest, scrolling completes it */
const box=$(".hero,.phero");
if(box){
  const s=make($("[data-seam] .cut",box)),home=box.classList.contains("hero"),rest=()=>home?(small.matches?.72:.63):(small.matches?.6:.5);
  const st={in:0,p:0,mx:0},draw=()=>{const r=s.at(rest()+st.mx);s.set((1+(r-1)*st.in)*(1-st.p))};
  if(move){
    gsap.to(st,{in:1,duration:1.9,delay:.35,ease:"expo.inOut",onUpdate:draw});
    gsap.from($(".under",box),{opacity:0,duration:1.1,ease:"power1.out"});
    if(home)gsap.from(".hero h1 span,.hero .copy p,.hero .copy .btn",{y:46,opacity:0,duration:1.2,stagger:.09,delay:.2,ease:"expo.out"});
    else gsap.from(".phero h1",{y:60,opacity:0,duration:1.3,delay:.4,ease:"expo.out"});
    const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:box,start:"top top",end:"bottom bottom",scrub:.6}});
    tl.to(st,{p:1,duration:.86,ease:"sine.inOut",onUpdate:draw},0).to({},{duration:.14});
    if(home)tl.to(".hero .copy",{yPercent:-30,opacity:0,duration:.42,ease:"power1.in"},.04).to(".hero .tint",{opacity:.12,duration:.5},.2);
    if(matchMedia("(hover:hover) and (pointer:fine)").matches)box.addEventListener("pointermove",e=>gsap.to(st,{mx:(e.clientX/innerWidth-.5)*.09,duration:1.2,ease:"power3.out",overwrite:"auto",onUpdate:draw}));
  }else{st.in=1}
  draw();addEventListener("resize",()=>{s.measure();draw()});
}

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
