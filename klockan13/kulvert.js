// Kulverten. Under Värmeverket går fjärrvärmetunneln under älven in mot staden. Du kör verkets inspektionsvagn på räls,
// med en enda strålkastare, och allt du ser är det ljuset når. Det här är ett körmoment av samma slag som Nattlinje 6:
//   Tunneln    en riktig tunnel i tre dimensioner: gjuten betong, två fjärrvärmerör, kabelstege, räls, lampor i taket, vatten
//              där tunneln går som djupast under älven. Ånga slår ut ur rörskarvarna.
//   Vagnen     ett och ett halvt ton på hala skenor. Bromsar du för hårt låser hjulen och vagnen glider. I vattnet går det trögt.
//              I kurvorna skriker flänsarna, och går det för fort hoppar vagnen ur spåret.
//   Ljudet     motorn, skenskarvarna, bromsarna, ångan, dropparna, och det som rullar bakom dig.
// Uppgiften beror på natten (task):
//   ventil   tre ventilkammare. Stanna på märket vid var och en, i loggbokens ordning. Vagnen måste stå stilla medan ventilen vrids.
//   kabel    strömmen är bruten. Kör till pumpstationen längst in. Något rullar efter dig på samma spår, och nödljusen bakom dig slocknar.
//   laga     som ventil, men i mörker: bara din egen lykta. Tre tändlågor, i vilken ordning som helst. Ångan slår tätare.
//   spak     som kabel, men längre, och bromsarna tar sämre.
// Styrning   handkontroll: RT kör, LT bromsar (och backar från stillastående), höger spak ser dig om, LB ser bakåt, B går ut.
//            tangentbord: W kör, S bromsar och backar, musen ser dig om, C ser bakåt, Esc går ut.
//            pekskärm: spaken till höger (upp kör, ner bromsar och backar), dra i bilden för att se dig om.
// startKulvert({task,order,known,p0,near,muted,touch,debug}) svarar med ett löfte: {result:'klar'|'tagen'|'tryck'|'klev'|'ingen3d', p}.

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
const ROM=['I','II','III'],G=9.81,DS=.5;

// ---------- spåret: [längd i meter, krökning (1/radie, plus = höger), lutning] ----------
const BANA={
  stopp:{seg:[[44,0,0],[34,-1/32,0],[14,0,0],[36,0,-.045],[44,0,0],[34,0,.045],[36,1/26,0],[20,0,0],[40,0,-.02],[26,0,0]],st:[58,150,266],jets:[[96,0],[214,1.7]],end:300},
  jakt:{seg:[[40,0,0],[30,1/22,0],[26,0,0],[34,-1/17,-.02],[40,0,-.05],[52,0,0],[36,0,.05],[30,1/15,0],[34,0,0],[28,-1/19,0],[46,0,-.03],[60,0,0]],st:[],jets:[[150,0],[300,1.2]],end:432},
  jakt2:{seg:[[36,0,0],[28,-1/20,0],[30,0,-.04],[30,1/15,-.02],[48,0,0],[30,0,.05],[26,-1/14,0],[30,0,0],[30,1/16,0],[40,0,-.05],[30,-1/18,0],[44,0,.03],[30,1/15,0],[62,0,0]],st:[],jets:[[120,0],[262,.8],[380,1.9]],end:470}};
function bygg(seg){const P=[],S0=-46;let x=0,y=0,z=0,h=0,pt=0,k=0;const tot=seg.reduce((a,s)=>a+s[0],0),N=Math.ceil((tot+40-S0)/DS);
  const at=s=>{let a=0;for(const g of seg){if(s<a+g[0])return g;a+=g[0];}return [0,0,0];};
  // börja bakom starten och gå framåt; krökning och lutning mjukas ut så att det blir övergångskurvor
  x=0;z=-S0;for(let i=0;i<=N;i++){const s=S0+i*DS,g=s<0?[0,0,0]:at(s);k+=(g[1]-k)*.12;pt+=(g[2]-pt)*.09;P.push({s,x,y,z,h,pt,k});h+=k*DS;x+=Math.sin(h)*DS;z-=Math.cos(h)*DS;y+=pt*DS;}
  return {P,S0,tot};}

// ---------- tunnelns former ----------
const HW=1.6,HV=1.9,HT=2.9;
function mesh(){const V=[],I=[];let n=0;
  const v=(p,nn,u,w,m)=>{V.push(p[0],p[1],p[2],nn[0],nn[1],nn[2],u,w,m);return n++;};
  const quad=(a,b,c,d)=>{I.push(a,b,c,a,c,d);};
  // en låda i lokala koordinater genom en matris (kolumner r,u,f och läge)
  const box=(M,x0,x1,y0,y1,z0,z1,m,us=1)=>{const T=(x,y,z)=>[M[0]*x+M[3]*y+M[6]*z+M[9],M[1]*x+M[4]*y+M[7]*z+M[10],M[2]*x+M[5]*y+M[8]*z+M[11]],D=(x,y,z)=>[M[0]*x+M[3]*y+M[6]*z,M[1]*x+M[4]*y+M[7]*z,M[2]*x+M[5]*y+M[8]*z];
    const F=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]]];
    for(const f of F){const nn=D(...f[4]),q=f.slice(0,4).map((p,i)=>v(T(...p),nn,(i===1||i===2?1:0)*us*Math.max(x1-x0,z1-z0),(i>1?1:0)*us*Math.max(y1-y0,.2),m));quad(...q);}};
  return {V,I,v,quad,box,get n(){return n;}};}

