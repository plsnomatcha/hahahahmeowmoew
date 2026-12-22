(()=>{
const f=document.getElementById("field");
const ser=n=>n.nodeType===3?n.data:n.nodeName==="IMG"?n.dataset.ch||"":n.nodeName==="BR"?"\n":[...n.childNodes].map(ser).join("");
const node=c=>{const i=document.createElement("img");i.className="inl";i.dataset.ch=c;i.alt="emoji";i.src=KB_EMO[c.charCodeAt(0)-0xE100]||"";return i};
const parts=t=>t.split(/([\uE100-\uE1FF])/).filter(Boolean).map(x=>/^[\uE100-\uE1FF]$/.test(x)?node(x):document.createTextNode(x));
window.emo={ser,parts};
let last=null;
const read=()=>{const q=getSelection();if(!q.rangeCount||!f.contains(q.anchorNode))return last;
  const r=q.getRangeAt(0),at=(c,o)=>{const x=document.createRange();x.selectNodeContents(f);x.setEnd(c,o);return ser(x.cloneContents()).length};
  return last=[at(r.startContainer,r.startOffset),at(r.endContainer,r.endOffset)]};
const point=p=>{let i=0;for(const n of f.childNodes){const l=ser(n).length;if(p<=l&&n.nodeType===3)return[n,p];if(p<=0)return[f,i];p-=l;i++}return[f,i]};
const select=(a,b)=>{last=[a,b];if(document.activeElement!==f)f.focus({preventScroll:true});const r=document.createRange();r.setStart(...point(a));r.setEnd(...point(b));const q=getSelection();q.removeAllRanges();q.addRange(r)};
Object.defineProperties(f,{
  value:{get:()=>{const v=ser(f);return v==="\n"?"":v},set:v=>{f.replaceChildren(...parts(v));last=null}},
  selectionStart:{get:()=>(read()||[f.value.length])[0]},
  selectionEnd:{get:()=>{const r=read();return r?r[1]:f.value.length}}});
f.setSelectionRange=select;
f.setRangeText=(t,a,b)=>{const v=f.value;f.value=v.slice(0,a)+t+v.slice(b);select(a+t.length,a+t.length)};
document.addEventListener("selectionchange",read);
f.addEventListener("paste",e=>{e.preventDefault();f.setRangeText(e.clipboardData.getData("text/plain"),f.selectionStart,f.selectionEnd);f.dispatchEvent(new Event("input",{bubbles:true}))});
})();
;
const $=id=>document.getElementById(id);
const UNKNOWN="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="#fff"><circle cx="20" cy="15" r="8"/><path d="M4 40c0-10 7-15 16-15s16 5 16 15z"/></svg>');
let s={name:"Alex",color:"#ccd0d9",photo:"",msgs:[{me:0,t:"hey! you up?"},{me:1,t:"yep, making a mockup 😄"},{me:0,t:"tap a bubble to edit it"},{me:1,t:"double tap the background for a new one"}]};
try{const x=JSON.parse(localStorage.getItem("glassmsgr"));if(x&&x.msgs)s=x}catch(e){}
if(s.color==="#8e8ea0")s.color="#ccd0d9";
const save=()=>{try{localStorage.setItem("glassmsgr",JSON.stringify(s))}catch(e){}};
navigator.storage?.persist?.().catch(()=>{});

