// Rösten under bruset. Ellen sitter i den tomma studion med lurarna på. Under hennes egen repris räknar någon.
//   Bilden     spelets egen bild av studion (img/radio), med djup. Rummet bakom rutan ligger i mörker, och ibland tänds ett ljus där.
//              Mottagaren framför dig är i tre dimensioner med fotoinskannade ytor (samma som i Kulverten) och lyser av sig själv.
//   Rösten     räknar ett till tolv, tre gånger. Han andas in före sju. Det gör inte de andra rösterna på bandet.
//   Volymen    högre: du hör honom bättre och minns mer. Men det hörs ut i rummet, och det som står bakom rutan kommer närmare.
//   Tretton    efter den sista tolvan blir det tyst. Då är det du som ska säga siffran.
// Styrning   mus: i sidled vrider avstämningen, upp och ner volymen, klick eller mellanslag talar. Tangenter: A D och W S.
//            handkontroll: vänster spak i sidled avstämning, höger spak eller RT/LT volym, A talar, B tar av lurarna.
//            pekskärm: dra i sidled och upp/ner, knappen talar.
// startRost({muted,touch,debug}) svarar med ett löfte: {result:'klar'|'tappad'|'klev'|'ingen3d'}.
import {mesh,MAT,IDF} from './kulvert.js?v=3';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s;});
const ORD=['ett','två','tre','fyra','fem','sex','sju','åtta','nio','tio','elva','tolv','tretton'];

// ---------- talet: en liten röstsyntes (strupljud genom munhålans resonanser). Inget inspelat, ingen kopierad röst. ----------
// ljud: [slag, längd, F1, F2, F3]. v = vokal/ton, n = nasal, b = tungspetsslag, s/f/h = väsljud (frekvens, bredd), t = tyst stopp, p = smäll
const E=[560,1720,2450],EE=[380,2050,2620],A=[660,1180,2450],O=[500,860,2400],OO=[400,700,2400],I=[285,2180,2950],U=[320,760,2300],UU=[290,1640,2150],Y=[275,1930,2300],L=[330,1080,2500],N_=[250,1400,2300],M_=[250,1000,2200],V=[260,1100,2250];
const T=['p',.022,3700],t_=k=>['t',k],vv=(l,f)=>['v',l,...f],R_=['b',.035,440,1350,2100];
const TAL={ett:[vv(.15,E),t_(.1),T],'två':[T,['z',.07,...V],vv(.34,OO)],tre:[T,R_,vv(.36,EE)],fyra:[['f',.11],vv(.24,Y),R_,vv(.17,A)],fem:[['f',.1],vv(.19,E),['n',.19,...M_]],sex:[['s',.14],vv(.16,E),t_(.07),['p',.02,1900],['s',.17]],
  sju:[['h',.21],vv(.4,UU)],'åtta':[vv(.14,O),t_(.15),T,vv(.18,A)],nio:[['n',.09,...N_],vv(.22,I),vv(.17,U)],tio:[T,vv(.23,I),vv(.18,U)],elva:[vv(.15,E),['n',.1,...L],['z',.06,...V],vv(.18,A)],tolv:[T,vv(.16,O),['n',.13,...L],['z',.06,...V],['f',.08]],tretton:[T,R_,vv(.13,E),t_(.13),T,vv(.1,O),['n',.2,...N_]]};
export function talSyntes(ord,sr,o={}){const f0=o.f0||104,sk=o.sk||1,luft=o.luft??.22,tempo=o.tempo||1.12,S=TAL[ord],P=[];let len=.06;for(const q of S){P.push({k:q[0],a:len,d:q[1]*tempo,q:q.slice(2)});len+=q[1]*tempo;}len+=.18;
  const n=Math.ceil(len*sr),u=new Float32Array(n),C=Math.max(1,Math.floor(sr*.004));const Fq=[500,1500,2500,3450,4300],bw=[75,95,140,220,300],z=Fq.map(()=>[0,0]),nz=[[0,0],[0,0]];let ph=0,av=0,af=0,ap=0,ff=2000,fb=900,F=[500,1500,2500],mal=[500,1500,2500],jit=1,nas=0,nasM=0,sv=0,sF=0,sP=0,i0=-1;
  const res=(st,x,f,b)=>{const r=Math.exp(-Math.PI*b/sr),c=2*r*Math.cos(2*Math.PI*f/sr),y=(1-c+r*r)*x+c*st[0]-r*r*st[1];st[1]=st[0];st[0]=y;return y;};
  for(let i=0;i<n;i++){const t=i/sr;if(i%C===0){let j=-1;for(let m=0;m<P.length;m++)if(t>=P[m].a&&t<P[m].a+P[m].d)j=m;const q=P[j];sv=sF=sP=0;nasM=0;if(q){const nx=P.slice(j).find(p=>/[vnbz]/.test(p.k)&&p.q.length===3);if(nx)mal=nx.q;if(q.k==='v')sv=1;else if(q.k==='n'){sv=.55;nasM=1;}else if(q.k==='b')sv=.3;else if(q.k==='z'){sv=.5;sF=.12;ff=3200;fb=2400;}else if(q.k==='s'){sF=.62;ff=5200;fb=1500;}else if(q.k==='f'){sF=.2;ff=3600;fb=3600;}else if(q.k==='h'){sF=.5;ff=1500;fb=900;}else if(q.k==='p'){sP=.75;ff=q.q[0];fb=1300;}
        // sista vokalen klingar av
        if(j===P.length-1||(j===P.length-2&&P[j+1].k!=='v'))sv*=1-.45*(t-q.a)/q.d;}
      const k=.16;for(let m=0;m<3;m++)F[m]+=((mal[m]*sk)-F[m])*k;nas+=(nasM-nas)*.2;}
    av+=(sv-av)*(sv>av?.0035:.0045)*22050/sr*1.2;af+=(Math.max(sF,sP)-af)*(sP?.03:.006)*22050/sr;
    const q=t/len,f=f0*(1.1-.24*q+.05*Math.sin(Math.PI*q))*(1+.012*Math.sin(t*31))*jit;ph+=f/sr;if(ph>=1){ph-=1;jit=1+(Math.random()-.5)*.022;}
    // strupen: öppnar mjukt, stänger tvärt
    const op=.62,g=ph<op?Math.sin(Math.PI*ph/op)*(.5+.5*ph/op):0,gd=g-ap;ap=g;const br=(Math.random()*2-1);let x=(gd*7+br*luft*(.25+g)*.22)*av;
    const ny=res(nz[0],x,260*sk,90);x=lerp(x,ny*.9+x*.12,nas);let y=x;for(let m=0;m<5;m++)y=res(z[m],y,m<3?F[m]:Fq[m]*sk,bw[m]*(1+nas));
    const fr=res(nz[1],br*af,ff,fb)*.95;u[i]=y*5+fr;}
  let pk=0;for(const v of u)pk=Math.max(pk,Math.abs(v));const g=.8/(pk||1),fo=Math.floor(sr*.03);for(let i=0;i<n;i++)u[i]*=g*Math.min(1,i/60,(n-i)/fo);return u;}

