// Isflaken. Över Klarälven från Orrholmen till Mariebergsskogen, från flak till flak, över svart vatten.
//   Rörelsen  du står på isen och ser ut över älven. Flaken driver förbi i rader, åt olika håll och olika fort,
//             på ett vatten i riktigt perspektiv. Flaket du står på driver också. Samma teknik som färjan (styr.js).
//   Hoppet    håll in: en ring glider ut över vattnet, längre ju längre du håller. Släpp när ringen ligger på ett flak.
//   Flaket    bär inte länge. Det knakar, sjunker under dig, och sedan står du i vattnet.
//   Fallet    du hamnar under isen (img/is_under). Simma mot ljuset: tryck, tryck, tryck. Varje fall gör dig kallare och långsammare.
//             Hinner du inte upp, eller faller du en tredje gång, tar älven dig.
//   Mitt ute  tystnar isen. Något blekt glider in under flaket och stannar. Sedan följer det dig, och knackar underifrån.
// Styrning   håll och släpp: fingret, musen, mellanslag eller A på handkontrollen. Esc kliver tillbaka (bara från strandisen).
// startIsflak({muted,touch,debug,seed}) svarar med ett löfte: {result:'klar'|'tagen'|'klev', fall}.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s;});
const NEAR=.2,FAR=400,FOG0=26,FOG1=86,EYE=1.7,CH=1.45,D0=2.2,D1=11.2,JT=.62; // ögonhöjd, tid till full sats, kortaste och längsta hopp (m), tid i luften
const TILES=[[.22,.33],[.30,.12],[.18,.23],[.155,.30],[0,0],[.26,.32]]; // per bild i arket (img/styr_flak): flakets halva utsträckning
const CAM=`vec3 p=aP.xyz-vec3(0.,uH,0.);float c=cos(uAng.x),s=sin(uAng.x);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
c=cos(uAng.y);s=sin(uAng.y);p=vec3(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);c=cos(uAng.z);s=sin(uAng.z);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
gl_Position=vec4(p.x*uProj.x,p.y*uProj.y,p.z*uProj.z+uProj.w,p.z);`;
const VS=`#version 300 es
in vec3 aP;in vec2 aUV;in float aA;uniform vec3 uAng;uniform vec4 uProj;uniform float uH,uCamX;out vec2 vUV;out float vA;out vec3 vW;
void main(){${CAM}vUV=aUV;vA=aA;vW=vec3(aP.x+uCamX,aP.z,p.z);}`;
const FS_W=`#version 300 es
precision highp float;in vec3 vW;out vec4 o;uniform sampler2D uT;uniform float uDist,uTime,uCamX;uniform vec4 uSk;uniform vec2 uFog;
void main(){vec2 w=vec2(vW.x,vW.y+uDist);vec3 a=texture(uT,w/7.+vec2(uTime*.02,0.)).rgb,b=texture(uT,w.yx/17.+vec2(.3,uTime*.011)).rgb,c=texture(uT,w/2.3+vec2(uTime*.03,0.)).rgb;
vec3 col=a*b*5.+c*c*.9+a*.12;col=mix(vec3(dot(col,vec3(.333))),col,.55)*.5+vec3(.004,.007,.010);
vec2 d=(vec2(vW.x-uCamX,vW.y)-uSk.xy)/vec2(1.5,4.2);float sk=exp(-dot(d,d))*uSk.z;col+=vec3(.20,.27,.25)*sk*(.55+2.2*a.g); // det bleka under ytan
float f=smoothstep(uFog.x,uFog.y,vW.z);o=vec4(col,1.-f);}`;
const FS_F=`#version 300 es
precision highp float;in vec2 vUV;in float vA;in vec3 vW;out vec4 o;uniform sampler2D uT;uniform vec2 uFog;
void main(){vec3 c=texture(uT,vUV).rgb;float l=max(c.r,max(c.g,c.b)),a=smoothstep(.04,.17,l);float f=smoothstep(uFog.x,uFog.y,vW.z);
float v=clamp(vA,0.,1.);c*=vec3(.90,.95,1.)*(.86+.2*smoothstep(50.,5.,vW.z))*mix(vec3(.35,.5,.55),vec3(1.),v);o=vec4(c,a*(.55+.45*v)*(1.-f));}`;
const FS_R=`#version 300 es
precision highp float;in vec2 vUV;in float vA;in vec3 vW;out vec4 o;
void main(){float r=length(vUV-.5)*2.,a=smoothstep(.12,.0,abs(r-.78))+.5*smoothstep(.16,.0,r);o=vec4(vec3(.92,.90,.82),a*vA);}`;
const VS_Q=`#version 300 es
in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,0.,1.);}`;
const FS_B=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;uniform sampler2D uT;uniform vec4 uBg;uniform float uRoll,uAsp,uDim;
void main(){vec2 p=vec2(vP.x*uAsp,vP.y);float c=cos(-uRoll),s=sin(-uRoll);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.x/=uAsp;
vec2 uv=vec2(.5+(p.x-uBg.x)/uBg.z,.335+(uBg.y-p.y)/uBg.w);uv=clamp(uv,vec2(.002),vec2(.998,.338));o=vec4(texture(uT,uv).rgb*uDim,1.);}`;
const VS_S=`#version 300 es
in vec4 aP;uniform vec3 uAng;uniform vec4 uProj;uniform float uH,uPx;out float vA;
void main(){${CAM}vA=aP.w*smoothstep(40.,8.,p.z)*smoothstep(.3,1.4,p.z);gl_PointSize=clamp(uPx*.05/max(p.z,.4),1.,uPx*.012);}`;
const FS_S=`#version 300 es
precision highp float;in float vA;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.08,length(d));o=vec4(vec3(.80,.86,.92),a*vA*.75);}`;
export async function startIsflak(o={}){
  const st=document.createElement('style');st.textContent=`#isflak{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;transition:opacity .9s;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#isflak.ut{opacity:0}
