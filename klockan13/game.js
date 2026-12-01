// KLOCKAN 13: bildmotor (WebGL med djupparallax, dimma, övertoning, glitch, filmkorn), snö, gränssnitt och gåtkedja.
import {PLACES,ORDER,SPOTS,HINTS,WHISPERS,stage,norm} from './story.js?v=1';
import {createAudio} from './audio.js?v=1';

const $=id=>document.getElementById(id);
const AUDIO=createAudio();
const SAVE='klockan13:v1';
const IMG_AR=3840/2144;
const blank=()=>({v:1,place:'torget',unlocked:['torget'],f:{},inv:[],seen:{},hints:0,t0:Date.now(),done:false});
let S=load();
function load(){try{const o=JSON.parse(localStorage.getItem(SAVE)||'null');if(o&&o.v===1&&PLACES[o.place])return Object.assign(blank(),o);}catch{}return blank();}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S));}catch{}}

// ---------- WebGL ----------
const cv=$('gl'),gl=cv.getContext('webgl',{antialias:false,alpha:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
const VS=`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 v;
uniform sampler2D A,B,D,DB;uniform vec2 res,par;uniform vec4 view;uniform float mixv,t,glitch,fog,flick,grain,seed,fade;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec2 base(vec2 q){return view.xy+(q-.5)*view.zw;}
vec2 px(vec2 uv,sampler2D dm){float d=texture2D(dm,uv).r;vec2 o=par*(d-.32)*.018;d=texture2D(dm,uv-o).r;o=par*(d-.32)*.018;d=texture2D(dm,uv-o).r;return uv-par*(d-.32)*.018;}
vec3 samp(sampler2D tx,vec2 uv,float ca){if(ca<.0005)return texture2D(tx,uv).rgb;return vec3(texture2D(tx,uv+vec2(ca,0)).r,texture2D(tx,uv).g,texture2D(tx,uv-vec2(ca,0)).b);}
void main(){
  vec2 q=v;
  float row=floor(q.y*48.);float gg=glitch*step(.62,h(vec2(row,floor(t*24.)+seed)));q.x+=(h(vec2(row*3.1,floor(t*30.)))-.5)*.06*gg;
  vec2 uv=base(q);
  float ca=.0016*glitch+.0003;
  vec2 ua=px(uv,D),ub=px(uv,DB);
  vec3 a=samp(A,ua,ca),b=samp(B,ub,ca);
  float nz=fbm(uv*vec2(9.,5.)+vec2(t*.05,0.));
  float m=smoothstep(nz-.18,nz+.18,mixv*1.36-.18);
  vec3 c=mix(a,b,m);
  float d=mix(texture2D(D,ua).r,texture2D(DB,ub).r,m);
  // dimma: långsamt drivande, tätast långt bort och nära marken
  float f1=fbm(vec2(uv.x*2.2+t*.012,uv.y*5.-t*.004));float f2=fbm(vec2(uv.x*5.5-t*.02,uv.y*9.));
  float far=pow(1.-d,1.6);float ground=smoothstep(.15,.62,1.-uv.y)*.6+.4;
  float fogv=fog*far*ground*(.55*f1+.45*f2);
  c=mix(c,vec3(.50,.56,.60)*(.5+.7*f1),clamp(fogv*.55,0.,.55));
  c*=1.-flick*.55;
  // filmkorn, vinjett, svag färgning
  float g=h(q*res+fract(t*13.)*91.)-.5;c+=g*grain;
  vec2 vq=v-.5;c*=1.-dot(vq,vq)*.85;
  c=pow(max(c,0.),vec3(1.03));
  c*=1.-fade;
  gl_FragColor=vec4(c,1.);
}`;
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
let prog,U={},texA,texB,texD,texDB;
const maxTex=gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):0;
function initGL(){
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  for(const k of ['A','B','D','DB','res','par','view','mixv','t','glitch','fog','flick','grain','seed','fade'])U[k]=gl.getUniformLocation(prog,k);
  gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform1i(U.D,2);gl.uniform1i(U.DB,3);
  texA=gl.createTexture();texB=gl.createTexture();texD=gl.createTexture();texDB=gl.createTexture();
}
function upload(tex,img){gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}

// Bildstorlek: 3840 px på stora skärmar, 2048 px annars (och alltid om grafikkortet inte klarar 4096).
const BIG=maxTex>=4096&&Math.max(innerWidth,innerHeight)*Math.min(devicePixelRatio||1,2)>1700&&!/[?&]lite\b/.test(location.search);
const cache=new Map();
function loadImg(src){if(cache.has(src))return cache.get(src);const p=new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=no;i.src=src;});cache.set(src,p);return p;}
const srcOf=(n,v='')=>`img/${n}${v}${BIG?'':'_m'}.jpg`;
const loadPlace=n=>Promise.all([loadImg(srcOf(n)),loadImg(srcOf(n,'_b')),loadImg(`img/${n}_d.jpg`)]);

