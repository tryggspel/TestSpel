// KLOCKAN 13 · gångbar natt i Karlstad. Byggt som Sutherland i regn: ett nät av platser (en bild per plats), utgångar framåt/vänster/höger/bakåt
// och en resefilm mellan platserna (kameran går in mot utgången, en stigbild glider förbi, och nästa plats kommer fram ur dimman).
// Bildmotor: WebGL med två lager (A och B) som var och en har egen vy (zoom/mittpunkt), djupparallax, dimma, organisk övertoning, glitch och filmkorn.
import {SPOTS,HINTS,WHISPERS,stage,norm} from './story.js?v=3';
import {NODE_TEXT,NODE_SPOTS,PATH_TEXT} from './places.js?v=3';
import {createAudio} from './audio.js?v=3';

const $=id=>document.getElementById(id);
const AUDIO=createAudio();
const SAVE='klockan13:walk:1';
const IMG_AR=3840/2144, FOV=74, EYE=1.68;
let W0=null; // världen (world.json)
const blank=()=>({v:1,node:'torget',f:{},inv:[],seen:{},visited:{},hints:0,t0:Date.now(),done:false});
let S=blank();
function load(){try{const o=JSON.parse(localStorage.getItem(SAVE)||'null');if(o&&o.v===1&&W0.nodes[o.node])return Object.assign(blank(),o);}catch{}return blank();}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S));}catch{}}

// ---------- WebGL ----------
const cv=$('gl'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const VS=`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 v;
uniform sampler2D A,B,DA,DB;uniform vec2 res,par;uniform vec4 va,vb;uniform float mixv,t,glitch,fog,fogBoost,flick,grain,fade,shake;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec2 px(vec2 uv,sampler2D dm,vec2 pr){float d=texture2D(dm,uv).r;vec2 o=pr*(d-.32)*.018;d=texture2D(dm,uv-o).r;o=pr*(d-.32)*.018;d=texture2D(dm,uv-o).r;return uv-pr*(d-.32)*.018;}
vec3 samp(sampler2D tx,vec2 uv,float ca){if(ca<.0005)return texture2D(tx,uv).rgb;return vec3(texture2D(tx,uv+vec2(ca,0)).r,texture2D(tx,uv).g,texture2D(tx,uv-vec2(ca,0)).b);}
void main(){
  vec2 q=v;q+=vec2(n2(vec2(t*7.,1.))-.5,n2(vec2(2.,t*6.))-.5)*shake*.004;
  float row=floor(q.y*48.);float gg=glitch*step(.62,h(vec2(row,floor(t*24.))));q.x+=(h(vec2(row*3.1,floor(t*30.)))-.5)*.06*gg;
  vec2 uva=va.xy+(q-.5)*va.zw,uvb=vb.xy+(q-.5)*vb.zw;
  float ca=.0016*glitch+.0003;
  vec2 ua=px(uva,DA,par),ub=px(uvb,DB,par);
  vec3 a=samp(A,ua,ca),b=samp(B,ub,ca);
  float nz=fbm(q*vec2(9.,5.)+vec2(t*.05,0.));
  float m=smoothstep(nz-.18,nz+.18,mixv*1.36-.18);
  vec3 c=mix(a,b,m);
  float d=mix(texture2D(DA,ua).r,texture2D(DB,ub).r,m);
  vec2 fu=mix(uva,uvb,m);
  float f1=fbm(vec2(fu.x*2.2+t*.012,fu.y*5.-t*.004));float f2=fbm(vec2(fu.x*5.5-t*.02,fu.y*9.));
  float far=pow(1.-d,1.6);float ground=smoothstep(.15,.62,1.-fu.y)*.6+.4;
  float fogv=fog*far*ground*(.55*f1+.45*f2)+fogBoost*(.6+.4*f1);
  c=mix(c,vec3(.50,.56,.60)*(.5+.7*f1),clamp(fogv*.55,0.,.85));
  c*=1.-flick*.55;
  float g=h(q*res+fract(t*13.)*91.)-.5;c+=g*grain;
  vec2 vq=v-.5;c*=1.-dot(vq,vq)*.85;
  c=pow(max(c,0.),vec3(1.03));c*=1.-fade;
  gl_FragColor=vec4(c,1.);
}`;
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
const U={};let prog;
function initGL(){
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  for(const k of ['A','B','DA','DB','res','par','va','vb','mixv','t','glitch','fog','fogBoost','flick','grain','fade','shake'])U[k]=gl.getUniformLocation(prog,k);
  gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform1i(U.DA,2);gl.uniform1i(U.DB,3);
}
const maxTex=gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):0;
const BIG=maxTex>=4096&&Math.max(innerWidth,innerHeight)*Math.min(devicePixelRatio||1,2)>1700&&!/[?&]lite\b/.test(location.search);
// Bilder och texturer: en cache med de senast använda (texturer i grafikminnet tas bort när det blir för många).
const imgCache=new Map(),texCache=new Map(),TEX_MAX=BIG?10:14;
function loadImg(src){if(imgCache.has(src))return imgCache.get(src);const p=new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>no(new Error(src));i.src=src;});imgCache.set(src,p);p.catch(()=>imgCache.delete(src));return p;}
const srcOf=n=>`img/${n}${BIG?'':'_m'}.jpg`, depthOf=n=>n.startsWith('p_')?'img/p_grad_d.jpg':`img/${n.replace(/_b$/,'')}_d.jpg`;
async function tex(src){
  if(texCache.has(src)){const e=texCache.get(src);e.t=performance.now();return e.tex;}
  const img=await loadImg(src);if(texCache.has(src))return texCache.get(src).tex;
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  texCache.set(src,{tex:t,t:performance.now()});
  if(texCache.size>TEX_MAX){const keep=new Set([layer.A.img,layer.B.img].filter(Boolean).flatMap(n=>[srcOf(n),depthOf(n)]));
    [...texCache.entries()].filter(([k])=>!keep.has(k)).sort((a,b)=>a[1].t-b[1].t).slice(0,texCache.size-TEX_MAX).forEach(([k,e])=>{gl.deleteTexture(e.tex);texCache.delete(k);});}
  return t;
}
const plate=async n=>({img:n,tex:await tex(srcOf(n)),dep:await tex(depthOf(n))});
const preload=n=>{if(n){loadImg(srcOf(n)).catch(()=>{});loadImg(depthOf(n)).catch(()=>{});}};

