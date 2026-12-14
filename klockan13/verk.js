// Värmeverket. Du står kvar i spelets egna bilder, i full skärpa, och allt som rör sig räknas i rummet bakom bilden:
// ficklampans kägla faller på väggar och rör efter avstånd och lutning, kastar skugga, och dammet syns i ljuset.
// Bilden byts aldrig mot ritad geometri. Därför är skärpan densamma som i bilden du kom ifrån.
// Uppgiften beror på natten (task):
//   ventil   tre ventilhjul. Du tar tag och vrider tills hjulet tar emot, och stannar precis där. Går du för långt slår det tillbaka, och det hörs.
//            Ordningen står i loggboken. Fel hjul och alla vrider sig tillbaka.
//   kabel    slå ifrån huvudbrytaren och veva igång pumpen längst in. Vattnet hörs när du vevar. När det slutar droppa lyssnar något.
//   laga     tändlågan har slocknat. Släpp på gas tills röret sjunger, och slå gnistan just då. Tre gånger.
//   spak     regulatorn sliter. Håll emot åt det håll den drar, så länge den orkar.
// Du är inte ensam. Mörkret syns aldrig, men lampan når inte in i det. Det hör allt du gör.
// Släck lampan och släpp taget, så tappar det bort dig. Under tiden stiger trycket.
// Styrning   handkontroll: höger spak riktar lampan, A eller RT tar tag, vänster spak vrider (runt) och håller emot, X slår gnistan, Y lampan, B går ut.
//            tangentbord och mus: musen riktar lampan, vänster knapp eller E tar tag, dra musen eller A/D vrider, W A S D håller emot, Q gnistan, F lampan, Esc går ut.
//            pekskärm: dra för att rikta, håll Ta tag och dra runt med ett annat finger.
// startHall({task,order,known,p0,near,muted,touch,debug}) svarar med ett löfte: {result:'klar'|'tagen'|'tryck'|'klev'|'ingen3d', p}.

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const ROM=['I','II','III'];
const IW=3840,IH=2143,FU=.62,FV=FU*IH/IW,ZA=2.4,ZE=.06;
const zOf=d=>ZA/(d+ZE),Wp=(u,v,z)=>[(u-.5)*2*FU*z,(.5-v)*2*FV*z,z];

// platserna i bilderna (andelar av bildens bredd och höjd)
const HJUL=[[.083,.471,.0167,.051],[.148,.485,.0235,.089],[.241,.532,.0105,.058]];
const ELD=[.642,.616],MATARE=[.563,.512],BRYTARE=[.845,.42],PUMP=[.535,.44];
const SCEN={
  hall:{a:'verk',path:[[.40,.56,24],[.37,.6,14],[.34,.66,8],[.42,.72,4.2],[.5,.62,1.5]],amb:.36,lamp:[.74,.2,7.5],strobe:[.3,.12,9]},
  slackt:{a:'verk_slackt',b:'verk',path:[[.42,.56,24],[.4,.6,14],[.37,.66,8],[.45,.72,4.2],[.5,.62,1.5]],amb:.32,lamp:[.87,.3,7.5],strobe:[.3,.12,9]},
  kabel:{a:'verk_kabel',b:'verk_kabel_av',path:[[.5,.42,22],[.5,.5,13],[.5,.56,7.5],[.5,.6,3.8],[.5,.6,1.5]],amb:.55,lamp:[.5,.1,6],strobe:[.5,.08,10]}};

const GL_COMMON=`#version 300 es
precision highp float;
const float FU=${FU},FV=${FV.toFixed(5)},ZA=${ZA.toFixed(2)},ZE=${ZE};
uniform sampler2D uD;uniform vec4 uV;
float zOf(float d){return ZA/(d+ZE);}
vec3 wpos(vec2 uv){float z=zOf(textureLod(uD,uv,0.).r);return vec3((uv.x-.5)*2.*FU*z,(.5-uv.y)*2.*FV*z,z);}
vec2 proj(vec3 P){return vec2(.5+P.x/(2.*FU*P.z),.5-P.y/(2.*FV*P.z));}
uniform vec3 uLp;uniform vec3 uLd;uniform vec3 uLc;uniform vec4 uDk;
float spotK(vec3 P,out vec3 L,out float dist){L=uLp-P;dist=length(L);L/=dist;float ca=dot(-L,uLd);return smoothstep(.94,.975,ca)*(.6+.7*smoothstep(.985,.998,ca))+.035*smoothstep(.6,.94,ca);}
float darkK(vec3 P){if(uDk.w<=0.)return 1.;vec3 a=P-uLp;float t=clamp(dot(uDk.xyz-uLp,a)/max(dot(a,a),.01),0.,1.);vec3 v=uLp+a*t-uDk.xyz;v.y*=.55;return smoothstep(.45,1.3,length(v)/uDk.w);}
float darkL(vec3 P){if(uDk.w<=0.)return 1.;vec3 v=P-uDk.xyz;v.y*=.55;return smoothstep(.4,1.6,length(v)/uDk.w);}
`;
const VS=`#version 300 es
in vec2 aP;out vec2 vS;void main(){vS=vec2(aP.x*.5+.5,.5-aP.y*.5);gl_Position=vec4(aP,0.,1.);}`;
const FS=GL_COMMON+`
in vec2 vS;out vec4 o;
uniform sampler2D uA;uniform sampler2D uB;uniform float uMix,uT,uAmb,uRip,uSh,uFade,uFlash,uBump,uShake;
uniform vec2 uPar;uniform vec4 uWh[3];uniform float uWa[3];uniform vec4 uCr;uniform float uCa;
uniform vec4 uFire;uniform vec3 uFireC;uniform vec3 uStP;uniform vec3 uStD;uniform float uStK;uniform vec4 uCage;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 spin(vec2 uv,vec4 w,float a){vec2 q=(uv-w.xy)/w.zw;float r2=dot(q,q);if(r2<1.){a*=smoothstep(1.,.78,r2);float c=cos(a),s=sin(a);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);return w.xy+q*w.zw;}return uv;}
void main(){
  vec2 uv=uV.xy+(vS-.5)*uV.zw+uShake*vec2(h21(vec2(uT,1.))-.5,h21(vec2(2.,uT))-.5)*.004;
  float d0=textureLod(uD,uv,0.).r;uv+=uPar*(d0-.35);
  if(uRip>0.){float w=smoothstep(.56,.8,uv.y);uv+=w*uRip*vec2(sin(uv.y*150.+uT*3.1)+sin(uv.y*67.-uT*2.2),.5*sin(uv.x*90.+uT*2.6))*.0015;}
  vec2 su=uv;for(int i=0;i<3;i++)su=spin(su,uWh[i],uWa[i]);su=spin(su,uCr,uCa);
  vec3 A=texture(uA,su).rgb;vec3 pl=pow(mix(A,texture(uB,su).rgb,uMix),vec3(2.2));
  vec3 P=wpos(uv);vec2 e=vec2(1./520.,0.);
  vec3 N=normalize(cross(wpos(uv+e.xy)-wpos(uv-e.xy),wpos(uv+e.yx*1.79)-wpos(uv-e.yx*1.79)));N=normalize(mix(vec3(0.,0.,-1.),N,.8));
  vec2 px=vec2(2./3840.,2./2143.);
  float gx=dot(textureLod(uA,su+vec2(px.x,0.),1.).rgb-textureLod(uA,su-vec2(px.x,0.),1.).rgb,vec3(.34));
  float gy=dot(textureLod(uA,su+vec2(0.,px.y),1.).rgb-textureLod(uA,su-vec2(0.,px.y),1.).rgb,vec3(.34));
  N=normalize(N+vec3(-gx,gy,0.)*uBump);
  // ficklampan
  vec3 L;float dist;float sp=spotK(P,L,dist);float ndl=clamp(dot(N,L)*.6+.5,0.,1.);float att=1./(.55+dist*dist*.045);
  float sh=1.;
  if(uSh>.5&&sp>.01){vec3 dir=uLp-P;float j=h21(gl_FragCoord.xy)*.03;
    for(int i=1;i<=10;i++){float t=(float(i)/11.+j)*.7;vec3 Q=P+dir*t;if(Q.z<.7)break;float zs=zOf(textureLod(uD,proj(Q),0.).r);float dz=Q.z-zs;if(dz>.1&&dz<1.4)sh=min(sh,1.-smoothstep(.1,.32,dz)*(1.-t*.9));}}
  vec3 gain=vec3(uAmb)*darkL(P);
  gain+=uLc*sp*att*ndl*sh*darkK(P);
  // lampan i sin bur, lågan i luckan och larmlampan
  {vec3 v=uCage.xyz-P;float d2=dot(v,v);gain+=vec3(1.,.93,.8)*uCage.w*clamp(dot(N,normalize(v))*.5+.5,0.,1.)/(1.+d2*.05)*darkL(P);}
  if(uFire.w>0.){vec3 v=uFire.xyz-P;float d2=dot(v,v);gain+=uFireC*uFire.w*clamp(dot(N,normalize(v))*.6+.5,0.,1.)/(.25+d2*.35);}
  if(uStK>0.){vec3 v=normalize(P-uStP);float b=pow(max(dot(v,uStD),0.),7.);gain+=vec3(1.5,.07,.03)*uStK*b*clamp(dot(N,-v)*.6+.5,0.,1.)*3./(1.+dot(P-uStP,P-uStP)*.012);}
  vec3 col=pl*gain+uLc*sp*att*.006*darkK(P);
  vec3 hi=max(col-.6,0.);col=min(col,.6)+hi/(1.+hi*1.5);
  col+=uFlash*vec3(.55,.7,1.);
  col=pow(max(col,0.),vec3(1./2.2));
  vec2 c=vS-.5;col*=1.-dot(c,c)*.55;col+=(h21(gl_FragCoord.xy*.7+uT*61.)-.5)*.022;
  o=vec4(col*(1.-uFade),1.);}`;