// ---------- vy och kamera ----------
let W=0,H=0,DPR=1;
const cam={pan:0,panT:0,panY:0,zoom:1.07,par:[0,0],parT:[0,0],mix:0,mixT:0,glitch:0,flick:0,fade:1,fadeT:1};
function resize(){DPR=Math.min(devicePixelRatio||1,BIG?2:1.6);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);fx.width=Math.round(W*Math.min(DPR,1.5));fx.height=Math.round(H*Math.min(DPR,1.5));if(gl)gl.viewport(0,0,cv.width,cv.height);placeSpots();}
function view(){const sAR=W/H;let w=1,h=1;if(sAR<IMG_AR)w=sAR/IMG_AR;else h=IMG_AR/sAR;w/=cam.zoom;h/=cam.zoom;const cx=.5+cam.pan*(1-w)/2,cy=.5+cam.panY*(1-h)/2;return {w,h,cx,cy};}
// bildkoordinat (x åt höger, y nedåt) → skärm
function toScreen(x,y){const v=view();return [((x-v.cx)/v.w+.5)*W,(1-((1-y-v.cy)/v.h+.5))*H];}

// ---------- snö ----------
const fx=$('fx'),fc=fx.getContext('2d');let flakes=[],snowCfg=null;
const sprite=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.35,'rgba(240,245,255,.55)');r.addColorStop(1,'rgba(240,245,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return c;})();
function setSnow(cfg){snowCfg=cfg;const n=Math.round(cfg.n*(W*H>900000?1:.6));flakes=Array.from({length:n},()=>newFlake(true));}
function newFlake(any){const z=Math.random();return {x:Math.random(),y:any?Math.random():(snowCfg.dir>0?-.05:1.05),z,s:(1.2+z*z*5.5)*snowCfg.size,v:(.025+z*.11)*snowCfg.speed,ph:Math.random()*6.28,w:.3+Math.random()*.9};}
function drawSnow(dt,t){
  const cw=fx.width,ch=fx.height;fc.clearRect(0,0,cw,ch);if(!snowCfg)return;const k=cw/W;
  for(const f of flakes){f.y+=f.v*dt*snowCfg.dir;f.x+=Math.sin(t*.6*f.w+f.ph)*.0009*f.w+(.0025*dt)*(f.z-.4);
    if(f.y>1.06||f.y<-.06||f.x<-.05||f.x>1.05)Object.assign(f,newFlake(false),{x:Math.random()});
    const px=(f.x+cam.par[0]*f.z*.012)*W*k,py=(f.y+cam.par[1]*f.z*.008)*H*k,s=f.s*k;
    fc.globalAlpha=.25+f.z*.6;fc.drawImage(sprite,px-s,py-s,s*2,s*2);}
  fc.globalAlpha=1;
}

// ---------- platser ----------
let cur=null,loading=false;
async function goPlace(name,{instant=false}={}){
  if(loading||!PLACES[name])return;loading=true;hideCard();AUDIO.play('tick');
  cam.fadeT=1;if(!instant)await wait(900);
  const [a,b,d]=await loadPlace(name);upload(texA,a);upload(texB,b);upload(texD,d);upload(texDB,d);
  cur=name;S.place=name;save();
  cam.mix=cam.mixT=revealed(name)?1:0;cam.pan=cam.panT=0;cam.zoom=1.12;
  $('placeName').textContent=PLACES[name].name;setSnow(PLACES[name].snow);renderPlaces();buildSpots();
  cam.fadeT=0;loading=false;
  ORDER.forEach(n=>{if(S.unlocked.includes(n)&&n!==name)loadPlace(n).catch(()=>{});});
  nextEvent=performance.now()+rand(9000,16000);
}
const revealed=n=>!!S.f[{torget:'torgetB',freds:'fredsB',domkyrkan:'domB',alven:'alvenB',kungsgatan:'kungB',sandgrund:'sandB'}[n]];
function reveal(ms=2400){cam.glitch=1;cam.mixT=1;mixSpeed=1000/ms;}
let mixSpeed=.5;

// ---------- interaktionspunkter ----------
let spotEls=[];
function buildSpots(){
  const box=$('spots');box.replaceChildren();spotEls=[];
  for(const sp of SPOTS[cur]){if(sp.when&&!sp.when(S))continue;
    const b=document.createElement('button');b.type='button';b.className='spot'+(sp.key?' key':'')+(S.seen[cur+':'+sp.id]?' seen':'');b.setAttribute('aria-label',sp.label);
    const l=document.createElement('span');l.textContent=sp.label;b.append(l);
    b.addEventListener('click',e=>{e.stopPropagation();if(dragged)return;useSpot(sp);});box.append(b);spotEls.push([b,sp]);
    setTimeout(()=>b.classList.add('on'),400+Math.random()*900);}
  placeSpots();
}
function placeSpots(){for(const [b,sp] of spotEls){const [x,y]=toScreen(sp.x,sp.y);b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;b.hidden=x<-30||x>W+30||y<-30||y>H+30;}}
function useSpot(sp){S.seen[cur+':'+sp.id]=1;save();sp.act(S,api);}
const api={
  say:(txt,after)=>showCard(txt,{after}),
  ask:(txt,answers,ok,wrong)=>showCard(txt,{answers:answers.map(norm),ok,wrong}),
  reveal:(ms)=>reveal(ms),
  give:(item)=>{if(!S.inv.includes(item)){S.inv.push(item);save();renderInv(item);}},
  unlock:(p)=>{if(!S.unlocked.includes(p)){S.unlocked.push(p);save();renderPlaces(p);loadPlace(p).catch(()=>{});}},
  sfx:(n)=>AUDIO.play(n),
  end:()=>finish()
};

// ---------- kort med text och svar ----------
let typing=0,cardAfter=null,cardAsk=null,wrongN=0,cardHtml='';
function showCard(txt,{after=null,answers=null,ok=null,wrong=null}={}){
  const card=$('card'),p=$('cardText'),form=$('answer');card.hidden=false;card.style.animation='none';void card.offsetWidth;card.style.animation='';
  cardAfter=after;cardAsk=answers?{answers,ok,wrong}:null;wrongN=0;form.hidden=!answers;$('cardOk').textContent=answers?'Inte nu':'Fortsätt';$('answerIn').value='';
  clearInterval(typing);const html=cardHtml=txt.replace(/\n/g,'<br>');let i=0;p.innerHTML='';
  // skrivmaskin: tecken för tecken, taggar hoppas över
  typing=setInterval(()=>{if(i>=html.length){clearInterval(typing);if(answers)$('answerIn').focus({preventScroll:true});return;}
    if(html[i]==='<'){i=html.indexOf('>',i)+1;}else i++;p.innerHTML=html.slice(0,i);},18);
}
function finishTyping(){const p=$('cardText');if(typing){clearInterval(typing);typing=0;p.innerHTML=cardHtml;}return p;}
function hideCard(){$('card').hidden=true;clearInterval(typing);cardAsk=null;}
$('cardOk').addEventListener('click',()=>{const f=cardAfter;hideCard();buildSpots();f?.();});
$('answer').addEventListener('submit',e=>{e.preventDefault();if(!cardAsk)return;const v=norm($('answerIn').value);if(!v)return;
  if(cardAsk.answers.includes(v)||cardAsk.answers.includes(v.replace(/^(en|ett|den|det)(?=.)/,''))){const ok=cardAsk.ok;hideCard();ok();buildSpots();return;}
  const form=$('answer');form.classList.remove('bad');void form.offsetWidth;form.classList.add('bad');AUDIO.play('whisper');cam.flick=.8;
  const lines=cardAsk.wrong||['Nej.'];const ln=lines[Math.min(wrongN,lines.length-1)];wrongN++;
  const p=$('cardText');finishTyping();p.innerHTML=p.innerHTML.replace(/<br><br><i class="wr">.*<\/i>$/,'')+'<br><br><i class="wr" style="color:#c9a27a">'+ln+'</i>';$('answerIn').select();});
$('card').addEventListener('click',e=>{if(e.target.closest('#cardText'))finishTyping();});

// ---------- gränssnitt ----------
function renderPlaces(fresh){const nav=$('places');nav.replaceChildren();for(const n of ORDER){if(!S.unlocked.includes(n))continue;const b=document.createElement('button');b.type='button';b.textContent=PLACES[n].name;
  if(n===cur)b.className='here';if(n===fresh)b.classList.add('new');b.addEventListener('click',()=>{if(n!==cur)goPlace(n);});nav.append(b);}}
function renderInv(fresh){const box=$('inv');box.replaceChildren();for(const it of S.inv){const i=document.createElement('i');i.textContent=it;if(it===fresh)i.className='new';box.append(i);}box.hidden=!S.inv.length;}
$('btnHint').addEventListener('click',()=>{const st=stage(S),h=HINTS[st];S.hints++;save();AUDIO.play('whisper');
  const k=(S.hk=S.hk||{})[st]=Math.min(((S.hk[st])||0)+1,2);save();showCard('<em>Natten viskar:</em>\n'+(h[k-1]||h[0])+(k===1&&h[1]?'\n\n(Fråga igen för en tydligare ledtråd.)':''));});
$('btnSound').addEventListener('click',()=>{AUDIO.setMuted(!AUDIO.muted);$('btnSound').classList.toggle('off',AUDIO.muted);try{localStorage.setItem('klockan13:mute',AUDIO.muted?'1':'0');}catch{}});
try{if(localStorage.getItem('klockan13:mute')==='1'){AUDIO.setMuted(true);$('btnSound').classList.add('off');}}catch{}

// ---------- kusliga händelser ----------
let nextEvent=Infinity;
const rand=(a,b)=>a+Math.random()*(b-a);
function weirdEvent(){
  if(!cur||!$('card').hidden&&cardAsk)return;
  const r=Math.random(),isRev=revealed(cur);
  if(r<.34&&!isRev){ // blixtsnabb glimt av det som komma skall
    cam.mix=1;cam.glitch=.6;AUDIO.play('tick');setTimeout(()=>{cam.mix=0;},70+Math.random()*60);
  }else if(r<.6){ // lamporna fladdrar
    let n=0;const f=()=>{cam.flick=Math.random()*.9;if(++n<7)setTimeout(f,40+Math.random()*120);else cam.flick=0;};f();
  }else if(r<.85){ // viskning
    AUDIO.play('whisper');const w=document.createElement('p');w.textContent=WHISPERS[Math.floor(Math.random()*WHISPERS.length)];w.style.left=rand(8,70)+'%';w.style.top=rand(18,70)+'%';$('whisper').append(w);setTimeout(()=>w.remove(),6500);
  }else{ cam.glitch=.45;AUDIO.play('glitch'); }
  nextEvent=performance.now()+rand(14000,32000);
}

// ---------- inmatning: dra för att panorera, mus och lutning ger parallax ----------
let dragging=false,dragged=false,lx=0,ly=0,dsum=0;
addEventListener('pointerdown',e=>{if(e.target.closest('button,#card,input'))return;dragging=true;dragged=false;dsum=0;lx=e.clientX;ly=e.clientY;});
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){cam.parT=[(e.clientX/W-.5)*2,(e.clientY/H-.5)*2];}
  if(!dragging)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;dsum+=Math.abs(dx)+Math.abs(dy);if(dsum>8)dragged=true;
  const v=view(),ox=(1-v.w)*W/v.w,oy=(1-v.h)*H/v.h;if(ox>1)cam.panT=clamp(cam.panT-dx/ox*2,-1,1);if(oy>1)cam.panY=clamp(cam.panY+dy/oy*2,-1,1);
  if(e.pointerType!=='mouse')cam.parT=[clamp(cam.parT[0]+dx*.004,-1,1),clamp(cam.parT[1]+dy*.004,-1,1)];});
