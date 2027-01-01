import {attachChallenge} from './utmaning.mjs?v=220';
import {followVisibility} from './reseljud.mjs?v=22';
// Isflaken. Till fots över Klarälven från Orrholmen till Mariebergsskogen, i mörker, med en ficklampa.
//   Lampan    håll in: lampan tänds och ljuskäglan ligger där du siktar. Släpp: du hoppar dit ljuset ligger.
//             Sikta fritt åt alla håll. Lägger du ljuset på ditt eget flak och släpper står du kvar.
//   Älven     isen kommer drivande snett emot dig ur dimman uppströms, fortare mitt i älven. Flaket du står på driver också.
//             Du hoppar dit flaket kommer att vara. Ringen i ljuset lyser när hoppet ser ut att bära.
//   Tyngden   flaken gungar när du landar och lutar om du står på kanten. Små flak sjunker fortare än stora.
//   Svartis   tunn blank nyis. Den ser ut att bära och brister nästan genast.
//   Jakten    från mitten av älven söker sig något blekt mot flaket du står på och slår sönder det underifrån.
//             Lyser du på det viker det undan. Men lampan är också ditt sikte.
//   Slutet    isen bakom dig sjunker. Stranden vid Naturum växer fram ur dimman.
//   Fallet    du hamnar under isen (img/is_under*). Simma mot ljuset: tryck, tryck, tryck. Tredje fallet, eller för långsam simning, och älven tar dig.
// Styrning   fingret: håll och dra för att sikta, släpp för att hoppa. Mus: håll knappen, peka, släpp. Tangenter: håll mellanslag, pilar siktar.
//            Handkontroll: håll A, vänster spak siktar. Esc eller B kliver tillbaka (bara från strandisen).
// startIsflak({muted,touch,debug,seed}) svarar med ett löfte: {result:'klar'|'tagen'|'klev', fall}.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s;});
const NEAR=.2,FAR=400,FOG0=22,FOG1=74,EYE=1.7,WD=78,SPAN=64,REACH=8.6,YAW0=-.2; // älvens bredd, hur långt du når, blicken snett uppströms
// flakens halva utsträckning i sin ruta: ark 1 (img/styr_flak) och ark 2 (img/is_flak2: svartis, svartis, fotspår, hål, sprucket, stort)
const T1=[[.22,.33],[.30,.12],[.18,.23],[.155,.30],[0,0],[.26,.32]],T2=[[.24,.33],[.20,.36],[.22,.32],[.29,.37],[.20,.37],[.34,.37]];
const CAM=`vec3 p=aP.xyz-vec3(0.,uH,0.);float c=cos(uAng.x),s=sin(uAng.x);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
c=cos(uAng.y);s=sin(uAng.y);p=vec3(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);c=cos(uAng.z);s=sin(uAng.z);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
gl_Position=vec4(p.x*uProj.x,p.y*uProj.y,p.z*uProj.z+uProj.w,p.z);`;
const LJUS=`uniform vec4 uL;uniform float uAmb;float ljus(vec2 r){vec2 d=r-uL.xy;return exp(-dot(d,d)/(uL.w*uL.w))*uL.z+exp(-dot(r,r)/7.)*.28;}`;
const VS=`#version 300 es
in vec3 aP;in vec2 aUV;in float aA;uniform vec3 uAng;uniform vec4 uProj;uniform float uH;out vec2 vUV;out float vA;out vec3 vW;
void main(){${CAM}vUV=aUV;vA=aA;vW=vec3(aP.x,aP.z,p.z);}`;
const FS_W=`#version 300 es
precision highp float;in vec3 vW;out vec4 o;uniform sampler2D uT;uniform float uTime;uniform vec2 uPos,uFog;uniform vec4 uSk;${LJUS}
void main(){vec2 w=vW.xy+uPos;vec3 a=texture(uT,w/7.+vec2(uTime*.05,0.)).rgb,b=texture(uT,w.yx/17.+vec2(.3,uTime*.02)).rgb,c=texture(uT,w/2.3+vec2(uTime*.08,0.)).rgb;
vec3 col=a*b*5.+c*c*.9+a*.12;col=mix(vec3(dot(col,vec3(.333))),col,.55)*.5+vec3(.004,.007,.010);float l=ljus(vW.xy);col*=uAmb+1.5*l;col+=c*l*vec3(.05,.045,.03);
vec2 d=(vW.xy-uSk.xy)/vec2(1.3,1.3+2.6*uSk.w);float sk=exp(-dot(d,d))*uSk.z;col+=vec3(.20,.27,.25)*sk*(.3+2.4*a.g)*(1.+2.2*l); // det bleka under ytan
float f=smoothstep(uFog.x,uFog.y,vW.z);o=vec4(col,1.-f);}`;
const FS_F=`#version 300 es
precision highp float;in vec2 vUV;in float vA;in vec3 vW;out vec4 o;uniform sampler2D uT;uniform vec2 uFog;${LJUS}
void main(){vec3 c=texture(uT,vUV).rgb;float m=max(c.r,max(c.g,c.b)),a=smoothstep(.035,.15,m);float f=smoothstep(uFog.x,uFog.y,vW.z),l=ljus(vW.xy);
float v=clamp(vA,0.,1.);c*=mix(vec3(.9,.95,1.)*uAmb,vec3(1.25,1.2,1.08),clamp(l,0.,1.))*mix(vec3(.3,.45,.5),vec3(1.),v);o=vec4(c,a*(.5+.5*v)*(1.-f));}`;
const FS_R=`#version 300 es
precision highp float;in vec2 vUV;in float vA;in vec3 vW;out vec4 o;
void main(){float r=length(vUV-.5)*2.,a=smoothstep(.09,.0,abs(r-.8));o=vec4(vec3(1.,.96,.84),a*vA);}`;
const VS_Q=`#version 300 es
in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,0.,1.);}`;
const FS_B=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;uniform sampler2D uT;uniform vec4 uBg;uniform float uRoll,uAsp,uDim,uHor,uA;
void main(){vec2 p=vec2(vP.x*uAsp,vP.y);float c=cos(-uRoll),s=sin(-uRoll);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.x/=uAsp;
vec2 uv=vec2(.5+(p.x-uBg.x)/uBg.z,uHor+(uBg.y-p.y)/uBg.w);float e=smoothstep(0.,.03,uv.x)*smoothstep(1.,.97,uv.x)*smoothstep(0.,.04,uv.y);uv=clamp(uv,vec2(.002),vec2(.998,uHor+.003));o=vec4(texture(uT,uv).rgb*uDim,uA*mix(e,1.,step(.999,uA)));}`;
const VS_S=`#version 300 es
in vec4 aP;uniform vec3 uAng;uniform vec4 uProj;uniform float uH,uPx;out float vA;
void main(){${CAM}vA=aP.w*smoothstep(36.,7.,p.z)*smoothstep(.3,1.4,p.z);gl_PointSize=clamp(uPx*.05/max(p.z,.4),1.,uPx*.012);}`;
const FS_S=`#version 300 es
precision highp float;in float vA;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.08,length(d));o=vec4(vec3(.80,.86,.92),a*vA*.7);}`;
export async function startIsflak(o={}){
  const st=document.createElement('style');st.textContent=`#isflak{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;transition:opacity .9s;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#isflak.ut{opacity:0}
