import {attachChallenge,busStop} from './utmaning.mjs?v=220';
import {followVisibility} from './reseljud.mjs?v=22';
// Nattlinje 6. Du sitter på förarplatsen i den övergivna bussen och kör den ut ur staden, in i mörkret.
// Det här är en körsimulator i liten skala, byggd för stor skärm och handkontroll:
//   Vägen      en riktig väg i tre dimensioner med kurvor, backar, plogvallar, kantstolpar med reflex och skog. Allt du ser
//              är belyst av bussens egna strålkastare (halvljus med skarp överkant, helljus som bländar i snöfallet), av
//              gatlyktor och av dem du möter. Ljuskäglorna syns i snön som faller.
//   Bussen     tretton ton med motorn bak. Däcken har ett grepp som tar slut (packad snö, is, lössnö i kanten), bromsarna
//              delar på samma grepp som styrningen, karossen kränger och nickar, växellådan växlar själv och du sitter
//              framför framaxeln, så hytten svänger ut innan bussen följer efter.
//   Hytten     fotograferad instrumentbräda, ratt som följer hjulen, visare som lever, torkare som sveper undan snön
//              som fastnar på rutan.
//   Ljudet     dieseln längst bak, turbon, växlarna, tryckluften, däcken mot snön, vinden, torkarna, skramlet i stängerna.
// Robins färd: du kör själv ut från Järnvägsgatan. Vid sista lyktan fastnar gasen. Sedan kommer det saker emot dig:
//   Mötet     två strålkastare i din egen fil och ett signalhorn. Byt fil.
//   Skuggan   mörkret från torget står mitt i ljuset. Det tar bort ljuset omkring sig. Väj.
//   Isen      svart, blank is under full gas. Bakvagnen släpper. Styr emot. Rör inte bromsen.
//   Smällen   något slår i vindrutan och ratten rycker.
//   Slutet    vägen tar slut.
// Ellens färd (mode:'ellen'): samma väg, men lugnare. Hans telefon lyser i snön sex gånger. Stanna där det lyser.
// Styrning   handkontroll: vänster spak styr, RT gas, LT broms, höger spak ser sig om, Y helljus, X tuta, B kliver av.
//            tangentbord: A D styr, W gas, S broms, F helljus, T tuta, Esc kliver av.
//            pekskärm: dra i sidled för att styra, ett andra finger bromsar.
// startBuss({mode,rader,muted,touch,debug}) svarar med ett löfte: {result:'krock'|'diket'|'slutet'|'klev'|'framme', why, got, dist}.
// Saknar webbläsaren WebGL 2 körs den äldre, enklare bussen (buss0.js).

const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const vn=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(rnd(i,9),rnd(i+1,9),u);};
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});

// ---------- vägen ----------
const DS=2,NB=8,NF=200,NN=NB+NF+1;
const XS=[-60,-22,-9,-6.2,-4.9,-4.1,-3.6,-2.4,-1.2,0,1.2,2.4,3.6,4.1,4.9,6.2,9,22,60],NX=XS.length;
const curv=s=>(.0026*Math.sin(s/97+1.3)+.0016*Math.sin(s/43+.4)+.0013*Math.sin(s/181+2.2))*sstep(90,260,s);
const hgt=s=>(2.4*Math.sin(s/140+.5)+1.1*Math.sin(s/61+2.1)+.5*Math.sin(s/29))*sstep(120,320,s);
const terr=(s,x)=>{const a=Math.abs(x),sd=x<0?17:0;
  if(a<=3.6)return -.012*a;
  const p=[[3.6,-.043],[4.1,.1],[4.9,.52+.07*vn(s*.05+sd)],[6.2,.42+.08*vn(s*.04+sd+5)],[9,.3+.4*vn(s*.02+sd+11)],[22,.6+2.2*vn(s*.012+sd+3)],[60,2+4*vn(s*.006+sd+7)]];
  for(let i=1;i<p.length;i++)if(a<=p[i][0]){const t=(a-p[i-1][0])/(p[i][0]-p[i-1][0]);return lerp(p[i-1][1],p[i][1],t);}return p[6][1];};
const LANE=1.6;
// Ellen: hans telefon lyser till i snön längs vägen, sex gånger
const E_POS=[230,500,780,1060,1340,1620],E_END=1850;

// ---------- bussen ----------
const M=13000,IZ=155000,AF=3.6,BR=2.4,WB=AF+BR,HCG=1.15,G=9.81;
const GEAR=[3.36,1.91,1.42,1,.72,.62],FINAL=5.9,RW_=.48;

// ---------- skuggprogrammen ----------
const COMMON=`
#define HLK 5200.
uniform vec3 uHLp[2];uniform vec3 uHLf;uniform vec3 uHLr;uniform vec3 uHLu;uniform vec2 uBeam;
uniform vec4 uLamp[8];uniform vec3 uLampC[8];uniform vec4 uCar[2];uniform vec3 uCarD[2];uniform vec4 uDark;uniform float uFog;uniform float uPre;
float beamI(vec3 P){float I=0.;for(int i=0;i<2;i++){vec3 v=P-uHLp[i];float lz=dot(v,uHLf);if(lz<.25)continue;float dd=dot(v,v);float ax=dot(v,uHLr)/lz,ay=dot(v,uHLu)/lz;
  float cut=1.-smoothstep(-.014,.004,ay-.14*max(ax-.03,0.));
  float lo=(.5*exp(-ax*ax/.6)*exp(-ay*ay/.16)+2.8*exp(-(ax-.02)*(ax-.02)/.045)*exp(-(ay+.04)*(ay+.04)/.0022))*cut+.03*exp(-ax*ax/.7)*exp(-ay*ay/.3);
  float hi=6.5*exp(-ax*ax/.02)*exp(-ay*ay/.009)+1.2*exp(-ax*ax/.4)*exp(-ay*ay/.08);
  I+=(lo*uBeam.x+hi*uBeam.y)/(dd+1.);}return I;}
float darkK(vec3 P){if(uDark.w<=0.)return 1.;vec3 L0=(uHLp[0]+uHLp[1])*.5;vec3 a=P-L0;float t=clamp(dot(uDark.xyz-L0,a)/max(dot(a,a),.01),0.,1.);vec3 v=L0+a*t-uDark.xyz;v.y*=.35;return smoothstep(.45,1.3,length(v)/uDark.w);}
vec3 lampE(vec3 P,vec3 N,float wrap){vec3 E=vec3(0.);
  for(int i=0;i<8;i++){float w=uLamp[i].w;if(w>0.){vec3 v=uLamp[i].xyz-P;float dd=dot(v,v);E+=uLampC[i]*w*(max(dot(N,v)*inversesqrt(dd),0.)+wrap)/(dd+3.);}}
  for(int i=0;i<2;i++){float w=uCar[i].w;if(w>0.){vec3 v=P-uCar[i].xyz;float dd=dot(v,v);vec3 n=v*inversesqrt(dd);float c=max(dot(n,uCarD[i]),0.);c*=c;c*=c;E+=vec3(1.,.95,.86)*w*c*c*(max(dot(N,-n),0.)+wrap)/(dd+6.);}}
  return E;}
vec3 lightAt(vec3 P,vec3 N,float wrap,out float hl){float dk=darkK(P);hl=beamI(P)*dk;vec3 L=normalize((uHLp[0]+uHLp[1])*.5-P);
  return vec3(1.,.95,.86)*hl*HLK*(max(dot(N,L),0.)+wrap)+lampE(P,N,wrap*3.)*dk;}
`;
const GROUND_VS=`#version 300 es
in vec3 aP;in vec3 aN;in vec2 aSX;in vec2 aR;uniform mat4 uVP;out vec3 vP;out vec3 vN;out vec2 vSX;out vec2 vR;
void main(){vP=aP;vN=aN;vSX=aSX;vR=aR;gl_Position=uVP*vec4(aP,1.);}`;
const GROUND_FS=`#version 300 es
precision highp float;in vec3 vP;in vec3 vN;in vec2 vSX;in vec2 vR;out vec4 o;uniform sampler2D uNz;uniform vec3 uCam;uniform vec3 uIce;
`+COMMON+`
float trk(vec2 q){float wan=(texture(uNz,vec2(.13,q.y/64.)).g-.5)*.8;float a=abs(abs(q.x-wan)-1.6);return (1.-smoothstep(.2,.52,abs(a-1.)))*(1.-smoothstep(3.2,3.9,abs(q.x)));}
float hf(vec2 q){float tr=trk(q),rd=1.-smoothstep(3.3,4.,abs(q.x));
  float n1=texture(uNz,q*mix(vec2(.31,.31),vec2(.5,.25),rd)).r,n2=texture(uNz,q*vec2(2.,.5)+.37).g,n3=texture(uNz,q*.0625).b;
  return rd*(-.04*tr+(1.-tr)*(.035*n1+.014*n2)+tr*.007*n2)+(1.-rd)*(.03*n1+.1*n3+.008*n2);}
void main(){vec2 q=vec2(vSX.y,vSX.x);float tr=trk(q),rd=1.-smoothstep(3.3,4.,abs(q.x));
  float e=.07,h0=hf(q),hx=hf(q+vec2(e,0.)),hs=hf(q+vec2(0.,e));
  vec3 R=vec3(vR.x,0.,vR.y),T=vec3(-vR.y,0.,vR.x),Ng=normalize(vN);
  float nk=mix(.9,1.5,rd);vec3 N=normalize(Ng-R*((hx-h0)/e)*nk-T*((hs-h0)/e)*nk);
  float n=texture(uNz,q*vec2(1.,.125)).b,nb=texture(uNz,q*.03+.2).r;
  vec3 alb=mix(vec3(.80,.82,.87),vec3(.33,.32,.32),tr*(.4+.55*n));alb=mix(alb,vec3(.86,.88,.93),1.-rd);
  float ice=uIce.z*smoothstep(uIce.x,uIce.x+10.,vSX.x)*(1.-smoothstep(uIce.y-10.,uIce.y,vSX.x))*rd*smoothstep(.12,.4,nb+.35);
  alb=mix(alb,vec3(.03,.04,.055),ice*.94);N=normalize(mix(N,Ng,ice*.9));
  float hl;vec3 E=lightAt(vP,N,mix(.034,.014,rd)*(1.-ice),hl);vec3 V=uCam-vP;float dist=length(V);V/=dist;
  vec3 col=alb*E;
  float sp=texture(uNz,q*3.1).a;col+=smoothstep(.975,1.,fract(sp*61.+dot(V,vec3(7.,3.,5.))*2.5))*exp(-dist/20.)*(1.-tr*.75)*(1.-ice)*hl*HLK*.05*vec3(1.,.97,.92);
  float gloss=mix(mix(14.,70.,tr),1400.,ice),ks=mix(mix(.015,.1,tr),.32,ice);vec3 S=vec3(0.);
  for(int i=0;i<8;i++){float w=uLamp[i].w;if(w>0.){vec3 v=uLamp[i].xyz-vP;float dd=dot(v,v);vec3 H=normalize(v*inversesqrt(dd)+V);S+=uLampC[i]*w*pow(max(dot(N,H),0.),gloss)/(dd+3.);}}
  for(int i=0;i<2;i++){float w=uCar[i].w;if(w>0.){vec3 v=uCar[i].xyz-vP;float dd=dot(v,v);vec3 l=v*inversesqrt(dd);float c=max(dot(-l,uCarD[i]),0.);c*=c;c*=c;vec3 H=normalize(l+V);S+=vec3(1.,.95,.86)*w*c*pow(max(dot(N,H),0.),gloss)/(dd+6.)*.25;}}
  col+=S*ks*(gloss+8.)*.04*darkK(vP);
  col*=exp(-uFog*dist);o=vec4(col*uPre,1.);}`;