// ---------- vyer och lager ----------
let W=0,H=0,DPR=1;
// Ett lagers vy: zoom och vilken punkt i bilden som ligger mitt i skärmen (u, v uppifrån), plus panorering (pan: −1…1 inom bildens överskott).
const mkView=(z=1.07,u=.5,v=.5)=>({z,u,v});
const layer={A:{img:null,tex:null,dep:null,view:mkView()},B:{img:null,tex:null,dep:null,view:mkView()}};
const cam={pan:0,panT:0,par:[0,0],parT:[0,0],mix:0,glitch:0,flick:0,fade:1,fadeT:1,fog:1,fogBoost:0,shake:0};
function rect(vw){ // vy → (cx, cy i texturrum med y uppåt, w, h)
  const sAR=W/H;let w=1,h=1;if(sAR<IMG_AR)w=sAR/IMG_AR;else h=IMG_AR/sAR;w/=vw.z;h/=vw.z;
  let cx=vw.u+cam.pan*Math.max(0,(1-w)/2-Math.abs(vw.u-.5)),cy=1-vw.v;
  cx=Math.min(1-w/2,Math.max(w/2,cx));cy=Math.min(1-h/2,Math.max(h/2,cy));return {cx,cy,w,h};
}
function toScreen(x,y,vw=layer.A.view){const r=rect(vw);return [((x-r.cx)/r.w+.5)*W,(1-((1-y-r.cy)/r.h+.5))*H];}
function resize(){DPR=Math.min(devicePixelRatio||1,BIG?2:1.6);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);fx.width=Math.round(W*Math.min(DPR,1.5));fx.height=Math.round(H*Math.min(DPR,1.5));if(gl)gl.viewport(0,0,cv.width,cv.height);}