const DVS=GL_COMMON+`
in vec3 aP;uniform float uT,uPx;out vec3 vP;out vec2 vU;
void main(){vec3 p=vec3(mix(-5.,5.,aP.x),mix(-2.6,3.4,aP.y),mix(.9,15.,aP.z*aP.z));float k=aP.x*40.+aP.y*17.;
  p+=vec3(sin(uT*.21+k),cos(uT*.17+k*1.3)-uT*.02*fract(k),sin(uT*.13+k*.7))*.35;p.y=mod(p.y+2.6,6.)-2.6;
  vP=p;vU=proj(p);vec2 s=(vU-uV.xy)/uV.zw+.5;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);gl_PointSize=clamp(uPx*(.6+fract(k)*.9)/p.z,1.,uPx*.9);}`;
const DFS=GL_COMMON+`
in vec3 vP;in vec2 vU;out vec4 o;
void main(){if(vU.x<0.||vU.x>1.||vU.y<0.||vU.y>1.)discard;if(zOf(textureLod(uD,vU,0.).r)<vP.z-.05)discard;
  vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,.05,length(q));vec3 L;float dist;float sp=spotK(vP,L,dist);
  float k=sp/(.6+dist*dist*.05)*darkK(vP);o=vec4(uLc*k*a*.16,1.);}`;