// ---------- skuggprogrammen ----------
const VS=`#version 300 es
in vec3 aP,aN;in vec2 aUV;in float aM;uniform mat4 uVP;uniform mat4 uM;out vec3 vP,vN;out vec2 vUV;out float vM;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vUV=aUV;vM=aM;gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;
in vec3 vP,vN;in vec2 vUV;in float vM;out vec4 o;
uniform sampler2D uT0,uT1,uT2,uT3,uT4,uT5;
uniform vec3 uCam,uHp,uHd,uTp,uLc;uniform vec4 uL[8];uniform vec4 uDk;uniform float uTime,uWY,uHI,uTI,uEm,uWet;uniform vec2 uRes;
float lum(vec3 c){return dot(c,vec3(.3,.6,.1));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float hgt(int m,vec2 uv,vec2 dx,vec2 dy){return lum(m==0?textureGrad(uT0,uv,dx,dy).rgb:m==1?textureGrad(uT1,uv,dx,dy).rgb:m==2?textureGrad(uT2,uv,dx,dy).rgb:textureGrad(uT3,uv,dx,dy).rgb);}
void main(){
  int m=int(vM+.5);vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;
  vec3 t0=texture(uT0,vUV).rgb,t1=texture(uT1,vUV).rgb,t2=texture(uT2,vUV).rgb,t3=texture(uT3,vUV).rgb,t4=texture(uT4,vUV).rgb,t5=texture(uT5,vUV).rgb;
  vec3 a;float sp=.03,gl=14.,al=1.;
  if(m==0){a=t0*.6;sp=.06;gl=24.;}else if(m==1){a=t1*.5;}else if(m==2){a=t2;sp=.1;gl=28.;}else if(m==3){a=t3*.55;sp=.07;}
  else if(m==4){a=vec3(.36,.35,.34)*(.55+.7*t3.g);sp=.8;gl=70.;}
  else if(m==5){a=vec3(.012,.016,.016);sp=3.;gl=110.;al=.88;
    N=normalize(vec3(sin(vP.x*3.1+uTime*1.3)*.06+sin(vP.z*5.3-uTime*.9)*.05,1.,cos(vP.z*2.7+uTime*.8)*.06+sin(vP.x*6.1+uTime*1.7)*.04));}
  else if(m==6){a=vec3(.035);sp=.12;gl=20.;}else if(m==7){a=mix(t3*.4,vec3(.5,.06,.04),.6)*(.6+.8*t3.g);sp=.1;}else if(m==8){a=mix(t3*.5,vec3(.62,.47,.08),.55)*(.55+.9*t3.g);sp=.1;}
  else if(m==9){a=t4;sp=.2;gl=40.;}else{a=t5;}
  a=pow(a,vec3(2.2));
  {vec2 ux=dFdx(vUV),uy=dFdy(vUV);float h=hgt(m,vUV,ux,uy),dhx=hgt(m,vUV+ux,ux,uy)-h,dhy=hgt(m,vUV+uy,ux,uy)-h;vec3 dpx=dFdx(vP),dpy=dFdy(vP);vec3 r1=cross(dpy,N),r2=cross(N,dpx);float det=dot(dpx,r1);
    vec3 g=sign(det)*(dhx*r1+dhy*r2);if(m<4||m==7||m==8)N=normalize(abs(det)*N-.06*g);}
  // väta: nära vattnet är allt mörkare och blankare
  float wet=max(uWet,smoothstep(uWY+.9,uWY+.05,vP.y));if(m<4){a*=mix(1.,.5,wet);sp=mix(sp,.45,wet);gl=mix(gl,80.,wet);}
  vec3 lit=a*.0005;
  {vec3 L=uHp-vP;float d=length(L);L/=d;float c=dot(-L,uHd),cone=smoothstep(.80,.965,c)+.05*smoothstep(.2,.8,c);vec3 lc=vec3(1.,.93,.78)*cone*uHI/(1.+.085*d*d);
    float nd=max(dot(N,L),0.);lit+=lc*nd*(a+sp*pow(max(dot(N,normalize(L+V)),0.),gl));}
  {vec3 L=uTp-vP;float d=length(L);L/=d;vec3 lc=vec3(.95,.05,.02)*uTI/(1.+.6*d*d);float nd=max(dot(N,L),0.);lit+=lc*nd*(a+sp*pow(max(dot(N,normalize(L+V)),0.),gl));}
  {float d=distance(uCam,vP);lit+=vec3(.5,.46,.4)*.05/(1.+d*d)*a;}
  for(int i=0;i<8;i++){vec3 L=uL[i].xyz-vP;float d=length(L);L/=d;vec3 lc=uLc*uL[i].w/(1.+.75*d*d)*smoothstep(12.,5.,d);float nd=max(dot(N,L),0.)*.85+.15;lit+=lc*nd*(a+sp*pow(max(dot(N,normalize(L+V)),0.),gl));}
  if(m==10)lit+=a*uEm;
  float dk=uDk.w>0.?smoothstep(uDk.w*.4,uDk.w,distance(vP,uDk.xyz)):1.;lit*=dk;
  float d=distance(uCam,vP),f=1.-exp(-d*.03);vec3 rd=(vP-uCam)/d;float c=pow(max(dot(rd,uHd),0.),9.);
  vec3 col=lit*(1.-f)+vec3(1.,.93,.78)*c*.007*uHI*f*dk;
  col=col/(col+vec3(.62));col=pow(col,vec3(1./2.2));
  vec2 q=gl_FragCoord.xy/uRes;col*=1.-.55*pow(length(q-.5)*1.25,2.6);col+=(hash(gl_FragCoord.xy+fract(uTime)*91.7)-.5)*.035;
  o=vec4(col,al);}`;
const PVS=`#version 300 es
in vec3 aP;in float aS;in vec4 aC;uniform mat4 uVP;uniform vec3 uHp,uHd;uniform float uH,uLit,uHI;uniform vec4 uDk;out vec4 vC;
void main(){gl_Position=uVP*vec4(aP,1.);gl_PointSize=min(aS*uH/max(gl_Position.w,.05),900.);vec3 c=aC.rgb;
  if(uLit>.5){vec3 L=uHp-aP;float d=length(L);float cc=dot(-L/d,uHd),cone=smoothstep(.80,.965,cc)+.05*smoothstep(.2,.8,cc);c*=.006+cone*uHI/(1.+.085*d*d)*.3;}
  float dk=uDk.w>0.?smoothstep(uDk.w*.4,uDk.w,distance(aP,uDk.xyz)):1.;vC=vec4(c*dk,aC.a);}`;
const PFS=`#version 300 es
precision highp float;in vec4 vC;out vec4 o;uniform float uAdd;
void main(){float r=length(gl_PointCoord-.5)*2.;float al=smoothstep(1.,.15,r);al*=al;vec3 c=vC.rgb;c=c/(c+vec3(.62));c=pow(c,vec3(1./2.2));al*=vC.a;o=vec4(c*al,uAdd>.5?0.:al);}`;