const OBJ_VS=`#version 300 es
in vec3 aP;in vec2 aUV;in vec4 aC;uniform mat4 uVP;out vec3 vP;out vec2 vUV;out vec4 vC;
void main(){vP=aP;vUV=aUV;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const OBJ_FS=`#version 300 es
precision highp float;in vec3 vP;in vec2 vUV;in vec4 vC;out vec4 o;uniform sampler2D uT;uniform vec3 uCam;
`+COMMON+`
void main(){vec3 t=texture(uT,vUV).rgb;float lum=max(t.r,max(t.g,t.b));
  if(vC.a<0.){vec2 d=vUV-.5;float a=-vC.a*(1.-smoothstep(.12,.5,length(d*vec2(1.,.9))));o=vec4(0.,0.,0.,a);return;}
  if(lum<.05)discard;vec3 V=uCam-vP;float dist=length(V);vec3 N=normalize(vec3(V.x,0.,V.z));float hl;vec3 E=lightAt(vP,N,0.,hl);
  o=vec4(t*vC.rgb*1.15*smoothstep(.05,.2,lum)*E*exp(-uFog*dist)*uPre,1.);}`;
const SPR_VS=`#version 300 es
in vec3 aP;in vec2 aOff;in vec4 aC;in vec2 aK;uniform mat4 uVP;uniform vec2 uRes;uniform vec3 uCam;out vec2 vO;out vec3 vC;out float vK;
`+COMMON+`
void main(){vec4 c=uVP*vec4(aP,1.);float px=max(aC.a*uRes.y*.87/max(c.w,.1),aK.x);float dim=min(1.,(aC.a*uRes.y*.87/max(c.w,.1))/aK.x);dim=mix(1.,dim*dim,step(.5,aK.x));
  float I=1.;if(aK.y>.5){I=min(beamI(aP)*HLK*30.*darkK(aP),40.);dim=1.;}vO=aOff;vC=aC.rgb*I*max(dim,.02)*exp(-uFog*length(uCam-aP));vK=aK.y;
  c.xy+=aOff*px*2./uRes*c.w;gl_Position=c;}`;
const SPR_FS=`#version 300 es
precision highp float;in vec2 vO;in vec3 vC;in float vK;out vec4 o;uniform float uPre;
void main(){float d=length(vO);float g=exp(-d*d*22.)+.22*exp(-d*5.5)*(1.-smoothstep(.7,1.,d));
  if(vK<.5){vec2 a=abs(vO);g+=.35*(exp(-a.y*90.)*exp(-a.x*3.2)+.5*exp(-a.x*90.)*exp(-a.y*5.))*(1.-smoothstep(.75,1.,d));}
  o=vec4(vC*g*uPre,1.);}`;
const SNOW_VS=`#version 300 es
in vec2 aQ;in vec4 aS;uniform mat4 uVP;uniform mat4 uVPp;uniform mat4 uG2L;uniform vec3 uC;uniform vec3 uCp;uniform vec3 uBox;uniform float uT;uniform float uTp;uniform vec2 uRes;uniform vec3 uCam;uniform vec3 uCamF;
out vec3 vQ;out vec3 vC;
`+COMMON+`
vec3 pos(vec3 c,float t){vec3 p=aS.xyz*uBox-vec3(.7+sin(aS.w*40.)*.5,1.25+aS.w*.7,.2)*t;p.x+=sin(t*1.3+aS.w*30.)*.12;return c+mod(p-c,uBox)-uBox*.5;}
void main(){vec3 g0=pos(uC,uT),g1=pos(uCp,uTp);if(distance(g0,g1)>6.)g1=g0;
  vec3 P=(uG2L*vec4(g0,1.)).xyz;vec4 c0=uVP*vec4(P,1.),c1=uVPp*vec4(g1,1.);
  float zc=dot(P-uCam,uCamF);if(zc<1.7||c1.w<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 s0=c0.xy/c0.w,s1=c1.xy/c1.w;vec2 dp=(s1-s0)*uRes*.5;float len=length(dp);vec2 dir=len>.01?dp/len:vec2(1.,0.);vec2 nrm=vec2(-dir.y,dir.x);
  float sz=(.0045+.006*aS.w)*uRes.y*.87/c0.w;float r=max(sz,.8);float dim=min(1.,sz/.8);
  vec2 pp=s0*uRes*.5+dir*(aQ.x>0.?len+r:-r)+nrm*aQ.y*r;
  float hl;vec3 E=lightAt(P,normalize(uCam-P),0.,hl);vec3 Pl=P;Pl.y=min(P.y,uHLp[0].y-.25-.03*length(P-uHLp[0]));float h2;E+=lightAt(Pl,normalize(uCam-P),0.,h2)*.14;
  vQ=vec3(aQ.x>0.?len/r+1.:-1.,aQ.y,len/r);vC=E*.6*dim*dim*(2.*r/(2.*r+len))*exp(-uFog*zc);
  gl_Position=vec4(pp*2./uRes*c0.w,c0.z,c0.w);}`;
const SNOW_FS=`#version 300 es
precision highp float;in vec3 vQ;in vec3 vC;out vec4 o;uniform float uPre;
void main(){float dx=vQ.x<0.?vQ.x:max(vQ.x-vQ.z,0.);float d=length(vec2(dx,vQ.y));float a=1.-smoothstep(.15,1.,d);o=vec4(vC*a*a*uPre,1.);}`;
const FS_VS=`#version 300 es
in vec2 aP;out vec2 uv;void main(){uv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const VOL_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uD;uniform vec3 uCam;uniform vec3 uCamF;uniform vec3 uCamR;uniform vec3 uCamU;uniform vec2 uTan;uniform vec2 uNF;uniform float uT;uniform float uCloud;
`+COMMON+`
void main(){vec2 n=uv*2.-1.;vec3 d=normalize(uCamF+uCamR*n.x*uTan.x+uCamU*n.y*uTan.y);float z=texture(uD,uv).r*2.-1.;float zl=2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));
  float tm=min(zl/dot(d,uCamF),80.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT*7.)*43758.5453);float acc=0.,tp=1.6;
  for(int i=0;i<14;i++){float f=(float(i)+j)/14.;float t=1.6+(tm-1.6)*f*f;if(tm<1.6)break;vec3 P=uCam+d*t;acc+=beamI(P)*darkK(P)*exp(-uFog*t)*(t-tp);tp=t;}
  vec3 c=vec3(1.,.96,.88)*acc*HLK*(.0011+.006*uCloud);
  for(int i=0;i<2;i++){float w=uCar[i].w;if(w>0.){vec3 v=uCar[i].xyz-uCam;float b=dot(v,d);if(b>0.&&b<tm+8.){float h2=dot(v,v)-b*b;c+=vec3(1.,.95,.86)*w*.000004/(h2+.6)*(1.+6.*uCloud);}}}
  o=vec4(c*uPre,1.);}`;
const DOWN_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;uniform float uThr;
void main(){vec3 c=(texture(uS,uv+uPx*vec2(-1.,-1.)).rgb+texture(uS,uv+uPx*vec2(1.,-1.)).rgb+texture(uS,uv+uPx*vec2(-1.,1.)).rgb+texture(uS,uv+uPx*vec2(1.,1.)).rgb)*.25;
  if(uThr>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-uThr,0.)/max(l,1e-4);}o=vec4(c,1.);}`;
const BLUR_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;
void main(){vec3 c=texture(uS,uv).rgb*.227;c+=(texture(uS,uv+uPx*1.385).rgb+texture(uS,uv-uPx*1.385).rgb)*.316;c+=(texture(uS,uv+uPx*3.231).rgb+texture(uS,uv-uPx*3.231).rgb)*.0703;o=vec4(c,1.);}`;
const COMP_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;
uniform sampler2D uS;uniform sampler2D uV;uniform sampler2D uB1;uniform sampler2D uB2;uniform sampler2D uB3;uniform sampler2D uB4;uniform sampler2D uCab;uniform sampler2D uCabM;uniform sampler2D uWh;uniform sampler2D uWhM;uniform sampler2D uLed;uniform sampler2D uNz;
uniform vec2 uRes;uniform vec2 uVan;uniform float uMB;uniform float uExp;uniform float uT;uniform float uFlash;uniform float uFade;uniform float uVig;uniform float uPre;
uniform vec4 uWip;uniform float uSnowR;uniform vec4 uSplat;uniform vec2 uCabO;uniform vec3 uCabL;uniform float uWhA;uniform float uHasCab;uniform float uSweep;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float wiped(vec2 g,vec2 pv,out float blade){vec2 v=g-pv;float r=length(v),ph=atan(v.y,v.x);float ta=2.93,tb=.78;blade=0.;
  float f=clamp((ta-ph)/(ta-tb),0.,1.);float T=uWip.y,T1=uWip.z,p=uWip.x;float u=acos(1.-2.*f)/3.14159;
  float ts=min(mod(p-u*T1,T),mod(p-(2.-u)*T1,T));
  float an=ta-(ta-tb)*uWip.w;vec2 bd=vec2(cos(an),sin(an));float along=dot(v,bd);float off=abs(dot(v,vec2(-bd.y,bd.x)));float mv=uWip.x<2.*T1?sin(3.14159*mod(uWip.x,T1)/T1)*.012*along:0.;
  blade=(1.-smoothstep(.008,.014+mv,off))*smoothstep(.2,.22,along)*(1.-smoothstep(.83,.84,along))*.96+(1.-smoothstep(.003,.008+mv*.5,off))*step(0.,along)*(1.-smoothstep(.5,.52,along))*.9;blade=min(blade,.97);
  if(r<.2||r>.84||ph>ta||ph<tb)return 99.;return ts;}
void main(){float asp=uRes.x/uRes.y;vec2 d=uv-uVan;float r2=dot(d,d);vec3 c=vec3(0.);float k=uMB*min(r2*3.,1.)*.011;float jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  for(int i=0;i<5;i++)c+=texture(uS,uv-d*k*(float(i)+jt-.5)).rgb;c*=.2;
  c+=texture(uV,uv).rgb;vec3 b2=texture(uB2,uv).rgb,b3=texture(uB3,uv).rgb,b4=texture(uB4,uv).rgb;
  c+=b2*.22+b3*.2+b4*.25;
  // rutan: snön som fastnar, torkarna som sveper undan den
  vec2 cuv=(uv-.5)*vec2(min(1.,asp/1.7778),min(1.,1.7778/asp))/1.09+.5+uCabO;
  vec2 g=vec2((cuv.x-.5)*1.7778,cuv.y);float bl1,bl2;float ts=min(wiped(g,vec2(-.40,.06),bl1),wiped(g,vec2(.36,.06),bl2));
  float acc=clamp(ts*uSnowR,0.,1.);float un=step(50.,ts);
  float fl=texture(uNz,g*9.3+vec2(.1,.7)).r*.55+texture(uNz,g*23.+.3).g*.45;float sn=smoothstep(.98-acc*.3,1.06-acc*.26,fl)*(1.-un);
  vec3 soft=texture(uB1,uv).rgb;vec3 gl=(b3+b4*1.5)*1.1+vec3(.014,.015,.018)*uPre;
  c=mix(c,soft+gl*.25,sn*.7);
  c=mix(c,soft+gl*.4,un*.5);
  float spl=uSplat.z*(1.-smoothstep(.0,uSplat.w,length(g-uSplat.xy)+.05*texture(uNz,g*3.).r-.03));c*=1.-.97*spl;
  c*=1.-max(bl1,bl2);
  c=c/uPre*uExp;c=aces(c);c=pow(c,vec3(.4545));{float l=dot(c,vec3(.3,.59,.11));c=mix(c*vec3(.9,.97,1.1)+vec3(0.,.002,.006),c*vec3(1.05,1.,.9),smoothstep(.02,.65,l));}
  // hytten
  if(uHasCab>.5){vec2 cv2=vec2(cuv.x,1.-cuv.y);float m=1.-texture(uCabM,cv2).r;vec3 cab=texture(uCab,cv2,.4).rgb;float lumc=max(cab.r,max(cab.g,cab.b));
    float sw=exp(-pow((cuv.x-uSweep)*2.2,2.));vec3 lit=cab*(.62+uCabL*(.5+1.6*sw)*(1.-smoothstep(.25,.7,lumc)));
    if(cuv.x<0.||cuv.x>1.||cuv.y<0.||cuv.y>1.){m=1.;lit=vec3(0.);}
    c=mix(c,lit,m);
    vec4 led=texture(uLed,(cuv-vec2(.4036,.0856))/vec2(.2018,.1157));if(cuv.x>.4036&&cuv.x<.6054&&cuv.y>.0856&&cuv.y<.2013)c=c*(1.-led.a)+led.rgb;
    vec2 wq=vec2((cuv.x-.5)*1.7778,cuv.y+.03)/vec2(.31,.30);float ca=cos(uWhA),sa=sin(uWhA);vec2 wr=vec2(wq.x*ca-wq.y*sa,wq.x*sa+wq.y*ca)*.482+.5;
    if(wr.x>0.&&wr.x<1.&&wr.y>0.&&wr.y<1.){wr.y=1.-wr.y;float wm=texture(uWhM,wr).r;vec3 wc=texture(uWh,wr).rgb;c=mix(c,wc*(.5+uCabL*1.2),wm);}
  }else{float dz=1.-smoothstep(.14,.2,uv.y)+smoothstep(.93,.97,uv.y);c*=1.-clamp(dz,0.,1.);}
  float vg=1.-uVig*smoothstep(.25,1.1,length((uv-.5)*vec2(1.25,1.6)));c*=vg;
  float gr=fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453);c+=(gr-.5)*.035*(1.-.5*max(c.r,c.g));
  c=mix(c,vec3(1.,.98,.94),clamp(uFlash,0.,1.));c*=1.-clamp(uFade,0.,1.);o=vec4(c,1.);}`;

