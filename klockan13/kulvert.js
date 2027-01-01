import {attachChallenge} from './utmaning.mjs?v=220';
// Kulverten. Under Värmeverket går fjärrvärmetunneln under älven in mot staden. Du kör verkets inspektionsvagn på räls
// genom mörkret, med en enda strålkastare. Något finns där nere. Du ser det nästan aldrig. Du hör det hela tiden.
//   Bilden     fotoinskannade ytor (CC0, img/kulv2) på en riktig tunnel. Strålkastaren kastar skuggor, ljuset syns i dimman, vått golv
//              och vatten speglar. Mörkret som följer dig är ingen figur utan en plats där ljuset tar slut, och den kastar skugga.
//   Vagnen     ett och ett halvt ton på hala skenor. Bromsar du för hårt låser hjulen. För fort i kurvan och den hoppar ur spåret.
//   Regin      tystnad, flämtningar i nacken, skrik i tunneln, ljus som dör. Händelserna ligger längs spåret och byter plats varje gång.
// Uppgiften beror på natten (task):
//   ventil   tre ångridåer stänger tunneln. Vid varje ridå sitter tre hjul. Vrid det rätta (loggboken). Du kan inte vrida och se dig om samtidigt.
//   kabel    strömmen är bruten. Kör till pumpstationen längst in. Något rullar efter dig på samma spår.
//   laga     allt är svart. Tre tändlågor. Det som andas bakom dig kommer närmare så länge du inte ser dig om.
//   spak     som kabel, men längre, bromsarna tar sämre och det är värre.
// Styrning   handkontroll: RT kör och vrider, LT bromsar (och backar från stillastående), höger spak ser dig om, LB ser bakåt, B går ut.
//            tangentbord: W kör och vrider, S bromsar och backar, musen ser dig om, C ser bakåt, Esc går ut.
//            pekskärm: spaken till höger (upp kör och vrider, ner bromsar och backar), dra i bilden för att se dig om.
// startKulvert({task,order,known,p0,near,muted,touch,debug}) svarar med ett löfte: {result:'klar'|'tagen'|'tryck'|'klev'|'ingen3d', p}.

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
const ROM=['I','II','III'],G=9.81,DS=.5,DIR='img/kulv2/';
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};

// ---------- spåret: [längd i meter, krökning (1/radie, plus = höger), lutning]. tegel = den äldsta delen, murad 1913 ----------
const BANA={
  ventil:{seg:[[40,0,0],[30,-1/30,0],[40,0,-.03],[34,1/24,0],[36,0,0],[30,0,.035],[30,-1/22,0],[70,0,0]],st:[58,142,232],jets:[],end:292,tegel:[[104,186],[250,330]]},
  laga:{seg:[[44,0,0],[34,-1/32,0],[14,0,0],[36,0,-.045],[44,0,0],[34,0,.045],[36,1/26,0],[60,0,0]],st:[60,150,262],jets:[[96,0],[214,1.7]],end:300,tegel:[[80,130],[190,330]]},
  kabel:{seg:[[40,0,0],[30,1/22,0],[26,0,0],[34,-1/17,-.02],[40,0,-.05],[52,0,0],[36,0,.05],[30,1/15,0],[34,0,0],[28,-1/19,0],[46,0,-.03],[60,0,0]],st:[],jets:[[150,0],[300,1.2]],end:432,tegel:[[92,170],[258,350]]},
  spak:{seg:[[36,0,0],[28,-1/20,0],[30,0,-.04],[30,1/15,-.02],[48,0,0],[30,0,.05],[26,-1/14,0],[30,0,0],[30,1/16,0],[40,0,-.05],[30,-1/18,0],[44,0,.03],[30,1/15,0],[62,0,0]],st:[],jets:[[120,0],[262,.8],[380,1.9]],end:470,tegel:[[60,200],[290,420]]}};
function bygg(seg){const P=[],S0=-46;let x=0,y=0,z=0,h=0,pt=0,k=0;const tot=seg.reduce((a,s)=>a+s[0],0),N=Math.ceil((tot+40-S0)/DS);
  const at=s=>{let a=0;for(const g of seg){if(s<a+g[0])return g;a+=g[0];}return [0,0,0];};
  z=-S0;for(let i=0;i<=N;i++){const s=S0+i*DS,g=s<0?[0,0,0]:at(s);k+=(g[1]-k)*.12;pt+=(g[2]-pt)*.09;P.push({s,x,y,z,h,pt,k});h+=k*DS;x+=Math.sin(h)*DS;z-=Math.cos(h)*DS;y+=pt*DS;}
  return {P,S0,tot};}

// ---------- ytorna ----------
// [bildnamn, skrovlighetens faktor, metall, färgton (rgb, hur mycket av den)]
export const MAT={bet:['bet',1,0],tegel:['tegel',1,0],golv:['golv',.95,0],ror:['ror',.8,0,[.3,.35,.29,.5]],rost:['rost',.9,.35],durk:['durk',.8,.5],stal:['rost',.42,.9,[.78,.76,.72,.92]],svart:['ror',.75,0,[.05,.05,.055,.95]],gummi:['rost',1.1,0,[.035,.035,.04,.97]],
  massing:['ror',.55,1,[1.25,.86,.36,1]],emalj:['ror',.6,0,[.95,.07,.04,.93]],gul:['ror',.8,0,[1.3,.82,.1,.85]],motor:['motor',.9,.25],lykta:['lykta',.9,.3],dunk:['dunk',.9,.1],skap:['skap',.9,.2],komp:['komp',.9,.25],skylt:['@skylt',.5,0],tavla:['@tavla',.5,0],vatten:['@vatten',.06,0]};

// ---------- formerna: hörn samlas per yta och per fyrtio meter spår ----------
const HW=1.6,HV=1.9,HT=2.9;
export function mesh(){const B={};let key='0';
  const get=m=>B[m+':'+key]||(B[m+':'+key]={m,k:+key,V:[],I:[],n:0});
  const o={B,seg(k){key=String(k);},
   v(m,p,n,u,w){const b=get(m);b.V.push(p[0],p[1],p[2],n[0],n[1],n[2],u,w);return b.n++;},
   q(m,a,b,c,d){get(m).I.push(a,b,c,a,c,d);},tri(m,a,b,c){get(m).I.push(a,b,c);},
   // låda med fasade kanter: det är kanterna som fångar ljuset
   box(m,F,x0,x1,y0,y1,z0,z1,bv=.008,us=1){const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],h=[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2];bv=Math.min(bv,h[0]*.6,h[1]*.6,h[2]*.6);
     const face=(pts,n)=>{const N=F.d(...n),ax=Math.abs(n[0])>.6?0:Math.abs(n[1])>.6?1:2,id=pts.map(p=>o.v(m,F.p(c[0]+p[0],c[1]+p[1],c[2]+p[2]),N,(ax===0?p[2]:p[0])*us,(ax===1?p[2]:p[1])*us));if(id.length===4)o.q(m,...id);else o.tri(m,...id);};
     for(let a=0;a<3;a++){const b=(a+1)%3,d=(a+2)%3;for(const s of [-1,1]){const P=(i,j)=>{const p=[0,0,0];p[a]=s*h[a];p[b]=i*(h[b]-bv);p[d]=j*(h[d]-bv);return p;},n=[0,0,0];n[a]=s;face([P(-1,-1),P(1,-1),P(1,1),P(-1,1)],n);
       for(const t of [-1,1]){const E=(u,w)=>{const p=[0,0,0];p[a]=s*(h[a]-(u?bv:0));p[b]=t*(h[b]-(u?0:bv));p[d]=w*(h[d]-bv);return p;},e=[0,0,0];e[a]=s*.707;e[b]=t*.707;face([E(0,-1),E(0,1),E(1,1),E(1,-1)],e);}}}
     for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])face([[i*h[0],j*(h[1]-bv),k*(h[2]-bv)],[i*(h[0]-bv),j*h[1],k*(h[2]-bv)],[i*(h[0]-bv),j*(h[1]-bv),k*h[2]]],[i*.577,j*.577,k*.577]);},
   // rör längs en bruten linje med mjukt böjda knän
   ror(m,F,pts,r,seg=12,bend=.08,us=1){const L=[];pts.forEach((p,i)=>{if(!i||i===pts.length-1||!bend){L.push(p);return;}const a=sub3(pts[i-1],p),b=sub3(pts[i+1],p),la=Math.hypot(...a),lb=Math.hypot(...b),d=Math.min(bend,la*.45,lb*.45),A=add3(p,a,d/la),C=add3(p,b,d/lb);for(let k=0;k<=7;k++){const t=k/7;L.push([0,1,2].map(j=>(1-t)*(1-t)*A[j]+2*t*(1-t)*p[j]+t*t*C[j]));}});
     let up=null,prev=null,len=0;L.forEach((p,i)=>{const t=norm(sub3(L[Math.min(L.length-1,i+1)],L[Math.max(0,i-1)]));if(!up)up=norm(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0]));up=norm(sub3(up,[t[0]*dot(up,t),t[1]*dot(up,t),t[2]*dot(up,t)]));const s=cross(t,up);if(i)len+=Math.hypot(...sub3(p,L[i-1]));
       const row=[];for(let j=0;j<=seg;j++){const a=2*Math.PI*j/seg,n=[0,1,2].map(k=>up[k]*Math.cos(a)+s[k]*Math.sin(a));row.push(o.v(m,F.p(p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r),F.d(...n),len*us,j/seg*Math.max(.12,r*6)*us));}
       if(prev)for(let j=0;j<seg;j++)o.q(m,prev[j],prev[j+1],row[j+1],row[j]);prev=row;});},
   // svarvad form kring en axel: profil [[radie, höjd], ...]
   svarv(m,F,c,ax,prof,seg=24,us=1){const t=norm(ax),a=norm(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),b=cross(t,a);let len=0;
     for(let i=0;i<prof.length-1;i++){const [r0,h0]=prof[i],[r1,h1]=prof[i+1],dl=Math.hypot(r1-r0,h1-h0)||1e-5,nr=(h1-h0)/dl,nh=-(r1-r0)/dl,R=[[],[]];
       for(let j=0;j<=seg;j++){const w=2*Math.PI*j/seg,e=[0,1,2].map(k=>a[k]*Math.cos(w)+b[k]*Math.sin(w)),n=F.d(...[0,1,2].map(k=>e[k]*nr+t[k]*nh));[[r0,h0,0],[r1,h1,dl]].forEach(([r,h,d],q)=>{R[q].push(o.v(m,F.p(...[0,1,2].map(k=>c[k]+e[k]*r+t[k]*h)),n,j/seg*Math.max(.15,Math.max(r0,r1)*6)*us,(len+d)*us));});}
       for(let j=0;j<seg;j++)o.q(m,R[0][j],R[0][j+1],R[1][j+1],R[1][j]);len+=dl;}},
   bult(m,F,c,ax,r=.012,h=.01){o.svarv(m,F,c,ax,[[r,0],[r,h*.8],[r*.8,h],[0,h]],6);}};return o;}
export const IDF={p:(x,y,z)=>[x,y,z],d:(x,y,z)=>[x,y,z]};

// ---------- skuggprogrammen ----------
// Mörkret i tunneln: en plats där ljuset tar slut. Samma funktion används längs blicken (så syns den) och längs ljuset (så kastar den skugga).
const FIG=`uniform vec4 uFig;uniform float uTime;
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.23)),dot(i+vec2(1,0),vec2(12.99,78.23)),dot(i+vec2(0,1),vec2(12.99,78.23)),dot(i+vec2(1,1),vec2(12.99,78.23))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float ben(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(r0,r1,t);}
float ihop(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
// för lång, för smal, armarna når nästan till knäna, huvudet hänger åt sidan. Aldrig någon skarp kant.
float figT(vec3 a,vec3 b){if(uFig.w<.01)return 1.;vec3 d=b-a;float l2=max(dot(d.xz,d.xz),1e-4),t=clamp(dot(uFig.xz-a.xz,d.xz)/l2,0.,1.);vec3 q=a+d*t;vec2 r=q.xz-uFig.xz;float y=q.y-uFig.y;if(y<-.05||y>2.4||dot(r,r)>.6)return 1.;
  vec2 n=d.xz/sqrt(l2);float s=n.x*r.y-n.y*r.x;s+=(fn(vec2(y*2.3,uTime*.45))-.5)*.05;vec2 p=vec2(s,y);
  float e=length((p-vec2(.055,1.99))/vec2(.78,1.15))-.092;e=ihop(e,ben(p,vec2(.025,1.86),vec2(0.,1.68),.04,.07),.05);e=ihop(e,ben(p,vec2(-.15,1.63),vec2(.15,1.66),.062,.058),.07);e=ihop(e,ben(p,vec2(0.,1.55),vec2(.01,.95),.15,.125),.1);
  e=ihop(e,ben(p,vec2(-.215,1.6),vec2(-.275,.74),.045,.022),.05);e=ihop(e,ben(p,vec2(.215,1.62),vec2(.245,.58),.045,.02),.05);e=ihop(e,ben(p,vec2(-.055,1.04),vec2(-.1,-.1),.1,.055),.09);e=ihop(e,ben(p,vec2(.065,1.04),vec2(.09,-.1),.1,.055),.09);
  e+=(fn(vec2(s*9.,y*6.-uTime*.8))-.5)*.09;return 1.-uFig.w*smoothstep(.085,-.05,e)*smoothstep(-.05,.5,y);}`;
const LJUS=`uniform highp sampler2DShadow uSh;uniform mat4 uSM;uniform vec3 uHp,uHd;uniform float uHI;
float kagla(vec3 p){vec3 L=p-uHp;float d=length(L),c=dot(L/d,uHd);return (smoothstep(.78,.955,c)+1.3*smoothstep(.955,.995,c)+.03*smoothstep(.1,.8,c))*uHI/(1.+.075*d*d);}`;
const VS=`#version 300 es
in vec3 aP,aN;in vec2 aUV;uniform mat4 uVP,uM;out vec3 vP,vN;out vec2 vUV;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vUV=aUV;gl_Position=uVP*w;}`;
const SVS=`#version 300 es
in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*(uM*vec4(aP,1.));}`;
const SFS=`#version 300 es
precision lowp float;void main(){}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vP,vN;in vec2 vUV;out vec4 o;
uniform sampler2D uA,uN;uniform vec4 uTint;uniform vec3 uCam,uTp;uniform float uRo,uMe,uTI,uWY,uEm,uVat,uPud,uDet,uFyll;uniform vec4 uL[7];uniform vec3 uLc[7];uniform vec4 uDk,uCL;
${LJUS}${FIG}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 A;float R,Me;vec3 N,V;
vec3 brdf(vec3 L,vec3 c){float nl=dot(N,L);if(nl<=0.)return vec3(0);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),nv=max(dot(N,V),.02),vh=max(dot(V,H),0.),a=R*R,a2=a*a,d=nh*nh*(a2-1.)+1.,D=a2/(3.1416*d*d),k=(R+1.)*(R+1.)/8.,g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
  vec3 F0=mix(vec3(.04),A,Me),F=F0+(1.-F0)*pow(1.-vh,5.);return c*nl*(A*(1.-Me)*(1.-F)/3.1416+min(D*g,60.)*F)*3.1416;}
float skugga(vec3 p){vec4 q=uSM*vec4(p,1.);if(q.w<.1)return 0.;vec3 s=q.xyz/q.w*.5+.5;if(s.x<.0||s.x>1.||s.y<0.||s.y>1.)return 1.;float r=hash(gl_FragCoord.xy)*6.28,c=cos(r),sn=sin(r),t=0.;mat2 m=mat2(c,sn,-sn,c);vec2 px=1.6/vec2(textureSize(uSh,0));s.z-=.00035;
  t+=texture(uSh,vec3(s.xy+m*vec2(.2,.3)*px,s.z));t+=texture(uSh,vec3(s.xy+m*vec2(-.6,.5)*px,s.z));t+=texture(uSh,vec3(s.xy+m*vec2(.7,-.4)*px,s.z));t+=texture(uSh,vec3(s.xy+m*vec2(-.3,-.9)*px,s.z));t+=texture(uSh,vec3(s.xy+m*vec2(.1,1.1)*px,s.z));t+=texture(uSh,vec3(s.xy+m*vec2(-1.2,-.2)*px,s.z));return t/6.;}
void main(){
  V=uCam-vP;float dist=length(V);V/=dist;N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 N0=N;
  vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 ux=dFdx(vUV),uy=dFdy(vUV);
  vec4 al=texture(uA,vUV);vec3 nt=texture(uN,vUV).rgb;A=pow(al.rgb,vec3(2.2));if(uPud!=0.)A=max(A+(A-vec3(.13))*.35,vec3(.004));R=nt.b;Me=uMe;vec2 nm=nt.rg*2.-1.;
  if(uDet>0.){vec2 u2=vUV*5.3;vec3 d2=texture(uN,u2).rgb;float k=uDet*smoothstep(5.,1.,dist);nm+=(d2.rg*2.-1.)*k;float l=dot(texture(uA,u2).rgb,vec3(.33));A*=mix(1.,.55+l*1.1,k);}
  A=mix(A,dot(A,vec3(.4,.5,.1))*3.2*uTint.rgb,uTint.a);if(uTint.a>.9)A=min(A,uTint.rgb);
  vec3 r1=cross(dy,N),r2=cross(N,dx),T=r1*ux.x+r2*uy.x,Bt=r1*ux.y+r2*uy.y;float im=inversesqrt(max(max(dot(T,T),dot(Bt,Bt)),1e-12));
  if(uVat<.5)N=normalize(T*im*nm.x+Bt*im*nm.y+N*sqrt(max(.05,1.-min(dot(nm,nm),.95))));
  R=clamp(R*uRo,.07,1.);float refl=0.;
  // väta: pölar på golvet, rinnande väggar, allt blankare nära vattnet
  float wet=smoothstep(uWY+.75,uWY+.03,vP.y);
  if(uPud>0.){float p=vn(vP.xz*.9)*.6+vn(vP.xz*2.3+7.)*.3+vn(vP.xz*7.)*.1,pu=smoothstep(.5,.6,p+wet*.35)*uPud;N=normalize(mix(N,N0,pu*.93));R=mix(R,.08,pu);A*=mix(.6,.2,pu);refl=pu;wet=max(wet,pu);}
  else if(uPud<0.){vec2 wc=vec2(dot(vP.xz,vec2(1.1,1.3)),vP.y);float st=smoothstep(.56,.8,vn(wc*vec2(1.7,.22)+3.)*.62+vn(wc*vec2(11.,.7))*.38)*smoothstep(.62,.2,abs(N0.y)),sm=vn(wc*.8)*.5+vn(wc*2.7)*.3+vn(wc*8.)*.2,w=max(st*.85,wet);A*=mix(.62,.2,smoothstep(.35,.75,sm))*mix(1.,.5,w);A*=mix(vec3(1.),vec3(.95,.8,.6),smoothstep(.55,.8,sm)*.7);A*=.55+.45*smoothstep(0.,.7,vP.y-uWY+.2);R=mix(R,.2,w);}
  else{A*=mix(1.,.6,wet);R=mix(R,min(R,.25),wet);}
  if(uVat>.5){A=vec3(.006,.008,.007);R=.07;Me=0.;vec2 w=vP.xz;float t=uTime;
    vec2 g=vec2(cos(w.x*5.1+t*1.5)*.02+cos(dot(w,vec2(9.,7.))-t*2.1)*.012,cos(w.y*4.3-t*1.2)*.02+cos(dot(w,vec2(-6.,11.))+t*1.8)*.012)+(vec2(vn(w*9.+t*.4),vn(w*9.-t*.5+4.))-.5)*.05;N=normalize(vec3(g.x,1.,g.y));refl=1.;}
  vec3 c=A*.0004*(.6+.4*N.y);
  {vec3 L=uHp-vP;float d=length(L);L/=d;float k=kagla(vP);if(k>.0005)c+=brdf(L,vec3(.96,.98,.90)*k*skugga(vP+N0*.012)*figT(uHp,vP));}
  {vec3 L=uTp-vP;float d=length(L);L/=d;c+=brdf(L,vec3(1.,.035,.012)*uTI/(.25+d*d)*figT(uTp,vP));}
  if(uCL.w>0.){vec3 L=uCL.xyz-vP;float d=length(L);L/=d;c+=brdf(L,vec3(1.,.72,.42)*uCL.w/(.06+d*d));}
  c+=A*uFyll/(1.+dist*dist);
  for(int i=0;i<7;i++){if(uL[i].w<.001)continue;vec3 L=uL[i].xyz-vP;float d=length(L);if(d>15.)continue;L/=d;c+=brdf(L,uLc[i]*uL[i].w/(.3+d*d)*smoothstep(15.,7.,d));}
  c+=A*uEm;
  if(uDk.w>0.)c*=smoothstep(uDk.w*.25,uDk.w,distance(vP,uDk.xyz));
  o=vec4(min(c,vec3(60.)),refl);}`;
