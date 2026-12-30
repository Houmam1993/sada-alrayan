/* The admin panel. The server sends the content and a description of every field; this file draws the forms from them. */
"use strict";
{
const D=JSON.parse(document.getElementById("data").textContent),S=D.schema,P=D.photos;
let C=D.content,version=D.version,dirty=false,leads=D.leads,here="leads",people=D.people,photoNames=D.order;
const page=document.getElementById("page"),nav=document.getElementById("nav"),state=document.getElementById("state"),bPub=document.getElementById("publish"),bPre=document.getElementById("preview");

/* ---------- helpers ---------- */
const h=(tag,props={},...kids)=>{
  const el=document.createElement(tag);
  for(const [k,v] of Object.entries(props)){
    if(v===null||v===undefined||v===false)continue;
    if(k.startsWith("on"))el.addEventListener(k.slice(2),v);else if(k in el&&k!=="list"&&k!=="style")el[k]=v;else el.setAttribute(k,v===true?"":v)}
  el.append(...kids.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return el};
const svg=(html,box,cls)=>{const t=document.createElement("template");t.innerHTML=`<svg viewBox="${box}" class="${cls||""}" aria-hidden="true">${html}</svg>`;return t.content.firstChild};
const at=(o,path)=>path.split(".").reduce((x,k)=>x==null?x:x[k],o);
const fieldAt=path=>path.split(".").reduce((f,k)=>f.kind==="group"?f.fields[k]:f.kind==="list"?{kind:"group",fields:f.fields}:f,S);
const thumb=id=>P[id]?`../${P[id].dir}/${id}-s.webp`:"";
let ids=0;const uid=()=>"f"+(++ids);
const touch=()=>{dirty=true;say("Changes not published yet","wait")};
const say=(t,cls="")=>{state.textContent=t;state.className=cls;bPub.disabled=!dirty};
addEventListener("beforeunload",e=>{if(dirty)e.preventDefault()});

const api=async(what,body)=>{
  const form=body instanceof FormData;let r,j;
  try{r=await fetch("./?do="+what,{method:"POST",headers:{"X-CSRF":D.csrf,...(form?{}:{"Content-Type":"application/json"})},body:form?body:JSON.stringify(body||{})})}
  catch{throw new Error("No connection. Check your internet and try again. Your changes are still here.")}
  try{j=await r.json()}catch{throw new Error("The server gave no clear answer. Please try again. Your changes are still here.")}
  if(j.bad)return j;
  if(!r.ok)throw new Error(j.error||"Something went wrong. Please try again.");
  return j};

const box=(title,...kids)=>{
  const d=h("dialog",{"aria-label":title},h("div",{className:"head"},h("h2",{},title),h("button",{type:"button",className:"x","aria-label":"Close",onclick:()=>d.close()},"×")),...kids);
  d.addEventListener("close",()=>d.remove());d.addEventListener("click",e=>{if(e.target===d)d.close()});document.body.append(d);d.showModal();return d};
const tell=(title,text)=>{const d=box(title,h("p",{},text),h("div",{className:"acts"},h("button",{type:"button",className:"main",onclick:()=>d.close()},"OK")));d.classList.add("small")};
const ask=(title,text,yes)=>new Promise(ok=>{let v=false;
  const d=box(title,h("p",{},text),h("div",{className:"acts"},h("button",{type:"button",onclick:()=>d.close()},"Cancel"),h("button",{type:"button",className:"main",onclick:()=>{v=true;d.close()}},yes)));
  d.classList.add("small");d.addEventListener("close",()=>ok(v))});
const oops=e=>tell("That did not work",e.message);

/* ---------- photos ---------- */
/* Large photos are made smaller here first, so uploading from a phone is quick. */
const shrink=async file=>{
  let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:"from-image"})}catch{throw new Error(`"${file.name}" cannot be opened here. Please save it as JPG or PNG and try again.`)}
  const k=Math.min(1,2400/bmp.width,4200/bmp.height),c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(bmp,0,0,c.width,c.height);bmp.close();
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("This photo could not be prepared.")),"image/jpeg",.92))};
const upload=async(files,note)=>{
  const done=[],wrong=[];let k=0;
  for(const f of files){note(`Uploading ${++k} of ${files.length}…`);
    try{const fd=new FormData();fd.append("photo",await shrink(f),f.name.replace(/\.[^.]*$/,"")+".jpg");const r=await api("upload",fd);Object.assign(P,r.photos);const id=Object.keys(r.photos)[0];photoNames.unshift(id);done.push(id)}catch(e){wrong.push(e.message)}}
  note("");if(wrong.length)tell(done.length?"Some photos were not uploaded":"The photo was not uploaded",[...new Set(wrong)].join(" "));return done};