// ---------- projektion: var i bilden ligger grannplatsen? ----------
// Bilderna är tagna ur 3D-staden med samma kamera som spelet (lodrätt synfält 74°, ögonhöjd 1,68 m), så en punkt i staden kan räknas om till en punkt i bilden.
function project(cam3,X,Y,Z){
  const ps=cam3.yaw*Math.PI/180,th=cam3.pitch*Math.PI/180;
  const f=[-Math.sin(ps)*Math.cos(th),Math.sin(th),-Math.cos(ps)*Math.cos(th)],r=[Math.cos(ps),0,-Math.sin(ps)],u=[Math.sin(ps)*Math.sin(th),Math.cos(th),Math.cos(ps)*Math.sin(th)];
  const d=[X-cam3.x,Y-(EYE+cam3.y),Z-cam3.z],xc=d[0]*r[0]+d[2]*r[2],yc=d[0]*u[0]+d[1]*u[1]+d[2]*u[2],zc=d[0]*f[0]+d[1]*f[1]+d[2]*f[2];
  const tf=Math.tan(FOV*Math.PI/360);
  return {u:.5+xc/(zc*tf*IMG_AR)/2,v:.5-yc/(zc*tf)/2,z:zc,ang:Math.atan2(xc,zc)*180/Math.PI,dist:Math.hypot(d[0],d[2])};
}
// Utgångarna från en plats: riktning (framåt/vänster/höger/bakåt) och var markören ska stå i bilden.
function exitsOf(id){
  const n=W0.nodes[id];
  return n.exits.map(e=>{const to=W0.nodes[e.to];let p=project(n.cam,to.cam.x,to.cam.y,to.cam.z);
    if(e.door)p={...p,...e.door};
    const a=p.ang,abs=Math.abs(a),rel=p.z>0&&abs<28?'ahead':abs>140?'back':a<0?'left':'right';
    // markören: på marken mot grannen, men aldrig utanför bilden eller uppe i himlen
    let mu=p.z>0?p.u:(a<0?.06:.94),mv=p.z>0?Math.min(.92,Math.max(.58,p.v+.04)):.9;
    if(rel==='left'&&mu>.3)mu=Math.max(.04,Math.min(mu,.18));if(rel==='right'&&mu<.7)mu=Math.min(.96,Math.max(mu,.82));
    if(rel==='back'){mu=.5;mv=.93;}
    return {...e,rel,ang:a,u:Math.min(.97,Math.max(.03,mu)),v:mv,title:to.title,dist:p.dist};}).map((e,i,all)=>{
    // två utgångar på nästan samma ställe (t.ex. två vägar åt höger): lägg dem bredvid varandra i stället för på varandra
    const k=all.slice(0,i).filter(o=>Math.abs(o.u-e.u)<.07&&Math.abs(o.v-e.v)<.09).length;if(!k)return e;
    return e.rel==='back'||e.rel==='ahead'?{...e,u:e.u+(e.ang<0?-.09:.09)*k}:{...e,v:e.v-.13*k};});
}

// ---------- snö ----------
const fx=$('fx'),fc=fx.getContext('2d');let flakes=[],snow=null;
const sprite=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.35,'rgba(240,245,255,.55)');r.addColorStop(1,'rgba(240,245,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return c;})();
const SNOW={torg:{n:170,dir:1,speed:.55,size:1},gata:{n:150,dir:1,speed:.5,size:1},kyrka:{n:110,dir:1,speed:.45,size:.9},alv:{n:90,dir:1,speed:.3,size:.8},park:{n:150,dir:1,speed:.5,size:1},mall:null,ol:null,up:{n:260,dir:-1,speed:.8,size:1.1}};
function setSnow(cfg){snow=cfg;flakes=cfg?Array.from({length:Math.round(cfg.n*(W*H>900000?1:.6))},()=>newFlake(true)):[];}
function newFlake(any){const z=Math.random();return {x:Math.random(),y:any?Math.random():(snow.dir>0?-.05:1.05),z,s:(1.2+z*z*5.5)*snow.size,v:(.025+z*.11)*snow.speed,ph:Math.random()*6.28,w:.3+Math.random()*.9};}
function drawSnow(dt,t,walkV){
  fc.clearRect(0,0,fx.width,fx.height);if(!snow)return;const k=fx.width/W;
  for(const f of flakes){f.y+=f.v*dt*snow.dir+walkV*f.z*dt*.25;f.x+=Math.sin(t*.6*f.w+f.ph)*.0009*f.w+(f.x-.5)*walkV*f.z*dt*.5;
    if(f.y>1.06||f.y<-.06||f.x<-.05||f.x>1.05)Object.assign(f,newFlake(false),{x:Math.random()});
    const px=(f.x+cam.par[0]*f.z*.012)*W*k,py=(f.y+cam.par[1]*f.z*.008)*H*k,s=f.s*k;fc.globalAlpha=.25+f.z*.6;fc.drawImage(sprite,px-s,py-s,s*2,s*2);}
  fc.globalAlpha=1;
}

// ---------- tidslinje (resefilmen) ----------
let tweens=[];
const ease={in:t=>t*t,out:t=>1-(1-t)*(1-t),io:t=>t<.5?2*t*t:1-2*(1-t)*(1-t),lin:t=>t};
function tween(obj,to,dur,e='io'){return new Promise(res=>{const from={};for(const k in to)from[k]=obj[k];tweens.push({obj,from,to,dur,t:0,e:ease[e],res});});}
function stepTweens(dt){for(const tw of tweens){tw.t=Math.min(1,tw.t+dt/tw.dur);const k=tw.e(tw.t);for(const p in tw.to)tw.obj[p]=tw.from[p]+(tw.to[p]-tw.from[p])*k;if(tw.t>=1)tw.res();}tweens=tweens.filter(t=>t.t<1);}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let busy=false,walkV=0;

// Lagret B blir det nya A (efter en övertoning).
function swapLayers(){const a=layer.A;layer.A=layer.B;layer.B=a;cam.mix=0;}
function bind(){
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,layer.A.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,layer.B.tex||layer.A.tex);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,layer.A.dep);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,layer.B.dep||layer.A.dep);
}
const nodeImg=id=>{const n=W0.nodes[id];return n.after&&S.f[n.after.flag]?n.after.img:n.img;};