#isflak canvas,#isUnder{position:absolute;inset:0;width:100%;height:100%;display:block}
#isUnder{background:#000 center/cover no-repeat;opacity:0;transition:opacity .5s;pointer-events:none;will-change:transform,filter}
#isSub{position:absolute;left:50%;top:11%;transform:translateX(-50%);width:min(760px,86vw);margin:0;text-align:center;font:italic 400 clamp(15px,2.1vw,24px)/1.35 var(--serif,Georgia,serif);color:rgba(240,234,222,.95);text-shadow:0 2px 14px #000,0 0 4px #000;opacity:0;transition:opacity .8s;white-space:pre-line;pointer-events:none}
#isSub.in{opacity:1}#isKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 var(--sans,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.6);white-space:nowrap;pointer-events:none;transition:opacity 1.5s}
#isUt{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));font:600 10px/1 var(--sans,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.8);background:rgba(10,12,14,.55);border:1px solid rgba(233,228,216,.25);border-radius:999px;padding:9px 13px;transition:opacity .6s}`;
  document.head.append(st);
  const box=document.createElement('div');box.id='isflak';box.style.opacity='0';box.innerHTML='<canvas></canvas><div id="isUnder"></div><p id="isSub"></p><p id="isKeys"></p><button type="button" id="isUt">Kliv tillbaka</button>';document.body.append(box);
  const cv=box.querySelector('canvas'),under=box.querySelector('#isUnder'),sub=box.querySelector('#isSub'),keys=box.querySelector('#isKeys'),btnUt=box.querySelector('#isUt');
  const HJ=o.touch?'håll fingret mot skärmen · släpp för att hoppa':'håll mellanslag, musknappen eller A · släpp för att hoppa';keys.textContent=HJ;
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  let res;const P=new Promise(r=>res=r);const ingen=()=>{box.remove();st.remove();return {result:'klev',fall:0,ingen3d:true};};
  if(!gl)return ingen();
  const suf=o.touch?'_m':'';
  const [iBg,iVat,iFlak]=await Promise.all([load('img/ranna_skugga'+suf+'.jpg?v=1'),load('img/styr_vatten'+suf+'.jpg?v=1'),load('img/styr_flak.jpg?v=1')]);
  if(!iBg||!iVat||!iFlak)return ingen();
  const UNDER=['img/is_under'+(o.touch?'_m':'')+'.jpg?v=1','img/is_under2'+(o.touch?'_m':'')+'.jpg?v=1'];UNDER.forEach(u=>load(u));
  // ---------- gl ----------
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x;};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return {p,u,a:k=>gl.getAttribLocation(p,k)};};
  const tex=(im,rep,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    const w=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));}
    else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;};
  const tBg=tex(iBg,false,false),tVat=tex(iVat,true,true),tFlak=tex(iFlak,false,true);
  const pW=prog(VS,FS_W),pF=prog(VS,FS_F),pR=prog(VS,FS_R),pB=prog(VS_Q,FS_B),pS=prog(VS_S,FS_S);
  const bQuad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bQuad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const bWat=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bWat);{const X=150,Z0=-6,Z1=150;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-X,0,Z0,0,0,1, X,0,Z0,0,0,1, -X,0,Z1,0,0,1, X,0,Z1,0,0,1]),gl.STATIC_DRAW);}
  const MAXQ=300,fArr=new Float32Array(MAXQ*36),bFl=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bFl);gl.bufferData(gl.ARRAY_BUFFER,fArr.byteLength,gl.DYNAMIC_DRAW);
  const rArr=new Float32Array(36),bRing=gl.createBuffer();
  const NS=o.touch?220:360,sArr=new Float32Array(NS*4),bSn=gl.createBuffer();
  for(let i=0;i<NS;i++){sArr[i*4]=(Math.random()-.5)*40;sArr[i*4+1]=Math.random()*8;sArr[i*4+2]=Math.random()*40;sArr[i*4+3]=.35+Math.random()*.65;}
  // ---------- ljud ----------
  let ac=null,lp=null,bedG=null;
  const noiseBuf=()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
  try{if(!o.muted){ac=new (window.AudioContext||window.webkitAudioContext)();const m=ac.createGain();m.gain.value=.9;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(m);m.connect(ac.destination);
    const w=ac.createBufferSource();w.buffer=noiseBuf();w.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=380;bedG=ac.createGain();bedG.gain.value=.10;w.connect(wf);wf.connect(bedG);bedG.connect(lp);w.start();}}catch(e){ac=null;}
  const burst=(dur,f0,f1,type,vol,q=.8)=>{if(!ac)return;const s=ac.createBufferSource();s.buffer=noiseBuf();const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;const gg=ac.createGain(),t=ac.currentTime;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gg);gg.connect(lp);s.start(t);s.stop(t+dur+.05);};
  const thump=(f=55,vol=.6,d=.5)=>{if(!ac)return;const os=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime;os.frequency.setValueAtTime(f*1.8,t);os.frequency.exponentialRampToValueAtTime(f,t+.12);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(gg);gg.connect(lp);os.start(t);os.stop(t+d+.05);};
  const creak=()=>{if(!ac)return;const os=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime,f=70+Math.random()*60;os.type='sawtooth';os.frequency.setValueAtTime(f,t);os.frequency.linearRampToValueAtTime(f*(1.5+Math.random()),t+.5);gg.gain.setValueAtTime(.0001,t);gg.gain.linearRampToValueAtTime(.09,t+.08);gg.gain.exponentialRampToValueAtTime(.0001,t+.6);const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=500;bf.Q.value=3;os.connect(bf);bf.connect(gg);gg.connect(lp);os.start(t);os.stop(t+.65);};
  const crack=()=>{burst(.35,1800,300,'bandpass',.5,3);thump(60,.5,.5);};
  const land=()=>{thump(50,.7,.5);burst(.3,700,150,'lowpass',.35,1);};
  const splash=()=>{burst(1.2,1200,150,'lowpass',.9,.6);burst(.5,3000,600,'highpass',.4,.5);thump(34,1,1.2);};
  const knock=()=>{thump(44,.9,.35);setTimeout(()=>thump(40,.8,.35),260);setTimeout(()=>thump(38,.9,.5),560);};
  const dov=on=>{if(!ac)return;lp.frequency.setTargetAtTime(on?260:18000,ac.currentTime,on?.05:.4);};
  const tyst=on=>{if(ac)bedG.gain.setTargetAtTime(on?.012:.10,ac.currentTime,.5);};
  // ---------- banan: rader av flak som driver åt olika håll ----------
  let seed=(o.seed||(Math.random()*1e9))|0;const rnd=()=>{seed=(seed*1664525+1013904223)|0;return ((seed>>>8)&0xffff)/0x10000;};
  const N=9,SPAN=44,floes=[];let zz=0;const rows=[];
  const mk=(x,z,rx,row,vx,tile)=>{const T=TILES[tile],hx=rx/(2*T[0]),hz=hx*.5625;return {x,z,hx,hz,rx,rz:hz*2*T[1],tile,flip:rnd()<.5?1:-1,rot:(rnd()-.5)*.25,a:1,vx,row,wet:0,dip:0};};
  for(let i=0;i<N;i++){zz+=i?5.4+i*.42+rnd()*1.2:5.2;const dir=i%2?1:-1,vx=dir*(.55+i*.2+rnd()*.35),rx=lerp(2.9,2.0,i/(N-1)),sp=2*rx+3.2+i*.75,n=Math.floor(2*SPAN/sp);rows.push({z:zz,vx,sp});
    for(let k=0;k<n;k++)floes.push(mk(-SPAN+k*sp+rnd()*sp*.25,zz+(rnd()-.5)*.9,rx*(.88+rnd()*.24),i,vx,[0,2,3,5][(rnd()*4)|0]));}
  const L=zz+6.5; // andra strandens iskant
  // strandisen på båda sidor: tätt lagda flak, så att isen är skarp även på nära håll
  for(const [z0,d] of [[0,-1],[L,1]])for(let r=0;r<3;r++)for(let x=-66+r*3.5;x<66;x+=8.2){const f=mk(x+rnd()*1.5,z0+d*(3.3+r*5.2)+rnd()*.6,4.6+rnd()*.8,-1,0,r?[0,5][(rnd()*2)|0]:5);f.fast=1;f.rot=(rnd()-.5)*.5;floes.push(f);}
  for(let i=0;i<34;i++){const hx=1.4+rnd()*2.2;floes.push({x:(rnd()-.5)*2*SPAN,z:2+rnd()*(L-4),hx,hz:hx*.5625,rx:0,rz:0,tile:4,flip:1,rot:rnd()*6.28,a:.9,vx:(rnd()-.5)*1.6,row:-2,wet:0,dip:0});}
  // ---------- tillstånd ----------
  let W=0,H=0,ASP=1,FOV=1,PITCH=.3;const fit=()=>{const d=Math.min(devicePixelRatio||1,o.touch?1.6:2);W=cv.width=Math.round(innerWidth*d);H=cv.height=Math.round(innerHeight*d);ASP=W/H;FOV=ASP<1?1.5:1.08;PITCH=ASP<1?.36:.30;gl.viewport(0,0,W,H);};fit();addEventListener('resize',fit);
  const S={mode:'stå',on:null,ox:0,oz:0,px:0,pz:-1.6,last:null,charge:0,hold:false,stand:0,fall:0,row:-1,lockT:0,jt:0,jx0:0,jz0:0,jz1:0,h:EYE,shake:0,dim:0,done:null,t:0,sk:0,skx:14,skz:6,jagad:false,mitt:false,knack:0,auto:false,autoNeed:0,swim:null,cr:0,L,rows};
  const say=(t,ms=5000)=>{sub.textContent=t;sub.classList.add('in');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>sub.classList.remove('in'),ms);};
  const end=r=>{if(S.done)return;S.done=r;box.classList.add('ut');setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('pointerup',release);removeEventListener('pointercancel',release);try{ac&&ac.close();}catch{}try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}box.remove();st.remove();if(window.ISFLAK)delete window.ISFLAK;res({result:r,fall:S.fall});},1000);};
  const bar=f=>f?clamp(7.2-f.row*.4,4,8)-(S.jagad?.8:0)-S.fall*.4:1e9; // sekunder flaket bär
  const flakVid=(x,z)=>{for(const f of floes){if(f.row<0)continue;const ex=(x-f.x)/(f.rx*.94),ez=(z-f.z)/(f.rz*.94);if(ex*ex+ez*ez<1)return f;}return null;};
  const sta=(f,x,z)=>{S.mode='stå';S.on=f;S.stand=0;S.cr=0;S.charge=0;S.hold=false;if(f){S.ox=x-f.x;S.oz=z-f.z;f.dip=1;if(f.row>S.row)S.row=f.row;}else{S.px=x;S.pz=z;}};
  // mitt ute: det bleka kommer
  const mitt=()=>{S.mitt=true;S.lockT=performance.now()+6200;tyst(true);S.skx=16;S.skz=6;S.sk=.01;S.komma=1;
    setTimeout(()=>{if(!S.done&&S.mode==='stå')say('Isen slutar knaka. Något blekt glider fram under ytan.\n\nDet stannar alldeles framför flaket.',4600);},900);
    setTimeout(()=>{if(S.done||S.mode!=='stå')return;knock();S.shake=.8;S.stand+=1;say('Det knackar. Underifrån.',3000);S.jagad=true;tyst(false);},5200);};
  const fall=()=>{if(S.mode==='fall'||S.mode==='simma'||S.done)return;S.mode='fall';S.ft=0;S.hold=false;S.charge=0;splash();S.shake=1;btnUt.style.opacity='0';btnUt.style.pointerEvents='none';
    setTimeout(()=>{if(S.done)return;dov(true);under.style.backgroundImage=`url(${UNDER[Math.min(S.fall,1)]})`;under.style.opacity='1';under.style.transform='scale(1.02)';under.style.filter='brightness(.9)';
      if(S.fall>=2){S.mode='tagen';say('Tredje gången. Armarna lyder inte längre.\n\nIsen ovanför dig är hel. Ljuset blir mindre.',0);let k=0;const iv=setInterval(()=>{k+=.02;under.style.filter=`brightness(${Math.max(0,.9-k).toFixed(2)})`;under.style.transform=`scale(${(1.02+k*.15).toFixed(3)})`;if(k>=.9){clearInterval(iv);end('tagen');}},80);return;}
      S.mode='simma';S.swim={taps:0,need:9+S.fall*5,t:0,max:5.2-S.fall*.9};keys.textContent=o.touch?'tryck, tryck, tryck: simma mot ljuset':'tryck mellanslag eller musknappen: simma mot ljuset';keys.style.opacity='1';
      say(S.fall?'Under isen igen. Kallare nu. Armarna är tunga.\n\nSimma mot ljuset.':'Under isen. Kylan slår luften ur dig.\n\nLjuset där uppe är vägen ut. Simma.',0);},520);};
  const upp=()=>{S.fall++;S.swim=null;dov(false);under.style.opacity='0';burst(.9,2400,500,'bandpass',.35,1);const f=S.last&&S.last.row>=0?S.last:null;S.h=EYE-.9;
    if(f){f.wet=0;sta(f,f.x,f.z);}else sta(null,S.px,-1.6);S.lockT=performance.now()+2600;keys.textContent=HJ;setTimeout(()=>keys.style.opacity='0',5000);
    say(S.fall===1?'Du får tag i en iskant och häver dig upp. Kläderna fryser stela.\n\nEn gång till klarar du. Kanske.':'Upp igen. Du känner inte fingrarna.\n\nNästa gång kommer du inte upp.',5200);};
  const tap=()=>{const w=S.swim;if(!w)return;w.taps++;burst(.25,500,200,'lowpass',.3,1);if(w.taps>=w.need)upp();};
  const press=()=>{if(ac&&ac.state==='suspended')ac.resume();if(S.mode==='simma'){tap();return;}if(S.mode!=='stå'||performance.now()<S.lockT||S.done)return;S.hold=true;S.charge=0;};
  const release=()=>{if(!S.hold||S.mode!=='stå')return;S.hold=false;if(S.charge<.04){S.charge=0;return;}
    S.mode='hopp';S.jt=0;S.jx0=S.px;S.jz0=S.pz;S.jz1=S.pz+lerp(D0,D1,S.charge);S.last=S.on;S.on=null;S.charge=0;burst(.25,400,900,'bandpass',.12,1);btnUt.style.opacity='0';btnUt.style.pointerEvents='none';keys.style.opacity='0';};
  const ner=()=>{const x=S.px,z=S.pz;if(z>=L+.4){sta(null,x,z);S.mode='klar';land();say('Fast is under fötterna. Stranden vid Naturum.\n\nBakom dig driver flaken vidare, tomma.',0);setTimeout(()=>end('klar'),3600);return;}
    if(z<=.2){sta(null,x,Math.min(z,-.6));land();return;}
    const f=flakVid(x,z);if(!f){fall();return;}sta(f,x,z);land();S.shake=.35;if(f.row>=4&&!S.mitt)mitt();};
  // ---------- varje bildruta ----------
  const quads=[],ATTR=[['aP',3,0],['aUV',2,12],['aA',1,20]];let raf=0,lastT=performance.now(),padA=false;
  const tick=now=>{raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-lastT)/1000);lastT=now;S.t+=dt;
    for(const f of floes){if(f.fast)continue;f.x+=f.vx*dt;if(f.x-S.px>SPAN)f.x-=2*SPAN;else if(f.x-S.px<-SPAN)f.x+=2*SPAN;f.dip*=Math.pow(.02,dt);}
    if(S.mode==='stå'){if(S.on){S.px=S.on.x+S.ox;S.pz=S.on.z+S.oz;if(now>S.lockT||S.stand<1)S.stand+=dt;const k=S.stand/bar(S.on);S.on.wet=ss(.45,1,k);
        if(k>.4&&S.cr<1){S.cr=1;creak();}if(k>.62&&S.cr<2){S.cr=2;creak();S.shake=Math.max(S.shake,.2);}if(k>.82&&S.cr<3){S.cr=3;crack();S.shake=.5;say('Flaket ger vika. Hoppa.',1600);}
        if(S.jagad&&k>.5&&S.knack!==S.on){S.knack=S.on;knock();S.shake=.7;S.stand+=.5;}
        if(k>=1)fall();}
      if(S.hold)S.charge=Math.min(1,S.charge+dt/CH);
      if(S.auto&&now>S.lockT){if(!S.hold){let best=null;for(const f of floes){if(f.row<0)continue;const dz=f.z-S.pz;if(dz<D0+.4||dz>D1-.3||dz<3.2)continue;const need=(dz-D0)/(D1-D0),T=need*CH+JT,mv=S.on?S.on.vx:0;
            if(Math.abs(f.x+f.vx*T-(S.px+mv*need*CH))<f.rx*.4&&(!best||dz<best.dz))best={dz,need};}
          if(!best&&L-S.pz<D1-.5)best={need:(L+1.4-S.pz-D0)/(D1-D0)};if(best){press();S.autoNeed=best.need;}}else if(S.charge>=S.autoNeed)release();}}
    else if(S.mode==='hopp'){S.jt+=dt/JT;const k=Math.min(1,S.jt);S.pz=lerp(S.jz0,S.jz1,k);S.px=S.jx0;if(k>=1)ner();}
    else if(S.mode==='fall'){S.ft+=dt;}
    else if(S.mode==='simma'&&S.swim){const w=S.swim;w.t+=dt;const p=w.taps/w.need,d=w.t/w.max;under.style.transform=`scale(${(1.02+p*.5).toFixed(3)})`;under.style.filter=`brightness(${clamp(.9+p*.5-d*d*.85,.05,1.5).toFixed(2)})`;
      if(S.auto&&((S.t*8|0)!==((S.t-dt)*8|0)))tap();if(S.swim&&w.t>=w.max){S.swim=null;S.mode='tagen';say('Du hinner inte. Ljuset glider undan.\n\nIsen sluter sig ovanför dig.',0);let q=0;const iv=setInterval(()=>{q+=.03;under.style.filter=`brightness(${Math.max(0,.3-q).toFixed(2)})`;if(q>=.5){clearInterval(iv);end('tagen');}},80);}}
    // det bleka: glider in, och följer sedan efter
    if(S.komma){const tx=S.jagad?Math.sin(S.t*.4)*1.6:.6,tz=(S.on?S.on.rz:2)+3.2+(S.jagad?Math.sin(S.t*.3)*1.2:0);S.skx=lerp(S.skx,tx,1-Math.pow(S.jagad?.35:.55,dt));S.skz=lerp(S.skz,tz,1-Math.pow(.5,dt));S.sk=lerp(S.sk,S.mode==='hopp'?.5:1,1-Math.pow(.3,dt));}
    // ögat
    const sink=S.on?S.on.wet*.45:0,hop=S.mode==='hopp'?1.15*4*S.jt*(1-S.jt):0,target=S.mode==='fall'?-.6:EYE-sink-(S.hold?S.charge*.28:0)+hop;S.h=S.mode==='hopp'?EYE+hop:lerp(S.h,target,1-Math.pow(S.mode==='fall'?.0005:.01,dt));
    S.shake*=Math.pow(.03,dt);const sx=(Math.random()-.5)*S.shake,sy=(Math.random()-.5)*S.shake,wob=S.on?ss(.5,1,S.stand/bar(S.on)):0;
    const yaw=sx*.03,pitch=PITCH+Math.sin(S.t*1.1)*.006+sy*.03+(S.mode==='hopp'?-.1*Math.sin(Math.PI*S.jt):0)+(S.mode==='fall'?S.ft*.9:0),roll=Math.sin(S.t*.9)*(.008+.03*wob)+sx*.04;
    const py=1/Math.tan(FOV/2),px=py/ASP,A=(FAR+NEAR)/(FAR-NEAR),B=-2*FAR*NEAR/(FAR-NEAR),hy=Math.max(.25,S.h);
    S.dim=lerp(S.dim,S.done||S.mode==='fall'&&S.ft>.25?0:1,1-Math.pow(S.mode==='fall'?.001:.2,dt));const dim=S.dim;
    // flaken
    quads.length=0;for(const f of floes){const dz=f.z-S.pz;if(dz<-22||dz>95)continue;quads.push(f);}quads.sort((a,b)=>b.z-a.z);let n=0;
    for(const f of quads){if(n>=MAXQ)break;const tu=(f.tile%3)/3,tv=((f.tile/3)|0)/2,c=Math.cos(f.rot),s=Math.sin(f.rot),cx=f.x-S.px,cz=f.z-S.pz,y=.03-f.wet*.02-f.dip*.03,al=f.a*(1-.75*f.wet);let j=n*36;
      for(const q of [0,1,2,2,1,3]){const a=q&1?1:-1,b=q&2?1:-1,lx=a*f.hx,lz=b*f.hz;
        fArr[j++]=cx+lx*c-lz*s;fArr[j++]=y;fArr[j++]=cz+lx*s+lz*c;fArr[j++]=tu+((f.flip*a)*.5+.5)/3*.994+.001;fArr[j++]=tv+(.5-b*.5)/2*.994+.0015;fArr[j++]=al;}n++;}
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pB.p);gl.bindBuffer(gl.ARRAY_BUFFER,bQuad);let a=pB.a('aP');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const hImg=Math.max(2.5,2.76*ASP/(16/9)),wImg=hImg*(16/9)/ASP;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tBg);gl.uniform1i(pB.u.uT,0);
    gl.uniform4f(pB.u.uBg,-Math.tan(yaw)*px,Math.tan(pitch)*py,wImg,hImg);gl.uniform1f(pB.u.uRoll,roll);gl.uniform1f(pB.u.uAsp,ASP);gl.uniform1f(pB.u.uDim,dim);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    const cam=p=>{gl.uniform1f(p.u.uH,hy);gl.uniform3f(p.u.uAng,yaw,pitch,roll);gl.uniform4f(p.u.uProj,px,py,A,B);};
    const attr=p=>{for(const [nm,sz,off] of ATTR){const l=p.a(nm);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,24,off);}};
    gl.useProgram(pW.p);cam(pW);gl.bindBuffer(gl.ARRAY_BUFFER,bWat);attr(pW);gl.bindTexture(gl.TEXTURE_2D,tVat);gl.uniform1i(pW.u.uT,0);gl.uniform1f(pW.u.uCamX,S.px);gl.uniform1f(pW.u.uDist,S.pz);gl.uniform1f(pW.u.uTime,S.t);gl.uniform2f(pW.u.uFog,FOG0,FOG1);
    gl.uniform4f(pW.u.uSk,S.skx,S.skz,S.sk*dim,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.useProgram(pF.p);cam(pF);gl.bindBuffer(gl.ARRAY_BUFFER,bFl);gl.bufferSubData(gl.ARRAY_BUFFER,0,fArr.subarray(0,n*36));attr(pF);gl.bindTexture(gl.TEXTURE_2D,tFlak);gl.uniform1i(pF.u.uT,0);gl.uniform1f(pF.u.uCamX,S.px);gl.uniform2f(pF.u.uFog,FOG0,FOG1);gl.drawArrays(gl.TRIANGLES,0,n*6);
    // ringen: dit du hamnar om du släpper nu. Lyser starkare när den ligger på is.
    if(S.hold&&S.mode==='stå'){const d=lerp(D0,D1,S.charge),ok=d+S.pz>=L+.4||!!flakVid(S.px,S.pz+d),r=.55+d*.035;let j=0;
      for(const q of [0,1,2,2,1,3]){const a2=q&1?1:-1,b=q&2?1:-1;rArr[j++]=a2*r;rArr[j++]=.06;rArr[j++]=d+b*r;rArr[j++]=a2*.5+.5;rArr[j++]=b*.5+.5;rArr[j++]=ok?.95:.4;}
      gl.useProgram(pR.p);cam(pR);gl.bindBuffer(gl.ARRAY_BUFFER,bRing);gl.bufferData(gl.ARRAY_BUFFER,rArr,gl.DYNAMIC_DRAW);attr(pR);gl.uniform1f(pR.u.uCamX,0);gl.drawArrays(gl.TRIANGLES,0,6);}
    for(let i=0;i<NS;i++){const k=i*4;sArr[k]-=1.8*dt;sArr[k+1]-=1.2*dt;sArr[k+2]-=1.2*dt;if(sArr[k+2]<.3)sArr[k+2]+=40;if(sArr[k+1]<0)sArr[k+1]+=8;if(sArr[k]<-20)sArr[k]+=40;}
    gl.useProgram(pS.p);cam(pS);gl.uniform1f(pS.u.uPx,H);gl.bindBuffer(gl.ARRAY_BUFFER,bSn);gl.bufferData(gl.ARRAY_BUFFER,sArr,gl.DYNAMIC_DRAW);a=pS.a('aP');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,NS);
  };
  // ---------- styrning ----------
  const kd=e=>{if(e.repeat)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();press();}if(e.key==='Escape'&&S.mode==='stå'&&!S.on&&S.pz<0)end('klev');};
  const ku=e=>{if(e.key===' '||e.key==='Enter')release();};
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('pointerup',release);addEventListener('pointercancel',release);
  box.addEventListener('pointerdown',e=>{if(e.target===btnUt)return;e.preventDefault();press();});box.addEventListener('contextmenu',e=>e.preventDefault());
  btnUt.addEventListener('click',()=>{if(S.mode==='stå'&&!S.on&&S.pz<0)end('klev');});
  const pad=()=>{if(S.done)return;const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(p){const a=!!(p.buttons[0]&&p.buttons[0].pressed);if(a&&!padA)press();if(!a&&padA)release();padA=a;if(p.buttons[1]&&p.buttons[1].pressed&&S.mode==='stå'&&!S.on&&S.pz<0)end('klev');}setTimeout(pad,30);};pad();
  if(o.debug)window.ISFLAK={S,floes,press,release,end,L,flakVid};
  requestAnimationFrame(()=>{box.style.opacity='1';});raf=requestAnimationFrame(tick);
  setTimeout(()=>say('Strandisen tar slut vid dina fötter. Flaken driver förbi, rad efter rad.\n\nHåll in, och släpp när ringen ligger på is.',6500),900);
  return P;
}