const uploader=(many,after,text)=>{
  const note=h("span",{className:"note",role:"status"}),inp=h("input",{type:"file",accept:"image/*",multiple:many,className:"file",onchange:async()=>{const f=[...inp.files];if(!f.length)return;b.disabled=true;const r=await upload(f,t=>note.textContent=t);b.disabled=false;inp.value="";if(r.length)after(r)}}),
    b=h("button",{type:"button",className:"main",onclick:()=>inp.click()},text||(many?"Upload photos":"Upload a photo"));
  return h("div",{className:"up"},b,inp,note)};
const pick=(many,has,done)=>{
  const chosen=new Set(),grid=h("div",{className:"pics"}),ok=h("button",{type:"button",className:"main",disabled:true,onclick:()=>{d.close();done([...chosen])}},"Add photos");
  const draw=()=>grid.replaceChildren(...photoNames.filter(id=>P[id]).map(id=>{
    const used=has.includes(id),b=h("button",{type:"button",disabled:many&&used,"aria-pressed":chosen.has(id)?"true":"false","aria-label":"Photo "+(P[id].name||id)+(used?", already used here":""),onclick:()=>{
      if(!many){d.close();done([id]);return}
      chosen.has(id)?chosen.delete(id):chosen.add(id);b.setAttribute("aria-pressed",chosen.has(id));ok.disabled=!chosen.size;ok.textContent=chosen.size?`Add ${chosen.size} photo${chosen.size>1?"s":""}`:"Add photos"}},h("img",{src:thumb(id),alt:"",loading:"lazy"}));return b}));
  const d=box(many?"Choose photos":"Choose a photo",uploader(many,r=>{if(many){r.forEach(x=>chosen.add(x));draw();ok.disabled=false;ok.textContent=`Add ${chosen.size} photo${chosen.size>1?"s":""}`}else{d.close();done(r)}}),grid,many&&h("div",{className:"acts foot"},ok));d.classList.add("big");draw()};

/* ---------- fields ---------- */
const wrap=(f,path,input,extra)=>{
  const id=uid(),hid=f.help?id+"h":null;input.id=id;if(hid)input.setAttribute("aria-describedby",hid);
  return h("div",{className:"field","data-at":path},h("label",{htmlFor:id},f.label),input,extra,f.help&&h("small",{id:hid},f.help))};