// En plats visas: bilden i lager A (och händelsebilden i B om platsen har en).
async function show(id,{from=null}={}){
  const n=W0.nodes[id];S.node=id;S.visited[id]=1;save();
  const A=await plate(nodeImg(id));Object.assign(layer.A,A);layer.A.view=mkView(1.07,.5,.5);
  if(n.after&&!S.f[n.after.flag]){Object.assign(layer.B,await plate(n.after.img));layer.B.view=layer.A.view;}else{layer.B.img=null;layer.B.tex=null;layer.B.dep=null;}
  cam.mix=0;cam.pan=cam.panT=0;
  $('placeName').textContent=n.title;setSnow(n.snow==='up'?SNOW.up:SNOW[n.zone]||null);
  hud();for(const e of W0.nodes[id].exits)preload(nodeImg(e.to)),preload(e.path);
  nextEvent=performance.now()+rand(9000,16000);
}

// Resefilmen: in mot utgången → stigbilden → nästa plats ur dimman.
async function travel(ex){
  if(busy)return;busy=true;hideCard();clearSpots();AUDIO.play('tick');
  const fromId=S.node,to=W0.nodes[ex.to],quick=!!S.visited[ex.to]&&!ex.door;
  const pathName=ex.path&&!quick?ex.path:null;
  const loadNext=Promise.all([pathName?plate(pathName):null,plate(nodeImg(ex.to))]);
  steps(quick?3:5);
  const vA=layer.A.view,tu=ex.rel==='back'?.5:ex.u,tv=ex.rel==='back'?.55:Math.min(.75,ex.v);
  // 1. kameran går in mot utgången (vid sväng: den vrider sig åt sidan först)
  const turn=ex.rel==='left'||ex.rel==='right'||ex.rel==='back';
  walkV=1;
  await Promise.all([tween(vA,{z:turn?1.18:1.42,u:turn?(ex.rel==='left'?.2:ex.rel==='right'?.8:.5):tu,v:turn?.5:tv},quick?.6:.9,'in'),tween(cam,{fogBoost:.55,shake:.6},quick?.6:.9,'in')]);
  const [P,D]=await loadNext;
  if(P){ // 2. stigbilden
    Object.assign(layer.B,P);layer.B.view=mkView(1.0,.5,.52);showSub(ex.text||'');
    await Promise.all([tween(cam,{mix:1,fogBoost:.25},.55,'io'),tween(layer.B.view,{z:1.08},.55,'lin')]);swapLayers();
    await tween(layer.A.view,{z:1.26,v:.5},1.5,'lin');
  }
  // 3. nästa plats kommer fram ur dimman
  Object.assign(layer.B,D);layer.B.view=mkView(1.3,.5,.52);
  await Promise.all([tween(cam,{mix:1,fogBoost:0,shake:0},.7,'io'),tween(layer.B.view,{z:1.16},.7,'out'),P?tween(layer.A.view,{z:1.34},.7,'lin'):tween(layer.A.view,{z:(vA.z||1.4)+.1},.7,'lin')]);
  swapLayers();walkV=0;
  await show(ex.to,{from:fromId});layer.A.view.z=1.16;tween(layer.A.view,{z:1.07},1.4,'out');
  busy=false;hideSub();
  const n=W0.nodes[ex.to];if(NODE_TEXT[ex.to]&&!S.seen['cap:'+ex.to]){S.seen['cap:'+ex.to]=1;save();setTimeout(()=>{if(!busy&&$('card').hidden)showCard(NODE_TEXT[ex.to]);},900);}
  else toast(n.title);
}
function steps(n){for(let i=0;i<n;i++)setTimeout(()=>AUDIO.play('step'),120+i*330);}