const PVS=`#version 300 es
in vec3 aP;in float aS;in vec4 aC;uniform mat4 uVP;uniform vec3 uHp,uHd,uTp;uniform float uH,uLit,uHI,uTI;uniform vec4 uDk;out vec4 vC;out float vW;out vec2 vS;
void main(){gl_Position=uVP*vec4(aP,1.);vW=gl_Position.w;gl_PointSize=min(aS*uH/max(gl_Position.w,.05),900.);vec3 c=aC.rgb;vS=aC.gb;
  if(uLit>.5){c=vec3(aC.r);vec3 L=aP-uHp;float d=length(L),cc=dot(L/d,uHd),r=distance(aP,uTp);c*=.002+(smoothstep(.78,.955,cc)+.04*smoothstep(.1,.8,cc))*uHI/(1.+.075*d*d)*.1+vec3(1.,.03,.01)*uTI*.1/(.4+r*r);}
  if(uDk.w>0.)c*=smoothstep(uDk.w*.25,uDk.w,distance(aP,uDk.xyz));vC=vec4(c,aC.a*smoothstep(.15,.8,gl_Position.w));}`;
const PFS=`#version 300 es
precision highp float;in vec4 vC;in float vW;in vec2 vS;out vec4 o;uniform float uAdd,uFar,uNear,uTime;uniform sampler2D uD;uniform vec2 uRes;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 c=gl_PointCoord-.5;float r=length(c)*2.,al;
  if(uAdd>1.5){vec2 p=vec2(c.x*2.,.5-c.y);float y=p.y+.02,w=(vn(vec2(y*4.-uTime*5.,vS.x*9.))-.5)*.34*y+(vn(vec2(y*11.-uTime*9.,vS.x*3.+5.))-.5)*.16*y;float x=abs(p.x+w),b=.2*sqrt(max(y*4.,0.))*pow(max(1.-y*1.08,0.),.9)*(.85+.3*vn(vec2(uTime*7.,vS.x*20.)));float f=smoothstep(b,b*.25,x)*smoothstep(0.,.06,y),k=smoothstep(b*.75,0.,x)*smoothstep(1.,.15,y);vec3 q=mix(vec3(2.2,.42,.04),vec3(7.,3.6,1.2),k)+vec3(.1,.35,1.6)*smoothstep(.16,.02,y);o=vec4(q*f*vC.a,0.);return;}
  if(uAdd<.5&&vS.x>0.){float a=vS.y*6.28+vS.x,cs=cos(a),sn=sin(a);vec2 q=mat2(cs,sn,-sn,cs)*c;float n=vn(q*3.1+vS.x*31.)*.5+vn(q*7.3+vS.x*57.)*.3+vn(q*17.+vS.x*11.)*.2;al=smoothstep(1.,.1,r)*smoothstep(.3,.72,n+.18*(1.-r));}else{al=smoothstep(1.,.05,r);al*=al;}float z=texture(uD,gl_FragCoord.xy/uRes).r*2.-1.,w=2.*uFar*uNear/(uFar+uNear-z*(uFar-uNear));if(uAdd<.5)al*=clamp((w-vW)*2.5,0.,1.);else if(w<vW-.05)discard;al*=vC.a;o=vec4(vC.rgb*al,uAdd>.5?0.:al);}`;
const QVS=`#version 300 es
out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
// ljuset i dimman, i halv upplösning
const VFS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec2 u;out vec4 o;uniform sampler2D uD;uniform mat4 uIV;uniform vec3 uCam,uTp;uniform float uTI,uSteps,uFr;uniform vec4 uDk;uniform vec4 uL[7];uniform vec3 uLc[7];
${LJUS}${FIG}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 q=uIV*vec4(u*2.-1.,texture(uD,u).r*2.-1.,1.);vec3 P=q.xyz/q.w,d=P-uCam;float L=length(d);d/=L;L=min(L,24.);float n=uSteps,j=hash(gl_FragCoord.xy+uFr*7.3),st=L/n;vec3 c=vec3(0);
  for(float i=0.;i<n;i++){float s=(i+j)*st;vec3 p=uCam+d*s;vec4 m=uSM*vec4(p,1.);float k=kagla(p);if(m.w>.1&&k>.001){vec3 h=m.xyz/m.w*.5+.5;if(h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.)k*=texture(uSh,vec3(h.xy,h.z-.0004));k*=figT(uHp,p);}
    float f=.7+.3*sin(p.x*1.7+uTime*.35)*sin(p.y*2.3-uTime*.2)*sin(p.z*1.3+uTime*.28);float dk=uDk.w>0.?smoothstep(uDk.w*.25,uDk.w,distance(p,uDk.xyz)):1.;float r=distance(p,uTp);
    c+=(vec3(.93,.97,.92)*k*.0021*smoothstep(.2,3.,distance(p,uHp))+vec3(1.,.03,.01)*uTI*.012/(.5+r*r)*figT(uTp,p))*f*dk*st;for(int a=0;a<7;a++)if(uL[a].w>.001){float e=distance(p,uL[a].xyz);c+=uLc[a]*uL[a].w*.010/(.25+e*e)*dk*st;}}
  o=vec4(c,1.);}`;
// glöden: ljusa delar, nedskalade och suddade i två riktningar
const BFS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uStep;uniform float uBr;
void main(){vec3 c=vec3(0);float w[5]=float[5](.227,.195,.122,.054,.016);for(int i=-4;i<=4;i++){vec3 t=texture(uT,u+uStep*float(i)).rgb;if(uBr>.5)t=max(t-.55,0.)/(1.+.25*max(t.r,max(t.g,t.b)));c+=t*w[abs(i)];}o=vec4(c,1.);}`;
// slutbilden: speglingar i vätan, dimman, mörkret, glöden, filmkurvan och skärpan
const CFS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uC,uD,uV,uB;uniform mat4 uIV,uVP;uniform vec3 uCam;uniform vec2 uRes;uniform float uSSR,uFear,uBlack,uFlash,uHit,uHI;uniform vec4 uRid;uniform vec3 uRt,uRr,uHp,uHd;
${FIG}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 pos(vec2 q){vec4 p=uIV*vec4(q*2.-1.,texture(uD,q).r*2.-1.,1.);return p.xyz/p.w;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.+1.)*.08;}
vec4 ridan(vec3 P,vec3 V,float L){vec4 s=vec4(0);if(uRid.w<.02)return s;float dn=dot(V,uRt);if(abs(dn)<.05)return s;for(int i=0;i<6;i++){float of=(float(i)-2.5)*.15;if(dn>0.)of=-of;vec3 c=uRid.xyz+uRt*of*(dn>0.?-1.:1.);float t=dot(c-uCam,uRt)/dn;if(t<.1||t>L)continue;vec3 p=uCam+V*t-uRid.xyz;float x=dot(p,uRr),y=2.56-p.y;if(y<0.||y>2.7)continue;float sp=.5+y*.5,fi=float(i)*3.7;
  float nz=0.;{float k=x/.2,e=abs(fract(k+.5)-.5);nz=smoothstep(.12+y*.5,0.,e)*smoothstep(1.3,.1,y);}float f=fb(vec2(x*3.4+(vn(vec2(y*2.-uTime*3.,fi))-.5)*.7*y,y*1.15-uTime*(5.2-float(i)*.35)+fi)),g=fb(vec2(x*1.3+fi,p.y*1.6-uTime*.7));
  float d=mix(smoothstep(.36,.74,f)*.62,smoothstep(.3,.75,g)*.85,smoothstep(1.4,2.5,y))+nz*.45;d*=smoothstep(1.55,1.1,abs(x))*uRid.w*smoothstep(0.,.6,L-t);vec3 q=uCam+V*t,hl=q-uHp;float hd=length(hl),cn=smoothstep(.7,.97,dot(hl/hd,uHd));vec3 col=vec3(.94,.97,.96)*(cn*uHI/(1.+.16*hd*hd)*.17+.002)*(.25+1.1*f*f+.3*nz);float a=clamp(d*.62,0.,.8);s.rgb+=col*a*(1.-s.a);s.a+=a*(1.-s.a);}return s;}
vec3 film(vec3 c){return pow(aces(c*1.15),vec3(1./2.2));}
void main(){vec2 q=u,cc=u-.5;q+=cc*dot(cc,cc)*-.05*uFear;if(uHit>0.)q+=vec2(sin(uTime*83.),cos(uTime*71.))*.012*uHit-cc*.05*uHit;
  vec4 s=texture(uC,q);vec3 P=pos(q),V=P-uCam;float L=length(V);V/=L;vec3 c=s.rgb;if(uHit>0.){vec3 g=vec3(0);for(int i=1;i<7;i++)g+=texture(uC,q-cc*float(i)*.016*uHit).rgb;c=mix(c,g/6.,.6*min(uHit*1.6,1.));}
  if(s.a>.03&&uSSR>0.){vec3 N=normalize(vec3(sin(P.x*7.+uTime*1.1)*.008,1.,sin(P.z*6.-uTime)*.008)),Rr=reflect(V,N);float F=.03+.97*pow(1.-max(dot(-V,N),0.),5.);vec3 p=P+Rr*.03;float st=.1;vec3 hit=vec3(0);float ok=0.;
    for(int i=0;i<34;i++){p+=Rr*st;st*=1.11;vec4 k=uVP*vec4(p,1.);if(k.w<.05)break;vec2 e=k.xy/k.w*.5+.5;if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float ds=distance(uCam,pos(e)),dp=distance(uCam,p);if(dp>ds+.02&&dp<ds+st*2.2+.2){vec3 a=p-Rr*st,b=p;for(int j=0;j<5;j++){vec3 h=(a+b)*.5;vec4 kk=uVP*vec4(h,1.);e=kk.xy/kk.w*.5+.5;if(distance(uCam,h)>distance(uCam,pos(e))+.01)b=h;else a=h;}hit=min(texture(uC,e).rgb,vec3(2.));ok=smoothstep(0.,.12,min(min(e.x,1.-e.x),min(e.y,1.-e.y)));break;}}
    c=mix(c,hit*1.1,clamp(F*2.2,0.,.85)*s.a*ok*uSSR);}
  // skärpan: det som är i ljuset ska vara knivskarpt
  if(L>1.1){vec2 px=1./uRes;vec3 m=(texture(uC,q+vec2(px.x,0.)).rgb+texture(uC,q-vec2(px.x,0.)).rgb+texture(uC,q+vec2(0.,px.y)).rgb+texture(uC,q-vec2(0.,px.y)).rgb)*.25;vec3 d=s.rgb-m;c=max(c+clamp(d*.75,-.35*c-.002,.5*c+.002),0.);}
  c*=exp(-L*.03);
  vec2 hp=1./uRes;vec3 v=(texture(uV,q+hp).rgb+texture(uV,q-hp).rgb+texture(uV,q+vec2(hp.x,-hp.y)).rgb+texture(uV,q-vec2(hp.x,-hp.y)).rgb)*.25;
  float ft=figT(uCam,P);c*=mix(1.,ft,.985);v*=mix(1.,ft,.8);
  {vec4 r=ridan(P,V,L);r*=ft;c=c*(1.-r.a)+r.rgb;v*=1.-r.a*.7;}c+=v+texture(uB,q).rgb*.16;
  c=film(c*(1.-uBlack));float vg=length(cc*vec2(1.15,1.));c*=1.-smoothstep(.36-.14*uFear,.95-.2*uFear,vg)*(.75+.2*uFear);
  c+=(hash(gl_FragCoord.xy+fract(uTime)*91.7)-.5)*(.022+.02*uFear);c=mix(c,vec3(1.),uFlash);o=vec4(c,1.);}`;