const THEMES=[
  ["default","Default","#a334fa,#0084ff","#0a7cff"],
  ["mono","Monochrome","#555,#111","#111"],
  ["love","Love","#f5148c,#f5148c","#d4107a"],
  ["tiedye","Tie-Dye","#18dcff,#7158e2,#ff4d9a","#7158e2"],
  ["berry","Berry","#4f00c2,#c2185b","#8e24aa"],
  ["candy","Candy","#ff8ab0,#ff5e62","#ff5c87"],
  ["citrus","Citrus","#ffb300,#ff6f00","#f57c00"],
  ["tropical","Tropical","#ff8a65,#26c6da","#12a5b8"],
  ["aqua","Aqua","#1de9b6,#0091ea","#009fd1"],
  ["forest","Forest","#66bb6a,#1b5e20","#2e9e44"],
  ["rose","Rose","#f06292,#d81b60","#e0407b"],
  ["lavender","Lavender","#b39ddb,#7e57c2","#8e6bd1"]
];
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function retail(){
  const kids=[...$("chat").children];
  kids.forEach((b,i)=>{
    const them=b.classList.contains("them");let next=kids[i+1],prev=kids[i-1];
    if(s.msgs[i]?.stamp){b.classList.remove("gap","joinTop","joinBot");b.querySelector(".mini")?.remove();return}
    if(s.msgs[i+1]?.stamp)next=null;if(s.msgs[i-1]?.stamp)prev=null;
    b.classList.toggle("gap",!!prev&&prev.classList.contains("them")!==them);
    b.querySelector(".mini")?.remove();
    b.classList.toggle("joinTop",!!prev&&prev.classList.contains("them")===them);
    b.classList.toggle("joinBot",!!next&&next.classList.contains("them")===them);
    if(!them||(next&&next.classList.contains("them")))return;
    const m=el("button","mini","");
    m.setAttribute("aria-label","Edit profile");
    m.style.backgroundColor=s.color;
    m.style.backgroundImage=`url("${s.photo||UNKNOWN}")`;
    m.onclick=e=>{e.stopPropagation();editProfile()};
    b.appendChild(m);
  });
}
function bubble(m){
  const b=el("div","msg "+(m.me?"me":"them")),t=el("span","txt",m.t);
  t.contentEditable="true";
  b.appendChild(t);
  b.onclick=e=>{
    e.stopPropagation();
    if(e.target!==b)return;
    t.focus();getSelection().selectAllChildren(t);getSelection().collapseToEnd();
  };
  t.oninput=()=>{m.t=emo.ser(t).replace(/\n$/,"");save()};
  t.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();t.blur()}};
  t.onblur=()=>{
    if(t.innerText.trim())return;
    const i=s.msgs.indexOf(m);if(i<0)return;
    s.msgs.splice(i,1);b.remove();save();retail();
  };
  return b;
}
function soft(g){
  const c=g.split(",").map(h=>{h=h.trim().slice(1);if(h.length===3)h=h.replace(/./g,"$&$&");return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))});
  const avg=[0,1,2].map(i=>c.reduce((t,x)=>t+x[i],0)/c.length);
  return c.map(x=>"#"+x.map((v,i)=>Math.round(avg[i]+(v-avg[i])*.25).toString(16).padStart(2,"0")).join("")).join(",");
}
function render(){
  const a=$("av");
  a.textContent="";
  a.style.backgroundColor=s.color;a.style.backgroundImage=`url("${s.photo||UNKNOWN}")`;
  const th=THEMES.find(t=>t[0]===s.theme)||THEMES[0],ph=$("phone");
  $("active").textContent=s.status??"Active now";
  ph.dataset.t=th[0];ph.style.setProperty("--g",soft(th[2]));ph.style.setProperty("--acc",th[3]);
  $("name").textContent=s.name;
  const c=$("chat");c.textContent="";
  s.msgs.forEach(m=>c.appendChild(bubble(m)));
  retail();
}
function append(me,t){
  const m={me,t};s.msgs.push(m);save();
  $("chat").appendChild(bubble(m));retail();$("chat").scrollTop=1e9;
}

let last={t:0,x:0,y:0};
$("chat").addEventListener("click",e=>{
  if(e.target!==$("chat"))return;
  const now=Date.now();
  if(now-last.t<400&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<40){
    append(0,"text");
    last.t=0;
  }else last={t:now,x:e.clientX,y:e.clientY};
});