addEventListener('pointerup',()=>{dragging=false;setTimeout(()=>dragged=false,0);});
addEventListener('pointercancel',()=>{dragging=false;});
let tiltOK=false;
function onTilt(e){if(e.gamma==null)return;tiltOK=true;cam.parT=[clamp(e.gamma/25,-1,1),clamp((e.beta-45)/25,-1,1)];}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// ---------- huvudloop ----------
let last=performance.now(),T0=last;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-T0)/1000;
  cam.pan+=(cam.panT-cam.pan)*Math.min(1,dt*6);cam.zoom+=(1.07-cam.zoom)*Math.min(1,dt*.5);
  // långsam "andning" i kameran även när ingen rör något
  const br=[Math.sin(t*.13)*.25,Math.sin(t*.09+1)*.15];if(!tiltOK&&!dragging){cam.parT[0]+=(br[0]-cam.parT[0])*dt*.15;cam.parT[1]+=(br[1]-cam.parT[1])*dt*.15;}
  cam.par[0]+=(cam.parT[0]-cam.par[0])*Math.min(1,dt*3.5);cam.par[1]+=(cam.parT[1]-cam.par[1])*Math.min(1,dt*3.5);
  if(cam.mix<cam.mixT)cam.mix=Math.min(cam.mixT,cam.mix+dt*mixSpeed);
  cam.glitch=Math.max(0,cam.glitch-dt*1.6);cam.flick=Math.max(0,cam.flick-dt*2.5);
  cam.fade+=(cam.fadeT-cam.fade)*Math.min(1,dt*(cam.fadeT>cam.fade?5:1.6));
  if(now>nextEvent)weirdEvent();
  if(gl&&cur){const v=view();
    gl.uniform2f(U.res,cv.width,cv.height);gl.uniform4f(U.view,v.cx,v.cy,v.w,v.h);gl.uniform2f(U.par,cam.par[0],-cam.par[1]);
    gl.uniform1f(U.mixv,cam.mix);gl.uniform1f(U.t,t);gl.uniform1f(U.glitch,cam.glitch);gl.uniform1f(U.fog,1);gl.uniform1f(U.flick,cam.flick);gl.uniform1f(U.grain,.045);gl.uniform1f(U.seed,Math.floor(t));gl.uniform1f(U.fade,cam.fade);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texA);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texB);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,texD);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,texDB);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  drawSnow(dt,t);placeSpots();
  requestAnimationFrame(frame);
}