// ---------- utgångsmarkörer och interaktionspunkter ----------
let exitEls=[],spotEls=[];
function clearSpots(){$('spots').replaceChildren();exitEls=[];spotEls=[];}
function hud(){
  clearSpots();const box=$('spots'),id=S.node;
  for(const ex of exitsOf(id)){
    const b=document.createElement('button');b.type='button';b.className='exit '+ex.rel;b.setAttribute('aria-label','Gå till '+ex.title);
    b.innerHTML=`<i></i><span>${ex.door?'Gå in · ':''}${ex.title}</span>`;
    b.addEventListener('click',e=>{e.stopPropagation();if(!dragged)go(ex);});box.append(b);exitEls.push([b,ex]);
  }
  const spots=[...(SPOTS[id]||[]),...(NODE_SPOTS[id]||[])];
  for(const sp of spots){if(sp.when&&!sp.when(S))continue;
    const b=document.createElement('button');b.type='button';b.className='spot'+(sp.key?' key':'')+(S.seen[id+':'+sp.id]?' seen':'');b.setAttribute('aria-label',sp.label);
    const l=document.createElement('span');l.textContent=sp.label;b.append(l);
    b.addEventListener('click',e=>{e.stopPropagation();if(dragged)return;S.seen[id+':'+sp.id]=1;save();sp.act(S,api);});box.append(b);spotEls.push([b,sp]);
    setTimeout(()=>b.classList.add('on'),400+Math.random()*900);
  }
  placeSpots();drawMap();
}
function placeSpots(){
  for(const [b,ex] of exitEls){let [x,y]=toScreen(ex.u,ex.v);x=Math.min(W-34,Math.max(34,x));y=Math.min(H-140,Math.max(90,y));b.classList.toggle('edgeL',x<130);b.classList.toggle('edgeR',x>W-130); // utgångar utanför bilden (t.ex. stående mobil) hamnar vid kanten
    b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;}
  for(const [b,sp] of spotEls){const [x,y]=toScreen(sp.x,sp.y);b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;b.hidden=x<-30||x>W+30||y<-30||y>H+30;}
}
function go(ex){if(ex.needs&&!ex.needs(S)){showCard(ex.locked||'Det går inte. Inte än.');return;}travel(ex);}
function goRel(rel){if(busy||!$('card').hidden&&cardAsk)return;const xs=exitsOf(S.node).filter(e=>e.rel===rel).sort((a,b)=>Math.abs(Math.abs(a.ang)-(rel==='ahead'?0:rel==='back'?180:90))-Math.abs(Math.abs(b.ang)-(rel==='ahead'?0:rel==='back'?180:90)));if(xs[0])go(xs[0]);else{toast(rel==='back'?'Ingen väg tillbaka åt det hållet.':'Ingen väg åt det hållet.');cam.shake=.3;}}

// ---------- karta ----------
function drawMap(){
  const c=$('map');if(!c)return;const g=c.getContext('2d'),n=W0.nodes[S.node],outdoor=!(n.zone==='ol'||n.zone==='mall');
  const list=Object.values(W0.nodes).filter(m=>(m.zone==='ol')===(n.zone==='ol'));
  const xs=list.map(m=>m.cam.x),zs=list.map(m=>m.cam.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  const s=Math.min((c.width-24)/(x1-x0||1),(c.height-24)/(z1-z0||1)),P=m=>[12+(m.cam.x-x0)*s+((c.width-24)-(x1-x0)*s)/2,12+(m.cam.z-z0)*s+((c.height-24)-(z1-z0)*s)/2];
  g.clearRect(0,0,c.width,c.height);g.lineWidth=1.5;
  for(const [a,b] of W0.edges){const A=W0.nodes[a],B=W0.nodes[b];if(!list.includes(A)||!list.includes(B))continue;if(!S.visited[a]&&!S.visited[b])continue;
    g.strokeStyle=S.visited[a]&&S.visited[b]?'rgba(233,228,216,.45)':'rgba(233,228,216,.15)';const [ax,ay]=P(A),[bx,by]=P(B);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();}
  for(const m of list){if(!S.visited[m.id]&&!W0.nodes[S.node].exits.some(e=>e.to===m.id))continue;const [x,y]=P(m);g.fillStyle=m.id===S.node?'#e8b66a':S.visited[m.id]?'rgba(233,228,216,.8)':'rgba(233,228,216,.3)';g.beginPath();g.arc(x,y,m.id===S.node?4:2.4,0,7);g.fill();}
  const [x,y]=P(n),a=n.cam.yaw*Math.PI/180;g.strokeStyle='#e8b66a';g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.sin(a)*12,y-Math.cos(a)*12);g.stroke();
}