const close=()=>{$("sheet").classList.remove("open")};
function open(title){const c=$("card");c.textContent="";c.appendChild(el("h3","",title));$("sheet").classList.remove("mid");$("sheet").classList.add("open");return c}
function row(c,...btns){const r=el("div","row");btns.forEach(([label,fn,cls])=>{const b=el("button",cls||"",label);b.onclick=()=>fn(b);r.appendChild(b)});c.appendChild(r);return r}
$("sheet").onclick=e=>{if(e.target===$("sheet")&&!$("card").querySelector(".rec"))close()};

function editProfile(){
  const c=open("Edit profile");
  let color=s.color,photo=s.photo;
  const n=el("input");n.type="text";n.value=s.name;n.maxLength=30;c.appendChild(n);
  const st=el("input");st.type="text";st.value=s.status??"Active now";st.maxLength=40;st.placeholder="Status (leave empty to hide)";st.setAttribute("aria-label","Status text");c.appendChild(st);
  let theme=s.theme||"default";
  const grid=el("div","themes");c.appendChild(grid);
  THEMES.forEach(([id,label,colors])=>{
    const b=el("button",id===theme?"on":"");b.type="button";
    const dot=el("i");dot.style.background=`linear-gradient(${colors})`;if(id==="love")dot.style.background='url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%20width%3D%22100%22%20height%3D%22100%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%20cx%3D%22.35%22%20cy%3D%22.28%22%20r%3D%22.8%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23ffe3ee%22/%3E%3Cstop%20offset%3D%22.55%22%20stop-color%3D%22%23ffaac8%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23ff86b2%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M50%2090C20%2068%204%2050%204%2030C4%2015%2015%206%2028%206C38%206%2046%2012%2050%2021C54%2012%2062%206%2072%206C85%206%2096%2015%2096%2030C96%2050%2080%2068%2050%2090Z%22%20fill%3D%22url%28%23g%29%22%20opacity%3D%221%22%20transform%3D%22translate%2818%2014%29%20scale%280.42%29%20rotate%28-16%2050%2050%29%22/%3E%3Cpath%20d%3D%22M50%2090C20%2068%204%2050%204%2030C4%2015%2015%206%2028%206C38%206%2046%2012%2050%2021C54%2012%2062%206%2072%206C85%206%2096%2015%2096%2030C96%2050%2080%2068%2050%2090Z%22%20fill%3D%22url%28%23g%29%22%20opacity%3D%221%22%20transform%3D%22translate%2832%2034%29%20scale%280.55%29%20rotate%2812%2050%2050%29%22/%3E%3C/svg%3E") center/cover,#ffe0ec';
    b.append(dot,el("span","",label));
    b.onclick=()=>{theme=id;[...grid.children].forEach(x=>x.classList.toggle("on",x===b))};
    grid.appendChild(b);
  });
  requestAnimationFrame(()=>{const on=grid.querySelector(".on");if(on)grid.scrollLeft=on.offsetLeft-grid.offsetLeft-(grid.clientWidth-on.offsetWidth)/2});
  const f=el("input");f.type="file";f.accept="image/*";f.hidden=true;c.appendChild(f);
  const p=row(c,["Choose photo",()=>f.click()],["Remove photo",()=>{photo="";p.firstChild.textContent="Choose photo"}]);
  f.onchange=()=>{
    const file=f.files[0];if(!file)return;
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const cv=el("canvas");cv.width=cv.height=200;
      const m=Math.min(img.width,img.height);
      cv.getContext("2d").drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,200,200);
      photo=cv.toDataURL("image/jpeg",.85);URL.revokeObjectURL(url);
      p.firstChild.textContent="Photo ready ✓";
    };
    img.src=url;
  };
  row(c,["Cancel",close],["Save",()=>{s.name=n.value.trim()||s.name;s.color=color;s.photo=photo;s.theme=theme;s.status=st.value.trim();save();close();render()},"main"]);
}