// ---------- start och slut ----------
async function begin(){
  const intro=$('intro');$('btnStart').disabled=true;AUDIO.start();
  try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r==='granted')addEventListener('deviceorientation',onTilt);}else addEventListener('deviceorientation',onTilt);}catch{}
  intro.classList.add('out');
  const fresh=!S.f.torgetB&&!S.inv.length;
  await goPlace(S.place,{instant:true});
  $('hud').hidden=false;$('places').hidden=false;renderInv();
  if(fresh){$('placeTime').textContent='00:00';cam.fadeT=.25;
    const ms=AUDIO.toll(13,1.75,i=>{$('placeTime').textContent=i<13?'00:00':'00:13';cam.flick=.25;if(i===13){cam.glitch=.8;cam.fadeT=0;}});
    await wait(Math.max(ms,800)+400);
    showCard('Alla klockor i Karlstad har just slagit. Du räknade slagen, eller hur?\n\nMitt på torget står någon. Helt stilla. <em>Alldeles för stilla.</em>');
  }else{$('placeTime').textContent='00:13';}
  setTimeout(()=>intro.hidden=true,2300);
}
function finish(){
  AUDIO.ring(3,()=>{cam.fadeT=1;setTimeout(()=>{
    const mins=Math.max(1,Math.round((Date.now()-S.t0)/60000));S.done=true;save();
    $('endText').innerHTML=`Du svarar. En röst som låter precis som din egen säger:<br><br><em>”Klockan är tretton noll noll. Tack för att du lyssnade. Nästa natt saknas en timme till.”</em><br><br><span style="font-size:.8em;color:var(--dim)">${mins} min i natten · ${S.hints} ledtrådar</span>`;
    $('end').hidden=false;$('hud').hidden=true;$('places').hidden=true;$('inv').hidden=true;$('spots').replaceChildren();spotEls=[];},1600);});
}
$('btnAgain').addEventListener('click',()=>{S=blank();save();location.reload();});
$('btnStart').addEventListener('click',begin);

// ---------- uppstart ----------
if(!gl){$('btnStart').textContent='Din webbläsare saknar WebGL';}
else{
  try{initGL();}catch(e){console.error(e);$('btnStart').textContent='Grafikfel';throw e;}
  resize();addEventListener('resize',resize);requestAnimationFrame(frame);
  loadPlace(S.place).then(()=>{$('btnStart').disabled=false;$('btnStart').textContent=S.f.torgetB||S.inv.length?'Fortsätt natten':'Gå ut i natten';}).catch(()=>{$('btnStart').textContent='Kunde inte ladda bilderna';});
}
// för tester
window.K13={get state(){return S;},go:goPlace,get place(){return cur;},spots:()=>spotEls.map(([b,sp])=>({id:sp.id,x:sp.x,y:sp.y,hidden:b.hidden})),use:id=>{const e=spotEls.find(([,sp])=>sp.id===id);if(e)useSpot(e[1]);return !!e;},
  answer:v=>{$('answerIn').value=v;$('answer').requestSubmit();},ok:()=>$('cardOk').click(),card:()=>$('card').hidden?null:$('cardText').textContent,reset:()=>{S=blank();save();},cam,big:BIG};