const plain=(f,path,...kids)=>h("div",{className:"field",role:"group","aria-label":f.label,"data-at":path},h("span",{className:"lab"},f.label),...kids,f.help&&h("small",{},f.help));
const grow=t=>{t.style.height="auto";t.style.height=t.scrollHeight+2+"px"};
const projects=()=>C.projects.filter(p=>p.id);
const options=(sel,list,value)=>{sel.append(...list.map(([v,t])=>h("option",{value:v,selected:v===value},t)));if(!list.some(([v])=>v===value))sel.value=list.length?list[0][0]:"";return sel};
const kinds={
  text:(f,o,k,path,on)=>wrap(f,path,h("input",{type:"text",value:o[k]??"",maxLength:f.max,required:!!f.need,oninput:e=>{o[k]=e.target.value;touch();on(k)}})),
  email:(f,o,k,path)=>wrap(f,path,h("input",{type:"email",value:o[k]??"",maxLength:120,oninput:e=>{o[k]=e.target.value.trim();touch()}})),
  url:(f,o,k,path)=>wrap(f,path,h("input",{type:"url",value:o[k]??"",maxLength:300,placeholder:"https://",oninput:e=>{o[k]=e.target.value.trim();touch()}})),
  area:(f,o,k,path)=>wrap(f,path,h("textarea",{value:o[k]??"",maxLength:f.max,rows:2,required:!!f.need,oninput:e=>{o[k]=e.target.value;grow(e.target);touch()}})),
  lines:(f,o,k,path)=>wrap(f,path,h("textarea",{value:(o[k]||[]).join("\n"),rows:4,oninput:e=>{o[k]=e.target.value.split("\n").map(x=>x.trim()).filter(Boolean);grow(e.target);touch()}})),
  toggle:(f,o,k,path,on)=>{const id=uid();return h("div",{className:"field toggle","data-at":path},h("input",{type:"checkbox",role:"switch",id,checked:!!o[k],onchange:e=>{o[k]=e.target.checked;touch();on(k)}}),h("label",{htmlFor:id},f.label),f.help&&h("small",{},f.help))},
  choice:(f,o,k,path)=>{
    const s=options(h("select",{onchange:e=>{o[k]=e.target.value;touch();show()}}),Object.entries(f.options),o[k]),ic=h("span",{className:"icon"}),show=()=>D.icons[o[k]]&&f.options.lamp&&ic.replaceChildren(svg(D.icons[o[k]],"0 0 48 48"));
    if(!(o[k] in f.options))o[k]=s.value;show();return wrap(f,path,s,f.options.lamp?ic:null)},
  project:(f,o,k,path,on)=>wrap(f,path,options(h("select",{onchange:e=>{o[k]=e.target.value;touch();on(k)}}),[["",f.need?"Choose a project":"No button"],...projects().map(p=>[p.id,p.title+", "+p.location+(p.show?"":" (hidden)")])],o[k])),
  link:(f,o,k,path)=>wrap(f,path,options(h("select",{onchange:e=>{o[k]=e.target.value;touch()}}),[["projects","All projects"],["projects:Residential","Residential projects"],["projects:Commercial","Commercial projects"],["services","Services page"],["about","About page"],["contact","Contact page"],...projects().map(p=>["project:"+p.id,"Project: "+p.title])],o[k])),
  id:()=>null,
  photo:(f,o,k,path,on)=>{
    const slot=h("div",{className:"photo"}),draw=()=>slot.replaceChildren(P[o[k]]?h("img",{src:thumb(o[k]),alt:""}):h("span",{className:"none"},"No photo"),h("div",{className:"acts"},
      h("button",{type:"button",onclick:()=>pick(false,[],([id])=>{o[k]=id;touch();draw();on(k)})},P[o[k]]?"Change photo":"Choose a photo"),!f.need&&P[o[k]]&&h("button",{type:"button",className:"soft",onclick:()=>{o[k]="";touch();draw();on(k)}},"Remove")));
    draw();return plain(f,path,slot)},
  focus:(f,o,k,path)=>{
    const id=o[f.of];if(!P[id])return null;
    const dot=h("i"),pos=()=>(o[k]||"50% 50%").split(" ").map(x=>parseInt(x)),set=(x,y)=>{const c=n=>Math.max(0,Math.min(100,Math.round(n)));o[k]=`${c(x)}% ${c(y)}%`;put();touch()},put=()=>{const [x,y]=pos();dot.style.left=x+"%";dot.style.top=y+"%";b.setAttribute("aria-label",`${f.label}: ${x}% from the left, ${y}% from the top. Use the arrow keys to move it.`)};
    const b=h("button",{type:"button",className:"focus",onclick:e=>{if(!e.detail)return;const r=b.getBoundingClientRect();set((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)},onkeydown:e=>{const m={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(m){e.preventDefault();const [x,y]=pos();set(x+m[0],y+m[1])}}},h("img",{src:thumb(id),alt:""}),dot);
    put();return plain(f,path,b)},
  photos:(f,o,k,path,on)=>{
    const grid=h("div",{className:"pics own"}),move=(i,d)=>{const a=o[k];[a[i],a[i+d]]=[a[i+d],a[i]];touch();draw();const b=grid.children[i+d]?.querySelectorAll("button")[d<0?0:1];(b&&!b.disabled?b:grid.children[i+d]?.querySelector("button:not(:disabled)"))?.focus();on(k)};
    const draw=()=>grid.replaceChildren(...o[k].map((id,i)=>h("figure",{},h("img",{src:thumb(id),alt:"",loading:"lazy"}),i===0&&h("b",{},"Cover"),h("figcaption",{},
      h("button",{type:"button",disabled:!i,"aria-label":`Move photo ${i+1} earlier`,onclick:()=>move(i,-1)},"←"),h("button",{type:"button",disabled:i===o[k].length-1,"aria-label":`Move photo ${i+1} later`,onclick:()=>move(i,1)},"→"),
      h("button",{type:"button","aria-label":`Remove photo ${i+1}`,onclick:()=>{o[k].splice(i,1);touch();draw();on(k)}},"×")))));
    o[k]=o[k]||[];draw();
    return plain(f,path,grid,h("div",{className:"acts"},h("button",{type:"button",onclick:()=>pick(true,o[k],r=>{o[k].push(...r.filter(x=>!o[k].includes(x)));touch();draw();on(k)})},"Add photos")))},
  map:(f,o,k,path)=>{
    const m=o[k]=o[k]||{show:false,x:300,y:300,label:"",side:"right"},area=h("div",{className:"mapbox"});
    const draw=()=>{area.hidden=!m.show;const r=m.side==="right",s=svg(`<polygon points="${D.land}"/>`+C.projects.filter(p=>p!==o&&p.map&&p.map.show).map(p=>`<circle class="o" cx="${+p.map.x}" cy="${+p.map.y}" r="5"/>`).join("")+`<circle class="me" cx="${+m.x}" cy="${+m.y}" r="9"/><text x="${+m.x+(r?16:-16)}" y="${+m.y+6}"${r?"":' text-anchor="end"'}></text>`,"0 0 640 590");
      s.querySelector("text").textContent=m.label;spot.replaceChildren(s)};
    const go=(x,y)=>{m.x=Math.max(10,Math.min(630,Math.round(x)));m.y=Math.max(10,Math.min(580,Math.round(y)));touch();draw()};
    const spot=h("button",{type:"button",className:"map","aria-label":"Map. Click the place of the project, or use the arrow keys.",onclick:e=>{if(!e.detail)return;const r=spot.firstChild.getBoundingClientRect();go((e.clientX-r.left)/r.width*640,(e.clientY-r.top)/r.height*590)},onkeydown:e=>{const a={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];if(a){e.preventDefault();go(m.x+a[0],m.y+a[1])}}});
    const name=h("input",{type:"text",maxLength:40,id:uid(),value:m.label,oninput:e=>{m.label=e.target.value;touch();draw()}}),side=options(h("select",{id:uid(),onchange:e=>{m.side=e.target.value;touch();draw()}}),[["right","Right of the dot"],["left","Left of the dot"]],m.side),tid=uid();
    area.append(h("small",{},"Click the map to move the dot. The coast is the diagonal edge: Sharjah is at the top right, Jumeirah Islands at the bottom left."),spot,h("div",{className:"pair"},h("div",{className:"field"},h("label",{htmlFor:name.id},"Name on the map"),name),h("div",{className:"field"},h("label",{htmlFor:side.id},"Where the name goes"),side)));
    draw();return h("div",{className:"field","data-at":path},h("div",{className:"toggle"},h("input",{type:"checkbox",role:"switch",id:tid,checked:m.show,onchange:e=>{m.show=e.target.checked;if(m.show&&!m.x&&!m.y){m.x=300;m.y=350}if(m.show&&!m.label){m.label=(o.location||"").split(",")[0];name.value=m.label}touch();draw()}}),h("label",{htmlFor:tid},"Show on the map")),area)},
  group:(f,o,k,path)=>{o[k]=o[k]||{};return h("fieldset",{},f.label&&h("legend",{},f.label),fields(f,o[k],path))},
  list:(f,o,k,path)=>{
    const rows=h("div",{className:"rows"}),a=o[k]=o[k]||[];
    const name=x=>{let t=x[f.name]||"";if(f.name==="project"){const p=C.projects.find(p=>p.id===t);t=p?p.title+", "+p.location:""}return t||"New "+f.one};
    const pic=x=>{const p=x.photo||(x.photos||[])[0]||(x.project&&(C.projects.find(p=>p.id===x.project)||{photos:[]}).photos[0]);return p&&P[p]?h("img",{src:thumb(p),alt:"",loading:"lazy"}):f.fields.photo||f.fields.photos?h("span",{className:"none"}):null};
    const row=(x,i)=>{
      const sum=h("summary"),title=()=>{const im=pic(x);sum.replaceChildren(...[im,h("span",{},name(x),x.show===false?h("em",{},"Hidden"):"",x.location?h("i",{},x.location):"")].filter(Boolean))};title();
      const body=h("div",{className:"inside"}),fill=()=>{body.replaceChildren(...fields({fields:f.fields},x,path+"."+i,key=>{title();if(key==="photo"&&f.fields.focus){x.focus="50% 50%";fill();ready(body)}}),
        h("div",{className:"acts end"},h("button",{type:"button",className:"danger",disabled:a.length<=f.min,onclick:async()=>{if(await ask(`Remove this ${f.one}?`,`"${name(x)}" is removed from this list. The website changes when you publish.`,"Remove")){a.splice(a.indexOf(x),1);touch();draw()}}},"Remove this "+f.one)))};
      const d=h("details",{"data-at":path+"."+i,ontoggle:()=>{if(d.open&&!body.firstChild){fill();ready(body)}}},sum,body);d.fill=()=>{if(!body.firstChild)fill()};
      const go=n=>{a.splice(i,1);a.splice(i+n,0,x);touch();draw();const b=rows.children[i+n].querySelectorAll(".mv button");(b[n<0?0:1].disabled?b[n<0?1:0]:b[n<0?0:1]).focus()};
      return h("div",{className:"row"},d,h("div",{className:"mv"},h("button",{type:"button",disabled:!i,"aria-label":`Move ${name(x)} up`,onclick:()=>go(-1)},"↑"),h("button",{type:"button",disabled:i===a.length-1,"aria-label":`Move ${name(x)} down`,onclick:()=>go(1)},"↓")))};
    const add=h("button",{type:"button",className:"add",onclick:()=>{
      const x=blank({kind:"group",fields:f.fields});if("show" in x)x.show=true;
      f.one==="project"&&path==="projects"?a.unshift(x):a.push(x);touch();draw();const d=rows.children[a.indexOf(x)].querySelector("details");d.open=true;d.fill();setTimeout(()=>{d.scrollIntoView({block:"start",behavior:"smooth"});d.querySelector("input[type=text],select")?.focus({preventScroll:true})},60)}},"+ Add a "+f.one);
    const draw=()=>{rows.replaceChildren(...a.map(row));add.hidden=a.length>=f.max};draw();
    return h("div",{className:"list","data-at":path},path==="projects"?[add,rows]:[rows,add])}
};
const blank=f=>f.kind==="group"?Object.fromEntries(Object.entries(f.fields).map(([k,x])=>[k,blank(x)])):({list:[],photos:[],lines:[],toggle:false,focus:"50% 50%",link:"projects",map:{show:false,x:0,y:0,label:"",side:"right"}}[f.kind]??(f.kind==="choice"?Object.keys(f.options)[0]:""));
function fields(f,o,path,on=()=>{}){return Object.entries(f.fields).map(([k,x])=>kinds[x.kind](x,o,k,path?path+"."+k:k,on)).filter(Boolean)}
const ready=el=>el.querySelectorAll("textarea").forEach(grow);

/* ---------- screens ---------- */
const extra={leads:["Leads",leadsScreen],photos:["Photos",photosScreen],history:["History",historyScreen],people:["People",peopleScreen]};
const draw=()=>{
  if(!D.screens[here]&&!extra[here])here="leads";
  nav.replaceChildren(...[["leads","Leads"]].concat(Object.entries(D.screens).map(([k,s])=>[k,s[0]]),Object.entries(extra).filter(([k])=>k!=="leads").map(([k,s])=>[k,k==="people"&&D.me.role!=="owner"?"My account":s[0]])).map(([k,t])=>h("a",{href:"#"+k,"aria-current":k===here?"page":null},t,k==="leads"&&h("b",{id:"count"}))),h("button",{type:"button",onclick:signOut},"Sign out"));
  count();nav.querySelector("[aria-current]")?.scrollIntoView({block:"nearest",inline:"center"});
  if(extra[here]){page.replaceChildren();extra[here][1]();return}
  const s=D.screens[here];
  page.replaceChildren(h("h1",{},s[0]),...s[2].map(([path,title,help],i)=>{
    const f=fieldAt(path),keys=path.split("."),k=keys.pop(),o=keys.length?at(C,keys.join(".")):C;
    const body=h("div",{className:"inside"});let made=false;
    const make=()=>{if(made)return;made=true;body.append(...[f.kind==="group"?fields(f,o[k],path):kinds[f.kind](f,o,k,path,()=>{})].flat())};
    const d=h("details",{className:"part","data-at":path,ontoggle:()=>{if(d.open){make();ready(body)}}},h("summary",{},h("h2",{},title),h("span",{},help)),body);d.fill=make;
    if(i===0){d.open=true;make()}return d}));
  ready(page)};
const route=()=>{if(!dirty)say("");here=location.hash.slice(1)||"leads";draw();page.focus({preventScroll:true});scrollTo(0,0)};
addEventListener("hashchange",route);
let wide=innerWidth;addEventListener("resize",()=>{if(innerWidth!==wide){wide=innerWidth;ready(page)}});

/* opens the place of a problem the server found */
const showProblem=bad=>{
  const [path]=bad[0],k=Object.keys(D.screens).find(k=>D.screens[k][2].some(([p])=>path===p||path.startsWith(p+".")));
  if(here!==k){here=k;history.replaceState(null,"","#"+k)}draw();
  bad.forEach(([p,msg])=>{let cur="",el=null;p.split(".").forEach(x=>{cur=cur?cur+"."+x:x;const n=page.querySelector(`[data-at="${cur}"]`);if(n){if(n.tagName==="DETAILS"){n.open=true;n.fill()}el=n}});
    if(el&&el.dataset.at===p){el.classList.add("bad");const m=h("strong",{className:"why"},msg);el.append(m);el.addEventListener("input",()=>{el.classList.remove("bad");m.remove()},{once:true})}});
  const first=page.querySelector(".bad");ready(page);
  if(first){first.scrollIntoView({block:"center"});first.querySelector("input,textarea,select,button")?.focus({preventScroll:true})}
  say(bad.length===1?"One field needs your attention":bad.length+" fields need your attention","wrong")};

bPub.addEventListener("click",async()=>{
  bPub.disabled=true;bPre.disabled=true;page.inert=true;say("Publishing…");bPub.disabled=true;
  try{
    const r=await api("publish",{content:C,version});
    if(r.bad)showProblem(r.bad);
    else{C=r.content;version=r.version;dirty=false;const y=scrollY,open=[...page.querySelectorAll("details[open]")].map(d=>d.dataset.at);
      if(D.screens[here]){draw();page.querySelectorAll("details.part").forEach(d=>d.open=open.includes(d.dataset.at));open.forEach(p=>{const d=page.querySelector(`details[data-at="${p}"]`);if(d){d.open=true;d.fill()}});ready(page);scrollTo(0,y)}
      say("Published. The website is up to date.","good")}
  }catch(e){say("Changes not published yet","wait");oops(e)}
  page.inert=false;bPre.disabled=false});

bPre.addEventListener("click",async()=>{
  bPre.disabled=true;
  try{
    await api("preview",{content:C});
    let u=(D.screens[here]||["",""])[1];
    if(here==="projects"){const d=[...page.querySelectorAll('[data-at="projects"] details[open]')].pop(),x=d&&C.projects[+d.dataset.at.split(".")[1]];if(x&&x.id&&x.show)u=`projects/${x.id}.html`}
    const fr=h("iframe",{src:`../${u}?preview=1`,title:"Preview of the website"}),stage=h("div",{className:"stage"},fr);
    const b=(t,c)=>h("button",{type:"button","aria-pressed":c?"false":"true",onclick:e=>{stage.classList.toggle("phone",c);tabs.childNodes.forEach(x=>x.setAttribute("aria-pressed",x===e.target))}},t),tabs=h("div",{className:"tabs"},b("Computer",false),b("Phone",true));
    const d=box("Preview",h("p",{className:"quiet"},dirty?"Only you can see this. Visitors see it after you publish.":"This is what visitors see now."),tabs,stage);d.classList.add("full")
  }catch(e){oops(e)}
  bPre.disabled=false});

const signOut=async()=>{if(dirty&&!await ask("Sign out without publishing?","Your changes will be lost.","Sign out"))return;try{await api("sign-out");dirty=false;location.replace("./")}catch(e){oops(e)}};

/* ---------- leads ---------- */
const STATES={new:"New",contacted:"Contacted",won:"Won",closed:"Not going ahead"};
const count=()=>{const n=leads.filter(x=>x.state==="new").length,b=document.getElementById("count");if(b){b.textContent=n||"";b.hidden=!n;b.setAttribute("aria-label",n+" new")}};
const day=t=>new Date(t*1000).toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Dubai"});
const digits=p=>{const d=p.replace(/\D/g,"");return p.trim().startsWith("+")?d:d.startsWith("00")?d.slice(2):d.startsWith("0")?"971"+d.slice(1):d};
let show="",find="",drawLeads=null;
/* looks for new requests when the panel is opened again and every two minutes while it is on the screen; never while a note is being written */
const fresh=async()=>{if(document.hidden)return;try{const r=await api("leads");if(document.activeElement?.closest?.(".lead"))return;const same=JSON.stringify(r.leads)===JSON.stringify(leads);leads=r.leads;count();if(!same&&here==="leads"&&drawLeads)drawLeads()}catch{}};
document.addEventListener("visibilitychange",fresh);setInterval(fresh,120000);
function leadsScreen(){
  const list=h("div",{className:"rows"}),tabs=h("div",{className:"tabs",role:"group","aria-label":"Show leads"}),none=h("p",{className:"empty"}),open=new Set();
  const csv=()=>{const safe=v=>{v=String(v??"");if(/^[=+\-@\t]/.test(v)&&!/^\+?[\d\s()-]+$/.test(v))v="'"+v;return `"${v.replace(/"/g,'""')}"`};
    const text="\ufeff"+[["Date","Name","Phone","Project","Liked","Message","Status","Notes"],...leads.map(x=>[day(x.time),x.name,x.phone,x.type,x.liked,x.message,STATES[x.state],x.note])].map(r=>r.map(safe).join(",")).join("\r\n");
    const a=h("a",{href:URL.createObjectURL(new Blob([text],{type:"text/csv"})),download:"sada-alrayan-leads.csv"});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
  const card=x=>{
    const state=options(h("select",{"aria-label":"Status of "+x.name}),Object.entries(STATES),x.state),note=h("textarea",{value:x.note,rows:2,maxLength:3000,id:uid()}),told=h("span",{className:"note",role:"status"});
    const save=async()=>{told.textContent="Saving…";try{const r=await api("lead",{id:x.id,state:state.value,note:note.value});leads=r.leads;x.state=state.value;x.note=note.value.trim();top();tab();count();told.textContent="Saved"}catch(e){told.textContent="";state.value=x.state;oops(e)}};
    state.addEventListener("change",save);note.addEventListener("input",()=>{grow(note);told.textContent=""});note.addEventListener("change",save);
    const sum=h("summary"),top=()=>sum.replaceChildren(h("span",{},x.name,h("i",{},x.type+" · "+day(x.time))),h("em",{className:"s-"+x.state},STATES[x.state]));top();
    const d=h("details",{className:"lead",open:open.has(x.id),ontoggle:()=>{d.open?open.add(x.id):open.delete(x.id);if(d.open)grow(note)}},sum,h("div",{className:"inside"},
      h("div",{className:"acts"},h("a",{className:"btn main",href:"tel:"+x.phone.replace(/[^\d+]/g,"")},"Call "+x.phone),h("a",{className:"btn",href:"https://wa.me/"+digits(x.phone),target:"_blank",rel:"noopener"},"WhatsApp")),
      x.liked&&h("p",{className:"said"},h("b",{},"Liked"),x.liked),h("p",{className:"said"},h("b",{},"Message"),x.message||"No message"),
      h("div",{className:"pair"},h("div",{className:"field"},h("span",{className:"lab"},"Status"),state)),
      h("div",{className:"field"},h("label",{htmlFor:note.id},"Your notes"),note,h("small",{},"Only people with an account here can see them. They save by themselves.")),told,
      h("div",{className:"acts end"},h("button",{type:"button",className:"danger",onclick:async()=>{if(await ask("Delete this lead?",`The request from ${x.name} is deleted for good. This cannot be undone.`,"Delete"))try{leads=(await api("delete-lead",{id:x.id})).leads;drawLeads();count()}catch(e){oops(e)}}},"Delete this lead"))));
    return h("div",{},d)};
  const tab=()=>tabs.replaceChildren(...[["","All"],...Object.entries(STATES)].map(([k,t])=>h("button",{type:"button","aria-pressed":String(show===k),onclick:()=>{show=k;drawLeads()}},`${t} (${k?leads.filter(x=>x.state===k).length:leads.length})`)));
  drawLeads=()=>{const q=find.toLowerCase(),a=leads.filter(x=>(!show||x.state===show)&&(!q||[x.name,x.phone,x.type,x.liked,x.message,x.note].join(" ").toLowerCase().includes(q)||(/\d{3}/.test(q)&&digits(x.phone).includes(q.replace(/\D/g,"").replace(/^0+/,"")))));
    tab();list.replaceChildren(...a.map(card));none.hidden=!!a.length;none.textContent=leads.length?"No leads match this.":"No requests yet. When someone sends the form on the website, it appears here.";list.querySelectorAll("details[open] textarea").forEach(grow)};
  page.append(h("div",{className:"head"},h("h1",{},"Leads"),h("button",{type:"button",onclick:csv},"Download for Excel")),h("p",{className:"intro"},"Every request sent with the form on the website, newest first."),
    h("input",{type:"search",placeholder:"Search by name, phone or text","aria-label":"Search leads",value:find,oninput:e=>{find=e.target.value;drawLeads()}}),tabs,list,none);drawLeads();fresh()}

/* ---------- photos, history, people ---------- */
function photosScreen(){
  const grid=h("div",{className:"pics"}),show=()=>grid.replaceChildren(...photoNames.filter(id=>P[id]).map(id=>h("figure",{},h("img",{src:thumb(id),alt:P[id].name||"",loading:"lazy"}),h("figcaption",{},h("span",{},`${P[id].w} × ${P[id].h}`),P[id].own&&h("button",{type:"button","aria-label":"Delete this photo",onclick:async()=>{
    if(JSON.stringify(C).includes(`"${id}"`))return tell("This photo is in use","Replace it on the website first, then publish. After that you can delete it here.");
    if(await ask("Delete this photo?","It is removed for good. Older versions in the history will miss it too.","Delete"))try{await api("delete-photo",{id});delete P[id];show()}catch(e){oops(e)}}},"Delete")))));
  page.append(h("h1",{},"Photos"),h("p",{className:"intro"},"Every photo on the website. New ones are resized automatically. To use one, open the page or project and choose it there."),uploader(true,show),grid);show()}

async function historyScreen(){
  const list=h("div",{className:"plain"},h("p",{},"Loading…"));page.append(h("h1",{},"History"),h("p",{className:"intro"},"Every time someone publishes, the website is kept here. You can go back to any version, and going back can be undone too."),list);
  const when=t=>new Date(t*1000).toLocaleString("en-GB",{day:"numeric",month:"long",year:"numeric",hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Dubai"});
  const back=(id,t)=>h("button",{type:"button",onclick:async()=>{
    if(!await ask("Go back to this version?",`The website changes at once to ${t}.`+(dirty?" Your unpublished changes will be lost.":""),"Go back"))return;
    try{const r=await api("restore",{id});C=r.content;version=r.version;dirty=false;say("Done. The website shows the older version.","good");if(here==="history")draw()}catch(e){oops(e)}}},"Go back to this");
  try{const {history:a}=await api("history");if(here!=="history")return;
    list.replaceChildren(...a.map((x,i)=>h("div",{className:"item"},h("div",{},h("b",{},when(x.time)),h("span",{},(x.note.startsWith("restored:")?(x.note==="restored:first"?"Went back to the first version":"Went back to "+when(+x.note.slice(9)))+", by ":"Published by ")+x.who)),i===0?h("em",{},"On the website now"):back(x.id,"the version of "+when(x.time)))),
      h("div",{className:"item"},h("div",{},h("b",{},"The first version"),h("span",{},"The website as it was delivered")),a.length?back("first","the way it was delivered"):h("em",{},"On the website now")))
  }catch(e){list.replaceChildren(h("p",{},e.message))}}

function peopleScreen(){
  const inp=(t,type,auto,help)=>{const id=uid(),i=h("input",{type,id,autocomplete:auto,required:true});return [h("div",{className:"field"},h("label",{htmlFor:id},t),i,help&&h("small",{},help)),i]};
  const hint=`At least ${D.passMin} characters.`,owner=D.me.role==="owner";
  const form=(title,button,ins,send)=>{const b=h("button",{className:"main"},button),f=h("form",{className:"card",onsubmit:async e=>{e.preventDefault();b.disabled=true;try{await send();f.reset()}catch(x){oops(x)}b.disabled=false}},h("h2",{},title),...ins.map(x=>x[0]),b);return f};
  const o=inp("Current password","password","current-password"),n=inp("New password","password","new-password",hint);
  const list=h("div",{className:"plain"}),show=()=>list.replaceChildren(...people.map(u=>h("div",{className:"item"},h("div",{},h("b",{},u.name),h("span",{},u.email+(u.role==="owner"?" · Owner":""))),u.id===D.me.id?h("em",{},"You"):h("div",{className:"acts"},
    h("button",{type:"button",onclick:()=>{const p=inp("New password","password","new-password",hint+" Give it to them privately."),d=box("New password for "+u.name,h("form",{onsubmit:async e=>{e.preventDefault();try{await api("set-password",{id:u.id,new:p[1].value});d.close();tell("Password changed",u.name+" can sign in with the new password.")}catch(x){oops(x)}}},p[0],h("div",{className:"acts"},h("button",{className:"main"},"Save"))));d.classList.add("small")}},"New password"),
    h("button",{type:"button",className:"danger",onclick:async()=>{if(await ask(`Remove ${u.name}?`,"They can no longer sign in. The website does not change.","Remove"))try{people=(await api("remove-person",{id:u.id})).people;show()}catch(e){oops(e)}}},"Remove")))));
  const a=inp("Name","text","off"),m=inp("Email","email","off"),w=inp("Password","password","new-password",hint+" Give it to them privately.");
  page.append(h("h1",{},owner?"People":"My account"),...(owner?[h("p",{className:"intro"},"Everyone here can edit and publish the website. Only the owner can add or remove people."),list,form("Add a person","Add person",[a,m,w],async()=>{people=(await api("add-person",{name:a[1].value,email:m[1].value,new:w[1].value})).people;show();tell("Person added","They can sign in now at "+location.host+"/admin")})]:[]),
    form("Change my password","Change password",[o,n],async()=>{await api("password",{old:o[1].value,new:n[1].value});tell("Password changed","Use the new password next time you sign in.")}));if(owner)show()}

here=location.hash.slice(1)||"leads";draw();say("");
}
