window.recorder=(()=>{
const phone=$("phone"),cache=new Map();
let rec=null,raf=0,ctx,cv,origin,last=0,cost=0,K=2;
const image=src=>{let i=cache.get(src);if(!i){i=new Image();i.src=src.startsWith('data:image/svg+xml,')&&!src.includes('width%3D')?src.replace('%3Csvg%20','%3Csvg%20width%3D%22200%22%20height%3D%22200%22%20'):src;cache.set(src,i)}if(!i.complete||!i.naturalWidth)return null;
  if(!src.startsWith("data:image/svg"))return i;
  if(!i.bitmap){const c=document.createElement("canvas");c.width=c.naturalWidth=i.naturalWidth;c.height=c.naturalHeight=i.naturalHeight;c.getContext("2d").drawImage(i,0,0);i.bitmap=c}
  return i.bitmap};
const color=c=>c.replace(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)/g,(_,r,g,b,a)=>`rgba(${r*255|0},${g*255|0},${b*255|0},${a??1})`);
const clear=c=>c==="transparent"||/^rgba\(.*, 0\)$/.test(c);
const split=s=>s.split(/,(?![^(]*\))/).map(x=>x.trim());
function path(x,y,w,h,r){
  const [a,b,c,d]=r.map(v=>Math.max(0,Math.min(v,w/2,h/2)));
  ctx.beginPath();ctx.moveTo(x+a,y);ctx.arcTo(x+w,y,x+w,y+h,b);ctx.arcTo(x+w,y+h,x,y+h,c);ctx.arcTo(x,y+h,x,y,d);ctx.arcTo(x,y,x+w,y,a);ctx.closePath();
}
const radii=(cs,w,h)=>["TopLeft","TopRight","BottomRight","BottomLeft"].map(k=>{const v=cs["border"+k+"Radius"];return parseFloat(v)*(v.includes("%")?Math.min(w,h)/100:1)||0});
function gradient(str,x,y,w,h){
  const parts=split(str.slice(str.indexOf("(")+1,str.lastIndexOf(")")));
  let deg=180;if(/deg$/.test(parts[0]))deg=parseFloat(parts.shift());
  const a=deg*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a),len=(Math.abs(w*dx)+Math.abs(h*dy))/2,mx=x+w/2,my=y+h/2;
  const g=ctx.createLinearGradient(mx-dx*len,my-dy*len,mx+dx*len,my+dy*len);
  parts.forEach((p,i)=>{const m=p.match(/^(.*?)(?:\s+([\d.]+)%)?$/);g.addColorStop(m[2]!=null?m[2]/100:i/Math.max(1,parts.length-1),color(m[1]))});
  return g;
}
function fit(src,sw,sh,x,y,w,h,mode){
  if(!sw||!sh)return;
  if(mode==="cover"){const k=Math.max(w/sw,h/sh),cw=w/k,ch=h/k;ctx.drawImage(src,(sw-cw)/2,(sh-ch)/2,cw,ch,x,y,w,h)}
  else if(mode==="contain"){const k=Math.min(w/sw,h/sh);ctx.drawImage(src,x+(w-sw*k)/2,y+(h-sh*k)/2,sw*k,sh*k)}
  else ctx.drawImage(src,x,y,w,h);
}
const small=document.createElement("canvas");
function frost(x,y,w,h,r,amount){
  const t=ctx.getTransform(),k=Math.max(4,amount/2);
  const sx=Math.max(0,x*t.a),sy=Math.max(0,y*t.d),sw=Math.min(cv.width-sx,w*t.a),sh=Math.min(cv.height-sy,h*t.d);
  if(sw<2||sh<2)return;
  small.width=Math.max(1,sw/t.a/k);small.height=Math.max(1,sh/t.d/k);
  const c=small.getContext("2d");c.imageSmoothingQuality="high";c.drawImage(cv,sx,sy,sw,sh,0,0,small.width,small.height);
  ctx.save();path(x,y,w,h,r);ctx.clip();ctx.drawImage(small,sx/t.a,sy/t.d,sw/t.a,sh/t.d);ctx.restore();
}
function box(cs,x,y,w,h){
  const r=radii(cs,w,h),bg=color(cs.backgroundColor),img=cs.backgroundImage;
  const blur=/blur\(([\d.]+)px\)/.exec(cs.backdropFilter||cs.webkitBackdropFilter||"");
  if(blur&&+blur[1]>0&&h>origin.height/2)frost(x,y,w,h,r,+blur[1]);
  path(x,y,w,h,r);
  if(!clear(bg)){
    const sh=split(cs.boxShadow).find(v=>v!=="none"&&!v.includes("inset"));
    ctx.save();
    if(sh){const m=color(sh).match(/^(.*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/);if(m){ctx.shadowColor=m[1];ctx.shadowOffsetX=m[2]*K;ctx.shadowOffsetY=m[3]*K;ctx.shadowBlur=m[4]*K}}
    ctx.fillStyle=blur&&h<=origin.height/2?bg.replace(/^(rgba\(.*,)\s*[\d.]+\)$/,"$1 1)"):bg;ctx.fill();ctx.restore();
  }
  if(img.startsWith("linear-gradient")){ctx.fillStyle=gradient(img,x,y,w,h);ctx.fill()}
  else if(img.startsWith("url(")){const i=image(img.slice(5,-2).replace(/\\"/g,'"'));if(i){ctx.save();ctx.clip();fit(i,i.naturalWidth,i.naturalHeight,x,y,w,h,"cover");ctx.restore()}}
  const bt=parseFloat(cs.borderTopWidth),bl=parseFloat(cs.borderLeftWidth);
  if(bt&&bl&&!clear(color(cs.borderTopColor))){ctx.strokeStyle=color(cs.borderTopColor);ctx.lineWidth=bt;path(x+bt/2,y+bt/2,w-bt,h-bt,r);ctx.stroke()}
  else{if(bt){ctx.fillStyle=color(cs.borderTopColor);ctx.fillRect(x,y,w,bt)}if(bl){ctx.fillStyle=color(cs.borderLeftColor);ctx.fillRect(x,y,bl,h)}}
}
const icons=new WeakMap();
function svg(node,cs,x,y,w,h){
  const p=parseFloat(cs.paddingLeft)||0;
  x+=p;y+=p;w-=2*p;h-=2*p;
  const style=`color:${color(cs.color)};fill:${color(cs.fill)};stroke:${color(cs.stroke)};stroke-width:${cs.strokeWidth};stroke-linejoin:${cs.strokeLinejoin}`;
  const key=style+"|"+Math.round(w)+"|"+Math.round(h)+"|"+node.innerHTML;
  let c=icons.get(node);
  if(!c||c.key!==key){
    const n=node.cloneNode(true);
    n.removeAttribute("class");n.removeAttribute("id");
    n.setAttribute("xmlns","http://www.w3.org/2000/svg");n.setAttribute("width",w*K);n.setAttribute("height",h*K);
    n.setAttribute("style",style);
    c={key,src:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(n))};
    icons.set(node,c);
  }
  const i=image(c.src);
  if(i)ctx.drawImage(i,x,y,w,h);
}
function write(str,cs,r,scale){
  ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize)*scale}px ${cs.fontFamily}`;
  ctx.fillStyle=color(cs.color);ctx.textBaseline="middle";
  ctx.fillText(str,r.left-origin.left,r.top-origin.top+r.height/2,r.width+.5);
}
const range=document.createRange(),seg=new Intl.Segmenter();
const layouts=new WeakMap();
function measure(node){
  const out=[];
  for(const m of node.data.matchAll(/\S+/g)){
    range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);
    const rs=range.getClientRects();
    if(rs.length===1){out.push([m[0],rs[0]]);continue}
    for(const g of seg.segment(m[0])){
      range.setStart(node,m.index+g.index);range.setEnd(node,m.index+g.index+g.segment.length);
      const r=range.getClientRects()[0];if(r)out.push([g.segment,r]);
    }
  }
  return out;
}
function text(node,cs,scale,p){
  if(!node.data.trim())return;
  const key=node.data+"|"+p.width.toFixed(1)+"|"+p.height.toFixed(1)+"|"+cs.fontSize;
  let c=layouts.get(node);
  if(!c||c.key!==key){
    c={key,words:measure(node).map(([s,r])=>[s,{left:r.left-p.left,top:r.top-p.top,width:r.width,height:r.height}])};
    layouts.set(node,c);
  }
  for(const [s,r] of c.words)write(s,cs,{left:p.left+r.left,top:p.top+r.top,width:r.width,height:r.height},scale);
}
function paint(e){
  const cs=getComputedStyle(e);
  if(cs.display==="none"||+cs.opacity===0)return;
  const b=e.getBoundingClientRect(),x=b.left-origin.left,y=b.top-origin.top,w=b.width,h=b.height;
  if(e.classList.contains("msg")&&(y>origin.height+100||y+h<-100))return;
  const seen=cs.visibility!=="hidden",tag=e.tagName.toLowerCase();
  const scale=e.offsetWidth?w/e.offsetWidth:1;
  ctx.save();ctx.globalAlpha*=+cs.opacity;
  const quoted=e.classList.contains("hasq");
  if(seen&&w&&h&&!quoted)box(cs,x,y,w,h);
  if(seen&&w&&h){
    if(tag==="svg")svg(e,cs,x,y,w,h);
    else if(tag==="img"||tag==="video"){ctx.save();path(x,y,w,h,radii(cs,w,h));ctx.clip();
      const p=parseFloat(cs.paddingLeft)||0;
      if(tag==="video"){if(e.readyState>1)fit(e,e.videoWidth,e.videoHeight,x,y,w,h,cs.objectFit)}
      else if(e.complete&&e.naturalWidth)fit(e,e.naturalWidth,e.naturalHeight,x+p,y+p,w-2*p,h-2*p,cs.objectFit);
      ctx.restore()}
    else if(tag==="input"&&e.type!=="file"){
      const v=e.value||e.placeholder,pl=parseFloat(cs.paddingLeft)||0;
      ctx.save();path(x,y,w,h,[0,0,0,0]);ctx.clip();
      ctx.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;ctx.fillStyle=e.value?color(cs.color):"#8a8a8e";ctx.textBaseline="middle";
      const extra=Math.max(0,ctx.measureText(v).width-(w-pl-4));
      ctx.fillText(v,x+pl-extra,y+h/2);ctx.restore();
    }
  }
  if(tag!=="svg"&&tag!=="input"){
    if(cs.overflowX!=="visible"||cs.overflowY!=="visible"){path(x,y,w,h,radii(cs,w,h));ctx.clip()}
    const z=n=>{if(n.nodeType!==1)return 0;const c=getComputedStyle(n);return c.position==="static"?0:(parseInt(c.zIndex)||0)+.5};
    const kids=[...e.childNodes].map(n=>[z(n),n]).sort((a,b)=>a[0]-b[0]);
    for(const [,n] of kids){
      if(n.nodeType===1)paint(n);
      else if(n.nodeType===3&&seen)text(n,cs,scale,b);
      if(quoted&&n.classList?.contains("qw")&&seen)box(cs,x,y,w,h);
    }
  }
  ctx.restore();
}
function frame(now){
  raf=requestAnimationFrame(frame);
  if(now-last<Math.max(15,cost*2))return;last=now;
  origin=phone.getBoundingClientRect();
  ctx.setTransform(K,0,0,K,0,0);ctx.imageSmoothingQuality="high";ctx.globalAlpha=1;
  ctx.fillStyle=getComputedStyle(phone).backgroundColor;ctx.fillRect(0,0,cv.width,cv.height);
  const t0=performance.now();
  try{paint(phone)}catch(e){console.error(e)}
  cost=performance.now()-t0;
  if(cache.size>300)cache.clear();
}
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function download(file){
  if(window.Android){saveAndroid(file);return}
  const a=el("a"),url=URL.createObjectURL(file);a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
async function saveAndroid(file){
  if(!Android.begin(file.name,file.type||"video/mp4")){alert("Couldn't save the video.");return}
  for(let i=0;i<file.size;i+=393216){
    const url=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(file.slice(i,i+393216))});
    Android.chunk(url.slice(url.indexOf(",")+1));
  }
  Android.end();
}
async function result(blob,ext){
  const file=new File([blob],`chat-recording-${Date.now()}.${ext}`,{type:blob.type});
  if(!(ios&&navigator.canShare?.({files:[file]}))){download(file);return}
  try{await navigator.share({files:[file]})}
  catch(e){
    const c=open("Recording not saved yet");c.appendChild(el("span","rec"));
    row(c,["Discard",close,"del"],["Save video",()=>navigator.share({files:[file]}).then(close).catch(()=>{}),"main"]);
  }
}
return{
  start(){
    cv=document.createElement("canvas");
    if(!window.MediaRecorder||!cv.captureStream){alert("This browser can't record video.");return false}
    const r=phone.getBoundingClientRect();
    K=Math.min(2,Math.max(1,1080/r.width));
    cv.width=Math.round(r.width*K/2)*2;cv.height=Math.round(r.height*K/2)*2;ctx=cv.getContext("2d");
    last=0;cost=0;frame(performance.now());
    const song=window.songTrack?.();
    let type=(window.Android?["video/webm;codecs=vp8","video/webm;codecs=vp9","video/webm","video/mp4"]:["video/mp4;codecs=avc1.640033","video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9","video/webm"]).find(t=>MediaRecorder.isTypeSupported(t));
    const stream=cv.captureStream(60),chunks=[];
    if(song){stream.addTrack(song);if(type?.startsWith("video/webm;codecs="))type+=",opus";else if(type?.startsWith("video/mp4"))type="video/mp4"}
    rec=new MediaRecorder(stream,{...(type&&{mimeType:type}),videoBitsPerSecond:10e6});
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const t=rec.mimeType||type||"video/webm";rec=null;
      result(new Blob(chunks,{type:t.split(";")[0]}),t.includes("mp4")?"mp4":"webm")};
    rec.start(1000);return true;
  },
  stop(){cancelAnimationFrame(raf);if(rec&&rec.state!=="inactive")rec.stop()}
};
})();