export async function startHall(o={}){const task=o.task||'ventil',KAB=task==='kabel',LAGA=task==='laga',SPAK=task==='spak',VENT=task==='ventil';
  const cv=document.createElement('canvas');const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.debug});
  if(!gl)return {result:'ingen3d'};
  const sc=SCEN[KAB?'kabel':LAGA?'slackt':'hall'];
  // Telefoner och surfplattor får bilderna i 2048 punkters bredd. Två 4K-bilder med alla sina förminskningar tar över 100 MB i grafikminnet,
  // ovanpå spelets egna bilder, och det klarar inte Safari på iPhone: sidan blir svart eller laddas om.
  const liten=o.touch||!matchMedia('(hover:hover) and (pointer:fine)').matches||Math.max(screen.width,screen.height)*(devicePixelRatio||1)<2300,sfx=liten?'_m.jpg':'.jpg';
  const [iA,iB,iD]=await Promise.all([load('img/'+sc.a+sfx),sc.b?load('img/'+sc.b+sfx):null,load('img/'+sc.a+'_d.jpg')]);
  if(!iA||!iD||(sc.b&&!iB))return {result:'ingen3d'};
  // djupet läses också här, så att lampan, mörkret och greppen vet var i rummet saker står
  const dc=document.createElement('canvas');dc.width=iD.naturalWidth;dc.height=iD.naturalHeight;const dx=dc.getContext('2d',{willReadFrequently:true});dx.drawImage(iD,0,0);const dd=dx.getImageData(0,0,dc.width,dc.height).data;
  const depth=(u,v)=>dd[(Math.floor(clamp(v,0,.999)*dc.height)*dc.width+Math.floor(clamp(u,0,.999)*dc.width))*4]/255;
  const world=(u,v)=>Wp(u,v,zOf(depth(u,v)));

  return new Promise(done=>{
  if(!document.getElementById('verkCss')){const s=document.createElement('style');s.id='verkCss';s.textContent='#hall{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;cursor:none;user-select:none;-webkit-user-select:none}#hall canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
    +'#hallSub{position:absolute;left:50%;bottom:20vh;transform:translateX(-50%);width:min(860px,86vw);margin:0;text-align:center;font:italic 400 clamp(16px,2.2vw,26px)/1.35 Georgia,serif;color:rgba(240,234,222,.94);text-shadow:0 2px 14px #000,0 0 3px #000;opacity:0;transition:opacity .6s;pointer-events:none}#hallSub.in{opacity:1}'
    +'#hallAct{position:absolute;left:50%;bottom:9vh;transform:translateX(-50%);margin:0;font:600 clamp(11px,1.25vw,15px)/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(240,234,222,.85);text-shadow:0 1px 8px #000;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s}#hallAct.in{opacity:1}'
    +'#hallP{position:absolute;left:max(18px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));margin:0;font:600 clamp(12px,1.3vw,17px)/1 ui-monospace,Consolas,monospace;letter-spacing:.08em;color:rgba(255,170,60,.85);text-shadow:0 0 9px rgba(255,140,30,.6);pointer-events:none}#hallP.hot{color:rgba(255,70,50,.95);text-shadow:0 0 10px rgba(255,60,40,.8)}'
    +'#hallKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.4);white-space:nowrap;pointer-events:none;animation:hallKeys 20s forwards}@keyframes hallKeys{0%,85%{opacity:1}100%{opacity:0}}'
    +'#hall button{position:absolute;font:600 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(233,228,216,.75);background:rgba(10,12,14,.6);border:1px solid rgba(233,228,216,.25);border-radius:999px;padding:9px 14px;cursor:pointer;touch-action:none}#hallOff{right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top))}'
    +'#hallGrip,#hallSpark,#hallLamp{display:none;padding:20px 22px!important}#hall.pek #hallGrip,#hall.pek #hallLamp,#hall.pek.gnista #hallSpark{display:block}#hallGrip{left:max(18px,env(safe-area-inset-left));bottom:22vh}#hallSpark{left:max(18px,env(safe-area-inset-left));bottom:calc(22vh + 70px)}#hallLamp{right:max(18px,env(safe-area-inset-right));bottom:22vh}';document.head.append(s);}
  const box=document.createElement('div');box.id='hall';if(o.touch)box.classList.add('pek');if(LAGA)box.classList.add('gnista');
  box.innerHTML='<p id="hallP"></p><p id="hallSub"></p><p id="hallAct"></p><p id="hallKeys"></p><button id="hallGrip" type="button">Ta tag</button><button id="hallSpark" type="button">Gnista</button><button id="hallLamp" type="button">Lampa</button><button id="hallOff" type="button">Gå ut</button>';box.prepend(cv);document.body.append(box);
  const Q=s=>box.querySelector(s),sub=Q('#hallSub'),act=Q('#hallAct'),keys=Q('#hallKeys'),pEl=Q('#hallP');
  const hasPad=()=>[...(navigator.getGamepads?.()||[])].some(p=>p&&p.connected);

  // ---------- läget ----------
  const ord=(o.order||[1,2,3]).map(x=>o.order&&o.order.includes(0)?x:x-1);
  const st={t:0,p:clamp(o.p0??.15,0,.95),on:1,aim:[.5,.55],over:null,endT:0,fade:1,flash:0,shake:0,noise:0,dk:0,grip:null,zoom:0,mix:0,rip:0,
    wh:[0,1,2].map(()=>({ang:0,seat:0,dir:1,pos:0,target:5+Math.random()*4,still:0,done:0})),seq:[],wrong:0,
    power:1,crank:{ang:0,n:0,done:0},listen:0,nextListen:9+Math.random()*4,dripT:1,
    gas:0,catches:0,band:.55,fire:LAGA?0:1,
    lev:[0,0],levT:0,levF:[0,0],levN:0,told:{},hintT:0};
  const tell=(k,txt,sec)=>{if(st.told[k])return;st.told[k]=1;say(txt,sec);};

  // ---------- ljudet ----------
  let ac=null,mast=null,rev=null,nbuf=null,dkG=null,dkP=null,sqG=null,sqO=null,boilG=null,humG=null,gasG=null,gasF=null,singG=null,beatT=0,subT=0;
  try{ac=new (window.AudioContext||window.webkitAudioContext)();const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.2;lim.connect(ac.destination);
    mast=ac.createGain();mast.gain.value=o.muted?0:1;mast.connect(lim);
    {const cvn=ac.createConvolver(),n=Math.floor(ac.sampleRate*3.1),ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2)*(i<400?i/400:1);}cvn.buffer=ir;rev=ac.createGain();rev.gain.value=.34;rev.connect(cvn);const rg=ac.createGain();rg.gain.value=o.muted?0:.6;cvn.connect(rg);rg.connect(lim);}
    const len=ac.sampleRate*2;nbuf=ac.createBuffer(1,len,ac.sampleRate);{const a=nbuf.getChannelData(0);for(let i=0;i<len;i++)a[i]=Math.random()*2-1;}
    const noise=()=>{const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;n.start(0,Math.random());return n;};
    // maskinen andas
    {const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=95;boilG=ac.createGain();boilG.gain.value=KAB?.35:.8;const lf=ac.createOscillator();lf.frequency.value=.17;const lg=ac.createGain();lg.gain.value=.4;lf.connect(lg);lg.connect(boilG.gain);lf.start();noise().connect(f);f.connect(boilG);boilG.connect(mast);boilG.connect(rev);
      const os=ac.createOscillator();os.type='sawtooth';os.frequency.value=41;const of=ac.createBiquadFilter();of.type='lowpass';of.frequency.value=120;const og=ac.createGain();og.gain.value=.1;os.connect(of);of.connect(og);og.connect(boilG);os.start();}
    {humG=ac.createGain();humG.gain.value=KAB?.3:0;const os=ac.createOscillator();os.type='sawtooth';os.frequency.value=50;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;os.connect(f);f.connect(humG);const pn=ac.createStereoPanner();pn.pan.value=.7;humG.connect(pn);pn.connect(mast);os.start();}
    // mörkret: något som andas, och ett lågt muller
    {dkG=ac.createGain();dkG.gain.value=0;dkP=ac.createStereoPanner();const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=1.1;const eg=ac.createGain();eg.gain.value=.5;const lf=ac.createOscillator();lf.frequency.value=.36;const lg=ac.createGain();lg.gain.value=.5;lf.connect(lg);lg.connect(eg.gain);lf.start();
      const ff=ac.createOscillator();ff.frequency.value=.36;const fg=ac.createGain();fg.gain.value=260;ff.connect(fg);fg.connect(f.frequency);ff.start();noise().connect(f);f.connect(eg);eg.connect(dkG);for(const q of [43,46.5]){const os=ac.createOscillator();os.frequency.value=q;const g=ac.createGain();g.gain.value=.55;os.connect(g);g.connect(dkG);os.start();}dkG.connect(dkP);dkP.connect(mast);dkP.connect(rev);}
    // hjul och vev som gnisslar
    {sqG=ac.createGain();sqG.gain.value=0;sqO=ac.createOscillator();sqO.type='sawtooth';sqO.frequency.value=420;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=7;sqO.connect(f);f.connect(sqG);const nf=ac.createBiquadFilter();nf.type='bandpass';nf.frequency.value=2300;nf.Q.value=2;const ng=ac.createGain();ng.gain.value=.5;noise().connect(nf);nf.connect(ng);ng.connect(sqG);sqG.connect(mast);sqG.connect(rev);sqO.start();}
    // gasen i röret, och tonen när röret sjunger
    {gasG=ac.createGain();gasG.gain.value=0;gasF=ac.createBiquadFilter();gasF.type='bandpass';gasF.frequency.value=900;gasF.Q.value=1.4;noise().connect(gasF);gasF.connect(gasG);gasG.connect(mast);gasG.connect(rev);
      singG=ac.createGain();singG.gain.value=0;for(const q of [311,466.5,622.6]){const os=ac.createOscillator();os.type='sine';os.frequency.value=q;const g=ac.createGain();g.gain.value=q===311?.5:.2;os.connect(g);g.connect(singG);os.start();}singG.connect(mast);singG.connect(rev);}
  }catch{}
  const T=()=>ac.currentTime;
  const tone=(f,d,v=.2,type='sine',f2)=>{if(!ac)return;const t=T(),os=ac.createOscillator(),q=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.linearRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(mast);q.connect(rev);os.start(t);os.stop(t+d+.05);};
  const hiss=(d,v=.2,f=1200,Qq=1,ty='bandpass')=>{if(!ac)return;const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;const bp=ac.createBiquadFilter();bp.type=ty;bp.frequency.value=f;bp.Q.value=Qq;const q=ac.createGain(),t=T();q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(bp);bp.connect(q);q.connect(mast);q.connect(rev);n.start(t,Math.random());n.stop(t+d+.05);};
  const clank=(v=.5)=>{tone(180,.5,v,'triangle',120);tone(437,.35,v*.4,'sine');hiss(.08,v*.6,1400,1);};
  const tick=(k)=>{tone(900+k*900,.03,.05+k*.12,'square');hiss(.02,.05+k*.1,3200,3);};
  const skri=(vol=.5,dur=2.4)=>{if(!ac)return;const t=T(),q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vol,t+.1);q.gain.setValueAtTime(vol,t+dur*.5);q.gain.exponentialRampToValueAtTime(.001,t+dur);q.connect(mast);q.connect(rev);
    for(const [mul,fq,Qq] of [[1,1250,8],[1.006,2800,10],[.5,860,5],[2.02,3500,12]]){const os=ac.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(640*mul,t);os.frequency.linearRampToValueAtTime(1150*mul,t+dur*.18);os.frequency.exponentialRampToValueAtTime(380*mul,t+dur);const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=fq;bf.Q.value=Qq;os.connect(bf);bf.connect(q);os.start(t);os.stop(t+dur);}};
  const drip=()=>{tone(1500+Math.random()*900,.07,.1,'sine',700);hiss(.03,.05,4200,3);};
  const beat=k=>{if(!ac)return;for(const [dt,v] of [[0,.5],[.16,.3]]){const t=T()+dt,os=ac.createOscillator(),q=ac.createGain();os.frequency.setValueAtTime(60,t);os.frequency.exponentialRampToValueAtTime(34,t+.16);q.gain.setValueAtTime(v*k,t);q.gain.exponentialRampToValueAtTime(.001,t+.22);os.connect(q);q.connect(mast);os.start(t);os.stop(t+.25);}};
  const say=(txt,sec=5)=>{sub.innerHTML=txt;sub.classList.add('in');subT=sec;};
  let rumT=0;const rumble=(weak,strong,ms=90)=>{const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected),va=gp&&gp.vibrationActuator;if(!va||!va.playEffect)return;try{va.playEffect('dual-rumble',{duration:ms,weakMagnitude:clamp(weak,0,1),strongMagnitude:clamp(strong,0,1)});}catch{}};
  const drop=()=>{st.grip=null;st.gripLock=1;};
  const loud=k=>{st.noise=clamp(st.noise+k,0,1);};

  // ---------- styrning ----------
  const K={};let padPrev={},mdx=0,mdy=0,wheelD=0,mouseGrip=0,gripHeld=0,sparkQ=0,tAim=null,tAng=null,gripTouch=0,padAng=null,W=1,H=1;
  const lampTog=()=>{st.on=st.on?0:1;tone(1900,.03,.12,'square');};
  const kd=e=>{const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();finish('klev');return;}if(!K[k]){if(k==='f')lampTog();if(k==='q'||k==='enter')sparkQ=1;}K[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();e.stopPropagation();};
  const ku=e=>{K[e.key.toLowerCase()]=false;e.stopPropagation();};addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const wh=e=>{wheelD+=Math.sign(e.deltaY);e.preventDefault();};box.addEventListener('wheel',wh,{passive:false});
  const pd=e=>{if(e.target.tagName==='BUTTON')return;e.preventDefault();ac&&ac.state==='suspended'&&ac.resume();
    if(e.pointerType==='mouse'){if(e.button===2){sparkQ=1;return;}mouseGrip=1;return;}
    if(!tAim){tAim={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};tAng=null;if(!st.grip)st.aim=[e.clientX/W,e.clientY/H];}};
  const pm=e=>{if(e.pointerType==='mouse'){mdx+=e.movementX||0;mdy+=e.movementY||0;if(!st.grip)st.aim=[clamp(e.clientX/W,0,1),clamp(e.clientY/H,0,1)];return;}
    if(tAim&&tAim.id===e.pointerId){if(st.grip){mdx+=(e.clientX-tAim.x);mdy+=(e.clientY-tAim.y);const a=Math.atan2(e.clientY-tAim.y0,e.clientX-tAim.x0);if(Math.hypot(e.clientX-tAim.x0,e.clientY-tAim.y0)>24){if(tAng!=null)gripTouch+=wrapA(a-tAng);tAng=a;}}else st.aim=[clamp(e.clientX/W,0,1),clamp(e.clientY/H,0,1)];tAim.x=e.clientX;tAim.y=e.clientY;}};
  const pu=e=>{if(e.pointerType==='mouse'){mouseGrip=0;return;}if(tAim&&tAim.id===e.pointerId){tAim=null;tAng=null;}};
  box.addEventListener('pointerdown',pd);box.addEventListener('pointermove',pm);box.addEventListener('pointerup',pu);box.addEventListener('pointercancel',pu);box.addEventListener('contextmenu',e=>e.preventDefault());
  const hold=(el,on,off)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();on();});for(const n of ['pointerup','pointercancel','pointerleave'])el.addEventListener(n,()=>off&&off());};
  hold(Q('#hallGrip'),()=>gripHeld=1,()=>gripHeld=0);hold(Q('#hallSpark'),()=>sparkQ=1);hold(Q('#hallLamp'),lampTog);Q('#hallOff').addEventListener('click',()=>finish('klev'));
  const dz=(v,d=.16)=>Math.abs(v)<d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);
  function input(dt){let bx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),by=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0),grip=K.e||K[' ']||gripHeld||mouseGrip?1:0,turn=0,trig=grip,spark=sparkQ;sparkQ=0;
    const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);
    if(gp){const ax=gp.axes[0]||0,ay=gp.axes[1]||0,rx=dz(gp.axes[2]||0),ry=dz(gp.axes[3]||0),b=i=>gp.buttons[i]?.pressed,edge=i=>{const v=b(i),e=v&&!padPrev[i];padPrev[i]=v;return e;};
      const rt=gp.buttons[7]?.value||0;if(b(0)||rt>.15){grip=1;trig=b(0)?1:rt;}if(edge(3))lampTog();if(edge(2))spark=1;if(b(1)&&st.t>1.5)finish('klev');
      if(!st.grip){st.aim[0]=clamp(st.aim[0]+(rx+dz(ax))*dt*.55,0,1);st.aim[1]=clamp(st.aim[1]+(ry+dz(ay))*dt*.7,0,1);}
      if(Math.hypot(ax,ay)>.16){bx=dz(ax);by=dz(ay);}
      if(Math.hypot(ax,ay)>.55){const a=Math.atan2(ay,ax);if(padAng!=null)turn+=wrapA(a-padAng);padAng=a;}else padAng=null;}
    turn+=gripTouch;gripTouch=0;if(K.d)turn+=dt*4.6;if(K.a)turn-=dt*4.6;turn+=wheelD*.5;wheelD=0;
    if(st.grip){turn+=mdx*.012;if(Math.hypot(mdx,mdy)>0){bx+=clamp(mdx/14,-1,1);by+=clamp(mdy/14,-1,1);}}
    mdx=0;mdy=0;return {bx:clamp(bx,-1,1),by:clamp(by,-1,1),grip,turn,trig,spark};}

  function finish(r){if(st.over)return;st.over=r;st.endT=r==='klev'?.8:r==='klar'?3.8:4.2;st.grip=null;sqG&&sqG.gain.setTargetAtTime(0,T(),.05);gasG&&gasG.gain.setTargetAtTime(0,T(),.1);singG&&singG.gain.setTargetAtTime(0,T(),.1);
    if(r==='tagen'){st.on=0;st.shake=1;rumble(1,1,900);tone(58,1.6,.9,'sine',30);hiss(.9,.6,400);if(dkG)dkG.gain.setTargetAtTime(1.6,T(),.05);st.endT=3.2;}
    if(r==='tryck'){skri(.6,3.6);st.flash=.5;rumble(1,.6,1200);}
    if(r==='klar'){tone(52,3,.5,'sine',38);hiss(2.6,.35,700,.6);}}
  function close(){cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('resize',fit);
    try{mast.gain.setTargetAtTime(0,T(),.15);setTimeout(()=>ac&&ac.close(),700);}catch{}try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}box.remove();done({result:st.over,p:st.p,task});}

  // ---------- greppen ----------
  const SPOTS=VENT?HJUL.map((h,i)=>({ty:'hjul',i,u:h[0],v:h[1],r:Math.max(.035,h[3]*.75),name:'hjul '+ROM[i]})):
    KAB?[{ty:'brytare',u:BRYTARE[0],v:BRYTARE[1],r:.09,name:'brytaren'},{ty:'vev',u:PUMP[0],v:PUMP[1],r:.06,name:'veven'}]:
    LAGA?[{ty:'gas',u:ELD[0],v:ELD[1],r:.07,name:'gaskranen'}]:[{ty:'spak',u:MATARE[0],v:MATARE[1],r:.08,name:'spaken'}];
  const under=()=>{let best=null,bd=1;for(const s of SPOTS){const d=Math.hypot(st.aim[0]-s.u,(st.aim[1]-s.v)/1.79);if(d<s.r&&d<bd){bd=d;best=s;}}return best;};
  const VERB={hjul:'Vrid',brytare:'Dra ner',vev:'Veva',gas:'Släpp på gas',spak:'Håll emot'};
  function grips(I,dt){const g=st.grip;if(!g)return;
    if(g.ty==='hjul'){const w=st.wh[g.i],exp=ord[st.seq.length];
      if(w.done){sqG&&sqG.gain.setTargetAtTime(0,T(),.05);return;}
      if(g.i!==exp){st.wrong+=Math.abs(I.turn);sqG&&sqG.gain.setTargetAtTime(clamp(Math.abs(I.turn)/dt*.03,0,.25),T(),.04);
        if(st.wrong>1.1){st.wrong=0;st.seq=[];for(const x of st.wh){x.done=0;x.seat=0;x.pos=0;x.dir=1;x.back=x.ang;}skri(.6,2.6);loud(.55);st.shake=.5;rumble(.9,.9,500);drop();
          say('Rören skriker. Alla hjulen vrider sig tillbaka. Du rörde inte de andra.'+(o.known?'':'<br>Ordningen står någonstans.'),5);}return;}
      const along=I.turn*w.dir,sp=Math.abs(I.turn)/dt;w.pos=Math.max(0,w.pos+along);w.ang+=I.turn*.3;
      const near=clamp(1-Math.abs(w.target-w.pos)/1.7,0,1),inWin=Math.abs(w.target-w.pos)<.42;
      sqG&&(sqG.gain.setTargetAtTime(clamp(sp*.012,0,.16)*(1+near),T(),.04),sqO.frequency.setTargetAtTime(330+sp*22+near*260,T(),.05));loud(sp*dt*.012);
      if(sp>.3){w.tk=(w.tk||0)+Math.abs(I.turn);if(w.tk>.5-near*.34){w.tk=0;tick(near);}}
      rumT-=dt;if(near>.05&&rumT<=0){rumble(near*near*.9,near*.35,70);rumT=.06;}st.shake=Math.max(st.shake,near*near*.12*(sp>.3?1:0));
      if(near>.2)tell('emot','Det tar emot i hjulet. Någonstans här sitter det.',3.5);
      if(w.pos>w.target+.6){skri(.45,1.8);loud(.38);rumble(1,.6,300);st.shake=.4;w.pos=0;w.back=w.ang;w.target=5+Math.random()*4;w.still=0;drop();say('För långt. Hjulet slår tillbaka, och det hörs i hela hallen.',4);return;}
      if(inWin&&sp<.35){w.still+=dt;if(w.still>.45){w.still=0;w.seat++;w.dir=-w.dir;w.pos=0;w.target=3+Math.random()*3;clank(.45);rumble(.2,1,160);loud(.05);
        if(w.seat>=2){w.done=1;st.seq.push(g.i);drop();hiss(1.6,.3,900,.7);sqG&&sqG.gain.setTargetAtTime(0,T(),.05);
          if(st.seq.length===3)finish('klar');else say('Hjul '+ROM[g.i]+' sätter sig. Det suckar i röret.',3.5);}
        else say('Det klickar. Nu åt andra hållet.',3);}}else w.still=0;}
    else if(g.ty==='brytare'){if(I.by>.5||I.turn>.9){st.power=0;drop();clank(.8);loud(.3);rumble(.4,1,200);st.flash=.06;humG&&humG.gain.setTargetAtTime(0,T(),.05);
        say('Brytaren slår ner. Det röda ljuset slocknar, och surret med det.<br>Nu kan du röra vattnet.',5);}}
    else if(g.ty==='vev'){if(st.power){drop();tell('strom','Det gnistrar i vattnet. Strömmen går genom det. Slå ifrån brytaren först.',5);return;}
      const tr=clamp(I.turn,-7*dt,7*dt),sp=Math.abs(tr)/dt;st.crank.ang+=tr*.5;st.crank.n+=Math.abs(tr);st.rip=Math.min(1,st.rip+sp*dt*.25);
      sqG&&(sqG.gain.setTargetAtTime(clamp(sp*.014,0,.2),T(),.04),sqO.frequency.setTargetAtTime(240+sp*16,T(),.05));
      loud(sp*dt*(st.listen>0?.11:.006));if(st.listen>0&&sp>1)tell('hord','Du vevade när det lyssnade.',3);
      rumT-=dt;if(sp>.5&&rumT<=0){rumble(.15,.3,60);rumT=.1;}
      if(st.crank.n>90){st.crank.done=1;drop();sqG&&sqG.gain.setTargetAtTime(0,T(),.05);tone(70,1.4,.5,'sawtooth',95);st.power=1;st.mixTo=0;st.flash=.05;humG&&humG.gain.setTargetAtTime(.3,T(),.3);finish('klar');}}
    else if(g.ty==='gas'){/* sköts i lågan() */}
    else if(g.ty==='spak'){/* sköts i spaken() */}}
  function lagan(I,dt){st.cough=Math.max(0,(st.cough||0)-dt);const hold=st.grip&&st.grip.ty==='gas'&&st.cough<=0;const tgt=hold?I.trig:0;st.gas=clamp(st.gas+(tgt>st.gas?.34:-.7)*dt*(hold?clamp(Math.abs(tgt-st.gas)*4,.25,1):1),0,1);
    st.band=.56+.17*Math.sin(st.t*(.43+.2*st.catches)+st.catches*2.1);const wd=.085-.012*st.catches,inB=Math.abs(st.gas-st.band)<wd?1:0;st.inB=inB;
    if(gasG){gasG.gain.setTargetAtTime(st.gas*.22,T(),.05);gasF.frequency.setTargetAtTime(500+st.gas*2600,T(),.05);singG.gain.setTargetAtTime(inB*.07,T(),.04);}
    rumT-=dt;if(inB&&rumT<=0){rumble(.25,0,80);rumT=.08;}
    if(st.gas>.1)tell('gas','Gasen väser i röret. När röret börjar sjunga är det rätt. Slå gnistan då.',5);loud(st.gas*dt*.01);
    if(I.spark){tone(2400,.02,.2,'square');hiss(.03,.2,5000,2);
      if(st.gas<.06){loud(.03);}
      else if(inB){st.catches++;st.flash=.12;tone(90,.5,.5,'sine',60);hiss(.4,.3,600,.8);rumble(.5,.8,200);loud(.08);st.fire=st.catches/3;st.gas=0;st.cough=1.6;
        if(st.catches>=3){st.fire=1;st.mixTo=1;st.flash=.3;tone(60,1.2,.7,'sine',38);hiss(1.2,.5,500,.7);rumble(.8,1,400);finish('klar');}
        else if(o.near&&o.near[st.catches])say(o.near[st.catches],4.5);}
      else if(st.gas>st.band){st.flash=.45;tone(70,.6,.9,'sine',34);hiss(.5,.8,300,.6);rumble(1,1,400);st.shake=.6;loud(.5);st.gas=0;drop();st.fire=Math.max(0,st.fire-.34);st.catches=Math.max(0,st.catches-1);say('För mycket gas. Det slår ut ur luckan, och smällen rullar genom hallen.',4);}
      else{loud(.05);tell('lite','Gnistan tar inte. För lite gas.',3);}}}
  function spaken(I,dt){const hold=st.grip&&st.grip.ty==='spak';
    if(!hold){st.lev[0]*=1-dt*2;st.lev[1]*=1-dt*2;if(st.levT>0){st.levT=Math.max(0,st.levT-dt*1.5);st.p+=dt*.012;}return;}
    st.levN-=dt;if(st.levN<=0){const a=Math.random()*6.283,k=.8+st.levT*.085;st.levF=[Math.cos(a)*k,Math.sin(a)*k*.8];st.levN=.7+Math.random()*1.3;clank(.25);rumble(.5,.7,140);loud(.03);}
    st.lev[0]+=(st.levF[0]-I.bx*1.75)*dt;st.lev[1]+=(st.levF[1]-I.by*1.75)*dt;const m=Math.hypot(st.lev[0],st.lev[1]);
    st.shake=Math.max(st.shake,m*.25);rumT-=dt;if(rumT<=0){rumble(m*.6,m*m,70);rumT=.06;}
    sqG&&(sqG.gain.setTargetAtTime(m*.12,T(),.05),sqO.frequency.setTargetAtTime(260+m*300,T(),.05));
    st.levT+=dt;tell('spak','Spaken sliter åt sitt eget håll. Håll emot åt andra hållet.',4);
    const stage=Math.floor(st.levT/4.4);if(o.near&&stage>=1&&stage<=3&&o.near[stage]&&!st.told['n'+stage]){st.told['n'+stage]=1;say(o.near[stage],4.5);}
    if(m>1.15){finish('tagen');}else if(st.levT>17.5){drop();sqG&&sqG.gain.setTargetAtTime(0,T(),.05);finish('klar');}}

  // ---------- bild ----------
  const mk=(vs,fs)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return {p,u};};
  let PG,PD;try{PG=mk(VS,FS);PD=mk(DVS,DFS);}catch(err){console.error(err);box.remove();try{ac&&ac.close();}catch{}removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);done({result:'ingen3d'});return;}
  const tex=(img,unit,mip)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,4);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t;};
  tex(iA,0,1);tex(iB||iA,1,1);tex(iD,2,0);
  const quad=gl.createVertexArray();gl.bindVertexArray(quad);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(PG.p,'aP');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);}
  const ND=16000,dust=gl.createVertexArray();gl.bindVertexArray(dust);{const a=new Float32Array(ND*3);for(let i=0;i<a.length;i++)a[i]=Math.random();const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);const l=gl.getAttribLocation(PD.p,'aP');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);}
  let RW=1,RH=1,scale=1,slow=0,shOn=1;
  function fit(){W=box.clientWidth||innerWidth;H=box.clientHeight||innerHeight;const dpr=Math.min(devicePixelRatio||1,3);RW=Math.round(Math.min(W*dpr,3840)*scale);RH=Math.round(RW*H/W);cv.width=RW;cv.height=RH;}
  fit();addEventListener('resize',fit);
  keys.textContent=o.touch?'Dra: rikta lampan · Håll Ta tag och dra runt · Lampa: släck och stå still':hasPad()?'Höger spak: lampan · A eller RT: ta tag · Vänster spak: vrid och håll emot'+(LAGA?' · X: gnista':'')+' · Y: släck lampan · B: gå ut':'Musen: lampan · Vänster knapp: ta tag, dra för att vrida · W A S D: håll emot'+(LAGA?' · Q: gnista':'')+' · F: släck lampan · Esc: gå ut';

  const dkPos=s=>{const P=sc.path,x=clamp(s,0,1)*(P.length-1),i=Math.min(P.length-2,Math.floor(x)),k=x-i,a=Wp(...P[i]),b=Wp(...P[i+1]);return [lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];};
  const cage=Wp(...sc.lamp),strobe=Wp(...sc.strobe),fireP=(()=>{const w=world(ELD[0],ELD[1]);return [w[0],w[1],w[2]-.25];})();
  let raf=0,last=performance.now(),view=[.5,.5],vz=1,lampJ=[0,0];
  const intro={ventil:o.known?'Tre ventilhjul på rören till vänster. Loggboken sa '+ord.map(i=>ROM[i]).join(', ')+'.':'Tre ventilhjul på rören till vänster. Du vet inte i vilken ordning.',
    kabel:'Vattnet står över golvet, och det gnistrar i det. Huvudbrytaren sitter i skåpet till höger. Pumpen står längst in.',
    laga:'Det runda fönstret i pannan är svart. Tändlågan har slocknat.',spak:'Regulatorn skakar i sitt fäste. Någon måste hålla spaken.'}[task];
  setTimeout(()=>!st.over&&say(intro,6),900);

  function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;st.t+=dt;
    // håller datorn inte takten sänks först skuggorna, sedan upplösningen
    if(st.t>2){slow=dt>.024?slow+dt:Math.max(0,slow-dt*.5);if(slow>1.5){slow=0;if(shOn)shOn=0;else if(scale>.6){scale=Math.max(.6,scale-.15);fit();}}}
    const I=st.over?{bx:0,by:0,grip:0,turn:0,trig:0,spark:0}:input(dt);
    if(!st.over){
      const u=under();
      if(I.grip&&!st.grip&&u&&!st.gripLock&&st.on){st.grip=u;st.wrong=0;if(u.ty==='hjul')st.wh[u.i].still=0;tone(140,.08,.2,'triangle');}
      if(!I.grip){st.gripLock=0;if(st.grip){st.grip=null;sqG&&sqG.gain.setTargetAtTime(0,T(),.05);}}else if(!st.grip)st.gripLock=1;
      if(st.grip&&!st.on)st.grip=null;
      grips(I,dt);if(LAGA)lagan(I,dt);if(SPAK)spaken(I,dt);
      // hjul som slår tillbaka
      for(const w of st.wh)if(w.back!=null){w.ang=lerp(w.ang,0,1-Math.exp(-dt*5));if(Math.abs(w.ang)<.01){w.ang=0;w.back=null;}}
      // vattnet: det droppar, tills något lyssnar
      if(KAB){st.rip=Math.max(.12,st.rip-dt*.5);if(st.mixTo==null)st.mixTo=0;if(!st.power&&!st.crank.done)st.mixTo=1;
        st.nextListen-=dt;if(st.listen>0){st.listen-=dt;if(st.listen<=0)st.nextListen=7+Math.random()*6;}else if(st.nextListen<=0&&!st.power){st.listen=3.2+Math.random()*1.6;tell('lyss','Det slutar droppa. Något lyssnar. Stå still tills det droppar igen.',5);}
        if(st.listen<=0){st.dripT-=dt;if(st.dripT<=0){drip();st.dripT=.35+Math.random()*.8;}}}
      // trycket och mörket
      st.p+=dt/(VENT?250:KAB?270:330);
      if(st.p>.5)tell('larm','Larmlampan börjar gå. Trycket är över hälften.',4);if(st.p>.85)tell('rott','Nålen står i rött. Luften smakar sött.',4);
      if(st.p>=1){say('Luften blir söt. Som kanel, som något från när du var liten.',4);finish('tryck');}
      const hid=!st.on&&!st.grip;st.noise=Math.max(0,st.noise-dt*(hid?.35:.11));
      st.dk=clamp(st.dk+dt*(hid?-.07:(.012+st.noise*.085)),0,1.02);
      if(st.dk>.45)tell('nara',KAB?'Vattnet rör sig längre in. Det är inte du som rör det.':'Lampan når inte längst in längre. Släck den och stå still, så tappar det bort dig.',5);
      if(st.dk>=1&&!st.over){say(KAB?'Du rör dig. Vattnet slutar röra sig. Sedan är det alldeles bakom dig.':'Lampan når inte längre. Det är här.',4);finish('tagen');}
      beatT-=dt;if(st.dk>.4&&beatT<=0){beat(sstep(.4,1,st.dk)*.8);beatT=lerp(1.05,.42,sstep(.4,1,st.dk));}
      if(dkG){dkG.gain.setTargetAtTime(sstep(.1,1,st.dk)*.9,T(),.2);dkP.pan.setTargetAtTime(clamp(dkPos(st.dk)[0]/4,-1,1),T(),.2);}
    }else{st.endT-=dt;if(st.endT<=0){close();return;}}
    st.fade=st.over?clamp(st.fade+dt/(st.over==='klev'?.7:st.over==='klar'?3.2:1.6)*(st.over==='klar'&&st.endT>2?0:1),0,1):Math.max(0,st.fade-dt*.6);
    st.flash=Math.max(0,st.flash-dt*(st.flash>.2?1.6:.5));st.shake=Math.max(0,st.shake-dt*2.2);
    if(st.mixTo!=null)st.mix=lerp(st.mix,st.mixTo,1-Math.exp(-dt*(LAGA?1.2:4)));
    subT-=dt;if(subT<=0)sub.classList.remove('in');
    const u2=st.over?null:st.grip||under();act.classList.toggle('in',!!u2&&st.on);if(u2)act.textContent=st.grip?VERB[u2.ty]+(u2.ty==='hjul'?' · '+ROM[u2.i]:''):(o.touch?'Ta tag':hasPad()?'A · Ta tag':'Håll musknappen')+' · '+u2.name;
    pEl.textContent='TRYCK '+String(Math.round(st.p*100)).padStart(2,'0')+' %';pEl.classList.toggle('hot',st.p>.85);
    // vyn: du lutar dig dit du lyser, och närmare det du håller i
    const g=st.grip,tz=g?1.14:1,tc=g?[lerp(.5,g.u,.55),lerp(.5,g.v,.55)]:[.5+(st.aim[0]-.5)*.012,.5+(st.aim[1]-.5)*.012];
    vz=lerp(vz,tz,1-Math.exp(-dt*3));view[0]=lerp(view[0],tc[0],1-Math.exp(-dt*3));view[1]=lerp(view[1],tc[1],1-Math.exp(-dt*3));
    const cover=Math.min(1,(RW/RH)/(IW/IH)),coverY=Math.min(1,(IW/IH)/(RW/RH)),sx=cover/vz*.93,sy=coverY/vz*.93;
    const cx=clamp(view[0]-.012,sx/2+.006,1-sx/2-.04),cy=clamp(view[1],sy/2+.006,1-sy/2-.006);
    // lampan hålls i höger hand, lite under blicken. När du håller i något med båda händerna ligger den klämd under armen.
    let au=g?g.u:cx+(st.aim[0]-.5)*sx,av=g?g.v:cy+(st.aim[1]-.5)*sy;
    if(g&&g.ty==='spak'){au+=st.lev[0]*.07;av+=st.lev[1]*.09;}
    lampJ[0]=lerp(lampJ[0],au,1-Math.exp(-dt*(g?5:14)));lampJ[1]=lerp(lampJ[1],av,1-Math.exp(-dt*(g?5:14)));
    const sway=[Math.sin(st.t*.9)*.0025+Math.sin(st.t*2.3)*.001,Math.cos(st.t*.7)*.003];
    const A=world(clamp(lampJ[0]+sway[0],0,1),clamp(lampJ[1]+sway[1],0,1)),Lp=[.32,-.38,.15],ld=[A[0]-Lp[0],A[1]-Lp[1],A[2]-Lp[2]],ll=Math.hypot(...ld);
    const flick=st.on?(st.dk>.7&&Math.sin(st.t*37)>.6?.55:1)*(KAB&&st.power&&Math.sin(st.t*23)>.92?.5:1):0;
    const D=dkPos(st.dk),dr=st.over==='tagen'?6:(.7+st.dk*1.5)*(.35+sstep(.05,.3,st.dk)*.65);
    const cageK=(KAB?(st.power?.0:.0):1)*(.55+.45*Math.sin(st.t*1.7)*Math.sin(st.t*5.3)*sstep(.4,1,st.p))*(Math.sin(st.t*13.7)>.985-st.p*.05?.3:1);
    const amb=sc.amb*(KAB?lerp(1,.42,st.mix):1)*(.82+.18*cageK);
    gl.viewport(0,0,RW,RH);gl.disable(gl.BLEND);gl.useProgram(PG.p);gl.bindVertexArray(quad);
    const U=PG.u;gl.uniform1i(U.uA,0);gl.uniform1i(U.uB,1);gl.uniform1i(U.uD,2);gl.uniform4f(U.uV,cx,cy,sx,sy);
    gl.uniform1f(U.uMix,st.mix);gl.uniform1f(U.uT,st.t%1000);gl.uniform1f(U.uAmb,amb);gl.uniform1f(U.uRip,KAB?st.rip:0);gl.uniform1f(U.uSh,shOn);gl.uniform1f(U.uFade,st.fade);gl.uniform1f(U.uFlash,st.flash);gl.uniform1f(U.uBump,2.4);gl.uniform1f(U.uShake,st.shake);
    gl.uniform2f(U.uPar,(st.aim[0]-.5)*-.012,(st.aim[1]-.5)*-.008);
    const wv=new Float32Array(12),wa=new Float32Array(3);for(let i=0;i<3;i++){const h=VENT||SPAK?HJUL[i]:[2,2,.01,.01];wv.set(h,i*4);wa[i]=st.wh[i].ang;}gl.uniform4fv(U.uWh,wv);gl.uniform1fv(U.uWa,wa);
    gl.uniform4f(U.uCr,2,2,.01,.01);gl.uniform1f(U.uCa,st.crank.ang);
    gl.uniform3f(U.uLp,...Lp);gl.uniform3f(U.uLd,ld[0]/ll,ld[1]/ll,ld[2]/ll);gl.uniform3f(U.uLc,9*flick,8.5*flick,7.4*flick);gl.uniform4f(U.uDk,D[0],D[1],D[2],dr);
    gl.uniform4f(U.uCage,cage[0],cage[1],cage[2],KAB?0:.22*cageK);
    const fl=.75+.25*Math.sin(st.t*11)*Math.sin(st.t*7.3);gl.uniform4f(U.uFire,fireP[0],fireP[1],fireP[2],KAB?0:(LAGA?st.fire*(1-st.mix)*.9+(st.inB?.12:0):.35)*fl);gl.uniform3f(U.uFireC,LAGA&&st.catches<3?.35:.9,LAGA&&st.catches<3?.6:.75,1.3);
    const sa=st.t*3.4;gl.uniform3f(U.uStP,...strobe);gl.uniform3f(U.uStD,Math.cos(sa)*.9,-.35,Math.sin(sa)*.9);gl.uniform1f(U.uStK,sstep(.5,.62,st.p)*(st.over==='klar'?Math.max(0,1-st.fade*3):1));
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    if(st.on){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(PD.p);gl.bindVertexArray(dust);const V=PD.u;gl.uniform1i(V.uD,2);gl.uniform4f(V.uV,cx,cy,sx,sy);gl.uniform1f(V.uT,st.t%1000);gl.uniform1f(V.uPx,RH/190);
      gl.uniform3f(V.uLp,...Lp);gl.uniform3f(V.uLd,ld[0]/ll,ld[1]/ll,ld[2]/ll);const k=(1-st.fade)*flick;gl.uniform3f(V.uLc,.95*k,.9*k,.8*k);gl.uniform4f(V.uDk,D[0],D[1],D[2],dr);gl.drawArrays(gl.POINTS,0,ND);}
  }
  if(o.debug)window.HALL={st,finish,K,SPOTS,ord,res:()=>[RW,RH],q:()=>({scale,shOn})};
  raf=requestAnimationFrame(frame);
  });}