export async function startKulvert(o={}){
  const cv=document.createElement('canvas');
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.debug});
  if(!gl)return {result:'ingen3d'};
  const [iGolv,iBet,iRor,iRost,iMat]=await Promise.all(['img/verk3d/golv.jpg','img/kulv/betong.jpg','img/verk3d/ror.jpg','img/verk3d/rost.jpg','img/kulv/matare.jpg'].map(load));
  if(!iGolv||!iBet||!iRor||!iRost)return {result:'ingen3d'};
  const JAKT=o.task==='kabel'||o.task==='spak',HARD=o.task==='spak',MORK=o.task==='laga';
  const B=BANA[JAKT?(HARD?'jakt2':'jakt'):'stopp'],{P,S0}=bygg(B.seg),END=B.end;
  const order=MORK?null:(o.order||[1,2,3]),p0=clamp(o.p0??.15,0,.97);
  return new Promise(done=>{
  const box=document.createElement('div');box.id='kulv';
  box.innerHTML='<p id="kulvSub"></p><p id="kulvKeys"></p><button id="kulvOff" type="button">Gå ut</button><div id="kulvFlash"></div>'+(o.touch?'<div id="kulvLever"><i></i><b>KÖR</b><b>BROMS</b></div><button id="kulvBak" type="button">Se bakåt</button>':'');
  box.prepend(cv);document.body.append(box);
  const sub=box.querySelector('#kulvSub'),keys=box.querySelector('#kulvKeys'),flash=box.querySelector('#kulvFlash');
  const hint=()=>{const pad=[...(navigator.getGamepads?.()||[])].some(p=>p&&p.connected);
    keys.textContent=pad?'RT kör · LT bromsar och backar · höger spak ser dig om · LB ser bakåt · B går ut':o.touch?'Spaken till höger: upp kör, ner bromsar och backar · dra för att se dig om':'W kör · S bromsar och backar · musen ser dig om · C ser bakåt · Esc går ut';};hint();addEventListener('gamepadconnected',hint);
  let subT=0;const say=(t,sec=5)=>{sub.textContent=t;sub.classList.add('in');clearTimeout(subT);subT=setTimeout(()=>sub.classList.remove('in'),sec*1000);};

  // ---------- spårets ram på en given sträcka ----------
  const fr=s=>{const f=clamp((s-S0)/DS,0,P.length-1.001),i=Math.floor(f),k=f-i,a=P[i],b=P[i+1],h=lerp(a.h,b.h,k),pt=lerp(a.pt,b.pt,k),cp=1/Math.hypot(1,pt);
    const t=[Math.sin(h)*cp,pt*cp,-Math.cos(h)*cp],r=[Math.cos(h),0,Math.sin(h)],u=[r[1]*t[2]-r[2]*t[1],r[2]*t[0]-r[0]*t[2],r[0]*t[1]-r[1]*t[0]];
    return {p:[lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.z,b.z,k)],t,r,u,k:lerp(a.k,b.k,k),pt};};
  const at=(f,x,y,z=0)=>[f.p[0]+f.r[0]*x+f.u[0]*y+f.t[0]*z,f.p[1]+f.r[1]*x+f.u[1]*y+f.t[1]*z,f.p[2]+f.r[2]*x+f.u[2]*y+f.t[2]*z];
  const dir=(f,x,y,z=0)=>[f.r[0]*x+f.u[0]*y+f.t[0]*z,f.r[1]*x+f.u[1]*y+f.t[1]*z,f.r[2]*x+f.u[2]*y+f.t[2]*z];
  const minY=Math.min(...P.map(p=>p.y)),WY=minY+.3,depthAt=s=>Math.max(0,WY-fr(s).p[1]);

  // ---------- tunneln ----------
  const M=mesh(),SA=S0+2,SB=END+26;
  const sweep=(prof,m,us,vs,step=1,s0=SA,s1=SB)=>{let prev=null;for(let s=s0;s<=s1+.001;s+=step){const f=fr(s),pr=typeof prof==='function'?prof(s):prof;let len=0;const row=pr.map((q,j)=>{if(j)len+=Math.hypot(q[0]-pr[j-1][0],q[1]-pr[j-1][1]);return M.v(at(f,q[0],q[1]),dir(f,q[2],q[3]),s*us,len*vs,m);});
    if(prev)for(let j=0;j<row.length-1;j++)M.quad(prev[j],prev[j+1],row[j+1],row[j]);prev=row;}};
  const line=(x0,y0,x1,y1,nx,ny,n)=>Array.from({length:n+1},(_,i)=>[lerp(x0,x1,i/n),lerp(y0,y1,i/n),nx,ny]);
  sweep(line(-HW,0,HW,0,0,1,6),0,.42,.42);
  sweep(line(-HW,0,-HW,HV,1,0,3),1,.47,.47);sweep(line(HW,HV,HW,0,-1,0,3),1,.47,.47);
  sweep(Array.from({length:13},(_,i)=>{const a=Math.PI*i/12,x=-HW*Math.cos(a),y=HV+(HT-HV)*Math.sin(a),nx=-x/(HW*HW),ny=-(y-HV)/((HT-HV)*(HT-HV)),l=Math.hypot(nx,ny)||1;return [x,y,nx/l,ny/l];}),1,.47,.47);
  // fjärrvärmerören längs vänster vägg, med skarvar var sjätte meter
  const tube=(cx,cy,r,n,bulge)=>s=>{const q=bulge?1+.2*sstep(.45,.2,Math.abs(((s%6)+6)%6-3)-2.55):1;return Array.from({length:n+1},(_,i)=>{const a=2*Math.PI*i/n;return [cx+Math.cos(a)*r*q,cy+Math.sin(a)*r*q,Math.cos(a),Math.sin(a)];});};
  sweep(tube(-1.22,.72,.27,12,1),2,.5,.6,.5);sweep(tube(-1.22,1.46,.27,12,1),2,.5,.6,.5);
  // rälsen: liv och blankslitet huvud
  for(const x of [-.38,.38]){sweep([[x-.035,0,-1,0],[x-.035,.1,-1,0]],3,.8,2);sweep([[x+.035,.1,1,0],[x+.035,0,1,0]],3,.8,2);sweep([[x-.035,.1,0,1],[x+.035,.1,0,1]],4,.8,2);}
  // kabelstege och kablar på höger vägg
  sweep([[1.58,2.02,0,1],[1.3,2.02,0,1],[1.3,2.06,-1,0]],3,.6,1.2);for(const [x,y] of [[1.36,2.1],[1.44,2.1],[1.52,2.1]])sweep(tube(x,y,.035,6,0),6,1,1,2);
  // rörfästen och lamparmaturer
  const frM=f=>[...f.r,...f.u,...f.t,...f.p];
  for(let s=0;s<END+20;s+=6){M.box(frM(fr(s+3)),-1.6,-1.18,.34,.42,-.05,.05,3);M.box(frM(fr(s+3)),-1.6,-1.18,1.08,1.16,-.05,.05,3);}
  const LAMP=[];for(let s=2;s<END+14;s+=12){const f=fr(s);M.box(frM(f),-.28,.28,HT-.16,HT-.06,-.07,.07,6);LAMP.push({s,p:at(f,0,HT-.22),on:1,fl:Math.random(),dead:false});}
  // skyltar och stoppmärken (bilden ritas längre ner): rutor i ett ark om 4 x 2
  const cell=(i)=>[(i%4)/4,Math.floor(i/4)/2];
  const skylt=(s,i)=>{const f=fr(s),[u0,v0]=cell(i),q=[[-1.25,2.62,0,0],[-.55,2.62,1,0],[-.55,2.17,1,1],[-1.25,2.17,0,1]].map(([x,y,a,b])=>M.v(at(f,x,y),f.t,u0+a*.25,v0+b*.5,9));M.quad(...q);
    const g=[[-1.02,.013,-.45,0,0],[1.02,.013,-.45,1,0],[1.02,.013,.45,1,1],[-1.02,.013,.45,0,1]].map(([x,y,z,a,b])=>M.v(at(f,x,y,z),f.u,.5+a*.5-.001*a,.5+b*.5,9));M.quad(...g);
    M.box(frM(f),-.92,-.88,2.62,HT-.1,-.01,.01,6);};
  const ST=B.st.map((s,i)=>({s,id:i+1,ang:0,done:false}));ST.forEach(q=>skylt(q.s,q.id-1));
  if(JAKT)skylt(END,3);
  // väggen där spåret tar slut, och stoppbocken
  {const f=fr(END+14);M.box(frM(f),-HW,HW,0,HT,-.2,.2,1,.3);M.box(frM(fr(END+9)),-.6,.6,.1,.75,-.12,.12,8);}
  {const f=fr(S0+3);M.box(frM(f),-HW,HW,0,HT,-.2,.2,1,.3);}
  const nOpaque=M.I.length;
  // vattnet: en plan yta på samma höjd, där golvet ligger lägre
  {let prev=null;for(let s=SA;s<=SB;s+=1){const f=fr(s);if(f.p[1]>WY-.01){prev=null;continue;}const a=at(f,-HW,0),b=at(f,HW,0);a[1]=b[1]=WY;const row=[M.v(a,[0,1,0],0,0,5),M.v(b,[0,1,0],1,0,5)];if(prev)M.quad(prev[0],prev[1],row[1],row[0]);prev=row;}}
  // vagnen (lokalt: x höger, y upp, z framåt) och ventilhjulet (axel längs x)
  const C=mesh(),ID=[1,0,0,0,1,0,0,0,1,0,0,0];
  C.box(ID,-.8,.8,.3,.36,-.9,1.3,8);C.box(ID,-.8,.8,1.0,1.06,1.18,1.24,8);C.box(ID,-.8,-.74,.36,1.0,1.18,1.24,8);C.box(ID,.74,.8,.36,1.0,1.18,1.24,8);
  C.box(ID,-.14,.14,.6,.86,1.22,1.34,6);C.box(ID,.42,.68,.98,1.24,1.08,1.17,6);
  {const q=[[.435,1.225,1.075,0,0],[.665,1.225,1.075,1,0],[.665,.995,1.075,1,1],[.435,.995,1.075,0,1]].map(([x,y,z,a,b])=>C.v([x,y,z],[0,0,-1],a,b,10));C.quad(...q);}
  const nCart=C.I.length;C.box(ID,-.03,.03,0,.62,-.03,.03,6);C.box(ID,-.05,.05,.6,.72,-.05,.05,7);const nLever=C.I.length-nCart;
  const W=mesh();{const R=.3,r=.034,A=20,Bn=8;for(let i=0;i<=A;i++){const a=2*Math.PI*i/A;for(let j=0;j<=Bn;j++){const b=2*Math.PI*j/Bn,cr=R+r*Math.cos(b);W.v([r*Math.sin(b),cr*Math.cos(a),cr*Math.sin(a)],[Math.sin(b),Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a)],i/A*2,j/Bn,7);}}
    for(let i=0;i<A;i++)for(let j=0;j<Bn;j++){const a=i*(Bn+1)+j;W.quad(a,a+1,a+Bn+2,a+Bn+1);}
    W.box(ID,-.02,.02,-R,R,-.025,.025,7);W.box(ID,-.02,.02,-.025,.025,-R,R,7);W.box(ID,-.3,0,-.04,.04,-.04,.04,3);}

  // ---------- grafikens grund ----------
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('kulvert: '+gl.getShaderInfoLog(s));return s;};
  const prog=(vs,fs,attrs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('kulvert: '+gl.getProgramInfoLog(p));const u={};return {p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))};};
  const AN=gl.getExtension('EXT_texture_filter_anisotropic');
  const tex=(img,rep=true)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const w=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.generateMipmap(gl.TEXTURE_2D);if(AN)gl.texParameterf(gl.TEXTURE_2D,AN.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;};
  const vao=(m)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.V),gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,off])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,off);});
    const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.I),gl.STATIC_DRAW);return a;};
  const pS=prog(VS,FS,['aP','aN','aUV','aM']),pP=prog(PVS,PFS,['aP','aS','aC']);
  const vT=vao(M),vC=vao(C),vW=vao(W);
  // skyltarket: emaljskyltar med romerska siffror, P för pumpen, och varningsränder för märket på golvet
  const arkC=document.createElement('canvas');arkC.width=1024;arkC.height=512;{const c=arkC.getContext('2d');c.fillStyle='#111';c.fillRect(0,0,1024,512);
    ['I','II','III','P'].forEach((t,i)=>{const x=i*256;c.fillStyle='#c9a227';c.fillRect(x+8,8,240,240);c.strokeStyle='#17140c';c.lineWidth=10;c.strokeRect(x+22,22,212,212);c.fillStyle='#17140c';c.font='900 '+(t.length>2?118:150)+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+128,136);});
    for(let i=-6;i<14;i++){c.fillStyle=i%2?'#c9a227':'#15130d';c.beginPath();c.moveTo(512+i*64,256);c.lineTo(512+i*64+64,256);c.lineTo(512+i*64-64,512);c.lineTo(512+i*64-128,512);c.fill();}
    c.fillStyle='#111';c.fillRect(0,256,512,256);
    // slitage: fläckar och rost
    for(let i=0;i<2600;i++){const x=Math.random()*1024,y=Math.random()*512,r=Math.random()*5;c.fillStyle=Math.random()<.5?'rgba(20,14,8,'+(Math.random()*.5)+')':'rgba(90,40,14,'+(Math.random()*.35)+')';c.beginPath();c.arc(x,y,r,0,7);c.fill();}}
  const dialC=document.createElement('canvas');dialC.width=256;dialC.height=256;const dc=dialC.getContext('2d');
  const tx=[tex(iGolv),tex(iBet),tex(iRor),tex(iRost),tex(arkC,false),tex(dialC,false)];
  // mätaren är ett fotografi; bara visaren ritas, med sin skugga
  function ritaDial(p){dc.fillStyle='#000';dc.fillRect(0,0,256,256);if(iMat)dc.drawImage(iMat,0,0,256,256);
    const an=(135+225*clamp(p,0,1.03)+Math.sin(st.t*23)*(.6+p*1.2))*Math.PI/180,cx=129,cy=130,nd=(ox,oy,col)=>{dc.fillStyle=col;dc.beginPath();const c=Math.cos(an),s=Math.sin(an);
      dc.moveTo(cx+ox-s*4-c*14,cy+oy+c*4-s*14);dc.lineTo(cx+ox+c*80,cy+oy+s*80);dc.lineTo(cx+ox+s*4-c*14,cy+oy-c*4-s*14);dc.fill();};
    nd(3,4,'rgba(0,0,0,.3)');nd(0,0,'#1a1510');dc.fillStyle='#120f0b';dc.beginPath();dc.arc(cx,cy,11,0,7);dc.fill();
    gl.bindTexture(gl.TEXTURE_2D,tx[5]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,dialC);gl.generateMipmap(gl.TEXTURE_2D);}

  // ---------- partiklar: ånga, stänk, gnistor, damm, lampornas sken ----------
  const NP=900,pa=new Float32Array(NP*8),pb=new Float32Array(NP*8),part=[];
  const pvao=gl.createVertexArray(),pbuf=gl.createBuffer();gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferData(gl.ARRAY_BUFFER,NP*32,gl.DYNAMIC_DRAW);
  [[0,3,0],[1,1,12],[2,4,16]].forEach(([i,n,off])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,off);});
  const spawn=(q)=>{if(part.length<700)part.push(q);};
  const dust=Array.from({length:70},()=>({o:[Math.random()*3-1.5,Math.random()*2.4+.2,Math.random()*16],ph:Math.random()*9}));

  // ---------- ljudet ----------
  const AC=window.AudioContext||window.webkitAudioContext;let ac=null,A={};
  try{ac=new AC();const out=ac.createGain();out.gain.value=o.muted?0:.9;const comp=ac.createDynamicsCompressor();out.connect(comp);comp.connect(ac.destination);
    const nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    // tunnelns rum
    const rl=Math.floor(ac.sampleRate*3.2),rb=ac.createBuffer(2,rl,ac.sampleRate);for(let c=0;c<2;c++){const d=rb.getChannelData(c);for(let i=0;i<rl;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/rl,2.2);}
    const room=ac.createConvolver();room.buffer=rb;const wet=ac.createGain();wet.gain.value=.5;room.connect(wet);wet.connect(out);
    const bus=(dry=1,w=.5)=>{const g=ac.createGain();g.gain.value=dry;g.connect(out);const s=ac.createGain();s.gain.value=w;g.connect(s);s.connect(room);return g;};
    const noise=(type,f,q,dest)=>{const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;n.connect(b);b.connect(g);g.connect(dest);n.start(0,Math.random()*2);return {g,b};};
    const osc=(type,f,dest,lp)=>{const os=ac.createOscillator();os.type=type;os.frequency.value=f;const g=ac.createGain();g.gain.value=0;if(lp){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=lp;os.connect(b);b.connect(g);}else os.connect(g);g.connect(dest);os.start();return {os,g};};
    const main=bus(1,.45),back=ac.createGain();back.gain.value=1;const bp=ac.createStereoPanner?ac.createStereoPanner():null,blp=ac.createBiquadFilter();blp.type='lowpass';blp.frequency.value=700;back.connect(blp);if(bp){blp.connect(bp);bp.connect(bus(1,.9));}else blp.connect(bus(1,.9));
    A={ac,out,main,nb,mot:osc('sawtooth',60,main,500),mot2:osc('square',90,main,380),rum:noise('lowpass',160,.7,main),hiss:noise('highpass',3200,.5,main),sq:osc('sawtooth',2300,main,5200),sq2:osc('sawtooth',3100,main,6000),
      wat:noise('bandpass',900,.6,main),steam:noise('highpass',2400,.4,main),drone:osc('sawtooth',41,bus(1,.3),150),efterR:noise('lowpass',220,.8,back),efterM:osc('sawtooth',52,back,300),bp,
      thump(v=.5,f=90,dest=main,when=0){const t=ac.currentTime+when,os=ac.createOscillator(),g=ac.createGain();os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f*.45,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.22);os.connect(g);g.connect(dest);os.start(t);os.stop(t+.3);},
      click(v=.2,f=2500,when=0){const t=ac.currentTime+when,n=ac.createBufferSource();n.buffer=nb;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=4;const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);n.connect(b);b.connect(g);g.connect(main);n.start(t,Math.random()*2);n.stop(t+.08);},
      drip(){const t=ac.currentTime,os=ac.createOscillator(),g=ac.createGain();const f=900+Math.random()*900;os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f*1.9,t+.05);g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);const p=ac.createStereoPanner?ac.createStereoPanner():null;os.connect(g);if(p){p.pan.value=Math.random()*2-1;g.connect(p);p.connect(bus(.4,1.4));}else g.connect(bus(.4,1.4));os.start(t);os.stop(t+.12);},
      back};
    A.drone.g.gain.value=.05;
  }catch(e){ac=null;}
  const sg=(n,v,tc=.06)=>{if(ac&&A[n])A[n].g.gain.setTargetAtTime(v,ac.currentTime,tc);};
  const resume=()=>{if(ac&&ac.state==='suspended')ac.resume();};

  // ---------- läget ----------
  const st={s:6,v:0,lat:0,sq:0,lookX:0,lookY:0,back:false,p:p0,t:0,dir:1,armed:true,lock:false,spin:false,u:0,power:0,brake:0,yaw:0,pit:0,look:0,roll:0,bump:0,jn:0,hold:0,holdAt:null,done:[],fel:0,
    gap:JAKT?(HARD?34:46):1e9,eS:-40,eV:0,eOn:false,end:null,endT:0,scald:0,derail:0,stun:0,near:0,msg:{},lastDrip:0,cur:0,holdEnd:0};
  const TALLOW=JAKT?260:280,rise=(1-p0)/TALLOW;
  const jets=B.jets.map(([s,ph])=>({s,ph,on:false}));
  if(MORK)LAMP.forEach(l=>l.dead=true);else if(!JAKT)LAMP.forEach((l,i)=>{if(i%5===3||i%7===5)l.dead=true;});
  LAMP[0].dead=false;
  if(JAKT){const last=LAMP.reduce((a,l)=>Math.abs(l.s-END)<Math.abs(a.s-END)?l:a);last.goal=true;}
  const inp={u:0,lx:0,ly:0,back:false,keys:{},lever:0,mx:0,my:0,drag:null};
  if(o.debug)window.KULV={st,inp,ST,B,LAMP,jets,bot:null,fr,depthAt};
  setTimeout(()=>say(JAKT?(HARD?'Samma tunnel, längre in. Bromsarna tar sämre i natt.':'Strömmen är bruten. Pumpstationen ligger längst in i tunneln.'):MORK?'Lamporna är döda. Tre tändlågor längs tunneln. Stanna vid var och en.':order&&o.known?'Tre ventilkammare. Loggen säger: '+order.map(n=>ROM[n-1]).join(', ')+'. Stanna på märket.':'Tre ventilkammare. Ordningen stod i loggen. Du läste den inte.',7),900);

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
    if(window.KULV&&window.KULV.bot){const r=window.KULV.bot(st)||{};if(r.u!=null)inp.u=r.u;if(r.back!=null)back=r.back;}
    st.u=Math.abs(inp.u)<.04?0:inp.u;st.lookX=lx;st.lookY=ly;st.back=back;}
  const rumble=(s,w,ms)=>{try{const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);pad?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w});}catch{}};

  // ---------- fysiken ----------
  function step(dt){st.t+=dt;const f=fr(st.s),dep=depthAt(st.s),wetRail=dep>0||depthAt(st.s-14)>0||depthAt(st.s+14)>0,mu=(wetRail?.14:.24)*(HARD?.85:1);
    const mv=Math.abs(st.v)>.12?Math.sign(st.v):0;let power=0,brake=0,pd=st.dir;
    if(st.stun>0){st.stun-=dt;brake=1;}
    else if(mv){if(st.u*mv>0)power=Math.abs(st.u);else if(st.u)brake=Math.abs(st.u);st.armed=false;pd=mv;}
    else{if(!st.armed){if(Math.abs(st.u)<.15)st.armed=true;brake=1;}else if(Math.abs(st.u)>.22){power=Math.abs(st.u);pd=Math.sign(st.u);}else brake=.6;}
    st.power=power;st.brake=brake;st.dir=pd;
    let a=0;
    // drivning: begränsas av greppet (hjulen slirar på våt räls)
    const want=power*1.7*(1-Math.abs(st.v)/9.6);st.spin=want>mu*G&&Math.abs(st.v)<3;a+=pd*Math.max(0,Math.min(want,mu*G*(st.spin?.82:1)));
    // broms: låser hjulen om du tar i för hårt, och då glider vagnen
    const bw=brake*(HARD?1.9:2.7);if(mv){if(bw>mu*G*1.05)st.lock=true;else if(bw<mu*G*.8)st.lock=false;a-=mv*(st.lock?mu*G*.5:bw);}else st.lock=false;
    a-=G*f.t[1];
    if(mv)a-=mv*(.035+.004*st.v*st.v+dep*(.6+.12*st.v*st.v));
    const v0=st.v;st.v+=a*dt;
    if(mv&&st.v*v0<0)st.v=0;                                  // bromsen vänder inte vagnen
    if(!mv&&!power&&Math.abs(st.v)<.25)st.v=0;                // står still med bromsen åt
    st.v=clamp(st.v,-9.2,9.2);st.s+=st.v*dt;
    if(st.s<4){st.s=4;if(st.v<-1.5)krock();st.v=0;}
    if(st.s>END+8.2){st.s=END+8.2;if(st.v>1.5)krock();st.v=0;}
    // kurvan: flänsarna skriker, och för fort hoppar vagnen ur
    const lat=st.v*st.v*Math.abs(f.k);st.lat=lat;st.sq=sstep(1.5,2.5,lat);
    if(lat>2.75&&st.derail<=0){st.derail=2.6;st.v=0;st.stun=2.6;flash.className='svart';setTimeout(()=>flash.className='',1500);say('Vagnen hoppar ur spåret. Du lyfter tillbaka den. Det tar tid.',4);st.p+=.07*(1-p0);rumble(1,1,500);if(ac){A.thump(.9,60);A.click(.5,1800,.05);A.thump(.6,45,A.main,.25);}}
    if(st.derail>0)st.derail-=dt;
    // skenskarvar: två hjulpar slår i varje skarv
    const jn=Math.floor(st.s/6);if(jn!==st.jn){st.jn=jn;st.bump=.035*Math.min(1,Math.abs(st.v)/4);if(ac){const v=clamp(Math.abs(st.v)/7,.08,1);A.thump(.34*v,95);A.click(.16*v,2400);A.thump(.3*v,88,A.main,1.3/Math.max(1,Math.abs(st.v)));A.click(.14*v,2200,1.3/Math.max(1,Math.abs(st.v)));}rumble(.15+.25*Math.min(1,Math.abs(st.v)/8),.2,60);}
    st.bump*=Math.max(0,1-dt*9);
    // trycket
    st.p=Math.min(1,st.p+rise*dt);
    // ångan
    for(const j of jets){const per=MORK?3.4:4.6,ph=((st.t+j.ph)%per)/per;j.on=ph<(MORK?.5:.4);j.warm=ph>.9||j.on;
      if(j.on&&Math.abs(st.s-j.s)<1.3&&st.scald<=0){st.scald=2.2;st.p=Math.min(1,st.p+.05*(1-p0));flash.className='vit';setTimeout(()=>flash.className='',700);say('Ångan slår rakt över spåret. Trycket stiger.',3.5);rumble(.6,1,400);}}
    if(st.scald>0)st.scald-=dt;
    // stationerna
    if(!JAKT){const q=ST.find(q=>Math.abs(q.s-st.s)<1.35);
      if(q&&!q.done&&Math.abs(st.v)<.05&&st.stun<=0){if(st.holdAt!==q){st.holdAt=q;st.hold=0;if(ac)A.click(.3,900);}st.hold+=dt;q.ang+=dt*2.6;
        if(st.hold>2.3){st.holdAt=null;const need=order?order[st.done.length]:q.id;
          if(q.id===need){q.done=true;st.done.push(q.id);rumble(.5,.3,300);if(ac){A.thump(.5,70);}say((MORK?'Lågan tar. ':'Ventil '+ROM[q.id-1]+'. Det suckar i rören. ')+(st.done.length<3?(o.near&&o.near[st.done.length]?o.near[st.done.length]:''):''),4.5);
            if(st.done.length>=3){st.end='klar';st.endT=1.6;}}
          else{st.fel++;ST.forEach(x=>{x.done=false;});st.done=[];st.p=Math.min(1,st.p+.06*(1-p0));say('Fel ventil. Alla tre slår tillbaka.'+(o.known?' Loggen: '+order.map(n=>ROM[n-1]).join(', ')+'.':''),5);if(ac)A.thump(.8,55);rumble(1,.6,400);}}}
      else if(st.holdAt&&(!q||Math.abs(st.v)>.05)){st.holdAt=null;st.hold=0;}
      else if(q&&q.done&&Math.abs(st.v)<.05&&!st.msg['d'+q.id+st.done.length]){st.msg['d'+q.id+st.done.length]=1;}}
    // det som kommer efter
    if(JAKT){if(!st.eOn&&(st.t>7||st.s>40)){st.eOn=true;st.eS=st.s-st.gap;say('Bakom dig börjar något rulla.',4.5);}
      if(st.eOn){// det går trögare i vattnet för det också, det skyndar på när du kommer undan, och det saktar in när det närmar sig ljuset vid pumpen
        const want=((HARD?5.9:5.3)+Math.min(1.3,st.t*.01)+(st.s-st.eS>36?1.5:0))*(depthAt(st.eS)>.02?.72:1)*clamp((END-10-st.eS)/40,.15,1);st.eV+=(want-st.eV)*Math.min(1,dt*.6);st.eS+=st.eV*dt;st.gap=st.s-st.eS;
        for(const l of LAMP)if(l.s<st.eS+3&&!l.dead&&!l.goal){l.dead=true;if(ac&&st.gap<60)A.click(.12,3200);}
        const lv=st.gap<10?3:st.gap<18?2:st.gap<28?1:0;if(lv>st.near){st.near=lv;say(o.near&&o.near[lv]?o.near[lv]:['','Det är närmare nu.','Nödljuset bakom dig slocknar.','Det är alldeles bakom vagnen.'][lv],4);}
        if(st.gap<1.6&&!st.end){st.end='tagen';st.endT=1.3;flash.className='svart';if(ac)A.thump(1,40);rumble(1,1,900);}}
      // pumpstationen
      if(Math.abs(st.s-END)<3.2&&Math.abs(st.v)<.05&&!st.end){st.holdEnd=(st.holdEnd||0)+dt;if(st.holdEnd>.2&&!st.msg.pump){st.msg.pump=1;say('Pumpen. Du vevar. Ett varv, två.',3);if(ac)A.click(.3,900);}
        if(ac&&Math.floor(st.holdEnd*3)!==Math.floor((st.holdEnd-dt)*3))A.click(.22,1400);if(st.holdEnd>2.4){st.end='klar';st.endT=1.2;if(ac)A.thump(.6,60);}}
      else if(Math.abs(st.v)>.05)st.holdEnd=0;
      if(!st.msg.nara&&st.s>END-60){st.msg.nara=1;say('Ljuset längst fram är pumpstationen. Stanna på märket.',5);}}
    if(st.p>=1&&!st.end){st.end='tryck';st.endT=1.2;}
    if(st.end){st.endT-=dt;if(st.endT<=0)finish(st.end);}
  }
  function krock(){st.stun=2.2;flash.className='vit';setTimeout(()=>flash.className='',300);rumble(1,1,500);if(ac){A.thump(1,50);A.click(.6,1500);}say('Vagnen slår i stoppbocken.',3);}

  // ---------- bilden ----------
  const m4=new Float32Array(16),mI=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),mM=new Float32Array(16);
  function vp(eye,R,U,F,fov,asp){const n=.08,fa=400,t=1/Math.tan(fov/2);const Pm=[t/asp,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];
    const Vm=[R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,-(R[0]*eye[0]+R[1]*eye[1]+R[2]*eye[2]),-(U[0]*eye[0]+U[1]*eye[1]+U[2]*eye[2]),F[0]*eye[0]+F[1]*eye[1]+F[2]*eye[2],1];
    for(let c=0;c<4;c++)for(let r=0;r<4;r++){let x=0;for(let k=0;k<4;k++)x+=Pm[k*4+r]*Vm[c*4+k];m4[c*4+r]=x;}return m4;}
  const model=(f,pos,rotX=0,sc=1)=>{const c=Math.cos(rotX),s=Math.sin(rotX),r=f.r,u=f.u,t=f.t;
    // lokala axlar: x=r, y=u, z=t; vridning kring x
    const Y=[u[0]*c+t[0]*s,u[1]*c+t[1]*s,u[2]*c+t[2]*s],Z=[t[0]*c-u[0]*s,t[1]*c-u[1]*s,t[2]*c-u[2]*s];
    mM.set([r[0]*sc,r[1]*sc,r[2]*sc,0,Y[0]*sc,Y[1]*sc,Y[2]*sc,0,Z[0]*sc,Z[1]*sc,Z[2]*sc,0,pos[0],pos[1],pos[2],1]);return mM;};
  let raf=0,last=performance.now(),dialT=0,fin=false,acc=0;
  function size(){const dpr=Math.min(devicePixelRatio||1,o.touch?1.5:2),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}}
  function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;size();readInput(dt);
    acc+=dt;while(acc>1/120){if(!fin)step(1/120);acc-=1/120;}
    const t=st.t,f=fr(st.s),fa=fr(st.s+2.2*(st.back?-1:1));
    // kameran: sitter på vagnen, tittar lite in i kurvan, lutar utåt och skakar i skarvarna
    const yawT=(st.back?Math.PI:0)+st.lookX*(st.back?.9:1.25),pitT=-st.lookY*.5;st.yaw+=(yawT-st.yaw)*Math.min(1,dt*7);st.pit+=(pitT-st.pit)*Math.min(1,dt*7);
    const lead=Math.atan2(fa.t[0]*f.r[0]+fa.t[2]*f.r[2],fa.t[0]*f.t[0]+fa.t[2]*f.t[2])*(st.back?-1:1)*.6;
    const yaw=st.yaw+lead,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(st.pit),sp=Math.sin(st.pit);
    const rollT=-Math.sign(f.k)*Math.min(.09,st.lat*.02)*Math.sign(st.v||1)+Math.sin(t*1.7)*.004*Math.min(1,Math.abs(st.v));st.roll+=(rollT-st.roll)*Math.min(1,dt*5);
    let F=dir(f,sy*cp,sp,cy*cp),R=dir(f,cy,0,-sy);const cr=Math.cos(st.roll),sr=Math.sin(st.roll);let U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
    const R2=[R[0]*cr+U[0]*sr,R[1]*cr+U[1]*sr,R[2]*cr+U[2]*sr],U2=[U[0]*cr-R[0]*sr,U[1]*cr-R[1]*sr,U[2]*cr-R[2]*sr];
    const shake=(st.lock||st.sq>.3?.006:0)+st.bump,eye=at(f,Math.sin(t*31)*shake*.4,1.5+Math.sin(t*47)*shake-st.bump*.6,.1);
    const asp=cv.width/cv.height,VP=vp(eye,R2,U2,F,(asp<1.5?66:58)*Math.PI/180,asp);
    const hp=at(f,0,.74,1.42),hd=fr(st.s+6).p,hdir=(()=>{const d=[hd[0]-hp[0],hd[1]+.45-hp[1],hd[2]-hp[2]],l=Math.hypot(...d);return [d[0]/l,d[1]/l,d[2]/l];})();
    const flick=st.gap<16&&JAKT?(.55+.45*Math.sin(t*37)*Math.sin(t*11.3)):1,HI=9*flick*(st.derail>0?.2:1);
    // lamporna: de åtta närmaste som lyser
    const lit=LAMP.filter(l=>!l.dead).map(l=>({l,d:Math.abs(l.s-st.s)})).sort((a,b)=>a.d-b.d).slice(0,8);
    const UL=new Float32Array(32);lit.forEach(({l},i)=>{const fl=l.goal?1.6:(JAKT?.5:1)*(.85+.15*Math.sin(t*(7+l.fl*9)+l.fl*30))*(l.fl>.86?(Math.sin(t*23+l.fl*50)>.2?1:.15):1);l.cur=fl;UL.set([l.p[0],l.p[1],l.p[2],fl*(JAKT&&!l.goal?.7:1.3)],i*4);});
    const ef=fr(st.eS),dk=JAKT&&st.eOn?[...at(ef,0,1.4),9+Math.max(0,8-st.gap)*.5]:[0,0,0,0];
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
    gl.useProgram(pS.p);tx.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(pS.u('uT'+i),i);});
    gl.uniformMatrix4fv(pS.u('uVP'),false,VP);gl.uniformMatrix4fv(pS.u('uM'),false,mI);gl.uniform3fv(pS.u('uCam'),eye);gl.uniform3fv(pS.u('uHp'),hp);gl.uniform3fv(pS.u('uHd'),hdir);gl.uniform3fv(pS.u('uTp'),at(f,0,.5,-1.5));
    gl.uniform3fv(pS.u('uLc'),JAKT?[1,.32,.12]:[1,.74,.44]);gl.uniform4fv(pS.u('uL[0]'),UL);gl.uniform4fv(pS.u('uDk'),dk);gl.uniform1f(pS.u('uTime'),t);gl.uniform1f(pS.u('uWY'),WY);gl.uniform1f(pS.u('uHI'),HI);gl.uniform1f(pS.u('uTI'),.7);gl.uniform1f(pS.u('uEm'),.3);gl.uniform1f(pS.u('uWet'),0);gl.uniform2f(pS.u('uRes'),cv.width,cv.height);
    gl.bindVertexArray(vT);gl.drawElements(gl.TRIANGLES,nOpaque,gl.UNSIGNED_INT,0);
    // ventilhjulen
    gl.bindVertexArray(vW);for(const q of ST){const g=fr(q.s);gl.uniformMatrix4fv(pS.u('uM'),false,model(g,at(g,-.84,1.46),q.ang));gl.drawElements(gl.TRIANGLES,W.I.length,gl.UNSIGNED_INT,0);}
    // vagnen: den gungar lite på fjädrarna
    const cf={p:at(f,0,-st.bump*.4,0),r:f.r,u:f.u,t:f.t};gl.uniform1f(pS.u('uWet'),.0);
    gl.bindVertexArray(vC);gl.uniformMatrix4fv(pS.u('uM'),false,model(cf,cf.p));gl.drawElements(gl.TRIANGLES,nCart,gl.UNSIGNED_INT,0);
    gl.uniformMatrix4fv(pS.u('uM'),false,model(cf,at(cf,-.62,.36,.95),-(st.power*st.dir-st.brake*Math.sign(st.v||st.dir))*.5));gl.drawElements(gl.TRIANGLES,nLever,gl.UNSIGNED_INT,nCart*4);
    // vattnet
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniformMatrix4fv(pS.u('uM'),false,mI);gl.bindVertexArray(vT);gl.drawElements(gl.TRIANGLES,M.I.length-nOpaque,gl.UNSIGNED_INT,nOpaque*4);
    // ---------- partiklarna ----------
    for(const j of jets){const g=fr(j.s),near=Math.abs(j.s-st.s)<70;if(!near)continue;
      if(j.on)for(let i=0;i<3;i++)spawn({p:at(g,-1.0,1.46+Math.random()*.1,(Math.random()-.5)*.3),v:dir(g,3.2+Math.random()*2.2,(Math.random()-.3)*1.2,(Math.random()-.5)*1.2),life:1.5,age:0,size:.5,grow:2.6,c:[.9,.9,.92],a:.55,lit:1});
      else if(Math.random()<.2)spawn({p:at(g,-1.0,1.5,(Math.random()-.5)*.2),v:dir(g,.4,.5,0),life:1.2,age:0,size:.25,grow:.7,c:[.9,.9,.92],a:.25,lit:1});}
    const dep=depthAt(st.s);if(dep>.02&&Math.abs(st.v)>1.2)for(let i=0;i<2;i++){const sd=Math.random()<.5?-1:1;spawn({p:at(f,sd*(.45+Math.random()*.3),.3+dep,1.2*Math.sign(st.v)),v:dir(f,sd*(1+Math.random()*2),1.5+Math.random()*1.5,st.v*.5),life:.7,age:0,size:.16,grow:.5,c:[.75,.8,.82],a:.5,lit:1,gr:6});}
    if((st.lock||st.sq>.45||st.spin)&&Math.abs(st.v)>.4)for(let i=0;i<3;i++){const sd=Math.random()<.5?-1:1;spawn({p:at(f,sd*.38,.12,(Math.random()<.5?.9:-.6)),v:dir(f,sd*Math.random()*1.5,.6+Math.random()*2,-st.v*.25+(Math.random()-.5)*2),life:.35+Math.random()*.3,age:0,size:.035,grow:0,c:[9,4.2,1.1],a:1,lit:0,gr:7});}
    let na=0,nb2=0;const put=(arr,n,p,s,c,a)=>{arr.set([p[0],p[1],p[2],s,c[0],c[1],c[2],a],n*8);};
    for(let i=part.length-1;i>=0;i--){const q=part[i];q.age+=dt;if(q.age>q.life){part.splice(i,1);continue;}q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt;if(q.gr)q.v[1]-=q.gr*dt;else{q.v[0]*=1-dt*1.4;q.v[2]*=1-dt*1.4;q.v[1]+=dt*.5;}
      const k=q.age/q.life,al=q.a*(1-k)*Math.min(1,q.age*8);if(q.lit){if(na<NP)put(pa,na++,q.p,q.size+q.grow*k,q.c,al);}else if(nb2<NP)put(pb,nb2++,q.p,q.size,q.c,al);}
    // damm i ljuset, följer med vagnen
    for(const d of dust){const z=((d.o[2]-st.s*1)%16+16)%16+1.5,p=at(f,d.o[0]+Math.sin(t*.3+d.ph)*.15,d.o[1]+Math.sin(t*.4+d.ph*2)*.1,z*(st.back?-1:1));if(na<NP)put(pa,na++,p,.022,[1,1,1],.35);}
    // lampornas sken
    for(const l of LAMP){if(l.dead||Math.abs(l.s-st.s)>90)continue;const c=JAKT&&!l.goal?[2.2,.5,.16]:[2.4,1.7,.95],k=(l.cur??1);if(nb2<NP-1){put(pb,nb2++,l.p,.9,[c[0]*.12*k,c[1]*.12*k,c[2]*.12*k],1);put(pb,nb2++,l.p,.2,[c[0]*k,c[1]*k,c[2]*k],1);}}
    gl.useProgram(pP.p);gl.uniformMatrix4fv(pP.u('uVP'),false,VP);gl.uniform3fv(pP.u('uHp'),hp);gl.uniform3fv(pP.u('uHd'),hdir);gl.uniform1f(pP.u('uH'),cv.height*1.1);gl.uniform1f(pP.u('uHI'),HI);gl.uniform4fv(pP.u('uDk'),dk);
    gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(pP.u('uLit'),1);gl.uniform1f(pP.u('uAdd'),0);gl.bufferSubData(gl.ARRAY_BUFFER,0,pa.subarray(0,na*8));gl.drawArrays(gl.POINTS,0,na);
    gl.blendFunc(gl.ONE,gl.ONE);gl.uniform1f(pP.u('uLit'),0);gl.uniform1f(pP.u('uAdd'),1);gl.bufferSubData(gl.ARRAY_BUFFER,0,pb.subarray(0,nb2*8));gl.drawArrays(gl.POINTS,0,nb2);
    gl.depthMask(true);gl.disable(gl.BLEND);
    dialT-=dt;if(dialT<=0){dialT=.1;ritaDial(st.p);}
    // ---------- ljudet följer läget ----------
    if(ac){const av=Math.abs(st.v),T=ac.currentTime;A.mot.os.frequency.setTargetAtTime(48+av*24+st.power*14+(st.spin?60:0),T,.08);A.mot2.os.frequency.setTargetAtTime(96+av*49,T,.08);sg('mot',.035+st.power*.06+(st.spin?.05:0));sg('mot2',Math.min(.05,av*.008));
      sg('rum',Math.min(.5,av*.055));A.rum.b.frequency.setTargetAtTime(120+av*40,T,.1);sg('hiss',st.brake>.1&&av>.3&&!st.lock?.02+st.brake*.03:0);
      sg('sq',(st.lock&&av>.3?.05:0)+st.sq*.045*Math.min(1,av/3));sg('sq2',st.sq*.03*Math.min(1,av/3)+(st.lock&&av>.3?.025:0));A.sq.os.frequency.setTargetAtTime(2100+av*90+Math.sin(t*9)*120,T,.05);
      sg('wat',dep>.02?Math.min(.3,.02+av*.05):0);let sv=0;for(const j of jets){const d=Math.abs(j.s-st.s);sv=Math.max(sv,(j.on?.34:.03)/(1+d*d*.012));}sg('steam',sv,.1);
      sg('drone',.045+st.p*.05);if(t-st.lastDrip>.5+Math.random()*2.5){st.lastDrip=t;A.drip();}
      if(JAKT&&st.eOn){const g=clamp(1.6/(1+st.gap*.09),0,1);sg('efterR',g*.55,.15);sg('efterM',g*.2,.15);A.back.gain.setTargetAtTime(1,T,.1);if(A.bp)A.bp.pan.setTargetAtTime(Math.sin(st.yaw)*.8,T,.1);
        if(Math.floor(st.eS/6)!==st.eJ){st.eJ=Math.floor(st.eS/6);A.thump(.5*g,70,A.back);A.thump(.45*g,64,A.back,.2);}}
      if(st.holdAt&&Math.floor(st.hold*5)!==Math.floor((st.hold-dt)*5))A.click(.2,1300);}
    if(st.lock&&Math.abs(st.v)>.5&&Math.random()<.3)rumble(.3,.7,50);
  }
  function finish(result){if(fin)return;fin=true;cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('mousemove',mm);removeEventListener('gamepadconnected',hint);
    box.classList.add('ut');try{if(ac){A.out.gain.setTargetAtTime(0,ac.currentTime,.15);setTimeout(()=>ac.close(),700);}}catch{}
    setTimeout(()=>{box.remove();if(o.debug)delete window.KULV;done({result,p:st.p});},650);}
  raf=requestAnimationFrame(frame);
  });
}