$("who").onclick=editProfile;
const tick=()=>{const d=new Date();$("clock").textContent=(d.getHours()%12||12)+":"+String(d.getMinutes()).padStart(2,"0")};
tick();setInterval(tick,10000);
const MOON=$("dnd").innerHTML;
const path=d=>`<path d="${d}"/>`;
const FOCUS=[["Do Not Disturb",MOON],
  ["Heart",path("M12 22C4 16 0 12.5 0 8a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 4.500-4 8-12 14Z")],
  ["Work",path("M8 2h8l1 1v3h5l2 2v13l-2 2H2l-2-2V8l2-2h5V3ZM9.500 4.500V6h5V4.500Z")],
  ["Personal",path("M12 1a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11ZM1 23c0-6 5-9 11-9s11 3 11 9Z")],
  ["Sleep",path("M0 4h3v10h8V7h8a5 5 0 0 1 5 5v9h-3v-3H3v3H0ZM7 7a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z")]];
const focusAt=()=>s.dnd===false?FOCUS.length:(s.focus||0);
const dnd=()=>{const i=focusAt(),e=$("dnd");e.style.display=i<FOCUS.length?"":"none";
  if(i<FOCUS.length){e.innerHTML=FOCUS[i][1];e.setAttribute("aria-label",FOCUS[i][0])}};
