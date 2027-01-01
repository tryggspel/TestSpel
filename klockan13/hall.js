// Värmeverket, pannhallen. Du går själv genom hallen med en ficklampa, i tre dimensioner.
// Allt du ser är belyst av din egen lampa, av den burade lampan vid pannan, av lågan i eldstaden och av larmlampan som börjar
// snurra när trycket stiger. Ytorna är fotograferade (golv, tegel, nitad plåt, rör) och får djup av ljuset. Dammet syns i ljuskäglan.
// Uppgiften beror på natten (task):
//   ventil   tre ventilhjul, I, II och III, på olika håll i hallen. Du tar tag i hjulet och vrider det för hand, varv efter varv.
//            Ordningen står i loggboken. Fel ordning och alla hjul vrider sig tillbaka.
//   kabel    strömmen är bruten och vattnet stiger. Lampan blinkar. Hitta brytaren på surret, sedan pumpen, och veva igång den.
//   laga     tändlågan har slocknat. Håll lågan stilla i luckan medan rösten i elden talar.
//   spak     regulatorn klarar sig inte själv. Håll spaken nere medan den sliter.
// Du är inte ensam. Mörkret går i hallen. Det syns aldrig, men lampan når inte in i det, och det hör dig: steg, hjul som gnisslar.
// Släck lampan, stå still, eller gå undan. Kommer det intill dig är natten över.
// Styrning   handkontroll: vänster spak går, höger spak ser, A tar tag (håll in och vrid vänster spak runt), Y lampan, klick på vänster spak springer, B går ut.
//            tangentbord och mus: W A S D går, musen ser, E tar tag (håll in, vrid med D eller mushjulet), F lampan, Skift springer, Esc går ut.
//            pekskärm: vänster halva går, höger halva ser, knappen tar tag och du drar runt i cirklar.
// startHall({task,order,known,p0,near,muted,touch,debug}) svarar med ett löfte: {result:'klar'|'tagen'|'tryck'|'klev'|'ingen3d', p}.

const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const ROM=['I','II','III'];

// ---------- hallen ----------
const HX=7,HZ=34,HY=9;
const VALVES=[{p:[-6.42,1.32,8],yaw:Math.PI/2},{p:[6.42,1.32,28.5],yaw:-Math.PI/2},{p:[-2.02,1.32,22],yaw:Math.PI/2}];
const CRANK={p:[0,1.02,30.12],yaw:Math.PI},BREAKER=[6.5,1.5,10.95],FIRE=[2.75,1.15,16.12],LEVER=[.1,1.25,15.15],GAUGE=[1.75,3.05,16.14];
const LAMP=[2.75,5.6,15.1],STROBE=[-6.5,6.4,17],JETS=[[-5.6,5.1,10.5,0,-1,.25],[-2.4,5.7,15.4,.1,-1,0],[5.05,1.1,20,1,.15,0]];
const BOX=[[-2.3,12.1,-.1,14.7],[4.7,6.9,6.5,9.1],[.35,15.6,5.1,24.4],[-.45,15.05,.65,16.0],[-1.05,30.0,1.05,32.0],[-2.5,21.3,-1.9,22.7]],CIRC=[[-3.4,22,1.3]];
const WAY=[[-4.2,6],[-4.6,17],[-4,29],[0,27.5],[5.6,27],[5.7,12],[1,9.5]];

const LIGHT=`
uniform vec3 uCam;uniform vec3 uFp;uniform vec3 uFd;uniform vec3 uFc;uniform vec4 uPL[4];uniform vec3 uPLc[4];uniform vec3 uStP;uniform vec3 uStD;uniform vec3 uStC;uniform vec4 uDark;uniform float uFog;uniform float uPre;
float spotK(vec3 P,out vec3 L,out float d2){L=uFp-P;d2=dot(L,L);L*=inversesqrt(d2);float ca=dot(-L,uFd);return smoothstep(.9,.972,ca)*(.7+.55*smoothstep(.984,.998,ca))+.03*smoothstep(.5,.9,ca);}
float darkK(vec3 P){if(uDark.w<=0.)return 1.;vec3 a=P-uFp;float t=clamp(dot(uDark.xyz-uFp,a)/max(dot(a,a),.01),0.,1.);vec3 v=uFp+a*t-uDark.xyz;v.y*=.5;return smoothstep(.5,1.35,length(v)/uDark.w);}
float darkL(vec3 P){if(uDark.w<=0.)return 1.;vec3 v=P-uDark.xyz;v.y*=.5;return smoothstep(.5,1.5,length(v)/uDark.w);}
`;
const SC_VS=`#version 300 es
in vec3 aP;in vec3 aN;in vec3 aT;in vec2 aUV;uniform mat4 uVP;uniform mat4 uM;out vec3 vP;out vec3 vN;out vec3 vT;out vec2 vUV;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vT=mat3(uM)*aT;vUV=aUV;gl_Position=uVP*w;}`;
const SC_FS=`#version 300 es
precision highp float;in vec3 vP;in vec3 vN;in vec3 vT;in vec2 vUV;out vec4 o;uniform sampler2D uA;uniform sampler2D uNm;uniform vec4 uMat;uniform vec3 uTint;uniform float uWater;
`+LIGHT+`
float ggx(vec3 N,vec3 V,vec3 L,float r){vec3 H=normalize(V+L);float a=r*r,a2=a*a;float nh=max(dot(N,H),0.),nl=max(dot(N,L),0.),nv=max(dot(N,V),.05);float d=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*d*d);float k=(r+1.)*(r+1.)*.125;
  float F=.04+.96*pow(1.-max(dot(H,V),0.),5.);return D*F*.25*(nl/(nl*(1.-k)+k))/(nv*(1.-k)+k);}
void main(){vec4 nm=texture(uNm,vUV);vec3 alb=pow(texture(uA,vUV).rgb,vec3(2.2))*uTint;
  vec3 N0=normalize(vN),T=normalize(vT-N0*dot(vT,N0)),B=cross(N0,T);vec2 t2=(nm.xy*2.-1.)*uMat.x;vec3 N=normalize(T*t2.x+B*t2.y+N0);
  float rough=clamp(nm.b+uMat.w,.07,1.);vec3 V=uCam-vP;float dist=length(V);V/=dist;
  vec3 col=alb*vec3(.008,.01,.014)+alb*uMat.z;
  vec3 L;float d2;float sp=spotK(vP,L,d2)*darkK(vP);vec3 E=uFc*sp/(d2+.8);col+=alb*E*max(dot(N,L),0.)+E*ggx(N,V,L,rough)*uMat.y;
  float dl=darkL(vP);
  for(int i=0;i<4;i++){float w=uPL[i].w;if(w>0.){vec3 v=uPL[i].xyz-vP;float dd=dot(v,v);vec3 l=v*inversesqrt(dd);vec3 Ei=uPLc[i]*w*dl/(dd+.5)*(1.-smoothstep(9.,16.,sqrt(dd)));col+=alb*Ei*max(dot(N,l),0.)+Ei*ggx(N,V,l,rough)*uMat.y;}}
  {vec3 v=vP-uStP;float dd=dot(v,v);vec3 n=v*inversesqrt(dd);float lb=max(dot(n,uStD),0.);lb*=lb;lb*=lb;vec3 Es=uStC*lb*lb*dl/(dd+1.);col+=alb*Es*max(dot(N,-n),0.)+Es*ggx(N,V,-n,rough)*uMat.y;}
  if(uWater>0.&&vP.y<uWater)col*=exp(-(uWater-vP.y)*vec3(6.,4.,3.5));
  col*=exp(-uFog*dist);o=vec4(col*uPre,1.);}`;
const WA_FS=`#version 300 es
precision highp float;in vec3 vP;in vec3 vN;in vec3 vT;in vec2 vUV;out vec4 o;uniform sampler2D uNz;uniform float uT;uniform vec4 uRip[6];
`+LIGHT+`
float sp1(vec3 N,vec3 V,vec3 L,float e){return pow(max(dot(N,normalize(V+L)),0.),e);}
void main(){vec2 q=vP.xz;vec2 g=(texture(uNz,q*.11+uT*.012).rg-.5)*.34+(texture(uNz,q*.37-uT*.02).gb-.5)*.2;
  for(int i=0;i<6;i++){float a=uRip[i].z;if(a<0.)continue;vec2 d=q-uRip[i].xy;float r=length(d)+.001;float ph=r*7.-a*9.;g+=d/r*sin(ph)*1.5*exp(-a*.8)*(1.-smoothstep(a*1.6-.3,a*1.6+.5,r))*uRip[i].w/(1.+r);}
  vec3 N=normalize(vec3(g.x,1.,g.y));vec3 V=uCam-vP;float dist=length(V);V/=dist;float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);
  vec3 L;float d2;float sp=spotK(vP,L,d2)*darkK(vP);vec3 col=uFc*sp/(d2+.8)*(sp1(N,V,L,300.)*4.+sp1(N,V,L,30.)*.09+vec3(.012,.02,.02)*max(L.y,0.));float dl=darkL(vP);
  for(int i=0;i<4;i++){float w=uPL[i].w;if(w>0.){vec3 v=uPL[i].xyz-vP;float dd=dot(v,v);vec3 l=v*inversesqrt(dd);col+=uPLc[i]*w*dl/(dd+.5)*(sp1(N,V,l,260.)*3.+sp1(N,V,l,18.)*.06);}}
  {vec3 v=vP-uStP;float dd=dot(v,v);vec3 n=v*inversesqrt(dd);float lb=max(dot(n,uStD),0.);lb*=lb;lb*=lb;col+=uStC*lb*lb*dl/(dd+1.)*(sp1(N,V,-n,200.)*3.+sp1(N,V,-n,14.)*.08);}
  col*=exp(-uFog*dist);o=vec4(col*uPre,mix(.62,.97,F));}`;
const PT_VS=`#version 300 es
in vec3 aP;in vec2 aO;in vec4 aC;uniform mat4 uVP;uniform vec3 uR;uniform vec3 uU;out vec2 vO;out vec4 vC;out vec3 vP;
void main(){vec3 p=aP+(uR*aO.x+uU*aO.y)*aC.x;vP=p;vO=aO;vC=aC;gl_Position=uVP*vec4(p,1.);}`;
const PT_FS=`#version 300 es
precision highp float;in vec2 vO;in vec4 vC;in vec3 vP;out vec4 o;uniform sampler2D uNz;
`+LIGHT+`
void main(){float r=length(vO);float n=texture(uNz,vO*.23+vC.z).r;float a=(1.-smoothstep(.25,1.,r))*vC.y*(.35+n);if(a<.003)discard;
  vec3 L;float d2;float sp=spotK(vP,L,d2)*darkK(vP);vec3 E=min(uFc*sp/(d2+3.)*.5,vec3(1.1))+vec3(.004,.005,.007);float dl=darkL(vP);
  for(int i=0;i<4;i++){float w=uPL[i].w;if(w>0.){vec3 v=uPL[i].xyz-vP;float dd=dot(v,v);E+=uPLc[i]*w*dl/(dd+.5)*.35*(1.-smoothstep(9.,16.,sqrt(dd)));}}
  {vec3 v=vP-uStP;float dd=dot(v,v);vec3 nn=v*inversesqrt(dd);float lb=max(dot(nn,uStD),0.);lb*=lb;lb*=lb;E+=uStC*lb*lb*dl/(dd+1.)*.5;}
  o=vec4(E*.8*a*exp(-uFog*length(uCam-vP))*uPre,a*.55*vC.w);}`;