// ---------- skuggprogrammen ----------
const VS=`#version 300 es
in vec3 aP,aN;in vec2 aUV;uniform mat4 uVP,uM;out vec3 vP,vN;out vec2 vUV;void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vUV=aUV;gl_Position=uVP*w;}`;
const KVS=`#version 300 es
in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*(uM*vec4(aP,1.));}`;
const KFS=`#version 300 es
precision lowp float;void main(){}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vN;in vec2 vUV;out vec4 o;
uniform sampler2D uA,uN;uniform highp sampler2DShadow uSh;uniform mat4 uSM;uniform vec4 uTint,uL[6];uniform vec3 uLc[6],uCam;uniform float uRo,uMe,uEm,uGlas,uTime,uSpeg,uRod;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 A,N,V;float R,Me;
vec3 brdf(vec3 L,vec3 c){float nl=dot(N,L);if(nl<=0.)return vec3(0);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),nv=max(dot(N,V),.02),vh=max(dot(V,H),0.),a=R*R,a2=a*a,d=nh*nh*(a2-1.)+1.,D=a2/(3.1416*d*d),k=(R+1.)*(R+1.)/8.,g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F0=mix(vec3(.04),A,Me),F=F0+(1.-F0)*pow(1.-vh,5.);return c*nl*(A*(1.-Me)*(1.-F)+min(D*g,40.)*F*3.1416);}
float sk(vec3 p){vec4 q=uSM*vec4(p,1.);vec3 s=q.xyz/q.w*.5+.5;s.z-=.0012;float r=hash(gl_FragCoord.xy)*6.28,t=0.;for(int i=0;i<8;i++){float a=r+float(i)*2.4,d=sqrt(float(i)+.5)*1.25/1024.;t+=texture(uSh,vec3(s.xy+vec2(cos(a),sin(a))*d,s.z));}return t/8.;}
void main(){V=normalize(uCam-vP);N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 ux=dFdx(vUV),uy=dFdy(vUV);A=pow(texture(uA,vUV).rgb,vec3(2.2));vec3 E=A,nt=texture(uN,vUV).rgb;R=clamp(nt.b*uRo,.07,1.);Me=uMe;vec2 nm=nt.rg*2.-1.;
  A=mix(A,dot(A,vec3(.4,.5,.1))*3.2*uTint.rgb,uTint.a);if(uTint.a>.9)A=min(A,uTint.rgb);
  vec3 r1=cross(dy,N),r2=cross(N,dx),T=r1*ux.x+r2*uy.x,B=r1*ux.y+r2*uy.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-14));N=normalize(T*im*nm.x+B*im*nm.y+N*sqrt(max(.05,1.-min(dot(nm,nm),.95))));
  vec3 c=A*.0015;for(int i=0;i<6;i++){if(uL[i].w<.0002)continue;vec3 L=uL[i].xyz-vP;float d=length(L);L/=d;c+=brdf(L,uLc[i]*uL[i].w/(.004+d*d)*(i==0?sk(vP):1.));}
  c+=(uTint.a>.9?uTint.rgb:E)*uEm;
  // glaset framför skalan speglar rummet bakom dig. Någon gång står det någon där.
  if(uGlas>.5){vec3 rr=reflect(-V,normalize(vN));vec2 g=vec2(rr.x*1.1+vP.x*.35,rr.y*1.6+vP.y*1.2);float f=.04+.96*pow(1.-max(dot(V,normalize(vN)),0.),5.);vec3 e=vec3(.10,.11,.13)*smoothstep(.9,.0,abs(g.x+.12))*smoothstep(-.5,.6,g.y)+vec3(.9,.05,.03)*uRod*smoothstep(.22,0.,length(g-vec2(-.55,.5)));
    float s=length((vec2(vP.x-.02,vP.y)-vec2(.0,.365))/vec2(.8,1.15))-.03;s=min(s,max(abs(vP.x-.02)-.085*smoothstep(.36,.31,vP.y),vP.y-.34));e+=vec3(.25,.27,.3)*uSpeg*.8;e*=1.-uSpeg*smoothstep(.03,-.02,s);c=c*(1.-uSpeg*.72*smoothstep(.035,-.02,s))+e*(f+.04*uSpeg);}
  o=vec4(min(c,vec3(40.)),1.);}`;
