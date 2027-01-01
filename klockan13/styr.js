import {attachChallenge} from './utmaning.mjs?v=220';
import {followVisibility} from './reseljud.mjs?v=22';
// Färjan, vid ratten. Du står i fören och kör färjan över älven, genom drivis, i dimma.
//   Rörelsen  vattnet är ett plan i riktigt perspektiv som rullar emot dig. Isflaken ligger på det, kommer ur dimman,
//             växer och glider förbi. Småis och snö strömmar förbi hela tiden. Fören (urklippt ur spelets bild) kränger när du svänger.
//   Bilderna  allt är fotografier: vattnet och flaken sedda rakt uppifrån (img/styr_vatten, img/styr_flak), dimman och fören ur img/ranna_skugga.
//   Rännan    en slingrande öppen led genom isen. Den smalnar. Håll färjan i den.
//   Träffar   flaket spricker och knuffas undan, skrovet smäller, farten faller. Tre smällar och färjan går på grund.
//   Skuggan   mitt på älven tystnar motorn. Något blekt glider in under färjan och ratten drar åt styrbord. Håll emot.
// Styrning   dra med tummen i sidled (färjan följer, tungt), piltangenterna eller A D, musen, vänster spak.
// startStyr({langd,muted,touch,debug,seed}) svarar med ett löfte: {result:'framme'|'grund', small}.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s;});
const NEAR=.3,FAR=400,FOG0=30,FOG1=98; // kamerans höjd över vattnet, lutning nedåt, dimmans början och slut (m)
const TILES=[[.22,.33],[.30,.12],[.18,.23],[.155,.30],[0,0],[.26,.32]]; // per bild i arket: flakets halva utsträckning (andel av rutan)
const CAM=`vec3 p=aP.xyz-vec3(0.,uH,0.);float c=cos(uAng.x),s=sin(uAng.x);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
c=cos(uAng.y);s=sin(uAng.y);p=vec3(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);c=cos(uAng.z);s=sin(uAng.z);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
gl_Position=vec4(p.x*uProj.x,p.y*uProj.y,p.z*uProj.z+uProj.w,p.z);`;
const HOR={vy_orr_n:.645,vy_orr_f:.55,vy_ih_n:.67,vy_ih_f:.535,vy_mb_n:.60,vy_mb_f:.555}; // var strandlinjen ligger i varje platsvy (andel uppifrån)
const VS=`#version 300 es
in vec3 aP;in vec2 aUV;in float aA;uniform vec3 uAng;uniform vec4 uProj;uniform float uH;uniform float uCamX;out vec2 vUV;out float vA;out vec3 vW;
void main(){${CAM}vUV=aUV;vA=aA;vW=vec3(aP.x+uCamX,aP.z,p.z);}`;
const FS_W=`#version 300 es
precision highp float;in vec3 vW;out vec4 o;uniform sampler2D uT;uniform float uDist,uTime,uWake;uniform vec4 uSk,uOg;uniform vec2 uFog;
void main(){vec2 w=vec2(vW.x,vW.y+uDist);vec3 a=texture(uT,w/7.+vec2(uTime*.01,0.)).rgb,b=texture(uT,w.yx/17.+vec2(.3,uTime*.006)).rgb,c=texture(uT,w/2.3).rgb;
vec3 col=a*b*5.+c*c*.9+a*.12;col=mix(vec3(dot(col,vec3(.333))),col,.55)*.5+vec3(.004,.007,.010);
float k=exp(-abs(abs(vW.x-uWake)-3.3)*1.0)*smoothstep(11.,2.,vW.y);col+=c*k*.22; // kölvattnet längs skrovet
vec2 d=(vec2(vW.x-uWake,vW.y)-uSk.xy)/vec2(3.4,13.);float sk=exp(-dot(d,d))*uSk.z;col+=vec3(.085,.13,.12)*sk*(.5+2.2*a.g); // det bleka under ytan
vec2 q=vec2(abs(vW.x-uWake-uOg.x)-.42,(vW.y-uOg.y)*.55)/.3;col+=vec3(.55,.62,.5)*exp(-dot(q,q))*uOg.z; // två bleka sken under ytan
float f=smoothstep(uFog.x,uFog.y,vW.z);o=vec4(col,1.-f);}`;
const FS_F=`#version 300 es
precision highp float;in vec2 vUV;in float vA;in vec3 vW;out vec4 o;uniform sampler2D uT;uniform vec2 uFog;
void main(){vec3 c=texture(uT,vUV).rgb;float l=max(c.r,max(c.g,c.b)),a=smoothstep(.04,.17,l);float f=smoothstep(uFog.x,uFog.y,vW.z);
c*=vec3(.90,.95,1.)*(.86+.2*smoothstep(60.,6.,vW.z));o=vec4(c,a*vA*(1.-f));}`;
const VS_Q=`#version 300 es
in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,0.,1.);}`;
const FS_B=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;uniform sampler2D uT;uniform vec4 uBg;uniform float uRoll,uAsp,uDim,uHor,uA;
void main(){vec2 p=vec2(vP.x*uAsp,vP.y);float c=cos(-uRoll),s=sin(-uRoll);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.x/=uAsp;
vec2 uv=vec2(.5+(p.x-uBg.x)/uBg.z,uHor+(uBg.y-p.y)/uBg.w);float e=smoothstep(0.,.03,uv.x)*smoothstep(1.,.97,uv.x)*smoothstep(0.,.04,uv.y);uv=clamp(uv,vec2(.002),vec2(.998,uHor+.003));o=vec4(texture(uT,uv).rgb*uDim,uA*mix(e,1.,step(.999,uA)));}`;
const VS_BOW=`#version 300 es
in vec2 aP;in vec2 aUV;out vec2 vUV;void main(){vUV=aUV;gl_Position=vec4(aP,0.,1.);}`;
const FS_BOW=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uT,uM;uniform float uDim;void main(){float a=texture(uM,vUV).r;o=vec4(texture(uT,vUV).rgb*uDim,smoothstep(.25,.75,a));}`;
const VS_S=`#version 300 es
in vec4 aP;uniform vec3 uAng;uniform vec4 uProj;uniform float uH;uniform float uPx;out float vA;
void main(){${CAM}vA=aP.w*smoothstep(46.,10.,p.z)*smoothstep(.4,1.6,p.z);gl_PointSize=clamp(uPx*.05/max(p.z,.4),1.,uPx*.012);}`;
const FS_S=`#version 300 es
precision highp float;in float vA;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.08,length(d));o=vec4(vec3(.80,.86,.92),a*vA*.75);}`;
export async function startStyr(o={}){
  const st=document.createElement('style');st.textContent=`#styr{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;transition:opacity .9s;user-select:none;-webkit-user-select:none}#styr.ut{opacity:0}
#styr canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#styrSub{position:absolute;left:50%;top:12%;transform:translateX(-50%);width:min(760px,86vw);margin:0;text-align:center;font:italic 400 clamp(15px,2.1vw,24px)/1.35 var(--serif,Georgia,serif);color:rgba(240,234,222,.95);text-shadow:0 2px 14px #000,0 0 4px #000;opacity:0;transition:opacity .8s;white-space:pre-line;pointer-events:none}
#styrSub.in{opacity:1}#styrKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 var(--sans,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.6);white-space:nowrap;pointer-events:none;transition:opacity 1.5s}`;
  document.head.append(st);
  const box=document.createElement('div');box.id='styr';box.style.opacity='0';box.innerHTML='<canvas></canvas><p id="styrSub"></p><p id="styrKeys"></p>';document.body.append(box);
  const cv=box.querySelector('canvas'),sub=box.querySelector('#styrSub'),keys=box.querySelector('#styrKeys');
  keys.textContent=o.touch?'dra med tummen åt sidan för att styra':'← → eller A D styr · musen i sidled · vänster spak';setTimeout(()=>keys.style.opacity='0',9000);
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  let res;const P=new Promise(r=>res=r);const ingen=()=>{box.remove();st.remove();return {result:'framme',small:0,ingen3d:true};};
  if(!gl)return ingen();
  const suf=o.touch?'_m':'';const VY={orr_farjelaget:'vy_orr',ih_lofbergs:'vy_ih',mb_naturum:'vy_mb'},vyA=VY[o.fran],vyB=VY[o.till];
  const vyP=Promise.all([vyA&&load('img/'+vyA+'_n'+suf+'.jpg?v=1'),vyA&&load('img/'+vyA+'_f'+suf+'.jpg?v=1'),vyB&&load('img/'+vyB+'_f'+suf+'.jpg?v=1'),vyB&&load('img/'+vyB+'_n'+suf+'.jpg?v=1'),load('img/styr_ting.jpg?v=1'),load('img/akter'+suf+'.jpg?v=1'),load('img/akter_mask.jpg?v=1')]);
  const [iBg,iMask,iVat,iFlak]=await Promise.all([load('img/ranna_skugga'+suf+'.jpg?v=1'),load('img/for_mask.jpg?v=1'),load('img/styr_vatten'+suf+'.jpg?v=1'),load('img/styr_flak'+suf+'.jpg?v=1')]);
  if(!iBg||!iMask||!iVat||!iFlak)return ingen();const [iAn,iAf,iBf,iBn,iTing,iAkt,iAktM]=await vyP;
  // ---------- gl ----------
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x;};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return {p,u,a:k=>gl.getAttribLocation(p,k)};};
  const tex=(im,rep,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    const w=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));}
    else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;};
  const tBg=tex(iBg,false,false),tMask=tex(iMask,false,false),tVat=tex(iVat,true,true),tFlak=tex(iFlak,false,true);
  const tAn=iAn&&tex(iAn,false,false),tAf=iAf&&tex(iAf,false,false),tBf=iBf&&tex(iBf,false,false),tBn=iBn&&tex(iBn,false,false),tTing=iTing&&tex(iTing,false,true),tAkt=iAkt&&iAktM&&tex(iAkt,false,false),tAktM=tAkt&&tex(iAktM,false,false);
  const hor=n=>HOR[n]||.5,tArr=new Float32Array(40*36),bTing=gl.createBuffer();
  const pW=prog(VS,FS_W),pF=prog(VS,FS_F),pB=prog(VS_Q,FS_B),pBow=prog(VS_BOW,FS_BOW),pS=prog(VS_S,FS_S);
  const bQuad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bQuad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const bWat=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bWat);{const X=170,Z0=.9,Z1=175;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-X,0,Z0,0,0,1, X,0,Z0,0,0,1, -X,0,Z1,0,0,1, X,0,Z1,0,0,1]),gl.STATIC_DRAW);}
  const MAXQ=420,fArr=new Float32Array(MAXQ*36),bFl=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bFl);gl.bufferData(gl.ARRAY_BUFFER,fArr.byteLength,gl.DYNAMIC_DRAW);
  const bBow=gl.createBuffer(),bowArr=new Float32Array(16);
  const NS=o.touch?260:420,sArr=new Float32Array(NS*4),bSn=gl.createBuffer();
  for(let i=0;i<NS;i++){sArr[i*4]=(Math.random()-.5)*46;sArr[i*4+1]=Math.random()*9;sArr[i*4+2]=Math.random()*46;sArr[i*4+3]=.35+Math.random()*.65;}
  // ---------- ljud ----------
  let ac=null,lp=null,bedG=null,engG=null,rushG=null;
  const noiseBuf=()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
  try{if(!o.muted){ac=new (window.AudioContext||window.webkitAudioContext)();const m=ac.createGain();m.gain.value=.9;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(m);m.connect(ac.destination);
    const nb=noiseBuf(),w=ac.createBufferSource();w.buffer=nb;w.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=420;bedG=ac.createGain();bedG.gain.value=.09;w.connect(wf);wf.connect(bedG);bedG.connect(lp);w.start();
    const r=ac.createBufferSource();r.buffer=nb;r.loop=true;const rf=ac.createBiquadFilter();rf.type='bandpass';rf.frequency.value=1500;rf.Q.value=.5;rushG=ac.createGain();rushG.gain.value=.03;r.connect(rf);rf.connect(rushG);rushG.connect(lp);r.start();
    const eng=ac.createOscillator();eng.type='sawtooth';eng.frequency.value=38;const ef=ac.createBiquadFilter();ef.type='lowpass';ef.frequency.value=140;engG=ac.createGain();engG.gain.value=.07;eng.connect(ef);ef.connect(engG);engG.connect(lp);eng.start();
    const am=ac.createOscillator(),ag=ac.createGain();am.frequency.value=3.2;ag.gain.value=.05;am.connect(ag);ag.connect(engG.gain);am.start();}}catch(e){ac=null;}
  const detachSound=followVisibility(ac);
  const burst=(dur,f0,f1,type,vol,q=.8)=>{if(!ac)return;const s=ac.createBufferSource();s.buffer=noiseBuf();const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;const gg=ac.createGain(),t=ac.currentTime;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gg);gg.connect(lp);s.start(t);s.stop(t+dur+.05);};
  const thump=(f=55,vol=.6,d=.5)=>{if(!ac)return;const os=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime;os.frequency.setValueAtTime(f*1.8,t);os.frequency.exponentialRampToValueAtTime(f,t+.12);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(gg);gg.connect(lp);os.start(t);os.stop(t+d+.05);};
  const crunch=()=>{thump(30,1,1.6);thump(47,.8,.9);burst(1.8,420,60,'lowpass',.9,.7);burst(.9,700,140,'bandpass',.5,2.5);setTimeout(()=>{thump(26,.7,1.8);burst(1.3,300,70,'lowpass',.5,1.2);},240);setTimeout(()=>burst(.8,520,160,'bandpass',.28,5),620);};
  const skrap=()=>{burst(.9,900,260,'bandpass',.2,3);thump(60,.2,.4);};
  const bell=()=>{if(!ac)return;const t=ac.currentTime;for(const [f,v] of [[523,.12],[1310,.05],[2100,.03]]){const os=ac.createOscillator(),gg=ac.createGain();os.frequency.value=f;gg.gain.setValueAtTime(v,t);gg.gain.exponentialRampToValueAtTime(.0001,t+3);os.connect(gg);gg.connect(lp);os.start(t);os.stop(t+3.1);}};
  const skri=()=>{if(!ac)return;for(let i=0;i<4;i++)setTimeout(()=>{const t=ac.currentTime,os=ac.createOscillator(),gg=ac.createGain(),f=1500+Math.random()*900;os.type='sawtooth';os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f*.6,t+.35);gg.gain.setValueAtTime(.0001,t);gg.gain.linearRampToValueAtTime(.07,t+.04);gg.gain.exponentialRampToValueAtTime(.0001,t+.4);const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=2400;bf.Q.value=4;os.connect(bf);bf.connect(gg);gg.connect(lp);os.start(t);os.stop(t+.45);burst(.5,2500,900,'highpass',.06,.5);},i*170+Math.random()*90);};
  const isskrik=()=>{if(!ac)return;const t=ac.currentTime;for(const [f0,f1,v] of [[240,820,.12],[363,1240,.07],[121,300,.14]]){const os=ac.createOscillator(),gg=ac.createGain(),bf=ac.createBiquadFilter();os.type='sawtooth';os.frequency.setValueAtTime(f0,t);os.frequency.exponentialRampToValueAtTime(f1,t+1.5);os.frequency.exponentialRampToValueAtTime(f0*.8,t+2.6);bf.type='bandpass';bf.frequency.setValueAtTime(f0*2,t);bf.frequency.exponentialRampToValueAtTime(f1*2,t+1.5);bf.Q.value=9;gg.gain.setValueAtTime(.0001,t);gg.gain.linearRampToValueAtTime(v,t+.3);gg.gain.exponentialRampToValueAtTime(.0001,t+2.7);os.connect(bf);bf.connect(gg);gg.connect(lp);os.start(t);os.stop(t+2.8);}thump(32,.8,1.6);};
  const vin=()=>burst(1.3,300,1400,'bandpass',.22,1.5);
  const plask=()=>{burst(.9,1400,200,'lowpass',.6,.7);thump(40,.7,.7);};
  const motor=on=>{if(ac)engG.gain.setTargetAtTime(on?.07:0,ac.currentTime,.7);};
  // ---------- banan ----------
  let seed=(o.seed||(Math.random()*1e9))|0;const rnd=()=>{seed=(seed*1664525+1013904223)|0;return ((seed>>>8)&0xffff)/0x10000;};
  const L=o.langd||520,SK0=L*.44,SK1=L*.62,PH=[rnd()*6.28,rnd()*6.28,rnd()*6.28],AMP=7+rnd()*2;
  const led=z=>ss(20,90,z)*(1-ss(L-40,L,z))*(AMP*Math.sin(z*.021+PH[0])+AMP*.45*Math.sin(z*.047+PH[1])+1.5*Math.sin(z*.09+PH[2])); // rännans mitt
  const SMAL=1,gap=z=>(lerp(9,6,ss(40,L*.85,z))+(z>SK0-20&&z<SK1+10?1.6:0)+(z>L*.27&&z<L*.36||z>L*.63&&z<L*.92?1.5:0))*SMAL; // halva rännans bredd
  const floes=[];let genZ=38;
  const brash=(x,z,hx,vx=0,vz=0,spin=0)=>floes.push({x,z,hx,hz:hx*.5625,rx:0,rz:0,tile:4,flip:1,rot:Math.random()*6.28,a:.95,vx,vz,spin,hit:1,near:1});
  const floe=(x,z,big)=>{const tile=big?5:[0,1,2,3][(rnd()*4)|0],hx=(big?10:5)+rnd()*(big?6:5),hz=hx*.5625*(.9+rnd()*.3),T=TILES[tile];
    return {x,z,hx,hz,rx:hx*2*T[0],rz:hz*2*T[1],tile,flip:rnd()<.5?1:-1,rot:(rnd()-.5)*.4,a:1,vx:0,vz:0,spin:0,hit:0,near:0};};
  const gen=to=>{while(genZ<to){const z=genZ,glest=z<70||(z>SK0&&z<SK1);genZ+=lerp(5.2,3.6,ss(60,L*.8,z))*(glest?1.7:1)*(.75+rnd()*.5);if(z>L-12)continue;
      const c=led(z),g=gap(z);
      for(const side of [-1,1]){ // en ojämn vägg av is på var sida om rännan, och mer is längre ut
        if(!glest||rnd()<.5){const f=floe(0,z+rnd()*2.5,rnd()<.2);f.x=c+side*(g+f.rx+rnd()*1.6);floes.push(f);
          const f2=floe(0,z+rnd()*4,rnd()<.4);f2.x=f.x+side*(f.rx+f2.rx+1+rnd()*5);floes.push(f2);
          if(rnd()<.7){const f3=floe(0,z+rnd()*4,rnd()<.5);f3.x=f2.x+side*(f2.rx+f3.rx+1+rnd()*9);floes.push(f3);}}
        else if(rnd()<.6){const f=floe(0,z+rnd()*3,rnd()<.3);f.x=c+side*(g+f.rx+3+rnd()*22);floes.push(f);}}
      if(rnd()<.9)brash(c+(rnd()-.5)*(glest?40:2*g-3),z+rnd()*5,1.6+rnd()*2.4);}}; // småis som bara strömmar förbi, också i rännan
  // ---------- det som händer på älven ----------
  const EV=[[.17,'fagel'],[.29,'skrik'],[.40,'ogon'],[.65,'kast'],[.75,'eka']].map(([k,n])=>({z:L*k,n}));
  const ev=n=>{if(S.grund||S.done)return;
    if(n==='fagel'&&tTing){skri();for(let i=0;i<7;i++)floes.push({ting:1,up:1,tile:1,x:S.fx+(Math.random()-.5)*11,z:S.z+78+Math.random()*26,y:3.6+Math.random()*2.8,hx:2.6,hz:1.46,sk:.6+Math.random()*.8,rx:0,rz:0,flip:Math.random()<.5?1:-1,rot:0,a:.55+Math.random()*.35,vx:(Math.random()-.5)*3,vz:-34-Math.random()*10,spin:0,hit:1,near:1,fri:1});setTimeout(()=>{S.shake=Math.max(S.shake,.45);skri();},1900);}
    if(n==='skrik'){isskrik();S.shake=Math.max(S.shake,.3);const side=Math.random()<.5?-1:1;for(let i=0;i<2;i++){const z=S.z+66+i*14,f=floe(0,z,true),c=led(z),g=gap(z);f.x=c+side*(g+f.rx+4);f.gx=c+side*(f.rx+g*.5);floes.push(f);}say('Isen skriker. Flaken rör sig.',3600);}
    if(n==='ogon'){S.og={x:led(S.z+34)-S.fx,z:S.z+34,a:0,ut:0};}
    if(n==='kast'){say('Något kastar is ur dimman.',3600);for(let i=0;i<3;i++)setTimeout(()=>{if(S.grund||S.done)return;vin();const T=1.5,f=floe(0,0,false);f.hx*=.55;f.hz*=.55;f.rx*=.55;f.rz*=.55;f.hit=1;f.kast=1;f.fly={t:0,T,x0:S.fx+(Math.random()-.5)*30,z0:S.z+95,x1:S.fx+S.vx*T*.6+(Math.random()<.5?-1:1)*(5.4+Math.random()*1.6),z1:S.z+S.v*T+34};f.x=f.fly.x0;f.z=f.fly.z0;f.y=12;floes.push(f);},i*1700);}
    if(n==='eka'&&tTing){floes.push({ting:1,eka:Math.random()<.5?-1:1,tile:0,x:led(S.z+92),z:S.z+92,hx:8.6,hz:4.84,rx:1.25,rz:3.3,flip:1,rot:Math.PI/2,a:1,vx:0,vz:-4.5,spin:0,hit:0,near:0,fri:1});say('En eka driver emot dig, mot strömmen. Tom.',4200);}};
  // ---------- tillstånd ----------
  let W=0,H=0,ASP=1,FOV=1,PITCH=.2,HY=3.2;const fit=()=>{const d=Math.min(devicePixelRatio||1,o.touch?1.6:2);W=cv.width=Math.round(innerWidth*d);H=cv.height=Math.round(innerHeight*d);ASP=W/H;FOV=ASP<1?1.5:1.05;PITCH=ASP<1?.36:.2;HY=ASP<1?5.6:3.2;gl.viewport(0,0,W,H);};fit();addEventListener('resize',fit);
  const S={z:0,v:0,fx:0,tx:0,vx:0,small:0,shake:0,roll:0,yaw:0,done:null,dim:0,sk:0,skx:6,skz:-30,slow:0,auto:false,t:0,L,said:{},grund:0,cx0:0,bak:!!(tAn&&tAkt),blk:0};const BAK=64;
  if(S.bak)for(let i=0;i<16;i++){const z=4+rnd()*40,sd=rnd()<.5?-1:1;if(rnd()<.45){const f=floe(sd*(9+rnd()*24),z,false);f.hit=1;floes.push(f);}else brash(sd*(5+rnd()*26),z,1.4+rnd()*2);}
  const say=(t,ms=5200)=>{sub.textContent=t;sub.classList.add('in');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>sub.classList.remove('in'),ms);};
  const end=r=>{if(S.done)return;session.close();S.done=r;if(r==='framme')bell();box.classList.add('ut');setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('blur',neutral);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu);detachSound();try{ac&&ac.close();}catch{}try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}box.remove();st.remove();if(window.STYR)delete window.STYR;res({result:r,small:S.small});},1000);};
  const hit=f=>{f.hit=1;if(o.debug)(S.logg=S.logg||[]).push(Math.round(S.z)+(f.eka?' eka':f.gx!=null?' glid':f.kast?' kast':' flak'));const dir0=f.x>=S.fx?1:-1;if(S.inv>0){f.vx=dir0*4;f.vz=4;f.spin=dir0*.5;skrap();S.shake=Math.max(S.shake,.3);return;}S.inv=1.8;S.small++;S.shake=1;S.slow=1;crunch();const dir=f.x>=S.fx?1:-1;f.vx=dir*(3+Math.random()*2);f.vz=5;f.spin=dir*(.4+Math.random()*.5);
    for(let i=0;i<5;i++)brash(S.fx+dir*(1.5+Math.random()*2.5),S.z+8+Math.random()*4,1.2+Math.random()*1.6,dir*(2+Math.random()*5),3+Math.random()*5,(Math.random()-.5)*3);
    if(S.small>=3){motor(false);S.grund=1;say('Isen trycker in skrovet. Färjan lägger sig på sidan, långsamt, och stannar.\n\nDet är grunt här. Du kan gå i land.',0);setTimeout(()=>end('grund'),4600);return;}
    say(S.small===1?'Isen slår i skrovet. Plankorna skriker.':'Igen. Vatten på däck. En smäll till håller hon inte.',3800);};
  // ---------- varje bildruta ----------
  const quads=[],HULL=[[0,9,.3],[1.6,6.8,.2],[-1.6,6.8,.2],[3.1,4.4,.2],[-3.1,4.4,.2]],ATTR=[['aP',3,0],['aUV',2,12],['aA',1,20]];
  let raf=0,last=performance.now(),keyL=0,keyR=0,padX=0,mouseX=null;
  const tick=now=>{raf=requestAnimationFrame(tick);if(session.block()){last=now;return;}const dt=Math.min(.05,(now-last)/1000);last=now;S.t+=dt;
    // fart: lägger ut långsamt, tappar fart vid smäll, stannar på grund och vid land
    if(S.bak){S.tx=led(S.z+9);S.inv=1;if(S.z>BAK-6){S.blk=Math.min(1,S.blk+dt*2.4);if(S.blk>=1){S.bak=false;keys.style.opacity='1';setTimeout(()=>keys.style.opacity='0',8000);say('Du vänder dig mot fören. Flaken kommer ur dimman.\n\nDet finns en ränna genom isen. Håll färjan i den.',6000);}}}else S.blk=Math.max(0,S.blk-dt*1.5);
    const bak=S.bak,vmax=S.grund?0:(bak?8.5:S.z>L?lerp(12.5,2,ss(L,L+30,S.z)):12.5)*(S.z>SK0&&S.z<SK1?.78:1);S.slow*=Math.pow(.25,dt);S.inv=Math.max(0,(S.inv||0)-dt);
    S.v=lerp(S.v,vmax*(1-.7*S.slow),1-Math.pow(S.grund?.15:.45,dt));S.z+=S.v*dt;gen(S.z+135);
    // styrning: tangenter och spak flyttar målet, tummen och musen sätter det
    const kx=(keyR-keyL)+padX;if(kx)S.tx+=kx*10*dt;if(mouseX!=null&&!o.touch)S.tx=S.cx0+mouseX*17;if(S.auto)S.tx=led(S.z+9);
    const skT=ss(SK0,SK0+30,S.z)*(1-ss(SK1-25,SK1,S.z));if(!S.grund&&!S.auto){S.tx+=3.1*skT*dt;S.cx0+=3.1*skT*dt;} // ratten drar åt styrbord
    S.tx=clamp(S.tx,S.fx-9,S.fx+9);const ax=(S.tx-S.fx)*2.6-S.vx*2.5;S.vx=clamp(S.vx+ax*dt,-7.5,7.5)*(S.grund?Math.pow(.1,dt):1);S.fx+=S.vx*dt*clamp(S.v/8,0,1);
    S.yaw=lerp(S.yaw,S.vx*.016,1-Math.pow(.02,dt));S.roll=lerp(S.roll,-S.vx*.014+(S.grund?.16:0),1-Math.pow(S.grund?.5:.03,dt));S.shake*=Math.pow(.02,dt);
    // skuggan: kommer bakifrån, lägger sig under och bredvid färjan, släpper
    if(S.z>SK0-10&&!S.said.sk){S.said.sk=1;motor(false);if(ac)bedG.gain.setTargetAtTime(.02,ac.currentTime,.5);setTimeout(()=>{if(!S.grund&&!S.done)say('Motorn tystnar. Färjan glider ändå.\n\nRatten drar åt styrbord, av sig själv. Håll emot.',6500);},1400);}
    if(S.z>SK1&&!S.said.sk2){S.said.sk2=1;if(!S.grund)motor(true);if(ac)bedG.gain.setTargetAtTime(.09,ac.currentTime,1.5);thump(36,.7,1.4);}
    S.sk=skT;S.skx=5.2+Math.sin(S.t*.5)*1.2;S.skz=lerp(-24,15,ss(SK0,SK1,S.z))+Math.sin(S.t*.7)*2;
    for(const e of EV)if(!e.klar&&S.z>e.z){e.klar=1;ev(e.n);}
    if(S.og){const g=S.og,dz=g.z-S.z;if(dz<13&&!g.ut){g.ut=1;thump(70,.25,.3);}if(g.ut)g.x+=dt*9*(g.x>=0?1:-1);g.a=lerp(g.a,g.ut?0:1,1-Math.pow(g.ut?.02:.4,dt));if(dz<-2||(g.ut&&g.a<.02))S.og=null;}
    if(S.z>L-60&&!S.said.slut&&!S.grund){S.said.slut=1;say(tBf?'Isen glesnar. Lyktor i dimman, rakt fram.':'Isen glesnar. Land, någonstans där framme.',4200);}
    if(S.z>L+26&&!S.done)end('framme');
    if(ac)rushG.gain.setTargetAtTime(.012+.03*S.v/12.5,ac.currentTime,.2);
    // flaken: rörelse, träff, nära ögat
    quads.length=0;
    for(let i=floes.length-1;i>=0;i--){const f=floes[i];f.x+=f.vx*dt;f.z+=f.vz*dt;f.rot+=f.spin*dt;if(!f.fri){f.vx*=Math.pow(.3,dt);f.vz*=Math.pow(.3,dt);f.spin*=Math.pow(.4,dt);}
      if(f.gx!=null&&!f.hit)f.x=lerp(f.x,f.gx,1-Math.pow(.45,dt));if(f.eka&&!f.hit)f.x=led(f.z)+f.eka*gap(f.z)*.6;
      if(f.fly){const w=f.fly;w.t+=dt;const k=Math.min(1,w.t/w.T);f.x=lerp(w.x0,w.x1,k);f.z=lerp(w.z0,w.z1,k);f.y=12*(1-k)*(1-k)+5*4*k*(1-k)*(1-k);f.rot+=dt*2;if(k>=1){f.fly=null;f.y=0;f.hit=0;plask();S.shake=Math.max(S.shake,.35);for(let q=0;q<4;q++)brash(f.x+(Math.random()-.5)*3,f.z+(Math.random()-.5)*3,1+Math.random(),(Math.random()-.5)*6,(Math.random()-.5)*6,(Math.random()-.5)*3);}}
      const dz=f.z-S.z;if(dz<(bak?-90:-8)){floes.splice(i,1);continue;}if(dz>140)continue;
      if(!f.hit&&dz<10*HY/3.2+f.rz&&dz>1&&!S.grund&&!bak){for(const [hx,hz0,r] of HULL){const hz=hz0*HY/3.2,ex=(S.fx+hx-f.x)/(f.rx+r),ez=(hz-dz)/(f.rz+r);if(ex*ex+ez*ez<1){hit(f);break;}}
        if(!f.hit&&!f.near&&dz<5){const d=Math.abs(f.x-S.fx)-f.rx-3.2;if(d<1.3){f.near=1;skrap();S.shake=Math.max(S.shake,.25);}}}
      quads.push(f);}
    quads.sort((a,b)=>bak?a.z-b.z:b.z-a.z);let n=0,nt=0;const vs=bak?-1:1;
    for(const f of quads){if(f.ting){if(nt>=40||bak)continue;const cx=f.x-S.fx,cz=f.z-S.z,c=Math.cos(f.rot),s2=Math.sin(f.rot);let j=nt*36;
        for(const q of [0,1,2,2,1,3]){const a=q&1?1:-1,b=q&2?1:-1,k=f.sk||1,lx=a*f.hx*k,lz=b*f.hz*k;if(f.up){tArr[j++]=cx+lx;tArr[j++]=f.y+lz+a*Math.sin(S.t*9+f.x)*.25;tArr[j++]=cz;}else{tArr[j++]=cx+lx*c-lz*s2;tArr[j++]=.03;tArr[j++]=cz+lx*s2+lz*c;}
          tArr[j++]=f.tile*.5+((f.flip*a)*.5+.5)*.5*.99+.002;tArr[j++]=(.5-b*.5)*.99+.005;tArr[j++]=f.a;}nt++;continue;}
      if(n>=MAXQ)break;const tu=(f.tile%3)/3,tv=((f.tile/3)|0)/2,c=Math.cos(f.rot),s=Math.sin(f.rot),cx=vs*(f.x-S.fx),cz=vs*(f.z-S.z);if(cz<-9)continue;let j=n*36;
      for(const q of [0,1,2,2,1,3]){const a=q&1?1:-1,b=q&2?1:-1,lx=a*f.hx,lz=b*f.hz;
        fArr[j++]=cx+lx*c-lz*s;fArr[j++]=.02+(f.y||0);fArr[j++]=cz+lx*s+lz*c;fArr[j++]=tu+((f.flip*a)*.5+.5)/3*.994+.001;fArr[j++]=tv+(.5-b*.5)/2*.994+.0015;fArr[j++]=f.a;}n++;}
    // kamera
    const sx=(Math.random()-.5)*S.shake,sy=(Math.random()-.5)*S.shake,yaw=S.yaw+sx*.03,pitch=(bak?PITCH*.3:PITCH)+Math.sin(S.t*1.1)*.006+sy*.03-S.slow*.02,roll=S.roll+Math.sin(S.t*.8)*.008+sx*.04;
    const py=1/Math.tan(FOV/2),px=py/ASP,A=(FAR+NEAR)/(FAR-NEAR),B=-2*FAR*NEAR/(FAR-NEAR);
    S.dim=lerp(S.dim,S.done?0:1,1-Math.pow(.2,dt));const dim=S.dim*(1-.22*S.sk)*(1-S.blk);
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
    // dimman och lyktan: spelets bild, med horisonten på kamerans horisont
    gl.useProgram(pB.p);gl.bindBuffer(gl.ARRAY_BUFFER,bQuad);let a=pB.a('aP');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const hImg=Math.max(2.5,2.76*ASP/(16/9)),wImg=hImg*(16/9)/ASP;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tBg);gl.uniform1i(pB.u.uT,0);
    gl.uniform4f(pB.u.uBg,-Math.tan(yaw)*px,Math.tan(pitch)*py,wImg,hImg);gl.uniform1f(pB.u.uRoll,roll);gl.uniform1f(pB.u.uAsp,ASP);gl.uniform1f(pB.u.uDim,dim);gl.uniform1f(pB.u.uHor,.335);gl.uniform1f(pB.u.uA,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    // platsen man lämnar och platsen man är på väg till, sedda från vattnet, genom dimman
    const vy=(t,nm,al,zo)=>{if(!t||al<.004)return;const hI=Math.max(2.2*zo,2.0*ASP/(16/9)*1.25*zo,2.04*ASP/(16/9)),wI=hI*(16/9)/ASP;gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(pB.u.uBg,-Math.tan(yaw)*px,Math.tan(pitch)*py,wI,hI);gl.uniform1f(pB.u.uHor,hor(nm));gl.uniform1f(pB.u.uA,Math.min(.998,al));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
    {const z=S.z;if(bak){vy(tAf,vyA+'_f',ss(26,56,z),1.12-ss(26,BAK,z)*.12);vy(tAn,vyA+'_n',1-ss(30,58,z),1.02-ss(0,58,z)*.2);}
      const bF=ss(L-190,L-110,z)*(1-ss(L-55,L-5,z)),bN=ss(L-75,L-10,z);vy(tBf,vyB+'_f',bF,1+ss(L-190,L,z)*.25);vy(tBn,vyB+'_n',bN,.7+ss(L-75,L+26,z)*.22);}
    const cam=p=>{gl.uniform1f(p.u.uH,HY);gl.uniform3f(p.u.uAng,yaw,pitch,roll);gl.uniform4f(p.u.uProj,px,py,A,B);};
    const attr=p=>{for(const [nm,sz,off] of ATTR){const l=p.a(nm);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,24,off);}};
    // vattnet
    gl.useProgram(pW.p);cam(pW);gl.bindBuffer(gl.ARRAY_BUFFER,bWat);attr(pW);
    gl.bindTexture(gl.TEXTURE_2D,tVat);gl.uniform1i(pW.u.uT,0);gl.uniform1f(pW.u.uCamX,vs*S.fx);gl.uniform1f(pW.u.uDist,vs*S.z);gl.uniform1f(pW.u.uTime,S.t);gl.uniform2f(pW.u.uFog,FOG0,FOG1);gl.uniform1f(pW.u.uWake,vs*S.fx);
    gl.uniform4f(pW.u.uOg,S.og?S.og.x+S.fx-S.fx:0,S.og?S.og.z-S.z:0,S.og?S.og.a*dim:0,0);gl.uniform4f(pW.u.uSk,S.skx,S.skz,S.sk*dim,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    // isen
    gl.useProgram(pF.p);cam(pF);gl.bindBuffer(gl.ARRAY_BUFFER,bFl);gl.bufferSubData(gl.ARRAY_BUFFER,0,fArr.subarray(0,n*36));attr(pF);
    gl.bindTexture(gl.TEXTURE_2D,tFlak);gl.uniform1i(pF.u.uT,0);gl.uniform1f(pF.u.uCamX,S.fx);gl.uniform2f(pF.u.uFog,FOG0,FOG1);gl.drawArrays(gl.TRIANGLES,0,n*6);
    if(nt&&tTing){gl.bindBuffer(gl.ARRAY_BUFFER,bTing);gl.bufferData(gl.ARRAY_BUFFER,tArr.subarray(0,nt*36),gl.DYNAMIC_DRAW);attr(pF);gl.bindTexture(gl.TEXTURE_2D,tTing);gl.uniform2f(pF.u.uFog,FOG0+30,FOG1+40);gl.drawArrays(gl.TRIANGLES,0,nt*6);}
    // snön: far emot dig med farten
    for(let i=0;i<NS;i++){const k=i*4;sArr[k]+=(-1.6-S.vx*.5)*dt;sArr[k+1]-=1.3*dt;sArr[k+2]-=vs*(S.v+1.5)*dt;if(sArr[k+2]<.3){sArr[k+2]+=46;sArr[k]=(Math.random()-.5)*46;}else if(sArr[k+2]>46.3)sArr[k+2]-=46;if(sArr[k+1]<0)sArr[k+1]+=9;if(sArr[k]<-23)sArr[k]+=46;if(sArr[k]>23)sArr[k]-=46;}
    gl.useProgram(pS.p);cam(pS);gl.uniform1f(pS.u.uPx,H);gl.bindBuffer(gl.ARRAY_BUFFER,bSn);gl.bufferData(gl.ARRAY_BUFFER,sArr,gl.DYNAMIC_DRAW);a=pS.a('aP');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,NS);
    // fören: urklippt ur samma bild, kränger och stampar
    const hpx=Math.max(W/(16/9),H*.62),wN=hpx*(16/9)/W,hN=hpx/H,drop=.15*hN*2,bob=Math.sin(S.t*1.3)*.008-S.slow*.03+sy*.02,br=roll*1.6,bx=-S.vx*.006+sx*.01;
    const cr=Math.cos(br),sr=Math.sin(br),Y0=-1-drop+bob;let q=0;for(const [u,v] of [[0,1],[1,1],[0,0],[1,0]]){const lx=(u-.5)*2*wN*ASP,ly=(1-v)*2*hN;bowArr[q++]=(lx*cr-ly*sr)/ASP+bx;bowArr[q++]=Y0+lx*sr+ly*cr;bowArr[q++]=u;bowArr[q++]=v;}
    gl.useProgram(pBow.p);gl.bindBuffer(gl.ARRAY_BUFFER,bBow);gl.bufferData(gl.ARRAY_BUFFER,bowArr,gl.DYNAMIC_DRAW);a=pBow.a('aP');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,16,0);a=pBow.a('aUV');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,16,8);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,bak?tAkt:tBg);gl.uniform1i(pBow.u.uT,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bak?tAktM:tMask);gl.uniform1i(pBow.u.uM,1);gl.uniform1f(pBow.u.uDim,dim);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.activeTexture(gl.TEXTURE0);
  };
  // ---------- styrning ----------
  if(o.practice){
    const leave=document.createElement('button');leave.type='button';leave.textContent='Avsluta övning';
    leave.style.cssText='position:absolute;top:max(14px,env(safe-area-inset-top));right:16px;padding:12px;border:1px solid #fff4;border-radius:20px;background:#08121bd6;color:white';
    leave.onpointerdown=e=>e.stopPropagation();leave.onclick=()=>end('klev');box.append(leave);
  }
  const kd=e=>{if(e.repeat)return;if(!S.grund&&e.key==='Escape'){end('klev');return}if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')keyL=1;if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')keyR=1;mouseX=null;};
  const ku=e=>{if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')keyL=0;if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')keyR=0;};
  let dragX=null,dragT=0;
  const pm=e=>{if(dragX!=null)S.tx=dragT+(e.clientX-dragX)/innerWidth*(innerWidth<innerHeight?17:25);
    else if(!o.touch&&e.pointerType==='mouse'){const m=(e.clientX/innerWidth-.5)*2;if(mouseX==null)S.cx0=S.fx-m*17;mouseX=m;}};
  const pu=()=>{dragX=null;};
  const neutral=()=>{dragX=mouseX=null;padX=keyL=keyR=0};
  addEventListener('blur',neutral);
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('pointermove',pm);addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
  box.addEventListener('pointerdown',e=>{if(ac&&ac.state==='suspended')ac.resume();if(o.touch||e.pointerType!=='mouse'){dragX=e.clientX;dragT=S.tx;e.preventDefault();}});
  const session=attachChallenge('styr',o,ac,elapsed=>{neutral()},()=>end('klev'),()=>Math.max(0,Math.round(L-S.z))+' m till kajen · '+S.small+' av 3 smällar',()=>S.done||S.grund);
  const pad=()=>{if(S.done)return;if(session.paused){setTimeout(pad,30);return;}const p=document.hasFocus()&&navigator.getGamepads?.().find(g=>g?.connected);if(!S.grund&&p?.buttons[1]?.pressed){end('klev');return}const x=p?.axes?.[0]||0;padX=Math.sign(x)*Math.max(0,(Math.abs(x)-.15)/.85);if(padX)mouseX=null;setTimeout(pad,30);};pad();
  if(o.debug)window.STYR={get axis(){return padX},S,floes,led,gap,end,L,SK0,SK1};
  requestAnimationFrame(()=>{box.style.opacity='1';});raf=requestAnimationFrame(tick);
  setTimeout(()=>say(S.bak?'Färjan lägger ut. Kajen glider bort bakom dig, in i dimman.':'Flaken kommer ur dimman. Det finns en ränna genom isen.\n\nHåll färjan i den.',S.bak?5200:5600),900);if(S.bak)keys.style.opacity='0';
  return P;
}