const DU_VS=`#version 300 es
in vec4 aS;uniform mat4 uVP;uniform vec3 uBox;uniform float uT;uniform float uH;out float vI;
`+LIGHT+`
void main(){vec3 p=aS.xyz*uBox+vec3(sin(uT*.21+aS.w*31.)*.25,uT*(.02+.03*aS.w)*-1.+sin(uT*.13+aS.w*17.)*.2,cos(uT*.17+aS.w*23.)*.25);p=uCam+mod(p-uCam,uBox)-uBox*.5;
  vec3 L;float d2;float sp=spotK(p,L,d2)*darkK(p);vI=sp/(d2+.25)*length(uFc);vec4 c=uVP*vec4(p,1.);gl_Position=c;gl_PointSize=clamp(uH*.0035/max(c.w,.2)*(.5+aS.w),1.,5.);if(p.y<.05||c.w<.35)gl_Position=vec4(2.,2.,2.,1.);}`;
const DU_FS=`#version 300 es
precision highp float;in float vI;out vec4 o;uniform float uPre;void main(){vec2 d=gl_PointCoord-.5;float a=1.-smoothstep(.1,.5,length(d));o=vec4(vec3(1.,.96,.88)*vI*.09*a*uPre,1.);}`;
const SP_VS=`#version 300 es
in vec3 aP;in vec2 aO;in vec4 aC;uniform mat4 uVP;uniform vec2 uRes;out vec2 vO;out vec3 vC;
void main(){vec4 c=uVP*vec4(aP,1.);float px=max(aC.a*uRes.y*.72/max(c.w,.1),2.);c.xy+=aO*px*2./uRes*c.w;vO=aO;vC=aC.rgb;gl_Position=c;}`;
const SP_FS=`#version 300 es
precision highp float;in vec2 vO;in vec3 vC;out vec4 o;uniform float uPre;void main(){float d=length(vO);float g=exp(-d*d*16.)+.3*exp(-d*4.5)*(1.-smoothstep(.7,1.,d));o=vec4(vC*g*uPre,1.);}`;
const FS_VS=`#version 300 es
in vec2 aP;out vec2 uv;void main(){uv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const VOL_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uD;uniform sampler2D uNz;uniform vec3 uCamF;uniform vec3 uCamR;uniform vec3 uCamU;uniform vec2 uTan;uniform vec2 uNF;uniform float uT;uniform float uHaze;uniform vec4 uJet[3];
`+LIGHT+`
void main(){vec2 n=uv*2.-1.;vec3 d=normalize(uCamF+uCamR*n.x*uTan.x+uCamU*n.y*uTan.y);float z=texture(uD,uv).r*2.-1.;float zl=2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));
  float tm=min(zl/dot(d,uCamF),22.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT*7.)*43758.5453);vec3 acc=vec3(0.);float tp=.4;
  for(int i=0;i<14;i++){float f=(float(i)+j)/14.;float t=.4+(tm-.4)*f*f;if(tm<.4)break;vec3 P=uCam+d*t;float dens=uHaze*(.45+1.1*texture(uNz,P.xz*.07+vec2(uT*.006,P.y*.11)).r);
    for(int k=0;k<3;k++){vec3 v=P-uJet[k].xyz;dens+=uJet[k].w*exp(-dot(v,v)*.45)*(.5+texture(uNz,P.xy*.3+uT*.05).g);}
    vec3 L;float d2;float sp=spotK(P,L,d2)*darkK(P);vec3 e=uFc*sp/(d2+2.5)*.1;float dl=darkL(P);
    for(int k=0;k<4;k++){float w=uPL[k].w;if(w>0.){vec3 v=uPL[k].xyz-P;float dd=dot(v,v);e+=uPLc[k]*w*dl/(dd+1.2)*.12*(1.-smoothstep(9.,16.,sqrt(dd)));}}
    {vec3 v=P-uStP;float dd=dot(v,v);vec3 nn=v*inversesqrt(dd);float lb=max(dot(nn,uStD),0.);lb*=lb;lb*=lb;e+=uStC*lb*lb*dl/(dd+1.)*.9;}
    acc+=e*dens*exp(-uFog*t)*(t-tp);tp=t;}
  o=vec4(acc*uPre,1.);}`;