// ---------- kort, undertexter, ledtrådar ----------
let typing=0,cardAfter=null,cardAsk=null,wrongN=0,cardHtml='';
function showCard(txt,{after=null,answers=null,ok=null,wrong=null}={}){
  const card=$('card'),p=$('cardText'),form=$('answer');card.hidden=false;card.style.animation='none';void card.offsetWidth;card.style.animation='';
  cardAfter=after;cardAsk=answers?{answers,ok,wrong}:null;wrongN=0;form.hidden=!answers;$('cardOk').textContent=answers?'Inte nu':'Fortsätt';$('answerIn').value='';
  clearInterval(typing);const html=cardHtml=txt.replace(/\n/g,'<br>');let i=0;p.innerHTML='';
  typing=setInterval(()=>{if(i>=html.length){clearInterval(typing);typing=0;if(answers)$('answerIn').focus({preventScroll:true});return;}if(html[i]==='<')i=html.indexOf('>',i)+1;else i++;p.innerHTML=html.slice(0,i);},18);
}
function finishTyping(){const p=$('cardText');if(typing){clearInterval(typing);typing=0;p.innerHTML=cardHtml;}return p;}
function hideCard(){$('card').hidden=true;clearInterval(typing);typing=0;cardAsk=null;}
$('cardOk').addEventListener('click',()=>{const f=cardAfter;hideCard();if(!busy)hud();f?.();});
$('card').addEventListener('click',e=>{if(e.target.closest('#cardText'))finishTyping();});
$('answer').addEventListener('submit',e=>{e.preventDefault();if(!cardAsk)return;const v=norm($('answerIn').value);if(!v)return;
  if(cardAsk.answers.includes(v)||cardAsk.answers.includes(v.replace(/^(en|ett|den|det)(?=.)/,''))){const ok=cardAsk.ok;hideCard();ok();if(!busy)hud();return;}
  const form=$('answer');form.classList.remove('bad');void form.offsetWidth;form.classList.add('bad');AUDIO.play('whisper');cam.flick=.8;
  const lines=cardAsk.wrong||['Nej.'];const ln=lines[Math.min(wrongN,lines.length-1)];wrongN++;
  const p=finishTyping();p.innerHTML=cardHtml+'<br><br><i class="wr">'+ln+'</i>';$('answerIn').select();});
let subT=0;function showSub(t){const s=$('sub');if(!t){s.hidden=true;return;}s.textContent=t;s.hidden=false;s.classList.remove('in');void s.offsetWidth;s.classList.add('in');clearTimeout(subT);subT=setTimeout(hideSub,4200);}
function hideSub(){$('sub').classList.remove('in');}
let toastT=0;function toast(t){const s=$('toast');s.textContent=t;s.classList.add('in');clearTimeout(toastT);toastT=setTimeout(()=>s.classList.remove('in'),2600);}
function renderInv(fresh){const box=$('inv');box.replaceChildren();for(const it of S.inv){const i=document.createElement('i');i.textContent=it;if(it===fresh)i.className='new';box.append(i);}box.hidden=!S.inv.length;}
$('btnHint').addEventListener('click',()=>{const st=stage(S),h=HINTS[st];S.hints++;AUDIO.play('whisper');
  const k=(S.hk=S.hk||{})[st]=Math.min(((S.hk[st])||0)+1,2);save();showCard('<em>Natten viskar:</em>\n'+(h[k-1]||h[0])+(k===1&&h[1]?'\n\n(Fråga igen för en tydligare ledtråd.)':''));});
$('btnSound').addEventListener('click',()=>{AUDIO.setMuted(!AUDIO.muted);$('btnSound').classList.toggle('off',AUDIO.muted);try{localStorage.setItem('klockan13:mute',AUDIO.muted?'1':'0');}catch{}});
try{if(localStorage.getItem('klockan13:mute')==='1'){AUDIO.setMuted(true);$('btnSound').classList.add('off');}}catch{}

// Gåtornas verktyg (samma som i story.js), med en enda skillnad: unlock behövs inte, man går dit själv.
const PLACE_NODE={torget:'torget',freds:'freds',domkyrkan:'domkyrkan',alven:'alven',kungsgatan:'kungsgatan',sandgrund:'sandgrund'};
const api={
  say:(txt,after)=>showCard(txt,{after}),
  ask:(txt,answers,ok,wrong)=>showCard(txt,{answers:answers.map(norm),ok,wrong}),
  reveal:(ms=2400)=>{const n=W0.nodes[S.node];if(!layer.B.tex)return;cam.glitch=1;tween(cam,{mix:1},ms/1000,'io').then(()=>{swapLayers();layer.B.tex=null;});},
  give:(item)=>{if(!S.inv.includes(item)){S.inv.push(item);save();renderInv(item);}},
  unlock:(p)=>{const id=PLACE_NODE[p];if(id&&!S.visited[id])setTimeout(()=>toast('Någonstans i stan har något förändrats: '+W0.nodes[id].title+'.'),2500);},
  sfx:(n)=>AUDIO.play(n),
  end:()=>finish()
};