const QVS=`#version 300 es
out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const BFS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uS;uniform float uBr;void main(){vec3 c=vec3(0);float w[5]=float[5](.227,.195,.122,.054,.016);for(int i=-4;i<=4;i++){vec3 t=texture(uT,u+uS*float(i)).rgb;if(uBr>.5)t=max(t-.5,0.);c+=t*w[abs(i)];}o=vec4(c,1.);}`;
// studion: bilden, rummet bakom rutan, den som står där, imman på glaset, och mottagaren ovanpå
const CFS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uB,uD,uC,uG,uR;uniform vec2 uRes,uHuv;uniform vec4 uV;uniform float uTime,uRod,uRum,uNar,uFx,uImma,uLjus,uFear,uBlack,uHit,uSval,uMat;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.+1.)*.08;}
float ben(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(r0,r1,t);}
float ih(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float fig(vec2 p){p.x+=(vn(vec2(p.y*2.3,uTime*.45))-.5)*.05;float e=length((p-vec2(.055,1.99))/vec2(.78,1.15))-.092;e=ih(e,ben(p,vec2(.025,1.86),vec2(0.,1.68),.04,.07),.05);e=ih(e,ben(p,vec2(-.15,1.63),vec2(.15,1.66),.062,.058),.07);e=ih(e,ben(p,vec2(0.,1.55),vec2(.01,.95),.15,.125),.1);e=ih(e,ben(p,vec2(-.215,1.6),vec2(-.275,.74),.045,.022),.05);e=ih(e,ben(p,vec2(.215,1.62),vec2(.245,.58),.045,.02),.05);e=ih(e,ben(p,vec2(-.05,1.04),vec2(-.08,-.1),.1,.07),.09);e=ih(e,ben(p,vec2(.06,1.04),vec2(.08,-.1),.1,.07),.09);return e+(vn(vec2(p.x*9.,p.y*6.-uTime*.6))-.5)*.07;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 s=vec2(u.x,1.-u.y);s+=vec2(sin(uTime*83.),cos(uTime*71.))*.006*uHit;vec2 q=uV.xy+(s-.5)*uV.zw;
  // djupet i bilden följer huvudet
  float d=texture(uD,q).r;for(int i=0;i<3;i++)d=texture(uD,q+uHuv*(d-.25)).r;vec2 p=q+uHuv*(d-.25);
  vec3 b=pow(texture(uB,p).rgb,vec3(2.2));float red=max(0.,b.r-max(b.g,b.b)*1.12),sg=smoothstep(.0,.02,p.x-.137)*smoothstep(.0,.02,.2-p.x)*smoothstep(0.,.03,.18-p.y);
  vec3 c=b*.62*uLjus;c.r-=red*.62*uLjus;c+=vec3(red*1.15,red*.05,red*.03)*uRod;c+=b*sg*uRod*.12;
  // mixerbordets visare lyser kvar i mörkret
  {float m=smoothstep(.02,.0,max(abs(p.x-.197)-.018,abs(p.y-.70)-.022));c+=b*m*uMat*2.2;}
  // rutan: allt innanför ramen som är längst bort i djupet
  vec2 w=(p-vec2(.318,.078))/vec2(.505,.53);float ru=smoothstep(0.,.012,w.x)*smoothstep(1.,.988,w.x)*smoothstep(0.,.02,w.y)*smoothstep(1.,.985,w.y)*smoothstep(.09,.055,d);
  if(ru>.001){float ar=.505/.53*1.79;vec2 r=vec2((w.x-.5)*ar,w.y);
    // ett lysrör långt in, dörren, och dis
    float di=fb(vec2(r.x*2.+uTime*.05,r.y*2.5)),ro=exp(-length((r-vec2(.16,.20))*vec2(.8,1.1))*2.1);vec3 bk=pow(texture(uR,vec2(.60+r.x*.36,.16+r.y*.62)+uHuv*-.8).rgb,vec3(2.2));vec3 rum=(bk*5.2+vec3(.035)*di)*vec3(.80,1.,1.04)*(.35+1.5*ro)+vec3(.62,.80,.86)*ro*.17*(.5+.8*di);rum+=vec3(.8,.95,1.)*smoothstep(.012,.0,abs(r.y-.1-.02*r.x))*smoothstep(.2,.17,abs(r.x-.17))*2.4;
    // den som står där: liten och långt bort, sedan större, sedan alldeles intill glaset
    float nn=uNar*uNar,z=mix(.33,1.42,nn),fot=mix(.60,1.56,nn);vec2 f=vec2((r.x-uFx)/z,(fot-r.y)/z)*2.05;float e=fig(f),k=smoothstep(.10,-.05,e)*uNar01();
    EOF_FIG
    c+=rum*uRum*ru*.16;
    // imman: den andas på glaset
    vec2 mu=vec2(uFx+.06,fot-1.99/2.05*z+.03);float im=smoothstep(.27,.0,length((r-mu)*vec2(1.,1.25))+(fb(r*7.)-.5)*.2)*uImma;float dr=smoothstep(.62,.7,vn(vec2(r.x*60.,3.)))*smoothstep(.0,.2,r.y-mu.y);im*=1.-.6*dr;c=mix(c,vec3(.050,.058,.064)*(.22+uRum)+vec3(.022,.004,.004)*uRod+vec3(.010,.007,.003)*uMat,im*ru*.82*(1.-.45*k));}
  vec4 g=texture(uC,u);g.rgb*=1.;c=mix(c*(1.-.0),g.rgb,clamp(g.a,0.,1.));c+=texture(uG,u).rgb*.22;
  if(g.a>.5){vec2 x=1./uRes;vec3 m=(texture(uC,u+vec2(x.x,0)).rgb+texture(uC,u-vec2(x.x,0)).rgb+texture(uC,u+vec2(0,x.y)).rgb+texture(uC,u-vec2(0,x.y)).rgb)*.25;vec3 dd=g.rgb-m;c=max(c+clamp(dd*.6,-.3*g.rgb,.4*g.rgb),0.);}
  c=pow(aces(c*1.25*(1.-uBlack)),vec3(1./2.2));vec2 cc=u-.5;c*=1.-smoothstep(.4-.12*uFear,.95-.2*uFear,length(cc*vec2(1.1,1.)))*(.6+.3*uFear);c+=(hash(gl_FragCoord.xy+fract(uTime)*91.7)-.5)*(.02+.03*uFear);o=vec4(c,1.);}`.replace('uNar01()','step(.001,uNar)').replace('    EOF_FIG\n','    rum*=1.-k;rum+=vec3(.5,.62,.66)*.05*smoothstep(.16,.03,e)*(1.-k)*uNar;\n');

export async function startRost(o={}){
  const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.debug});
  if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return {result:'ingen3d'};
  const LITEN=!!o.touch,SUF=LITEN?'_m':'',box=document.createElement('div');box.id='rost';box.innerHTML='<p id="rostOrd"></p><p id="rostSub"></p><p id="rostKeys"></p><button id="rostOff" type="button">Ta av lurarna</button>'+(o.touch?'<button id="rostTala" type="button">Tala</button>':'');box.prepend(cv);document.body.append(box);
  const $=q=>box.querySelector(q),sub=$('#rostSub'),ordE=$('#rostOrd'),keys=$('#rostKeys');
  const [iRu,iB,iD,iR,iRn,iS,iSn]=await Promise.all([`img/telegraf_tom${SUF}.jpg`,`img/radio${SUF}.jpg`,'img/radio_d.jpg',`img/kulv2/ror${SUF}.jpg`,`img/kulv2/ror_n${SUF}.jpg`,`img/kulv2/rost${SUF}.jpg`,`img/kulv2/rost_n${SUF}.jpg`].map(load));
  if(!iRu||!iB||!iD||!iR||!iRn||!iS||!iSn){box.remove();return {result:'ingen3d'};}
  return new Promise((done,fel)=>{try{
  const hint=()=>{const pad=[...(navigator.getGamepads?.()||[])].some(p=>p&&p.connected);keys.textContent=pad?'Vänster spak söker · höger spak volym · A talar · B tar av lurarna':o.touch?'Dra i sidled: sök · dra upp och ner: volym':'Musen i sidled: sök · upp och ner: volym · klick talar · Esc tar av lurarna';};hint();addEventListener('gamepadconnected',hint);
  let sT=0;const say=(t,sec=5)=>{if(!t)return;sub.textContent=t;sub.classList.add('in');clearTimeout(sT);sT=setTimeout(()=>sub.classList.remove('in'),sec*1000);};

  // ---------- mottagaren: x höger, y upp, z mot dig. Fronten ligger i z = 0 ----------
  const K=mesh(),R1=mesh(),R2=mesh(),VIS=mesh(),I=IDF,SG=LITEN?28:56;
  K.box('ror',I,-.58,.58,.012,.43,-.42,-.012,.022,1.5);K.box('svart',I,-.555,.555,.03,.412,-.02,0,.006,2);
  for(const [x0,x1,y0,y1] of [[-.57,.57,.412,.424],[-.57,.57,.018,.030],[-.57,-.556,.018,.424],[.556,.57,.018,.424]])K.box('stal',I,x0,x1,y0,y1,-.02,.008,.003,2);
  for(const x of [-.5,.5])K.svarv('gummi',I,[x,0,-.06],[0,1,0],[[0,0],[.028,0],[.03,.006],[.026,.016]],20);
  for(const x of [-.54,.54])for(const y of [.048,.22,.394]){K.svarv('stal',I,[x,y,0],[0,0,1],[[.0095,0],[.0095,.003],[.007,.005],[0,.0052]],18);K.box('svart',I,x-.007,x+.007,y-.0011,y+.0011,.0045,.0056,.0003,3);}
  for(const s of [-1,1]){K.ror('stal',I,[[s*.515,.11,0],[s*.515,.11,.05],[s*.515,.34,.05],[s*.515,.34,0]],.0075,14,.03,2);for(const y of [.11,.34])K.svarv('stal',I,[s*.515,y,0],[0,0,1],[[.016,0],[.016,.003],[.01,.007]],18);}
  // skalan, med mässingsram
  const SX0=-.3,SX1=.47,SY0=.255,SY1=.385,ruta=(M,m,x0,x1,y0,y1,z)=>M.q(m,M.v(m,[x0,y0,z],[0,0,1],0,1),M.v(m,[x1,y0,z],[0,0,1],1,1),M.v(m,[x1,y1,z],[0,0,1],1,0),M.v(m,[x0,y1,z],[0,0,1],0,0));
  for(const [x0,x1,y0,y1] of [[SX0-.016,SX1+.016,SY1,SY1+.014],[SX0-.016,SX1+.016,SY0-.014,SY0],[SX0-.016,SX0,SY0-.014,SY1+.014],[SX1,SX1+.016,SY0-.014,SY1+.014]])K.box('massing',I,x0,x1,y0,y1,-.004,.014,.004,2);
  ruta(K,'@skala',SX0,SX1,SY0,SY1,.0015);
  VIS.box('emalj',I,-.0013,.0013,SY0+.004,SY1-.004,.0062,.0078,.0004,3);VIS.box('emalj',I,-.006,.006,SY0+.002,SY0+.010,.004,.0085,.001,3);
  // det gröna ögat
  const OX=-.43,OY=.318;K.svarv('massing',I,[OX,OY,0],[0,0,1],[[.062,0],[.062,.008],[.056,.014],[.047,.016],[.044,.012]],SG,2);{const c=K.v('@oga',[OX,OY,.008],[0,0,1],.5,.5);let p=null;for(let i=0;i<=48;i++){const a=i/48*6.2832,v=K.v('@oga',[OX+Math.cos(a)*.045,OY+Math.sin(a)*.045,.008],[0,0,1],.5+Math.cos(a)*.5,.5-Math.sin(a)*.5);if(p!=null)K.tri('@oga',c,p,v);p=v;}}
  // nivåvisaren
  const VX0=-.5,VX1=-.28,VY0=.065,VY1=.2;for(const [a,b,c,d] of [[VX0-.012,VX1+.012,VY1,VY1+.012],[VX0-.012,VX1+.012,VY0-.012,VY0],[VX0-.012,VX0,VY0,VY1],[VX1,VX1+.012,VY0,VY1]])K.box('svart',I,a,b,c,d,-.004,.016,.004,2);
  ruta(K,'@vu',VX0,VX1,VY0,VY1,.003);
  // bordet
  K.box('bord',I,-2.4,2.4,-.04,0,-.62,1.3,.008,1.1);
  // rattarna: räfflad kant, svarvad topp, ett vitt streck
  const ratt=(M,r,h,m)=>{const n=LITEN?48:84;M.svarv(m,I,[0,0,0],[0,0,1],[[r*1.16,0],[r*1.16,h*.10],[r*1.05,h*.16]],SG,2);
    for(let i=0;i<n;i++){const A=k=>(i+k)/n*6.2832,P=(a,q,z)=>[Math.cos(a)*q,Math.sin(a)*q,z],z0=h*.16,z1=h*.86;for(const [a,b,qa,qb] of [[A(0),A(.5),r*.965,r],[A(.5),A(1),r,r*.965]]){const p=P(a,qa,z0),q=P(b,qb,z0),nx=q[1]-p[1],ny=p[0]-q[0],l=Math.hypot(nx,ny),N=[nx/l,ny/l,0];M.q(m,M.v(m,p,N,i/n*6,0),M.v(m,q,N,(i+.5)/n*6,0),M.v(m,P(b,qb,z1),N,(i+.5)/n*6,h*4),M.v(m,P(a,qa,z1),N,i/n*6,h*4));}}
    M.svarv(m,I,[0,0,0],[0,0,1],[[r*.99,h*.86],[r*.93,h*.95],[r*.84,h]],SG,2);M.svarv('stal',I,[0,0,0],[0,0,1],[[r*.84,h],[r*.82,h*.985],[r*.3,h*.97],[r*.26,h*.985],[0,h*.985]],SG,3);M.box('@vit',I,-.0016,.0016,r*.5,r*.9,h*.985,h*1.008,.0004,3);};
  ratt(R1,.092,.058,'svart');R1.svarv('stal',I,[.052,-.028,.054],[0,0,1],[[.013,0],[.013,.004],[.009,.007],[.008,.022],[.011,.027],[.008,.031],[0,.032]],24,3);ratt(R2,.052,.042,'svart');
  const AP=[.345,.128,.002],VP0=[.075,.128,.002];
  for(const [c,r,n] of [[AP,.112,41],[VP0,.066,31]])for(let i=0;i<n;i++){const a=lerp(2.36,-2.36,i/(n-1)),F={p:(x,y,z)=>[c[0]+Math.sin(a)*(r+y)+Math.cos(a)*x,c[1]+Math.cos(a)*(r+y)-Math.sin(a)*x,c[2]+z],d:(x,y,z)=>[Math.sin(a)*y+Math.cos(a)*x,Math.cos(a)*y-Math.sin(a)*x,z]};K.box('@vit',F,-.0008,.0008,0,i%5===0?.011:.006,-.001,.0006,.0002,3);}
  // talknappen: röd, i mässingsring
  const TX=-.1,TY=.135,KN=mesh();K.svarv('massing',I,[TX,TY,0],[0,0,1],[[.047,0],[.047,.007],[.041,.011],[.036,.008],[.036,0]],SG,2);KN.svarv('emalj',I,[0,0,0],[0,0,1],[[.034,0],[.034,.013],[.03,.018],[.016,.0165],[0,.016]],SG,2);
  for(const x of [-.205,.2]){K.svarv('stal',I,[x,.07,0],[0,0,1],[[.013,0],[.013,.004],[.008,.008],[.006,.010]],20,3);K.ror('stal',I,[[x,.07,.006],[x,.07+(x<0?.017:-.017),.032]],.0034,10,0);}
  const ET=[['AVSTÄMNING',.345,.0455-.006,.1],['VOLYM',.075,.044,.06],['TALA',TX,.076,.05],['LINJE 13',-.205,.107,.05],['KARLSTADS RADIO · 1962',-.39,.226,.16]];ET.forEach(([t,x,y,w],i)=>{const h=.0125,id=[[-1,-1,0,i+1],[1,-1,1,i+1],[1,1,1,i],[-1,1,0,i]].map(([a,b,u,v])=>K.v('@etikett',[x+a*h*8,y+b*h*.5,.0012],[0,0,1],u,v/8));K.q('@etikett',...id);});
  K.svarv('stal',I,[.49,.07,0],[0,0,1],[[.016,0],[.016,.006],[.011,.009],[.011,.03],[.008,.036]],20,3);K.ror('gummi',I,[[.49,.07,.03],[.49,.06,.09],[.55,.012,.16],[.72,.008,.28],[.8,.008,.6]],.0055,12,.06,2);

  // ---------- grafikens grund ----------
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error('rost: '+gl.getShaderInfoLog(x));return x;},prog=(a,b)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,a));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,b));['aP','aN','aUV'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('rost: '+gl.getProgramInfoLog(p));const u={};return {p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))};};
  const AN=gl.getExtension('EXT_texture_filter_anisotropic'),tex=(img,rep=1,mip=1)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(Array.isArray(img))gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(img));else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);if(mip)gl.generateMipmap(gl.TEXTURE_2D);if(AN&&mip)gl.texParameterf(gl.TEXTURE_2D,AN.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;},upp=(t,c)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);};
  const mk=b=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.V),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24]].forEach(([i,n,f])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,f);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(b.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return {a,n:b.I.length,m:b.m};},G=m=>Object.values(m.B).map(mk),gK=G(K),g1=G(R1),g2=G(R2),gV=G(VIS),gT=G(KN);
  const duk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];},flack=(c,w,h,n,a)=>{for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=Math.pow(Math.random(),3)*h*.12+1,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(60,34,10,'+Math.random()*a+')');g.addColorStop(1,'rgba(60,34,10,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}},SN='"Arial Narrow",Arial,sans-serif';
  // skalans tryck: stationsnamn på gulnat glas. Mellan två av namnen, blekare än resten, ett som inte finns på någon karta.
  const [sC,sc]=duk(2400,405);{const c=sc,g=c.createLinearGradient(0,0,0,405);g.addColorStop(0,'#b07a34');g.addColorStop(.5,'#f0c983');g.addColorStop(1,'#a8702c');c.fillStyle=g;c.fillRect(0,0,2400,405);for(const x of [420,1200,1980]){const q=c.createRadialGradient(x,200,30,x,200,520);q.addColorStop(0,'rgba(255,240,200,.55)');q.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=q;c.fillRect(0,0,2400,405);}flack(c,2400,405,240,.2);
    c.fillStyle=c.strokeStyle='#1b1209';c.textAlign='center';c.textBaseline='middle';for(let i=0;i<=120;i++){const x=90+i*2220/120,M=i%10===0,m=i%5===0;c.lineWidth=M?5:2.4;c.beginPath();c.moveTo(x,M?168:m?178:188);c.lineTo(x,214);c.stroke();if(M){c.font='600 34px '+SN;c.fillText(String(520+i*9),x,142);}}c.lineWidth=3;c.beginPath();c.moveTo(90,214);c.lineTo(2310,214);c.stroke();
    c.font='600 37px '+SN;[['LULEÅ',190,62],['FALUN',430,62],['KARLSTAD',690,62],['MOTALA',980,62],['HÖRBY',1250,62],['OSLO',1480,62],['KALUNDBORG',1740,62],['HILVERSUM',2090,62],['SUNDSVALL',300,274],['KIRUNA',575,274],['ÖREBRO',850,274],['VISBY',1110,274],['LAHTI',1560,274],['WARSZAWA',1850,274],['PRAHA',2180,274]].forEach(([t,x,y])=>c.fillText(t,x,y));c.globalAlpha=.42;c.font='italic 34px Georgia,serif';c.fillText('sista skiftet',1340,274);c.globalAlpha=1;c.font='30px '+SN;c.fillText('kc/s',80,356);c.fillText('MELLANVÅG',2230,356);c.lineWidth=2;for(const y of [100,312]){c.beginPath();c.moveTo(60,y);c.lineTo(2340,y);c.stroke();}}
  const [vS,vs]=duk(880,540),[vC,vc]=duk(440,270);{const c=vs,g=c.createRadialGradient(440,430,40,440,360,560);g.addColorStop(0,'#fff0c4');g.addColorStop(.6,'#e8c98a');g.addColorStop(1,'#a87c40');c.fillStyle=g;c.fillRect(0,0,880,540);flack(c,880,540,90,.16);c.lineWidth=9;c.strokeStyle='#1c130a';c.beginPath();c.arc(440,560,370,-2.36,-.95);c.stroke();c.strokeStyle='#a31f16';c.lineWidth=20;c.beginPath();c.arc(440,560,376,-.95,-.72);c.stroke();c.textAlign='center';[-20,-10,-7,-5,-3,-1,0,1,3].forEach((v,i)=>{const a=-2.36+i/8*1.64;c.strokeStyle=c.fillStyle=i>6?'#a31f16':'#1c130a';c.lineWidth=7;c.beginPath();c.moveTo(440+Math.cos(a)*370,560+Math.sin(a)*370);c.lineTo(440+Math.cos(a)*410,560+Math.sin(a)*410);c.stroke();c.font='600 38px '+SN;c.fillText(Math.abs(v),440+Math.cos(a)*448,572+Math.sin(a)*448);});c.fillStyle='#1c130a';c.font='700 54px Georgia,serif';c.fillText('VU',440,360);}
  const [oC,oc]=duk(256,256),[eC,ec]=duk(1024,512);ec.fillStyle='#0b0c0c';ec.fillRect(0,0,1024,512);ec.textAlign='center';ec.textBaseline='middle';ec.fillStyle='#d9d4c4';ET.forEach(([t],i)=>{ec.font='600 46px '+SN;ec.save();ec.translate(512,i*64+33);const w=ec.measureText(t).width;ec.scale(Math.min(1.7,960/w),1);ec.fillText(t,0,0);ec.restore();});
  const pl=r=>[128,128,Math.round(r*255),255],TXR={ror:[tex(iR),tex(iRn)],rost:[tex(iS),tex(iSn)],'@skala':[tex(sC,0),tex(pl(.5))],'@vu':[tex(vC,0),tex(pl(.4))],'@oga':[tex(oC,0),tex(pl(.2))],'@etikett':[tex(eC,0),tex(pl(.6))],'@vit':[tex([214,208,190,255]),tex(pl(.6))]};
  const MT={...MAT,ror:['ror',.75,0,[.30,.33,.30,.75]],svart:['ror',.62,0,[.030,.031,.033,.95]],bord:['rost',.62,0,[.085,.052,.030,.9]]},tB=tex(iB,0),tRu=tex(iRu,0),tD=tex(iD,0,0);
  const pS=prog(VS,FS),pK=prog(KVS,KFS),pB=prog(QVS,BFS),pC=prog(QVS,CFS),tom=gl.createVertexArray();
  const tSh=gl.createTexture(),fSh=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tSh);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tSh,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  const MS=Math.min(LITEN?2:4,gl.getParameter(gl.MAX_SAMPLES));let FB=null,RS=1;
  const ytor=(w,h)=>{if(FB)FB.del.forEach(x=>x());const del=[],T=(W,H)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,W,H);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);del.push(()=>gl.deleteTexture(t));return t;},F=c=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);del.push(()=>gl.deleteFramebuffer(f));return f;},ms=gl.createFramebuffer(),RB=(f,a)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MS,f,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r);del.push(()=>gl.deleteRenderbuffer(r));};RB(gl.RGBA16F,gl.COLOR_ATTACHMENT0);RB(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);del.push(()=>gl.deleteFramebuffer(ms));const c=T(w,h),qw=w>>2,qh=h>>2,a=T(qw,qh),b=T(qw,qh);FB={w,h,qw,qh,ms,c,a,b,fc:F(c),fa:F(a),fb:F(b),del};};

  // ---------- ljudet: allt går genom lurarna ----------
  const AC=window.AudioContext||window.webkitAudioContext;let ac=null,A={};
  try{ac=new AC();const sr=ac.sampleRate,ut=ac.createGain();ut.gain.value=o.muted?0:.95;const cp=ac.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=5;ut.connect(cp);cp.connect(ac.destination);
    const nb=ac.createBuffer(1,sr*3,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const rl=Math.floor(sr*1.1),rb=ac.createBuffer(2,rl,sr);for(let c=0;c<2;c++){const d=rb.getChannelData(c);for(let i=0;i<rl;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/rl,3.2)*.5;}const rum=ac.createConvolver();rum.buffer=rb;rum.connect(ut);
    const lur=ac.createGain();lur.connect(ut);const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=260;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3400;hp.connect(lp);lp.connect(lur);
    const g=(v,d)=>{const x=ac.createGain();x.gain.value=v;x.connect(d);return x;},pan=(p,d)=>{if(!ac.createStereoPanner)return d;const n=ac.createStereoPanner();n.pan.value=p;n.connect(d);return n;},brus=(ty,f,q,d)=>{const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const x=g(0,d);n.connect(b);b.connect(x);n.start(0,Math.random()*2);return {g:x,b};},ton=(ty,f,d)=>{const s=ac.createOscillator();s.type=ty;s.frequency.value=f;const x=g(0,d);s.connect(x);s.start();return {g:x,o:s};};
    const stot=(t,n,f,q,v,dur,d,ty='bandpass')=>{const s=ac.createBufferSource();s.buffer=nb;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const x=ac.createGain();x.gain.setValueAtTime(0,t);x.gain.linearRampToValueAtTime(v,t+n);x.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(x);x.connect(d);s.start(t,Math.random()*2);s.stop(t+dur+.05);};
    // luft genom en hals: två band som glider
    const luft=(v,d,band,topp,mal)=>{const t=ac.currentTime;for(const [a,b,q,u] of band){const s=ac.createBufferSource();s.buffer=nb;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.linearRampToValueAtTime(b,t+d);const x=ac.createGain();x.gain.setValueAtTime(0,t);x.gain.linearRampToValueAtTime(v*u,t+d*topp);x.gain.linearRampToValueAtTime(0,t+d);s.connect(f);f.connect(x);mal.forEach(m=>x.connect(m));s.start(t,Math.random()*2);s.stop(t+d+.05);}};
    const sb=[];for(let i=1;i<=3;i++)fetch('snd/skrik'+i+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>sb.push(b)).catch(()=>{});
    const rost=p=>{const m={};return k=>m[k]||(m[k]=(()=>{const u=talSyntes(k,22050,p),b=ac.createBuffer(1,u.length,22050);b.copyToChannel(u,0);return b;})());};
    const HAN=rost({f0:104,luft:.26,tempo:1.16}),AN1=rost({f0:97,sk:.94,luft:.12,tempo:1.02}),AN2=rost({f0:118,sk:1.05,luft:.4,tempo:1.22}),HON=rost({f0:196,sk:1.16,luft:.24,tempo:1.08});
    A={ut,lur,rum,HAN,AN1,AN2,HON,kan:[g(0,hp),g(0,hp),g(0,hp)],brus:brus('bandpass',1500,.5,lp),brus2:brus('highpass',2400,.6,lp),vis:ton('sine',900,lp),vis2:ton('sine',1300,lp),brum:ton('sawtooth',50,g(.5,lp)),rumb:brus('lowpass',140,.8,ut),dron:ton('sawtooth',46.2,g(.5,rum)),dron2:ton('sawtooth',49,g(.5,rum)),mus:g(0,hp),
      sag(k,b,v=1){const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=1+(Math.random()-.5)*.02;const x=g(v,A.kan[k]);s.connect(x);s.start();},
      andin(k,v=1){luft(v*1.5,.62,[[800,1700,1.8,1],[2300,3100,2.5,.4]],.7,[A.kan[k]]);},
      anda(v,p,inn){luft(v,inn?.5:.85,inn?[[900,1600,2,.8]]:[[1200,480,1.6,1],[2400,1400,2.6,.3]],.25,[pan(p,ut),rum]);},
      knack(n=1,v=.5){for(let i=0;i<n;i++){const t=ac.currentTime+i*.34+Math.random()*.03,z=pan(.15,ut);stot(t,.001,1900,2,v,.05,z);for(const [f,a,d] of [[640,.5,.12],[1480,.25,.07],[190,.6,.1]]){const s=ac.createOscillator(),x=ac.createGain();s.frequency.value=f;x.gain.setValueAtTime(v*a,t);x.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(x);x.connect(z);x.connect(rum);s.start(t);s.stop(t+d);}}},
      skrap(){const t=ac.currentTime;for(const f of [1900,2760,3350]){const s=ac.createOscillator(),b=ac.createBiquadFilter(),x=ac.createGain();s.type='sawtooth';s.frequency.setValueAtTime(f,t);for(let i=1;i<9;i++)s.frequency.linearRampToValueAtTime(f*(1+(Math.random()-.5)*.12),t+i*.16);b.type='bandpass';b.frequency.value=f*1.1;b.Q.value=7;x.gain.setValueAtTime(0,t);x.gain.linearRampToValueAtTime(.09,t+.15);x.gain.linearRampToValueAtTime(0,t+1.3);s.connect(b);b.connect(x);x.connect(pan(.2,ut));x.connect(rum);s.start(t);s.stop(t+1.4);}},
      skrik(r=1,v=1.3,lu){if(!sb.length)return;const b=sb[Math.floor(Math.random()*sb.length)];for(const [q,k] of [[r,1],[r*.6,.7]]){const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=q;const x=g(v*k,lu?hp:ut);s.connect(x);if(!lu)x.connect(rum);s.start();}},
      slag(v=1){const t=ac.currentTime,s=ac.createOscillator(),x=ac.createGain();s.frequency.setValueAtTime(110,t);s.frequency.exponentialRampToValueAtTime(24,t+1);x.gain.setValueAtTime(0,t);x.gain.linearRampToValueAtTime(v,t+.006);x.gain.exponentialRampToValueAtTime(.0001,t+1.5);s.connect(x);x.connect(ut);s.start(t);s.stop(t+1.6);for(const f of [622,659,932,988]){const q=ac.createOscillator(),y=ac.createGain();q.type='sawtooth';q.frequency.value=f;y.gain.setValueAtTime(.07*v,t);y.gain.exponentialRampToValueAtTime(.0001,t+1.1);q.connect(y);y.connect(rum);y.connect(ut);q.start(t);q.stop(t+1.2);}},
      klick(v=.4,f=1600){stot(ac.currentTime,.001,f,3,v,.04,ut);},knaster(){stot(ac.currentTime,.001,1800+Math.random()*2500,1,.25+Math.random()*.5,.03,lp);},
      hjarta(v){const t=ac.currentTime;for(const [k,a] of [[0,1],[.17,.7]]){const s=ac.createOscillator(),x=ac.createGain();s.frequency.setValueAtTime(64,t+k);s.frequency.exponentialRampToValueAtTime(36,t+k+.16);x.gain.setValueAtTime(0,t+k);x.gain.linearRampToValueAtTime(v*a,t+k+.008);x.gain.exponentialRampToValueAtTime(.0001,t+k+.2);s.connect(x);x.connect(ut);s.start(t+k);s.stop(t+k+.25);}},
      // en främmande station: en psalm på orgel, långt bort
      psalm(){const t0=ac.currentTime;[62,62,64,65,64,62,60,62,65,67,69,67,65,64,62,62].forEach((n,i)=>{const t=t0+i*.9;for(const d of [0,-12,-5]){const s=ac.createOscillator(),x=ac.createGain();s.type='triangle';s.frequency.value=440*Math.pow(2,(n+d-69)/12);x.gain.setValueAtTime(0,t);x.gain.linearRampToValueAtTime(.16,t+.08);x.gain.setValueAtTime(.16,t+.75);x.gain.linearRampToValueAtTime(0,t+.95);s.connect(x);x.connect(A.mus);s.start(t);s.stop(t+1);}});},
      tyst(to,tc=.05){A.lur.gain.setTargetAtTime(to,ac.currentTime,tc);}};
    A.brum.g.gain.value=.05;
    // rösterna räknas fram i förväg, en i taget, så att inget hackar
    ORD.forEach((w,i)=>setTimeout(()=>{try{HAN(w);AN1(w);AN2(w);if(i>9)HON(w);}catch{}},300+i*130));
  }catch(e){console.warn('[rost ljud]',e);ac=null;}
  const L=(n,...a)=>{if(ac&&A[n])try{A[n](...a);}catch(e){if(o.debug)console.error('rost ljud '+n+' '+e.message);}},sg=(n,v,tc=.05)=>{if(ac)A[n].g.gain.setTargetAtTime(v,ac.currentTime,tc);},resume=()=>{if(ac&&ac.state==='suspended')ac.resume();};

  // ---------- läget ----------
  const TAKT=2.3,st={t:0,f:.16,fM:.16,v:.5,vM:.5,minne:.45,nara:0,c:0,c1:0,c2:0,cf:0,ton:0,niv:0,slag:-3,tid:0,varv:0,fas:'sok',fasT:0,rum:0,rumM:0,rod:1,rodM:1,skala:1,skalaM:1,imma:0,hit:0,svart:0,radd:0,speg:0,spegM:0,fx:.2,near:0,end:null,endT:0,hj:0,anda:0,inn:false,knap:0,msg:{},ryck:0,knast:0,glimt:6,anf:0};
  // var på skalan rösterna ligger. Den första är han. De andra räknar också, i egen takt.
  const ST=[{f:.34,b:.34,a:.02,ph:0,k:'HAN',on:1},{f:.72,b:.72,a:.02,ph:2,off:4,k:'AN1',on:0},{f:.52,b:.52,a:.02,ph:4,off:8,k:'AN2',on:0}];
  const tl=[],om=(s,f)=>tl.push({t:st.t+s,f}),skram=v=>{st.radd=Math.max(st.radd,Math.min(1,v));},rumble=(s,w,ms)=>{try{[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected)?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,s),weakMagnitude:Math.min(1,w)});}catch{}};
  const hoppa=(i,f)=>{ST[i].b=f;L('knaster');L('knaster');};
  if(o.debug)window.ROST={st,ST,A,bot:null,stopp:null,om,get ms(){return sn;},get rs(){return RS;}};
  setTimeout(()=>say('Någon räknar, under bruset. Sök honom på skalan.',6),900);

  // ---------- styrning ----------
  const keyz={},kd=e=>{resume();keyz[e.code]=1;if(e.code==='Escape')finish('klev');if(e.code==='Space'&&!e.repeat)tala();if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();},ku=e=>{keyz[e.code]=0;},mm=e=>{if(o.touch)return;st.fM=clamp((e.clientX/innerWidth-.1)/.8,0,1);st.vM=clamp(1.08-(e.clientY/innerHeight)*1.16,0,1);};
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('mousemove',mm);$('#rostOff').onclick=e=>{e.stopPropagation();finish('klev');};
  let dr=null;if(o.touch){$('#rostTala').addEventListener('pointerdown',e=>{e.stopPropagation();resume();tala();});cv.addEventListener('pointerdown',e=>{resume();dr={id:e.pointerId,x:e.clientX,y:e.clientY,f:st.fM,v:st.vM};cv.setPointerCapture(e.pointerId);});cv.addEventListener('pointermove',e=>{if(dr&&dr.id===e.pointerId){st.fM=clamp(dr.f+(e.clientX-dr.x)/innerWidth*.9,0,1);st.vM=clamp(dr.v-(e.clientY-dr.y)/innerHeight*1.3,0,1);}});const u=()=>{dr=null;};cv.addEventListener('pointerup',u);cv.addEventListener('pointercancel',u);}else cv.addEventListener('pointerdown',()=>{resume();tala();});
  let pA=false,pBk=false;const las=dt=>{const k=keyz,x=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0);if(x){st.ryck=Math.min(1,st.ryck+dt*1.8);st.fM=clamp(st.fM+x*dt*(.05+.22*st.ryck),0,1);}else st.ryck=0;if(y)st.vM=clamp(st.vM+y*dt*.7,0,1);
    const p=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);if(p){const a=p.axes[0]||0,b=p.axes[3]||0,tr=(p.buttons[7]?.value||0)-(p.buttons[6]?.value||0);if(Math.abs(a)>.13)st.fM=clamp(st.fM+Math.sign(a)*a*a*dt*.42,0,1);if(Math.abs(b)>.15)st.vM=clamp(st.vM-b*dt*.9,0,1);if(Math.abs(tr)>.06)st.vM=clamp(st.vM+tr*dt*.9,0,1);const q=!!p.buttons[0]?.pressed,z=!!p.buttons[1]?.pressed;if(q&&!pA){resume();tala();}if(z&&!pBk)finish('klev');pA=q;pBk=z;}
    if(window.ROST?.bot){const r=window.ROST.bot(st,ST)||{};if(r.f!=null)st.fM=r.f;if(r.v!=null)st.vM=r.v;if(r.tala)tala();}};

  // ---------- talet, bruset och det bakom rutan ----------
  function visaOrd(w,c){ordE.textContent=w;ordE.style.transition='none';ordE.style.opacity=String(clamp(c*1.15,0,.92));ordE.style.filter='blur('+((1-c)*9).toFixed(1)+'px)';ordE.style.letterSpacing=((1-c)*.5+.04).toFixed(2)+'em';void ordE.offsetWidth;ordE.style.transition='opacity 1.5s ease-in .35s,filter 1.6s ease-in .35s';ordE.style.opacity='0';ordE.style.filter='blur(10px)';}
  function tick(){st.slag++;const s=st.slag;if(s<0)return;const i=s%14,varv=Math.floor(s/14);if(varv>=3)return;if(varv!==st.varv){st.varv=varv;nyttVarv(varv);}
    if(i<12){const w=ORD[i];L('sag',0,ac&&A.HAN(w));if(st.c>.12)visaOrd(w,st.c);st.ton=1;if(i===6&&st.c>.5&&!st.msg.sju){st.msg.sju=1;say('Han andades in. Före sju, som alltid.',4.5);}}
    if(i===5)om(TAKT-.78,()=>{if(st.fas!=='sok')return;L('andin',0,1);st.ton=.45;if(st.c>.35)rumble(.05,.35,420);});
    if(varv===2&&i===11){st.fas='vanta';st.fasT=0;return;}
    // de andra: samma räkning i annan takt. De andas inte.
    ST.forEach((q,n)=>{if(n&&q.on)om(n===1?.75:1.45,()=>{if(st.fas!=='sok')return;const j=(s+q.off)%14;if(j>12)return;L('sag',n,ac&&A[q.k](ORD[j]));const c=n===1?st.c1:st.c2;if(c>.2){visaOrd(ORD[j],c);st.ton=1;if(j===12){skram(.6);st.hit=.15;if(!st.msg.tr){st.msg.tr=1;say('Den sa tretton. Det är inte han.',4);}}}});});}
  function nyttVarv(n){L('klick',.5,900);if(n===1){ST[1].on=1;hoppa(0,.6);say('Bandet hoppar. Det är två som räknar nu.',5);om(9,()=>glimt(1.3));om(16,()=>hoppa(0,.43));om(21,()=>L('skrik',.7,.5,1));}
    else{ST[2].on=1;hoppa(0,.5);ST[1].b=.3;ST[2].b=.7;st.rodM=.12;say('Tre röster. Bara en av dem andas.',5);om(6,()=>{st.skalaM=.05;L('klick',.6,700);skram(.5);});om(12.5,()=>{st.skalaM=1;st.spegM=1;skram(.8);});om(14.6,()=>{st.skalaM=.05;st.spegM=0;L('anda',1.1,-.8,false);});om(15.4,()=>{st.skalaM=1;});om(17,()=>hoppa(0,.6));om(19,()=>L('skrap'));}}
  // lysröret på andra sidan rutan blinkar till. Då ser du hur nära det är.
  function glimt(d=1){if(st.fas!=='sok'||st.anf>0)return;L('klick',.16,3800);st.rumM=.9;om(.07,()=>{st.rumM=.05;});om(.16,()=>{st.rumM=1;});om(.16+d,()=>{st.rumM=.2;});om(.24+d,()=>{st.rumM=.7;});om(.32+d,()=>{st.rumM=0;});if(st.nara>.45){skram(.5+.5*st.nara);om(.2,()=>L('slag',.18+.4*st.nara));}}
  function anfall(){st.anf=3.4;st.minne-=.3;L('tyst',0,.03);st.rumM=0;st.rodM=0;st.skalaM=0;om(.7,()=>L('anda',1.3,.6,true));om(1.35,()=>{st.rum=st.rumM=1.5;st.nara=1;st.imma=1;st.fx=.16;L('slag',1.1);L('skrik',1.08,1.5);st.hit=1;skram(1);rumble(1,1,600);});om(1.85,()=>{st.rumM=0;st.rum=0;st.svart=.9;});om(2.7,()=>{st.nara=.12;st.rodM=st.varv===2?.12:1;st.skalaM=1;L('tyst',1,.4);hoppa(0,clamp(ST[0].b+(Math.random()<.5?-.14:.14),.15,.82));if(st.minne>0)say('Sänk volymen när det står vid rutan.',4);});}
  function tala(){st.knap=1;L('klick',.35,1100);rumble(.2,.2,60);if(st.fas==='vanta'&&st.fasT>1.6&&!st.end){st.fas='sagt';st.fasT=0;tl.length=0;sub.classList.remove('in');if(ac){const s=ac.createBufferSource();s.buffer=A.HON('tretton');const x=ac.createGain();x.gain.value=.9;s.connect(x);x.connect(A.ut);x.connect(A.rum);s.start();}visaOrd('tretton',1);
      om(2.6,()=>L('anda',.55,0,true));om(3.5,()=>L('anda',.8,0,false));om(4.6,()=>{st.rodM=0;st.skalaM=0;L('klick',.8,700);});om(5.9,()=>finish('klar'));}
    else if(st.fas==='sok'&&!st.msg.tid&&st.t>3){st.msg.tid=1;say('Inte än. Vänta tills han har räknat klart.',3.5);}}
  function step(dt){st.t+=dt;for(let i=tl.length-1;i>=0;i--)if(tl[i].t<=st.t){const e=tl.splice(i,1)[0];e.f();}
    const bl=1-Math.exp(-dt*13);st.f+=(st.fM-st.f)*bl;st.v+=(st.vM-st.v)*bl;
    for(const q of ST)q.f+=((q.b+Math.sin(st.t*.37+q.ph)*q.a+Math.sin(st.t*.91+q.ph*2)*q.a*.45)-q.f)*Math.min(1,dt*2.4);
    const c=i=>{const d=(st.f-ST[i].f)/.034;return Math.exp(-d*d);};st.c=c(0);st.c1=ST[1].on?c(1):0;st.c2=ST[2].on?c(2):0;st.cf=Math.max(st.c1,st.c2);
    st.knap=Math.max(0,st.knap-dt*3.5);st.anf=Math.max(0,st.anf-dt);
    if(st.fas==='sok'){st.tid+=dt;if(st.tid>=TAKT){st.tid-=TAKT;tick();}
      if(st.slag>=0&&!st.anf)st.minne=clamp(st.minne+dt*(st.c*(.2+.8*st.v)*.085-(1-st.c)*(st.t<15?.004:.021)-st.cf*.02),-.01,1);
      const k=[.8,1.05,1.3][st.varv];if(st.t>9&&!st.anf)st.nara=clamp(st.nara+dt*(st.v>.36?(st.v-.36)*.17*k:-(.36-st.v)*.34-.02),0,1.001);
      const lv=st.nara>.82?3:st.nara>.55?2:st.nara>.28?1:0;if(lv>st.near&&!st.anf){st.near=lv;if(lv===1){glimt(.9);if(!st.msg.n1){st.msg.n1=1;say('Det rör sig på andra sidan rutan.',4);}}if(lv===2){L('knack',2,.45);glimt(1.1);if(!st.msg.n2){st.msg.n2=1;say('Det hör vad du lyssnar på. Sänk volymen.',4.5);}}if(lv===3){L('knack',4,.9);L('skrap');glimt(.8);skram(.9);rumble(.6,.4,300);}}if(lv<st.near&&st.nara<[.2,.45,.7][st.near-1])st.near=lv;
      st.glimt-=dt;if(st.glimt<0&&st.t>14){st.glimt=lerp(9,4.2,st.nara)+Math.random()*3;glimt(.45+Math.random()*.6);}
      if(st.nara>=1&&!st.anf)anfall();
      if(st.minne<=0&&!st.anf)tappa();
      if(st.minne<.2&&!st.msg.lag){st.msg.lag=1;say('Du håller på att glömma hur han låter.',4);}if(st.minne>.4)st.msg.lag=0;}
    else if(st.fas==='vanta'){st.fasT+=dt;if(st.fasT>1.1&&!st.msg.ty){st.msg.ty=1;L('tyst',0,.12);st.rumM=0;st.skalaM=1;st.nara=Math.min(st.nara,.3);}if(st.fasT>2.2&&!st.msg.va){st.msg.va=1;if(st.minne>.22)say(o.touch?'Han väntar. Säg det.':'Han väntar. Säg det i mikrofonen.',9);else tappa();}if(st.fasT>5&&!st.msg.v2){st.msg.v2=1;L('anda',.4,.1,true);}if(st.fasT>11)tappa();}
    else st.fasT+=dt;
    if(st.end){st.endT-=dt;if(st.endT<=0)finish(st.end);}
    st.imma+=(ss(.5,.95,st.nara)-st.imma)*dt*.8;st.fx+=((.2+Math.sin(st.t*.21)*.07)-st.fx)*dt*.5;
    const mj=(a,b,u,n)=>a+(b-a)*Math.min(1,dt*(b>a?u:n));st.rum=mj(st.rum,st.rumM,38,26);st.rod=mj(st.rod,st.rodM,9,20);st.skala=mj(st.skala,st.skalaM,14,18);st.speg=mj(st.speg,st.spegM,5,12);
    st.hit=Math.max(0,st.hit-dt*2.4);st.svart=Math.max(0,st.svart-dt);st.radd=Math.max(0,st.radd-dt*.09);st.ton=Math.max(0,st.ton-dt*2.2);}
  function tappa(){if(st.end)return;st.end='tappad';st.endT=4.2;st.fas='slut';tl.length=0;say('Det är bara brus.',4);L('tyst',1,.2);om(1.4,()=>{st.rodM=0;});om(2.6,()=>{st.skalaM=0;L('klick',.7,700);L('tyst',0,.05);});}

  // ---------- bilden ----------
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],no=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(a,b)=>{const m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let x=0;for(let k=0;k<4;k++)x+=a[k*4+r]*b[c*4+k];m[c*4+r]=x;}return m;};
  const kam=(e,m,fov,asp,n,f)=>{const F=no([m[0]-e[0],m[1]-e[1],m[2]-e[2]]),R=no(cr(F,[0,1,0])),U=cr(R,F),t=1/Math.tan(fov/2);return mul([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],[R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,-dot(R,e),-dot(U,e),dot(F,e),1]);};
  const flytt=(x,y,z,a=0)=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x,y,z,1]);},ID=flytt(0,0,0);
  const T2=(p,n,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(n),i);},rita=g=>{gl.bindVertexArray(g.a);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0);};
  let raf=0,last=performance.now(),fin=false,acc=0,hx=0,hy=0,sn=16,ko=0,vuT=0;
  // det gröna ögat: skuggan i botten stänger sig när du ligger rätt
  function ogat(c){const x=oc,M=Math.PI/2,kil=(a0,a1)=>{x.beginPath();x.moveTo(128,128);x.arc(128,128,121,a0,a1);x.closePath();x.fill();};x.fillStyle='#020503';x.fillRect(0,0,256,256);const a=lerp(1.5,.03,Math.pow(c,.8)),fl=1+Math.sin(st.t*47)*.03,g=x.createRadialGradient(128,128,34,128,128,122);g.addColorStop(0,'rgba(120,255,190,'+.95*fl+')');g.addColorStop(.55,'rgba(40,225,130,'+.85*fl+')');g.addColorStop(1,'rgba(10,120,70,.5)');x.fillStyle=g;kil(M+a,M-a+Math.PI*2);x.fillStyle='rgba(16,70,42,.55)';kil(M-a,M+a);for(const s of [-1,1]){x.strokeStyle='rgba(190,255,220,.9)';x.lineWidth=2.5;x.beginPath();x.moveTo(128+Math.cos(M+s*a)*40,128+Math.sin(M+s*a)*40);x.lineTo(128+Math.cos(M+s*a)*120,128+Math.sin(M+s*a)*120);x.stroke();}x.fillStyle='#050706';x.beginPath();x.arc(128,128,36,0,7);x.fill();const h=x.createRadialGradient(116,114,2,128,128,38);h.addColorStop(0,'rgba(140,160,150,.35)');h.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=h;x.beginPath();x.arc(128,128,36,0,7);x.fill();upp(TXR['@oga'][0],oC);}
  function visaren(n){const x=vc;x.drawImage(vS,0,0,440,270);const a=-2.4+clamp(n,0,1.08)*1.72;for(const [ox,f] of [[5,'rgba(0,0,0,.28)'],[0,'#120c06']]){x.strokeStyle=f;x.lineWidth=3.4;x.beginPath();x.moveTo(220+ox,282+ox);x.lineTo(220+ox+Math.cos(a)*212,282+ox+Math.sin(a)*212);x.stroke();}x.fillStyle='#15100a';x.beginPath();x.arc(220,290,44,0,7);x.fill();upp(TXR['@vu'][0],vC);}
  function frame(now){if(fin)return;raf=requestAnimationFrame(frame);const ms=now-last,dt=Math.min(.05,ms/1000);last=now;sn+=(Math.min(99,ms)-sn)*.04;ko+=ms;if(ko>1800&&!document.hidden){ko=0;if(sn>23&&RS>.56){RS*=.88;sn=17;}}
    {const dpr=Math.min(devicePixelRatio||1,LITEN?1.5:2),mx=LITEN?1.2e6:5.2e6;let w=innerWidth*dpr,h=innerHeight*dpr;const k=Math.min(1,Math.sqrt(mx/(w*h)))*RS;w=Math.round(w*k);h=Math.round(h*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}if(!FB||FB.w!==w||FB.h!==h)ytor(w,h);}
    las(dt);acc+=dt;while(acc>1/120){if(!fin&&!(o.debug&&window.ROST?.stopp?.(st)))step(1/120);acc-=1/120;}const t=st.t;
    // nivån på visaren: hans röst om du ligger rätt, annars bruset
    const tyst=st.fas==='vanta'||st.fas==='sagt',mx=Math.max(st.c,st.cf),nv=clamp((st.ton*mx*.75+(1-mx)*(.2+.1*Math.random())+.06)*(.45+.75*st.v)*(tyst?.15:1)+(st.fas==='sagt'&&st.fasT<.8?.8:0),0,1.1);st.niv+=(nv-st.niv)*Math.min(1,dt*(nv>st.niv?16:5));
    if((vuT-=dt)<0){vuT=1/40;visaren(st.niv);ogat(tyst?0:mx);}
    const asp=FB.w/FB.h;hx+=((st.f-.5)*.5+Math.sin(t*.31)*.12-hx)*Math.min(1,dt*2);hy+=(Math.sin(t*.43)*.12+(st.v-.5)*.1-hy)*Math.min(1,dt*2);const rd=st.radd,sk=st.hit*.012,smal=asp<1.6?1.6/asp:1;
    const eye=[.02+hx*.05+Math.sin(t*37)*sk,.50+hy*.03+Math.cos(t*41)*sk+Math.sin(t*1.5)*.0018*(1+rd*3),1.40*smal],VP=kam(eye,[.005+hx*.012,.49,0],.70,asp,.05,8);
    const le=[-.62,1.15,.75],SM=kam(le,[0,.18,-.05],.95,1,.3,3),sv=st.svart>0?0:1,fl=.94+.06*Math.sin(t*23)*Math.sin(t*7.3)-st.nara*.22*Math.max(0,Math.sin(t*31)*Math.sin(t*5.1)),sl=st.skala*fl*sv,rod=st.rod*(.95+.05*Math.sin(t*50))*sv;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.viewport(0,0,1024,1024);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pK.p);gl.uniformMatrix4fv(pK.u('uVP'),false,SM);
    const nx=SX0+(90+st.f*2220)/2400*(SX1-SX0),delar=[[gK,ID],[g1,flytt(...AP,-(st.f-.5)*17)],[g2,flytt(...VP0,lerp(2.36,-2.36,st.v))],[gV,flytt(nx,0,0)],[gT,flytt(TX,TY,-.009*Math.min(1,st.knap*1.6))]];
    for(const [g,m] of delar){gl.uniformMatrix4fv(pK.u('uM'),false,m);for(const x of g)rita(x);}
    gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms);gl.viewport(0,0,FB.w,FB.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(pS.p);gl.uniformMatrix4fv(pS.u('uVP'),false,VP);gl.uniformMatrix4fv(pS.u('uSM'),false,SM);T2(pS,'uSh',2,tSh);gl.uniform3fv(pS.u('uCam'),eye);gl.uniform1f(pS.u('uTime'),t);gl.uniform1f(pS.u('uSpeg'),st.speg);gl.uniform1f(pS.u('uRod'),rod);
    const lit=st.fas==='vanta'&&st.fasT>2.2?.65+.35*Math.sin(t*4.4):0;gl.uniform4fv(pS.u('uL[0]'),new Float32Array([...le,1.05*(.2+.8*st.skala)*sv,-1.5,1,.55,.55*rod,.09,.33,.16,.0075*sl,-.39,.14,.13,.003*sl,OX,OY,.09,.0009*(.4+st.c)*sl,.3,1.3,.3,.5*st.rum]));gl.uniform3fv(pS.u('uLc[0]'),new Float32Array([1,.80,.58,1,.05,.03,1,.66,.3,1,.7,.36,.15,1,.5,.6,.8,.9]));
    for(const [g,m] of delar){gl.uniformMatrix4fv(pS.u('uM'),false,m);for(const x of g){const M=MT[x.m]||[x.m,.9,0],T=TXR[M[0]];T2(pS,'uA',0,T[0]);T2(pS,'uN',1,T[1]);gl.uniform1f(pS.u('uRo'),M[1]);gl.uniform1f(pS.u('uMe'),M[2]);gl.uniform4fv(pS.u('uTint'),M[3]||[0,0,0,0]);gl.uniform1f(pS.u('uEm'),x.m==='@skala'?.62*sl:x.m==='@vu'?.5*sl:x.m==='@oga'?1.5*Math.max(sl,.35*sv):g===gT?lit*1.6:g===gV?1.0*sl:0);gl.uniform1f(pS.u('uGlas'),x.m==='@skala'||x.m==='@vu'?1:0);rita(x);}}
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.fc);gl.blitFramebuffer(0,0,FB.w,FB.h,0,0,FB.w,FB.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(tom);const ru=(f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.drawArrays(gl.TRIANGLES,0,3);};
    gl.useProgram(pB.p);for(const [src,dst,x,y,b] of [[FB.c,FB.fa,1.6,0,1],[FB.a,FB.fb,0,1.6,0],[FB.b,FB.fa,3.6,0,0],[FB.a,FB.fb,0,3.6,0]]){T2(pB,'uT',0,src);gl.uniform2f(pB.u('uS'),x/FB.qw,y/FB.qh);gl.uniform1f(pB.u('uBr'),b);ru(dst,FB.qw,FB.qh);}
    // utsnittet ur bilden: rutan och mikrofonen i övre halvan
    const IA=3840/2143;let vw=.86,vh=vw*IA/asp;if(vh>.92){vh=.92;vw=vh*asp/IA;}const cx=clamp(.53+hx*.012,vw/2,1-vw/2),cy=clamp(.005+vh/2+hy*.008,vh/2,1-vh/2);
    gl.useProgram(pC.p);T2(pC,'uB',0,tB);T2(pC,'uD',1,tD);T2(pC,'uC',2,FB.c);T2(pC,'uG',3,FB.b);T2(pC,'uR',4,tRu);const U=(n,v)=>gl.uniform1f(pC.u(n),v);gl.uniform2f(pC.u('uRes'),FB.w,FB.h);gl.uniform2f(pC.u('uHuv'),-hx*.028,hy*.016);gl.uniform4f(pC.u('uV'),cx,cy,vw,vh);U('uTime',t);U('uRod',rod);U('uRum',st.rum*sv);U('uNar',Math.max(.02,st.nara));U('uFx',st.fx);U('uImma',st.imma*(.65+.35*Math.sin(t*1.9)));U('uLjus',(.35+.65*st.skala)*sv);U('uFear',rd*(.6+.4*Math.sin(t*6)));U('uBlack',st.svart>0?1:0);U('uHit',st.hit);U('uMat',sv);ru(null,cv.width,cv.height);
    // ---------- ljudet följer läget ----------
    if(ac){const T=ac.currentTime,v=.25+.95*st.v,d=Math.min(...ST.filter(q=>q.on).map(q=>Math.abs(q.f-st.f))),f=tyst?0:1;[st.c,st.c1,st.c2].forEach((x,i)=>A.kan[i].gain.setTargetAtTime((st.fas==='sok'||!i&&st.fas==='vanta'?1:0)*Math.pow(x,.8)*1.5*v,T,.04));
      const fs=st.fas==='vanta'&&st.fasT<1.1?1:f;sg('brus',(.16+.34*(1-mx))*v*fs+.004);sg('brus2',(.03+.09*(1-mx))*v*fs);A.brus.b.frequency.setTargetAtTime(1100+900*Math.abs(Math.sin(st.f*23)),T,.1);
      // tjutet: ju närmare en station, desto lägre ton, tills den försvinner
      const nr=ss(.15,.02,d)*ss(0,.02,d);sg('vis',nr*.085*v*f);A.vis.o.frequency.setTargetAtTime(90+d*15000,T,.02);sg('vis2',nr*.03*v*f);A.vis2.o.frequency.setTargetAtTime(160+d*22000,T,.02);A.mus.gain.setTargetAtTime(Math.exp(-Math.pow((st.f-.92)/.04,2))*1.1*v*f,T,.06);if(t>(st.msg.ps||0)&&f){st.msg.ps=t+14.6;A.psalm();}
      if(t>st.knast&&f){st.knast=t+.1+Math.random()*(1.1-.5*(1-mx));if(Math.random()<.35+.4*(1-mx))A.knaster();}
      sg('dron',.02+.11*st.nara+.05*rd,.4);sg('dron2',.01+.11*st.nara+.05*rd,.4);sg('rumb',.05+.12*st.nara,.4);
      if(t>st.hj&&(rd>.2||st.nara>.5)){const k=Math.max(rd,st.nara);A.hjarta(.15+.5*k);st.hj=t+1.1-.5*k;}
      if(t>st.anda&&st.nara>.5&&st.fas==='sok'&&!st.anf){st.inn=!st.inn;A.anda((st.nara-.4)*.9,.25,st.inn);st.anda=t+(st.inn?.7:1.1);}}}
  function finish(r){if(fin)return;fin=true;cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('mousemove',mm);removeEventListener('gamepadconnected',hint);box.classList.add('ut');try{if(ac){A.ut.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>ac.close(),700);}}catch{}setTimeout(()=>{box.remove();try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}if(o.debug)delete window.ROST;done({result:r});},650);}
  visaren(0);ogat(0);raf=requestAnimationFrame(frame);
  }catch(e){box.remove();fel(e);}});
}