const DOWN_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;uniform float uThr;
void main(){vec3 c=(texture(uS,uv+uPx*vec2(-1.,-1.)).rgb+texture(uS,uv+uPx*vec2(1.,-1.)).rgb+texture(uS,uv+uPx*vec2(-1.,1.)).rgb+texture(uS,uv+uPx*vec2(1.,1.)).rgb)*.25;
  if(uThr>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-uThr,0.)/max(l,1e-4);}o=vec4(c,1.);}`;
const BLUR_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;
void main(){vec3 c=texture(uS,uv).rgb*.227;c+=(texture(uS,uv+uPx*1.385).rgb+texture(uS,uv-uPx*1.385).rgb)*.316;c+=(texture(uS,uv+uPx*3.231).rgb+texture(uS,uv-uPx*3.231).rgb)*.0703;o=vec4(c,1.);}`;
const COMP_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform sampler2D uV;uniform sampler2D uB2;uniform sampler2D uB3;uniform sampler2D uB4;
uniform float uExp;uniform float uT;uniform float uFlash;uniform float uFade;uniform float uVig;uniform float uPre;uniform float uCold;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=uv-.5;float r2=dot(d,d);vec3 c=vec3(texture(uS,uv+d*r2*.012).r,texture(uS,uv).g,texture(uS,uv-d*r2*.012).b);
  c+=texture(uV,uv).rgb;c+=texture(uB2,uv).rgb*.2+texture(uB3,uv).rgb*.22+texture(uB4,uv).rgb*.28;
  c=c/uPre*uExp;c=aces(c);c=pow(c,vec3(.4545));
  {float l=dot(c,vec3(.3,.59,.11));c=mix(c*vec3(.86,.97,1.14)+vec3(0.,.003,.008),c*vec3(1.06,1.,.9),smoothstep(.03,.7,l));c=mix(vec3(l),c,.86+.1*uCold);}
  c*=1.-uVig*smoothstep(.2,1.05,length(d*vec2(1.3,1.6)));
  float gr=fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453);c+=(gr-.5)*.04*(1.-.5*max(c.r,c.g));
  c=mix(c,vec3(1.,.98,.95),clamp(uFlash,0.,1.));c*=1.-clamp(uFade,0.,1.);o=vec4(c,1.);}`;

export async function startHall(o={}){const task=o.task||'ventil';
  const cv=document.createElement('canvas');const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.debug});
  if(!gl)return {result:'ingen3d'};
  const [iGolv,iVagg,iRost,iRor,iMat]=await Promise.all(['golv','vagg','rost','ror','matare'].map(f=>load('img/verk3d/'+f+'.jpg')));
  if(!iGolv||!iVagg||!iRost||!iRor)return {result:'ingen3d'};
  return new Promise(done=>{
  if(!document.getElementById('hallCss')){const s=document.createElement('style');s.id='hallCss';s.textContent='#hall{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;cursor:none}#hall canvas{position:absolute;inset:0;display:block}'
    +'#hallSub{position:absolute;left:50%;bottom:20vh;transform:translateX(-50%);width:min(860px,86vw);margin:0;text-align:center;font:italic 400 clamp(16px,2.2vw,26px)/1.35 Georgia,serif;color:rgba(240,234,222,.94);text-shadow:0 2px 14px #000,0 0 3px #000;opacity:0;transition:opacity .6s;pointer-events:none}#hallSub.in{opacity:1}'
    +'#hallAct{position:absolute;left:50%;bottom:9vh;transform:translateX(-50%);margin:0;font:600 clamp(11px,1.25vw,15px)/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(240,234,222,.85);text-shadow:0 1px 8px #000;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s}#hallAct.in{opacity:1}'
    +'#hallP{position:absolute;left:max(18px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));margin:0;font:600 clamp(12px,1.3vw,17px)/1 ui-monospace,Consolas,monospace;letter-spacing:.08em;color:rgba(255,170,60,.85);text-shadow:0 0 9px rgba(255,140,30,.6);pointer-events:none}#hallP.hot{color:rgba(255,70,50,.95);text-shadow:0 0 10px rgba(255,60,40,.8)}'
    +'#hallKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.4);white-space:nowrap;pointer-events:none;animation:hallKeys 18s forwards}@keyframes hallKeys{0%,85%{opacity:1}100%{opacity:0}}'
    +'#hallOff,#hallGrip{position:absolute;font:600 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(233,228,216,.75);background:rgba(10,12,14,.6);border:1px solid rgba(233,228,216,.25);border-radius:999px;padding:9px 14px;cursor:pointer}#hallOff{right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top))}#hallGrip{left:max(18px,env(safe-area-inset-left));bottom:22vh;padding:20px 22px;display:none}';document.head.append(s);}
  const box=document.createElement('div');box.id='hall';box.innerHTML='<p id="hallP"></p><p id="hallSub"></p><p id="hallAct"></p><p id="hallKeys"></p><button id="hallGrip" type="button">Ta tag</button><button id="hallOff" type="button">Gå ut</button>';box.prepend(cv);document.body.append(box);
  const Q=s=>box.querySelector(s),sub=Q('#hallSub'),act=Q('#hallAct'),keys=Q('#hallKeys'),pEl=Q('#hallP'),gripB=Q('#hallGrip');
  const hasPad=()=>[...(navigator.getGamepads?.()||[])].some(p=>p&&p.connected);
  const hint=()=>{keys.textContent=hasPad()?'Vänster spak går · höger spak ser · A tar tag · Y lampan · B går ut':o.touch?'Vänster halva går · höger halva ser':'W A S D går · musen eller pilarna ser · E tar tag · F lampan · Esc går ut';};hint();addEventListener('gamepadconnected',hint);
  if(o.touch)gripB.style.display='block';

  // ---------- grafikens grund ----------
  const HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');const ANISO=gl.getExtension('EXT_texture_filter_anisotropic'),PRE=HDR?1:.12;
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('hall: '+gl.getShaderInfoLog(s));return s;};
  const prog=(vs,fs,attrs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('hall: '+gl.getProgramInfoLog(p));const u={};return {p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))};};
  const texP=(t,rep)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep===gl.MIRRORED_REPEAT?gl.CLAMP_TO_EDGE:rep);gl.generateMipmap(gl.TEXTURE_2D);if(ANISO)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,8);};
  // en yta: fotografiet som färg, och ur dess ljushet en relief och en blankhet
  const surf=(img,rep,str,rough)=>{const w=img.width,h=img.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,w,h).data,L=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;const out=new Uint8Array(w*h*4);
    for(let y=0;y<h;y++){const y0=(y+h-1)%h,y1=(y+1)%h;for(let x=0;x<w;x++){const x0=(x+w-1)%w,x1=(x+1)%w,i=y*w+x;out[i*4]=clamp(.5+(L[y*w+x0]-L[y*w+x1])*str,0,1)*255;out[i*4+1]=clamp(.5+(L[y0*w+x]-L[y1*w+x])*str,0,1)*255;out[i*4+2]=clamp(rough(L[i]),0,1)*255;out[i*4+3]=255;}}
    const a=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,a);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);texP(a,rep);
    const n=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,n);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,out);texP(n,rep);return {a,n};};
  const MATS=[surf(iGolv,gl.REPEAT,2.6,l=>.1+l*1.5),surf(iVagg,gl.MIRRORED_REPEAT,2.2,l=>.55+l*.4),surf(iRost,gl.REPEAT,2.4,l=>.5+l*.5),surf(iRor,gl.REPEAT,2.2,l=>.45+l*.5)];
  // manometern och skyltarna vid hjulen (stansade siffror)
  const lab=document.createElement('canvas');lab.width=512;lab.height=256;{const g=lab.getContext('2d');g.fillStyle='#5a4a26';g.fillRect(0,0,512,256);for(let i=0;i<900;i++){g.fillStyle=`rgba(${20+Math.random()*60|0},${15+Math.random()*40|0},10,${Math.random()*.25})`;g.fillRect(Math.random()*512,Math.random()*256,2+Math.random()*5,1+Math.random()*3);}
    g.font='700 150px Georgia,serif';g.textAlign='center';g.textBaseline='middle';ROM.forEach((r,i)=>{const x=85+i*170;g.fillStyle='rgba(0,0,0,.75)';g.fillText(r,x+3,131);g.fillStyle='#1c150a';g.fillText(r,x,128);g.strokeStyle='rgba(230,200,130,.35)';g.lineWidth=1.5;g.strokeText(r,x-1,126);});}
  const MAT_LAB=surf(lab,gl.CLAMP_TO_EDGE,1.5,()=>.4),MAT_GAU=iMat?surf(iMat,gl.CLAMP_TO_EDGE,.6,()=>.35):MATS[2];
  const tNz=(()=>{const N=256,d=new Uint8Array(N*N*4);const fb=sd=>{const a=new Float32Array(N*N);let amp=1,tot=0;for(let oc=0,P=4;oc<5;oc++,P*=2,amp*=.55){tot+=amp;const c=N/P,h=(x,y)=>rnd(((x%P)+P)%P+(((y%P)+P)%P)*131.7,sd+oc*7);
      for(let y=0;y<N;y++){const fy=y/c,iy=Math.floor(fy),ty=fy-iy,sy=ty*ty*(3-2*ty);for(let x=0;x<N;x++){const fx=x/c,ix=Math.floor(fx),tx=fx-ix,sx=tx*tx*(3-2*tx);a[y*N+x]+=amp*lerp(lerp(h(ix,iy),h(ix+1,iy),sx),lerp(h(ix,iy+1),h(ix+1,iy+1),sx),sy);}}}for(let i=0;i<a.length;i++)a[i]/=tot;return a;};
    const r=fb(1),g=fb(2),b=fb(3);for(let i=0;i<N*N;i++){d[i*4]=clamp((r[i]-.5)*2+.5,0,1)*255;d[i*4+1]=clamp((g[i]-.5)*2+.5,0,1)*255;d[i*4+2]=clamp((b[i]-.5)*2+.5,0,1)*255;d[i*4+3]=255;}
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);texP(t,gl.REPEAT);return t;})();

  const P_S=prog(SC_VS,SC_FS,['aP','aN','aT','aUV']),P_W=prog(SC_VS,WA_FS,['aP','aN','aT','aUV']),P_P=prog(PT_VS,PT_FS,['aP','aO','aC']),P_U=prog(DU_VS,DU_FS,['aS']),P_L=prog(SP_VS,SP_FS,['aP','aO','aC']),
    P_V=prog(FS_VS,VOL_FS,['aP']),P_D=prog(FS_VS,DOWN_FS,['aP']),P_B=prog(FS_VS,BLUR_FS,['aP']),P_C=prog(FS_VS,COMP_FS,['aP']);
  // ---------- byggstenar: lådor, rör, skivor, hjul ----------
  const mk=()=>[];
  const vtx=(M,p,n,t,u,v)=>M.push(p[0],p[1],p[2],n[0],n[1],n[2],t[0],t[1],t[2],u,v);
  const quad=(M,a,b,c,d,n,t,ua,ub,uc,ud)=>{vtx(M,a,n,t,...ua);vtx(M,b,n,t,...ub);vtx(M,c,n,t,...uc);vtx(M,a,n,t,...ua);vtx(M,c,n,t,...uc);vtx(M,d,n,t,...ud);};
  const boxM=(M,x0,y0,z0,x1,y1,z1,s=.5,inv=0)=>{const k=inv?-1:1;
    quad(M,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-k,0,0],[0,0,1],[z0*s,-y0*s],[z1*s,-y0*s],[z1*s,-y1*s],[z0*s,-y1*s]);quad(M,[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[k,0,0],[0,0,1],[z0*s,-y0*s],[z1*s,-y0*s],[z1*s,-y1*s],[z0*s,-y1*s]);
    quad(M,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-k],[1,0,0],[x0*s,-y0*s],[x1*s,-y0*s],[x1*s,-y1*s],[x0*s,-y1*s]);quad(M,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,k],[1,0,0],[x0*s,-y0*s],[x1*s,-y0*s],[x1*s,-y1*s],[x0*s,-y1*s]);
    quad(M,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,k,0],[1,0,0],[x0*s,z0*s],[x1*s,z0*s],[x1*s,z1*s],[x0*s,z1*s]);quad(M,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-k,0],[1,0,0],[x0*s,z0*s],[x1*s,z0*s],[x1*s,z1*s],[x0*s,z1*s]);};
  // rör längs en axel (0=x,1=y,2=z) från a till b
  const cylM=(M,ax,c0,c1,a,b,r,s=.5,seg=18,caps=1)=>{const P=(ph,t,rr)=>{const co=Math.cos(ph)*rr,si=Math.sin(ph)*rr;return ax===0?[t,c0+co,c1+si]:ax===1?[c0+co,t,c1+si]:[c0+co,c1+si,t];},Nn=ph=>{const co=Math.cos(ph),si=Math.sin(ph);return ax===0?[0,co,si]:ax===1?[co,0,si]:[co,si,0];},Tt=ph=>{const co=-Math.sin(ph),si=Math.cos(ph);return ax===0?[0,co,si]:ax===1?[co,0,si]:[co,si,0];};
    for(let i=0;i<seg;i++){const p0=i/seg*6.2832,p1=(i+1)/seg*6.2832,u0=p0*r*s,u1=p1*r*s;const A=P(p0,a,r),B=P(p1,a,r),C=P(p1,b,r),D=P(p0,b,r);
      vtx(M,A,Nn(p0),Tt(p0),u0,a*s);vtx(M,B,Nn(p1),Tt(p1),u1,a*s);vtx(M,C,Nn(p1),Tt(p1),u1,b*s);vtx(M,A,Nn(p0),Tt(p0),u0,a*s);vtx(M,C,Nn(p1),Tt(p1),u1,b*s);vtx(M,D,Nn(p0),Tt(p0),u0,b*s);
      if(caps)for(const [t,k] of [[a,-1],[b,1]]){const n=ax===0?[k,0,0]:ax===1?[0,k,0]:[0,0,k],tg=ax===0?[0,1,0]:[1,0,0],C0=P(0,t,0),E=P(p0,t,r),F=P(p1,t,r);const cs=Math.max(s,.5);vtx(M,C0,n,tg,0,0);vtx(M,E,n,tg,Math.cos(p0)*r*cs,Math.sin(p0)*r*cs);vtx(M,F,n,tg,Math.cos(p1)*r*cs,Math.sin(p1)*r*cs);}}};
  // skiva i xy-planet (vänd mot -z) med bilden upprätt
  const discM=(M,cx,cy,z,r,seg=28)=>{for(let i=0;i<seg;i++){const p0=i/seg*6.2832,p1=(i+1)/seg*6.2832;vtx(M,[cx,cy,z],[0,0,-1],[1,0,0],.5,.5);vtx(M,[cx+Math.cos(p0)*r,cy+Math.sin(p0)*r,z],[0,0,-1],[1,0,0],.5-Math.cos(p0)*.5,.5-Math.sin(p0)*.5);vtx(M,[cx+Math.cos(p1)*r,cy+Math.sin(p1)*r,z],[0,0,-1],[1,0,0],.5-Math.cos(p1)*.5,.5-Math.sin(p1)*.5);}};
  // ventilhjul kring z-axeln: krans, fem ekrar, nav
  const wheelM=(M,R,r,spokes=5)=>{const S1=28,S2=8;for(let i=0;i<S1;i++)for(let j=0;j<S2;j++){const q=(a,b)=>{const u=a/S1*6.2832,v=b/S2*6.2832,cu=Math.cos(u),su=Math.sin(u),cvv=Math.cos(v),sv=Math.sin(v);return [[(R+r*cvv)*cu,(R+r*cvv)*su,r*sv],[cvv*cu,cvv*su,sv],[-su,cu,0],u*R*2.2,v*r*2.2];};
      const A=q(i,j),B=q(i+1,j),C=q(i+1,j+1),D=q(i,j+1);for(const X of [A,B,C,A,C,D])vtx(M,X[0],X[1],X[2],X[3],X[4]);}
    for(let k=0;k<spokes;k++){const a=k/spokes*6.2832,c=Math.cos(a),s=Math.sin(a),w=r*.75;const m=mk();boxM(m,.03,-w,-w,R,w,w,2.2);for(let i=0;i<m.length;i+=11){const x=m[i],y=m[i+1],nx=m[i+3],ny=m[i+4],tx=m[i+6],ty=m[i+7];M.push(x*c-y*s,x*s+y*c,m[i+2],nx*c-ny*s,nx*s+ny*c,m[i+5],tx*c-ty*s,tx*s+ty*c,m[i+8],m[i+9],m[i+10]);}}
    cylM(M,2,0,0,-.05,.06,.06,2.2,12);};
  const vao=arr=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);let off=0;[3,3,3,2].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,off*4);off+=n;});return {v,n:arr.length/11};};
  // hallen
  const G=[mk(),mk(),mk(),mk()],[gF,gW,gR,gP]=G;
  boxM(gF,-HX,-.3,0,HX,0,HZ,.3);
  {const W=19,H=8,wl=(a,b,c,d,n,t,u0,u1)=>quad(gW,a,b,c,d,n,t,[u0,1],[u1,1],[u1,0],[u0,0]);
    wl([-HX,0,0],[-HX,0,HZ],[-HX,H,HZ],[-HX,H,0],[1,0,0],[0,0,1],0,HZ/W);wl([HX,0,HZ],[HX,0,0],[HX,H,0],[HX,H,HZ],[-1,0,0],[0,0,-1],.3,.3+HZ/W);
    wl([-HX,0,HZ],[HX,0,HZ],[HX,H,HZ],[-HX,H,HZ],[0,0,-1],[1,0,0],.6,.6+2*HX/W);wl([HX,0,0],[-HX,0,0],[-HX,H,0],[HX,H,0],[0,0,1],[-1,0,0],1.1,1.1+2*HX/W);}
  boxM(gR,-HX,8,0,HX,HY+.3,HZ,.25,1);
  for(const z of [4,10,16,22,28]){boxM(gR,-HX,7.7,z-.13,HX,8.02,z+.13,.5);boxM(gR,-HX,6.9,z-.05,HX,7.0,z+.05,.5);}
  for(const z of [1,7,13,19,25,31])for(const x of [-6.78,6.78])boxM(gR,x-.16,0,z-.16,x+.16,8,z+.16,.5);
  // pannan: liggande cylinder med gavel, dom, skorsten och stålram
  cylM(gR,2,2.75,2.5,16.2,24.1,2.1,.5,36);cylM(gR,1,2.75,19,4.45,5.4,.55,.5,18);cylM(gP,1,2.75,19,5.4,8,.3,.6,14,0);
  for(const z of [17.2,20,22.9]){boxM(gR,1.15,0,z-.25,4.35,.75,z+.25,.5);}
  for(const x of [.72,4.78]){boxM(gR,x-.13,0,15.28,x+.13,6.45,15.54,.5);}boxM(gR,.59,6.2,15.25,4.91,6.5,15.57,.5);
  cylM(gR,2,FIRE[0],FIRE[1],16.08,16.2,.46,.8,24);cylM(gR,2,GAUGE[0],GAUGE[1],16.1,16.2,.42,.8,24);cylM(gR,2,3.55,3.25,16.12,16.2,.24,.8,18);
  // rör: i taket, längs väggarna, tvärs över till pannan, ner till golvet
  cylM(gP,2,-5.6,5.5,0,HZ,.3,.5,16,0);cylM(gP,2,-4.85,6.3,0,HZ,.17,.5,12,0);cylM(gP,2,-6.3,.28,0,HZ,.22,.5,12,0);cylM(gP,2,6.35,3.3,0,HZ,.2,.5,12,0);cylM(gP,2,6.45,5.2,0,HZ,.13,.5,10,0);
  cylM(gP,0,5.9,15.4,-5.6,.72,.22,.5,14);cylM(gP,1,-5.6,15.4,5.5,5.9,.2,.5,12);
  for(const z of [5.2,11.5,18.4,24.6,30.2]){cylM(gP,1,-6.55,z,0,5.5,.11,.6,10,0);cylM(gP,0,5.5,z,-6.55,-5.6,.09,.6,8,0);}
  for(const z of [3,9.5,16.5,23.5,31])cylM(gP,1,6.6,z,0,5.2,.09,.6,8,0);
  // tanken, maskinblocket, lådorna, regulatorn, brytarskåpet, pumpen
  cylM(gR,1,-3.4,22,0,5,1.25,.5,28);cylM(gP,1,-3.4,22,5,6.3,.15,.6,10,0);cylM(gP,0,6.3,22,-4.85,-3.4,.15,.6,10,0);
  boxM(gR,-2.2,0,12.2,-.2,1.5,14.6,.45);cylM(gP,0,1.05,13.4,-2.5,-2.2,.3,.6,14);boxM(gR,4.8,0,6.6,6.4,1.3,9,.4);boxM(gR,5.2,1.3,7,6.3,2.1,8.4,.4);
  boxM(gR,-.35,0,15.15,.55,1.6,15.9,.6);boxM(gR,6.55,1.05,10.6,6.98,2.0,11.3,.8);boxM(gR,-.9,0,30.15,.9,1.1,31.8,.5);cylM(gR,0,1.1+.35,31,-.6,.6,.42,.6,18);
  // ventilernas fästen
  cylM(gP,0,1.32,8,-6.9,-6.48,.07,1,10);cylM(gP,0,1.32,28.5,6.48,6.9,.07,1,10);cylM(gP,0,1.32,22,-2.18,-2.08,.07,1,10);cylM(gP,2,0,1.02,30.15,30.3,.06,1,10);
  const ST=G.map(vao);
  const gL=mk();VALVES.forEach((v,i)=>{const [x,y,z]=v.p,s=v.yaw>0?1:-1,xw=x-s*.42,u0=i/3+.02,u1=(i+1)/3-.02;quad(gL,[xw,y+.55,z-.16*s],[xw,y+.55,z+.16*s],[xw,y+.87,z+.16*s],[xw,y+.87,z-.16*s],[s,0,0],[0,0,s],[u0,1],[u1,1],[u1,0],[u0,0]);});const vLab=vao(gL);
  const gG=mk();discM(gG,GAUGE[0],GAUGE[1],16.09,.37);discM(gG,3.55,3.25,16.11,.2);const vGau=vao(gG);
  const gWh=mk();wheelM(gWh,.3,.03);const vWheel=vao(gWh);const gCr=mk();wheelM(gCr,.22,.025,3);cylM(gCr,2,.22,0,-.16,0,.028,2,8);const vCrank=vao(gCr);
  const gNe=mk();boxM(gNe,-.012,-.05,-.006,.012,.3,.006,2);const vNeedle=vao(gNe);
  const gLe=mk();boxM(gLe,-.03,0,-.03,.03,.95,.03,2);cylM(gLe,0,.95,0,-.13,.13,.045,2,10);const vLever=vao(gLe);
  const gWa=mk();quad(gWa,[-HX,0,0],[HX,0,0],[HX,0,HZ],[-HX,0,HZ],[0,1,0],[1,0,0],[0,0],[1,0],[1,1],[0,1]);const vWater=vao(gWa);
  // dammet i luften, ånga, ljuspunkter
  const NDUST=o.touch?900:2200;const duVao=gl.createVertexArray();gl.bindVertexArray(duVao);{const a=new Float32Array(NDUST*4);for(let i=0;i<a.length;i++)a[i]=Math.random();const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);}
  const dyn=(n,sizes,stride)=>{const a=new Float32Array(n),b=gl.createBuffer(),v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);let off=0;sizes.forEach((k,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,stride*4,off*4);off+=k;});return {a,b,v,n:0};};
  const PT=dyn(420*6*9,[3,2,4],9),SP=dyn(24*6*9,[3,2,4],9);
  const fVao=gl.createVertexArray();gl.bindVertexArray(fVao);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);}gl.bindVertexArray(null);
  // ritytor
  let W=0,H=0,RW=0,RH=0,scale=1,T_S=null,T_V=null,T_B=[];
  const target=(w,h,depth)=>{const t={w,h,fb:gl.createFramebuffer(),tx:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,t.tx);if(HDR)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tx,0);
    if(depth){t.dp=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t.dp);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t.dp,0);}return t;};
  const kill=t=>{if(!t)return;gl.deleteFramebuffer(t.fb);gl.deleteTexture(t.tx);if(t.dp)gl.deleteTexture(t.dp);};
  const fit=()=>{W=innerWidth;H=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.5);let w=Math.round(W*dpr*scale),h=Math.round(H*dpr*scale);if(w>2560){h=Math.round(h*2560/w);w=2560;}w=Math.max(320,w&~1);h=Math.max(180,h&~1);if(w===RW&&h===RH)return;RW=w;RH=h;cv.width=w;cv.height=h;cv.style.width=W+'px';cv.style.height=H+'px';
    kill(T_S);kill(T_V);T_B.forEach(kill);T_S=target(w,h,true);T_V=target(w>>1,h>>1);T_B=[];for(let i=1;i<=4;i++)T_B.push(target(Math.max(8,w>>i),Math.max(8,h>>i)),target(Math.max(8,w>>i),Math.max(8,h>>i)));};
  fit();addEventListener('resize',fit);

  // ---------- läget ----------
  const KAB=task==='kabel';
  const st={x:0,z:1.6,yaw:0,pitch:-.04,vx:0,vz:0,bob:0,step:0,t:0,p:clamp(o.p0??.2,0,.9),on:1,flick:0,out:0,run:0,noise:0,fade:1,fadeT:0,flash:0,over:null,endT:0,grip:null,gripK:0,
    w:VALVES.map(()=>({a:0,v:0,try:0,done:0,back:0})),seq:[],crank:{a:0,v:0,try:0,done:0},hittat:0,fire:task!=='laga',fireT:0,fireOut:0,lev:.2,levV:0,levT:0,levK:0,
    dk:{x:KAB?-4.6:5.4,z:KAB?12.5:27.5,wp:KAB?1:4,tx:0,tz:0,alert:0,on:task==='ventil'||KAB?1:0,r:1.5,near:0},jet:[0,0,0],jetT:[2,5,1],lamp:KAB?0:1,water:KAB?.34:0,rip:[],ripT:0,said:{},heat:0,parts:[],breath:0,aimX:0,aimY:0,shake:0,strobe:0};
  const K={};let raf=0,last=performance.now(),subT=0,padPrev={},mdx=0,mdy=0,wheelD=0,rumT=0,tMove=null,tLook=null,tAng=null,gripTouch=0;

  // ---------- ljudet: allt har en plats i rummet ----------
  let ac=null,mast=null,rev=null,nbuf=null,dkG=null,dkP=null,sqG=null,sqO=null,sqP=null,jetG=[],boilG=null,lampG=null,humG=null,alarmT=0,beatT=0;
  const pan=(x,y,z)=>{const p=ac.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=1.6;p.rolloffFactor=1.3;p.maxDistance=60;if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=-z;}else p.setPosition(x,y,-z);p.connect(mast);p.connect(rev);return p;};
  const mvPan=(p,x,y,z)=>{const t=ac.currentTime;if(p.positionX){p.positionX.setTargetAtTime(x,t,.05);p.positionY.setTargetAtTime(y,t,.05);p.positionZ.setTargetAtTime(-z,t,.05);}else p.setPosition(x,y,-z);};
  try{ac=new (window.AudioContext||window.webkitAudioContext)();const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.2;lim.connect(ac.destination);
    mast=ac.createGain();mast.gain.value=o.muted?0:1;mast.connect(lim);
    {const cvn=ac.createConvolver(),n=Math.floor(ac.sampleRate*2.6),ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.4)*(i<400?i/400:1);}cvn.buffer=ir;rev=ac.createGain();rev.gain.value=.3;rev.connect(cvn);const rg=ac.createGain();rg.gain.value=o.muted?0:.55;cvn.connect(rg);rg.connect(lim);}
    const len=ac.sampleRate*2;nbuf=ac.createBuffer(1,len,ac.sampleRate);{const a=nbuf.getChannelData(0);for(let i=0;i<len;i++)a[i]=Math.random()*2-1;}
    const noise=()=>{const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;n.start(0,Math.random());return n;};
    // maskinen andas: långsamt in, långsamt ut
    {const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=95;boilG=ac.createGain();boilG.gain.value=.9;const lf=ac.createOscillator();lf.frequency.value=.17;const lg=ac.createGain();lg.gain.value=.45;lf.connect(lg);lg.connect(boilG.gain);lf.start();noise().connect(f);f.connect(boilG);boilG.connect(pan(2.75,2.4,19));
      const os=ac.createOscillator();os.type='sawtooth';os.frequency.value=41;const of=ac.createBiquadFilter();of.type='lowpass';of.frequency.value=120;const og=ac.createGain();og.gain.value=.12;os.connect(of);of.connect(og);og.connect(boilG);os.start();}
    JETS.forEach((j,i)=>{const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=2600+i*700;const g=ac.createGain();g.gain.value=0;noise().connect(f);f.connect(g);g.connect(pan(j[0],j[1],j[2]));jetG.push(g);});
    {lampG=ac.createGain();lampG.gain.value=0;const os=ac.createOscillator();os.type='sawtooth';os.frequency.value=100;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1900;f.Q.value=3;os.connect(f);f.connect(lampG);lampG.connect(pan(...LAMP));os.start();}
    {humG=ac.createGain();humG.gain.value=KAB?.5:.08;const os=ac.createOscillator();os.type='sawtooth';os.frequency.value=50;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;os.connect(f);f.connect(humG);humG.connect(pan(...BREAKER));os.start();}
    // mörkret: något som andas, och ett lågt muller
    {dkG=ac.createGain();dkG.gain.value=0;dkP=pan(st.dk.x,1.3,st.dk.z);dkP.refDistance=2.2;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=1.1;const eg=ac.createGain();eg.gain.value=.5;const lf=ac.createOscillator();lf.frequency.value=.36;const lg=ac.createGain();lg.gain.value=.5;lf.connect(lg);lg.connect(eg.gain);lf.start();
      const ff=ac.createOscillator();ff.frequency.value=.36;const fg=ac.createGain();fg.gain.value=260;ff.connect(fg);fg.connect(f.frequency);ff.start();noise().connect(f);f.connect(eg);eg.connect(dkG);for(const q of [43,46.5]){const os=ac.createOscillator();os.frequency.value=q;const g=ac.createGain();g.gain.value=.55;os.connect(g);g.connect(dkG);os.start();}dkG.connect(dkP);}
    // hjulet som gnisslar
    {sqG=ac.createGain();sqG.gain.value=0;sqP=pan(0,1.3,0);sqO=ac.createOscillator();sqO.type='sawtooth';sqO.frequency.value=420;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=7;sqO.connect(f);f.connect(sqG);const nf=ac.createBiquadFilter();nf.type='bandpass';nf.frequency.value=2300;nf.Q.value=2;const ng=ac.createGain();ng.gain.value=.5;noise().connect(nf);nf.connect(ng);ng.connect(sqG);sqG.connect(sqP);sqO.start();}
  }catch{}
  const T=()=>ac.currentTime;
  const tone=(f,d,v=.2,type='sine',f2,dst)=>{if(!ac)return;const t=T(),os=ac.createOscillator(),q=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.linearRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(dst||mast);if(!dst)q.connect(rev);os.start(t);os.stop(t+d+.05);};
  const hiss=(d,v=.2,f=1200,Q=1,dst,ty='bandpass')=>{if(!ac)return;const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;const bp=ac.createBiquadFilter();bp.type=ty;bp.frequency.value=f;bp.Q.value=Q;const q=ac.createGain(),t=T();q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(bp);bp.connect(q);q.connect(dst||mast);if(!dst)q.connect(rev);n.start(t,Math.random());n.stop(t+d+.05);};
  const stepSnd=()=>{if(st.water>0){hiss(.32,.3+.25*st.run,900,.8);hiss(.2,.22,2600,1.5);}else{tone(72,.09,.16+.1*st.run,'sine',44);hiss(.05,.1+.08*st.run,2100,1.2);}};
  const clank=(pos,v=.5)=>{if(!ac)return;const p=pan(...pos);tone(180,.5,v,'triangle',120,p);tone(437,.35,v*.4,'sine',0,p);hiss(.08,v*.6,1400,1,p);};
  const skri=(pos,vol=.5,dur=2.8)=>{if(!ac)return;const t=T(),q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vol,t+.1);q.gain.setValueAtTime(vol,t+dur*.5);q.gain.exponentialRampToValueAtTime(.001,t+dur);q.connect(pan(...pos));
    for(const [mul,fq,Qq] of [[1,1250,8],[1.006,2800,10],[.5,860,5],[2.02,3500,12]]){const os=ac.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(640*mul,t);os.frequency.linearRampToValueAtTime(1150*mul,t+dur*.18);os.frequency.exponentialRampToValueAtTime(380*mul,t+dur);const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=fq;bf.Q.value=Qq;os.connect(bf);bf.connect(q);os.start(t);os.stop(t+dur);}};
  const beat=k=>{if(!ac)return;for(const [dt,v] of [[0,.5],[.16,.3]]){const t=T()+dt,os=ac.createOscillator(),q=ac.createGain();os.frequency.setValueAtTime(60,t);os.frequency.exponentialRampToValueAtTime(34,t+.16);q.gain.setValueAtTime(v*k,t);q.gain.exponentialRampToValueAtTime(.001,t+.22);os.connect(q);q.connect(mast);os.start(t);os.stop(t+.25);}};
  const say=(txt,sec=5)=>{sub.innerHTML=txt;sub.classList.add('in');subT=sec;};
  const rumble=(weak,strong,ms=90)=>{const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected),va=gp&&gp.vibrationActuator;if(!va||!va.playEffect)return;try{va.playEffect('dual-rumble',{duration:ms,weakMagnitude:clamp(weak,0,1),strongMagnitude:clamp(strong,0,1)});}catch{}};

  // ---------- styrning ----------
  const kd=e=>{const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();finish('klev');return;}if(!K[k]&&k==='f')st.on=st.on?0:1,tone(1900,.03,.12,'square');K[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();e.stopPropagation();};
  const ku=e=>{K[e.key.toLowerCase()]=false;e.stopPropagation();};addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const mm=e=>{if(document.pointerLockElement===cv){mdx+=e.movementX;mdy+=e.movementY;}};addEventListener('mousemove',mm);
  const md=e=>{if(e.pointerType==='mouse'&&e.target===cv&&document.pointerLockElement!==cv)cv.requestPointerLock?.();};cv.addEventListener('pointerdown',md);
  const wh=e=>{wheelD+=Math.sign(e.deltaY);e.preventDefault();};box.addEventListener('wheel',wh,{passive:false});
  const pd=e=>{if(e.pointerType==='mouse'||e.target.tagName==='BUTTON')return;e.preventDefault();const L=e.clientX<W/2;const tt={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};if(L&&!tMove)tMove=tt;else if(!L&&!tLook){tLook=tt;tAng=null;}};
  const pm=e=>{for(const tt of [tMove,tLook])if(tt&&tt.id===e.pointerId){if(tt===tLook){mdx+=(e.clientX-tt.x)*2.2;mdy+=(e.clientY-tt.y)*2.2;if(st.grip){const a=Math.atan2(e.clientY-tt.y0,e.clientX-tt.x0);if(Math.hypot(e.clientX-tt.x0,e.clientY-tt.y0)>24){if(tAng!=null)gripTouch+=wrapA(a-tAng);tAng=a;}}}tt.x=e.clientX;tt.y=e.clientY;}};
  const pu=e=>{if(tMove&&tMove.id===e.pointerId)tMove=null;if(tLook&&tLook.id===e.pointerId){tLook=null;tAng=null;}};
  box.addEventListener('pointerdown',pd);box.addEventListener('pointermove',pm);box.addEventListener('pointerup',pu);box.addEventListener('pointercancel',pu);box.addEventListener('contextmenu',e=>e.preventDefault());
  let gripHeld=0;gripB.addEventListener('pointerdown',e=>{e.preventDefault();gripHeld=1;});gripB.addEventListener('pointerup',()=>gripHeld=0);gripB.addEventListener('pointercancel',()=>gripHeld=0);
  Q('#hallOff').addEventListener('click',()=>finish('klev'));
  const dz=(v,d=.16)=>Math.abs(v)<d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);let padAng=null;
  function input(dt){let mx=(K.d?1:0)-(K.a?1:0),mz=(K.w?1:0)-(K.s?1:0),lx=(K.arrowright?1:0)-(K.arrowleft?1:0),ly=(K.arrowdown?1:0)-(K.arrowup?1:0),grip=K.e||K[' ']||gripHeld?1:0,run=K.shift?1:0,turn=0,pull=K.s?1:0;
    const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);
    if(gp){const ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(Math.hypot(ax,ay)>.16){mx=dz(ax);mz=-dz(ay);}lx+=dz(gp.axes[2]||0);ly+=dz(gp.axes[3]||0);const b=i=>gp.buttons[i]?.pressed,edge=i=>{const v=b(i),e=v&&!padPrev[i];padPrev[i]=v;return e;};
      if(b(0)||(gp.buttons[7]?.value||0)>.5)grip=1;if(b(10))run=1;if(edge(3)){st.on=st.on?0:1;tone(1900,.03,.12,'square');}if(b(1)&&st.t>1.5)finish('klev');
      if(Math.hypot(ax,ay)>.55){const a=Math.atan2(ay,ax);if(padAng!=null)turn+=wrapA(a-padAng);padAng=a;}else padAng=null;pull=Math.max(pull,clamp(ay,0,1),gp.buttons[6]?.value||0);}
    if(tMove){mx=clamp((tMove.x-tMove.x0)/60,-1,1);mz=clamp(-(tMove.y-tMove.y0)/60,-1,1);if(tMove.y-tMove.y0>30)pull=1;}
    turn+=gripTouch;gripTouch=0;if(K.d)turn+=dt*3.4;if(K.a)turn-=dt*3.4;turn-=Math.abs(wheelD)*.5;wheelD=0;
    const look=[lx*2.6*dt+mdx*.0022,ly*1.9*dt+mdy*.0022];mdx=0;mdy=0;
    return {mx,mz,look,grip,run,turn,pull};}

  function finish(r){if(st.over)return;st.over=r;st.endT=r==='klev'?.8:r==='klar'?3.6:4.4;st.fadeT=1;st.grip=null;
    if(r==='tagen'){st.flash=0;st.on=0;st.shake=1;rumble(1,1,900);tone(58,1.6,.9,'sine',30);hiss(.9,.6,400);if(dkG)dkG.gain.setTargetAtTime(1.6,T(),.05);st.endT=3.2;}
    if(r==='tryck'){skri([2.75,3,18],.6,3.6);st.flash=.7;rumble(1,.6,1200);}
    if(r==='klar'&&boilG){tone(52,3,.5,'sine',38);hiss(2.6,.35,700,.6);}}
  function close(){cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('mousemove',mm);removeEventListener('resize',fit);removeEventListener('gamepadconnected',hint);document.exitPointerLock?.();
    try{mast.gain.setTargetAtTime(0,T(),.15);setTimeout(()=>ac&&ac.close(),700);}catch{}try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}box.remove();done({result:st.over,p:st.p,task});}

  // ---------- det du kan ta tag i ----------
  const targets=()=>{const a=[];if(task==='ventil')VALVES.forEach((v,i)=>{if(!st.w[i].done)a.push({ty:'valve',i,p:v.p,yaw:v.yaw,txt:'Ventil '+ROM[i]});});
    if(KAB){if(!st.hittat)a.push({ty:'breaker',p:BREAKER,yaw:-Math.PI/2,txt:'Brytaren'});a.push({ty:'crank',p:CRANK.p,yaw:CRANK.yaw,txt:'Pumpens vev'});}
    if(task==='laga'&&!st.fire)a.push({ty:'fire',p:FIRE,yaw:Math.PI,txt:'Tändlågan'});if(task==='spak'&&!st.levDone)a.push({ty:'lever',p:LEVER,yaw:Math.PI,txt:'Spaken'});return a;};
  const noise=(lvl)=>{st.noise=Math.max(st.noise,lvl);};
  const turnWheel=(w,d,need,pos)=>{ // d: vinkel från handen den här bilden. Moturs öppnar.
    const want=-d;w.try+=Math.max(0,want);const free=w.try>2.2?1:.12;let mv=want>0?want*free:want*.05;if(w.a+mv<0)mv=-w.a;w.a+=mv;w.v=lerp(w.v,mv,.5);
    if(Math.abs(mv)>.002){noise(.75);if(sqG){sqG.gain.setTargetAtTime(clamp(Math.abs(mv)*26,0,.5)*(free<1?1.3:.6),T(),.03);sqO.frequency.setTargetAtTime((free<1?300:520)+Math.abs(mv)*5200+Math.sin(st.t*37)*50,T(),.04);mvPan(sqP,...pos);}rumble(free<1?.5:.2,free<1?.7:clamp(Math.abs(mv)*6,0,.5),70);}
    if(w.try>2.2&&!w.freed){w.freed=1;clank(pos,.6);rumble(1,1,160);}
    return w.a>=need;};
  function interact(I,dt){const ts=targets();let best=null,bd=1.75;const fx=Math.sin(st.yaw),fz=Math.cos(st.yaw);
    for(const t of ts){const dx=t.p[0]-st.x,dzz=t.p[2]-st.z,d=Math.hypot(dx,dzz);if(d<bd&&(dx*fx+dzz*fz)/(d||1)>.3){bd=d;best=t;}}
    if(st.grip&&(!I.grip||!best||best.ty!==st.grip.ty||best.i!==st.grip.i)){if(st.grip.ty==='fire'&&!st.fire&&st.fireT>.5){st.fireOut+=1;}st.grip=null;if(sqG)sqG.gain.setTargetAtTime(0,T(),.05);}
    if(best&&I.grip&&!st.grip){st.grip=best;st.gripK=0;if(best.ty==='breaker'){st.grip=null;if(!st.hittat){st.hittat=1;clank(BREAKER,.4);say('Surret är huvudbrytaren. Den står nere. Strömmen är bruten, så vattnet kan inte döda dig.<br>Längre in tickar pumpen. Den har stannat.',7);}}
      else if(best.ty==='crank'&&!st.hittat){st.grip=null;if(!st.said.pump||st.t-st.said.pump>5){st.said.pump=st.t;say('Veven är strömförande. Du känner det i luften innan du rör den. Hitta brytaren först.',4.5);}}
      else tone(120,.08,.2,'sine',70);}
    const pad=hasPad();act.textContent=st.grip?(st.grip.ty==='fire'?'Håll lågan stilla i luckan':st.grip.ty==='lever'?(pad?'Dra spaken bakåt och håll emot':o.touch?'Dra neråt och håll emot':'Håll S och håll emot'):(pad?'Vrid vänster spak runt, moturs':o.touch?'Dra runt i cirklar, moturs':'Håll A, eller rulla mushjulet')):best?((pad?'A':o.touch?'Knappen':'E')+'  ·  '+(best.ty==='breaker'?'Känn på '+best.txt.toLowerCase():'Ta tag i '+best.txt.toLowerCase())):'';act.classList.toggle('in',!!(best||st.grip)&&!st.over);
    const g=st.grip;if(!g)return;st.gripK=Math.min(1,st.gripK+dt*3);
    if(g.ty==='valve'){const w=st.w[g.i];if(turnWheel(w,I.turn,14.5,g.p)){w.done=1;st.grip=null;sqG&&sqG.gain.setTargetAtTime(0,T(),.05);clank(g.p,.7);const n=st.seq.length,ok=!o.order||o.order[n]===g.i+1;
        if(ok){st.seq.push(g.i);if(st.seq.length===3){say('Du vrider det sista hjulet. Det tar emot, sedan släpper det med ett ljud som en suck genom alla rör samtidigt.',5);finish('klar');}
          else say(n===0?'Hjulet är så kallt att det bränns. Någonstans i taket börjar ett rör att tickande värmas.':'Det andra hjulet går lättare. Som om någon på andra sidan väggen vrider med dig.',5.5);}
        else{skri([-5.6,5.5,st.z],.6);st.seq=[];st.w.forEach(x=>{if(x.a>0){x.back=1;x.done=0;x.try=0;x.freed=0;}});st.p=Math.min(.97,st.p+.07);st.dk.alert=9;st.dk.tx=st.x;st.dk.tz=st.z;st.shake=.7;rumble(1,1,500);
          say('Rören skriker. Alla hjulen vrider sig tillbaka. Du rörde inte de andra.<br>'+(o.known?'Ordningen stod i loggboken: '+o.order.map(n=>ROM[n-1]).join(', ')+'.':'Ordningen står i loggboken i kontrollrummet.'),7);}}}
    else if(g.ty==='crank'){if(turnWheel(st.crank,I.turn,17,g.p)){st.crank.done=1;st.grip=null;sqG&&sqG.gain.setTargetAtTime(0,T(),.05);say('Pumpen hostar, och sedan går den. Bakom dig, i mörkret, slår någon på strömmen igen. Du hörde inga steg.',6);st.lamp=1;finish('klar');}}
    else if(g.ty==='fire'){st.fireT+=dt;const k=Math.min(3,Math.floor(st.fireT/3.2));if(st.said.fk!==k){st.said.fk=k;if(o.near&&o.near[k])say(o.near[k],3.4);}
      // handen darrar och lågan vill undan: håll siktet kvar i luckan
      const dxx=FIRE[0]-st.x,dzz=FIRE[2]-st.z,ty=Math.atan2(dxx,dzz),tp=Math.atan2(FIRE[1]-1.62,Math.hypot(dxx,dzz));const err=Math.hypot(wrapA(st.yaw-ty),st.pitch-tp);
      st.yaw+=(Math.sin(st.t*1.7)*.05+Math.sin(st.t*4.1)*.03)*dt*(1.4+st.fireT*.22);st.pitch+=Math.cos(st.t*2.3)*.045*dt*(1.4+st.fireT*.22);if(Math.random()<dt*.5){st.yaw+=(Math.random()-.5)*.14;st.pitch+=(Math.random()-.5)*.08;rumble(.5,.3,120);}
      if(err>.15){st.fireOut+=dt;if(Math.random()<dt*8)hiss(.05,.1,3000,2);}else st.fireOut=Math.max(0,st.fireOut-dt*.3);st.aimErr=err;
      if(st.fireOut>1.6){say('Lågan slocknar. Rösten i elden säger något mer, men du hör inte vad.',4);finish('tagen');}
      else if(st.fireT>12.5){st.fire=1;st.grip=null;tone(60,1.2,.7,'sine',38);hiss(1.2,.5,500,.7);st.flash=.25;rumble(.8,1,400);say('Det smäller dovt. Blått ljus fyller det runda fönstret och lågan står stilla.',5);finish('klar');}}
    else if(g.ty==='lever'){st.levT+=dt;const k=Math.min(3,Math.floor(st.levT/3.4));if(st.said.lk!==k){st.said.lk=k;if(o.near&&o.near[k])say(o.near[k],3.6);}
      // spaken sliter uppåt i ryck. Dra emot.
      st.levK-=dt;if(st.levK<=0){st.levK=.7+Math.random()*1.1-st.levT*.03;st.levV+=1.5+st.levT*.11;clank(LEVER,.5);rumble(1,1,220);st.shake=.5;}
      st.levV+=(1.3-I.pull*5.2)*dt;st.levV*=1-dt*2.2;st.lev=Math.max(0,st.lev+st.levV*dt);if(st.lev<=0)st.levV=Math.max(0,st.levV);noise(.3);
      if(st.lev>=1){say('Spaken slits ur dina händer. Stegen bakom dig kommer närmare, och stannar alldeles intill.',4);finish('tagen');}
      else if(st.levT>13){st.levDone=1;st.grip=null;say('Trycket faller. Stegen bakom dig går därifrån, långsamt.',5);finish('klar');}}}

  // ---------- mörkret ----------
  function dark(dt){const D=st.dk;if(!D.on)return;const dx=st.x-D.x,dzz=st.z-D.z,dist=Math.hypot(dx,dzz);
    // det hör: ju mer du låter, desto längre bort
    if(st.noise*13>dist||(st.on&&st.out<=0&&dist<5.5&&(dx*Math.sin(st.yaw)+dzz*Math.cos(st.yaw))<-dist*.8)){D.alert=Math.max(D.alert,3.5);D.tx=st.x;D.tz=st.z;}
    let tx,tz,sp;if(D.alert>0){D.alert-=dt;tx=D.tx;tz=D.tz;sp=KAB?1.05:1.2+.5*st.p;if(Math.hypot(tx-D.x,tz-D.z)<.7&&st.noise<.05)D.alert=Math.min(D.alert,.8);}
    else{[tx,tz]=WAY[D.wp];sp=.55;if(Math.hypot(tx-D.x,tz-D.z)<.6)D.wp=(D.wp+1+(Math.random()<.3?1:0))%WAY.length;}
    const ddx=tx-D.x,ddz=tz-D.z,dl=Math.hypot(ddx,ddz)||1;D.x+=ddx/dl*sp*dt;D.z+=ddz/dl*sp*dt;
    D.near=clamp(1-(dist-1.5)/8,0,1);if(dist<1.25&&!st.over){say(KAB?'Du rör dig. Vattnet slutar röra sig. Sedan är det alldeles bakom dig.':'Lampan når inte längre. Det är här.',4);finish('tagen');}
    if(dkG){dkG.gain.setTargetAtTime(.25+.9*D.near+(D.alert>0?.25:0),T(),.2);mvPan(dkP,D.x,1.3,D.z);}
    if(KAB&&Math.random()<dt*1.5)st.rip.push([D.x,D.z,0,.6]);}

  function step(dt){const I=input(dt);st.t+=dt;
    if(st.over){st.endT-=dt;if(st.endT<=0){close();return false;}}
    // gå
    const g=st.grip,lock=!!g||!!st.over;st.run=I.run&&!lock?1:0;const sp=(st.water>0?1.5:2.25)*(st.run?1.65:1);
    let ax=0,az=0;if(!lock){const s=Math.sin(st.yaw),c=Math.cos(st.yaw);ax=(I.mx*c+I.mz*s)*sp;az=(-I.mx*s+I.mz*c)*sp;}
    st.vx+=(ax-st.vx)*Math.min(1,dt*9);st.vz+=(az-st.vz)*Math.min(1,dt*9);
    if(g){const s=Math.sin(g.yaw),c=Math.cos(g.yaw),d=g.ty==='fire'?1.55:g.ty==='lever'?.95:.8;const gx=g.p[0]+s*d,gz=g.p[2]+c*d;st.x+=(gx-st.x)*Math.min(1,dt*5);st.z+=(gz-st.z)*Math.min(1,dt*5);st.vx=st.vz=0;
      if(g.ty!=='fire'){const ty=Math.atan2(g.p[0]-st.x,g.p[2]-st.z);st.yaw+=wrapA(ty-st.yaw)*Math.min(1,dt*4);st.pitch+=(Math.atan2(g.p[1]-1.62,.9)-st.pitch)*Math.min(1,dt*4);}}
    let nx=st.x+st.vx*dt,nz=st.z+st.vz*dt;const R=.42;
    for(const b of BOX){const cx=clamp(nx,b[0],b[2]),cz=clamp(nz,b[1],b[3]),dx=nx-cx,dzz=nz-cz,d=Math.hypot(dx,dzz);if(d<R){if(d>1e-4){nx=cx+dx/d*R;nz=cz+dzz/d*R;}else{nx=st.x;nz=st.z;}}}
    for(const c of CIRC){const dx=nx-c[0],dzz=nz-c[1],d=Math.hypot(dx,dzz);if(d<c[2]+R){nx=c[0]+dx/d*(c[2]+R);nz=c[1]+dzz/d*(c[2]+R);}}
    if(!g){st.x=clamp(nx,-5.85,5.95);st.z=clamp(nz,.7,33.3);}
    const v=Math.hypot(st.vx,st.vz);st.bob+=v*dt*(st.run?1.9:2.1);if(v>.4){st.step-=v*dt;if(st.step<=0){st.step=st.run?1.15:.82;stepSnd();if(st.water>0)st.rip.push([st.x,st.z,0,1]);}noise(st.water>0?(st.run?1.1:.62):(st.run?.95:.3));}
    // se
    if(!g||g.ty==='fire'){st.yaw+=I.look[0];st.pitch=clamp(st.pitch-I.look[1],-1.1,1.1);}
    if(!st.over){interact(I,dt);dark(dt);}
    // trycket stiger. Maskinen säger till.
    if(!st.over){st.p+=dt/(task==='ventil'?250:KAB?270:330);if(st.p>=1){say('Luften blir söt. Som kanel, som något från när du var liten.',4);finish('tryck');}}
    st.strobe=st.p>.6?1:0;if(st.p>.6&&!st.said.h){st.said.h=1;say('Larmlampan börjar gå. Trycket är över hälften.',4);}if(st.p>.85&&!st.said.h2){st.said.h2=1;say('Nålen står i rött. Luften smakar sött.',4);}
    if(st.strobe&&ac){alarmT-=dt;if(alarmT<=0){alarmT=st.p>.85?1.1:2.2;const p=pan(...STROBE);tone(466,.5,.16,'square',0,p);setTimeout(()=>tone(370,.6,.16,'square',0,p),520);}}
    // ångan pyser ur skarvarna, mer ju högre trycket är
    for(let i=0;i<3;i++){st.jetT[i]-=dt;if(st.jetT[i]<=0){st.jet[i]=st.jet[i]>0?0:1;st.jetT[i]=st.jet[i]?1.6+Math.random()*2+st.p*2:lerp(7,1.6,st.p)*(.6+Math.random()*.8);}
      const tgt=st.jet[i]?(.35+.65*st.p):.04;st['jv'+i]=lerp(st['jv'+i]||0,tgt,Math.min(1,dt*4));if(jetG[i])jetG[i].gain.setTargetAtTime(st['jv'+i]*.42,T(),.08);
      if(st['jv'+i]>.1){const J=JETS[i];for(let k=0;k<(Math.random()<dt*46*st['jv'+i]?1:0);k++)st.parts.push({x:J[0],y:J[1],z:J[2],vx:J[3]*3+(Math.random()-.5)*.8,vy:J[4]*3+(Math.random()-.5)*.8,vz:J[5]*3+(Math.random()-.5)*.8,a:0,life:2.6+Math.random()*1.5,s:.18,sd:Math.random()});}}
    // den heta ångan vid pannans sida bränner
    if(!st.over&&(st['jv2']||0)>.45&&st.z>19.1&&st.z<20.9&&st.x>5.1&&st.heat<=0){st.heat=1.6;st.flash=.5;st.vx=-3;st.shake=.8;rumble(1,.8,350);hiss(.5,.6,3200,1,null,'highpass');noise(1.4);say('Ångan bränner. Du ryggar, och det hörs.',3);}
    st.heat=Math.max(0,st.heat-dt);
    // din andedräkt i kylan, och partiklarnas liv
    st.breath-=dt;if(st.breath<=0){st.breath=st.run?1.5:3.1;const s=Math.sin(st.yaw),c=Math.cos(st.yaw);for(let k=0;k<5;k++)st.parts.push({x:st.x+s*.35,y:1.5,z:st.z+c*.35,vx:s*.5+(Math.random()-.5)*.15,vy:.05+(Math.random()-.5)*.1,vz:c*.5+(Math.random()-.5)*.15,a:0,life:1.4+Math.random()*.5,s:.08,sd:Math.random(),br:1});}
    for(const q of st.parts){q.a+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const dmp=1-dt*1.3;q.vx*=dmp;q.vz*=dmp;q.vy=q.vy*dmp+dt*.25;q.s+=dt*(q.br?.12:.42);}st.parts=st.parts.filter(q=>q.a<q.life).slice(-400);
    for(const r of st.rip)r[2]+=dt;st.rip=st.rip.filter(r=>r[2]<3.2).slice(-6);
    // hjul som vrider sig tillbaka av sig själva
    st.w.forEach((w,i)=>{if(w.back){w.a=Math.max(0,w.a-dt*9);if(w.a<=0)w.back=0;}});
    // lampan: blinkar när mörkret är nära, och i kabelrummet dör den ibland helt
    st.out=Math.max(0,st.out-dt);if(KAB&&st.out<=0&&Math.random()<dt*(.1+.5*st.dk.near)){st.out=.5+Math.random()*(1.4+2*st.dk.near);tone(2400,.03,.08,'square');}
    st.flick=st.dk.on&&st.dk.near>.25&&Math.random()<st.dk.near*.5?Math.random()*.8:Math.max(0,st.flick-dt*8);
    if(st.dk.near>.3){beatT-=dt;if(beatT<=0){beatT=lerp(.95,.38,st.dk.near);beat(.4+.8*st.dk.near);rumble(0,.25+.5*st.dk.near,110);}}
    if(lampG)lampG.gain.setTargetAtTime(st.lamp?.035:0,T(),.1);
    st.noise=Math.max(0,st.noise-dt*1.6);st.shake=Math.max(0,st.shake-dt*2);st.flash=Math.max(0,st.flash-dt*2.2);st.fade+=(st.fadeT-st.fade)*Math.min(1,dt*(st.over?.9:1.5));
    if(subT>0){subT-=dt;if(subT<=0)sub.classList.remove('in');}
    pEl.textContent='TRYCK '+Math.round(st.p*100)+' %';pEl.classList.toggle('hot',st.p>.85);
    // inledning
    if(st.t>1&&!st.said.a){st.said.a=1;say(task==='ventil'?'Tre ventilhjul, på olika håll i hallen. '+(o.known&&o.order?'Ordningen stod i loggboken: '+o.order.map(n=>ROM[n-1]).join(', ')+'.':'Ordningen står i loggboken i kontrollrummet.'):KAB?'Trappan ner från kabelrummet slutar i vatten. Hela hallen står under vatten, och strömmen är bruten. Lyssna.':task==='laga'?'Lågan i det runda fönstret under pannan har slocknat. Fönstret är svart.':'Spaken vid pannan står i fel läge, och maskinen hostar.',6.5);}
    if(st.t>9&&!st.said.b&&st.dk.on){st.said.b=1;say(KAB?'Något andas, nära vattenytan. Det hör när du rör dig.':'Du är inte ensam härinne. Lampan når inte in i det. Det hör dig.',5.5);}
    // lyssnaren
    if(ac){const L=ac.listener,fx=Math.sin(st.yaw),fz=Math.cos(st.yaw);if(L.positionX){const t=T();L.positionX.setTargetAtTime(st.x,t,.03);L.positionY.setTargetAtTime(1.65,t,.03);L.positionZ.setTargetAtTime(-st.z,t,.03);L.forwardX.setTargetAtTime(fx,t,.03);L.forwardY.value=0;L.forwardZ.setTargetAtTime(-fz,t,.03);L.upX.value=0;L.upY.value=1;L.upZ.value=0;}else{L.setPosition(st.x,1.65,-st.z);L.setOrientation(fx,0,-fz,0,1,0);}}
    return true;}

  // ---------- bilden ----------
  const m4=()=>new Float32Array(16),mul=(a,b,o2)=>{for(let c=0;c<4;c++)for(let r=0;r<4;r++)o2[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o2;};
  const mP=m4(),mV=m4(),mVP=m4(),ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),mM=m4();
  const model=(p,yaw,roll,sc=1)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll); // Ry(yaw)*Rz(roll)
    mM.set([cy*cr*sc,sr*sc,-sy*cr*sc,0, -cy*sr*sc,cr*sc,sy*sr*sc,0, sy*sc,0,cy*sc,0, p[0],p[1],p[2],1]);return mM;};
  const modelX=(p,ang)=>{const c=Math.cos(ang),s=Math.sin(ang);mM.set([1,0,0,0, 0,c,s,0, 0,-s,c,0, p[0],p[1],p[2],1]);return mM;};
  const cam=[0,0,0],cf=[0,0,1],cr=[1,0,0],cu=[0,1,0],fp=[0,0,0],fd=[0,0,1],uPL=new Float32Array(16),uPLc=new Float32Array(12),dkU=[0,0,0,0];let fyaw=0,fpitch=0;const EXPO=1.25;
  const setL=P=>{gl.uniform3fv(P.u('uCam'),cam);gl.uniform3fv(P.u('uFp'),fp);gl.uniform3fv(P.u('uFd'),fd);const on=st.on&&st.out<=0?(1-st.flick)*(task==='laga'&&st.grip?clamp(1-st.fireT*.045,.35,1):1):0;gl.uniform3f(P.u('uFc'),36*on,34*on,29*on);
    gl.uniform4fv(P.u('uPL[0]'),uPL);gl.uniform3fv(P.u('uPLc[0]'),uPLc);gl.uniform3fv(P.u('uStP'),STROBE);const sa=st.t*4.2;gl.uniform3f(P.u('uStD'),Math.sin(sa),-.25,Math.cos(sa));const sk=st.strobe?26:0;gl.uniform3f(P.u('uStC'),sk,sk*.06,sk*.03);
    gl.uniform4fv(P.u('uDark'),dkU);gl.uniform1f(P.u('uFog'),.016+.02*st.p);gl.uniform1f(P.u('uPre'),PRE);};
  const bindT=(P,name,unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u(name),unit);};
  const drawM=(V,mat,M,nk,spec,em,rb,tint)=>{bindT(P_S,'uA',0,mat.a);bindT(P_S,'uNm',1,mat.n);gl.uniformMatrix4fv(P_S.u('uM'),false,M);gl.uniform4f(P_S.u('uMat'),nk,spec,em,rb);gl.uniform3fv(P_S.u('uTint'),tint);gl.bindVertexArray(V.v);gl.drawArrays(gl.TRIANGLES,0,V.n);};
  const W1=[1,1,1];
  function draw(dt){const bobY=Math.sin(st.bob*2)*.035*clamp(Math.hypot(st.vx,st.vz)/2,0,1),bobX=Math.cos(st.bob)*.02*clamp(Math.hypot(st.vx,st.vz)/2,0,1),sh=st.shake;
    cam[0]=st.x+Math.cos(st.yaw)*bobX+(Math.random()-.5)*sh*.05;cam[1]=1.62+bobY+(Math.random()-.5)*sh*.04-(st.water>0?.03:0);cam[2]=st.z-Math.sin(st.yaw)*bobX;
    const yaw=st.yaw+(Math.random()-.5)*sh*.02,pit=st.pitch+bobY*.25;cf[0]=Math.sin(yaw)*Math.cos(pit);cf[1]=Math.sin(pit);cf[2]=Math.cos(yaw)*Math.cos(pit);cr[0]=Math.cos(yaw);cr[1]=0;cr[2]=-Math.sin(yaw);cu[0]=cf[1]*cr[2]-cf[2]*cr[1];cu[1]=cf[2]*cr[0]-cf[0]*cr[2];cu[2]=cf[0]*cr[1]-cf[1]*cr[0];
    const asp=RW/RH,fov=68*Math.PI/180,tn=Math.tan(fov/2),NEAR=.08,FAR=80;mP.fill(0);mP[0]=1/(tn*asp);mP[5]=1/tn;mP[10]=-(FAR+NEAR)/(FAR-NEAR);mP[11]=-1;mP[14]=-2*FAR*NEAR/(FAR-NEAR);
    mV.set([cr[0],cu[0],-cf[0],0,cr[1],cu[1],-cf[1],0,cr[2],cu[2],-cf[2],0,-(cr[0]*cam[0]+cr[1]*cam[1]+cr[2]*cam[2]),-(cu[0]*cam[0]+cu[1]*cam[1]+cu[2]*cam[2]),cf[0]*cam[0]+cf[1]*cam[1]+cf[2]*cam[2],1]);mul(mP,mV,mVP);
    // lampan i handen: lite efter blicken, lite ostadig
    fyaw+=wrapA(st.yaw-fyaw)*Math.min(1,dt*9);fpitch+=(st.pitch-fpitch)*Math.min(1,dt*9);const hy=fyaw+Math.sin(st.t*.9)*.012+bobX*.6,hp=fpitch+Math.cos(st.t*1.1)*.01+bobY*.5-.02;
    fd[0]=Math.sin(hy)*Math.cos(hp);fd[1]=Math.sin(hp);fd[2]=Math.cos(hy)*Math.cos(hp);for(let i=0;i<3;i++)fp[i]=cam[i]+cr[i]*.13-cu[i]*.14+cf[i]*.1;
    // ljusen: den burade lampan, lågan, brytarens glödlampa
    uPL.fill(0);uPLc.fill(0);const lf=st.lamp?(.8+.2*Math.sin(st.t*31)*Math.sin(st.t*7.3))*(Math.random()<.03+.1*st.dk.near?.3:1):0;uPL.set([...LAMP,9*lf],0);uPLc.set([1,.72,.4],0);
    const ff=st.fire?.75+.25*Math.sin(st.t*17)*Math.sin(st.t*5.1):task==='laga'&&st.grip?.12+.1*Math.random():0;uPL.set([FIRE[0],FIRE[1],FIRE[2]-.25,1.5*ff],4);uPLc.set([.35,.55,1],3);
    uPL.set([BREAKER[0]-.5,BREAKER[1]+.3,BREAKER[2],KAB?.12:.05],8);uPLc.set([1,.1,.05],6);
    dkU[3]=0;if(st.dk.on){dkU[0]=st.dk.x+Math.sin(st.t*1.1)*.12;dkU[1]=1.5;dkU[2]=st.dk.z;dkU[3]=st.dk.r;}

    gl.bindFramebuffer(gl.FRAMEBUFFER,T_S.fb);gl.viewport(0,0,RW,RH);gl.clearColor(0,0,0,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    gl.useProgram(P_S.p);setL(P_S);gl.uniformMatrix4fv(P_S.u('uVP'),false,mVP);gl.uniform1f(P_S.u('uWater'),st.water);
    drawM(ST[0],MATS[0],ID,1.1,1,0,st.water>0?-.2:0,W1);drawM(ST[1],MATS[1],ID,1.2,.6,0,0,W1);drawM(ST[2],MATS[2],ID,1.1,.8,0,0,[.8,.8,.8]);drawM(ST[3],MATS[3],ID,1,.8,0,0,[.85,.85,.85]);
    drawM(vLab,MAT_LAB,ID,.8,1.2,0,0,W1);drawM(vGau,MAT_GAU,ID,.3,1.4,.004,0,W1);
    VALVES.forEach((v,i)=>drawM(vWheel,MATS[2],model(v.p,v.yaw,st.w[i].a),1,.8,0,0,[1.5,.42,.3]));drawM(vCrank,MATS[2],model(CRANK.p,CRANK.yaw,st.crank.a),1,.8,0,0,[1.2,.5,.35]);
    drawM(vNeedle,MATS[2],model([GAUGE[0],GAUGE[1],16.07],Math.PI,2.3-st.p*4.3+Math.sin(st.t*23)*.02*(.3+st.p)),0,.3,.02,0,[2.2,.25,.15]);
    drawM(vLever,MATS[3],modelX([LEVER[0],.75,LEVER[2]+.05],-.5-st.lev*.9),1,.9,0,0,[1.3,.45,.3]);
    // vattnet
    gl.enable(gl.BLEND);gl.depthMask(false);
    if(st.water>0){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P_W.p);setL(P_W);gl.uniformMatrix4fv(P_W.u('uVP'),false,mVP);mM.set(ID);mM[13]=st.water+Math.sin(st.t*.7)*.004;gl.uniformMatrix4fv(P_W.u('uM'),false,mM);bindT(P_W,'uNz',0,tNz);gl.uniform1f(P_W.u('uT'),st.t);
      const rp=new Float32Array(24).fill(-1);st.rip.forEach((r,i)=>rp.set(r,i*4));gl.uniform4fv(P_W.u('uRip[0]'),rp);gl.bindVertexArray(vWater.v);gl.drawArrays(gl.TRIANGLES,0,vWater.n);}
    // ånga och andedräkt
    {const A=PT.a;let n=0;for(const q of st.parts){const al=Math.min(1,q.a*3)*(1-q.a/q.life)*(q.br?.16:.5);for(const [ox,oy] of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]]){A[n++]=q.x;A[n++]=q.y;A[n++]=q.z;A[n++]=ox;A[n++]=oy;A[n++]=q.s;A[n++]=al;A[n++]=q.sd;A[n++]=1;}}PT.n=n/9;
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P_P.p);setL(P_P);gl.uniformMatrix4fv(P_P.u('uVP'),false,mVP);gl.uniform3fv(P_P.u('uR'),cr);gl.uniform3fv(P_P.u('uU'),cu);bindT(P_P,'uNz',0,tNz);gl.bindVertexArray(PT.v);gl.bindBuffer(gl.ARRAY_BUFFER,PT.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,A.subarray(0,n));gl.drawArrays(gl.TRIANGLES,0,PT.n);}
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.useProgram(P_U.p);setL(P_U);gl.uniformMatrix4fv(P_U.u('uVP'),false,mVP);gl.uniform3f(P_U.u('uBox'),9,4,9);gl.uniform1f(P_U.u('uT'),st.t);gl.uniform1f(P_U.u('uH'),RH);gl.bindVertexArray(duVao);gl.drawArrays(gl.POINTS,0,NDUST);
    // det som lyser av sig självt
    {const A=SP.a;let n=0;const spr=(p,r,g,b,s)=>{for(const [ox,oy] of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]]){A[n++]=p[0];A[n++]=p[1];A[n++]=p[2];A[n++]=ox;A[n++]=oy;A[n++]=r;A[n++]=g;A[n++]=b;A[n++]=s;}};
      if(lf>0)spr(LAMP,26*lf,17*lf,8*lf,.42);if(ff>0)spr([FIRE[0],FIRE[1],FIRE[2]-.05],.35*ff,.9*ff,2.6*ff,.42);spr([BREAKER[0]-.02,BREAKER[1]+.32,BREAKER[2]-.2],KAB?3:1.2,.08,.04,.05);
      if(st.strobe){const sa=st.t*4.2,k=.5+.5*Math.max(0,Math.sin(sa)*(cam[0]-STROBE[0])+Math.cos(sa)*(cam[2]-STROBE[2]))/Math.hypot(cam[0]-STROBE[0],cam[2]-STROBE[2]);spr(STROBE,30*k*k*k,1.2,.6,.3);}
      SP.n=n/9;gl.useProgram(P_L.p);gl.uniformMatrix4fv(P_L.u('uVP'),false,mVP);gl.uniform2f(P_L.u('uRes'),RW,RH);gl.uniform1f(P_L.u('uPre'),PRE);gl.bindVertexArray(SP.v);gl.bindBuffer(gl.ARRAY_BUFFER,SP.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,A.subarray(0,n));gl.drawArrays(gl.TRIANGLES,0,SP.n);}
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(fVao);
    // ljuset i luften
    gl.bindFramebuffer(gl.FRAMEBUFFER,T_V.fb);gl.viewport(0,0,T_V.w,T_V.h);gl.useProgram(P_V.p);setL(P_V);bindT(P_V,'uD',0,T_S.dp);bindT(P_V,'uNz',1,tNz);gl.uniform3fv(P_V.u('uCamF'),cf);gl.uniform3fv(P_V.u('uCamR'),cr);gl.uniform3fv(P_V.u('uCamU'),cu);
    gl.uniform2f(P_V.u('uTan'),tn*asp,tn);gl.uniform2f(P_V.u('uNF'),NEAR,FAR);gl.uniform1f(P_V.u('uT'),st.t%500);gl.uniform1f(P_V.u('uHaze'),.035+.05*st.p+(KAB?.02:0));
    {const j=new Float32Array(12);JETS.forEach((J,i)=>j.set([J[0]+J[3]*1.2,J[1]+J[4]*1.2,J[2]+J[5]*1.2,(st['jv'+i]||0)*.5],i*4));gl.uniform4fv(P_V.u('uJet[0]'),j);}gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    let src=T_S;for(let i=0;i<4;i++){const a=T_B[i*2],b=T_B[i*2+1];gl.useProgram(P_D.p);gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);gl.viewport(0,0,a.w,a.h);bindT(P_D,'uS',0,src.tx);gl.uniform2f(P_D.u('uPx'),.5/src.w,.5/src.h);gl.uniform1f(P_D.u('uThr'),i===1?PRE*1.1/EXPO:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.useProgram(P_B.p);gl.bindFramebuffer(gl.FRAMEBUFFER,b.fb);bindT(P_B,'uS',0,a.tx);gl.uniform2f(P_B.u('uPx'),1/a.w,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);bindT(P_B,'uS',0,b.tx);gl.uniform2f(P_B.u('uPx'),0,1/a.h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);src=a;}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,RW,RH);gl.useProgram(P_C.p);bindT(P_C,'uS',0,T_S.tx);bindT(P_C,'uV',1,T_V.tx);bindT(P_C,'uB2',2,T_B[2].tx);bindT(P_C,'uB3',3,T_B[4].tx);bindT(P_C,'uB4',4,T_B[6].tx);
    gl.uniform1f(P_C.u('uExp'),EXPO);gl.uniform1f(P_C.u('uT'),st.t%100);gl.uniform1f(P_C.u('uPre'),PRE);gl.uniform1f(P_C.u('uFlash'),st.flash);gl.uniform1f(P_C.u('uFade'),st.fade);gl.uniform1f(P_C.u('uVig'),.5+.35*st.dk.near);gl.uniform1f(P_C.u('uCold'),KAB?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);}

  let slow=0;
  function loop(now){const raw=(now-last)/1000,dt=clamp(raw,0,.05);last=now;if(raw>.024)slow++;else slow=Math.max(0,slow-.25);if(slow>30&&scale>.5){scale=Math.max(.5,scale-.15);slow=0;fit();}
    if(step(dt)){try{draw(dt);}catch(err){console.error(err);}raf=requestAnimationFrame(loop);}}
  if(o.debug)window.HALL={st,finish,K,VALVES,CRANK,BREAKER,FIRE,LEVER,get scale(){return scale;},res:()=>[RW,RH]};
  raf=requestAnimationFrame(loop);
});}