// ---------- kusliga händelser ----------
let nextEvent=Infinity;const rand=(a,b)=>a+Math.random()*(b-a);
function weirdEvent(){
  if(busy||!$('card').hidden)return void(nextEvent=performance.now()+4000);
  const r=Math.random();
  if(r<.34&&layer.B.tex){cam.mix=1;cam.glitch=.6;AUDIO.play('tick');setTimeout(()=>{cam.mix=0;},70+Math.random()*60);}
  else if(r<.6){let n=0;const f=()=>{cam.flick=Math.random()*.9;if(++n<7)setTimeout(f,40+Math.random()*120);else cam.flick=0;};f();}
  else if(r<.85){AUDIO.play('whisper');const w=document.createElement('p');w.textContent=WHISPERS[Math.floor(Math.random()*WHISPERS.length)];w.style.left=rand(8,70)+'%';w.style.top=rand(18,70)+'%';$('whisper').append(w);setTimeout(()=>w.remove(),6500);}
  else{cam.glitch=.45;AUDIO.play('glitch');}
  nextEvent=performance.now()+rand(14000,32000);
}

// ---------- styrning ----------
let dragging=false,dragged=false,lx=0,ly=0,dsum=0,downAt=0;
addEventListener('pointerdown',e=>{if(e.target.closest('button,#card,input'))return;dragging=true;dragged=false;dsum=0;lx=e.clientX;ly=e.clientY;downAt=performance.now();});
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')cam.parT=[(e.clientX/W-.5)*2,(e.clientY/H-.5)*2];
  if(!dragging)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;dsum+=Math.abs(dx)+Math.abs(dy);if(dsum>8)dragged=true;
  const r=rect(layer.A.view),ox=(1-r.w)*W/r.w;if(ox>1)cam.panT=Math.max(-1,Math.min(1,cam.panT-dx/ox*2));
  if(e.pointerType!=='mouse')cam.parT=[Math.max(-1,Math.min(1,cam.parT[0]+dx*.004)),Math.max(-1,Math.min(1,cam.parT[1]+dy*.004))];});
addEventListener('pointerup',()=>{dragging=false;setTimeout(()=>dragged=false,0);});
addEventListener('pointercancel',()=>{dragging=false;});
addEventListener('keydown',e=>{if(e.target.closest('input'))return;const k=e.key.toLowerCase();
  const rel={arrowup:'ahead',w:'ahead',arrowdown:'back',s:'back',arrowleft:'left',a:'left',arrowright:'right',d:'right'}[k];if(rel&&$('intro').classList.contains('out')&&$('end').hidden){e.preventDefault();goRel(rel);}
  if(k==='enter'&&!$('card').hidden&&!cardAsk)$('cardOk').click();});
let tiltOK=false;function onTilt(e){if(e.gamma==null)return;tiltOK=true;cam.parT=[Math.max(-1,Math.min(1,e.gamma/25)),Math.max(-1,Math.min(1,(e.beta-45)/25))];}

// ---------- huvudloop ----------
let last=performance.now(),T0=last;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-T0)/1000;stepTweens(dt);
  if(!busy)cam.pan+=(cam.panT-cam.pan)*Math.min(1,dt*6);
  if(!tiltOK&&!dragging){const br=[Math.sin(t*.13)*.25,Math.sin(t*.09+1)*.15];cam.parT[0]+=(br[0]-cam.parT[0])*dt*.15;cam.parT[1]+=(br[1]-cam.parT[1])*dt*.15;}
  const wob=busy?[Math.sin(t*5.2)*.25,Math.abs(Math.sin(t*5.2))*.3]:[0,0];
  cam.par[0]+=(cam.parT[0]+wob[0]-cam.par[0])*Math.min(1,dt*3.5);cam.par[1]+=(cam.parT[1]+wob[1]-cam.par[1])*Math.min(1,dt*3.5);
  cam.glitch=Math.max(0,cam.glitch-dt*1.6);cam.flick=Math.max(0,cam.flick-dt*2.5);
  cam.fade+=(cam.fadeT-cam.fade)*Math.min(1,dt*(cam.fadeT>cam.fade?5:1.6));
  if(now>nextEvent)weirdEvent();
  if(gl&&layer.A.tex){const a=rect(layer.A.view),b=rect(layer.B.view);
    gl.uniform2f(U.res,cv.width,cv.height);gl.uniform4f(U.va,a.cx,a.cy,a.w,a.h);gl.uniform4f(U.vb,b.cx,b.cy,b.w,b.h);gl.uniform2f(U.par,cam.par[0],-cam.par[1]);
    gl.uniform1f(U.mixv,layer.B.tex?cam.mix:0);gl.uniform1f(U.t,t);gl.uniform1f(U.glitch,cam.glitch);gl.uniform1f(U.fog,cam.fog);gl.uniform1f(U.fogBoost,cam.fogBoost);gl.uniform1f(U.flick,cam.flick);
    gl.uniform1f(U.grain,.045);gl.uniform1f(U.fade,cam.fade);gl.uniform1f(U.shake,cam.shake);bind();gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  drawSnow(dt,t,walkV);if(!busy)placeSpots();
  requestAnimationFrame(frame);
}