export async function startKulvert(o={}){
  const cv=document.createElement('canvas');
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.debug});
  if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return {result:'ingen3d'};
  const LITEN=!!o.touch,SUF=LITEN?'_m':'';
  const box=document.createElement('div');box.id='kulv';
  box.innerHTML='<p id="kulvSub"></p><p id="kulvKeys"></p><button id="kulvOff" type="button">Gå ut</button>'+(o.touch?'<div id="kulvLever"><i></i><b>KÖR</b><b>BROMS</b></div><button id="kulvBak" type="button">Se bakåt</button>':'');
  box.prepend(cv);document.body.append(box);
  const sub=box.querySelector('#kulvSub'),keys=box.querySelector('#kulvKeys');
  sub.textContent='Trappan ner är våt. Det luktar järn.';sub.classList.add('in');
  const namn=[...new Set(Object.values(MAT).map(m=>m[0]).filter(n=>n[0]!=='@'))],IMG={},MOD={};
  const bin=async n=>{try{const r=await fetch(DIR+n+'.bin');if(!r.ok)return null;const b=await r.arrayBuffer(),h=new Uint32Array(b,0,2);return {V:new Float32Array(b,8,h[0]*8),I:new Uint32Array(b,8+h[0]*32,h[1])};}catch{return null;}};
  await Promise.all([...namn.flatMap(n=>[load(DIR+n+SUF+'.jpg').then(i=>IMG[n]=i),load(DIR+n+'_n'+SUF+'.jpg').then(i=>IMG[n+'_n']=i)]),...['motor','lykta','dunk','skap','komp'].map(n=>bin(n).then(b=>MOD[n]=b))]);
  if(namn.some(n=>!IMG[n]||!IMG[n+'_n'])||Object.values(MOD).some(m=>!m)){box.remove();return {result:'ingen3d'};}
  const TASK=BANA[o.task]?o.task:'kabel',JAKT=TASK==='kabel'||TASK==='spak',HARD=TASK==='spak',LAGA=TASK==='laga',VENT=TASK==='ventil';
  const B=BANA[TASK],{P,S0}=bygg(B.seg),END=B.end,order=o.order||[3,1,2],p0=clamp(o.p0??.15,0,.97);
  return new Promise((done,fel)=>{try{
  const hint=()=>{const pad=[...(navigator.getGamepads?.()||[])].some(p=>p&&p.connected);
    keys.textContent=pad?'RT kör'+(VENT||LAGA?' och vrider':'')+' · LT bromsar och backar · höger spak ser dig om · LB ser bakåt · B går ut':o.touch?'Spaken: upp kör'+(VENT||LAGA?' och vrider':'')+', ner bromsar och backar · dra för att se dig om':'W kör'+(VENT||LAGA?' och vrider':'')+' · S bromsar och backar · musen ser dig om · C ser bakåt · Esc går ut';};hint();addEventListener('gamepadconnected',hint);
  let subT=0;const say=(t,sec=5)=>{if(!t)return;sub.textContent=t;sub.classList.add('in');clearTimeout(subT);subT=setTimeout(()=>sub.classList.remove('in'),sec*1000);};

  // ---------- spårets ram på en given sträcka ----------
  const fr=s=>{const f=clamp((s-S0)/DS,0,P.length-1.001),i=Math.floor(f),k=f-i,a=P[i],b=P[i+1],h=lerp(a.h,b.h,k),pt=lerp(a.pt,b.pt,k),cp=1/Math.hypot(1,pt);
    const t=[Math.sin(h)*cp,pt*cp,-Math.cos(h)*cp],r=[Math.cos(h),0,Math.sin(h)],u=[r[1]*t[2]-r[2]*t[1],r[2]*t[0]-r[0]*t[2],r[0]*t[1]-r[1]*t[0]];
    return {p:[lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.z,b.z,k)],t,r,u,k:lerp(a.k,b.k,k),pt};};
  const at=(f,x,y,z=0)=>[f.p[0]+f.r[0]*x+f.u[0]*y+f.t[0]*z,f.p[1]+f.r[1]*x+f.u[1]*y+f.t[1]*z,f.p[2]+f.r[2]*x+f.u[2]*y+f.t[2]*z];
  const dir=(f,x,y,z=0)=>[f.r[0]*x+f.u[0]*y+f.t[0]*z,f.r[1]*x+f.u[1]*y+f.t[1]*z,f.r[2]*x+f.u[2]*y+f.t[2]*z];
  const ram=f=>({p:(x,y,z)=>at(f,x,y,z),d:(x,y,z)=>dir(f,x,y,z)});
  const minY=Math.min(...P.map(p=>p.y)),WY=minY+.3,depthAt=s=>Math.max(0,WY-fr(s).p[1]);

  // ---------- tunneln ----------
  const M=mesh(),SA=S0+2,SB=END+26,BIT=40,ST0=LITEN?1:.5,murad=s=>B.tegel.some(([a,b])=>s>=a&&s<b);
  const svep=(prof,m,us,step=ST0,s0=SA,s1=SB,v0=0)=>{let prev=null;const mat=typeof m==='function'?m:()=>m;
    const rad=(mm,s)=>{const f=fr(s),pr=typeof prof==='function'?prof(s):prof;let len=v0;return pr.map((q,j)=>{if(j)len+=Math.hypot(q[0]-pr[j-1][0],q[1]-pr[j-1][1]);return M.v(mm,at(f,q[0],q[1]),dir(f,q[2],q[3]),s*us,len*us);});};
    for(let s=s0;s<=s1+.001;s+=step){const k=Math.floor(s/BIT),mm=mat(s);
      if(prev){M.seg(prev.k);const r=rad(prev.m,s);for(let j=0;j<r.length-1;j++)M.q(prev.m,prev.r[j],prev.r[j+1],r[j+1],r[j]);if(prev.k===k&&prev.m===mm){prev={r,m:mm,k};continue;}}
      M.seg(k);prev={r:rad(mm,s),m:mm,k};}};
  const start=s=>M.seg(Math.floor(s/BIT));
  const linje=(x0,y0,x1,y1,nx,ny,n)=>Array.from({length:n+1},(_,i)=>[lerp(x0,x1,i/n),lerp(y0,y1,i/n),nx,ny]);
  start(SA);svep([[-HW,.0,0,1],[-.95,.0,0,1],[0,0,0,1],[.95,0,0,1],[HW,0,0,1]],'golv',.42);
  const vagg=s=>murad(s)?'tegel':'bet';
  start(SA);svep(linje(-HW,0,-HW,HV,1,0,2),vagg,.42);start(SA);svep(linje(HW,HV,HW,0,-1,0,2),vagg,.42);
  start(SA);svep(Array.from({length:25},(_,i)=>{const a=Math.PI*i/24,x=-HW*Math.cos(a),y=HV+(HT-HV)*Math.sin(a),nx=-x/(HW*HW),ny=-(y-HV)/((HT-HV)*(HT-HV)),l=Math.hypot(nx,ny)||1;return [x,y,nx/l,ny/l];}),vagg,.42,ST0,SA,SB,HV);
  // bågarna: en gjuten ring var sjätte meter, det är de som fångar ljuset och kastar skugga
  const BAGE=[[-HW,0],[-HW,HV*.5],...Array.from({length:21},(_,i)=>{const a=Math.PI*i/20;return [-HW*Math.cos(a),HV+(HT-HV)*Math.sin(a)];}),[HW,HV*.5],[HW,0]];
  for(let s=0;s<END+20;s+=6){start(s);const F=ram(fr(s)),w=.17,d=.1;const ut=BAGE.map(([x,y],i)=>{const n=y>HV?norm([-x/(HW*HW),-(y-HV)/((HT-HV)*(HT-HV)),0]):[x<0?1:-1,0,0];return {a:[x,y],b:[x+n[0]*d,y+n[1]*d],n};});let len=0;const rs=[[],[],[],[],[],[]];
    ut.forEach((q,i)=>{if(i)len+=Math.hypot(q.a[0]-ut[i-1].a[0],q.a[1]-ut[i-1].a[1]);const e=.018,bi=[q.b[0]-q.n[0]*e,q.b[1]-q.n[1]*e],L=len*.42,m='bet';
      rs[0].push(M.v(m,F.p(q.b[0],q.b[1],-w+e),F.d(...q.n),L,.02+s));rs[1].push(M.v(m,F.p(q.b[0],q.b[1],w-e),F.d(...q.n),L,.16+s));rs[2].push(M.v(m,F.p(bi[0],bi[1],-w),F.d(0,0,-1),L,s));rs[3].push(M.v(m,F.p(q.a[0],q.a[1],-w),F.d(0,0,-1),L,s-.05));rs[4].push(M.v(m,F.p(bi[0],bi[1],w),F.d(0,0,1),L,.18+s));rs[5].push(M.v(m,F.p(q.a[0],q.a[1],w),F.d(0,0,1),L,.23+s));});
    for(let i=0;i<ut.length-1;i++){M.q('bet',rs[0][i],rs[0][i+1],rs[1][i+1],rs[1][i]);M.q('bet',rs[0][i],rs[0][i+1],rs[2][i+1],rs[2][i]);M.q('bet',rs[2][i],rs[2][i+1],rs[3][i+1],rs[3][i]);M.q('bet',rs[1][i],rs[1][i+1],rs[4][i+1],rs[4][i]);M.q('bet',rs[4][i],rs[4][i+1],rs[5][i+1],rs[5][i]);}}
  // fjärrvärmerören längs vänster vägg, med bultade flänsar och järnband
  const SEG=LITEN?16:28,cirk=(cx,cy,r,n)=>Array.from({length:n+1},(_,i)=>{const a=2*Math.PI*i/n;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r,Math.cos(a),Math.sin(a)];});
  for(const y of [.62,1.34]){start(SA);svep(cirk(-1.18,y,.25,SEG),'ror',.62);
    for(let s=3;s<END+20;s+=6){start(s);const f=fr(s),F=ram(f),c=[-1.18,y,0];M.svarv('rost',F,[-1.18,y,-.045],[0,0,1],[[.25,0],[.335,0],[.34,.005],[.34,.035],[.335,.04],[.335,.05],[.34,.055],[.34,.085],[.335,.09],[.25,.09]],SEG);
      for(let j=0;j<10;j++){const a=2*Math.PI*j/10+.3;M.bult('stal',F,[-1.18+Math.cos(a)*.3,y+Math.sin(a)*.3,-.045],[0,0,-1],.02,.022);}
      const F2=ram(fr(s+2.2));M.svarv('rost',F2,[-1.18,y,-.03],[0,0,1],[[.25,0],[.262,0],[.262,.06],[.25,.06]],SEG);M.box('rost',F2,-1.6,-1.36,y-.3,y-.25,-.03,.03,.006,.9);M.box('rost',F2,-1.6,-1.58,y-.34,y+.1,-.06,.06,.004,.9);}}
  // rälsen, plattorna, sliprarna
  for(const x of [-.38,.38]){start(SA);svep([[x-.06,.028,0,1],[x-.02,.04,-.4,.9],[x-.011,.05,-1,0],[x-.011,.085,-1,0],[x-.03,.1,-1,-.2],[x-.033,.112,-1,0]],'rost',1.1,1);start(SA);svep([[x+.033,.112,1,0],[x+.03,.1,1,-.2],[x+.011,.085,1,0],[x+.011,.05,1,0],[x+.02,.04,.4,.9],[x+.06,.028,0,1]],'rost',1.1,1);start(SA);svep([[x-.033,.112,-.9,.4],[x-.026,.12,-.2,1],[x,.122,0,1],[x+.026,.12,.2,1],[x+.033,.112,.9,.4]],'stal',1.3,1);}
  for(let s=-6;s<END+16;s+=LITEN?1.5:.75){start(s);const F=ram(fr(s));M.box('golv',F,-.62,.62,-.02,.026,-.11,.11,.012,.7);if(!LITEN)for(const x of [-.38,.38])for(const e of [-.085,.085])M.bult('rost',F,[x+e,.026,0],[0,1,0],.016,.018);}
  // kablarna på höger vägg hänger mellan sina konsoler
  for(const [x,y,r,m,hg] of [[1.5,2.02,.03,'gummi',.05],[1.43,2.0,.022,'gummi',.075],[1.52,1.93,.018,'rost',.0]]){start(SA);svep(s=>{const q=((s%3)+3)%3/3;return cirk(x,y-hg*4*q*(1-q),r,LITEN?6:9);},m,1.2);}
  for(let s=0;s<END+20;s+=3){start(s);const F=ram(fr(s));M.box('rost',F,1.36,1.6,1.88,1.905,-.02,.02,.004,1);M.box('rost',F,1.585,1.6,1.8,2.1,-.035,.035,.003,1);}
  // ett avloppsgaller och skräp längs kanten gör golvet mindre rent
  let frö=7;const sl=()=>{frö=(frö*16807)%2147483647;return frö/2147483647;};
  for(let s=4;s<END+10;s+=1.1){start(s);const F=ram(fr(s)),x=sl()<.5?-.95-sl()*.4:.85+sl()*.6,g=.02+sl()*.05,n=norm([sl()-.5,1,sl()-.5]);M.svarv(murad(s)?'tegel':'golv',F,[x,0,sl()],n,[[g,-.01],[g*.95,g*.5],[g*.5,g*.85],[0,g*.9]],5,2);}
  // ---------- saker som är modeller: lampor, skåp, pumpen ----------
  const INST=[],pl=(n,s,x,y,z,X,Y,Z,sc=1)=>{const f=fr(s),a=dir(f,...X),b=dir(f,...Y),c=dir(f,...Z),p=at(f,x,y,z),m=new Float32Array([a[0]*sc,a[1]*sc,a[2]*sc,0,b[0]*sc,b[1]*sc,b[2]*sc,0,c[0]*sc,c[1]*sc,c[2]*sc,0,p[0],p[1],p[2],1]);const i={n,s,m};INST.push(i);return i;};
  const LAMP=[];for(let s=2;s<END+14;s+=12){const i=pl('lykta',s+1,0,HT-.012,0,[1,0,0],[0,0,1],[0,-1,0],.95);LAMP.push({s:s+1,p:at(fr(s+1),0,HT-.2,.08),fl:Math.random(),dead:false,cur:0,i});}
  for(let s=33;s<END;s+=54)pl('skap',s,HW-.06,1.25,0,[0,0,-1],[0,1,0],[-1,0,0]);
  if(JAKT||HARD)pl('komp',END+1.2,1.2,0,0,[1,0,0],[0,1,0],[0,0,-1],.95);
  // skyltarna
  const skylt=(s,x,y,z,i,w=.2,n=[0,0,-1])=>{start(s);const F=ram(fr(s)),u0=(i%4)/4,v0=Math.floor(i/4)/2,r=n[0]?[0,0,-1]:[1,0,0];const id=[[-1,1,0,0],[1,1,1,0],[1,-1,1,1],[-1,-1,0,1]].map(([a,b,u,v])=>M.v('skylt',F.p(x+r[0]*a*w+n[0]*.009,y+b*w,z+r[2]*a*w+n[2]*.009),F.d(...n),u0+u*.25,v0+v*.5));M.q('skylt',...id);
    M.box('stal',F,x-(n[0]?.006:w),x+(n[0]?.006:w),y-w,y+w,z-(n[0]?w:.006),z+(n[0]?w:.006),.003);for(const a of [-1,1])for(const b of [-1,1])M.bult('rost',F,[x+r[0]*a*w*.88+n[0]*.009,y+b*w*.88,z+r[2]*a*w*.88+n[2]*.009],n,.01,.008);};
  // stationerna
  const HJUL=[],ST=B.st.map((s,i)=>({s,id:i+1,done:false,rid:VENT?s+5.2:null}));
  for(const q of ST){start(q.s);const F=ram(fr(q.s));
    if(VENT){for(let i=0;i<3;i++){const z=1.0+i*1.0,y=1.22;M.ror('ror',F,[[1.5,0,z],[1.5,1.78,z]],.07,SEG,0,.7);M.svarv('rost',F,[1.5,y-.16,z],[0,1,0],[[.07,0],[.12,0],[.12,.04],[.1,.05],[.1,.27],[.12,.28],[.12,.32],[.07,.32]],SEG);M.svarv('rost',F,[1.5,y,z],[-1,0,0],[[.1,.05],[.085,.12],[.05,.14],[.03,.15]],20);M.svarv('stal',F,[1.5,y,z],[-1,0,0],[[.016,.14],[.016,.3],[0,.3]],12);
        for(let j=0;j<6;j++){const a=Math.PI*j/3;M.bult('stal',F,[1.395,y+Math.cos(a)*.075,z+Math.sin(a)*.075],[-1,0,0],.012,.014);}
        skylt(q.s,1.36,y+.4,z-.09,i,.11);HJUL.push({q,i:i+1,s:q.s,p:[1.24,y,z],ang:Math.random()*6,hot:0});}
      // ångledningen tvärs över taket där ridån kommer
      const G=ram(fr(q.rid));start(q.rid);M.ror('ror',G,[[-1.18,1.34,0],[-1.18,2.2,0],[-.7,2.62,0],[.7,2.62,0],[1.35,2.15,0]],.07,SEG,.2,.7);for(let i=0;i<9;i++)M.svarv('massing',G,[-.8+i*.2,2.56,0],[0,-1,0],[[.02,0],[.028,.01],[.028,.04],[.014,.06]],10);}
    else{M.ror('ror',F,[[1.6,.55,0],[1.3,.55,0],[1.3,1.16,0]],.035,16,.09,1.2);M.svarv('massing',F,[1.3,1.14,0],[0,1,0],[[.036,0],[.055,.01],[.055,.05],[.04,.07],[.06,.13],[.052,.135],[.034,.08],[0,.08]],28);M.svarv('rost',F,[1.42,.55,0],[1,0,0],[[.035,0],[.07,0],[.07,.03],[.035,.03]],20);skylt(q.s,1.585,1.75,0,q.id-1,.14,[-1,0,0]);}}
  if(JAKT)skylt(END,-1.05,2.2,0,3,.2);
  // slutet: en järnport i ventil- och lågturen, stoppbock vid pumpen
  {start(END+14);const F=ram(fr(END+14));M.box('rost',F,-HW,HW,0,HT,-.1,.2,.01,.7);for(let i=0;i<5;i++)M.box('rost',F,-1.45,1.45,.3+i*.5,.36+i*.5,-.15,-.1,.01,.9);for(let i=0;i<14;i++)for(const x of [-1.4,0,1.4])M.bult('stal',F,[x,.15+i*.19,-.1],[0,0,-1],.022,.018);
    start(END+9);const G=ram(fr(END+9));M.box('rost',G,-.6,.6,.45,.72,-.12,.12,.02,.9);for(const x of [-.38,.38]){M.box('rost',G,x-.06,x+.06,.1,.6,-.08,.08,.01,.9);M.ror('rost',G,[[x,.6,.1],[x,.1,.9]],.04,10,0);M.svarv('gummi',G,[x,.58,-.12],[0,0,-1],[[.09,0],[.1,.02],[.1,.07],[.07,.1],[0,.1]],20);}
    start(S0+3);M.box('rost',ram(fr(S0+3)),-HW,HW,0,HT,-.2,.2,.01,.7);}
  // vattnet
  {let prev=null;const rad=s=>{const f=fr(s),a=at(f,-HW,0),b=at(f,HW,0);a[1]=b[1]=WY;return [M.v('vatten',a,[0,1,0],0,0),M.v('vatten',b,[0,1,0],1,0)];};
    for(let s=SA;s<=SB;s+=1){if(fr(s).p[1]>WY-.005){prev=null;continue;}const k=Math.floor(s/BIT);if(prev){M.seg(prev.k);const r=rad(s);M.q('vatten',prev.r[0],prev.r[1],r[1],r[0]);if(prev.k===k){prev={r,k};continue;}}M.seg(k);prev={r:rad(s),k};}}

  // ---------- vagnen (x höger, y upp, z framåt) ----------
  const C=mesh(),R=mesh(),H=mesh(),I=IDF,sg2=LITEN?10:16;
  // durken och ramen
  C.box('durk',I,-.8,.8,.385,.4,-1.15,1.3,.004,1.15);
  for(const x of [-.77,.77])C.box('gul',I,x-.035,x+.035,.28,.4,-1.2,1.34,.008,1.4);for(const z of [-1.2,-.1,1.31])C.box('gul',I,-.8,.8,.28,.385,z-.035,z+.035,.008,1.4);
  for(const z of [-1.1,-.55,0,.55,1.1])for(const x of [-.72,.72])C.bult('stal',I,[x,.4,z],[0,1,0],.013,.009);
  // räcket: ett enda bockat rör runt fram, knärör, stolpar med svetsade fötter
  const RG='gul';C.ror(RG,I,[[-.75,.96,-.75],[-.75,.99,1.2],[.75,.99,1.2],[.75,.96,-.75]],.0215,sg2,.16,1.6);C.ror(RG,I,[[-.75,.68,-.75],[-.75,.69,1.2],[.75,.69,1.2],[.75,.68,-.75]],.016,sg2,.14,1.6);
  for(const [x,z] of [[-.75,-.75],[.75,-.75],[-.75,.25],[.75,.25],[-.56,1.2],[.56,1.2]]){C.ror(RG,I,[[x,.4,z],[x,.985,z]],.0195,sg2,0,1.6);C.svarv(RG,I,[x,.4,z],[0,1,0],[[.05,0],[.05,.007],[.026,.012],[.021,.022]],20);for(let j=0;j<4;j++){const a=Math.PI/4+Math.PI/2*j;C.bult('stal',I,[x+Math.cos(a)*.038,.407,z+Math.sin(a)*.038],[0,1,0],.0065,.006);}}
  // bakre räcket är öppet i mitten, en kedja
  C.ror('stal',I,Array.from({length:9},(_,i)=>{const q=i/8;return [lerp(-.75,.75,q),.95-.3*q*(1-q),-.75];}),.006,6,0);
  // strålkastaren: svarvat hus med kylflänsar, bygel, reflektor och glas
  const LY=.82,LZ=1.3;C.svarv('svart',I,[0,LY,LZ-.09],[0,0,1],[[0,0],[.045,.002],[.06,.012],[.062,.03],[.082,.034],[.082,.042],[.07,.044],[.07,.054],[.092,.058],[.092,.066],[.08,.068],[.08,.078],[.104,.082],[.104,.09],[.095,.092],[.112,.12],[.118,.13]],40,1.4);C.svarv('massing',I,[0,LY,LZ+.035],[0,0,1],[[.118,0],[.127,.004],[.129,.012],[.129,.026],[.124,.034],[.11,.036],[.108,.028]],40,1.4);
  C.ror('stal',I,[[-.135,LY,LZ],[-.135,LY-.14,LZ],[.135,LY-.14,LZ],[.135,LY,LZ]],.011,10,.04);for(const x of [-.135,.135])C.svarv('massing',I,[x*1.05,LY,LZ],[Math.sign(x),0,0],[[0,.02],[.02,.02],[.022,.012],[.022,0],[.012,-.01]],14);C.ror('svart',I,[[0,LY-.14,LZ],[0,.69,LZ-.02],[0,.69,1.2]],.014,10,.03);
  // instrumentbordet: snett, på två rör, med mätaren i mässing
  const K={};
  // egen ram för panelen: x längs panelen, y uppåt längs panelen, z ut mot föraren
  {const c=[.46,1.03,.9],zA=norm([-.34,.62,-.72]),xA=norm(cross([0,1,0],zA)).map(v=>-v),yA=cross(xA,zA).map(v=>v);const yy=dot(yA,[0,1,0])<0?yA.map(v=>-v):yA;K.p=(x,y,z)=>[0,1,2].map(i=>c[i]+xA[i]*x+yy[i]*y+zA[i]*z);K.d=(x,y,z)=>[0,1,2].map(i=>xA[i]*x+yy[i]*y+zA[i]*z);K.x=xA;K.y=yy;K.z=zA;}
  C.box('ror',K,-.19,.19,-.13,.15,-.1,0,.012,1.8);C.box('svart',K,-.175,.175,-.118,.138,-.004,.004,.003,2);for(const a of [-1,1])for(const b of [-1,1])C.bult('stal',K,[a*.163,b>0?.126:-.106,.004],[0,0,1],.007,.005);
  C.ror(RG,I,[[.38,.4,1.0],[.4,.98,.98]],.017,12,0);C.ror(RG,I,[[.6,.4,1.0],[.58,.98,.98]],.017,12,0);
  // mätaren
  const GX=-.045,GY=.02,GR=.098;C.svarv('massing',K,[GX,GY,.004],[0,0,1],[[GR+.018,0],[GR+.018,.02],[GR+.014,.028],[GR+.006,.031],[GR,.028],[GR-.002,.016]],48,1.6);
  {const c=C.v('tavla',K.p(GX,GY,.016),K.d(0,0,1),.5,.5),n=40;let p=null;for(let i=0;i<=n;i++){const a=2*Math.PI*i/n,v=C.v('tavla',K.p(GX+Math.cos(a)*GR,GY+Math.sin(a)*GR,.016),K.d(0,0,1),.5+Math.cos(a)*.5,.5-Math.sin(a)*.5);if(p!=null)C.tri('tavla',c,p,v);p=v;}}
  // två brytare och varningslampan
  for(const y of [-.07,-.02]){C.svarv('stal',K,[.13,y,.004],[0,0,1],[[.014,0],[.014,.006],[.009,.009],[.006,.012]],16);C.ror('stal',K,[[.13,y,.012],[.13,y+.013,.04]],.0035,8,0);}
  const VL=K.p(.13,.07,.03);C.svarv('massing',K,[.13,.07,.004],[0,0,1],[[.021,0],[.021,.01],[.017,.014]],20);
  // spaken: mässingsbåge med hack, järnarm, svart knopp
  const PV=[.13,.8,.98];C.box('svart',I,PV[0]-.045,PV[0]+.045,.4,.8,.93,1.03,.012,1.6);for(const x of [-.032,.032]){const pts=Array.from({length:15},(_,i)=>{const a=-1+2*i/14;return [PV[0]+x,PV[1]+Math.cos(a)*.12,PV[2]+Math.sin(a)*.12];});C.ror('massing',I,pts,.006,8,0);}
  H.box('stal',I,-.008,.008,-.04,.3,-.012,.012,.003,2);H.svarv('stal',I,[-.02,0,0],[1,0,0],[[0,0],[.024,0],[.024,.04],[0,.04]],18);H.svarv('gummi',I,[0,.29,0],[0,1,0],[[.009,0],[.014,.006],[.026,.022],[.031,.042],[.029,.06],[.02,.075],[0,.081]],24,2);
  // arbetslampan över instrumenten, på svanhals
  C.ror('svart',I,[[.7,.99,.7],[.72,1.22,.82],[.62,1.34,.94],[.52,1.3,.96]],.0075,10,.09);C.svarv('svart',I,[.505,1.315,.965],norm([-.12,-.9,.1]),[[.012,-.01],[.02,0],[.045,.03],[.052,.055],[.048,.056]],24,1.6);
  // slangar och kablar
  C.ror('gummi',I,[[-.2,.52,.75],[-.05,.43,.9],[.0,.44,1.1],[0,.6,1.17],[.0,LY,LZ-.085]],.012,10,.1);C.ror('gummi',I,[[-.1,.6,.8],[.15,.42,.7],[.42,.45,.95],[.47,.94,.95]],.01,10,.12);C.ror('gummi',I,[[-.7,.5,.6],[-.74,.43,.2],[-.74,.43,-.9],[-.5,.62,-1.18]],.01,8,.08);
  // baklyktan: röd, i bur
  const TP=[0,.66,-1.24];C.svarv('svart',I,[0,.66,-1.16],[0,0,-1],[[.05,0],[.07,.01],[.07,.05],[.062,.055]],24);for(let j=0;j<4;j++){const a=Math.PI/4*j;C.ror('stal',I,[[Math.cos(a)*.066,.66+Math.sin(a)*.066,-1.2],[Math.cos(a)*.05,.66+Math.sin(a)*.05,-1.28],[-Math.cos(a)*.05,.66-Math.sin(a)*.05,-1.28],[-Math.cos(a)*.066,.66-Math.sin(a)*.066,-1.2]],.004,6,.03);}C.ror('svart',I,[[0,.4,-1.16],[0,.62,-1.16]],.018,10,0);
  const VAGN=[['motor',[-.33,.4,.8],[.95,0,.3],[0,1,0],[.3,0,-.95],.88],['dunk',[-.55,.4,-.88],[.95,0,.3],[0,1,0],[-.3,0,.95],.95],['dunk',[.5,.4,-.9],[.8,0,-.6],[0,1,0],[.6,0,.8],.95]];
  // ventilhjulet (axel längs x): gjuten krans och fyra krökta ekrar
  {const r=.17,pts=Array.from({length:37},(_,i)=>{const a=2*Math.PI*i/36;return [0,Math.cos(a)*r,Math.sin(a)*r];});R.ror('emalj',I,pts,.0165,14,0,2);R.svarv('emalj',I,[.03,0,0],[-1,0,0],[[.0,.06],[.03,.06],[.036,.052],[.036,.012],[.028,0]],20);R.bult('stal',I,[-.03,0,0],[-1,0,0],.015,.014);for(let j=0;j<4;j++){const a=Math.PI/2*j,e=(q,x)=>[x,Math.cos(a+q*.22)*r*q,Math.sin(a+q*.22)*r*q];R.ror('emalj',I,[e(.12,.0),e(.45,-.012),e(.75,-.006),e(1,0)],.0105,10,.03,2);}}

  // ---------- grafikens grund ----------
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('kulvert: '+gl.getShaderInfoLog(s));return s;};
  const prog=(vs,fs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));['aP','aN','aUV','aS','aC'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('kulvert: '+gl.getProgramInfoLog(p));const u={};return {p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))};};
  const AN=gl.getExtension('EXT_texture_filter_anisotropic');gl.getExtension('OES_texture_float_linear');
  const tex=(img,rep=true)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(img.w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(img.w));else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.generateMipmap(gl.TEXTURE_2D);if(AN)gl.texParameterf(gl.TEXTURE_2D,AN.TEXTURE_MAX_ANISOTROPY_EXT,LITEN?4:12);return t;};
  const mk=b=>{const a=gl.createVertexArray();gl.bindVertexArray(a);const v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,b.V instanceof Float32Array?b.V:new Float32Array(b.V),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24]].forEach(([i,n,off])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,off);});
    const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b.I instanceof Uint32Array?b.I:new Uint32Array(b.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return {a,n:b.I.length,m:b.m,k:b.k};};
  const gM=Object.values(M.B).map(mk),gC=Object.values(C.B).map(mk),gH=Object.values(H.B).map(mk),gR=Object.values(R.B).map(mk),gMod={};for(const n in MOD)gMod[n]={...mk(MOD[n]),m:n};
  // skyltarna: emaljerad plåt, stötskadad i kanterna
  const arkC=document.createElement('canvas');arkC.width=2048;arkC.height=1024;{const c=arkC.getContext('2d');c.fillStyle='#111';c.fillRect(0,0,2048,1024);['I','II','III','P'].forEach((t,i)=>{const x=i*512;c.fillStyle='#b9ad8b';c.fillRect(x,0,512,512);c.strokeStyle='#15171c';c.lineWidth=14;c.strokeRect(x+38,38,436,436);c.fillStyle='#15171c';c.font='700 '+(t==='III'?250:300)+'px Georgia,"Times New Roman",serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+256,272);});
    for(let i=0;i<900;i++){const x=Math.random()*2048,y=Math.random()*512,r=Math.pow(Math.random(),4)*26;const g=c.createRadialGradient(x,y,0,x,y,r+1);g.addColorStop(0,'rgba(48,22,10,.85)');g.addColorStop(.6,'rgba(84,40,16,.5)');g.addColorStop(1,'rgba(84,40,16,0)');c.fillStyle=g;c.fillRect(x-r-1,y-r-1,r*2+2,r*2+2);}
    for(let i=0;i<60;i++){const x=Math.random()*2048,y=Math.random()*300,h=60+Math.random()*200,g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(70,32,12,.4)');g.addColorStop(1,'rgba(70,32,12,0)');c.fillStyle=g;c.fillRect(x,y,3+Math.random()*9,h);}}
  // mätartavlan: tryckt skala 0–13 på gulnat papper
  const tvS=LITEN?512:1024,tavS=document.createElement('canvas'),tavC=document.createElement('canvas');tavS.width=tavS.height=tavC.width=tavC.height=tvS;const tc=tavC.getContext('2d');
  {const c=tavS.getContext('2d'),S=tvS/1024;c.scale(S,S);const g=c.createRadialGradient(512,470,60,512,512,540);g.addColorStop(0,'#e6dab4');g.addColorStop(.75,'#d6c698');g.addColorStop(1,'#8e7a4c');c.fillStyle=g;c.fillRect(0,0,1024,1024);
    for(let i=0;i<500;i++){const x=Math.random()*1024,y=Math.random()*1024,r=Math.pow(Math.random(),3)*46+2,q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(96,66,26,'+(.03+Math.random()*.12)+')');q.addColorStop(1,'rgba(96,66,26,0)');c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2);}
    const an=v=>Math.PI*(.75+1.5*v/13);c.strokeStyle='#a2231a';c.lineWidth=34;c.beginPath();c.arc(512,512,392,an(11),an(13));c.stroke();c.strokeStyle='#1b1712';c.lineWidth=5;c.beginPath();c.arc(512,512,412,an(0),an(13));c.stroke();
    for(let i=0;i<=65;i++){const a=an(i/5),M5=i%5===0;c.lineWidth=M5?11:4;c.beginPath();c.moveTo(512+Math.cos(a)*(M5?352:382),512+Math.sin(a)*(M5?352:382));c.lineTo(512+Math.cos(a)*413,512+Math.sin(a)*413);c.stroke();}
    c.fillStyle='#1b1712';c.textAlign='center';c.textBaseline='middle';c.font='600 66px "Arial Narrow","Helvetica Neue",Arial,sans-serif';for(let i=0;i<=13;i++){const a=an(i);c.fillStyle=i>=11?'#8e1f17':'#1b1712';c.fillText(i,512+Math.cos(a)*300,512+Math.sin(a)*300);}
    c.fillStyle='#1b1712';c.font='600 44px "Arial Narrow",Arial,sans-serif';c.fillText('kp/cm²',512,690);c.font='italic 34px Georgia,serif';c.fillText('Karlstads stads värmeverk',512,372);c.font='28px Georgia,serif';c.fillText('1913',512,412);}
  const platt=r=>({w:[128,128,Math.round(r*255),255]});
  const TX={};for(const n of namn)TX[n]=[tex(IMG[n]),tex(IMG[n+'_n'])];TX['@skylt']=[tex(arkC,false),tex(platt(.55))];TX['@tavla']=[tex(tavS,false),tex(platt(.16))];TX['@vatten']=[tex({w:[10,12,11,255]}),tex(platt(.07))];
  let dialP=-1;function ritaDial(p){const w=p+Math.sin(st.t*23)*.0016*(1+p*3)+Math.sin(st.t*61)*.001;if(Math.abs(w-dialP)<.0006)return;dialP=w;tc.setTransform(1,0,0,1,0,0);tc.drawImage(tavS,0,0);const S=tvS/1024,a=Math.PI*(.75+1.5*clamp(w,0,1.02));const visa=(ox,oy,f)=>{tc.setTransform(S,0,0,S,0,0);tc.translate(512+ox,512+oy);tc.rotate(a);tc.fillStyle=f;tc.beginPath();tc.moveTo(-96,-13);tc.lineTo(250,-7);tc.lineTo(382,0);tc.lineTo(250,7);tc.lineTo(-96,13);tc.fill();tc.beginPath();tc.arc(0,0,36,0,7);tc.fill();};
    tc.filter='blur('+(6*S)+'px)';visa(12,18,'rgba(0,0,0,.45)');tc.filter='none';visa(0,0,'#14110d');tc.fillStyle='#8a6a34';tc.beginPath();tc.arc(0,0,15,0,7);tc.fill();gl.bindTexture(gl.TEXTURE_2D,TX['@tavla'][0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tavC);gl.generateMipmap(gl.TEXTURE_2D);}
  const pS=prog(VS,FS),pK=prog(SVS,SFS),pP=prog(PVS,PFS),pV=prog(QVS,VFS),pB=prog(QVS,BFS),pC=prog(QVS,CFS),tomVao=gl.createVertexArray();
  // skuggkartan
  const SHR=LITEN?1024:2048,tSh=gl.createTexture(),fSh=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tSh);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHR,SHR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tSh,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  // bildytorna
  const MS=Math.min(LITEN?2:4,gl.getParameter(gl.MAX_SAMPLES));let FB=null,RS=1;
  function ytor(w,h){if(FB)for(const x of FB.del)x();const del=[],T=(W,H,f,flt=gl.LINEAR)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,W,H);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,flt);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);del.push(()=>gl.deleteTexture(t));return t;},
      F=(c,d)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);if(c)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);del.push(()=>gl.deleteFramebuffer(f));return f;},
      RB=f=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MS,f,w,h);del.push(()=>gl.deleteRenderbuffer(r));return r;};
    const ms=gl.createFramebuffer(),rc=RB(gl.RGBA16F),rd=RB(gl.DEPTH_COMPONENT24);gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd);del.push(()=>gl.deleteFramebuffer(ms));
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('kulvert: ramen');
    const hw=Math.max(2,w>>1),hh=Math.max(2,h>>1),qw=Math.max(2,w>>2),qh=Math.max(2,h>>2),c=T(w,h,gl.RGBA16F),d=T(w,h,gl.DEPTH_COMPONENT24,gl.NEAREST),v=T(hw,hh,gl.RGBA16F),b1=T(qw,qh,gl.RGBA16F),b2=T(qw,qh,gl.RGBA16F);
    FB={w,h,hw,hh,qw,qh,ms,c,d,v,b1,b2,fc:F(c,d),fp:F(c),fv:F(v),f1:F(b1),f2:F(b2),del};}

  // ---------- partiklar: ånga, stänk, gnistor, damm, sken ----------
  const NP=1400,pa=new Float32Array(NP*8),pb=new Float32Array(NP*8),part=[];
  const pvao=gl.createVertexArray(),pbuf=gl.createBuffer();gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferData(gl.ARRAY_BUFFER,NP*32,gl.DYNAMIC_DRAW);
  [[0,3,0],[3,1,12],[4,4,16]].forEach(([i,n,off])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,off);});
  const spawn=q=>{if(part.length<(LITEN?420:1000))part.push(q);};
  const dust=Array.from({length:LITEN?60:150},()=>({o:[Math.random()*3-1.5,Math.random()*2.5+.2,Math.random()*16],ph:Math.random()*9}));

  // ---------- ljudet ----------
  const AC=window.AudioContext||window.webkitAudioContext;let ac=null,A={};
  try{ac=new AC();const ut=ac.createGain();ut.gain.value=o.muted?0:.95;const comp=ac.createDynamicsCompressor();comp.threshold.value=-9;comp.ratio.value=5;ut.connect(comp);comp.connect(ac.destination);
    // allt vanligt ljud går genom "värld", så att tunneln kan tystna helt innan något händer
    const varld=ac.createGain();varld.connect(ut);
    const nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const rl=Math.floor(ac.sampleRate*4.2),rb=ac.createBuffer(2,rl,ac.sampleRate);for(let c=0;c<2;c++){const d=rb.getChannelData(c);let lp=0;for(let i=0;i<rl;i++){const q=i/rl,k=lerp(.75,.08,Math.min(1,q*2.2));lp+=((Math.random()*2-1)-lp)*k;d[i]=lp*Math.pow(1-q,2.4)*(i<ac.sampleRate*.012?.2:1);}for(const [t,a] of [[.031,.5],[.067,.42],[.11,.34],[.19,.26]])d[Math.floor((t+c*.004)*ac.sampleRate)]+=a;}
    const room=ac.createConvolver();room.buffer=rb;const wet=ac.createGain();wet.gain.value=.9;room.connect(wet);wet.connect(varld);
    const room2=ac.createConvolver();room2.buffer=rb;const wet2=ac.createGain();wet2.gain.value=1;room2.connect(wet2);wet2.connect(ut);
    const bus=(dry=1,w=.5,skrack=0)=>{const g=ac.createGain();g.gain.value=dry;g.connect(skrack?ut:varld);const s=ac.createGain();s.gain.value=w;g.connect(s);s.connect(skrack?room2:room);return g;};
    const noise=(type,f,q,dest)=>{const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;n.connect(b);b.connect(g);g.connect(dest);n.start(0,Math.random()*2);return {g,b};};
    const osc=(type,f,dest,lp)=>{const os=ac.createOscillator();os.type=type;os.frequency.value=f;const g=ac.createGain();g.gain.value=0;if(lp){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=lp;os.connect(b);b.connect(g);}else os.connect(g);g.connect(dest);os.start();return {os,g};};
    const pan=(p,dest)=>{if(!ac.createStereoPanner)return dest;const n=ac.createStereoPanner();n.pan.value=p;n.connect(dest);return n;};
    const main=bus(1,.45),back=ac.createGain(),bp=ac.createStereoPanner?ac.createStereoPanner():null,blp=ac.createBiquadFilter();blp.type='lowpass';blp.frequency.value=700;back.connect(blp);if(bp){blp.connect(bp);bp.connect(bus(1,.9));}else blp.connect(bus(1,.9));
    const nara=bus(1,.05,1),langt=bus(.35,1.5,1),sb=[];for(let i=1;i<=3;i++)fetch('snd/skrik'+i+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>sb.push(b)).catch(()=>{});
    const stot=(t,n,f,q,v,dur,dest,type='bandpass')=>{const s=ac.createBufferSource();s.buffer=nb;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+n);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(dest);s.start(t,Math.random()*2);s.stop(t+dur+.05);return b;};
    A={ac,out:ut,varld,main,nb,mot:osc('sawtooth',60,main,500),mot2:osc('square',90,main,380),rum:noise('lowpass',160,.7,main),hiss:noise('highpass',3200,.5,main),sq:osc('sawtooth',2300,main,5200),sq2:osc('sawtooth',3100,main,6000),
      wat:noise('bandpass',900,.6,main),steam:noise('highpass',2400,.4,main),drone:osc('sawtooth',41,bus(1,.3),150),dron2:osc('sawtooth',43.6,bus(1,.3),190),gnal:noise('bandpass',1180,38,bus(.5,1.6)),efterR:noise('lowpass',220,.8,back),efterM:osc('sawtooth',52,back,300),bp,back,
      thump(v=.5,f=90,dest=main,when=0){const t=ac.currentTime+when,os=ac.createOscillator(),g=ac.createGain();os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f*.45,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.22);os.connect(g);g.connect(dest);os.start(t);os.stop(t+.3);},
      click(v=.2,f=2500,when=0,dest=main){stot(ac.currentTime+when,.001,f,4,v,.05,dest);},
      drip(){const t=ac.currentTime,os=ac.createOscillator(),g=ac.createGain();const f=900+Math.random()*900;os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f*1.9,t+.05);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);os.connect(g);g.connect(pan(Math.random()*2-1,bus(.4,1.6)));os.start(t);os.stop(t+.12);},
      // tystnaden: tunneln slutar låta
      tyst(sec,to=.02){const t=ac.currentTime;varld.gain.cancelScheduledValues(t);varld.gain.setTargetAtTime(to,t,.05);varld.gain.setTargetAtTime(1,t+sec,.5);},
      // ett skrik: långt borta i tunneln, eller alldeles intill
      skrik(nar,p=0,rate){if(!sb.length)return;const b=sb[Math.floor(Math.random()*sb.length)],t=ac.currentTime+.01;for(const [r,v,d] of nar?[[rate||1.05,1.5,0],[(rate||1.05)*.62,1.1,.015],[(rate||1.05)*1.5,.5,.03]]:[[rate||.8+Math.random()*.25,.95,0],[.52,.5,.08]]){const s=ac.createBufferSource();s.buffer=b;s.playbackRate.setValueAtTime(r,t+d);if(!nar)s.playbackRate.linearRampToValueAtTime(r*.82,t+d+3);const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=nar?9000:1500+Math.random()*900;const g=ac.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(pan(p,nar?nara:langt));s.start(t+d);}},
      // slaget: mullret och klustret när något plötsligt är där
      slag(v=1){const t=ac.currentTime;const os=ac.createOscillator(),g=ac.createGain();os.frequency.setValueAtTime(110,t);os.frequency.exponentialRampToValueAtTime(22,t+1.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1.1*v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+1.7);os.connect(g);g.connect(nara);os.start(t);os.stop(t+1.8);
        for(const f of [622,659,698,932,988,1397]){const s=ac.createOscillator(),q=ac.createGain();s.type='sawtooth';s.frequency.setValueAtTime(f*.97,t);s.frequency.linearRampToValueAtTime(f*1.04,t+.9);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.075*v,t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+1.3);s.connect(q);q.connect(langt);q.connect(nara);s.start(t);s.stop(t+1.4);}stot(t,.004,2400,.6,.6*v,.5,nara);},
      // ett andetag: luft genom en trång hals, med lite röst i botten. in = inandning
      anda(v,p,tat,inn){const t=ac.currentTime,d=(inn?.42:.62)*(1.25-.55*tat),dst=pan(p,bus(1,.22,1));for(const [f0,f1,q,k] of inn?[[900,1700,2.2,.8],[2600,3400,3,.35]]:[[1300,520,1.8,1],[2500,1500,2.6,.3]]){const s=ac.createBufferSource();s.buffer=nb;const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0*(.92+Math.random()*.16),t);b.frequency.linearRampToValueAtTime(f1,t+d);const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*k,t+d*(inn?.6:.18));g.gain.linearRampToValueAtTime(0,t+d);s.connect(b);b.connect(g);g.connect(dst);s.start(t,Math.random()*2);s.stop(t+d+.05);}
        if(!inn){const os=ac.createOscillator(),am=ac.createOscillator(),ag=ac.createGain(),b=ac.createBiquadFilter(),g=ac.createGain();os.type='sawtooth';os.frequency.setValueAtTime(74+Math.random()*14,t);os.frequency.linearRampToValueAtTime(52,t+d);am.frequency.value=23+Math.random()*9;ag.gain.value=v*.11;am.connect(ag);ag.connect(g.gain);b.type='bandpass';b.frequency.value=430;b.Q.value=1.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.17,t+.1);g.gain.linearRampToValueAtTime(0,t+d);os.connect(b);b.connect(g);g.connect(dst);os.start(t);am.start(t);os.stop(t+d);am.stop(t+d);}},
      // hjärtat, inifrån
      hjarta(v){const t=ac.currentTime;for(const [k,a] of [[0,1],[.17,.7]]){const os=ac.createOscillator(),g=ac.createGain();os.frequency.setValueAtTime(64,t+k);os.frequency.exponentialRampToValueAtTime(36,t+k+.16);g.gain.setValueAtTime(0,t+k);g.gain.linearRampToValueAtTime(v*a,t+k+.008);g.gain.exponentialRampToValueAtTime(.0001,t+k+.2);os.connect(g);g.connect(ut);os.start(t+k);os.stop(t+k+.25);}},
      // springande steg som kommer genom tunneln och går förbi
      lopp(framifran){const t=ac.currentTime,n=17;for(let i=0;i<n;i++){const q=i/(n-1),a=Math.pow(1-Math.abs(q-.72)/.72,1.6),tt=t+i*.145+Math.random()*.018,d=pan((framifran?1:-1)*(q<.72?.15:.8),bus(1,.7,1));stot(tt,.002,q%2?900:700,1.2,.75*a+.03,.09,d);const os=ac.createOscillator(),g=ac.createGain();os.frequency.setValueAtTime(120,tt);os.frequency.exponentialRampToValueAtTime(50,tt+.08);g.gain.setValueAtTime(.7*a,tt);g.gain.exponentialRampToValueAtTime(.0001,tt+.12);os.connect(g);g.connect(d);os.start(tt);os.stop(tt+.15);}},
      // slag mot rören, som vandrar
      rorslag(n=5,fr0=-.8,to=.8){const t=ac.currentTime;for(let i=0;i<n;i++){const tt=t+i*(.34-.03*i),d=pan(lerp(fr0,to,i/(n-1||1)),bus(.8,1.1));for(const [f,v,dc] of [[186,.4,1.1],[433,.22,.8],[911,.12,.5],[1630,.06,.3]]){const os=ac.createOscillator(),g=ac.createGain();os.frequency.value=f*(1+Math.random()*.02);g.gain.setValueAtTime(v,tt);g.gain.exponentialRampToValueAtTime(.0001,tt+dc);os.connect(g);g.connect(d);os.start(tt);os.stop(tt+dc);}stot(tt,.001,1800,1,.3,.04,d);}},
      glas(v=.6,p=0){const t=ac.currentTime,d=pan(p,bus(1,.8));stot(t,.001,5200,.7,v,.12,d,'highpass');for(let i=0;i<9;i++)stot(t+.03+Math.random()*.4,.001,3000+Math.random()*5000,9,v*.5*Math.random(),.07,d);},
      plask(v=1){const t=ac.currentTime,b=stot(t,.02,500,.6,v,.9,bus(1,.8,1),'lowpass');b.frequency.setValueAtTime(400,t);b.frequency.linearRampToValueAtTime(2600,t+.12);b.frequency.exponentialRampToValueAtTime(300,t+.8);},
      gnissel(v=.2,dur=1.6){const t=ac.currentTime;for(const f of [640,1310,2090]){const os=ac.createOscillator(),g=ac.createGain();os.type='sawtooth';os.frequency.setValueAtTime(f,t);for(let i=1;i<8;i++)os.frequency.linearRampToValueAtTime(f*(1+(Math.random()-.5)*.18),t+dur*i/8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.25,t+.1);g.gain.linearRampToValueAtTime(0,t+dur);const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f*1.5;b.Q.value=3;os.connect(b);b.connect(g);g.connect(main);os.start(t);os.stop(t+dur);}}};
  }catch(e){console.warn('[kulvert ljud]',e);ac=null;}
  const sg=(n,v,tc=.06)=>{if(ac&&A[n])A[n].g.gain.setTargetAtTime(v,ac.currentTime,tc);},L=(n,...a)=>{if(ac&&A[n])try{A[n](...a);}catch{}};
  const resume=()=>{if(ac&&ac.state==='suspended')ac.resume();};

  // ---------- läget ----------
  const st={s:6,v:0,lat:0,sq:0,lookX:0,lookY:0,back:false,p:p0,t:0,dir:1,armed:true,lock:false,spin:false,u:0,power:0,brake:0,yaw:0,pit:0,roll:0,bump:0,jn:0,done:[],fel:0,
    gap:JAKT?(HARD?34:46):1e9,eS:-40,eV:0,eOn:false,end:null,endT:0,scald:0,derail:0,stun:0,near:0,msg:{},lastDrip:0,holdEnd:0,
    q:null,val:0,vrid:0,hota:0,bakT:99,ser:false,radd:0,ljus:1,ljusM:1,fig:{s:0,x:0,w:0,m:0,sn:9},hit:0,flash:0,svart:0,pass:0,passS:0,anda:0,inn:false,hj:0,slapp:0,frusen:0};
  const rise=(1-p0)/(JAKT?270:VENT?250:270);
  const jets=B.jets.map(([s,ph])=>({s,ph,on:false})),RID=VENT?ST.map(q=>({s:q.rid,q,on:true,k:1})):[];
  if(LAGA)LAMP.forEach(l=>l.dead=true);else if(VENT)LAMP.forEach((l,i)=>{if(i%3!==0||i%7===5)l.dead=true;});
  LAMP[0].dead=false;
  if(JAKT){const last=LAMP.reduce((a,l)=>Math.abs(l.s-END)<Math.abs(a.s-END)?l:a);last.goal=true;}
  const inp={u:0,back:false,keys:{},lever:0,mx:0,my:0,drag:null};

  // ---------- regin ----------
  const tl=[];const om=(sec,fn)=>tl.push({t:st.t+sec,fn});
  const ljus=v=>{st.ljusM=v;};
  const figur=(s,x,w=1,sn=12)=>{st.fig.s=s;st.fig.x=x;st.fig.m=w;st.fig.sn=sn;if(sn>90)st.fig.w=w;};
  const skram=v=>{st.radd=Math.min(1,Math.max(st.radd,v));};
  const H1={
    // någon skriker, långt fram eller långt bak
    skrik(){const fram=Math.random()<.5;L('tyst',1.1,.15);om(.8,()=>{L('skrik',false,fram?.2:-.2);skram(.55);});om(2.6,()=>L('rorslag',3));if(Math.random()<.5)om(3.4,()=>L('skrik',false,-.5,.6));},
    // steg springer genom mörkret, förbi vagnen och bort
    lopp(){L('lopp',true);skram(.6);om(1.55,()=>{st.bump=.05;rumble(.7,.3,180);ljus(.25);});om(1.75,()=>ljus(1));om(2.9,()=>L('anda',.5,-.7,.4,false));},
    // allt ljus dör. I mörkret andas det. När lampan kommer tillbaka står det framför dig.
    mork(){const d=HARD?3.6:2.7;L('tyst',d+.3,.05);L('click',.5,1200);ljus(0);st.slapp=d+.6;skram(.7);for(let i=0;i<4;i++)om(.7+i*(d-.8)/4,()=>L('anda',.5+i*.17,i%2?.75:-.75,.35+i*.15,!(i%2)));
      om(d,()=>{figur(st.s+Math.max(4.2,Math.abs(st.v)*.75+3.4),(Math.random()-.5)*.5,1,99);ljus(1.15);L('slag',1);L('skrik',true,0);skram(1);st.hit=.9;rumble(1,1,450);});om(d+.42,()=>ljus(0));om(d+.62,()=>{figur(st.s+3.6,0,1,99);ljus(1.3);st.hit=.6;});om(d+.8,()=>{ljus(0);figur(0,0,0,99);});om(d+1.5,()=>{L('click',.4,1500);ljus(.5);});om(d+1.62,()=>ljus(.1));om(d+1.8,()=>ljus(1));},
    // lamporna spricker en efter en, mot dig
    lampor(){const a=LAMP.filter(l=>!l.dead&&!l.goal&&l.s>st.s+6&&l.s<st.s+86).sort((x,y)=>y.s-x.s);if(a.length<2)return H1.mork();skram(.6);L('tyst',.6,.2);a.forEach((l,i)=>om(.5+i*.36-Math.min(.2,i*.03)*i*.3,()=>{l.dead=true;L('glas',.22+.5*(i+1)/a.length,(i%2?.3:-.3));gnistor(l.p);st.bump=.012;}));const e=.5+a.length*.33+.25;om(e,()=>{L('glas',.8,0);L('slag',.55);ljus(0);skram(.9);rumble(.8,.8,250);});om(e+1.1,()=>L('anda',.95,.4,.7,false));om(e+1.8,()=>ljus(1));},
    // något kliver på vagnen bakom dig. Det släpper först när du ser dig om.
    pass(){st.pass=1;st.passS=0;st.bump=.09;L('thump',.95,58);L('gnissel',.2,1.3);rumble(1,.4,300);skram(.8);say('Vagnen tyngs ner bakom dig.',3.5);om(3.2,()=>{if(st.pass)say(o.touch?'Något står på vagnen. Håll ”Se bakåt”.':'Något står på vagnen. Se dig om.',4);});},
    // något i vattnet tar tag
    vatten(){if(depthAt(st.s)<.05)return H1.skrik();L('plask',1);st.v*=.3;st.bump=.07;st.hit=.35;skram(.85);rumble(1,.8,350);for(let i=0;i<50;i++)stank(1.6);say('Något håller i hjulen.',3);om(.9,()=>L('plask',.7));om(1.7,()=>{L('skrik',false,0,.5);});},
    // den står längst bort i ljuset. Den är borta när du kommer fram.
    star(){figur(st.s+19,(Math.random()<.5?-1:1)*.25,.97,1.4);st.fig.bort=1;skram(.5);L('tyst',2.4,.12);},
    // slag i rören som kommer närmare, och sedan ett skrik ur själva röret
    ror(){L('rorslag',6,.9,-.9);skram(.5);om(2.1,()=>{L('skrik',true,-.85,.72);st.hit=.3;skram(.85);st.bump=.04;});om(2.3,()=>{ljus(.2);});om(2.5,()=>ljus(1));}};
  // händelserna ligger på bestämda avstånd, men vilken som kommer var är olika varje gång
  const blanda=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const REGI=(()=>{const lagg=(S,E)=>S.map((s,i)=>({s:s+Math.random()*8-4,n:E[i]}));
    if(TASK==='kabel')return [...lagg([34],['skrik']),...lagg([78,112,236,276,318,362],blanda(['mork','pass','lampor','ror','lopp','star'])),{s:176,n:'vatten'},{s:404,n:'skrik'}];
    if(HARD)return [...lagg([30],['ror']),...lagg([66,100,196,232,268,306,384,420],blanda(['mork','pass','lampor','mork','lopp','star','pass','ror'])),{s:150,n:'vatten'},{s:342,n:'vatten'}];
    if(LAGA)return [...lagg([28],['skrik']),...lagg([92,118,182,214,238],blanda(['mork','lopp','ror','pass','star']))];
    return [...lagg([30],['ror']),...lagg([84,112,170,200],blanda(['star','lopp','mork','skrik'])),{s:247,n:'lampor'},{s:268,n:'mork'}];})();
  if(o.debug)window.KULV={A,L,tagen,klar,st,inp,ST,B,LAMP,jets,REGI,H1,HJUL,bot:null,fr,depthAt,ljus,figur,get rs(){return RS;},get ms(){return snitt;}};
  const INTRO={ventil:o.known?'Ångan stänger tunneln på tre ställen. Vrid rätt hjul vid varje. Loggen: '+order.map(n=>ROM[n-1]).join(', ')+'.':'Ångan stänger tunneln på tre ställen. Vid varje sitter tre hjul. Ordningen stod i loggen. Du läste den inte.',kabel:'Strömmen är bruten. Pumpstationen ligger längst in i tunneln.',spak:'Samma tunnel, längre in. Bromsarna tar sämre i natt.',laga:'Allt är svart. Tre tändlågor längs tunneln. Se dig om ibland.'};
  setTimeout(()=>say(INTRO[TASK],7),700);

  // ---------- styrning ----------
  const kd=e=>{resume();inp.keys[e.code]=true;if(e.code==='Escape')finish('klev');if(['KeyW','KeyS','KeyC','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();},ku=e=>{inp.keys[e.code]=false;};
  const mm=e=>{if(o.touch)return;inp.mx=clamp((e.clientX/innerWidth-.5)*2,-1,1);inp.my=clamp((e.clientY/innerHeight-.5)*2,-1,1);};
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('mousemove',mm);
  box.querySelector('#kulvOff').onclick=()=>finish('klev');
  if(o.touch){const lv=box.querySelector('#kulvLever'),kn=lv.querySelector('i'),bk=box.querySelector('#kulvBak');
    const setL=e=>{const r=lv.getBoundingClientRect();inp.lever=clamp(-((e.clientY-r.top)/r.height-.5)*2.3,-1,1);if(Math.abs(inp.lever)<.12)inp.lever=0;kn.style.top=(50-inp.lever*43)+'%';};
    lv.addEventListener('pointerdown',e=>{resume();lv.setPointerCapture(e.pointerId);setL(e);e.stopPropagation();});lv.addEventListener('pointermove',e=>{if(lv.hasPointerCapture(e.pointerId))setL(e);});
    const rel=e=>{inp.lever=0;kn.style.top='50%';};lv.addEventListener('pointerup',rel);lv.addEventListener('pointercancel',rel);
    bk.addEventListener('pointerdown',e=>{inp.back=true;e.stopPropagation();});bk.addEventListener('pointerup',()=>inp.back=false);bk.addEventListener('pointercancel',()=>inp.back=false);
    box.addEventListener('pointerdown',e=>{resume();if(e.target===cv)inp.drag={id:e.pointerId,x:e.clientX,y:e.clientY,mx:inp.mx,my:inp.my};});
    box.addEventListener('pointermove',e=>{const d=inp.drag;if(d&&d.id===e.pointerId){inp.mx=clamp(d.mx-(e.clientX-d.x)/innerWidth*2.4,-1,1);inp.my=clamp(d.my-(e.clientY-d.y)/innerHeight*2,-1,1);}});
    const up=e=>{if(inp.drag&&inp.drag.id===e.pointerId){inp.drag=null;}};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);}
  else box.addEventListener('pointerdown',resume);
  let padB=false;
  function readInput(dt){let u=0,lx=inp.mx,ly=inp.my,back=inp.back||!!inp.keys.KeyC;
    const k=inp.keys,ku2=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown||k.Space?1:0);
    const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);
    if(pad){const rt=pad.buttons[7]?.value||0,lt=pad.buttons[6]?.value||0;if(rt>.03||lt>.03)u=rt-lt;const ax=pad.axes[2]||0,ay=pad.axes[3]||0;if(Math.abs(ax)>.14||Math.abs(ay)>.14){lx=ax;ly=ay;}
      if(pad.buttons[4]?.pressed||pad.buttons[11]?.pressed)back=true;const b=!!pad.buttons[1]?.pressed;if(b&&!padB)finish('klev');padB=b;if(rt>.05||lt>.05)resume();}
    if(o.touch&&inp.lever)u=inp.lever;
    // tangenterna rampas, så att ett kort tryck ger lite broms och ett långt ger full
    inp.u=ku2?clamp(inp.u+(ku2-inp.u)*Math.min(1,dt*(ku2<0?2.2:3.2)),-1,1):u?u:inp.u*Math.max(0,1-dt*9);
    if(window.KULV&&window.KULV.bot){const r=window.KULV.bot(st)||{};if(r.u!=null)inp.u=r.u;if(r.back!=null)back=r.back;if(r.lx!=null)lx=r.lx;if(r.ly!=null)ly=r.ly;}
    st.u=Math.abs(inp.u)<.04?0:inp.u;st.lookX=lx;st.lookY=ly;st.back=back;}

  // ---------- fysiken ----------
  const fart=()=>Math.abs(st.v);
  function step(dt){st.t+=dt;for(let i=tl.length-1;i>=0;i--)if(tl[i].t<=st.t){const e=tl.splice(i,1)[0];e.fn();}
    const f=fr(st.s),dep=depthAt(st.s),wetRail=dep>0||depthAt(st.s-14)>0||depthAt(st.s+14)>0,mu=(wetRail?.14:.24)*(HARD?.85:1);
    // ser du dig om?
    st.ser=Math.cos(st.yaw)<-.25;if(st.ser)st.bakT=0;else st.bakT+=dt;
    // vid ett hjul eller en låga låses vagnen, och kör-reglaget vrider i stället
    const q=ST.find(q=>!q.done&&(VENT?st.s>q.s-2.4&&st.s<q.rid-.9:Math.abs(q.s-st.s)<1.5));
    if(q&&fart()<1.15&&st.u>-.22&&st.stun<=0){if(st.q!==q){st.q=q;st.vrid=0;st.armed=false;L('click',.3,900);if(VENT)say(o.touch?'Titta på ett hjul och håll spaken uppåt.':'Titta på ett hjul och håll kör för att vrida.',4.5);else say('Håll kör för att slå gnistan.',3.5);}}
    else if(st.q&&(!q||st.u<-.22))st.q=null;
    const mv=fart()>.12?Math.sign(st.v):0;let power=0,brake=0,pd=st.dir;
    if(st.q){st.v*=Math.max(0,1-dt*8);if(fart()<.05)st.v=0;power=0;brake=1;if(VENT){const m=clamp(st.s,q.s-.35,q.s+.15);st.s+=clamp(m-st.s,-dt*1.1,dt*1.1);}vrida(dt);}
    else if(st.stun>0){st.stun-=dt;brake=1;}
    else if(mv){if(st.u*mv>0)power=Math.abs(st.u);else if(st.u)brake=Math.abs(st.u);st.armed=false;pd=mv;}
    else{if(!st.armed){if(Math.abs(st.u)<.15)st.armed=true;brake=1;}else if(Math.abs(st.u)>.22){power=Math.abs(st.u);pd=Math.sign(st.u);}else brake=.6;}
    if(st.pass)power*=.42;if(st.slapp>0)st.slapp-=dt;
    st.power=power;st.brake=brake;st.dir=pd;
    let a=0;
    if(!st.q){const want=power*1.7*(1-fart()/9.6);st.spin=want>mu*G&&fart()<3;a+=pd*Math.max(0,Math.min(want,mu*G*(st.spin?.82:1)));
      const bw=brake*(HARD?1.9:2.7);if(mv){if(bw>mu*G*1.05)st.lock=true;else if(bw<mu*G*.8)st.lock=false;a-=mv*(st.lock?mu*G*.5:bw);}else st.lock=false;
      a-=G*f.t[1];if(mv)a-=mv*(.035+.004*st.v*st.v+dep*(.6+.12*st.v*st.v)+(st.pass?.35:0));
      const v0=st.v;st.v+=a*dt;if(mv&&st.v*v0<0)st.v=0;if(!mv&&!power&&fart()<.25)st.v=0;
      st.v=clamp(st.v,-9.2,9.2);st.s+=st.v*dt;}else{st.spin=false;st.lock=false;}
    if(st.s<4){st.s=4;if(st.v<-1.5)krock();st.v=0;}
    if(st.s>END+6.9){st.s=END+6.9;if(st.v>1.5)krock();st.v=0;}
    const lat=st.v*st.v*Math.abs(f.k);st.lat=lat;st.sq=sstep(1.5,2.5,lat);
    if(lat>2.75&&st.derail<=0){st.derail=2.6;st.v=0;st.stun=2.6;st.svart=1.4;say('Vagnen hoppar ur spåret. Du lyfter tillbaka den. Det tar tid.',4);st.p+=.07*(1-p0);rumble(1,1,500);L('thump',.9,60);L('click',.5,1800,.05);L('gnissel',.5,.9);om(1.1,()=>L('anda',.9,-.6,.5,false));}
    if(st.derail>0)st.derail-=dt;
    const jn=Math.floor(st.s/6);if(jn!==st.jn){st.jn=jn;st.bump=Math.max(st.bump,.035*Math.min(1,fart()/4));const v=clamp(fart()/7,.08,1),d2=1.3/Math.max(1,fart());L('thump',.34*v,95);L('click',.16*v,2400);if(ac){A.thump(.3*v,88,A.main,d2);A.click(.14*v,2200,d2);}rumble(.15+.25*Math.min(1,fart()/8),.2,60);}
    st.bump*=Math.max(0,1-dt*9);st.p=Math.min(1,st.p+rise*dt);st.radd=Math.max(0,st.radd-dt*.045);
    // ångan
    for(const j of jets){const per=LAGA?3.4:4.6,ph=((st.t+j.ph)%per)/per;j.on=ph<(LAGA?.5:.4);if(j.on&&Math.abs(st.s-j.s)<1.3)branna();}
    for(const r of RID){r.k+=((r.on?1:0)-r.k)*Math.min(1,dt*1.6);if(r.on&&st.s>r.s-1.5){st.s=r.s-1.5;branna();st.v=-1.6;}}
    if(st.scald>0)st.scald-=dt;
    // händelserna
    if(!st.end&&!st.q&&st.slapp<=0&&!st.pass)for(const e of REGI)if(!e.d&&st.s>e.s){e.d=1;if(st.s<e.s+14&&!(END-st.s<24&&JAKT))H1[e.n]();break;}
    // den som står i ljuset är borta när du kommer fram
    {const g=st.fig;g.w+=(g.m-g.w)*Math.min(1,dt*g.sn);if(g.bort&&(g.s-st.s<6.5||st.ser)){g.bort=0;ljus(0);L('slag',.5);L('skrik',true,0,.8);skram(.95);st.hit=.5;g.m=0;g.sn=99;om(.35,()=>ljus(1));}}
    // passageraren
    if(st.pass){st.passS+=dt;if(st.ser&&st.passS>.8){st.pass=0;const s=st.s-2.35;figur(s,.1,1,99);L('slag',1);L('skrik',true,0);st.hit=1;skram(1);rumble(1,1,500);om(.38,()=>{ljus(0);figur(0,0,0,99);st.bump=.08;L('thump',.8,50);});om(1.5,()=>ljus(1));}
      else if(st.passS>13){st.pass=0;st.p=Math.min(1,st.p+.08*(1-p0));ljus(0);L('slag',1);L('skrik',true,.5);st.hit=1;st.stun=1.2;skram(1);say('En hand, iskall, runt handleden. Sedan ingenting.',4);om(1.6,()=>ljus(1));}}
    // det som kommer efter
    if(JAKT&&!st.end){if(!st.eOn&&(st.t>7||st.s>40)){st.eOn=true;st.eS=st.s-st.gap;say('Bakom dig börjar något rulla.',4.5);}
      if(st.eOn){const want=((HARD?5.9:5.3)+Math.min(1.3,st.t*.01)+(st.s-st.eS>36?1.5:0))*(depthAt(st.eS)>.02?.72:1)*clamp((END-10-st.eS)/40,.15,1)*(st.slapp>0||st.pass?.75:1)*(st.ser?.8:1);st.eV+=(want-st.eV)*Math.min(1,dt*.6);st.eS+=st.eV*dt;st.gap=st.s-st.eS;
        for(const l of LAMP)if(l.s<st.eS+3&&!l.dead&&!l.goal){l.dead=true;if(st.gap<60)L('glas',.12,-.2);}
        const lv=st.gap<10?3:st.gap<18?2:st.gap<28?1:0;if(lv>st.near){st.near=lv;say(o.near&&o.near[lv]?o.near[lv]:['','Det är närmare nu.','Ljuset bakom dig slocknar.','Det är alldeles bakom vagnen.'][lv],4);}if(st.gap>34)st.near=0;
        if(st.gap<1.8)tagen();}
      if(Math.abs(st.s-END)<3.2&&fart()<.05){const h0=st.holdEnd;st.holdEnd+=dt;if(st.holdEnd>.2&&!st.msg.pump){st.msg.pump=1;say('Pumpen. Du vevar. Ett varv, två.',3);}
        if(Math.floor(st.holdEnd*2.6)!==Math.floor(h0*2.6)){L('gnissel',.25,.4);L('click',.3,1400);}if(st.holdEnd>2.8)klar();}
      else if(fart()>.05)st.holdEnd=0;
      if(!st.msg.nara&&st.s>END-60){st.msg.nara=1;say('Ljuset längst fram är pumpstationen. Stanna vid skylten.',5);}}
    // ventilturen slutar vid järnporten, och sista biten är något efter dig
    if(VENT&&!st.end&&st.done.length>=3){if(!st.eOn){st.eOn=true;st.eS=st.s-30;st.eV=2;say('Den sista ridån faller. Något springer i tunneln bakom dig.',4.5);L('lopp',false);}st.eV+=((5.1+(st.s-st.eS>26?2:0))-st.eV)*Math.min(1,dt*.7);st.eS+=st.eV*dt;st.gap=st.s-st.eS;if(st.gap<1.8)tagen();if(st.s>END)klar();}
    // hotet när du står still: det kommer närmare så länge du inte ser det
    if((LAGA||VENT)&&!st.end){const still=st.q?1:fart()<.6&&st.s>20?.45:0;if(st.ser){if(st.hota>.45){figur(st.s-2.5-3.5*(1-st.hota),0,Math.min(1,st.hota+.25),9);}st.hota=Math.max(0,st.hota-dt*1.25);if(st.hota<=.02&&!st.fig.bort)st.fig.m=0;}
      else{if(!st.fig.bort&&!tl.length)st.fig.m=0;st.hota=Math.min(1,st.hota+dt*still*(.105+.018*st.done.length+(st.u>.2?.045:0))-dt*(still?0:.12));st.hota=Math.max(0,st.hota);
        if(st.hota>.5&&!st.msg.tips){st.msg.tips=1;say(o.touch?'Flämtningar, alldeles bakom dig. Håll ”Se bakåt”.':'Flämtningar, alldeles bakom dig. Se dig om.',4);}
        if(st.hota>=1){st.hota=0;st.vrid=0;st.p=Math.min(1,st.p+.13*(1-p0));L('tyst',1.4,.02);ljus(0);om(.5,()=>{figur(st.s+3.3,.1,1,99);ljus(1.4);L('slag',1);L('skrik',true,0);st.hit=1;skram(1);rumble(1,1,600);});om(.85,()=>{ljus(0);figur(0,0,0,99);});om(2.1,()=>ljus(1));st.stun=1.6;}}}
    if(st.p>=1&&!st.end){st.end='tryck';st.endT=1.6;ljus(0);L('slag',.8);}
    if(st.end){st.endT-=dt;if(st.endT<=0)finish(st.end);}
    for(const k of ['hit','flash'])st[k]=Math.max(0,st[k]-dt*(k==='hit'?2.6:1.6));st.svart=Math.max(0,st.svart-dt);st.ljus+=(st.ljusM-st.ljus)*Math.min(1,dt*(st.ljusM<st.ljus?45:26));
  }
  function tagen(){if(st.end)return;st.end='tagen';st.endT=2.5;tl.length=0;st.pass=0;L('tyst',3,.01);ljus(0);st.stun=9;om(.75,()=>L('anda',1.1,0,.2,false));om(1.45,()=>{figur(st.s+3.3,.05,1,99);ljus(1.5);L('slag',1.2);L('skrik',true,0,1.15);st.hit=1.3;skram(1);rumble(1,1,900);});om(2.0,()=>{ljus(0);st.svart=3;});}
  function klar(){if(st.end)return;st.end='klar';st.endT=3.2;tl.length=0;st.pass=0;st.stun=9;L('thump',.7,60);for(const l of LAMP)if(Math.abs(l.s-st.s)<60)l.dead=false;figur(0,0,0,99);ljus(1);
    // ljuset kommer tillbaka. Det är då det viskar.
    om(1.5,()=>{L('tyst',3,.02);ljus(0);for(const l of LAMP)l.dead=true;});om(2.1,()=>L('anda',1.15,.55,.15,false));om(2.5,()=>{st.svart=3;});}
  function krock(){st.stun=2.2;st.flash=.6;st.bump=.12;rumble(1,1,500);L('thump',1,50);L('click',.6,1500);L('rorslag',2);say('Vagnen slår i stoppet.',3);}
  function branna(){if(st.scald>0)return;st.scald=2.2;st.p=Math.min(1,st.p+.05*(1-p0));st.flash=.85;say('Ångan slår rakt över spåret. Trycket stiger.',3.5);rumble(.6,1,400);}
  // hjulet du tittar på, och vridningen
  function vrida(dt){const q=st.q;if(VENT){const ey=at(fr(st.s),0,1.5,.1);let b=null,bd=.93;for(const h of HJUL)if(h.q===q){const d=norm(sub3(at(fr(h.s),...h.p),ey)),k=dot(d,st.F||[0,0,1]);if(k>bd){bd=k;b=h;}}if(b!==st.val){st.val=b;st.vrid=0;}}
    const jobb=st.u>.25&&!st.ser&&st.stun<=0&&(!VENT||st.val);
    if(!jobb){st.vrid=Math.max(0,st.vrid-dt*.1);return;}
    const v0=st.vrid;st.vrid+=dt/(VENT?3.6:3.2);if(VENT){st.val.ang+=dt*2.3;if(Math.floor(v0*9)!==Math.floor(st.vrid*9)){L('gnissel',.28+.2*Math.random(),.45);rumble(.2,.35,70);}}else if(Math.floor(v0*5)!==Math.floor(st.vrid*5)){L('click',.5,3200);gnistor(at(fr(q.s),1.3,1.3,0));rumble(.1,.4,50);}
    if(st.vrid<1)return;st.vrid=0;
    const fel=VENT&&st.val.i!==order[st.done.length];
    if(fel){st.fel++;st.p=Math.min(1,st.p+.08*(1-p0));st.hota=Math.min(.8,st.hota+.25);say('Fel hjul. Något skriker i rören.'+(o.known?' Loggen: '+order.map(n=>ROM[n-1]).join(', ')+'.':''),5);L('rorslag',4,.8,-.8);L('skrik',true,.6,.8);st.hit=.4;skram(.9);rumble(1,.6,400);return;}
    q.done=true;st.done.push(q.id);st.q=null;st.armed=false;st.hota=0;rumble(.5,.3,300);L('thump',.6,70);
    if(VENT){const r=RID.find(r=>r.q===q);r.on=false;L('tyst',1.2,.3);say('Hjulet tar emot. Ångan dör.',3.5);}
    else{L('slag',.25);const i=st.done.length;say(i<3&&o.near&&o.near[i]?o.near[i]:'Lågan tar.',4.5);if(i<3){// i skenet från lågan står den, längre in
        om(.9,()=>{figur(st.s+(i===1?9:6),(i===1?.35:-.2),.95,3);});om(i===1?2.3:1.9,()=>{ljus(0);figur(0,0,0,99);L('skrik',false,.1,.9);skram(.8);});om(i===1?2.8:2.7,()=>ljus(1));}else klar();}}
  const gnistor=p=>{for(let i=0;i<(LITEN?10:26);i++)spawn({p:p.slice(),v:[(Math.random()-.5)*3,Math.random()*1.6-.6,(Math.random()-.5)*3],life:.3+Math.random()*.6,age:0,size:.004+Math.random()*.006,grow:0,c:[60,26,6],a:1,lit:0,gr:6});};
  const stank=k=>{const f=fr(st.s),dep=depthAt(st.s),sd=Math.random()<.5?-1:1;spawn({p:at(f,sd*(.45+Math.random()*.4),dep+.03,(Math.random()-.3)*1.8),v:dir(f,sd*(1+Math.random()*2)*k*.6,(1.2+Math.random()*2)*k,st.v*.5+(Math.random()-.5)*k),life:.8,age:0,size:.02+Math.random()*.05,grow:.12,c:[.8,0,0],a:.7,lit:1,gr:7});};

  // ---------- bilden ----------
  const ID4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),NEAR=.06,FAR=160;
  const mul=(a,b)=>{const m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let x=0;for(let k=0;k<4;k++)x+=a[k*4+r]*b[c*4+k];m[c*4+r]=x;}return m;};
  const persp=(fov,asp,n,fa)=>{const t=1/Math.tan(fov/2);return [t/asp,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];};
  const vy=(e,R,U,F)=>[R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,-dot(R,e),-dot(U,e),dot(F,e),1];
  const inv=m=>{const r=new Float32Array(16),[a,b,c,d,e,f,g,h,i,j,k,l,n,o2,p,q]=m,A0=a*f-b*e,A1=a*g-c*e,A2=a*h-d*e,A3=b*g-c*f,A4=b*h-d*f,A5=c*h-d*g,B0=i*o2-j*n,B1=i*p-k*n,B2=i*q-l*n,B3=j*p-k*o2,B4=j*q-l*o2,B5=k*q-l*p,D=1/(A0*B5-A1*B4+A2*B3+A3*B2-A4*B1+A5*B0);
    r.set([(f*B5-g*B4+h*B3)*D,(c*B4-b*B5-d*B3)*D,(o2*A5-p*A4+q*A3)*D,(k*A4-j*A5-l*A3)*D,(g*B2-e*B5-h*B1)*D,(a*B5-c*B2+d*B1)*D,(p*A2-n*A5-q*A1)*D,(i*A5-k*A2+l*A1)*D,(e*B4-f*B2+h*B0)*D,(b*B2-a*B4-d*B0)*D,(n*A4-o2*A2+q*A0)*D,(j*A2-i*A4-l*A0)*D,(f*B1-e*B3-g*B0)*D,(a*B3-b*B1+c*B0)*D,(o2*A1-n*A3-p*A0)*D,(i*A3-j*A1+k*A0)*D]);return r;};
  // lokal ram (x,y,z-axlar i spårets ram) till världen
  const ruta=(f,p,X=[1,0,0],Y=[0,1,0],Z=[0,0,1],sc=1)=>{const a=dir(f,...X),b=dir(f,...Y),c=dir(f,...Z),q=at(f,...p);return new Float32Array([a[0]*sc,a[1]*sc,a[2]*sc,0,b[0]*sc,b[1]*sc,b[2]*sc,0,c[0]*sc,c[1]*sc,c[2]*sc,0,q[0],q[1],q[2],1]);};
  let raf=0,last=performance.now(),dialT=0,fin=false,acc=0,ram0=0,snitt=16,koll=0;
  function size(){const dpr=Math.min(devicePixelRatio||1,LITEN?1.5:2),max=LITEN?1.1e6:3.8e6;let w=innerWidth*dpr,h=innerHeight*dpr;const k=Math.min(1,Math.sqrt(max/(w*h)))*RS;w=Math.round(w*k);h=Math.round(h*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}if(!FB||FB.w!==w||FB.h!==h)ytor(w,h);}
  // bilden anpassar sig efter datorn: hellre lite lägre upplösning än hack
  function takt(ms){snitt+=(ms-snitt)*.04;koll+=ms;if(koll<1800||document.hidden)return;koll=0;if(snitt>23&&RS>.56){RS=Math.max(.55,RS*.88);snitt=17;}else if(snitt<12.5&&RS<1){RS=Math.min(1,RS*1.08);}}
  const T2=(p,n,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(n),i);};
  let matNu='';
  function yta(p,m,k={}){const key=m+(k.em||0);const [n,ro,me,ti]=MAT[m];T2(p,'uA',0,TX[n][0]);T2(p,'uN',1,TX[n][1]);gl.uniform1f(p.u('uRo'),ro);gl.uniform1f(p.u('uMe'),me);gl.uniform4fv(p.u('uTint'),ti||[0,0,0,0]);gl.uniform1f(p.u('uEm'),k.em||0);gl.uniform1f(p.u('uVat'),m==='vatten'?1:0);
    gl.uniform1f(p.u('uPud'),k.vagn?0:m==='golv'?1:m==='bet'||m==='tegel'?-1:0);gl.uniform1f(p.u('uDet'),LITEN?0:m==='bet'||m==='tegel'||m==='golv'?.55:m==='ror'||m==='rost'||m==='gul'||m==='emalj'?.35:0);}
  const rita=g=>{gl.bindVertexArray(g.a);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0);};
  const rumble=(s,w,ms)=>{try{const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);pad?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,s),weakMagnitude:Math.min(1,w)});}catch{}};
  const session=attachChallenge('kulvert',o,ac,elapsed=>{inp.keys={};inp.lever=inp.u=0;inp.back=false;inp.drag=null},()=>finish('klev'),()=>'Kontrollera reglagen',()=>fin||st.end);
  function frame(now){if(fin)return;raf=requestAnimationFrame(frame);if(session.block()){last=now;return;}const ms=now-last,dt=Math.min(.05,ms/1000);last=now;takt(Math.min(100,ms));size();readInput(dt);ram0++;
    acc+=dt;while(acc>1/120){if(!fin&&!(o.debug&&window.KULV?.stopp?.(st)))step(1/120);acc-=1/120;}
    const t=st.t,f=fr(st.s),fa=fr(st.s+2.2*(st.back?-1:1));
    // blicken: på vagnen, lite in i kurvan, gungar och rycker. Rädslan gör handen ostadig.
    const yawT=(st.back?Math.PI*.985:0)+st.lookX*(st.back?.9:1.25),pitT=-st.lookY*.5-(st.back?.06:0);st.yaw+=(yawT-st.yaw)*Math.min(1,dt*(st.back||st.yaw>1.6?8.5:7));st.pit+=(pitT-st.pit)*Math.min(1,dt*7);
    const lead=Math.atan2(fa.t[0]*f.r[0]+fa.t[2]*f.r[2],fa.t[0]*f.t[0]+fa.t[2]*f.t[2])*(st.back?-1:1)*.6,rd=st.radd;
    const yaw=st.yaw+lead+Math.sin(t*1.13)*.006*(1+rd*2)+Math.sin(t*13)*.0022*rd,pit=st.pit-.045+Math.sin(t*.9)*.004*(1+rd*2)+Math.sin(t*17)*.002*rd,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
    const rollT=-Math.sign(f.k)*Math.min(.09,st.lat*.02)*Math.sign(st.v||1)+Math.sin(t*1.7)*.004*Math.min(1,fart())+(st.pass?.018*Math.sin(t*2.1):0);st.roll+=(rollT-st.roll)*Math.min(1,dt*5);
    const F=dir(f,sy*cp,sp,cy*cp),Rr=dir(f,cy,0,-sy),U0=cross(Rr,F),cr=Math.cos(st.roll),sr=Math.sin(st.roll),R2=add3(Rr.map(v=>v*cr),U0,sr),U2=add3(U0.map(v=>v*cr),Rr,-sr);st.F=F;
    const shake=(st.lock||st.sq>.3?.005:0)+st.bump*.8+st.hit*.02,br=Math.sin(t*(1.6+rd*1.6))*.006*(1+rd*1.6),eye=at(f,Math.sin(t*31)*shake*.4,1.52+br+Math.sin(t*47)*shake-st.bump*.5-(st.pass?.03:0),-.12+(st.back?.1:0));
    const asp=cv.width/cv.height,fov=(asp<1.5?66:60)*Math.PI/180,VP=mul(persp(fov,asp,NEAR,FAR),vy(eye,R2,U2,F)),IV=inv(VP);
    // strålkastaren sitter på vagnen och skakar med den
    const gung=st.bump*.5,cf={p:at(f,0,-gung*.4-(st.pass?.02:0),0),r:f.r,u:f.u,t:f.t},hp=at(cf,0,LY,LZ+.06),mal=fr(st.s+7.5),hd=norm(add3(sub3(at(mal,Math.sin(t*2.3)*.03+Math.sin(t*41)*st.bump*2,.95+Math.sin(t*37)*st.bump*3,0),hp),[0,0,0]));
    const nerv=JAKT&&st.gap<17?(.62+.38*Math.sin(t*37)*Math.sin(t*11.3)):st.hota>.6?1-.5*Math.max(0,Math.sin(t*29)*Math.sin(t*7.1))*(st.hota-.4):1,lj=st.ljus*nerv*(st.derail>0?.15:1)*(st.svart>0?0:1),HI=7.5*lj;
    const sR=norm(cross(hd,f.u)),sU=cross(sR,hd),SM=mul(persp(1.36,1,.12,46),vy(hp,sR,sU,hd));
    const tp=at(cf,...TP),TI=(st.ser?1.25:.1)*(1+.1*Math.sin(t*3))*(st.svart>0?0:st.ljusM<.05&&!st.ser?.0:Math.max(.0,Math.min(1,st.ljus*1.4)));
    // lamporna och lågorna
    const LU=[],lys=(p,c,w)=>LU.push({p,c,w,d:Math.hypot(...sub3(p,eye))});
    for(const l of LAMP){if(l.dead){l.cur=0;continue;}if(Math.abs(l.s-st.s)>70)continue;const g=l.goal||st.end==='klar';l.cur=(g?1.5:JAKT?.55:.9)*(.88+.12*Math.sin(t*(7+l.fl*9)+l.fl*30))*(l.fl>.72?(Math.sin(t*23+l.fl*50)+Math.sin(t*5.1+l.fl*9)>.1?1:.08):1)*(st.ljusM<.05?.0:1);lys(l.p,JAKT&&!g?[1,.26,.07]:[1,.74,.44],l.cur*(JAKT&&!g?.8:1.5));}
    for(const q of ST)if(LAGA&&Math.abs(q.s-st.s)<60){const p=at(fr(q.s),1.3,1.42,0);q.p=p;if(q.done)lys(p,[1,.5,.19],.95*(.8+.2*Math.sin(t*13+q.id)*Math.sin(t*7.7)));else if(st.q===q&&st.vrid>0)lys(p,[1,.6,.25],Math.random()*st.vrid*1.2);}
    if(VENT&&st.q){const h=st.val;const p=h?at(fr(h.s),h.p[0]-.4,h.p[1]+.55,h.p[2]-.35):at(fr(st.q.s),.8,2.0,2.0);lys(p,[1,.78,.5],(h?.6:.3)*Math.min(1,lj*1.2));}
    if(st.p>.7)lys(at(cf,...VL),[1,.05,.02],(Math.sin(t*7)>0?.12:0));
    LU.sort((a,b)=>a.d-b.d);const UL=new Float32Array(28),UC=new Float32Array(21);LU.slice(0,7).forEach((l,i)=>{UL.set([...l.p,l.w],i*4);UC.set(l.c,i*3);});
    const ef=fr(st.eS),dk=st.eOn&&(JAKT||VENT)?[...at(ef,0,1.2),8.5]:[0,0,0,0],fg=st.fig,ff=fr(fg.s),fp=at(ff,fg.x,0),FG=[fp[0],fp[1],fp[2],fg.w<.01?0:Math.min(1,fg.w)];
    const hor=[Math.floor((st.s-26)/BIT),Math.floor((st.s+95)/BIT)],nar=[Math.floor((st.s-2)/BIT),Math.floor((st.s+44)/BIT)];
    const hjulM=VENT?HJUL.filter(h=>Math.abs(h.s-st.s)<45).map(h=>{const c=Math.cos(h.ang),s=Math.sin(h.ang);return ruta(fr(h.s),h.p,[1,0,0],[0,c,s],[0,-s,c]);}):[];
    // ---------- skuggkartan ----------
    if(HI>.05){gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.viewport(0,0,SHR,SHR);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);gl.useProgram(pK.p);gl.uniformMatrix4fv(pK.u('uVP'),false,SM);gl.uniformMatrix4fv(pK.u('uM'),false,ID4);
      for(const g of gM)if(g.m!=='vatten'&&g.k>=nar[0]&&g.k<=nar[1])rita(g);for(const m of hjulM){gl.uniformMatrix4fv(pK.u('uM'),false,m);for(const g of gR)rita(g);}for(const i of INST)if(i.s>st.s&&i.s<st.s+26){gl.uniformMatrix4fv(pK.u('uM'),false,i.m);rita(gMod[i.n]);}gl.disable(gl.POLYGON_OFFSET_FILL);}
    // ---------- tunneln och vagnen ----------
    gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms);gl.viewport(0,0,FB.w,FB.h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pS.p);const U=(n,v)=>gl.uniform1f(pS.u(n),v);gl.uniformMatrix4fv(pS.u('uVP'),false,VP);gl.uniform3fv(pS.u('uCam'),eye);gl.uniform3fv(pS.u('uHp'),hp);gl.uniform3fv(pS.u('uHd'),hd);gl.uniform3fv(pS.u('uTp'),tp);gl.uniformMatrix4fv(pS.u('uSM'),false,SM);T2(pS,'uSh',2,tSh);
    U('uHI',HI);U('uTI',TI);U('uWY',WY);U('uTime',t);U('uFyll',.0035*st.ljus);gl.uniform4fv(pS.u('uL[0]'),UL);gl.uniform3fv(pS.u('uLc[0]'),UC);gl.uniform4fv(pS.u('uDk'),dk);gl.uniform4fv(pS.u('uFig'),FG);gl.uniform4fv(pS.u('uCL'),[0,0,0,0]);
    // vagnen först: den täcker mest
    const cL=at(cf,.49,1.275,.955);gl.uniform4fv(pS.u('uCL'),[...cL,.05*Math.min(1,lj*1.1)]);U('uFyll',.006*Math.min(1,lj));const mC=ruta(cf,[0,0,0]);gl.uniformMatrix4fv(pS.u('uM'),false,mC);for(const g of gC){yta(pS,g.m,{vagn:1,em:g.m==='tavla'?.03*Math.min(1,lj):0});rita(g);}
    const la=-(st.power*st.dir-st.brake*Math.sign(st.v||st.dir))*.5+Math.sin(t*60)*.004*st.power,lc=Math.cos(la),ls=Math.sin(la);gl.uniformMatrix4fv(pS.u('uM'),false,ruta(cf,PV,[1,0,0],[0,lc,-ls],[0,ls,lc]));for(const g of gH){yta(pS,g.m,{vagn:1});rita(g);}
    for(const [n,p,X,Y,Z,sc] of VAGN){const sk=n==='motor'?Math.sin(t*88)*.0012*(1+st.power):0;gl.uniformMatrix4fv(pS.u('uM'),false,ruta(cf,[p[0],p[1]+sk,p[2]],X,Y,Z,sc));yta(pS,n,{vagn:1});rita(gMod[n]);}
    gl.uniform4fv(pS.u('uCL'),[0,0,0,0]);U('uFyll',.0012*st.ljus);gl.uniformMatrix4fv(pS.u('uM'),false,ID4);
    gM.filter(g=>g.k>=hor[0]&&g.k<=hor[1]).sort((a,b)=>a.m<b.m?-1:a.m>b.m?1:a.k-b.k).forEach(g=>{yta(pS,g.m);rita(g);});
    if(hjulM.length)hjulM.forEach(m=>{gl.uniformMatrix4fv(pS.u('uM'),false,m);for(const g of gR){yta(pS,g.m);rita(g);}});
    for(const i of INST){if(i.s<st.s-16||i.s>st.s+(LITEN?26:48))continue;const l=i.n==='lykta'?LAMP.find(l=>l.i===i):null;gl.uniformMatrix4fv(pS.u('uM'),false,i.m);yta(pS,i.n,{em:l&&l.cur?.25*l.cur:0});rita(gMod[i.n]);}
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.fc);gl.blitFramebuffer(0,0,FB.w,FB.h,0,0,FB.w,FB.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
    // ---------- partiklarna ----------
    for(const j of jets){const g=fr(j.s);if(Math.abs(j.s-st.s)>55)continue;if(j.on)for(let i=0;i<3;i++)spawn({p:at(g,-1.0,1.5+Math.random()*.1,(Math.random()-.5)*.2),v:dir(g,3.4+Math.random()*2.2,(Math.random()-.3)*1.1,(Math.random()-.5)*1.1),life:1.3,age:0,size:.3,grow:1.9,c:[.9,Math.random()*.9+.1,Math.random()],a:.5,lit:1});else if(Math.random()<.2)spawn({p:at(g,-1.0,1.55,0),v:dir(g,.3,.5,0),life:1.2,age:0,size:.14,grow:.6,c:[.9,Math.random()*.9+.1,Math.random()],a:.35,lit:1});}
    for(const r of RID){if(r.k<.05||Math.abs(r.s-st.s)>50)continue;const g=fr(r.s);if(Math.random()<.5*r.k)spawn({p:at(g,-1.2+Math.random()*2.4,.15,(Math.random()-.5)*.4),v:dir(g,(Math.random()-.5)*1.2,.25,(Math.random()-.6)*2.2),life:1.8,age:0,size:.5,grow:1.6,c:[.8,Math.random()*.9+.1,Math.random()],a:.3*r.k,lit:1});}
    if(depthAt(st.s)>.02&&fart()>1.2){stank(.6);if(!LITEN)stank(.6);}
    if((st.lock||st.sq>.45||st.spin)&&fart()>.4)for(let i=0;i<4;i++){const sd=Math.random()<.5?-1:1;spawn({p:at(f,sd*.38,.13,(Math.random()<.5?.9:-.6)),v:dir(f,sd*Math.random()*1.5,.6+Math.random()*2,-st.v*.25+(Math.random()-.5)*2),life:.35+Math.random()*.35,age:0,size:.007,grow:0,c:[50,22,5],a:1,lit:0,gr:7});}
    const flam=[];let na=0,nb=0;const put=(arr,n,p,s,c,a)=>{arr.set([p[0],p[1],p[2],s,c[0],c[1],c[2],a],n*8);};
    for(const q of ST)if(LAGA&&q.p&&(q.done||(st.q===q&&st.vrid>.5))&&Math.abs(q.s-st.s)<60)flam.push([...at(fr(q.s),1.3,1.275+.21,0),.46,1,q.id*.31,0,q.done?1:(st.vrid-.5)*1.4*Math.random()]);
    for(let i=part.length-1;i>=0;i--){const q=part[i];q.age+=dt;if(q.age>q.life){part.splice(i,1);continue;}q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt;if(q.gr)q.v[1]-=q.gr*dt;else if(q.rak){if(q.p[1]<(q.y0??(q.y0=q.p[1]-2.3))){q.v[1]*=1-dt*9;}}else{q.v[0]*=1-dt*1.4;q.v[2]*=1-dt*1.4;q.v[1]+=dt*.5;}
      const k=q.age/q.life,al=q.a*(1-k)*Math.min(1,q.age*8);if(q.lit){if(na<NP)put(pa,na++,q.p,q.size+q.grow*k,q.c,al);}else if(nb<NP)put(pb,nb++,q.p,q.size,q.c,al);}
    for(const d of dust){const z=((d.o[2]-st.s)%16+16)%16+1.2,p=at(f,d.o[0]+Math.sin(t*.3+d.ph)*.15,d.o[1]+Math.sin(t*.4+d.ph*2)*.1,z*(st.back?-1:1));if(na<NP)put(pa,na++,p,.006,[2.4,0,0],.55);}
    for(const l of LAMP){if(!l.cur||Math.abs(l.s-st.s)>90)continue;const c=JAKT&&!l.goal&&st.end!=='klar'?[3.4,.85,.2]:[3.6,2.5,1.4],k=l.cur;if(nb<NP-1){put(pb,nb++,l.p,.16,[c[0]*k,c[1]*k,c[2]*k],.9);put(pb,nb++,l.p,.8,[c[0]*.03*k,c[1]*.03*k,c[2]*.03*k],1);}}
    if(TI>.02&&st.ser)put(pb,nb++,at(cf,TP[0],TP[1],TP[2]-.05),.12,[5*TI,.2*TI,.05*TI],.8);
    if(st.p>.7&&Math.sin(t*7)>0)put(pb,nb++,at(cf,...VL),.05,[7,.25,.08],1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,FB.fp);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.enable(gl.BLEND);gl.useProgram(pP.p);T2(pP,'uD',0,FB.d);gl.uniformMatrix4fv(pP.u('uVP'),false,VP);gl.uniform3fv(pP.u('uHp'),hp);gl.uniform3fv(pP.u('uHd'),hd);gl.uniform3fv(pP.u('uTp'),tp);gl.uniform1f(pP.u('uTI'),TI);gl.uniform1f(pP.u('uH'),FB.h/(2*Math.tan(fov/2)));gl.uniform1f(pP.u('uHI'),HI);gl.uniform4fv(pP.u('uDk'),dk);gl.uniform1f(pP.u('uTime'),t);gl.uniform1f(pP.u('uNear'),NEAR);gl.uniform1f(pP.u('uFar'),FAR);gl.uniform2f(pP.u('uRes'),FB.w,FB.h);
    gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);
    gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.uniform1f(pP.u('uLit'),1);gl.uniform1f(pP.u('uAdd'),0);gl.bufferSubData(gl.ARRAY_BUFFER,0,pa.subarray(0,na*8));gl.drawArrays(gl.POINTS,0,na);
    gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);gl.uniform1f(pP.u('uLit'),0);gl.uniform1f(pP.u('uAdd'),1);gl.bufferSubData(gl.ARRAY_BUFFER,0,pb.subarray(0,nb*8));gl.drawArrays(gl.POINTS,0,nb);if(flam.length){gl.uniform1f(pP.u('uAdd'),2);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(flam.flat()));gl.drawArrays(gl.POINTS,0,flam.length);}gl.disable(gl.BLEND);
    // ---------- dimman, glöden och slutbilden ----------
    gl.bindVertexArray(tomVao);const ruts=(fb,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.drawArrays(gl.TRIANGLES,0,3);};
    gl.useProgram(pV.p);T2(pV,'uD',0,FB.d);T2(pV,'uSh',2,tSh);gl.uniformMatrix4fv(pV.u('uIV'),false,IV);gl.uniformMatrix4fv(pV.u('uSM'),false,SM);gl.uniform3fv(pV.u('uCam'),eye);gl.uniform3fv(pV.u('uHp'),hp);gl.uniform3fv(pV.u('uHd'),hd);gl.uniform3fv(pV.u('uTp'),tp);gl.uniform1f(pV.u('uTI'),TI);gl.uniform1f(pV.u('uHI'),HI);gl.uniform1f(pV.u('uSteps'),LITEN?9:20);gl.uniform1f(pV.u('uFr'),ram0%16);gl.uniform1f(pV.u('uTime'),t);gl.uniform4fv(pV.u('uDk'),dk);gl.uniform4fv(pV.u('uFig'),FG);gl.uniform4fv(pV.u('uL[0]'),UL);gl.uniform3fv(pV.u('uLc[0]'),UC);ruts(FB.fv,FB.hw,FB.hh);
    gl.useProgram(pB.p);T2(pB,'uT',0,FB.c);gl.uniform1f(pB.u('uBr'),1);gl.uniform2f(pB.u('uStep'),1.6/FB.qw,0);ruts(FB.f1,FB.qw,FB.qh);gl.uniform1f(pB.u('uBr'),0);T2(pB,'uT',0,FB.b1);gl.uniform2f(pB.u('uStep'),0,1.6/FB.qh);ruts(FB.f2,FB.qw,FB.qh);T2(pB,'uT',0,FB.b2);gl.uniform2f(pB.u('uStep'),3.4/FB.qw,0);ruts(FB.f1,FB.qw,FB.qh);T2(pB,'uT',0,FB.b1);gl.uniform2f(pB.u('uStep'),0,3.4/FB.qh);ruts(FB.f2,FB.qw,FB.qh);
    gl.useProgram(pC.p);T2(pC,'uC',0,FB.c);T2(pC,'uD',1,FB.d);T2(pC,'uV',2,FB.v);T2(pC,'uB',3,FB.b2);gl.uniformMatrix4fv(pC.u('uIV'),false,IV);gl.uniformMatrix4fv(pC.u('uVP'),false,VP);gl.uniform3fv(pC.u('uCam'),eye);gl.uniform2f(pC.u('uRes'),FB.w,FB.h);gl.uniform1f(pC.u('uSSR'),LITEN?.0:1);gl.uniform1f(pC.u('uTime'),t);gl.uniform1f(pC.u('uFear'),st.radd*(.55+.45*Math.max(0,Math.sin(t*(5+3*rd)))));gl.uniform1f(pC.u('uBlack'),st.svart>0?1:0);gl.uniform1f(pC.u('uFlash'),st.flash*.8);gl.uniform1f(pC.u('uHit'),Math.max(0,st.hit-.25)*.6);gl.uniform4fv(pC.u('uFig'),FG);gl.uniform1f(pC.u('uHI'),HI);gl.uniform3fv(pC.u('uHp'),hp);gl.uniform3fv(pC.u('uHd'),hd);{const r=RID.filter(r=>r.k>.02).sort((a,b)=>Math.abs(a.s-st.s)-Math.abs(b.s-st.s))[0];if(r&&Math.abs(r.s-st.s)<45){const g=fr(r.s);gl.uniform4fv(pC.u('uRid'),[...g.p,r.k]);gl.uniform3fv(pC.u('uRt'),g.t);gl.uniform3fv(pC.u('uRr'),g.r);}else gl.uniform4fv(pC.u('uRid'),[0,0,0,0]);}ruts(null,cv.width,cv.height);
    dialT-=dt;if(dialT<=0){dialT=.05;ritaDial(st.p);}
    // ---------- ljudet följer läget ----------
    if(ac){const av=fart(),T=ac.currentTime,dep=depthAt(st.s);A.mot.os.frequency.setTargetAtTime(48+av*24+st.power*14+(st.spin?60:0)-(st.pass?9:0),T,.08);A.mot2.os.frequency.setTargetAtTime(96+av*49,T,.08);const mo=st.ljusM<.05?.25:1;sg('mot',(.035+st.power*.06+(st.spin?.05:0))*mo);sg('mot2',Math.min(.05,av*.008)*mo);
      sg('rum',Math.min(.5,av*.055));A.rum.b.frequency.setTargetAtTime(120+av*40,T,.1);sg('hiss',st.brake>.1&&av>.3&&!st.lock?.02+st.brake*.03:0);
      sg('sq',(st.lock&&av>.3?.05:0)+st.sq*.045*Math.min(1,av/3));sg('sq2',st.sq*.03*Math.min(1,av/3)+(st.lock&&av>.3?.025:0));A.sq.os.frequency.setTargetAtTime(2100+av*90+Math.sin(t*9)*120,T,.05);
      sg('wat',dep>.02?Math.min(.3,.02+av*.05):0);let sv=0;for(const j of jets){const d=Math.abs(j.s-st.s);sv=Math.max(sv,(j.on?.34:.03)/(1+d*d*.012));}for(const r of RID){const d=Math.abs(r.s-st.s);sv=Math.max(sv,.36*r.k/(1+d*d*.006));}sg('steam',sv,.1);
      // dronen: två toner som skaver mot varandra, hårdare ju räddare du är
      sg('drone',.045+st.p*.03+rd*.06);sg('dron2',.02+rd*.08);sg('gnal',rd*.16+st.hota*.1,.4);A.gnal.b.frequency.setTargetAtTime(1100+500*rd+Math.sin(t*.7)*60,T,.2);if(t-st.lastDrip>.5+Math.random()*2.5){st.lastDrip=t;A.drip();}
      // flämtningarna: närmare, tätare och mer i örat
      const nr=Math.max(st.pass?.85:0,st.eOn?clamp(1.15-st.gap/26,0,1):0,LAGA||VENT?sstep(.18,1,st.hota):0);if(t>st.anda&&nr>.06&&!st.end&&st.ljusM>.05){st.inn=!st.inn;A.anda(.08+nr*.95,clamp(-Math.sin(st.yaw)*.8+(st.pass?.45:Math.sin(t*.4)*.5),-1,1),nr,st.inn);st.anda=t+(st.inn?.5:.78)*(1.5-.95*nr);}
      if(t>st.hj&&rd+st.hota*.7>.25){const k=Math.min(1,rd+st.hota*.5);A.hjarta(.18+k*.5);st.hj=t+1.05-.52*k;}
      if(JAKT&&st.eOn){const g=clamp(1.6/(1+st.gap*.09),0,1);sg('efterR',g*.6,.15);sg('efterM',g*.22,.15);if(A.bp)A.bp.pan.setTargetAtTime(Math.sin(st.yaw)*.8,T,.1);if(Math.floor(st.eS/6)!==st.eJ){st.eJ=Math.floor(st.eS/6);A.thump(.5*g,70,A.back);A.thump(.45*g,64,A.back,.2);}}}
    if(st.lock&&fart()>.5&&Math.random()<.3)rumble(.3,.7,50);
  }
  function finish(result){if(fin)return;fin=true;session.close();cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('mousemove',mm);removeEventListener('gamepadconnected',hint);
    box.classList.add('ut');try{if(ac){A.out.gain.setTargetAtTime(0,ac.currentTime,.15);setTimeout(()=>ac.close(),700);}}catch{}
    setTimeout(()=>{box.remove();try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}if(o.debug)delete window.KULV;done({result,p:st.p});},650);}
  raf=requestAnimationFrame(frame);
  }catch(e){box.remove();fel(e);}});
}