dnd();$("when").onclick=()=>{const i=(focusAt()+1)%(FOCUS.length+1);s.dnd=i<FOCUS.length;s.focus=i%FOCUS.length;save();dnd()};
(()=>{
const u=$("unread");
let n=Math.min(16,Math.max(1,parseInt(s.unread)||3));
const show=()=>{u.textContent=n};
show();
u.onclick=()=>{n=n>=16?1:n+1;s.unread=n;save();show();u.style.animation="none";void u.offsetWidth;u.style.animation="bump .2s"};
})();
(()=>{
const bars=[...document.querySelectorAll("#sig rect")],arcs=[...document.querySelectorAll("#wifi path")],fill=$("batfill");
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
let sig=3,wf=3,bat=rnd(55,90),chg=false;
const drawSig=()=>bars.forEach((b,i)=>b.style.opacity=i<sig?1:.3);
const drawWf=()=>arcs.forEach((a,i)=>a.style.opacity=i>=3-wf?1:.3);
const drawBat=()=>{const w=Math.max(1.5,19.5*bat/100);fill.setAttribute("width",w);fill.style.width=w+"px";window.batNow=bat;fill.style.fill=bat>50?"currentColor":batColor()};
const batColor=()=>bat<=20?"#ff3b30":bat<=50?"#ffcc00":"#fff";
const sigLoop=()=>{const r=Math.random();sig=r<.5?2:3;drawSig();setTimeout(sigLoop,rnd(9000,11000))};
const wfLoop=()=>{const r=Math.random();wf=r<.2?2:3;drawWf();setTimeout(wfLoop,rnd(9000,11000))};
const batLoop=()=>{
  if(live||manual){setTimeout(batLoop,5000);return}
  if(chg){bat=Math.min(100,bat+rnd(1,2));if(bat>=100||Math.random()<.05)chg=false}
  else{bat=Math.max(1,bat-1);if((bat<=15&&Math.random()<.5)||Math.random()<.03)chg=true}
  drawBat();setTimeout(batLoop,rnd(2500,6000));
};
let live=false,manual=s.bat!=null;
if(manual){bat=s.bat;chg=false}
const pop=$("batpop"),box=$("batbox"),big=$("batbig"),icon=fill.ownerSVGElement;
const drawBig=()=>{$("batlvl").style.width=bat+"%";$("batlvl").style.background=batColor();$("batnum").textContent=bat+"%";big.setAttribute("aria-valuenow",bat)};
const setBat=v=>{bat=Math.max(1,Math.min(100,Math.round(v)));manual=true;chg=false;s.bat=bat;save();drawBat();drawBig()};
const fromIcon=()=>{const a=icon.getBoundingClientRect(),p=pop.getBoundingClientRect();return`translate(${a.left+a.width/2-p.left-p.width/2}px,${a.top+a.height/2-p.top-p.height/2}px) scale(.1)`};
let closing;
icon.style.cursor="pointer";icon.style.padding="10px";icon.style.margin="-10px";icon.style.boxSizing="content-box";
icon.onclick=()=>{clearTimeout(closing);drawBig();pop.classList.add("open");box.style.transition="none";box.style.transform=fromIcon();void box.offsetWidth;box.style.transition="";box.style.transform="";pop.classList.add("show")};
pop.onclick=e=>{if(e.target!==pop)return;box.style.transform=fromIcon();pop.classList.remove("show");closing=setTimeout(()=>pop.classList.remove("open"),350)};
const drag=e=>{const r=big.getBoundingClientRect();setBat((e.clientX-r.left-11)/(r.width-22)*100)};
big.onpointerdown=e=>{big.setPointerCapture(e.pointerId);drag(e)};
big.onpointermove=e=>{if(big.hasPointerCapture(e.pointerId))drag(e)};
big.onkeydown=e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(d){e.preventDefault();setBat(bat+d)}};
if(navigator.getBattery){navigator.getBattery().then(b=>{live=true;const sync=()=>{if(manual)return;bat=Math.round(b.level*100);chg=b.charging;drawBat()};sync();b.addEventListener("levelchange",sync);b.addEventListener("chargingchange",sync)}).catch(()=>{})}
drawSig();drawWf();drawBat();
setTimeout(sigLoop,10000);setTimeout(wfLoop,7000);setTimeout(batLoop,3000);
})();
const send=()=>{const v=$("field").value.trim();if(v){if(/^[\uE100-\uE1FF]$/.test(v))sendMyEmoji(v.charCodeAt(0)-0xE100);else append(1,v);$("field").value=""}};
$("send").onpointerdown=e=>e.preventDefault();
$("send").onclick=send;
$("field").onkeydown=e=>{if(e.key==="Enter")send()};
render();
;
(()=>{
const isle=$("island"),top_=$("top");
$("phone").appendChild(isle);isle.addEventListener("contextmenu",e=>e.preventDefault());
const ico={phone:'<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2 4.6.8a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1l.8 4.6z"/></svg>',
video:'<svg class="vc" viewBox="0 0 28 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="1.5" y="5.5" width="17" height="13" rx="4"/><path d="m22.5 10.5 4-3v9l-4-3z"/></svg>',
bolt:'<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 10-13h-7z"/></svg>'};
const time=()=>{const t=Math.floor((Date.now()-s.isle.since)/1000);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
const eq=c=>`<span class="eq" style="color:${c}">${"<i></i>".repeat(6)}</span>`;
setInterval(()=>isle.querySelectorAll(".eq i").forEach((b,i)=>b.style.height=3+Math.random()*[9,13,17,16,12,8][i]+"px"),140);
let artColor="#1ed760";
function readColor(){
  if(!s.art)return;const img=new Image();
  img.onload=()=>{const cv=el("canvas");cv.width=cv.height=1;const x=cv.getContext("2d");x.drawImage(img,0,0,1,1);
    const d=[...x.getImageData(0,0,1,1).data].slice(0,3),k=235/Math.max(60,...d);
    artColor=`rgb(${d.map(v=>Math.min(255,Math.round(v*k+25)))})`;
    const q=isle.querySelector(".eq");if(q&&s.isle&&s.isle.type==="music")q.style.color=artColor};
  img.src=s.art;
}
readColor();
const tint=(c,h)=>`<span style="display:flex;gap:5px;align-items:center;color:${c}">${h}</span>`;
let leaving;
function fit(){
  const sys=document.querySelector(".sys"),p=$("phone").getBoundingClientRect();
  const w=Math.max(140,Math.min(174,p.width-200)),edge=p.left+p.width/2+(s.rec?92:w/2+8),left=sys.getBoundingClientRect().left;
  [...sys.children].forEach(c=>{const x=c.getBoundingClientRect(),o=c.classList.contains("gone")?12:0;
    c.classList.toggle("gone",!!(s.isle&&s.isle.type)&&Math.max(left,x.left-o+(c.id?0:10))<edge)});
}
addEventListener("resize",fit);
function draw(){
  const k=s.isle&&s.isle.type;
  $("phone").classList.toggle("split",!!(k&&s.rec));
  play();
  fit();
  clearTimeout(leaving);
  if(!k){if(isle.classList.contains("on")){isle.classList.add("off");leaving=setTimeout(()=>{isle.classList.remove("on","off");isle.innerHTML=""},380)}return}
  isle.classList.remove("off");isle.classList.add("on");
  const t='<span class="t"></span>';
  isle.innerHTML={
    music:(s.art?`<img alt="Album" src="${s.art}">`:'<span class="noart"></span>')+eq(artColor),
    charging:tint("#30d158",ico.bolt)+tint("#fff",'<span class="pct"></span>'),
    call:tint("#30d158",ico.phone+t)+eq("#30d158"),
    video:tint("#30d158",ico.video)+eq("#30d158"),
    record:'<span class="dot"></span>'+tint("#ff453a",t)
  }[k]||"";
  tick();
}
function tick(){
  const t=isle.querySelector(".t"),p=isle.querySelector(".pct");
  if(t&&s.isle)t.textContent=time();
  if(p){const b=window.batNow||s.bat||70;p.textContent=b+"%";p.parentNode.style.color=b<=20?"#ff3b30":b<=50?"#ffcc00":"#fff"}
}
setInterval(tick,500);
const start=type=>{
  const was=s.isle?.type,recording=was==="record"||!!s.rec,now=Date.now();
  if(type==="record"&&was&&was!=="record"){
    if(!s.rec){s.rec={since:now};if(!window.recorder.start())s.rec=null}
  }else if(type&&type!=="record"&&recording){
    s.rec=s.rec||{since:s.isle.since};s.isle={type,since:now};
  }else if(!type&&s.rec){
    s.isle={type:"record",since:s.rec.since};s.rec=null;
  }else{
    s.isle=type?{type,since:now}:null;
    if(was==="record"&&type!=="record")window.recorder.stop();
    if(type==="record"&&was!=="record"&&!window.recorder.start())s.isle=null;
  }
  save();close();draw();
};
const isle2=el("button");isle2.id="isle2";isle2.type="button";isle2.setAttribute("aria-label","Stop recording");isle2.innerHTML='<span class="dot"></span>';$("phone").appendChild(isle2);
isle2.onclick=()=>{s.rec=null;window.recorder.stop();save();draw()};
let ac,dest,song,node,offset=0,began=0;
const audio=()=>{if(!ac){ac=new AudioContext();dest=ac.createMediaStreamDestination()}if(ac.state==="suspended")ac.resume().catch(()=>{});return ac};
function play(){
  const want=s.isle?.type==="music"&&song&&!document.hidden;
  if(want&&!node){node=ac.createBufferSource();node.buffer=song;node.loop=true;node.connect(ac.destination);node.connect(dest);began=ac.currentTime-offset;node.start(0,offset%song.duration)}
  else if(!want&&node){offset=ac.currentTime-began;node.stop();node=null}
}
async function useSong(blob){
  const data=await audio().decodeAudioData(await blob.arrayBuffer());
  if(node){node.stop();node=null}
  song=data;offset=0;play();
}
const songDB=(mode,run)=>new Promise((ok,no)=>{const q=indexedDB.open("glassmsgr-media",1);
  q.onupgradeneeded=()=>q.result.createObjectStore("m");q.onerror=()=>no(q.error);
  q.onsuccess=()=>{const t=q.result.transaction("m",mode),r=run(t.objectStore("m"));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error)}});
window.songTrack=()=>{if(!song)return null;audio();return dest.stream.getAudioTracks()[0].clone()};
addEventListener("pointerdown",()=>{if(ac)audio()},true);
document.addEventListener("visibilitychange",play);
addEventListener("load",()=>songDB("readonly",o=>o.get("song")).then(b=>b&&useSong(b)).catch(()=>{}));
const pickSong=el("input");pickSong.type="file";pickSong.accept="audio/*";pickSong.hidden=true;$("phone").appendChild(pickSong);
pickSong.onchange=()=>{
  const file=pickSong.files[0];if(!file)return;pickSong.value="";
  useSong(file).then(()=>songDB("readwrite",o=>o.put(file,"song"))).catch(()=>alert("Couldn't use that song."));
  close();
};
function askSong(){
  const c=open("Add the song");
  row(c,["Not now",close],["Choose song",()=>pickSong.click(),"main"]);
}
const f=el("input");f.type="file";f.accept="image/*";f.hidden=true;$("phone").appendChild(f);
f.onchange=()=>{
  const file=f.files[0];if(!file)return;
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{
    const cv=el("canvas");cv.width=cv.height=120;const m=Math.min(img.width,img.height);
    cv.getContext("2d").drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,120,120);
    s.art=cv.toDataURL("image/jpeg",.85);URL.revokeObjectURL(url);f.value="";start("music");readColor();askSong();
  };
  img.src=url;
};
if(s.isle?.type==="user"||s.isle?.type==="record")s.isle=null;
s.rec=null;
if(s.lastIsle?.type==="user")delete s.lastIsle;
const snap=()=>({name:s.name,photo:s.photo,color:s.color,status:s.status??"Active now",theme:s.theme||"default",msgs:s.msgs});
const face=u=>{const a=el("span","uav");a.style.backgroundColor=u.color;a.style.backgroundImage=`url("${u.photo||UNKNOWN}")`;return a};
function usersHead(title){
  const c=open("");c.textContent="";c.classList.add("users");
  const h=el("div","uhead");h.appendChild(el("h3","",title));
  c.append(el("span","grab"),h);return [c,h];
}
const btn=(cls,text,label,fn)=>{const b=el("button",cls,text);b.type="button";if(label)b.setAttribute("aria-label",label);b.onclick=fn;return b};
const portrait=u=>{const a=el("span","uav",u.photo?"":(u.name.trim()[Symbol.iterator]().next().value||"").toUpperCase());if(u.photo)a.style.backgroundImage=`url("${u.photo}")`;return a};
function usersSheet(editing){
  if(!s.users){s.users=[snap()];s.uid=0}else s.users[s.uid]=snap();
  if(s.users.length<2)editing=false;
  save();
  const [c,h]=usersHead("Contacts");
  if(s.users.length>1)h.appendChild(btn("ulink",editing?"Done":"Edit",null,()=>usersSheet(!editing)));
  const plus=btn("ulink end icon","","Add contact",addUser);plus.innerHTML=line('<path d="M12 5v14M5 12h14"/>');h.appendChild(plus);
  const list=el("div","ulist");
  s.users.forEach((u,i)=>{
    const r=el("div","urow"),info=el("span","uinfo"),text=el("span");
    text.append(el("b","",u.name),el("small","",u.status||"Contact"));info.appendChild(text);
    if(i===s.uid)info.insertAdjacentHTML("beforeend",line('<path d="m4 12 5 5L20 6"/>'));
    const b=btn("upick","",null,()=>{s.uid=i;Object.assign(s,u,{msgs:u.msgs||[],theme:u.theme||"default"});if(typeof setReply==="function")setReply(null);save();close();render();$("chat").scrollTop=1e9});b.append(portrait(u),info);
    if(editing&&i!==s.uid)r.appendChild(btn("udel","−","Remove "+u.name,()=>{s.users.splice(i,1);if(i<s.uid)s.uid--;save();usersSheet(true)}));
    r.appendChild(b);list.appendChild(r);
  });
  c.append(list,el("p","unote","Tap a contact to open their chat."));
}
function addUser(){
  const [c,h]=usersHead("New Contact");let photo="";
  const n=el("input");n.type="text";n.maxLength=30;n.placeholder="Name";n.setAttribute("aria-label","Name");
  const done=btn("ulink end","Done",null,()=>{const name=n.value.trim();if(!name)return;
    s.users.push({name,photo,color:"#ccd0d9",status:"Active now",theme:"default",msgs:[]});save();usersSheet()});
  done.disabled=true;n.oninput=()=>done.disabled=!n.value.trim();
  n.onkeydown=e=>{if(e.key==="Enter")done.click()};
  h.append(btn("ulink","Cancel",null,()=>usersSheet()),done);
  const f=el("input");f.type="file";f.accept="image/*";f.hidden=true;
  const av=el("span","uav","+"),hint=el("em","","Add Photo");
  const pic=btn("upic","","Choose photo",()=>f.click());pic.append(av,hint);
  f.onchange=()=>{
    const file=f.files[0];if(!file)return;
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{const cv=el("canvas");cv.width=cv.height=200;const m=Math.min(img.width,img.height);
      cv.getContext("2d").drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,200,200);
      photo=cv.toDataURL("image/jpeg",.85);URL.revokeObjectURL(url);av.textContent="";av.style.backgroundImage=`url("${photo}")`;hint.textContent="Change Photo"};
    img.src=url;
  };
  c.append(pic,f,n);
}
const baseOpen=open;
open=t=>{$("card").classList.remove("users");return baseOpen(t)};
const pick=el("div");pick.id="pick";$("phone").appendChild(pick);
const hide=()=>pick.classList.remove("open");
const line=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
[["Music","#ff375f",line('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),()=>{start("music");if(!s.art)f.click();else if(!song)askSong()}],
["Charging","#30d158",ico.bolt,()=>start("charging")],
["Call","#30d158",ico.phone,()=>start("call")],
["Video call","#0a84ff",ico.video,()=>start("video")],
["Screen recording","#ff453a",line('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>'),()=>start("record")],
["User","#8e8e93",line('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/>'),()=>usersSheet()]
].forEach(([label,color,svg,fn])=>{const b=el("button");b.innerHTML=svg;b.style.color=color;b.setAttribute("aria-label",label);b.onclick=()=>{hide();fn()};pick.appendChild(b)});
pick.onclick=e=>{if(e.target===pick)hide()};
const menu=()=>pick.classList.add("open");
let y=null,swiped=false;
[top_,isle,pick].forEach(n=>n.addEventListener("pointerdown",e=>{y=e.clientY;swiped=false}));
isle.style.touchAction=top_.style.touchAction="none";
addEventListener("pointerup",e=>{
  if(y!==null&&e.clientY-y>35){swiped=true;
    if(pick.classList.contains("open"))hide();else if(s.isle){if(s.isle.type!=="record")s.lastIsle=s.isle;start(null)}else menu()}
  else if(y!==null&&y-e.clientY>15){swiped=true;hide();
    if(!s.isle&&s.lastIsle){s.isle=s.lastIsle;save();draw()}}
  y=null});
addEventListener("pointercancel",()=>y=null);
[top_,isle,pick].forEach(n=>n.addEventListener("click",e=>{if(swiped){swiped=false;e.stopPropagation();e.preventDefault()}},true));
isle.onclick=e=>{if(s.isle?.type==="record")start(null);else if(e.target.closest("img,.noart"))f.click();else menu()};
isle.onkeydown=e=>{if(e.key==="Enter"){if(s.isle?.type==="record")start(null);else menu()}};
draw();
})();