// ---------- start och slut ----------
async function begin(){
  const intro=$('intro');$('btnStart').disabled=true;AUDIO.start();
  try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r==='granted')addEventListener('deviceorientation',onTilt);}else addEventListener('deviceorientation',onTilt);}catch{}
  intro.classList.add('out');const fresh=!Object.keys(S.visited).length;
  await show(S.node);cam.fadeT=fresh?.25:0;$('hud').hidden=false;$('mapBox').hidden=false;renderInv();
  if(fresh){$('placeTime').textContent='00:00';
    const ms=AUDIO.toll(13,1.75,i=>{$('placeTime').textContent=i<13?'00:00':'00:13';cam.flick=.25;if(i===13){cam.glitch=.8;cam.fadeT=0;}});
    await wait(Math.max(ms,800)+400);
    showCard('Alla klockor i Karlstad har just slagit. Du räknade slagen, eller hur?\n\nMitt på torget står någon. Helt stilla. <em>Alldeles för stilla.</em>\n\nGå med pilarna i bilden, eller med W A S D.');
  }else $('placeTime').textContent='00:13';
  setTimeout(()=>intro.hidden=true,2300);
}
function finish(){
  AUDIO.ring(3,()=>{cam.fadeT=1;setTimeout(()=>{const mins=Math.max(1,Math.round((Date.now()-S.t0)/60000));S.done=true;save();
    $('endText').innerHTML=`Du svarar. En röst som låter precis som din egen säger:<br><br><em>”Klockan är tretton noll noll. Tack för att du lyssnade. Nästa natt saknas en timme till.”</em><br><br><span style="font-size:.8em;color:var(--dim)">${mins} min i natten · ${Object.keys(S.visited).length} platser · ${S.hints} ledtrådar</span>`;
    $('end').hidden=false;$('hud').hidden=true;$('inv').hidden=true;$('mapBox').hidden=true;clearSpots();},1600);});
}
$('btnAgain').addEventListener('click',()=>{S=blank();save();location.reload();});
$('btnStart').addEventListener('click',begin);

// ---------- uppstart ----------
(async()=>{
  if(!gl){$('btnStart').textContent='Din webbläsare saknar WebGL';return;}
  try{initGL();}catch(e){console.error(e);$('btnStart').textContent='Grafikfel';return;}
  resize();addEventListener('resize',()=>{resize();if(!busy)placeSpots();});requestAnimationFrame(frame);
  W0=await (await fetch('world.json?v=3')).json();
  for(const [id,n] of Object.entries(W0.nodes))for(const e of n.exits){const pt=PATH_TEXT[id+'>'+e.to];if(pt)e.text=pt;}
  S=load();
  try{await Promise.all([loadImg(srcOf(nodeImg(S.node))),loadImg(depthOf(nodeImg(S.node)))]);$('btnStart').disabled=false;$('btnStart').textContent=Object.keys(S.visited).length?'Fortsätt natten':'Gå ut i natten';}
  catch{$('btnStart').textContent='Kunde inte ladda bilderna';}
})();
window.K13={get state(){return S;},get node(){return S.node;},exits:()=>exitsOf(S.node).map(e=>({to:e.to,rel:e.rel,u:+e.u.toFixed(3),v:+e.v.toFixed(3),ang:Math.round(e.ang)})),
  walk:to=>{const e=exitsOf(S.node).find(x=>x.to===to);if(e)go(e);return !!e;},get busy(){return busy;},teleport:id=>show(id),
  use:id=>{const sp=[...(SPOTS[S.node]||[]),...(NODE_SPOTS[S.node]||[])].find(s=>s.id===id&&(!s.when||s.when(S)));if(sp){S.seen[S.node+':'+id]=1;sp.act(S,api);}return !!sp;},
  answer:v=>{$('answerIn').value=v;$('answer').requestSubmit();},ok:()=>$('cardOk').click(),card:()=>$('card').hidden?null:$('cardText').textContent,reset:()=>{S=blank();save();},cam,big:BIG};