#isflak canvas,#isUnder{position:absolute;inset:0;width:100%;height:100%;display:block}
#isUnder{background:#000 center/cover no-repeat;opacity:0;transition:opacity .5s;pointer-events:none;will-change:transform,filter}
#isSub{position:absolute;left:50%;top:10%;transform:translateX(-50%);width:min(760px,86vw);margin:0;text-align:center;font:italic 400 clamp(15px,2.1vw,24px)/1.35 var(--serif,Georgia,serif);color:rgba(240,234,222,.95);text-shadow:0 2px 14px #000,0 0 4px #000;opacity:0;transition:opacity .8s;white-space:pre-line;pointer-events:none}
#isSub.in{opacity:1}#isKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 var(--sans,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.6);white-space:nowrap;pointer-events:none;transition:opacity 1.5s}
#isUt{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));font:600 10px/1 var(--sans,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.8);background:rgba(10,12,14,.55);border:1px solid rgba(233,228,216,.25);border-radius:999px;padding:9px 13px;transition:opacity .6s}`;
  document.head.append(st);
  const box=document.createElement('div');box.id='isflak';box.style.opacity='0';box.innerHTML='<canvas></canvas><div id="isUnder"></div><p id="isSub"></p><p id="isKeys"></p><button type="button" id="isUt">Kliv tillbaka</button>';document.body.append(box);
  const cv=box.querySelector('canvas'),under=box.querySelector('#isUnder'),sub=box.querySelector('#isSub'),keys=box.querySelector('#isKeys'),btnUt=box.querySelector('#isUt');
  const HJ=o.touch?'håll och dra: lampan siktar · släpp: hoppa':'håll musknappen eller mellanslag: lampan siktar · släpp: hoppa';keys.textContent=HJ;
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  let res;const P=new Promise(r=>res=r);const ingen=()=>{box.remove();st.remove();return {result:'klev',fall:0,ingen3d:true};};
  if(!gl)return ingen();
  const suf=o.touch?'_m':'';
  const [iBg,iVat,iF1,iF2,iMf,iMn]=await Promise.all([load('img/ranna_skugga'+suf+'.jpg?v=1'),load('img/styr_vatten'+suf+'.jpg?v=1'),load('img/styr_flak.jpg?v=1'),load('img/is_flak2.jpg?v=1'),load('img/vy_mb_f'+suf+'.jpg?v=1'),load('img/vy_mb_n'+suf+'.jpg?v=1')]);
  if(!iBg||!iVat||!iF1||!iF2)return ingen();
  const UNDER=['is_under','is_under3','is_under2'].map(n=>'img/'+n+suf+'.jpg?v=1');UNDER.forEach(u=>load(u));
  // ---------- gl ----------
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x;};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return {p,u,a:k=>gl.getAttribLocation(p,k)};};
  const tex=(im,rep,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    const w=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));}
    else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;};
  const tBg=tex(iBg,false,false),tVat=tex(iVat,true,true),tF=[tex(iF1,false,true),tex(iF2,false,true)],tMf=iMf&&tex(iMf,false,false),tMn=iMn&&tex(iMn,false,false);
  const pW=prog(VS,FS_W),pF=prog(VS,FS_F),pR=prog(VS,FS_R),pB=prog(VS_Q,FS_B),pS=prog(VS_S,FS_S);
  const bQuad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bQuad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const bWat=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bWat);{const X=150,Z0=-30,Z1=140;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-X,0,Z0,0,0,1, X,0,Z0,0,0,1, -X,0,Z1,0,0,1, X,0,Z1,0,0,1]),gl.STATIC_DRAW);}
  const MAXQ=260,fArr=[new Float32Array(MAXQ*36),new Float32Array(MAXQ*36)],bFl=[gl.createBuffer(),gl.createBuffer()];
  const rArr=new Float32Array(36),bRing=gl.createBuffer();
  const NS=o.touch?220:360,sArr=new Float32Array(NS*4),bSn=gl.createBuffer();
  for(let i=0;i<NS;i++){sArr[i*4]=(Math.random()-.5)*40;sArr[i*4+1]=Math.random()*8;sArr[i*4+2]=Math.random()*40-4;sArr[i*4+3]=.35+Math.random()*.65;}
  // ---------- ljud ----------
  let ac=null,lp=null,bedG=null,hjG=null;
  const noiseBuf=()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
  try{if(!o.muted){ac=new (window.AudioContext||window.webkitAudioContext)();const m=ac.createGain();m.gain.value=.9;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(m);m.connect(ac.destination);
    const w=ac.createBufferSource();w.buffer=noiseBuf();w.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=380;bedG=ac.createGain();bedG.gain.value=.10;w.connect(wf);wf.connect(bedG);bedG.connect(lp);w.start();
    // det under ytan: en låg ton som växer när det närmar sig
    const os=ac.createOscillator();os.type='sine';os.frequency.value=41;const o2=ac.createOscillator();o2.type='sine';o2.frequency.value=43.5;hjG=ac.createGain();hjG.gain.value=0;os.connect(hjG);o2.connect(hjG);hjG.connect(lp);os.start();o2.start();}}catch(e){ac=null;}
  const detachSound=followVisibility(ac);
  const burst=(dur,f0,f1,type,vol,q=.8)=>{if(!ac)return;const s=ac.createBufferSource();s.buffer=noiseBuf();const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;const gg=ac.createGain(),t=ac.currentTime;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gg);gg.connect(lp);s.start(t);s.stop(t+dur+.05);};
  const thump=(f=55,vol=.6,d=.5)=>{if(!ac)return;const os=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime;os.frequency.setValueAtTime(f*1.8,t);os.frequency.exponentialRampToValueAtTime(f,t+.12);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(gg);gg.connect(lp);os.start(t);os.stop(t+d+.05);};
  const creak=()=>{if(!ac)return;const os=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime,f=70+Math.random()*60;os.type='sawtooth';os.frequency.setValueAtTime(f,t);os.frequency.linearRampToValueAtTime(f*(1.5+Math.random()),t+.5);gg.gain.setValueAtTime(.0001,t);gg.gain.linearRampToValueAtTime(.09,t+.08);gg.gain.exponentialRampToValueAtTime(.0001,t+.6);const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=500;bf.Q.value=3;os.connect(bf);bf.connect(gg);gg.connect(lp);os.start(t);os.stop(t+.65);};
  const crack=()=>{burst(.35,1800,300,'bandpass',.5,3);thump(60,.5,.5);};
  const tunt=()=>{burst(.25,5200,1800,'bandpass',.35,6);burst(.5,3000,900,'highpass',.2,1);}; // svartisens spröda klang
  const land=r=>{thump(r>2.6?44:58,.7,.5);burst(.3,700,150,'lowpass',.35,1);};
  const splash=()=>{burst(1.2,1200,150,'lowpass',.9,.6);burst(.5,3000,600,'highpass',.4,.5);thump(34,1,1.2);};
  const slag=()=>{thump(40,1,.5);burst(.5,900,200,'bandpass',.45,2.5);setTimeout(()=>crack(),160);};
  const vas=()=>{burst(.9,900,3200,'bandpass',.22,2);}; // det viker undan för ljuset
  const klick=()=>burst(.05,2600,1800,'bandpass',.12,4);
  const dov=on=>{if(!ac)return;lp.frequency.setTargetAtTime(on?260:18000,ac.currentTime,on?.05:.4);};
  // ---------- älven ----------
  let seed=(o.seed||(Math.random()*1e9))|0;const rnd=()=>{seed=(seed*1664525+1013904223)|0;return ((seed>>>8)&0xffff)/0x10000;};
  const cur=z=>.35+2.2*Math.pow(Math.sin(Math.PI*clamp(z/WD,0,1)),1.2); // strömmen: stilla vid stränderna, stark mitt i
  const floes=[];
  const mk=(x,z,rx,ark,tile,vx)=>{const T=(ark?T2:T1)[tile],hx=rx/(2*T[0]),hz=hx*.5625;return {x,z,hx,hz,rx,rz:hz*2*T[1],ark,tile,flip:rnd()<.5?1:-1,rot:(rnd()-.5)*.3,a:1,vx,wet:0,dip:0,bar:3.2+rx*1.7};};
  for(let z=4.4,b=0;z<WD-3.6;b++){const m=Math.sin(Math.PI*z/WD),v=cur(z)*(b%2?1.32:.72)*(.94+rnd()*.12),spar=Math.abs(z-27)<2.4,hal=Math.abs(z-49)<2.4;let x=-SPAN+rnd()*4,k=0;
    while(x<SPAN-3){const stor=rnd()<.12||((spar||hal)&&k%3===0),svart=!stor&&z>17&&z<WD-9&&rnd()<.1+.2*m,rx=stor?3.5+rnd()*.5:svart?2+rnd()*.5:2.9-1.05*m+rnd()*.5;
      const f=stor&&spar?mk(x+rx,z,rx,1,2,v):stor&&hal?mk(x+rx,z,rx,1,3,v):stor?mk(x+rx,z,rx,1,5,v):svart?mk(x+rx,z,rx,1,(rnd()*2)|0,v):mk(x+rx,z,rx,0,[0,2,3,5][(rnd()*4)|0],v);
      f.z+=(rnd()-.5)*1.3;if(svart){f.svart=1;f.bar=1.3;}if(stor){f.stor=1;f.bar=13;f.spar=spar;f.hal=hal;}floes.push(f);x+=2*rx+2.8+3.4*m*(.6+rnd()*.8);k++;}
    z+=4.3+rnd()*.9;}
  // strandisen på båda sidor: tätt lagda flak
  for(const [z0,d] of [[0,-1],[WD,1]])for(let r=0;r<3;r++)for(let x=-SPAN+r*3.5;x<SPAN-1;x+=8){const f=mk(x+rnd()*1.2,z0+d*(3.3+r*5.2)+rnd()*.6,4.6+rnd()*.8,r?1:0,5,0);f.fast=1;f.rot=(rnd()-.5)*.5;floes.push(f);}
  for(let i=0;i<40;i++){const hx=1.3+rnd()*2.2,z=2+rnd()*(WD-4);floes.push({x:(rnd()-.5)*2*SPAN,z,hx,hz:hx*.5625,rx:0,rz:0,ark:0,tile:4,flip:1,rot:rnd()*6.28,a:.85,vx:cur(z)*(.8+rnd()*.5),wet:0,dip:0,sma:1});}
  // ---------- tillstånd ----------
  let W=0,H=0,ASP=1,FOV=1,PITCH=.3;const fit=()=>{const d=Math.min(devicePixelRatio||1,o.touch?1.6:2);W=cv.width=Math.round(innerWidth*d);H=cv.height=Math.round(innerHeight*d);ASP=W/H;FOV=ASP<1?1.5:1.08;PITCH=ASP<1?.36:.30;gl.viewport(0,0,W,H);};fit();addEventListener('resize',fit);
  const S={mode:'stå',on:null,ox:0,oz:0,px:0,pz:-1.6,last:null,hold:false,ax:-.4,az:4.6,stand:0,fall:0,lockT:0,jt:0,jT:.6,jx0:0,jz0:0,jx1:0,jz1:0,h:EYE,shake:0,dim:0,done:null,t:0,yaw:YAW0,tilt:0,bob:0,bobV:0,lamp:0,cr:0,said:{},auto:false,swim:null,
    d:{x:0,z:0,mode:'borta',t:0,ljus:0,a:0},WD};
  const say=(t,ms=4800)=>{sub.textContent=t;sub.classList.add('in');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>sub.classList.remove('in'),ms);};
  const once=(k,t,ms)=>{if(S.said[k])return;S.said[k]=1;say(t,ms);};
  const end=r=>{if(S.done)return;session.close();S.done=r;box.classList.add('ut');setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('pointerup',finishPointer);removeEventListener('pointercancel',cancelPointer);removeEventListener('pointermove',pm);removeEventListener('blur',cancelAim);detachSound();try{ac&&ac.close();}catch{}try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}box.remove();st.remove();if(window.ISFLAK)delete window.ISFLAK;res({result:r,fall:S.fall});},1000);};
  const flakVid=(x,z,dt=0)=>{let b=null;for(const f of floes){if(!f.rx||f.wet>.9)continue;const ex=(x-f.x-f.vx*dt)/(f.rx*.95),ez=(z-f.z)/(f.rz*.95);if(ex*ex+ez*ez<1&&(!b||f.fast))b=f;}return b;};
  const bar=f=>Math.max(1.1,f.bar-S.fall*.5);
  const sta=(f,x,z)=>{S.mode='stå';S.on=f;S.stand=0;S.cr=0;S.hold=false;S.ax=-.4;S.az=4.6;if(f&&!f.fast){S.ox=x-f.x;S.oz=z-f.z;f.dip=1;S.bobV=-1.6*(2.6/f.rx);}else{S.on=null;S.px=x;S.pz=z;}};
  const fall=()=>{if(S.mode==='fall'||S.mode==='simma'||S.mode==='tagen'||S.done)return;S.mode='fall';S.ft=0;S.hold=false;splash();S.shake=1;if(!o.practice){btnUt.style.opacity='0';btnUt.style.pointerEvents='none';}
    S.enterWater=()=>{if(S.done)return;dov(true);under.style.backgroundImage=`url(${UNDER[Math.min(S.fall,2)]})`;under.style.opacity='1';under.style.transform='scale(1.02)';under.style.filter='brightness(.9)';
      if(S.fall>=2){S.mode='tagen';say('Tredje gången. Armarna lyder inte längre.\n\nIsen ovanför dig är hel. Ljuset blir mindre.',0);let k=0;const iv=setInterval(()=>{k+=.02;under.style.filter=`brightness(${Math.max(0,.9-k).toFixed(2)})`;under.style.transform=`scale(${(1.02+k*.15).toFixed(3)})`;if(k>=.9){clearInterval(iv);end('tagen');}},80);return;}
      S.mode='simma';S.swim={taps:0,need:9+S.fall*5,t:0,max:5.2-S.fall*.9};keys.textContent=[...(navigator.getGamepads?.()||[])].some(p=>p?.connected)?'Tryck på A upprepade gånger för att simma':o.touch?'tryck, tryck, tryck: simma mot ljuset':'tryck mellanslag eller musknappen: simma mot ljuset';keys.style.opacity='1';
      say(S.fall?'Under isen igen. Någon står däruppe och ser på.\n\nSimma mot ljuset.':'Under isen. Kylan slår luften ur dig.\n\nLjuset där uppe är vägen ut. Simma.',0);};};
  const upp=()=>{S.fall++;S.swim=null;dov(false);under.style.opacity='0';burst(.9,2400,500,'bandpass',.35,1);S.h=EYE-.9;
    let f=null,bd=1e9;for(const g of floes){if(!g.rx||g.svart||g.wet>.3||g.fast)continue;const d=Math.hypot(g.x-S.px,g.z-S.pz)-(g.stor?3:0);if(d<bd){bd=d;f=g;}}
    if(f&&S.pz>3){f.wet=0;f.bar=Math.max(f.bar,6);sta(f,f.x,f.z);}else sta(null,S.px,-1.6);S.lockT=performance.now()+2400;S.d.mode=S.d.mode==='borta'?'borta':'flyr';S.d.t=5;S.d.fx=-1;S.d.fz=0;keys.textContent=HJ;setTimeout(()=>keys.style.opacity='0',5000);
    say(S.fall===1?'Du får tag i en iskant och häver dig upp. Kläderna fryser stela.\n\nEn gång till klarar du. Kanske.':'Upp igen. Du känner inte fingrarna.\n\nNästa gång kommer du inte upp.',5200);};
  const tap=()=>{const w=S.swim;if(!w)return;w.taps++;burst(.25,500,200,'lowpass',.3,1);if(w.taps>=w.need)upp();};
  const tid=d=>.42+.04*d; // tid i luften
  const press=()=>{if(ac&&ac.state==='suspended')ac.resume();if(S.mode==='simma'){tap();return false;}if(S.mode!=='stå'||performance.now()<S.lockT||S.done)return false;if(!S.hold){S.hold=true;klick();}return true;};
  const release=()=>{if(!S.hold||S.mode!=='stå')return;S.hold=false;klick();const d=Math.hypot(S.ax,S.az);if(d<1.5||(S.on&&flakVid(S.px+S.ax,S.pz+S.az,tid(d))===S.on))return; // ljuset på eget flak: stå kvar
    S.mode='hopp';S.jt=0;S.jT=tid(d);S.jx0=S.px;S.jz0=S.pz;S.jx1=S.px+S.ax;S.jz1=S.pz+S.az;S.last=S.on;S.on=null;burst(.25,400,900,'bandpass',.12,1);if(!o.practice){btnUt.style.opacity='0';btnUt.style.pointerEvents='none';}keys.style.opacity='0';};
  const jaga=(x,z)=>{S.d.mode='jagar';S.d.x=x;S.d.z=z;S.d.ljus=0;setTimeout(()=>{if(!S.done)once('jakt','Det kommer mot flaket. Lys på det.',3800);},1500);};
  const ner=()=>{const x=S.px,z=S.pz;if(z>=WD+.4){sta(null,x,z);S.mode='klar';land(4);S.d.mode='borta';say('Fast is under fötterna. Stranden vid Naturum.\n\nBakom dig är älven tom och svart.',0);setTimeout(()=>end('klar'),3800);return;}
    if(z<=.3){sta(null,x,Math.min(z,-.6));land(4);return;}
    const f=flakVid(x,z);if(!f){fall();return;}sta(f,x,z);land(f.rx);S.shake=.3;
    if(f.svart){tunt();S.shake=.5;once('svart','Svartis. Den håller inte.',2400);}
    if(f.spar)once('spar','Fotspår i snön. Barfota.\n\nDe slutar mitt på flaket.',5200);
    if(f.hal){once('hal','Ett hål i isen. Släpspår, från hålet till kanten.\n\nNågot rör sig under dig.',5200);if(S.d.mode==='borta')jaga(f.x+2,f.z+1);}
    if(S.d.mode==='borta'&&z>WD*.5)jaga(x-11,z+6);};
  // ---------- sikta: fingret drar, musen pekar ----------
  const cap=()=>{const d=Math.hypot(S.ax,S.az);if(d>REACH){S.ax*=REACH/d;S.az*=REACH/d;}if(S.az<-2.5)S.az=-2.5;};
  let dx0=0,dy0=0,ax0=0,az0=0,kx=0,kz=0,padA=false,cam={yaw:YAW0,pitch:.3,px:1,py:1};
  const peka=(cx,cy)=>{const nx=cx/innerWidth*2-1,ny=1-cy/innerHeight*2;const x=nx/cam.px,y=ny/cam.py,cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch),y2=y*cp-sp,z2=y*sp+cp,cy2=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),wx=x*cy2+z2*sy,wz=-x*sy+z2*cy2;
    if(y2>-.02){S.ax=wx*40;S.az=wz*40;}else{const t=-S.h/y2;S.ax=wx*t;S.az=wz*t;}cap();};
  let pointer=null;
  const cancelAim=()=>{padA=false;pointer=null;S.hold=false;nere.clear();kset();};
  const cancelPointer=e=>{if(e.pointerId===pointer)cancelAim();};
  const finishPointer=e=>{if(e.pointerId!==pointer)return;pointer=null;release();};
  const pm=e=>{if(!S.hold||pointer!==e.pointerId)return;if(e.pointerType==='mouse'&&!o.touch)peka(e.clientX,e.clientY);else{const k=13/Math.min(innerWidth,innerHeight*1.5);S.ax=ax0+(e.clientX-dx0)*k;S.az=az0-(e.clientY-dy0)*k;cap();}};
  // ---------- varje bildruta ----------
  const quads=[],ATTR=[['aP',3,0],['aUV',2,12],['aA',1,20]];let raf=0,lastT=performance.now();
  const tick=now=>{raf=requestAnimationFrame(tick);if(session.block()){lastT=now;return;}const dt=Math.min(.05,(now-lastT)/1000);lastT=now;S.t+=dt;const D=S.d;
    const slut=S.pz>WD*.7; // ingen väg tillbaka
    for(const f of floes){f.x+=f.vx*dt;if(f.x-S.px>SPAN)f.x-=2*SPAN;else if(f.x-S.px<-SPAN)f.x+=2*SPAN;f.dip*=Math.pow(.02,dt);if(slut&&!f.fast&&f!==S.on&&f.z<S.pz-5)f.wet=Math.min(1,f.wet+dt*.35);}
    if(slut)once('slut','Isen bakom dig sjunker.\n\nDet finns ingen väg tillbaka.',4200);
    if(S.mode==='stå'){const f=S.on;if(!f)S.stand+=dt;if(f){S.px=f.x+S.ox;S.pz=f.z+S.oz;if(now>S.lockT||S.stand<1)S.stand+=dt;const k=S.stand/bar(f);f.wet=ss(.45,1,k);
        if(k>.4&&S.cr<1){S.cr=1;creak();}if(k>.62&&S.cr<2){S.cr=2;creak();S.shake=Math.max(S.shake,.2);}if(k>.82&&S.cr<3){S.cr=3;crack();S.shake=.5;if(!f.svart)say('Flaket ger vika. Hoppa.',1600);}
        if(k>=1)fall();}
      if(S.hold){S.ax+=kx*9*dt;S.az+=kz*9*dt;cap();}
      if(S.auto&&now>S.lockT&&S.mode==='stå'&&S.stand>.5){let best=null;for(const g of floes){if(!g.rx||g.svart||g===f||g.wet>.2)continue;const rz=g.z-S.pz,rx0=g.x-S.px;if(rz<1.2||Math.hypot(rx0,rz)>REACH+3)continue;
          const T=tid(Math.hypot(rx0,rz)),tx=rx0+g.vx*(T+.05),d=Math.hypot(tx,rz);if(d>REACH-.3||d<1.6)continue;const sc=rz-Math.abs(tx)*.35+(g.fast?6:0)+(g.stor?1.5:0);if(!best||sc>best.sc)best={sc,tx,rz};}
        if(!best&&WD-S.pz<REACH-1.2)best={tx:0,rz:WD+1.3-S.pz};if(best){S.hold=true;S.ax=best.tx;S.az=best.rz;release();}}}
    else if(S.mode==='hopp'){S.jt+=dt/S.jT;const k=Math.min(1,S.jt);S.px=lerp(S.jx0,S.jx1,k);S.pz=lerp(S.jz0,S.jz1,k);if(k>=1)ner();}
    else if(S.mode==='fall'){S.ft+=dt;if(S.ft>=.52&&S.enterWater){const start=S.enterWater;S.enterWater=null;start();}}
    else if(S.mode==='simma'&&S.swim){const w=S.swim;w.t+=dt;const p=w.taps/w.need,d=w.t/w.max;under.style.transform=`scale(${(1.02+p*.5).toFixed(3)})`;under.style.filter=`brightness(${clamp(.9+p*.5-d*d*.85,.05,1.5).toFixed(2)})`;
      if(S.auto&&((S.t*8|0)!==((S.t-dt)*8|0)))tap();if(S.swim&&w.t>=w.max){S.swim=null;S.mode='tagen';say('Du hinner inte. Ljuset glider undan.\n\nIsen sluter sig ovanför dig.',0);let q=0;const iv=setInterval(()=>{q+=.03;under.style.filter=`brightness(${Math.max(0,.3-q).toFixed(2)})`;if(q>=.5){clearInterval(iv);end('tagen');}},80);}}
    // lampan och jakten
    S.lamp=lerp(S.lamp,S.hold?1:.0,1-Math.pow(.0005,dt));const lx=S.px+S.ax,lz=S.pz+S.az,fo=S.on;
    if(D.mode!=='borta'){const tx=fo?fo.x:S.px,tz=fo?fo.z:S.pz,dd=Math.hypot(tx-D.x,tz-D.z);D.a=lerp(D.a,1,1-Math.pow(.3,dt));
      if(D.mode==='jagar'){const v=(1.45+S.fall*.25+(slut?.5:0))*(S.mode==='stå'?1:.5);if(dd>.2){D.x+=(tx-D.x)/dd*v*dt;D.z+=(tz-D.z)/dd*v*dt;}
        if(S.hold&&Math.hypot(lx-D.x,lz-D.z)<2.5){D.ljus+=dt;if(D.ljus>.45){D.mode='flyr';D.t=3.2+Math.random()*1.5;D.fx=(D.x-lx)||1;D.fz=(D.z-lz);const n=Math.hypot(D.fx,D.fz)||1;D.fx/=n;D.fz/=n;vas();once('vek','Det viker undan för ljuset.',2600);}}else D.ljus=Math.max(0,D.ljus-dt*.5);
        if(fo&&!fo.fast&&S.mode==='stå'&&dd<.9&&!fo.slagen){fo.slagen=1;slag();S.shake=1;if(!fo.svart){fo.ark=1;fo.tile=4;const T=T2[4];fo.hx=fo.rx/(2*T[0]);fo.hz=fo.hx*.5625;}S.stand=Math.max(S.stand,bar(fo)-1.5);D.mode='flyr';D.t=4.5;D.fx=-1;D.fz=.3;once('slag','Det slår underifrån. Flaket spricker.',2600);}}
      else{D.t-=dt;D.x+=D.fx*5.5*dt*clamp(D.t,0,1);D.z+=D.fz*5.5*dt*clamp(D.t,0,1);if(D.t<=0){D.mode='jagar';D.ljus=0;}}
      if(ac)hjG.gain.setTargetAtTime(D.mode==='jagar'?clamp(.26-dd*.018,.02,.26):.015,ac.currentTime,.3);}
    // ögat: flakets tyngd, hoppets båge, blicken följer ljuset
    const sink=fo?fo.wet*.45:0,hop=S.mode==='hopp'?(.7+.09*Math.hypot(S.jx1-S.jx0,S.jz1-S.jz0))*4*S.jt*(1-S.jt):0;S.bobV+=(-S.bob*38-S.bobV*5)*dt;S.bob+=S.bobV*dt;
    const target=S.mode==='fall'?-.6:EYE-sink+S.bob*.12;S.h=S.mode==='hopp'?EYE+hop:lerp(S.h,target,1-Math.pow(S.mode==='fall'?.0005:.004,dt));
    S.tilt=lerp(S.tilt,fo&&S.mode==='stå'?clamp(S.ox/fo.rx,-1,1)*.07*(2.8/fo.rx):0,1-Math.pow(.05,dt));
    S.shake*=Math.pow(.03,dt);const sx=(Math.random()-.5)*S.shake,sy=(Math.random()-.5)*S.shake,wob=fo?ss(.5,1,S.stand/bar(fo)):0;
    S.yaw=lerp(S.yaw,YAW0+(S.hold?Math.atan2(S.ax,Math.max(2,S.az))*.45:0),1-Math.pow(.03,dt));
    const yaw=S.yaw+sx*.03,pitch=PITCH+Math.sin(S.t*1.1)*.006+sy*.03+(S.mode==='hopp'?-.1*Math.sin(Math.PI*S.jt):0)+(S.mode==='fall'?S.ft*.9:0)+(S.hold?clamp((4.5-S.az)*.012,-.05,.06):0),roll=S.tilt+Math.sin(S.t*.9)*(.008+.03*wob)+sx*.04;
    const py=1/Math.tan(FOV/2),px=py/ASP,A=(FAR+NEAR)/(FAR-NEAR),B=-2*FAR*NEAR/(FAR-NEAR),hy=Math.max(.25,S.h);cam={yaw,pitch,px,py};
    S.dim=lerp(S.dim,S.done||S.mode==='fall'&&S.ft>.25?0:1,1-Math.pow(S.mode==='fall'?.001:.2,dt));const dim=S.dim;
    // flaken, i två ark
    quads.length=0;for(const g of floes){const dz=g.z-S.pz;if(dz<-24||dz>84||g.wet>=1)continue;quads.push(g);}quads.sort((a,b)=>b.z-a.z);const n=[0,0];
    for(const g of quads){const k=g.ark;if(n[k]>=MAXQ)continue;const arr=fArr[k],tu=(g.tile%3)/3,tv=((g.tile/3)|0)/2,c=Math.cos(g.rot),s=Math.sin(g.rot),cx=g.x-S.px,cz=g.z-S.pz,y=.03-g.wet*.02-g.dip*.03,al=g.a*(1-.8*g.wet);let j=n[k]*36;
      for(const q of [0,1,2,2,1,3]){const a=q&1?1:-1,b=q&2?1:-1,lx=a*g.hx,lz=b*g.hz;
        arr[j++]=cx+lx*c-lz*s;arr[j++]=y;arr[j++]=cz+lx*s+lz*c;arr[j++]=tu+((g.flip*a)*.5+.5)/3*.994+.001;arr[j++]=tv+(.5-b*.5)/2*.994+.0015;arr[j++]=al;}n[k]++;}
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
    // dimman, och stranden vid Naturum som växer fram
    gl.useProgram(pB.p);gl.bindBuffer(gl.ARRAY_BUFFER,bQuad);let a=pB.a('aP');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(pB.u.uT,0);gl.uniform1f(pB.u.uRoll,roll);gl.uniform1f(pB.u.uAsp,ASP);
    const bg=(t,hor,al,hI,br)=>{if(!t||al<.004)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(pB.u.uBg,-Math.tan(yaw)*px,Math.tan(pitch)*py,hI*(16/9)/ASP,hI);gl.uniform1f(pB.u.uHor,hor);gl.uniform1f(pB.u.uA,al);gl.uniform1f(pB.u.uDim,dim*br);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
    const zo=Math.max(2.2,2.5*ASP/(16/9));bg(tBg,.335,1,Math.max(2.5,2.76*ASP/(16/9)),.55);bg(tMf,.555,Math.min(.998,ss(WD*.3,WD*.62,S.pz)*(1-ss(WD*.72,WD*.95,S.pz))),zo*(1+.2*ss(WD*.3,WD,S.pz)),.8);bg(tMn,.60,Math.min(.998,ss(WD*.74,WD*.98,S.pz)),zo*(.72+.2*ss(WD*.74,WD+2,S.pz)),.9);
    const flick=D.mode==='jagar'?clamp(1-.5*ss(6,1.5,Math.hypot((fo?fo.x:S.px)-D.x,(fo?fo.z:S.pz)-D.z))*(.5+.5*Math.sin(S.t*31)*Math.sin(S.t*17.3)),.25,1):1,ld=Math.hypot(S.ax,S.az);
    const camU=p=>{gl.uniform1f(p.u.uH,hy);gl.uniform3f(p.u.uAng,yaw,pitch,roll);gl.uniform4f(p.u.uProj,px,py,A,B);if(p.u.uL){gl.uniform4f(p.u.uL,S.ax,S.az,S.lamp*flick*dim,1.5+ld*.2);gl.uniform1f(p.u.uAmb,.5*dim);}};
    const attr=p=>{for(const [nm,sz,off] of ATTR){const l=p.a(nm);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,24,off);}};
    gl.useProgram(pW.p);camU(pW);gl.bindBuffer(gl.ARRAY_BUFFER,bWat);attr(pW);gl.bindTexture(gl.TEXTURE_2D,tVat);gl.uniform1i(pW.u.uT,0);gl.uniform2f(pW.u.uPos,S.px,S.pz);gl.uniform1f(pW.u.uTime,S.t);gl.uniform2f(pW.u.uFog,FOG0,FOG1);
    gl.uniform4f(pW.u.uSk,D.x-S.px,D.z-S.pz,D.mode==='borta'?0:D.a*dim,D.mode==='flyr'?1:.35);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.useProgram(pF.p);camU(pF);gl.uniform1i(pF.u.uT,0);gl.uniform2f(pF.u.uFog,FOG0,FOG1);
    for(const k of [0,1]){if(!n[k])continue;gl.bindBuffer(gl.ARRAY_BUFFER,bFl[k]);gl.bufferData(gl.ARRAY_BUFFER,fArr[k].subarray(0,n[k]*36),gl.DYNAMIC_DRAW);attr(pF);gl.bindTexture(gl.TEXTURE_2D,tF[k]);gl.drawArrays(gl.TRIANGLES,0,n[k]*6);}
    // ringen i ljuset: lyser när hoppet ser ut att bära (dit flaket hinner driva)
    if(S.hold&&S.mode==='stå'&&ld>1.5){const g=flakVid(lx,lz,tid(ld)),ok=lz>=WD+.4||lz<=.3||(g&&g!==S.on&&!g.svart),r=.42+ld*.03;let j=0;
      for(const q of [0,1,2,2,1,3]){const a2=q&1?1:-1,b=q&2?1:-1;rArr[j++]=S.ax+a2*r;rArr[j++]=.07;rArr[j++]=S.az+b*r;rArr[j++]=a2*.5+.5;rArr[j++]=b*.5+.5;rArr[j++]=ok?.95:.22;}
      gl.useProgram(pR.p);camU(pR);gl.bindBuffer(gl.ARRAY_BUFFER,bRing);gl.bufferData(gl.ARRAY_BUFFER,rArr,gl.DYNAMIC_DRAW);attr(pR);gl.drawArrays(gl.TRIANGLES,0,6);}
    const dv=fo?fo.vx:0;for(let i=0;i<NS;i++){const k=i*4;sArr[k]+=(2.6-dv)*dt;sArr[k+1]-=1.2*dt;sArr[k+2]-=.8*dt;if(sArr[k+2]<-4)sArr[k+2]+=40;if(sArr[k+1]<0)sArr[k+1]+=8;if(sArr[k]>20)sArr[k]-=40;if(sArr[k]<-20)sArr[k]+=40;}
    gl.useProgram(pS.p);camU(pS);gl.uniform1f(pS.u.uPx,H);gl.bindBuffer(gl.ARRAY_BUFFER,bSn);gl.bufferData(gl.ARRAY_BUFFER,sArr,gl.DYNAMIC_DRAW);a=pS.a('aP');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,NS);
  };
  // ---------- styrning ----------
  const KEY={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1],a:[-1,0],d:[1,0],w:[0,1],s:[0,-1]};const nere=new Set();
  const kset=()=>{kx=0;kz=0;for(const k of nere){kx+=KEY[k][0];kz+=KEY[k][1];}};
  const kd=e=>{if(e.repeat)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();press();}if(KEY[e.key]){nere.add(e.key);kset();}if(e.key==='Escape'&&canLeave())end('klev');};
  const ku=e=>{if(e.key===' '||e.key==='Enter'){if(pointer===null)release();}if(KEY[e.key]){nere.delete(e.key);kset();}};
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('pointerup',finishPointer);addEventListener('pointercancel',cancelPointer);addEventListener('pointermove',pm);addEventListener('blur',cancelAim);box.addEventListener('lostpointercapture',cancelPointer);
  box.addEventListener('pointerdown',e=>{if(e.target===btnUt)return;e.preventDefault();if(pointer!==null||S.hold||!press())return;pointer=e.pointerId;box.setPointerCapture?.(pointer);dx0=e.clientX;dy0=e.clientY;ax0=S.ax;az0=S.az;if(e.pointerType==='mouse'&&!o.touch)peka(e.clientX,e.clientY);});box.addEventListener('contextmenu',e=>e.preventDefault());
  const canLeave=()=>!['klar','tagen'].includes(S.mode);
  if(o.practice)btnUt.textContent='Avsluta övning';
  btnUt.addEventListener('click',()=>{if(canLeave())end('klev');});
  const session=attachChallenge('isflak',o,ac,elapsed=>{cancelAim();if(elapsed)S.lockT+=elapsed},()=>end('klev'),()=>Math.max(0,Math.round(WD-S.pz))+' m till stranden',()=>S.done||S.mode==='klar'||S.mode==='tagen');
  const pad=()=>{if(S.done)return;if(session.paused){setTimeout(pad,30);return;}const p=document.hasFocus()&&navigator.getGamepads?.().find(g=>g?.connected);
    if(!p){
      if(padA&&pointer===null)S.hold=false;
      padA=false;kset();
    }else{const a=!!(p.buttons[0]&&p.buttons[0].pressed);if(a&&!padA)press();if(!a&&padA)release();padA=a;const x=p.axes[0]||0,y=p.axes[1]||0;if(nere.size===0){const m=Math.hypot(x,y),gain=m>.15?Math.min(1,(m-.15)/.85)**1.4/m:0;kx=x*gain;kz=-y*gain;}if(p.buttons[1]&&p.buttons[1].pressed&&canLeave())end('klev');}setTimeout(pad,30);};pad();
  if(o.debug)window.ISFLAK={S,floes,press,release,end,WD,flakVid};
  requestAnimationFrame(()=>{box.style.opacity='1';});raf=requestAnimationFrame(tick);
  setTimeout(()=>say('Strandisen tar slut vid dina fötter. Isen kommer drivande ur mörkret.\n\nHåll in för att lysa. Släpp för att hoppa dit ljuset ligger.',7000),900);
  return P;
}