export async function startBuss(o={}){const EL=o.mode==='ellen',line=o.mode==='linje',stop=640;
  const cv=document.createElement('canvas');
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.debug});
  // Reservbussen saknar hållplatsen på Skutberget. Låt spelaren välja att åka med.
  if(!gl&&line)return {result:'saknas'};
  if(!gl){const m=await import('./buss0.js?v=220');return m.startBuss(o);}
  const [iCab,iCabM,iWh,iWhM,iG1,iG2,iTa,iBr]=await Promise.all(['hytt.jpg','hytt_m.jpg','ratt.jpg','ratt_m.jpg','gran1.jpg','gran2.jpg','tall1.jpg','bryn.jpg'].map(f=>load('img/buss/'+f)));
  return new Promise(done=>{
  const box=document.createElement('div');box.id='buss';box.innerHTML='<p id="bussSub"></p><p id="bussKeys"></p><button id="bussOff" type="button">Kliv av</button>';box.prepend(cv);document.body.append(box);
  const sub=box.querySelector('#bussSub'),keys=box.querySelector('#bussKeys');sub.style.bottom='27vh';
  const hint=()=>{const pad=[...(navigator.getGamepads?.()||[])].some(p=>p&&p.connected);
    keys.textContent=pad?'Vänster spak styr · RT gas · LT broms · höger spak ser dig om · Y helljus · B kliv av'+(EL?' · stanna där det lyser':'')
      :o.touch?'Dra i sidled för att styra · ett andra finger bromsar'+(EL?' · stanna där det lyser':''):'A D styr · W gas · S broms · F helljus · Esc kliv av'+(EL?' · stanna där det lyser':'');};hint();addEventListener('gamepadconnected',hint);

  // ---------- grafikens grund ----------
  const HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');
  const ANISO=gl.getExtension('EXT_texture_filter_anisotropic');const PRE=HDR?1:.1;
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('buss: '+gl.getShaderInfoLog(s));return s;};
  const prog=(vs,fs,attrs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('buss: '+gl.getProgramInfoLog(p));const u={};return {p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))};};
  const tex=(img,o2={})=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(img)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([o2.v??255,o2.v??255,o2.v??255,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o2.nomip?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const w=o2.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,o2.repS?gl.MIRRORED_REPEAT:w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    if(!o2.nomip)gl.generateMipmap(gl.TEXTURE_2D);if(ANISO&&o2.an)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;};
  // brus: tre mjuka lager och ett vitt, sömlöst
  const tNz=(()=>{const N=512,d=new Uint8Array(N*N*4);const fb=(sd)=>{const a=new Float32Array(N*N);let amp=1,tot=0;for(let oc=0,P=8;oc<5;oc++,P*=2,amp*=.55){tot+=amp;const c=N/P;
      const h=(x,y)=>rnd(((x%P)+P)%P+(((y%P)+P)%P)*131.7,sd+oc*7);for(let y=0;y<N;y++){const fy=y/c,iy=Math.floor(fy),ty=fy-iy,sy=ty*ty*(3-2*ty);for(let x=0;x<N;x++){const fx=x/c,ix=Math.floor(fx),tx=fx-ix,sx=tx*tx*(3-2*tx);
        a[y*N+x]+=amp*lerp(lerp(h(ix,iy),h(ix+1,iy),sx),lerp(h(ix,iy+1),h(ix+1,iy+1),sx),sy);}}}
      for(let i=0;i<a.length;i++)a[i]/=tot;return a;};
    const r=fb(1),g2=fb(2),b=fb(3);for(let i=0;i<N*N;i++){d[i*4]=clamp((r[i]-.5)*1.9+.5,0,1)*255;d[i*4+1]=clamp((g2[i]-.5)*1.9+.5,0,1)*255;d[i*4+2]=clamp((b[i]-.5)*1.9+.5,0,1)*255;d[i*4+3]=Math.random()*255;}
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(ANISO)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;})();
  const tWhite=tex(null),tBlack=tex(null,{v:0});
  const TREES=[[iG1,.5],[iG2,.62],[iTa,.52]].map(([im,as])=>({t:im?tex(im):tWhite,as:im?im.width/im.height:as,ok:!!im}));
  const tBryn=iBr?tex(iBr,{repS:1}):tBlack,tCab=iCab?tex(iCab):tBlack,tCabM=iCabM?tex(iCabM,{nomip:1}):tBlack,tWh=iWh?tex(iWh):tBlack,tWhM=iWhM?tex(iWhM,{nomip:1}):tBlack;
  const HASCAB=iCab&&iCabM?1:0;
  // instrumenten: visare och lysdioder ritas på en liten duk som läggs över fotografiet
  const ledC=document.createElement('canvas');ledC.width=620;ledC.height=200;const lg=ledC.getContext('2d');const tLed=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tLed);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);

  const P_G=prog(GROUND_VS,GROUND_FS,['aP','aN','aSX','aR']),P_O=prog(OBJ_VS,OBJ_FS,['aP','aUV','aC']),P_S=prog(SPR_VS,SPR_FS,['aP','aOff','aC','aK']),P_N=prog(SNOW_VS,SNOW_FS,['aQ','aS']),
    P_V=prog(FS_VS,VOL_FS,['aP']),P_D=prog(FS_VS,DOWN_FS,['aP']),P_B=prog(FS_VS,BLUR_FS,['aP']),P_C=prog(FS_VS,COMP_FS,['aP']);
  const buf=(data,dyn)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b;};
  const vao=(b,sizes,stride)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);let off=0;sizes.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,off*4);off+=n;});return v;};
  // marken
  const gArr=new Float32Array(NN*NX*10),gBuf=buf(gArr,1),gVao=vao(gBuf,[3,3,2,2],10);
  const gIdx=new Uint16Array((NN-1)*(NX-1)*6);{let n=0;for(let k=0;k<NN-1;k++)for(let j=0;j<NX-1;j++){const a=k*NX+j,b=a+1,c=a+NX,d=c+1;gIdx[n++]=a;gIdx[n++]=c;gIdx[n++]=b;gIdx[n++]=b;gIdx[n++]=c;gIdx[n++]=d;}}
  const gIb=gl.createBuffer();gl.bindVertexArray(gVao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gIb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,gIdx,gl.STATIC_DRAW);
  // föremål (träd, stolpar) per bild, och ljuspunkter
  const OB=[0,1,2,3,4].map(()=>{const a=new Float32Array(700*6*9),b=buf(a,1);return {a,b,v:vao(b,[3,2,4],9),n:0};});
  const dkArr=new Float32Array(6*9),dkBuf=buf(dkArr,1),dkVao=vao(dkBuf,[3,2,4],9);
  const sArr=new Float32Array(260*6*11),sBuf=buf(sArr,1),sVao=vao(sBuf,[3,2,4,2],11);let sN=0;
  // snön
  const NSNOW=o.touch?3500:9000;const nVao=gl.createVertexArray();gl.bindVertexArray(nVao);buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  {const a=new Float32Array(NSNOW*4);for(let i=0;i<a.length;i++)a[i]=Math.random();buf(a);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(1,1);}
  const fVao=gl.createVertexArray();gl.bindVertexArray(fVao);buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  // ritytor
  let W=0,H=0,RW2=0,RH2=0,scale=1,T_S=null,T_V=null,T_B=[];
  const target=(w,h,depth)=>{const t={w,h,fb:gl.createFramebuffer(),tx:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,t.tx);
    if(HDR)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tx,0);
    if(depth){t.dp=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t.dp);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t.dp,0);}
    return t;};
  const kill=t=>{if(!t)return;gl.deleteFramebuffer(t.fb);gl.deleteTexture(t.tx);if(t.dp)gl.deleteTexture(t.dp);};
  const fit=()=>{W=innerWidth;H=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.5);let w=Math.round(W*dpr*scale),h=Math.round(H*dpr*scale);if(w>2560){h=Math.round(h*2560/w);w=2560;}w=Math.max(320,w&~1);h=Math.max(180,h&~1);
    if(w===RW2&&h===RH2)return;RW2=w;RH2=h;cv.width=w;cv.height=h;cv.style.width=W+'px';cv.style.height=H+'px';
    kill(T_S);kill(T_V);T_B.forEach(kill);T_S=target(w,h,true);T_V=target(w>>1,h>>1);T_B=[];for(let i=1;i<=4;i++){T_B.push(target(Math.max(8,w>>i),Math.max(8,h>>i)),target(Math.max(8,w>>i),Math.max(8,h>>i)));}};
  fit();addEventListener('resize',fit);

  // ---------- läget ----------
  const st={s:0,d:LANE,psi:0,u:0,vy:0,r:0,delta:0,ax:0,ayl:0,thr:0,brk:0,gear:0,rpm:600,shift:0,air:8.6,abs:0,lock:0,spin:0,
    roll:0,rollV:0,pitch:0,pitchV:0,heave:0,heaveV:0,head:[0,0,0],headV:[0,0,0],look:0,lookY:0,
    t:0,fade:1,fadeT:0,over:null,why:'',said:{},shake:0,flash:0,dark:0,endT:0,iceDir:1,ice:[1e9,1e9],iceK:0,
    ev:null,evN:0,next:6,fear:0,got:0,ei:0,glows:[],squeeze:0,stuck:0,stuckT:0,go:0,high:0,sEnd:1e9,cars:[],amb:0,
    wipP:0,splat:[0,0,0,.1],cloud:0,exp:1,glare:0,stop:0,beat:0,bump:0,z:0,x:0,v:0};
  const ORD=(()=>{const a=['skugga','is','mote','small','mote','skugga'];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return ['mote',...a.slice(0,4+Math.floor(Math.random()*2)),'slut'];})();
  const K={};let touchX=null,touches=0,raf=0,last=performance.now(),subT=0,padPrev={},rumT=0;

  // ---------- ljudet ----------
  let ac=null,mast=null,cab=null,nbuf=null,engO=[],engF=null,engG=null,clatG=null,clatL=null,whineO=null,whineG=null,turboO=null,turboG=null,tyreF=null,tyreG=null,crunchS=null,crunchG=null,windG=null,windF=null,
    scrG=null,scrF=null,scrO=null,scrP=null,droneG=null,ratG=null,absG=null,wipG=null;
  try{ac=new (window.AudioContext||window.webkitAudioContext)();
    const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.2;lim.connect(ac.destination);
    mast=ac.createGain();mast.gain.value=o.muted?0:(EL?.75:1.1);mast.connect(lim);
    // hytten: allt mekaniskt går genom ett litet rum
    cab=ac.createGain();cab.gain.value=1;cab.connect(mast);{const cvn=ac.createConvolver(),n=Math.floor(ac.sampleRate*.22),ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}cvn.buffer=ir;const wg=ac.createGain();wg.gain.value=.28;cab.connect(cvn);cvn.connect(wg);wg.connect(mast);}
    const len=ac.sampleRate*2;nbuf=ac.createBuffer(1,len,ac.sampleRate);{const a=nbuf.getChannelData(0);for(let i=0;i<len;i++)a[i]=Math.random()*2-1;}
    const noise=()=>{const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;n.start(0,Math.random());return n;};
    // dieseln: en hel arbetscykel som vågform (sex tändningar, lite ojämna), två stämmor en aning isär
    {const N=64,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++){im[n]=n%6===0?1/Math.pow(n/6,.85):n%3===0?.3/(n/3):.1*rnd(n,4)/Math.sqrt(n);re[n]=im[n]*(rnd(n,5)-.5);}
      const pw=ac.createPeriodicWave(re,im);engF=ac.createBiquadFilter();engF.type='lowpass';engF.frequency.value=260;engF.Q.value=.8;engG=ac.createGain();engG.gain.value=0;
      const body=ac.createBiquadFilter();body.type='peaking';body.frequency.value=118;body.Q.value=2.2;body.gain.value=7;engF.connect(body);body.connect(engG);engG.connect(cab);
      engO=[1,1.004].map((m,i)=>{const os=ac.createOscillator();os.setPeriodicWave(pw);os.frequency.value=5*m;const q=ac.createGain();q.gain.value=i?.5:.8;os.connect(q);q.connect(engF);os.start();os._m=m;return os;});
      // knattret: brus som hackas i tändningarnas takt
      clatG=ac.createGain();clatG.gain.value=0;const cf=ac.createBiquadFilter();cf.type='bandpass';cf.frequency.value=820;cf.Q.value=.8;const cm=ac.createGain();cm.gain.value=.5;clatL=ac.createOscillator();clatL.type='sawtooth';clatL.frequency.value=30;const cl=ac.createGain();cl.gain.value=.5;clatL.connect(cl);cl.connect(cm.gain);clatL.start();
      noise().connect(cf);cf.connect(cm);cm.connect(clatG);clatG.connect(cab);}
    // växellådans och bakaxelns sång, turbons vissling
    whineO=ac.createOscillator();whineO.type='triangle';whineG=ac.createGain();whineG.gain.value=0;whineO.connect(whineG);whineG.connect(cab);whineO.start();
    turboO=ac.createOscillator();turboO.type='sine';turboG=ac.createGain();turboG.gain.value=0;turboO.connect(turboG);turboG.connect(cab);turboO.start();
    // däcken: dovt rull, och snön som knarrar när det går sakta
    tyreF=ac.createBiquadFilter();tyreF.type='lowpass';tyreF.frequency.value=200;tyreG=ac.createGain();tyreG.gain.value=0;noise().connect(tyreF);tyreF.connect(tyreG);tyreG.connect(cab);
    {const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);let e=0,lp=0;for(let i=0;i<n;i++){if(Math.random()<.0016)e=.4+Math.random()*.6;e*=.9991;const w=(Math.random()*2-1)*e;lp+=(w-lp)*.45;a[i]=w-lp*.8;}
      crunchS=ac.createBufferSource();crunchS.buffer=b;crunchS.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.9;crunchG=ac.createGain();crunchG.gain.value=0;crunchS.connect(f);f.connect(crunchG);crunchG.connect(cab);crunchS.start();}
    windF=ac.createBiquadFilter();windF.type='bandpass';windF.frequency.value=480;windF.Q.value=.5;windG=ac.createGain();windG.gain.value=0;noise().connect(windF);windF.connect(windG);windG.connect(mast);
    // skramlet i stänger och luckor
    {const n=ac.sampleRate*4,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);let e=0,ph=0,f=.5;for(let i=0;i<n;i++){if(Math.random()<.0005){e=.3+Math.random()*.7;f=.25+Math.random()*.5;}e*=.9985;ph+=f;a[i]=Math.sin(ph)*e*.6+(Math.random()*2-1)*e*.25;}
      const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f2=ac.createBiquadFilter();f2.type='highpass';f2.frequency.value=1400;ratG=ac.createGain();ratG.gain.value=0;s.connect(f2);f2.connect(ratG);ratG.connect(cab);s.start();}
    // däcken som skriker
    scrG=ac.createGain();scrG.gain.value=0;scrP=ac.createStereoPanner?ac.createStereoPanner():null;if(scrP){scrG.connect(scrP);scrP.connect(mast);}else scrG.connect(mast);
    {scrF=ac.createBiquadFilter();scrF.type='bandpass';scrF.frequency.value=1300;scrF.Q.value=3;noise().connect(scrF);scrF.connect(scrG);
      scrO=ac.createOscillator();scrO.type='sawtooth';scrO.frequency.value=700;const og=ac.createGain();og.gain.value=.05;const of=ac.createBiquadFilter();of.type='bandpass';of.frequency.value=900;of.Q.value=4;scrO.connect(of);of.connect(og);og.connect(scrG);scrO.start();}
    droneG=ac.createGain();droneG.gain.value=0;for(const f of [41,43.5,61.7]){const os=ac.createOscillator();os.type='sine';os.frequency.value=f;os.connect(droneG);os.start();}droneG.connect(mast);
    absG=ac.createGain();absG.gain.value=0;{const os=ac.createOscillator();os.type='square';os.frequency.value=11;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=160;const car=ac.createOscillator();car.type='sawtooth';car.frequency.value=64;const am=ac.createGain();am.gain.value=0;os.connect(am.gain);car.connect(am);am.connect(f);f.connect(absG);absG.connect(cab);os.start();car.start();}
  }catch{}
  const detachSound=followVisibility(ac);
  const T=()=>ac.currentTime;
  const out=(pan,dst)=>{const d=dst||mast;if(!pan||!ac.createStereoPanner)return d;const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(d);return p;};
  const tone=(f,d,v=.2,type='sine',f2,pan=0,dst)=>{if(!ac)return;const t=T(),os=ac.createOscillator(),q=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.linearRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(out(pan,dst));os.start(t);os.stop(t+d+.05);};
  const hiss=(d,v=.2,f=1200,pan=0,Q=1,dst,ty='bandpass')=>{if(!ac)return;const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;const bp=ac.createBiquadFilter();bp.type=ty;bp.frequency.value=f;bp.Q.value=Q;const q=ac.createGain(),t=T();q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(bp);bp.connect(q);q.connect(out(pan,dst));n.start(t,Math.random());n.stop(t+d+.05);};
  const pssh=(v=.5,d=.55)=>{hiss(d,v,5200,-.2,.6,cab,'highpass');tone(210,.07,v*.5,'square',90,-.2,cab);};       // tryckluft
  const thunk=(v=.5,pan=0)=>{tone(74,.16,v,'sine',38,pan,cab);hiss(.05,v*.5,700,pan,1,cab);};
  const ding=()=>{tone(1568,1.1,.16,'sine',0,.5,cab);setTimeout(()=>tone(1175,1.5,.16,'sine',0,.5,cab),420);};
  let beatT=0;const beat=()=>{if(!ac)return;st.beat=1;for(const [dt,v] of [[0,.5],[.16,.32]]){const t=T()+dt,os=ac.createOscillator(),q=ac.createGain();os.frequency.setValueAtTime(62,t);os.frequency.exponentialRampToValueAtTime(34,t+.16);q.gain.setValueAtTime(v*(.5+.7*st.fear),t);q.gain.exponentialRampToValueAtTime(.001,t+.22);os.connect(q);q.connect(mast);os.start(t);os.stop(t+.25);}};
  // mötande: signalhorn och motor, med tonhöjden som faller när det far förbi
  const carSnd=(c,horn)=>{if(!ac)return;const t=T(),q=ac.createGain();q.gain.value=0;const p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){q.connect(p);p.connect(mast);}else q.connect(mast);
    const os=(horn?[392,494]:[58,87]).map(f=>{const x=ac.createOscillator();x.type='sawtooth';x.frequency.value=f;x._f=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=horn?2600:420;x.connect(lp);lp.connect(q);x.start(t);return x;});
    const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;const nf=ac.createBiquadFilter();nf.type='bandpass';nf.frequency.value=600;nf.Q.value=.6;const ng=ac.createGain();ng.gain.value=horn?.25:.9;n.connect(nf);nf.connect(ng);ng.connect(q);n.start(t);c.snd={q,os,p,n,horn};};
  const carSndOff=c=>{if(!c.snd)return;const t=T();c.snd.q.gain.cancelScheduledValues(t);c.snd.q.gain.setTargetAtTime(0,t,.25);for(const x of c.snd.os)x.stop(t+1.5);c.snd.n.stop(t+1.5);c.snd=null;};
  const hornMe=()=>{if(!ac)return;for(const f of [311,370]){const t=T(),x=ac.createOscillator(),q=ac.createGain(),lp=ac.createBiquadFilter();x.type='sawtooth';x.frequency.value=f;lp.type='lowpass';lp.frequency.value=1700;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.2,t+.04);q.gain.setTargetAtTime(0,t+.5,.07);x.connect(lp);lp.connect(q);q.connect(mast);x.start(t);x.stop(t+1);}};
  const skri=(pan=0,vol=.3,dur=3.2)=>{if(!ac)return;const t=T(),q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vol,t+.12);q.gain.setValueAtTime(vol,t+dur*.45);q.gain.exponentialRampToValueAtTime(.001,t+dur);const p=out(pan);q.connect(p);
    const dl=ac.createDelay(1);dl.delayTime.value=.27;const fb=ac.createGain();fb.gain.value=.45;q.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(p);
    for(const [mul,fq,Q] of [[1,1150,7],[1.007,2700,9],[.5,820,5],[2.01,3400,12]]){const os=ac.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(600*mul,t);os.frequency.linearRampToValueAtTime(1080*mul,t+dur*.16);os.frequency.linearRampToValueAtTime(990*mul,t+dur*.5);os.frequency.exponentialRampToValueAtTime(360*mul,t+dur);
      const lf=ac.createOscillator();lf.frequency.value=6.8;const lg2=ac.createGain();lg2.gain.value=16*mul;lf.connect(lg2);lg2.connect(os.frequency);lf.start(t);lf.stop(t+dur);
      const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=fq;bf.Q.value=Q;os.connect(bf);bf.connect(q);os.start(t);os.stop(t+dur);}};
  const andas=(pan,vol=.3)=>{if(!ac)return;const t=T(),n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(700,t);bp.frequency.linearRampToValueAtTime(1500,t+.9);bp.frequency.linearRampToValueAtTime(500,t+2.1);bp.Q.value=1.2;
    const q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vol,t+.7);q.gain.linearRampToValueAtTime(.02,t+1.1);q.gain.linearRampToValueAtTime(vol*.8,t+1.8);q.gain.exponentialRampToValueAtTime(.001,t+2.6);n.connect(bp);bp.connect(q);q.connect(out(pan));n.start(t);n.stop(t+2.7);};
  const knack=(pan=0)=>{for(let i=0;i<3;i++)setTimeout(()=>{tone(95,.22,.6,'sine',48,pan,cab);hiss(.06,.35,900,pan,1,cab);},i*230);};
  const smallLjud=()=>{tone(70,.9,.9,'square',30);tone(160,.2,.7,'sawtooth',45);hiss(.5,.9,300);hiss(.22,.7,5200,0,2);setTimeout(()=>hiss(1.4,.4,3800,0,2),70);setTimeout(()=>hiss(.8,.25,7000,0,3),230);};
  const say=(txt,sec=5)=>{sub.textContent=txt;sub.classList.add('in');subT=sec;if(/«/.test(txt))hiss(1.2,.2,1800,0,3);};
  const rumble=(weak,strong,ms=90,trig=0)=>{const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);const va=gp&&gp.vibrationActuator;if(!va||!va.playEffect)return;
    try{va.playEffect('dual-rumble',{duration:ms,weakMagnitude:clamp(weak,0,1),strongMagnitude:clamp(strong,0,1)});if(trig>0&&va.effects&&va.effects.includes('trigger-rumble'))va.playEffect('trigger-rumble',{duration:ms,leftTrigger:clamp(trig,0,1),rightTrigger:0});}catch{}};

  // ---------- styrning ----------
  const kd=e=>{if(session.paused||e.code==="KeyP")return;const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();finish('klev');return;}if(!K[k]){if(k==='f')st.high=st.high?0:1;if(k==='t')hornMe();}K[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();e.stopPropagation();};
  const ku=e=>{K[e.key.toLowerCase()]=false;e.stopPropagation();};
  addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const pd=e=>{if(e.target.id==='bussOff'||e.pointerType==='mouse')return;e.preventDefault();touches++;if(touches===1)touchX=e.clientX;};
  const pm=e=>{if(e.pointerType!=='mouse'&&touchX!=null&&touches===1)touchX=e.clientX;};
  const pu=e=>{if(e.pointerType==='mouse')return;touches=Math.max(0,touches-1);if(!touches)touchX=null;};
  box.addEventListener('pointerdown',pd);box.addEventListener('pointermove',pm);box.addEventListener('pointerup',pu);box.addEventListener('pointercancel',pu);box.addEventListener('contextmenu',e=>e.preventDefault());
  box.querySelector('#bussOff').addEventListener('click',()=>finish('klev'));
  const dz=(v,d=.12)=>Math.abs(v)<d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);
  function input(){let brk=K.s||K.arrowdown||K[' ']?1:0,thr=K.w||K.arrowup?1:0,sx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),lx=0,ly=0,ana=0;
    const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);
    if(gp){const ax=dz(gp.axes[0]||0);if(ax){sx=Math.sign(ax)*Math.pow(Math.abs(ax),1.6);ana=1;}thr=Math.max(thr,gp.buttons[7]?.value||0);brk=Math.max(brk,gp.buttons[6]?.value||0,gp.buttons[0]?.pressed?1:0);lx=dz(gp.axes[2]||0,.18);ly=dz(gp.axes[3]||0,.18);
      const b=i=>gp.buttons[i]?.pressed,edge=i=>{const v=b(i),e=v&&!padPrev[i];padPrev[i]=v;return e;};if(edge(3))st.high=st.high?0:1;if(edge(2))hornMe();if(b(1)&&(o.practice||st.t>1.5))finish('klev');}
    if(touchX!=null){sx=clamp((touchX-W/2)/(W*.28),-1,1);ana=1;if(touches>=2)brk=1;}
    return {brk,thr,sx,lx,ly,ana};}
  function finish(r,why=''){if(st.over)return;st.over=r;st.why=why;st.endT=r==='klev'?.9:5.4;st.cars.forEach(carSndOff);
    if(scrG)scrG.gain.setTargetAtTime(0,T(),.05);if(droneG)droneG.gain.setTargetAtTime(0,T(),.3);if(absG)absG.gain.setTargetAtTime(0,T(),.05);
    if(r==='klev'){st.fadeT=1;return;}
    if(r==='framme'){st.fadeT=1;pssh(.5,.8);say(line?'”Skutberget. Sista hållplatsen.” Du har inte rört mikrofonen.':'Lyktorna på Järnvägsgatan kommer emot dig ur mörkret. Bussen stannar av sig själv.',5);return;}
    if(line&&r==='slutet'){st.fadeT=1;say('Du passerar hållplatsen. Någon drar i stoppsnöret bakom dig.',4);return;}
    // katastrofen: vitt, sedan svart, sedan bara det som ringer i öronen
    st.dark=9;st.shake=1;st.flash=1;smallLjud();rumble(1,1,700);if(engG){engG.gain.setTargetAtTime(0,T()+.25,.05);clatG.gain.setTargetAtTime(0,T()+.25,.05);tyreG.gain.setTargetAtTime(0,T()+.2,.05);whineG.gain.setTargetAtTime(0,T(),.05);turboG.gain.setTargetAtTime(0,T(),.05);windG.gain.setTargetAtTime(0,T()+.2,.1);ratG.gain.setTargetAtTime(0,T()+.3,.2);}
    setTimeout(()=>{tone(4100,3.6,.12,'sine');tone(4160,3.6,.07,'sine');},350);
    setTimeout(()=>say(r==='slutet'?'Vägen tar slut. Det finns ingen skylt. Det finns ingenting.':why==='mote'?'Lyktorna fyller hela rutan. Du hinner tänka att ingen sitter bakom dem.':why==='skugga'?'Det stod kvar. Du körde rakt in i det, och det var inte luft.':why==='is'?'Hjulen släpper. Bussen glider, långsamt och tyst, ut i det svarta.':'Kanten ger efter under hjulen. Sedan finns ingen väg.',4.4),900);}
  function close(){session.close();detachSound();cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('resize',fit);removeEventListener('gamepadconnected',hint);try{mast.gain.setTargetAtTime(0,T(),.15);setTimeout(()=>ac&&ac.close(),700);}catch{}
    try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}box.remove();done({result:st.over,why:st.why,got:st.got,dist:Math.round(st.s)});}

  // ---------- körmodellen ----------
  const pac=(a,B)=>Math.sin(1.5*Math.atan(B*a));
  function phys(h,I){const P=st,u=Math.max(P.u,0),ue=Math.max(u,2);
    const onIce=P.s>P.ice[0]&&P.s<P.ice[1],soft=Math.abs(P.d)>2.5?sstep(2.5,3.3,Math.abs(P.d)):0;P.iceK+=((onIce?1:0)-P.iceK)*Math.min(1,h*8);
    const mu=lerp(lerp(.44,.3,soft),.12,P.iceK);
    // gas, broms, växellåda
    let thr=P.thr,brk=P.brk;if(P.over){thr=0;brk=1;}
    const wr=u/RW_,mech=wr*GEAR[P.gear]*FINAL*9.549;
    if(P.shift>0)P.shift-=h;else{const up=lerp(1250,1950,thr),dn=lerp(820,1150,thr);if(mech>up&&P.gear<5){P.gear++;P.shift=.42;P.shiftD=1;}else if(mech<dn&&P.gear>0){P.gear--;P.shift=.34;P.shiftD=-1;}}
    const tq=P.shift>0?.12+.88*Math.abs(P.shift/.42*2-1):1;
    const Fzf0=M*G*BR/WB,Fzr0=M*G*AF/WB,dF=M*P.ax*HCG/WB,Fzf=Math.max(2e4,Fzf0-dF),Fzr=Math.max(2e4,Fzr0+dF);
    let Fd=thr*tq*Math.min(250000/Math.max(u,3.2),[62000,40000,30000,21000,15000,13000][P.gear]);if(thr<.03&&u>1)Fd=-M*(.25+.02*u)*(P.gear<3?1.4:1);
    const capR=mu*Fzr,capF=mu*Fzf;P.spin=0;if(Fd>capR*.85){P.spin=clamp((Fd-capR*.85)/(capR*.4),0,1);Fd=capR*.85;}
    const airK=EL?1:clamp((P.air-2.2)/3.2,0.12,1);let Fb=brk*M*5.6*airK,FbF=Fb*.58,FbR=Fb*.42;P.abs=0;P.lock=Math.max(0,P.lock-h*2.5);
    let latF=1,latR=1;
    if(FbF>capF*.9){if(P.iceK>.5&&!EL){FbF=capF*.85;P.lock=Math.min(1,P.lock+h*6);}else{FbF=capF*.82;P.abs=1;latF=.6;}}
    if(FbR>capR*.9){FbR=capR*.8;latR=.65;P.abs=Math.max(P.abs,P.iceK>.5&&!EL?0:1);}
    if(u<.3&&brk>.05){FbF=FbR=0;P.u=Math.max(0,P.u-h*3*brk);}
    latF*=Math.sqrt(Math.max(.02,1-Math.pow(FbF/capF,2)))*(1-.92*P.lock);latR*=Math.sqrt(Math.max(.04,1-Math.pow((Math.abs(Fd)+FbR)/(capR*1.02),2)))*(1-.45*P.spin);
    // däcken
    const af=P.delta-Math.atan2(P.vy+AF*P.r,ue),ar=-Math.atan2(P.vy-BR*P.r,ue);
    const ls=clamp(u/3,0,1),FyF=capF*latF*pac(af,10.5)*ls,FyR=capR*latR*pac(ar,12.5)*ls;P.slipF=Math.abs(af);P.slipR=Math.abs(ar);
    const drag=M*(.013*G+soft*1.4)+3.1*u*u,slope=(hgt(P.s+3)-hgt(P.s-3))/6;
    const Fx=Fd-FbF-FbR-(u>.05?drag:0)-FyF*Math.sin(P.delta)-M*G*slope;
    let Mz=0;if(P.iceK>.4&&!EL&&thr>.5)Mz=P.iceDir*M*1.05*P.iceK*(.6+.4*Math.sin(P.t*1.7));   // delad friktion under full gas: bakvagnen vill runt
    Mz+=soft*Math.sign(P.d)*M*2.2*ls;
    const ayl=(FyF*Math.cos(P.delta)+FyR)/M;P.ayl=ayl;P.ax=Fx/M;
    P.vy+=(ayl-u*P.r)*h;P.r+=((AF*FyF*Math.cos(P.delta)-BR*FyR+Mz)/IZ)*h;P.u=Math.max(0,P.u+(P.ax+P.vy*P.r)*h);
    if(u<3){const k=(1-ls)*Math.min(1,h*20),rk=u*Math.tan(P.delta)/WB;P.r=lerp(P.r,rk,k);P.vy=lerp(P.vy,rk*BR,k);}
    if(P.u<=0&&brk>0){P.vy=0;P.r=0;}
    const kap=curv(P.s),sd=(P.u*Math.cos(P.psi)-P.vy*Math.sin(P.psi))/(1-kap*P.d);
    P.s+=sd*h;P.d+=(P.u*Math.sin(P.psi)+P.vy*Math.cos(P.psi))*h;P.psi+=(P.r-kap*sd)*h;
    // motorn
    const tc=clamp((u-3.5)/4,0,1),tgt=Math.max(lerp(600+thr*1050,mech,tc),590)+P.spin*900;P.rpm+=(tgt-P.rpm)*Math.min(1,h*(P.shift>0?9:5));
    // karossen: kränger, nickar och gungar
    const sp=(x,v,tg,w,z)=>{const a=w*w*(tg-x)-2*z*w*v;return [x+v*h,v+a*h];};
    [P.roll,P.rollV]=sp(P.roll,P.rollV,-ayl*.013,5.2,.3);[P.pitch,P.pitchV]=sp(P.pitch,P.pitchV,P.ax*.0062,7.5,.36);[P.heave,P.heaveV]=sp(P.heave,P.heaveV,0,9.5,.28);
    // tryckluften
    if(!EL){P.air-=brk*h*(P.stuck?.5:.2);if(!P.stuck)P.air=Math.min(8.6,P.air+h*.25);P.air=Math.max(1.5,P.air);}
  }

  // ---------- det som händer ----------
  const spawnCar=(ds,lane,v,horn)=>{const c={s:st.s+ds,d:lane,v,horn,done:0};st.cars.push(c);carSnd(c,horn);return c;};
  function stepEllen(dt,I){
    if(st.t>1.5&&!st.said.a){st.said.a=1;say('Bussen vet vart den ska. Det är du som bestämmer var den stannar.',6);}
    if(st.s>110&&!st.said.b){st.said.b=1;say('Hans telefon lyser till i snön, långt fram. Stanna där det lyser. Kör inte förbi.',6);}
    while(st.ei<E_POS.length&&st.s>E_POS[st.ei]-110){st.glows.push({s:E_POS[st.ei],x:LANE+2.3+rnd(st.ei,3)*.5});st.ei++;tone(1320,.12,.05);setTimeout(()=>tone(1320,.12,.05),180);}
    for(const ob of st.glows){const d=ob.s-st.s-7;if(ob.done){if(ob.got)ob.fade=Math.min(1,(ob.fade||0)+dt*.45);continue;}
      if(st.u<.9&&d>-4&&d<18){ob.done=1;ob.got=1;st.got++;tone(660,.9,.14);setTimeout(()=>tone(880,1.4,.12),300);say((o.rader&&o.rader[st.got-1])||'En rad till.',7.5);}
      else if(d<-6){ob.done=1;hiss(.4,.2,900);say('Du körde förbi. Den raden är fortfarande tom.',5.5);}}
    st.glows=st.glows.filter(ob=>ob.s-st.s>-30&&!(ob.fade>=1));
    if(Math.abs(st.d)>3.3){st.d=clamp(st.d,-3.3,3.3);st.psi*=.9;st.shake=Math.max(st.shake,.4);}
    if(st.s>=E_END)finish('framme');}
  function nextEvent(){const ty=ORD[st.evN++];if(!ty)return;const e={ty,t:0};st.ev=e;
    if(ty==='mote'){e.car=spawnCar(clamp(st.u*9,150,240),st.d>0?LANE:-LANE,17+6*st.fear,1);if(!st.said.m){st.said.m=1;say('Lyktor. I din fil.',2.6);}}
    else if(ty==='skugga'){e.s=st.s+clamp(st.u*3.9,60,95);e.x=clamp(st.d,-LANE,LANE);skri(Math.random()<.5?-.8:.8,.34,2.6);if(!st.said.k){st.said.k=1;say('Något står i ljuset. Ljuset når inte förbi det.',3);}}
    else if(ty==='is'){st.ice=[st.s+st.u*1.6,st.s+st.u*1.6+st.u*2.9+25];st.iceDir=Math.random()<.5?-1:1;e.in=0;hiss(.5,.3,3200,st.iceDir*.7,4);if(!st.said.i){st.said.i=1;say('Is. Styr emot. Rör inte bromsen.',2.6);}}
    else if(ty==='small'){e.dur=1.9;e.dir=Math.random()<.5?-1:1;tone(110,.35,.95,'square',40);hiss(.3,.9,1800,e.dir*.6,1);st.flash=.5;st.shake=1;st.r+=e.dir*.17;st.vy+=e.dir*.9;st.delta+=e.dir*.04;st.splat=[e.dir*.3+(Math.random()-.5)*.3,.42+Math.random()*.2,1,.13+Math.random()*.06];st.splatT=st.t;rumble(1,1,300);setTimeout(()=>andas(-e.dir*.95,.5),350);if(!st.said.s){st.said.s=1;say('Något slog i rutan. Det sitter kvar.',2.8);}}
    else if(ty==='slut'){st.sEnd=st.s+170;e.w=0;}}
  // Turen till Skutberget går att köra hela vägen. Originalturen har ett annat slut.
  function stepLine(){
    if(Math.abs(st.d)>3.75||Math.abs(st.psi)>.85){finish('diket','kant');return;}
    if(!st.amb&&st.s>30){st.amb=1;spawnCar(300,-LANE,15,0);}
    const left=stop-st.s;
    if(st.t>2&&!st.said.a){st.said.a=1;say('Linje 6 mot Skutberget. Håll till höger. Stanna vid de sista lyktorna.',6);}
    const zone=busStop(left,st.u,st.iceK);
    if(zone==='slow'&&!st.said.b){st.said.b=1;say('Lyktorna. Släpp gasen och bromsa in.',4);}
    if(zone==='slow'&&st.u<.9&&!st.said.early){st.said.early=1;say('Lite längre fram. Rulla långsamt mot lyktorna.',4);}
    if(zone==='hold'&&!st.said.c){st.said.c=1;say('Håll bromsen tills bussen står still.',5);}
    if(zone==='arrive'){finish('framme');return;}
    if(zone==='miss')finish('slutet');
  }
  function stepRobin(dt,I){
    st.fear=clamp(st.evN/ORD.length+(st.ev?.25:0),0,1)*(st.stuck?1:0);
    if(!st.stuck&&(st.s>160||st.t>30)){st.stuck=1;st.next=5.5;say('Gasen sitter fast. Håll i ratten.',3.2);thunk(.6);rumble(.6,.8,200);}
    if(!st.amb&&st.s>30){st.amb=1;spawnCar(300,-LANE,15,0);}
    if(st.stuck)st.stuckT+=dt;
    const edge=Math.abs(st.d);
    if(edge>2.6&&st.u>2){st.shake=Math.max(st.shake,(edge-2.6)*.9);if(Math.random()<dt*14)hiss(.14,.3,280,Math.sign(st.d)*.9,1,cab);}
    if(edge>3.75||Math.abs(st.psi)>.85){finish('diket',st.iceK>.3||st.lock>.3||(st.s-st.ice[1]<40&&st.s>st.ice[0])?'is':'kant');return;}
    const e=st.ev;
    if(e){e.t+=dt;
      if(e.ty==='mote'){const c=e.car;if(c.done){st.ev=null;st.next=lerp(4.2,2,st.fear);}}
      else if(e.ty==='skugga'){const d=e.s-(st.s+6.2);if(d<1.2){if(Math.abs(e.x-st.d)<1.75){finish('krock','skugga');return;}andas(Math.sign(e.x-st.d)*.95,.55);st.ev=null;st.next=lerp(4,1.9,st.fear);}}
      else if(e.ty==='is'){if(st.s>st.ice[1]+8){st.ev=null;st.next=lerp(3.6,2,st.fear);}}
      else if(e.ty==='small'){if(e.t>e.dur){st.ev=null;st.next=lerp(3.4,1.8,st.fear);}}
      else if(e.ty==='slut'){const d=st.sEnd-(st.s+6.2);if(d<105&&!e.w){e.w=1;say('«Sexan. Vägen tar slut. BROMSA.»',3);skri(0,.4,3.4);}if(e.w&&Math.random()<dt*5)tone(880,.08,.12,'square',0,0,cab);if(d<=0){finish('slutet');return;}}}
    else if(st.stuck){st.next-=dt;if(st.next<=0)nextEvent();
      if(Math.random()<dt*.14){const r=Math.random();if(r<.25)knack((Math.random()-.5)*1.2);else if(r<.5)andas(Math.random()<.5?-.95:.95,.4);else if(r<.65)skri((Math.random()-.5)*1.8,.12,2.4);else if(r<.85&&!st.stop){st.stop=5;ding();}else hiss(.6,.3,2200,0,6);}}
    if(st.t>2.3&&!st.said.a){st.said.a=1;say('Dörrarna slår igen bakom dig. Bussen rullar.',3.4);}
    if(st.stuck){beatT-=dt;if(beatT<=0){beatT=lerp(.95,.36,st.fear);beat();}}
    st.squeeze+=(st.fear-st.squeeze)*Math.min(1,dt*.6);}
  function stepCars(dt){for(const c of st.cars){if(c.done)continue;c.s-=c.v*dt;const ds=c.s-st.s,rel=st.u+c.v;
      if(c.snd){const t=T(),dist=Math.max(4,Math.abs(ds-3)),g=clamp(26/dist,0,1);c.snd.q.gain.setTargetAtTime((c.horn?.5:.3)*g*(ds<-25?0:1),t,.06);const dop=1+(ds>3?1:-1)*rel/343*sstep(0,12,Math.abs(ds-3));for(const x of c.snd.os)x.frequency.setTargetAtTime(x._f*dop,t,.05);if(c.snd.p)c.snd.p.pan.setTargetAtTime(clamp((c.d-st.d)/3,-1,1)*(ds<8?1:.5),t,.08);}
      if(!st.over&&ds<9&&ds>-6&&Math.abs(c.d-st.d)<2.25){finish('krock','mote');return;}
      if(ds<4&&!c.pass){c.pass=1;hiss(.7,.75,650,Math.sign(c.d-st.d)*.9);st.shake=Math.max(st.shake,.55);st.cloud=1;st.heaveV+=.25;st.rollV+=Math.sign(st.d-c.d)*.12;rumble(.7,.5,260);}
      if(ds<-60){c.done=1;carSndOff(c);}}
    st.cars=st.cars.filter(c=>!c.done||c===(st.ev&&st.ev.car));}

  let acc=0,wipLast=0;
  function step(dt){const I=input();st.t+=dt;
    // viljan: bussen rullar av sig själv. Robins gas fastnar vid sista lyktan.
    if(!st.go&&st.t>2.1){st.go=1;pssh(.6,.7);}
    if(st.t>.35&&!st.said.door){st.said.door=1;hiss(.5,.3,3800,.6,.7,cab,'highpass');setTimeout(()=>thunk(.7,.6),430);}
    let thr=I.thr,brk=I.brk;
    if(!st.over){
      if(!st.go){thr=0;brk=1;}
      else if(EL||line){const vt=I.thr>.1?15:10.5;thr=Math.max(thr*(st.u<15?1:0),clamp((vt-st.u)*.35,0,.55));if(brk>.05)thr=0;}
      else if(st.stuck){const vm=15+6.5*clamp(st.stuckT/60,0,1);thr=clamp((vm-st.u)*.9+.3,0.25,1);}
      else{thr=Math.max(thr,clamp((9.5-st.u)*.3,0,.45));if(brk>.05)thr=0;}
      if(st.brk>.4&&brk<.1&&st.u<6)pssh(.25,.35);}
    st.thr+=(thr-st.thr)*Math.min(1,dt*(thr>st.thr?5:9));st.brk+=(brk-st.brk)*Math.min(1,dt*12);
    // ratten: farten avgör hur långt och hur fort hjulen får vridas
    const dm=clamp(Math.atan(WB*5.4/Math.max(st.u*st.u,1)),.045,.6),tg=st.over?st.delta:I.sx*dm,rate=dm*(I.ana?4.2:2.6)+.02;
    st.delta+=clamp(tg-st.delta,-rate*dt,rate*dt);
    st.look+=(I.lx*.6-st.look)*Math.min(1,dt*6);st.lookY+=(-I.ly*.3-st.lookY)*Math.min(1,dt*6);
    acc+=dt;const h=1/120;let n=0;const g0=st.gear;while(acc>=h&&n<8){phys(h,I);acc-=h;n++;}if(n===8)acc=0;
    if(st.gear!==g0){thunk(.22);st.pitchV-=.012*(st.gear>g0?1:-1);}
    if(!st.over){if(EL)stepEllen(dt,I);else if(line)stepLine();else stepRobin(dt,I);}
    else{st.endT-=dt;if(st.endT<=0){close();return false;}}
    stepCars(dt);
    // ojämnheter i vägen, skak, bländning
    const rough=(.25+1.6*sstep(2.5,3.4,Math.abs(st.d)))*clamp(st.u/14,0,1.6);
    if(Math.random()<dt*(.5+st.u*.12)){const b=(Math.random()-.3)*rough;st.heaveV+=b*.22;st.pitchV+=(Math.random()-.5)*rough*.02;st.rollV+=(Math.random()-.5)*rough*.03;st.bump=Math.max(st.bump,Math.abs(b));}
    st.bump=Math.max(0,st.bump-dt*3);st.shake=Math.max(0,st.shake-dt*2.2);st.flash=Math.max(0,st.flash-dt*(st.over?1.6:5));st.cloud=Math.max(0,st.cloud-dt*.55);st.stop=Math.max(0,st.stop-dt);st.beat=Math.max(0,st.beat-dt*5);
    if(!st.over||st.over==='framme'||st.over==='klev')st.dark=Math.max(0,st.dark-dt);
    st.fade+=(st.fadeT-st.fade)*Math.min(1,dt*(st.over?.7:1.6));
    if(subT>0){subT-=dt;if(subT<=0)sub.classList.remove('in');}
    // huvudet: följer med i krängningar och inbromsningar, lite efter
    for(const [i,tgv,w] of [[0,-st.ayl*.012,9],[1,st.heave*.5,11],[2,-st.ax*.012,8]]){const a=w*w*(tgv-st.head[i])-2*.5*w*st.headV[i];st.head[i]+=st.headV[i]*dt;st.headV[i]+=a*dt;}
    // torkarna
    st.wipP+=dt;const WT=st.u>12?1.5:2.3;if(st.wipP>=WT)st.wipP-=WT;const ph=st.wipP/.62;if((ph>=1&&wipLast<1)||(wipLast>ph)){thunk(.12,ph>=1?.5:-.5);}wipLast=ph;st.WT=WT;
    if(st.splat[2]>0&&st.t-st.splatT>8)st.splat[2]=Math.max(0,st.splat[2]-dt*.25);
    audio(dt);st.z=st.s;st.x=st.d;st.v=st.u;
    return true;}

  function audio(dt){if(!ac||st.over&&st.over!=='klev'&&st.over!=='framme')return;const t=T(),load=clamp(st.thr*(st.shift>0?.3:1),0,1),rpm=st.rpm,u=st.u;
    const f0=rpm/120;for(const os of engO)os.frequency.setTargetAtTime(f0*os._m,t,.03);clatL.frequency.setTargetAtTime(rpm/20,t,.03);
    engF.frequency.setTargetAtTime(170+load*420+rpm*.12,t,.06);engG.gain.setTargetAtTime(.2+.34*load+rpm*.00006,t,.07);clatG.gain.setTargetAtTime(.02+.085*load,t,.07);
    whineO.frequency.setTargetAtTime(Math.max(30,u/RW_*FINAL*2.9*GEAR[st.gear]),t,.04);whineG.gain.setTargetAtTime(clamp(u/14,0,1)*(.006+.016*load),t,.08);
    turboO.frequency.setTargetAtTime(2400+rpm*1.6+load*1800,t,.25);turboG.gain.setTargetAtTime(.0045*load*clamp((rpm-900)/800,0,1),t,.3);
    tyreF.frequency.setTargetAtTime(140+u*26,t,.1);tyreG.gain.setTargetAtTime(clamp(u/24,0,1)*.5+st.bump*.25,t,.08);
    crunchS.playbackRate.setTargetAtTime(clamp(.5+u*.22,.5,2.6),t,.1);crunchG.gain.setTargetAtTime(clamp(u/1.5,0,1)*clamp(1.15-u/11,0,1)*.55,t,.1);
    windG.gain.setTargetAtTime(.02+u*u*.00042,t,.3);windF.frequency.setTargetAtTime(380+u*16,t,.3);
    ratG.gain.setTargetAtTime(clamp(st.bump*.5+st.shake*.3+u*.0022+(rpm<700?.03:0),0,.5),t,.05);
    const slip=clamp((st.slipF>.13?(st.slipF-.13)*5:0)+(st.slipR>.13?(st.slipR-.13)*5:0)+st.lock*.9+st.spin*.5,0,1)*clamp(u/6,0,1);
    scrG.gain.setTargetAtTime(slip*.34,t,.05);scrF.frequency.setTargetAtTime(900+u*40+Math.sin(st.t*31)*120,t,.05);scrO.frequency.setTargetAtTime(500+u*18,t,.05);if(scrP)scrP.pan.setTargetAtTime(clamp(st.vy/3,-.8,.8),t,.1);
    absG.gain.setTargetAtTime(st.abs&&u>1.5?.5:0,t,.03);droneG.gain.setTargetAtTime(EL?0:.05*st.stuck+.2*st.fear,t,.5);
    // handkontrollen: vägen, motorn, låsningsfria bromsar och pulsen känns i händerna
    rumT-=dt;if(rumT<=0){rumT=.06;const road=clamp(u/26,0,1)*.1+st.bump*.5+sstep(2.5,3.3,Math.abs(st.d))*clamp(u/8,0,1)*.6;
      rumble(road*.9+slip*.5+st.spin*.4+(rpm<680?.04:0),road*.5+st.shake*.7+(st.abs?.45*(Math.sin(st.t*70)>0?1:0):0)+st.beat*.5*st.fear+(st.shift>0?.25:0),90,st.abs?.7:st.lock*.9);}}

  // ---------- geometrin ----------
  const nx=new Float64Array(NN),ny=new Float64Array(NN),nz=new Float64Array(NN),nth=new Float64Array(NN);let S0=0,sBase=0;
  function nodes(sc){const i0=Math.floor(sc/DS)-NB;S0=i0*DS;const h0=hgt(sc);
    let th=0,x=0,z=0,s=sc;for(let k=NB;k>=0;k--){const sk=S0+k*DS,ds=sk-s;if(ds){const km=curv((s+sk)/2),tm=th+km*ds/2;x+=Math.sin(tm)*ds;z+=Math.cos(tm)*ds;th+=km*ds;s=sk;}nx[k]=x;nz[k]=z;nth[k]=th;ny[k]=hgt(sk)-h0;}
    th=0;x=0;z=0;s=sc;for(let k=NB+1;k<NN;k++){const sk=S0+k*DS,ds=sk-s,km=curv((s+sk)/2),tm=th+km*ds/2;x+=Math.sin(tm)*ds;z+=Math.cos(tm)*ds;th+=km*ds;s=sk;nx[k]=x;nz[k]=z;nth[k]=th;ny[k]=hgt(sk)-h0;}}
  const at=(s,xo,yo,outv)=>{const f=clamp((s-S0)/DS,0,NN-1.001),k=Math.floor(f),t=f-k,th=lerp(nth[k],nth[k+1],t);outv[0]=lerp(nx[k],nx[k+1],t)+xo*Math.cos(th);outv[1]=lerp(ny[k],ny[k+1],t)+yo;outv[2]=lerp(nz[k],nz[k+1],t)-xo*Math.sin(th);outv[3]=th;return outv;};
  const hh=new Float32Array(NN*NX);
  function ground(){sBase=Math.floor(S0/512)*512;for(let k=0;k<NN;k++){const sk=S0+k*DS,gone=sk>st.sEnd;for(let j=0;j<NX;j++)hh[k*NX+j]=gone?-600:terr(sk,XS[j]);}
    let n=0;for(let k=0;k<NN;k++){const c=Math.cos(nth[k]),sn=Math.sin(nth[k]),sk=S0+k*DS;for(let j=0;j<NX;j++){const xo=XS[j],y=hh[k*NX+j];
      const jl=Math.max(0,j-1),jr=Math.min(NX-1,j+1),kl=Math.max(0,k-1),kr=Math.min(NN-1,k+1);
      const dx=(hh[k*NX+jr]-hh[k*NX+jl])/(XS[jr]-XS[jl]),dsl=(hh[kr*NX+j]+ny[kr]-hh[kl*NX+j]-ny[kl])/((kr-kl)*DS);
      let Nx=-dx*c-dsl*sn,Ny=1,Nz=dx*sn-dsl*c;const il=1/Math.hypot(Nx,Ny,Nz);
      gArr[n++]=nx[k]+xo*c;gArr[n++]=ny[k]+y;gArr[n++]=nz[k]-xo*sn;gArr[n++]=Nx*il;gArr[n++]=Ny*il;gArr[n++]=Nz*il;gArr[n++]=sk-sBase;gArr[n++]=xo;gArr[n++]=c;gArr[n++]=-sn;}}}
  const p4=[0,0,0,0],q4=[0,0,0,0];
  const quad=(B,ax,ay,az,bx,by,bz,hgtq,u0,u1,r,g,b,a)=>{if(B.n>=700)return;const A=B.a;let n=B.n*54;const put=(x,y,z,u,v)=>{A[n++]=x;A[n++]=y;A[n++]=z;A[n++]=u;A[n++]=v;A[n++]=r;A[n++]=g;A[n++]=b;A[n++]=a;};
    put(ax,ay,az,u0,1);put(bx,by,bz,u1,1);put(ax,ay+hgtq,az,u0,0);put(bx,by,bz,u1,1);put(bx,by+hgtq,bz,u1,0);put(ax,ay+hgtq,az,u0,0);B.n++;};
  const spr=(x,y,z,r,g,b,size,minpx,retro)=>{if(sN>=260)return;let n=sN*66;for(const [ox,oy] of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]]){sArr[n++]=x;sArr[n++]=y;sArr[n++]=z;sArr[n++]=ox;sArr[n++]=oy;sArr[n++]=r;sArr[n++]=g;sArr[n++]=b;sArr[n++]=size;sArr[n++]=minpx;sArr[n++]=retro;}sN++;};
  const LAMPS=[];for(let i=0;i<7;i++)LAMPS.push(18+i*36);if(EL||line)for(let i=0;i<8;i++)LAMPS.push((line?stop:E_END)-70+i*36);
  const uL=new Float32Array(32),uLC=new Float32Array(24),uCarA=new Float32Array(8),uCarDA=new Float32Array(6);let camX=0,camZ=0;
  function objects(cam){for(const B of OB)B.n=0;sN=0;uL.fill(0);uLC.fill(0);uCarA.fill(0);uCarDA.fill(0);const sA=S0+4,sB=Math.min(S0+(NN-2)*DS,st.sEnd);let nl=0;
    const bb=(B,s,x,w,hq,fl,br,as)=>{at(s,x,terr(s,x)-.45,p4);const dx=cam[0]-p4[0],dz=cam[2]-p4[2],il=1/(Math.hypot(dx,dz)||1),rx=-dz*il*w*.5,rz=dx*il*w*.5;
      quad(B,p4[0]-rx,p4[1],p4[2]-rz,p4[0]+rx,p4[1],p4[2]+rz,hq,fl?1:0,fl?0:1,br,br,br,1);};
    // skogsbrynet: en vägg av granar längre in
    for(let c=Math.floor(sA/36);c*36<sB;c++)for(const sd of [-1,1]){const s0=c*36,s1=s0+36;if(s0<Math.max(sA,216)||s1>sB)continue;const xo=sd*(22+5*rnd(c,sd+20));at(s0,xo,terr(s0,xo)-.4,p4);at(s1,sd*(22+5*rnd(c+1,sd+20)),terr(s1,xo)-.4,q4);
      quad(OB[4],p4[0],p4[1],p4[2],q4[0],q4[1],q4[2],14+3*rnd(c,sd+30),c%2?0:1,c%2?1:0,.75,.75,.75,1);}
    // träden närmast vägen
    for(let c=Math.floor(sA/7);c*7<sB;c++)for(const sd of [-1,1])for(let j=0;j<2;j++){const h1=rnd(c*3+j,sd+40);const s=c*7+rnd(c*3+j,sd+41)*7;if(h1>(j?.7:.38)||s<262||(EL&&s>E_END-110)||s<sA||s>sB)continue;
      const ty=Math.floor(rnd(c*3+j,sd+42)*3),Tq=TREES[ty];if(!Tq.ok)continue;const hq=(ty===2?12:7.5)+5*rnd(c*3+j,sd+43),x=sd*(j?14+7*rnd(c*3+j,sd+44):8.6+4.5*rnd(c*3+j,sd+44));
      bb(OB[ty],s,x,hq*Tq.as,hq,rnd(c*3+j,sd+45)<.5,.8+.3*rnd(c*3+j,sd+46));}
    // kantstolpar med reflex: vit till höger, gul till vänster
    for(let c=Math.ceil(sA/50);c*50<sB;c++)for(const sd of [-1,1]){const s=c*50+(sd>0?0:25);if(s<200||s>sB)continue;at(s,sd*4.0,terr(s,sd*4)-.05,p4);const th=p4[3],c2=Math.cos(th)*.045,s2=-Math.sin(th)*.045;
      quad(OB[3],p4[0]-c2,p4[1],p4[2]-s2,p4[0]+c2,p4[1],p4[2]+s2,1.05,0,1,.5,.5,.5,1);if(sd>0)spr(p4[0],p4[1]+.86,p4[2],.9,.9,.85,.07,1.6,1);else spr(p4[0],p4[1]+.86,p4[2],.95,.7,.12,.07,1.6,1);}
    // gatlyktorna
    const near=LAMPS.map(s=>[Math.abs(s-st.s-12),s]).filter(a=>a[1]>sA&&a[1]<sB).sort((a,b)=>a[0]-b[0]);
    for(const [dq,s] of near){at(s,5.3,0,p4);const th=p4[3],c2=Math.cos(th)*.06,s2=-Math.sin(th)*.06;quad(OB[3],p4[0]-c2,p4[1],p4[2]-s2,p4[0]+c2,p4[1],p4[2]+s2,8.2,0,1,.035,.035,.035,1);
      at(s,3.6,8.1,p4);spr(p4[0],p4[1],p4[2],42,27,11,.5,2.2,0);if(nl<6&&dq<110){uL.set([p4[0],p4[1],p4[2],650],nl*4);uLC.set([1,.66,.3],nl*3);nl++;}}
    // hans telefon i snön
    for(const ob of st.glows){if(ob.s<sA||ob.s>sB)continue;at(ob.s,ob.x,terr(ob.s,ob.x)+.12,p4);const k=(1-(ob.fade||0))*(.75+.25*Math.sin(st.t*5));spr(p4[0],p4[1],p4[2],60*k,85*k,150*k,.3,3,0);if(nl<8){uL.set([p4[0],p4[1]+.45,p4[2],420*k],nl*4);uLC.set([.55,.75,1],nl*3);nl++;}}
    // de du möter
    let nc=0;for(const c of st.cars){if(c.done||c.s<sA-10||c.s>sB)continue;for(const sd of [-1,1]){at(c.s,c.d+sd*.78,.78,p4);spr(p4[0],p4[1],p4[2],130,124,108,.34,3.2,0);}
      if(nc<2){at(c.s-2,c.d,.9,p4);uCarA.set([p4[0],p4[1],p4[2],70000],nc*4);uCarDA.set([-Math.sin(p4[3]),-.02,-Math.cos(p4[3])],nc*3);nc++;}}
    for(const B of OB){if(!B.n)continue;gl.bindBuffer(gl.ARRAY_BUFFER,B.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,B.a.subarray(0,B.n*54));}
    gl.bindBuffer(gl.ARRAY_BUFFER,sBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,sArr.subarray(0,sN*66));}

  // ---------- kameran och bilden ----------
  const EXPO=.072;const m4=()=>new Float32Array(16),mul=(a,b,o2)=>{for(let c=0;c<4;c++)for(let r=0;r<4;r++)o2[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o2;};
  const mP=m4(),mV=m4(),mVP=m4(),mG2L=m4(),mVPg=m4(),mVPgPrev=m4();let gx=0,gz=0,gth=0,gsl=0,cgPrev=[0,0,0],tPrev=0,first=1;
  const cam=[0,0,0],cf=[0,0,1],cr=[1,0,0],cu=[0,1,0],hl0=[0,0,0],hl1=[0,0,0],hf_=[0,0,1],hr_=[1,0,0],hu_=[0,1,0],dkU=[0,0,0,0];
  const setCommon=P=>{gl.uniform3fv(P.u('uHLp[0]'),[...hl0,...hl1]);gl.uniform3fv(P.u('uHLf'),hf_);gl.uniform3fv(P.u('uHLr'),hr_);gl.uniform3fv(P.u('uHLu'),hu_);
    const on=st.dark>0?clamp(1-st.dark*1.6,0,1):1;gl.uniform2f(P.u('uBeam'),on*(st.high?.45:1),on*(st.high?1:0));gl.uniform4fv(P.u('uLamp[0]'),uL);gl.uniform3fv(P.u('uLampC[0]'),uLC);gl.uniform4fv(P.u('uCar[0]'),uCarA);gl.uniform3fv(P.u('uCarD[0]'),uCarDA);
    gl.uniform4fv(P.u('uDark'),dkU);gl.uniform1f(P.u('uFog'),.0055+.02*st.cloud);gl.uniform1f(P.u('uPre'),PRE);gl.uniform3fv(P.u('uCam'),cam);};
  const bindT=(P,name,unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u(name),unit);};
  function drawLed(){lg.clearRect(0,0,620,200);const nd=(cx,cy,f)=>{lg.fillStyle='rgba(8,5,2,.9)';lg.beginPath();lg.arc(cx,cy,47,0,7);lg.fill();const a=(135+270*clamp(f,0,1))*Math.PI/180;lg.strokeStyle='rgba(255,150,40,.95)';lg.lineWidth=4;lg.lineCap='round';lg.shadowColor='rgba(255,130,30,.9)';lg.shadowBlur=9;lg.beginPath();lg.moveTo(cx-Math.cos(a)*8,cy-Math.sin(a)*8);lg.lineTo(cx+Math.cos(a)*44,cy+Math.sin(a)*44);lg.stroke();lg.shadowBlur=0;lg.fillStyle='rgba(30,22,14,1)';lg.beginPath();lg.arc(cx,cy,9,0,7);lg.fill();};
    nd(132,100,st.rpm/3000);nd(464,100,st.u*3.6/125);
    lg.fillStyle='rgba(6,6,5,.93)';lg.fillRect(238,24,122,96);lg.font='600 30px ui-monospace,Consolas,monospace';lg.textAlign='center';lg.textBaseline='middle';lg.shadowColor='rgba(255,140,40,.8)';lg.shadowBlur=7;lg.fillStyle='rgba(255,170,70,.95)';
    lg.fillText(String(Math.round(st.u*3.6)),299,50);lg.font='600 15px ui-monospace,Consolas,monospace';lg.fillText(EL?'RADER '+st.got+'/6':'D'+(st.gear+1)+'  '+st.air.toFixed(1)+' bar',299,82);
    const blink=Math.sin(st.t*16)>0;if(!EL){if(st.lock>.25){lg.fillStyle=blink?'rgba(255,70,50,1)':'rgba(120,30,24,.7)';lg.fillText('HJULEN LÅSTA',299,104);}else if(st.iceK>.3){lg.fillStyle='rgba(140,190,255,1)';lg.fillText('HALKA',299,104);}else if(st.ev&&st.ev.w){lg.fillStyle=blink?'rgba(255,70,50,1)':'rgba(120,30,24,.7)';lg.fillText('VÄGEN SLUT',299,104);}else if(st.stop>0){lg.fillStyle='rgba(255,70,50,1)';lg.fillText('STANNAR',299,104);}}
    lg.shadowBlur=0;if(st.high){lg.fillStyle='rgba(70,130,255,1)';lg.shadowColor='rgba(70,130,255,.9)';lg.shadowBlur=10;lg.beginPath();lg.arc(299,144,6,0,7);lg.fill();lg.shadowBlur=0;}
    if(st.abs||st.lock>.2||(!EL&&st.air<4.2&&blink)){lg.fillStyle='rgba(255,60,40,1)';lg.shadowColor='rgba(255,60,40,.9)';lg.shadowBlur=12;lg.beginPath();lg.arc(330,144,6,0,7);lg.fill();lg.shadowBlur=0;}
    gl.activeTexture(gl.TEXTURE0+9);gl.bindTexture(gl.TEXTURE_2D,tLed);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ledC);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);}

  function draw(dt){
    // världens läge: vägens mittlinje räknas om runt bussen varje bild, och en fast världsram hålls för snön
    nodes(st.s);ground();
    {const ds=st.s-gsl;if(first)gsl=st.s;else if(ds){const km=curv(gsl+ds/2),tm=gth+km*ds/2;gx+=Math.sin(tm)*ds;gz+=Math.cos(tm)*ds;gth+=km*ds;gsl=st.s;}}
    const slope=(hgt(st.s+AF)-hgt(st.s-BR))/WB,bp=Math.atan(slope)+st.pitch,sh2=st.shake+(EL?0:.03*st.fear),eng=st.rpm<760?(1-st.u/6>0?.0016:0):0;
    const fb=[Math.sin(st.psi)*Math.cos(bp),Math.sin(bp),Math.cos(st.psi)*Math.cos(bp)],rb=[Math.cos(st.psi),0,-Math.sin(st.psi)];
    const jx=(Math.random()-.5)*sh2*.05,jy=(Math.random()-.5)*sh2*.04+Math.sin(st.t*188)*eng;
    cam[0]=st.d+fb[0]*(AF+1.7)-rb[0]*.72+st.head[0]+jx;cam[2]=fb[2]*(AF+1.7)-rb[2]*.72+st.head[2];cam[1]=hgt(st.s+5.3)-hgt(st.s)+2.12+st.heave+st.head[1]+jy-st.roll*.7*0;
    const yaw=st.psi+st.look+clamp(curv(st.s+22)*12,-.07,.07)+st.delta*.12,pit=bp+st.lookY-.06+st.head[2]*.4,rol=st.roll+st.head[0]*.5+(Math.random()-.5)*sh2*.02;
    cf[0]=Math.sin(yaw)*Math.cos(pit);cf[1]=Math.sin(pit);cf[2]=Math.cos(yaw)*Math.cos(pit);const r0=[Math.cos(yaw),0,-Math.sin(yaw)],u0=[cf[1]*r0[2]-cf[2]*r0[1],cf[2]*r0[0]-cf[0]*r0[2],cf[0]*r0[1]-cf[1]*r0[0]];
    const cR=Math.cos(rol),sR=Math.sin(rol);for(let i=0;i<3;i++){cr[i]=r0[i]*cR+u0[i]*sR;cu[i]=-r0[i]*sR+u0[i]*cR;}
    const asp=RW2/RH2,fov=(56+6*clamp(st.u/26,0,1)+(st.squeeze||0)*3)*Math.PI/180,tn=Math.tan(fov/2),NEAR=.25,FAR=700;
    mP.fill(0);mP[0]=1/(tn*asp);mP[5]=1/tn;mP[10]=-(FAR+NEAR)/(FAR-NEAR);mP[11]=-1;mP[14]=-2*FAR*NEAR/(FAR-NEAR);
    mV.set([cr[0],cu[0],-cf[0],0,cr[1],cu[1],-cf[1],0,cr[2],cu[2],-cf[2],0,-(cr[0]*cam[0]+cr[1]*cam[1]+cr[2]*cam[2]),-(cu[0]*cam[0]+cu[1]*cam[1]+cu[2]*cam[2]),cf[0]*cam[0]+cf[1]*cam[1]+cf[2]*cam[2],1]);mul(mP,mV,mVP);
    // strålkastarna sitter i bussens front och följer karossen
    const ub=[fb[1]*rb[2]-fb[2]*rb[1],fb[2]*rb[0]-fb[0]*rb[2],fb[0]*rb[1]-fb[1]*rb[0]],fy=hgt(st.s+6.2)-hgt(st.s)+.92+st.heave*.6;
    for(const [v,sd] of [[hl0,-1],[hl1,1]]){v[0]=st.d+fb[0]*(AF+2.55)+rb[0]*sd*.88;v[1]=fy;v[2]=fb[2]*(AF+2.55)+rb[2]*sd*.88;}
    const tl=-.012;hf_[0]=fb[0];hf_[1]=fb[1]+tl;hf_[2]=fb[2];hr_[0]=rb[0];hr_[1]=0;hr_[2]=rb[2];hu_[0]=ub[0];hu_[1]=ub[1];hu_[2]=ub[2];
    // skuggan som tar bort ljuset
    const e=st.ev;dkU[3]=0;if(e&&e.ty==='skugga'&&e.s<S0+(NN-2)*DS){at(e.s,e.x,1.6,p4);dkU[0]=p4[0]+Math.sin(st.t*1.3)*.15;dkU[1]=p4[1];dkU[2]=p4[2];dkU[3]=1.45;}
    objects(cam);
    // världsramen: från världen till bussens ram
    const cg=Math.cos(gth),sg=Math.sin(gth),h0=hgt(st.s);
    mG2L.set([cg,0,sg,0, 0,1,0,0, -sg,0,cg,0, -(cg*gx-sg*gz),-h0,-(sg*gx+cg*gz),1]);mul(mVP,mG2L,mVPg);
    const cgl=[gx+cg*(cam[0]+cf[0]*16)+sg*(cam[2]+cf[2]*16),h0+cam[1]+2.5,gz-sg*(cam[0]+cf[0]*16)+cg*(cam[2]+cf[2]*16)];
    if(first){mVPgPrev.set(mVPg);cgPrev=cgl.slice();tPrev=st.t;first=0;}

    // 1. världen
    gl.bindFramebuffer(gl.FRAMEBUFFER,T_S.fb);gl.viewport(0,0,RW2,RH2);gl.clearColor(0,0,0,1);gl.clearDepth(1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    gl.useProgram(P_G.p);setCommon(P_G);gl.uniformMatrix4fv(P_G.u('uVP'),false,mVP);bindT(P_G,'uNz',0,tNz);gl.uniform3f(P_G.u('uIce'),st.ice[0]-sBase,st.ice[1]-sBase,st.ice[0]<1e8?1:0);
    gl.bindVertexArray(gVao);gl.bindBuffer(gl.ARRAY_BUFFER,gBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,gArr);gl.drawElements(gl.TRIANGLES,gIdx.length,gl.UNSIGNED_SHORT,0);
    gl.useProgram(P_O.p);setCommon(P_O);gl.uniformMatrix4fv(P_O.u('uVP'),false,mVP);
    [TREES[0].t,TREES[1].t,TREES[2].t,tWhite,tBryn].forEach((t,i)=>{const B=OB[i];if(!B.n)return;bindT(P_O,'uT',0,t);gl.bindVertexArray(B.v);gl.drawArrays(gl.TRIANGLES,0,B.n*6);});
    gl.enable(gl.BLEND);gl.depthMask(false);
    if(dkU[3]>0){const dx=cam[0]-dkU[0],dzz=cam[2]-dkU[2],il=1/(Math.hypot(dx,dzz)||1),rx=-dzz*il*1.7,rz=dx*il*1.7;let n=0;const put=(x,y,z,u,v)=>{dkArr[n++]=x;dkArr[n++]=y;dkArr[n++]=z;dkArr[n++]=u;dkArr[n++]=v;dkArr[n++]=0;dkArr[n++]=0;dkArr[n++]=0;dkArr[n++]=-1;};const y0=dkU[1]-2.1,y1=dkU[1]+2.9;
      put(dkU[0]-rx,y0,dkU[2]-rz,0,1);put(dkU[0]+rx,y0,dkU[2]+rz,1,1);put(dkU[0]-rx,y1,dkU[2]-rz,0,0);put(dkU[0]+rx,y0,dkU[2]+rz,1,1);put(dkU[0]+rx,y1,dkU[2]+rz,1,0);put(dkU[0]-rx,y1,dkU[2]-rz,0,0);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);bindT(P_O,'uT',0,tWhite);gl.bindVertexArray(dkVao);gl.bindBuffer(gl.ARRAY_BUFFER,dkBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,dkArr);gl.drawArrays(gl.TRIANGLES,0,6);}
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.useProgram(P_S.p);setCommon(P_S);gl.uniformMatrix4fv(P_S.u('uVP'),false,mVP);gl.uniform2f(P_S.u('uRes'),RW2,RH2);gl.bindVertexArray(sVao);gl.drawArrays(gl.TRIANGLES,0,sN*6);
    gl.useProgram(P_N.p);setCommon(P_N);gl.uniformMatrix4fv(P_N.u('uVP'),false,mVP);gl.uniformMatrix4fv(P_N.u('uVPp'),false,mVPgPrev);gl.uniformMatrix4fv(P_N.u('uG2L'),false,mG2L);gl.uniform3fv(P_N.u('uC'),cgl);gl.uniform3fv(P_N.u('uCp'),cgPrev);
    gl.uniform3f(P_N.u('uBox'),26,10,40);gl.uniform1f(P_N.u('uT'),st.t);gl.uniform1f(P_N.u('uTp'),tPrev);gl.uniform2f(P_N.u('uRes'),RW2,RH2);gl.uniform3fv(P_N.u('uCamF'),cf);
    gl.bindVertexArray(nVao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NSNOW);
    mVPgPrev.set(mVPg);cgPrev=cgl.slice();tPrev=st.t;
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(fVao);
    // 2. ljuskäglorna i snöfallet
    gl.bindFramebuffer(gl.FRAMEBUFFER,T_V.fb);gl.viewport(0,0,T_V.w,T_V.h);gl.useProgram(P_V.p);setCommon(P_V);bindT(P_V,'uD',0,T_S.dp);gl.uniform3fv(P_V.u('uCamF'),cf);gl.uniform3fv(P_V.u('uCamR'),cr);gl.uniform3fv(P_V.u('uCamU'),cu);
    gl.uniform2f(P_V.u('uTan'),tn*asp,tn);gl.uniform2f(P_V.u('uNF'),NEAR,FAR);gl.uniform1f(P_V.u('uT'),st.t%100);gl.uniform1f(P_V.u('uCloud'),st.cloud);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    // 3. skenet runt allt som lyser
    let src=T_S;for(let i=0;i<4;i++){const a=T_B[i*2],b=T_B[i*2+1];gl.useProgram(P_D.p);gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);gl.viewport(0,0,a.w,a.h);bindT(P_D,'uS',0,src.tx);gl.uniform2f(P_D.u('uPx'),.5/src.w,.5/src.h);gl.uniform1f(P_D.u('uThr'),i===1?PRE*1.15/(EXPO*st.exp):0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.useProgram(P_B.p);gl.bindFramebuffer(gl.FRAMEBUFFER,b.fb);bindT(P_B,'uS',0,a.tx);gl.uniform2f(P_B.u('uPx'),(i===3?2.2:1)/a.w,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);bindT(P_B,'uS',0,b.tx);gl.uniform2f(P_B.u('uPx'),0,1/a.h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);src=a;}
    // 4. rutan, hytten, ögat
    let glare=0;for(const c of st.cars){if(c.done)continue;const ds=c.s-st.s;if(ds>4&&ds<260)glare=Math.max(glare,clamp(42/ds,0,1.3)*(Math.abs(c.d-st.d)<2.3?1.2:.75));}st.glare=glare;
    let lampL=0;for(let i=0;i<6;i++)if(uL[i*4+3]>500){const dq=Math.hypot(uL[i*4]-cam[0],uL[i*4+2]-cam[2]);lampL=Math.max(lampL,clamp(1-dq/26,0,1));}
    const expT=1/(1+glare*1.5+lampL*.5+(st.high?.5:0)+st.cloud*1.2);st.exp+=(expT-st.exp)*Math.min(1,dt*(expT<st.exp?4:.7));
    drawLed();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,RW2,RH2);gl.useProgram(P_C.p);
    bindT(P_C,'uS',0,T_S.tx);bindT(P_C,'uV',1,T_V.tx);bindT(P_C,'uB1',2,T_B[0].tx);bindT(P_C,'uB2',3,T_B[2].tx);bindT(P_C,'uB3',4,T_B[4].tx);bindT(P_C,'uB4',5,T_B[6].tx);bindT(P_C,'uCab',6,tCab);bindT(P_C,'uCabM',7,tCabM);bindT(P_C,'uWh',8,tWh);bindT(P_C,'uLed',9,tLed);bindT(P_C,'uNz',10,tNz);bindT(P_C,'uWhM',11,tWhM);
    gl.uniform2f(P_C.u('uRes'),RW2,RH2);const vy=st.u>1?Math.atan2(st.vy,st.u):0;gl.uniform2f(P_C.u('uVan'),.5-(st.look+clamp(curv(st.s+22)*12,-.07,.07)+st.delta*.12-vy)/(2*tn*asp),.5-(st.lookY-.06)/(2*tn));
    gl.uniform1f(P_C.u('uMB'),clamp(st.u/24,0,1.2));gl.uniform1f(P_C.u('uExp'),EXPO*st.exp);gl.uniform1f(P_C.u('uT'),st.t%100);gl.uniform1f(P_C.u('uPre'),PRE);
    gl.uniform1f(P_C.u('uFlash'),st.flash);const blk=Math.max(clamp(st.fade,0,1),st.over&&st.over!=='klev'&&st.over!=='framme'?clamp(1-st.flash*1.1,0,1):0);gl.uniform1f(P_C.u('uFade'),blk);gl.uniform1f(P_C.u('uVig'),.35+.5*(EL?0:st.squeeze));
    const WT=st.WT||2,T1=.62,p=st.wipP,wa=p<T1?(1-Math.cos(Math.PI*p/T1))/2:p<2*T1?(1+Math.cos(Math.PI*(p-T1)/T1))/2:0;gl.uniform4f(P_C.u('uWip'),p,WT,T1,wa);gl.uniform1f(P_C.u('uSnowR'),.25+st.u*.035+st.cloud*3);
    gl.uniform4fv(P_C.u('uSplat'),st.splat);gl.uniform2f(P_C.u('uCabO'),clamp(st.head[0]*.05+st.look*.06+jx*.4,-.04,.04),clamp(-st.head[1]*.06-st.lookY*.1+jy*2.2+st.pitch*.25,-.035,.035));
    const sweepS=LAMPS.reduce((b,s)=>Math.abs(s-st.s-6)<Math.abs(b-st.s-6)?s:b,1e9);gl.uniform1f(P_C.u('uSweep'),.5+(sweepS-st.s-6)*.045);gl.uniform3f(P_C.u('uCabL'),lampL*.9+glare*.5,lampL*.6+glare*.47,lampL*.3+glare*.42);
    gl.uniform1f(P_C.u('uWhA'),clamp(st.delta*17,-9,9));gl.uniform1f(P_C.u('uHasCab'),HASCAB);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);}

  // håller bilden flytande: blir datorn inte klar i tid ritas världen i lägre upplösning
  let slow=0,fastN=0;
  const session=attachChallenge('buss',o,ac,elapsed=>{for(const k in K)K[k]=false;touches=0;touchX=null},()=>finish('klev'),()=>line?Math.max(0,Math.round(stop-st.s))+' m till hållplatsen':Math.round(st.s)+' m körda',()=>st.over);
  function loop(now){if(session.block()){last=now;raf=requestAnimationFrame(loop);return;}const raw=(now-last)/1000,dt=clamp(raw,0,.05);last=now;
    if(raw>.024)slow++;else{slow=Math.max(0,slow-.25);fastN++;}if(slow>30&&scale>.5){scale=Math.max(.5,scale-.15);slow=0;fit();}
    if(step(dt)){try{draw(dt);}catch(err){console.error(err);}raf=requestAnimationFrame(loop);}}
  if(o.debug)window.BUSS={st,finish,K,ORD,get scale(){return scale;},res:()=>[RW2,RH2],hdr:HDR,ac,mast};
  engG&&engG.gain.setTargetAtTime(.25,ac.currentTime,.5);
  raf=requestAnimationFrame(loop);
});}
