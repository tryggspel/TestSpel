// Bana 13, O'Learys. En bowlingbana i tre dimensioner, med riktig fysik.
// Klotet väger 6,8 kg och glider först på oljan, tar sedan tag i det torra träet och svänger in mot käglorna (skruven kommer av
// friktionen mot banan, inte av en kurva som är ritad i förväg). Käglorna är stela kroppar med rätt mått, vikt och tyngdpunkt:
// de välter, snurrar, slår omkull varandra och studsar mot sargen. Svepet och bordet arbetar som i en riktig maskin.
// Banan är lackat trä som speglar käglorna, klotet och lamporna. Ytorna i hallen är klippta ur spelets egen bild av O'Learys.
// Två lägen (mode):
//   natt   berättelsen. Bara bana 13 är tänd. Maskinen ställer upp tretton käglor. Du har tre slag. Något står bakom käglorna,
//          och för varje slag står det närmare. Ljuset når inte in i det.
//   fri    en hel serie på tio rutor, tio käglor, riktig poängräkning. Går att spela för sig (spela.html).
// Styrning   handkontroll: vänster spak flyttar dig i sidled, LB och RB vrider siktet, höger spak är armen: dra bakåt, för framåt.
//            Farten i handen är farten i klotet. Drar du snett på vägen fram får klotet skruv åt det hållet. B går ut.
//            tangentbord: A D flyttar, Q E siktar, håll mellanslag för kraft och släpp, pil vänster eller höger ger skruv. Esc går ut.
//            mus och pekskärm: dra nedåt och svep uppåt. Sveper du snett får klotet skruv.
// startBowl({mode,muted,touch,debug}) svarar med ett löfte: {result:'klar'|'kvar'|'tagen'|'klev'|'ingen3d', down, score, rolls}.

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});

// ---------- måtten (meter, kilo). x tvärs över banan, y uppåt, z längs banan från övertrampslinjen mot käglorna ----------
export const G=9.82,LW=1.0541,HW=LW/2,GUT=.235,HEAD=18.288,PDX=.3048,PDZ=.264,BR=.1085,BM=6.8,BI=.4*BM*BR*BR;
// käglan som nio klot längs sin axel (höjd över foten, radie), efter den riktiga profilen
export const PIN_S=[[.040,.040],[.085,.055],[.118,.0605],[.155,.056],[.195,.044],[.235,.028],[.275,.024],[.315,.030],[.3485,.0323]];
export const PIN_H=.381,PIN_C=.147,PIN_M=1.53,PIN_IT=.0125,PIN_IA=.0016,RIM=.0258;
export const pinSpots=n=>{const a=[];for(let r=0;r<5&&a.length<n;r++){const k=r<4?r+1:3;for(let i=0;i<k&&a.length<n;i++)a.push([(i-(k-1)/2)*PDX,HEAD+r*PDZ]);}return a;};
const muLane=z=>z<12.2?.016:z<13.6?lerp(.016,.11,(z-12.2)/1.4):z<HEAD-.3?.11:.2;

// ---------- fysiken: stela kroppar, kontakter med stöt och friktion, lösta med upprepade impulser ----------
export function makeWorld(n=10,K={}){
  const E_BP=K.ebp??.52,E_PP=K.epp??.48,E_W=K.ew??.32,E_F=K.ef??.22,MU_F=K.muf??.42;
  const deckEnd=HEAD+(n>10?1.3:.868),WALL=HW+GUT,BACK=deckEnd+.8,H=1/600,ITER=7;
  const W={n,deckEnd,WALL,BACK,pins:[],ball:null,rake:{z:HEAD-.5,down:0,v:0},ev:[],t:0,acc:0};
  const mkPin=(i,x,z)=>({i,pin:1,x,y:PIN_C,z,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,qx:0,qy:0,qz:0,qw:1,ux:0,uy:1,uz:0,ex:1,ey:0,ez:0,fx:0,fy:0,fz:1,im:1/PIN_M,it:1/PIN_IT,ia:1/PIN_IA,sleep:true,still:0,out:false,held:false,lift:0,x0:x,z0:z});
  W.rack=()=>{W.pins=pinSpots(n).map(([x,z],i)=>mkPin(i,x,z));};W.rack();
  const frame=b=>{const x=b.qx,y=b.qy,z=b.qz,w=b.qw;b.ux=2*(x*y-w*z);b.uy=1-2*(x*x+z*z);b.uz=2*(y*z+w*x);b.ex=1-2*(y*y+z*z);b.ey=2*(x*y+w*z);b.ez=2*(x*z-w*y);b.fx=2*(x*z+w*y);b.fy=2*(y*z-w*x);b.fz=1-2*(x*x+y*y);};
  const floorY=(x,z)=>z>deckEnd?-.14:Math.abs(x)>HW?-.048:0;
  W.isDown=p=>p.out||p.uy<.9||p.y<PIN_C-.03||Math.abs(p.x)>HW||p.z>deckEnd;
  W.standing=()=>W.pins.filter(p=>!W.isDown(p));
  W.clearDown=()=>{for(const p of W.pins)if(W.isDown(p))p.out=true;};
  W.respot=()=>{for(const p of W.pins)if(!p.out){p.y=PIN_C;p.vx=p.vy=p.vz=p.wx=p.wy=p.wz=0;p.qx=p.qy=p.qz=0;p.qw=1;frame(p);p.sleep=true;p.still=0;}};
  W.throwBall=({x=0,ang=0,v=7.5,rev=24,spin=0,loft=.05})=>{W.ball={ball:1,x,y:BR+loft,z:.12,vx:v*Math.sin(ang),vy:-.25,vz:v*Math.cos(ang),wx:.3*v/BR+rev*(1-.45*Math.abs(spin))*.5,wy:0,wz:-rev*spin*.7,
    qx:0,qy:0,qz:0,qw:1,im:1/BM,it:1/BI,ia:1/BI,sleep:false,gut:0,done:false,hit:false,land:false};return W.ball;};
  // kontakter
  const C=[];let nc=0;
  const add=(a,b,nx,ny,nz,px,py,pz,pen,mu,e,sv,kind)=>{let c=C[nc];if(!c)c=C[nc]={};nc++;c.a=a;c.b=b;c.nx=nx;c.ny=ny;c.nz=nz;c.pen=pen;c.mu=mu;c.e=e;c.sv=sv;c.kind=kind;c.px=px;c.py=py;c.pz=pz;
    c.rax=px-a.x;c.ray=py-a.y;c.raz=pz-a.z;if(b){c.rbx=px-b.x;c.rby=py-b.y;c.rbz=pz-b.z;}c.jn=0;c.jx=0;c.jy=0;c.jz=0;c.bias=0;c.kn=0;};
  const iw=(b,tx,ty,tz,o)=>{if(b.pin){const d=(tx*b.ux+ty*b.uy+tz*b.uz)*(b.ia-b.it);o[0]=b.it*tx+d*b.ux;o[1]=b.it*ty+d*b.uy;o[2]=b.it*tz+d*b.uz;}else{o[0]=b.it*tx;o[1]=b.it*ty;o[2]=b.it*tz;}};
  const tmp=[0,0,0];
  const kOf=(b,rx,ry,rz,dx,dy,dz)=>{iw(b,ry*dz-rz*dy,rz*dx-rx*dz,rx*dy-ry*dx,tmp);return b.im+(tmp[1]*rz-tmp[2]*ry)*dx+(tmp[2]*rx-tmp[0]*rz)*dy+(tmp[0]*ry-tmp[1]*rx)*dz;};
  const imp=(b,px,py,pz,rx,ry,rz,s)=>{b.vx+=s*px*b.im;b.vy+=s*py*b.im;b.vz+=s*pz*b.im;iw(b,ry*pz-rz*py,rz*px-rx*pz,rx*py-ry*px,tmp);b.wx+=s*tmp[0];b.wy+=s*tmp[1];b.wz+=s*tmp[2];};
  const wake=b=>{if(b.sleep){b.sleep=false;b.still=0;}};
  const sphEnv=(b,cx,cy,cz,r,mu,e)=>{ // ett klot mot golv, sarg, gardin och svep
    const fy=floorY(cx,cz);if(cy-r<fy+.0005)add(b,null,0,1,0,cx,fy,cz,fy-(cy-r),b.ball?muLane(cz):mu,b.ball?.08:e,0,b.ball?'bf':'pf');
    if(cz>HEAD-1){if(cx+r>WALL)add(b,null,-1,0,0,WALL,cy,cz,cx+r-WALL,.3,E_W,0,'pw');if(cx-r<-WALL)add(b,null,1,0,0,-WALL,cy,cz,-WALL-(cx-r),.3,E_W,0,'pw');}
    if(cz+r>BACK)add(b,null,0,0,-1,cx,cy,BACK,cz+r-BACK,.5,.05,0,'pc');
    // kanten mellan banan och rännan, för det som ligger nere i rännan
    if(cy<.0&&cz<deckEnd){const ax=Math.abs(cx),s=Math.sign(cx);if(ax>HW&&ax-r<HW)add(b,null,s,0,0,s*HW,cy,cz,HW-(ax-r),.3,.3,0,'pw');}
    const R=W.rake;if(R.down>.95&&cy<.45&&cz-r<R.z&&cz>R.z-.2){wake(b);add(b,null,0,0,1,cx,cy,R.z,R.z-(cz-r),.3,.05,R.v,'pr');}};
  function contacts(){nc=0;const B=W.ball,P=W.pins;
    for(const p of P){if(p.out||p.held||p.sleep)continue;
      for(let k=0;k<6;k++){const a=k*1.0472,c=Math.cos(a)*RIM,s=Math.sin(a)*RIM,px=p.x-p.ux*PIN_C+p.ex*c+p.fx*s,py=p.y-p.uy*PIN_C+p.ey*c+p.fy*s,pz=p.z-p.uz*PIN_C+p.ez*c+p.fz*s,fy=floorY(px,pz);
        if(py<fy+.0005)add(p,null,0,1,0,px,fy,pz,fy-py,MU_F,E_F,0,'pf');}
      for(const [h,r] of PIN_S){const d=h-PIN_C;sphEnv(p,p.x+p.ux*d,p.y+p.uy*d,p.z+p.uz*d,r,MU_F,E_F);}}
    if(B&&!B.done&&!B.gut){sphEnv(B,B.x,B.y,B.z,BR,.2,.08);
      for(const p of P){if(p.out||p.held)continue;const dx=p.x-B.x,dz=p.z-B.z;if(dx*dx+dz*dz>.16)continue;let best=0,bx=0,by=0,bz=0,bd=1,br=0;
        for(const [h,r] of PIN_S){const d=h-PIN_C,cx=p.x+p.ux*d-B.x,cy=p.y+p.uy*d-B.y,cz=p.z+p.uz*d-B.z,dd=Math.hypot(cx,cy,cz),pen=r+BR-dd;if(pen>best){best=pen;bx=cx;by=cy;bz=cz;bd=dd;br=r;}}
        if(best>0){wake(p);B.hit=true;const nx=bx/bd,ny=by/bd,nz=bz/bd;add(p,B,nx,ny,nz,B.x+nx*(BR-best/2),B.y+ny*(BR-best/2),B.z+nz*(BR-best/2),best,.2,E_BP,0,'bp');}}}
    for(let i=0;i<P.length;i++){const a=P[i];if(a.out||a.held)continue;for(let j=i+1;j<P.length;j++){const b=P[j];if(b.out||b.held||(a.sleep&&b.sleep))continue;
      const dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z;if(dx*dx+dy*dy+dz*dz>.2)continue;let best=0,bx=0,by=0,bz=0,bd=1,qx=0,qy=0,qz=0,qr=0;
      for(const [ha,ra] of PIN_S){const da=ha-PIN_C,ax=a.x+a.ux*da,ay=a.y+a.uy*da,az=a.z+a.uz*da;
        for(const [hb,rb] of PIN_S){const db=hb-PIN_C,cx=ax-(b.x+b.ux*db),cy=ay-(b.y+b.uy*db),cz=az-(b.z+b.uz*db),rr=ra+rb,d2=cx*cx+cy*cy+cz*cz;if(d2>=rr*rr)continue;const dd=Math.sqrt(d2)||1e-6,pen=rr-dd;
          if(pen>best){best=pen;bx=cx;by=cy;bz=cz;bd=dd;qx=ax-cx;qy=ay-cy;qz=az-cz;qr=rb;}}}
      if(best>0){wake(a);wake(b);const nx=bx/bd,ny=by/bd,nz=bz/bd;add(a,b,nx,ny,nz,qx+nx*(qr-best/2),qy+ny*(qr-best/2),qz+nz*(qr-best/2),best,.32,E_PP,0,'pp');}}}}
  const relV=(c,o)=>{const a=c.a,b=c.b;let vx=a.vx+a.wy*c.raz-a.wz*c.ray,vy=a.vy+a.wz*c.rax-a.wx*c.raz,vz=a.vz+a.wx*c.ray-a.wy*c.rax;
    if(b){vx-=b.vx+b.wy*c.rbz-b.wz*c.rby;vy-=b.vy+b.wz*c.rbx-b.wx*c.rbz;vz-=b.vz+b.wx*c.rby-b.wy*c.rbx;}else{vx-=c.nx*c.sv;vy-=c.ny*c.sv;vz-=c.nz*c.sv;}o[0]=vx;o[1]=vy;o[2]=vz;};
  const rv=[0,0,0];
  function sub(h){const B=W.ball,P=W.pins;
    for(const p of P)if(!p.out&&!p.held&&!p.sleep)p.vy-=G*h;
    if(B&&!B.done){if(B.gut){const tx=B.gut*(HW+GUT/2);B.vx=(tx-B.x)*14;B.vy=(BR-.04-B.y)*20;B.vz*=1-.02*h;B.wx=lerp(B.wx,B.vz/BR,h*6);B.wz*=1-3*h;}else B.vy-=G*h;}
    contacts();
    for(let i=0;i<nc;i++){const c=C[i];c.kn=kOf(c.a,c.rax,c.ray,c.raz,c.nx,c.ny,c.nz)+(c.b?kOf(c.b,c.rbx,c.rby,c.rbz,c.nx,c.ny,c.nz):0);relV(c,rv);const vn=rv[0]*c.nx+rv[1]*c.ny+rv[2]*c.nz;c.v0=vn;
      c.bias=(vn<-.35?c.e*vn:0)-Math.min(.2*Math.max(c.pen-.0008,0)/h,1.2);}
    for(let it=0;it<ITER;it++)for(let i=0;i<nc;i++){const c=C[i],a=c.a,b=c.b;relV(c,rv);
      const vn=rv[0]*c.nx+rv[1]*c.ny+rv[2]*c.nz;let dj=-(vn+c.bias)/c.kn;const j0=c.jn;c.jn=Math.max(j0+dj,0);dj=c.jn-j0;
      if(dj!==0){imp(a,c.nx*dj,c.ny*dj,c.nz*dj,c.rax,c.ray,c.raz,1);if(b)imp(b,c.nx*dj,c.ny*dj,c.nz*dj,c.rbx,c.rby,c.rbz,-1);}
      relV(c,rv);const vn2=rv[0]*c.nx+rv[1]*c.ny+rv[2]*c.nz;let tx=rv[0]-vn2*c.nx,ty=rv[1]-vn2*c.ny,tz=rv[2]-vn2*c.nz;const vt=Math.hypot(tx,ty,tz);
      if(vt>1e-5){tx/=vt;ty/=vt;tz/=vt;const kt=kOf(a,c.rax,c.ray,c.raz,tx,ty,tz)+(b?kOf(b,c.rbx,c.rby,c.rbz,tx,ty,tz):0);const jt=-vt/kt;let fx=c.jx+jt*tx,fy=c.jy+jt*ty,fz=c.jz+jt*tz;const fl=Math.hypot(fx,fy,fz),mx=c.mu*c.jn;
        if(fl>mx){const k=fl>0?mx/fl:0;fx*=k;fy*=k;fz*=k;}const ax=fx-c.jx,ay=fy-c.jy,az=fz-c.jz;c.jx=fx;c.jy=fy;c.jz=fz;imp(a,ax,ay,az,c.rax,c.ray,c.raz,1);if(b)imp(b,ax,ay,az,c.rbx,c.rby,c.rbz,-1);}}
    for(let i=0;i<nc;i++){const c=C[i];if(c.jn>.05&&c.v0<-.3&&W.ev.length<60)W.ev.push({k:c.kind,j:c.jn,x:c.px,y:c.py,z:c.pz});}
    const integ=b=>{b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;const x=b.qx,y=b.qy,z=b.qz,w=b.qw,k=.5*h;b.qx+=k*(b.wx*w+b.wy*z-b.wz*y);b.qy+=k*(b.wy*w+b.wz*x-b.wx*z);b.qz+=k*(b.wz*w+b.wx*y-b.wy*x);b.qw-=k*(b.wx*x+b.wy*y+b.wz*z);
      const l=1/Math.hypot(b.qx,b.qy,b.qz,b.qw);b.qx*=l;b.qy*=l;b.qz*=l;b.qw*=l;};
    for(const p of P){if(p.out||p.held||p.sleep)continue;integ(p);frame(p);const dk=1-.5*h;p.wx*=dk;p.wy*=dk;p.wz*=dk;
      const sp=p.vx*p.vx+p.vy*p.vy+p.vz*p.vz,sw=p.wx*p.wx+p.wy*p.wy+p.wz*p.wz;if(sp<.0016&&sw<.04){p.still+=h;if(p.still>.45){p.sleep=true;p.vx=p.vy=p.vz=p.wx=p.wy=p.wz=0;}}else p.still=0;
      if(p.y<-1||p.z>BACK+1){p.out=true;}}
    if(B&&!B.done){integ(B);if(!B.gut&&B.z<deckEnd&&Math.abs(B.x)>HW+.012&&B.y<BR+.03){B.gut=Math.sign(B.x);W.ev.push({k:'gut',j:Math.hypot(B.vx,B.vz),x:B.x,y:0,z:B.z});}
      if(!B.land&&B.y<=BR+.002){B.land=true;W.ev.push({k:'land',j:-B.vy+1,x:B.x,y:0,z:B.z});}
      if(B.z>deckEnd+.3||B.vz<.15&&B.z>1){B.done=true;W.ev.push({k:'pit',j:B.vz,x:B.x,y:0,z:B.z});}}
    W.t+=h;}
  W.step=dt=>{W.acc+=dt;let k=0;while(W.acc>=H&&k<40){sub(H);W.acc-=H;k++;}if(k===40)W.acc=0;};
  W.wakeAll=()=>{for(const p of W.pins)if(!p.out)wake(p);};
  W.quiet=()=>W.pins.every(p=>p.out||p.held||p.sleep);
  return W;}

// ---------- bilden ----------
const LIGHT=`
uniform vec3 uCam;uniform vec4 uLp[8];uniform vec4 uLc[8];uniform vec4 uDark;uniform float uPre;uniform float uAmb;
float darkS(vec3 P,vec3 L){if(uDark.w<=0.)return 1.;vec3 a=L-P;float t=clamp(dot(uDark.xyz-P,a)/max(dot(a,a),.01),0.,1.);vec3 v=P+a*t-uDark.xyz;v.y*=.45;return smoothstep(.45,1.25,length(v)/uDark.w);}
float darkI(vec3 P){if(uDark.w<=0.)return 1.;vec3 v=P-uDark.xyz;v.y*=.45;return smoothstep(.5,1.4,length(v)/uDark.w);}
float ggx(vec3 N,vec3 V,vec3 L,float r){vec3 H=normalize(V+L);float a=r*r,a2=a*a;float nh=max(dot(N,H),0.),nl=max(dot(N,L),0.),nv=max(dot(N,V),.05);float d=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*d*d);float k=(r+1.)*(r+1.)*.125;
  float F=.04+.96*pow(1.-max(dot(H,V),0.),5.);return D*F*.25*(nl/(nl*(1.-k)+k))/(nv*(1.-k)+k);}
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 alb,float rough,float spec){vec3 col=alb*uAmb*vec3(.6,.75,1.);float di=darkI(P);
  for(int i=0;i<8;i++){float w=uLp[i].w;if(w<=0.)continue;vec3 v=uLp[i].xyz-P;float dd=dot(v,v),d=sqrt(dd);vec3 l=v/d;float R=uLc[i].w;vec3 E=uLc[i].rgb*w/(dd+.25)*(1.-smoothstep(R*.55,R,d))*di*darkS(P,uLp[i].xyz);
    col+=alb*E*max(dot(N,l),0.)+E*min(ggx(N,V,l,rough),30.)*spec;}return col;}
`;
const SC_VS=`#version 300 es
in vec3 aP;in vec3 aN;in vec3 aT;in vec2 aUV;uniform mat4 uVP;uniform mat4 uM;out vec3 vP;out vec3 vN;out vec3 vT;out vec2 vUV;out vec3 vL;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vT=mat3(uM)*aT;vUV=aUV;vL=aP;gl_Position=uVP*w;}`;
const SC_FS=`#version 300 es
precision highp float;in vec3 vP;in vec3 vN;in vec3 vT;in vec2 vUV;in vec3 vL;out vec4 o;uniform sampler2D uA;uniform sampler2D uNm;uniform sampler2D uNz;uniform vec4 uMat;uniform vec3 uTint;uniform int uKind;uniform float uClip;uniform float uFrost;
`+LIGHT+`
void main(){if(uClip>0.&&vP.y<0.)discard;vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 N0=normalize(vN);if(dot(N0,V)<0.)N0=-N0;
  if(uKind==3){o=vec4(pow(texture(uA,vUV).rgb,vec3(2.2))*uTint*uMat.z*uPre,1.);return;}
  vec3 alb;vec3 N=N0;float rough;float spec=uMat.y;
  if(uKind==1){float h=vUV.y*.381;float n=texture(uNz,vUV*vec2(2.,1.3)).r;alb=vec3(.86,.85,.8)*(.9+.14*n);float st=step(.258,h)*step(h,.2705)+step(.2815,h)*step(h,.294);alb=mix(alb,vec3(.62,.03,.03),st);
    alb*=.72+.28*smoothstep(0.,.05,h);rough=.24+.12*n;spec=1.;}
  else if(uKind==2){vec3 n=normalize(vL);float f=texture(uNz,n.xy*.55+n.z*.31).r+texture(uNz,n.yz*1.2+.37).g*.55+texture(uNz,n.zx*2.6).b*.2;alb=mix(uTint,uTint*.3+vec3(.004,.005,.008),smoothstep(.8,1.15,f));alb=mix(alb,uTint*1.5+.03,smoothstep(.62,.5,f)*.35);
    float hole=max(max(dot(n,normalize(vec3(.16,.95,.26))),dot(n,normalize(vec3(-.16,.95,.26)))),dot(n,normalize(vec3(0.,.86,-.5))));alb*=1.-smoothstep(.9925,.995,hole);rough=.1;spec=1.;
    float fr=uFrost*(.5+.5*smoothstep(.3,.7,texture(uNz,n.xz*1.7+n.y).g));alb=mix(alb,vec3(.6,.68,.78),fr);rough=mix(rough,.6,fr);rough=mix(rough,.5,smoothstep(.9925,.995,hole));}
  else{vec4 nm=texture(uNm,vUV);alb=pow(texture(uA,vUV).rgb,vec3(2.2))*uTint;vec3 T=normalize(vT-N0*dot(vT,N0)),B=cross(N0,T);vec2 t2=(nm.xy*2.-1.)*uMat.x;N=normalize(T*t2.x+B*t2.y+N0);rough=clamp(nm.b+uMat.w,.07,1.);}
  vec3 col=lit(vP,N,V,alb,rough,spec)+alb*uMat.z;o=vec4(col*uPre,1.);}`;
// banan: lackat trä. Det som står på den speglas i den, skarpast där oljan ligger.
const LA_FS=`#version 300 es
precision highp float;in vec3 vP;in vec3 vN;in vec3 vT;in vec2 vUV;in vec3 vL;out vec4 o;uniform sampler2D uA;uniform sampler2D uMk;uniform sampler2D uNz;uniform sampler2D uRf;uniform vec2 uRes;uniform vec4 uPb[14];uniform vec4 uPh[14];uniform int uPn;uniform vec4 uAim;uniform float uHead;uniform float uOil;uniform float uRk;
`+LIGHT+`
void main(){vec3 V=uCam-vP;float dist=length(V);V/=dist;vec2 q=vP.xz;
  vec3 alb=pow(texture(uA,vec2(q.x/1.0541+.5,q.y*.25)).rgb,vec3(2.2));float n1=texture(uNz,q*vec2(3.,.21)).r,n2=texture(uNz,q*vec2(11.,.9)).g;alb*=.82+.36*n1;
  if(abs(q.x)<.527&&q.y>-5.&&q.y<6.){vec4 mk=texture(uMk,vec2(q.x/1.0541+.5,(q.y+5.)/11.));alb=mix(alb,mk.rgb,mk.a);}
  alb=mix(alb,vec3(.012),smoothstep(.012,.006,abs(q.y)));
  vec3 N=normalize(vec3((n2-.5)*.012,1.,(n1-.5)*.006));float oil=q.y<0.?.5:mix(1.,.62,smoothstep(11.6,13.8,q.y))*uOil;float rough=mix(.3,.13,oil);
  // skuggor: käglorna och klotet skymmer lampan över käglorna, och allt som står på banan mörknar golvet intill sig
  float sh=1.,ao=1.;vec3 Lp=uLp[0].xyz;vec3 a=Lp-vP;float la=length(a);a/=la;
  for(int i=0;i<14;i++){if(i>=uPn)break;vec4 b=uPb[i],h=uPh[i];vec3 pc=b.xyz-vP;if(dot(pc,pc)>4.)continue;float t=dot(pc,a);if(t>0.&&t<la)sh*=1.-.9*smoothstep(b.w*1.45,b.w*.45,length(pc-a*t));
    pc=h.xyz-vP;t=dot(pc,a);if(t>0.&&t<la)sh*=1.-.9*smoothstep(h.w*1.6,h.w*.4,length(pc-a*t));
    vec3 d=b.xyz-vP;float fl=b.w*1.25;ao*=1.-.62*exp(-dot(d.xz,d.xz)/(fl*fl*.55))*smoothstep(b.w*4.2,b.w*1.6,d.y);}
  vec3 alb2=alb*ao;vec3 col=vec3(0.);float di=darkI(vP);col+=alb2*uAmb*vec3(.6,.75,1.);
  for(int i=0;i<8;i++){float w=uLp[i].w;if(w<=0.)continue;vec3 v=uLp[i].xyz-vP;float dd=dot(v,v),d=sqrt(dd);vec3 l=v/d;float R=uLc[i].w;vec3 E=uLc[i].rgb*w/(dd+.25)*(1.-smoothstep(R*.55,R,d))*di*darkS(vP,uLp[i].xyz)*(i==0?sh:1.);
    col+=alb2*E*max(dot(N,l),0.)+E*min(ggx(N,V,l,i==0?rough:.34),5.)*.6*oil;}
  float line=smoothstep(.014,.002,abs((q.x-uAim.x)-uAim.y*q.y))*uAim.z*smoothstep(uAim.w,uAim.w*.25,q.y)*step(.02,q.y);col+=vec3(.5,.62,.75)*line*.05;
  float F=.045+.955*pow(1.-max(dot(N,V),0.),5.);vec2 uv=gl_FragCoord.xy/uRes+N.xz*vec2(.1,.04);float k=.0016+.006*(1.-oil);
  vec3 rf=texture(uRf,uv).rgb*.3+(texture(uRf,uv+vec2(0.,k)).rgb+texture(uRf,uv-vec2(0.,k)).rgb)*.2+(texture(uRf,uv+vec2(k*.5,k*2.2)).rgb+texture(uRf,uv-vec2(k*.5,k*2.2)).rgb)*.15;
  o=vec4(col*(1.-F*.85)*uPre+rf*F*(.45+.55*oil)*ao*uRk,1.);}`;
// mörkret: ingen form, ingen kant. Bara ett ställe där det inte finns någon bild.
const DK_VS=`#version 300 es
in vec2 aP;uniform mat4 uVP;uniform vec4 uDark;uniform vec3 uR;out vec2 vO;void main(){vO=aP;vec3 p=uDark.xyz+uR*aP.x*uDark.w*2.4+vec3(0.,aP.y*uDark.w*3.,0.);gl_Position=uVP*vec4(p,1.);}`;
const DK_FS=`#version 300 es
precision highp float;in vec2 vO;out vec4 o;uniform sampler2D uNz;uniform float uT;uniform float uK;
void main(){float n=texture(uNz,vO*.21+vec2(uT*.013,-uT*.021)).r+texture(uNz,vO*.5-vec2(uT*.02,uT*.008)).g*.5;float r=length(vO*vec2(1.,.82))+(n-.75)*.5;float a=smoothstep(1.,.3,r)*uK;o=vec4(0.,0.,0.,a);}`;
const FS_VS=`#version 300 es
in vec2 aP;out vec2 uv;void main(){uv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const DOWN_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;uniform float uThr;
void main(){vec3 c=(texture(uS,uv+uPx*vec2(-1.,-1.)).rgb+texture(uS,uv+uPx*vec2(1.,-1.)).rgb+texture(uS,uv+uPx*vec2(-1.,1.)).rgb+texture(uS,uv+uPx*vec2(1.,1.)).rgb)*.25;
  if(uThr>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-uThr,0.)/max(l,1e-4);}o=vec4(c,1.);}`;
const BLUR_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;
void main(){vec3 c=texture(uS,uv).rgb*.227;c+=(texture(uS,uv+uPx*1.385).rgb+texture(uS,uv-uPx*1.385).rgb)*.316;c+=(texture(uS,uv+uPx*3.231).rgb+texture(uS,uv-uPx*3.231).rgb)*.0703;o=vec4(c,1.);}`;
const COMP_FS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uS;uniform sampler2D uB1;uniform sampler2D uB2;uniform sampler2D uB3;uniform sampler2D uB4;
uniform float uExp;uniform float uT;uniform float uFade;uniform float uVig;uniform float uPre;uniform float uCold;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=uv-.5;float r2=dot(d,d);vec3 c=vec3(texture(uS,uv+d*r2*.01).r,texture(uS,uv).g,texture(uS,uv-d*r2*.01).b);
  c+=texture(uB1,uv).rgb*.1+texture(uB2,uv).rgb*.16+texture(uB3,uv).rgb*.2+texture(uB4,uv).rgb*.24;
  c=c/uPre*uExp;c=aces(c);c=pow(c,vec3(.4545));
  {float l=dot(c,vec3(.3,.59,.11));c=mix(c*vec3(.9,.98,1.1)+vec3(0.,.002,.006),c*vec3(1.05,1.,.92),smoothstep(.03,.7,l));c=mix(vec3(l),c,.9-.12*uCold);}
  c*=1.-uVig*smoothstep(.25,1.05,length(d*vec2(1.25,1.55)));
  float gr=fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453);c+=(gr-.5)*.035*(1.-.5*max(c.r,c.g));
  c*=1.-clamp(uFade,0.,1.);o=vec4(c,1.);}`;

const PITCH=LW+2*GUT+.28,LANES=[-3,-2,-1,0,1,2,3],CEIL=3.3,WX=3.5*PITCH+.3,Z0=-7,RETX=PITCH/2;
const PROF=[[0,.0258],[.006,.029],[.019,.0359],[.057,.0496],[.086,.0573],[.114,.0605],[.149,.058],[.184,.047],[.219,.0314],[.238,.025],[.254,.0228],[.276,.0237],[.298,.0266],[.321,.0306],[.343,.0323],[.358,.03],[.37,.023],[.378,.012],[.381,.0005]];

export async function startBowl(o={}){const NATT=(o.mode||'natt')==='natt',NP=NATT?13:10;
  const cv=document.createElement('canvas');const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.debug});
  if(!gl)return {result:'ingen3d'};
  const [iMatta,iTak,iTegel,iTyg,iMask]=await Promise.all(['bowl/matta','bowl/tak','verk3d/vagg','bowl/tyg','bowl/mask'].map(f=>load('img/'+f+'.jpg')));
  if(!iMatta||!iTak||!iTegel||!iTyg||!iMask)return {result:'ingen3d'};
  return new Promise(done=>{
  if(!document.getElementById('bowlCss')){const s=document.createElement('style');s.id='bowlCss';s.textContent='#bowl{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}#bowl canvas{position:absolute;inset:0;display:block}'
    +'#bowlSub{position:absolute;left:50%;bottom:20vh;transform:translateX(-50%);width:min(860px,86vw);margin:0;text-align:center;font:italic 400 clamp(16px,2.2vw,26px)/1.35 Georgia,serif;color:rgba(240,234,222,.94);text-shadow:0 2px 14px #000,0 0 3px #000;opacity:0;transition:opacity .6s;pointer-events:none}#bowlSub.in{opacity:1}'
    +'#bowlInfo{position:absolute;left:max(18px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));margin:0;font:600 clamp(12px,1.3vw,17px)/1 ui-monospace,Consolas,monospace;letter-spacing:.1em;color:rgba(120,220,235,.85);text-shadow:0 0 9px rgba(60,190,220,.5);pointer-events:none}#bowl.natt #bowlInfo{color:rgba(255,80,60,.85);text-shadow:0 0 10px rgba(255,50,30,.6)}'
    +'#bowlPow{position:absolute;left:50%;bottom:13vh;transform:translateX(-50%);width:min(280px,40vw);height:5px;border-radius:3px;background:rgba(233,228,216,.14);overflow:hidden;opacity:0;transition:opacity .2s;pointer-events:none}#bowlPow.in{opacity:1}#bowlPow i{display:block;height:100%;width:0;background:rgba(240,234,222,.9)}'
    +'#bowlKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.42);white-space:nowrap;pointer-events:none;animation:bowlKeys 26s forwards}@keyframes bowlKeys{0%,88%{opacity:1}100%{opacity:0}}'
    +'#bowlOff{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));font:600 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(233,228,216,.75);background:rgba(10,12,14,.6);border:1px solid rgba(233,228,216,.25);border-radius:999px;padding:9px 14px;cursor:pointer}';document.head.append(s);}
  const box=document.createElement('div');box.id='bowl';if(NATT)box.className='natt';box.innerHTML='<p id="bowlInfo"></p><p id="bowlSub"></p><div id="bowlPow"><i></i></div><p id="bowlKeys"></p><button id="bowlOff" type="button">Gå ut</button>';box.prepend(cv);document.body.append(box);
  const Q=s=>box.querySelector(s),sub=Q('#bowlSub'),keys=Q('#bowlKeys'),info=Q('#bowlInfo'),powEl=Q('#bowlPow'),powI=powEl.firstChild;
  const pads=()=>[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected);
  const hint=()=>{keys.textContent=pads().length?'Vänster spak flyttar · LB RB siktar · höger spak: dra bakåt, för framåt · B går ut':o.touch?'Rör där du vill stå · dra nedåt och svep uppåt':'A D flyttar · Q E siktar · håll mellanslag och släpp · pilarna ger skruv · Esc går ut';};hint();addEventListener('gamepadconnected',hint);

  // ---------- grafikens grund ----------
  const HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');const ANISO=gl.getExtension('EXT_texture_filter_anisotropic'),PRE=HDR?1:.12;
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('bowl: '+gl.getShaderInfoLog(s));return s;};
  const prog=(vs,fs,attrs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('bowl: '+gl.getProgramInfoLog(p));const u={};return {p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))};};
  const texP=(rep,mip=1)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep);if(mip)gl.generateMipmap(gl.TEXTURE_2D);if(ANISO)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,16);};
  const surf=(img,rep,str,rough)=>{const w=img.width,h=img.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,w,h).data,L=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;const out=new Uint8Array(w*h*4);
    for(let y=0;y<h;y++){const y0=(y+h-1)%h,y1=(y+1)%h;for(let x=0;x<w;x++){const x0=(x+w-1)%w,x1=(x+1)%w,i=y*w+x;out[i*4]=clamp(.5+(L[y*w+x0]-L[y*w+x1])*str,0,1)*255;out[i*4+1]=clamp(.5+(L[y0*w+x]-L[y1*w+x])*str,0,1)*255;out[i*4+2]=clamp(rough(L[i]),0,1)*255;out[i*4+3]=255;}}
    const a=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,a);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);texP(rep);
    const n=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,n);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,out);texP(rep);return {a,n};};
  const flat=(r,g,b,rough)=>{const mk=px=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(px));texP(gl.REPEAT);return t;};return {a:mk([r,g,b,255]),n:mk([128,128,rough*255,255])};};
  const ctex=(c,rep=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture();const up=()=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);texP(rep);};up();return {t,up};};
  const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
  const tNz=(()=>{const N=256,d=new Uint8Array(N*N*4);const fb=sd=>{const a=new Float32Array(N*N);let amp=1,tot=0;for(let oc=0,P=4;oc<5;oc++,P*=2,amp*=.55){tot+=amp;const c=N/P,h=(x,y)=>rnd(((x%P)+P)%P+(((y%P)+P)%P)*131.7,sd+oc*7);
      for(let y=0;y<N;y++){const fy=y/c,iy=Math.floor(fy),ty=fy-iy,sy=ty*ty*(3-2*ty);for(let x=0;x<N;x++){const fx=x/c,ix=Math.floor(fx),tx=fx-ix,sx=tx*tx*(3-2*tx);a[y*N+x]+=amp*lerp(lerp(h(ix,iy),h(ix+1,iy),sx),lerp(h(ix,iy+1),h(ix+1,iy+1),sx),sy);}}}for(let i=0;i<a.length;i++)a[i]/=tot;return a;};
    const r=fb(1),g=fb(2),b=fb(3);for(let i=0;i<N*N;i++){d[i*4]=clamp((r[i]-.5)*2+.5,0,1)*255;d[i*4+1]=clamp((g[i]-.5)*2+.5,0,1)*255;d[i*4+2]=clamp((b[i]-.5)*2+.5,0,1)*255;d[i*4+3]=255;}
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);texP(gl.REPEAT);return t;})();
  // banans trä: 39 smala bräder med var sin ton och ådring. Märkena (pilar, prickar) ligger infällda i träet.
  const tBoards=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d'),bw=1024/39;
    for(let b=0;b<39;b++){const k=rnd(b,3),k2=rnd(b,5);g.fillStyle=`rgb(${196+k*26|0},${150+k*22+k2*6|0},${98+k*18|0})`;g.fillRect(b*bw,0,bw+1,1024);
      for(let i=0;i<70;i++){const x=b*bw+rnd(b*97+i,7)*bw,a=.03+rnd(b*31+i,9)*.1;g.strokeStyle=rnd(i+b,11)<.6?`rgba(96,58,24,${a})`:`rgba(255,236,196,${a*.8})`;g.lineWidth=.6+rnd(i,13)*1.4;g.beginPath();let y=0;g.moveTo(x,0);while(y<1024){y+=60+rnd(i*7+y,15)*120;g.lineTo(x+(rnd(i*3+y,17)-.5)*2.2,y);}g.stroke();}
      g.fillStyle='rgba(40,22,8,.35)';g.fillRect(b*bw-.5,0,1,1024);}return ctex(c,gl.REPEAT).t;})();
  const tMarks=(()=>{const c=document.createElement('canvas');c.width=512;c.height=4096;const g=c.getContext('2d'),X=x=>(x/LW+.5)*512,Z=z=>(z+5)/11*4096,sx=512/LW,sz=4096/11;g.fillStyle='rgba(38,20,8,.9)';
    const dot=(x,z,r)=>{g.beginPath();g.ellipse(X(x),Z(z),r*sx,r*sz,0,0,7);g.fill();};const bx=b=>(b-.5)/39*LW-HW;
    for(const b of [5,10,15,20,25,30,35]){dot(bx(b),-3.66,.011);dot(bx(b),-4.57,.011);dot(bx(b),-.06,.009);}
    for(const b of [3,5,8,11,14,26,29,32,35,37])dot(bx(b),1.83,.008);
    [5,10,15,20,25,30,35].forEach((b,i)=>{const z=3.66+(3-Math.abs(i-3))*.41,x=bx(b);g.beginPath();g.moveTo(X(x),Z(z+.16));g.lineTo(X(x-.017),Z(z));g.lineTo(X(x+.017),Z(z));g.fill();});return ctex(c).t;})();
  const M_TAK=surf(iTak,gl.MIRRORED_REPEAT,2.2,l=>.35+l*.5),M_MATTA=surf(iMatta,gl.MIRRORED_REPEAT,1.6,l=>.85),M_TEGEL=surf(iTegel,gl.MIRRORED_REPEAT,2.6,l=>.7+l*.3),M_TYG=surf(iTyg,gl.MIRRORED_REPEAT,1.2,l=>.9),M_MASK=surf(iMask,gl.CLAMP_TO_EDGE,.6,l=>.6),
    M_GRA=flat(255,255,255,.42),M_SVART=flat(255,255,255,.9);

  // ---------- byggstenar ----------
  const vtx=(M,p,n,t,u,v)=>M.push(p[0],p[1],p[2],n[0],n[1],n[2],t[0],t[1],t[2],u,v);
  const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  // en rektangel: hörn o, kanter e1 och e2. su, sv = hur många meter en bild täcker (0 = hela bilden en gång)
  const rect=(M,o2,e1,e2,su=0,sv=su)=>{const n=nrm(crs(e1,e2)),t=nrm(e1),l1=Math.hypot(...e1),l2=Math.hypot(...e2),U=su?l1/su:1,V=sv?l2/sv:1,a=o2,b=[o2[0]+e1[0],o2[1]+e1[1],o2[2]+e1[2]],c=[b[0]+e2[0],b[1]+e2[1],b[2]+e2[2]],d=[o2[0]+e2[0],o2[1]+e2[1],o2[2]+e2[2]];
    vtx(M,a,n,t,0,V);vtx(M,b,n,t,U,V);vtx(M,c,n,t,U,0);vtx(M,a,n,t,0,V);vtx(M,c,n,t,U,0);vtx(M,d,n,t,0,0);};
  const boxM=(M,x0,y0,z0,x1,y1,z1,s=1)=>{const dx=x1-x0,dy=y1-y0,dz=z1-z0;rect(M,[x0,y0,z0],[dx,0,0],[0,dy,0],s);rect(M,[x1,y0,z1],[-dx,0,0],[0,dy,0],s);rect(M,[x0,y0,z1],[0,0,-dz],[0,dy,0],s);rect(M,[x1,y0,z0],[0,0,dz],[0,dy,0],s);rect(M,[x0,y1,z0],[dx,0,0],[0,0,dz],s);rect(M,[x0,y0,z1],[dx,0,0],[0,0,-dz],s);};
  // rännan: en halv rörkanal längs banan
  const pipeM=(M,cx,z0,z1,r)=>{const S=8;for(let i=0;i<S;i++){const a0=Math.PI+i/S*Math.PI,a1=Math.PI+(i+1)/S*Math.PI,p=(a,z)=>[cx+Math.cos(a)*r,Math.sin(a)*r*.42,z],n=a=>[-Math.cos(a),-Math.sin(a),0];
      const A=p(a0,z0),B=p(a1,z0),C2=p(a1,z1),D=p(a0,z1),t=[0,0,1];vtx(M,A,n(a0),t,0,0);vtx(M,B,n(a1),t,1,0);vtx(M,C2,n(a1),t,1,1);vtx(M,A,n(a0),t,0,0);vtx(M,C2,n(a1),t,1,1);vtx(M,D,n(a0),t,0,1);}};
  const cylZ=(M,cx,cy,z0,z1,r,S=14)=>{for(let i=0;i<S;i++){const a0=i/S*6.2832,a1=(i+1)/S*6.2832,p=(a,z)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r,z],n=a=>[Math.cos(a),Math.sin(a),0],t=[0,0,1];
      const A=p(a0,z0),B=p(a1,z0),C2=p(a1,z1),D=p(a0,z1);vtx(M,A,n(a0),t,0,0);vtx(M,B,n(a1),t,1,0);vtx(M,C2,n(a1),t,1,1);vtx(M,A,n(a0),t,0,0);vtx(M,C2,n(a1),t,1,1);vtx(M,D,n(a0),t,0,1);}};
  const vao=M=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(M),gl.STATIC_DRAW);let off=0;[3,3,3,2].forEach((k,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,44,off*4);off+=k;});gl.bindVertexArray(null);return {v,n:M.length/11};};
  // käglan: svarvad efter den riktiga profilen
  const vPin=(()=>{const M=[],S=22;for(let j=0;j<PROF.length-1;j++){const [y0,r0]=PROF[j],[y1,r1]=PROF[j+1];const nn=(k)=>{const a=PROF[Math.max(0,k-1)],b=PROF[Math.min(PROF.length-1,k+1)];const dy=b[0]-a[0],dr=b[1]-a[1],l=Math.hypot(dy,dr)||1;return [dy/l,-dr/l];};const n0=nn(j),n1=nn(j+1);
      for(let i=0;i<S;i++){const a0=i/S*6.2832,a1=(i+1)/S*6.2832,P=(a,y,r)=>[Math.cos(a)*r,y,Math.sin(a)*r],N=(a,n)=>[Math.cos(a)*n[0],n[1],Math.sin(a)*n[0]],T=a=>[-Math.sin(a),0,Math.cos(a)];
        const A=P(a0,y0,r0),B=P(a1,y0,r0),C2=P(a1,y1,r1),D=P(a0,y1,r1);vtx(M,A,N(a0,n0),T(a0),i/S,y0/PIN_H);vtx(M,B,N(a1,n0),T(a1),(i+1)/S,y0/PIN_H);vtx(M,C2,N(a1,n1),T(a1),(i+1)/S,y1/PIN_H);vtx(M,A,N(a0,n0),T(a0),i/S,y0/PIN_H);vtx(M,C2,N(a1,n1),T(a1),(i+1)/S,y1/PIN_H);vtx(M,D,N(a0,n1),T(a0),i/S,y1/PIN_H);}}
    for(let i=0;i<S;i++){const a0=i/S*6.2832,a1=(i+1)/S*6.2832;vtx(M,[0,0,0],[0,-1,0],[1,0,0],0,0);vtx(M,[Math.cos(a0)*RIM,0,Math.sin(a0)*RIM],[0,-1,0],[1,0,0],0,0);vtx(M,[Math.cos(a1)*RIM,0,Math.sin(a1)*RIM],[0,-1,0],[1,0,0],0,0);}return vao(M);})();
  const vBall=(()=>{const M=[],S1=40,S2=24,P=(i,j)=>{const u=i/S1*6.2832,v=j/S2*Math.PI;return [Math.sin(v)*Math.cos(u),Math.cos(v),Math.sin(v)*Math.sin(u)];};
    for(let i=0;i<S1;i++)for(let j=0;j<S2;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1),t=p=>nrm([-p[2],0,p[0]+1e-6]);for(const p of [a,b,c,a,c,d])vtx(M,p,p,t(p),0,0);}return vao(M);})();

  // ---------- hallen ----------
  const W=makeWorld(NP),DE=W.deckEnd,BK=W.BACK,MZ=HEAD-1,WALL=W.WALL;
  const GR=[],grp=(M,mat,nk,spec,em,rb,tint)=>GR.push({...vao(M),mat,nk,spec,em,rb,tint});
  {const M=[];rect(M,[-WX,CEIL,Z0],[2*WX,0,0],[0,0,MZ-Z0],3,2);for(const z of [-4,-1,2,5,8,11,14])boxM(M,-WX,CEIL-.24,z-.15,WX,CEIL,z+.15,2);for(let k=-3;k<3;k++){const x=(k+.5)*PITCH;boxM(M,x-.1,CEIL-.17,Z0,x+.1,CEIL,MZ,2);}grp(M,M_TAK,1,.3,0,0,[.55,.46,.4]);}
  {const M=[];rect(M,[-WX,1.05,MZ],[0,0,Z0-MZ],[0,CEIL-1.05,0],3.4,3.4);grp(M,M_TEGEL,1,.1,0,0,[.3,.25,.22]);}
  {const M=[];rect(M,[-WX,0,MZ],[0,0,Z0-MZ],[0,1.05,0],2.4,1.6);rect(M,[WX,0,Z0],[0,0,MZ-Z0],[0,CEIL,0],2.4,1.6);rect(M,[-WX,0,Z0],[2*WX,0,0],[0,CEIL,0],2.4,1.6);rect(M,[-WX,1.5,MZ],[2*WX,0,0],[0,CEIL-1.5,0],2.4,1.6);
    for(let k=-4;k<=3;k++){const x0=k===-4?-WX:k*PITCH+HW+GUT,x1=k===3?WX:(k+1)*PITCH-HW-GUT;boxM(M,x0,-.14,MZ,x1,.62,BK,2);}grp(M,M_TAK,1,.25,0,0,[.22,.19,.17]);}
  {const M=[];rect(M,[-WX,.62,MZ],[2*WX,0,0],[0,.88,0],1.5,1.5);grp(M,M_TYG,.6,.05,0,0,[.5,.62,.55]);}
  {const M=[];rect(M,[-2.75,.68,MZ-.012],[5.5,0,0],[0,.8,0]);grp(M,M_MASK,.4,.1,NATT?.012:.05,0,[1.25,1.25,1.25]);}
  {const M=[];rect(M,[-WX,-.002,Z0],[2*WX,0,0],[0,0,-5-Z0],2.2,2.2);grp(M,M_MATTA,1,.08,0,0,[.9,.9,.9]);}
  {const M=[];for(let k=-4;k<=3;k++){const x0=k===-4?-WX:k*PITCH+HW+GUT,x1=k===3?WX:(k+1)*PITCH-HW-GUT;boxM(M,x0,-.06,0,x1,.032,MZ,1);}for(const k of LANES){pipeM(M,k*PITCH-HW-GUT/2,0,DE,GUT/2);pipeM(M,k*PITCH+HW+GUT/2,0,DE,GUT/2);}
    for(const k of [0,-2]){const x=k*PITCH+RETX;boxM(M,x-.13,0,-3.25,x+.13,.4,-1.3,1);cylZ(M,x,.4,-3.25,-2.3,.13);boxM(M,x-.1,0,-4.35,x-.07,.47,-4.3,1);boxM(M,x+.07,0,-4.35,x+.1,.47,-4.3,1);}
    for(const k of LANES){boxM(M,k*PITCH-.03,2.86,4.5,k*PITCH+.03,CEIL,4.56,1);boxM(M,k*PITCH-.7,2.4,4.515,k*PITCH+.7,2.84,4.56,1);}grp(M,M_GRA,0,.5,0,0,[.022,.023,.026]);}
  {const M=[];for(const k of [0,-2]){const x=k*PITCH+RETX;cylZ(M,x-.075,.47,-4.35,-3.2,.012,8);cylZ(M,x+.075,.47,-4.35,-3.2,.012,8);}grp(M,M_GRA,0,1,0,-.2,[.5,.5,.52]);}
  {const M=[];rect(M,[-WX,.62,MZ],[2*WX,0,0],[0,0,BK-MZ]);rect(M,[-WX,-.14,DE],[2*WX,0,0],[0,0,BK-DE]);rect(M,[-WX,-.14,BK],[2*WX,0,0],[0,.76,0]);for(const k of LANES)rect(M,[k*PITCH-HW-GUT,-.14,DE],[LW+2*GUT,0,0],[0,.14,0]);grp(M,M_SVART,0,.02,0,0,[.008,.008,.009]);}
  const vFloor=(()=>{const M=[];rect(M,[-WX,0,-5],[2*WX,0,0],[0,0,5]);for(const k of LANES)rect(M,[k*PITCH-HW,0,0],[LW,0,0],[0,0,DE]);return vao(M);})();
  const vRake=(()=>{const M=[];boxM(M,-WALL,0,-.02,WALL,.15,.02,1);return vao(M);})();
  const LAMPS=LANES.map(k=>{const M=[];rect(M,[k*PITCH-.44,.612,MZ+.04],[.88,0,0],[0,0,.16]);return {...vao(M),k};});
  const vSpots=(()=>{const M=[];for(const [x,z] of [[.3,-2.2],[-3.3,-2.2],[3.9,-2.2],[0,9]])rect(M,[x-.08,CEIL-.012,z-.08],[.16,0,0],[0,0,.16]);return vao(M);})();
  // skärmarna över banorna: ställningen till vänster, banans nummer till höger
  const cScore=document.createElement('canvas');cScore.width=1024;cScore.height=640;const tScore=ctex(cScore);
  const cIdle=document.createElement('canvas');cIdle.width=512;cIdle.height=320;
  const numTex=LANES.map(k=>{const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle=NATT?'#3a0605':'#0c2a4a';g.fillRect(0,0,256,160);g.fillStyle=NATT?'#ff4a3a':'#e6f6ff';g.font='700 112px system-ui,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(NATT?13:13+k),128,86);return ctex(c).t;});
  {const g=cIdle.getContext('2d');g.fillStyle=NATT?'#3a0605':'#082230';g.fillRect(0,0,512,320);g.strokeStyle=NATT?'rgba(255,74,58,.5)':'rgba(70,200,225,.5)';g.lineWidth=2;for(let r=0;r<4;r++)for(let i=0;i<10;i++)g.strokeRect(16+i*48,40+r*64,48,52);}
  const tIdle=ctex(cIdle).t;
  const SCR=[];for(const k of LANES){const a=[],b=[];rect(a,[k*PITCH-.67,2.43,4.51],[.62,0,0],[0,.38,0]);rect(b,[k*PITCH+.05,2.43,4.51],[.62,0,0],[0,.38,0]);SCR.push({...vao(a),t:k===0?tScore.t:tIdle},{...vao(b),t:numTex[k+3]});}
  const NEIGH=NATT?[]:[-2,-1,1,2].flatMap(k=>pinSpots(10).map(([x,z])=>[x+k*PITCH,z]));

  // ritytor
  const fVao=gl.createVertexArray();gl.bindVertexArray(fVao);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);}gl.bindVertexArray(null);
  let Wd=0,Hd=0,RW=0,RH=0,scale=1,T_S=null,T_R=null,T_B=[];
  const target=(w,h,depth)=>{const t={w,h,fb:gl.createFramebuffer(),tx:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,t.tx);if(HDR)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tx,0);
    if(depth){t.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,t.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,t.rb);}return t;};
  const kill=t=>{if(!t)return;gl.deleteFramebuffer(t.fb);gl.deleteTexture(t.tx);if(t.rb)gl.deleteRenderbuffer(t.rb);};
  const fit=()=>{Wd=innerWidth;Hd=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.5);let w=Math.round(Wd*dpr*scale),h=Math.round(Hd*dpr*scale);if(w>2560){h=Math.round(h*2560/w);w=2560;}w=Math.max(320,w&~1);h=Math.max(180,h&~1);if(w===RW&&h===RH)return;RW=w;RH=h;cv.width=w;cv.height=h;cv.style.width=Wd+'px';cv.style.height=Hd+'px';
    kill(T_S);kill(T_R);T_B.forEach(kill);T_S=target(w,h,true);T_R=target(Math.max(160,(w*.75)&~1),Math.max(90,(h*.75)&~1),true);T_B=[];for(let i=1;i<=4;i++)T_B.push(target(Math.max(8,w>>i),Math.max(8,h>>i)),target(Math.max(8,w>>i),Math.max(8,h>>i)));};
  fit();addEventListener('resize',fit);

  // ---------- läget ----------
  const K={};let raf=0,last=performance.now(),subT=0;
  const st={t:0,ph:'intro',pt:0,px:.14,ang:0,sw:0,app:0,back:false,fwT0:null,rxS:0,rxN:0,kHold:false,kT:0,ptr:null,fr:0,bl:0,FR:[],bi:0,down:0,over:null,endT:0,fade:1,hitT:null,doneT:null,relT:0,slow:0,standBefore:NP,mute:0,black:0,lampK:NATT?0:1,
    ret:1,rack:false,dk:{x:0,y:.5,z:DE+.35,r:NATT?.55:0,k:NATT?1:0,tx:0,ty:.5,tz:DE+.35,tr:.55},crash:false,rerack:false,gameEnd:false,cut:0,view:'aim',last:0,said:{},rolls:0,shake:0,fov:38,total:0,frost:NATT?1:0,idle:0,far:6};
  const say=(txt,sec=5)=>{sub.innerHTML=txt;sub.classList.add('in');subT=sec;};

  // ---------- ljudet ----------
  let ac=null,mast=null,rev=null,nbuf=null,rollG=null,rollF=null,rollP=null,rumG=null,dkG=null,machG=null,machP=null;
  const pan=(x,y,z)=>{const p=ac.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=2.2;p.rolloffFactor=1;p.maxDistance=60;if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=-z;}else p.setPosition(x,y,-z);p.connect(mast);p.connect(rev);return p;};
  const mvPan=(p,x,y,z)=>{const t=ac.currentTime;if(p.positionX){p.positionX.setTargetAtTime(x,t,.04);p.positionY.setTargetAtTime(y,t,.04);p.positionZ.setTargetAtTime(-z,t,.04);}else p.setPosition(x,y,-z);};
  try{ac=new (window.AudioContext||window.webkitAudioContext)();const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.2;lim.connect(ac.destination);
    mast=ac.createGain();mast.gain.value=o.muted?0:1;mast.connect(lim);
    {const cvn=ac.createConvolver(),n=Math.floor(ac.sampleRate*2.1),ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8)*(i<300?i/300:1);}cvn.buffer=ir;rev=ac.createGain();rev.gain.value=.32;rev.connect(cvn);const rg=ac.createGain();rg.gain.value=o.muted?0:.5;cvn.connect(rg);rg.connect(lim);}
    const len=ac.sampleRate*2;nbuf=ac.createBuffer(1,len,ac.sampleRate);{const a=nbuf.getChannelData(0);for(let i=0;i<len;i++)a[i]=Math.random()*2-1;}
    const noise=()=>{const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;n.start(0,Math.random());return n;};
    {const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=170;const g=ac.createGain();g.gain.value=NATT?.05:.09;noise().connect(f);f.connect(g);g.connect(mast);}
    {rollF=ac.createBiquadFilter();rollF.type='lowpass';rollF.frequency.value=400;rollG=ac.createGain();rollG.gain.value=0;rollP=pan(0,.1,0);rollP.refDistance=3.5;noise().connect(rollF);rollF.connect(rollG);rollG.connect(rollP);
      const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=74;bf.Q.value=1.2;rumG=ac.createGain();rumG.gain.value=0;noise().connect(bf);bf.connect(rumG);rumG.connect(rollP);}
    {machG=ac.createGain();machG.gain.value=0;machP=pan(0,.6,HEAD+.3);const os=ac.createOscillator();os.type='sawtooth';os.frequency.value=58;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;os.connect(f);f.connect(machG);const nf=ac.createBiquadFilter();nf.type='bandpass';nf.frequency.value=900;nf.Q.value=.8;const ng=ac.createGain();ng.gain.value=.35;noise().connect(nf);nf.connect(ng);ng.connect(machG);machG.connect(machP);os.start();}
    if(NATT){dkG=ac.createGain();dkG.gain.value=0;for(const q of [41,43.6]){const os=ac.createOscillator();os.frequency.value=q;const g=ac.createGain();g.gain.value=.5;os.connect(g);g.connect(dkG);os.start();}
      const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=560;f.Q.value=1.1;const eg=ac.createGain();eg.gain.value=.3;const lf=ac.createOscillator();lf.frequency.value=.31;const lg=ac.createGain();lg.gain.value=.3;lf.connect(lg);lg.connect(eg.gain);lf.start();noise().connect(f);f.connect(eg);eg.connect(dkG);dkG.connect(mast);}
  }catch{}
  const T=()=>ac.currentTime;
  const tone=(f,d,v=.2,type='sine',f2,dst)=>{if(!ac)return;const t=T(),os=ac.createOscillator(),q=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(dst||mast);if(!dst)q.connect(rev);os.start(t);os.stop(t+d+.05);};
  const hiss=(d,v=.2,f=1200,Qv=1,dst,ty='bandpass',at=.002)=>{if(!ac)return;const n=ac.createBufferSource();n.buffer=nbuf;n.loop=true;const fl=ac.createBiquadFilter();fl.type=ty;fl.frequency.value=f;fl.Q.value=Qv;const q=ac.createGain(),t=T();q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(v,t+at);q.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(fl);fl.connect(q);q.connect(dst||mast);if(!dst)q.connect(rev);n.start(t,Math.random());n.stop(t+d+.05);};
  const clack=(x,y,z,v,big)=>{if(!ac)return;const p=pan(x,y,z);hiss(.06+Math.random()*.07,v,1300+Math.random()*2300,3.2,p);tone(620+Math.random()*900,.06,v*.3,'triangle',0,p);if(big){tone(130,.16,v*.7,'sine',55,p);hiss(.2,v*.5,380,.8,p);}};
  const clunk=(z,v=.4)=>{if(!ac)return;const p=pan(0,.5,z);tone(96,.22,v,'triangle',60,p);hiss(.09,v*.5,700,1,p);};
  const rumble=(weak,strong,ms=90)=>{for(const gp of pads()){const va=gp.vibrationActuator;if(!va||!va.playEffect)continue;try{va.playEffect('dual-rumble',{duration:ms,weakMagnitude:clamp(weak,0,1),strongMagnitude:clamp(strong,0,1)});}catch{}}};

  // ---------- ställningen ----------
  const score=()=>{const r=[];st.FR.forEach(f=>r.push(...f));let i=0,tot=0;const cum=[];for(let f=0;f<10&&i<r.length;f++){if(f===9){const fr=st.FR[9]||[];tot+=fr.reduce((a,b)=>a+b,0);cum.push(fr.length===3||(fr.length===2&&fr[0]+fr[1]<10)?tot:null);break;}
      if(r[i]===10){if(i+2<r.length){tot+=10+r[i+1]+r[i+2];cum.push(tot);}else cum.push(null);i+=1;}else if(i+1<r.length){const s=r[i]+r[i+1];if(s===10){if(i+2<r.length){tot+=10+r[i+2];cum.push(tot);}else cum.push(null);}else{tot+=s;cum.push(tot);}i+=2;}else{cum.push(null);i+=1;}}return {cum,tot};};
  const marks=f=>{const a=st.FR[f]||[],m=[];if(f<9){if(a[0]===10)return ['','X'];if(a.length>0)m.push(a[0]||'–');if(a.length>1)m.push(a[0]+a[1]===10?'/':a[1]||'–');return m;}
    let fresh=true,prev=0;for(const v of a){if(fresh){if(v===10)m.push('X');else{m.push(v||'–');fresh=false;prev=v;}}else{m.push(prev+v===10?'/':v||'–');fresh=true;prev=0;}}return m;};
  function drawScore(){const g=cScore.getContext('2d'),A=NATT?'#ff4a3a':'#5fe0f0',B=NATT?'#3a0605':'#082230',Tx=NATT?'#ffb8ac':'#eafcff',F='ui-monospace,Consolas,monospace';g.globalAlpha=1;g.fillStyle=B;g.fillRect(0,0,1024,640);g.strokeStyle=A;g.fillStyle=Tx;g.lineWidth=3;g.textBaseline='middle';
    if(NATT){g.font='700 64px '+F;g.textAlign='left';g.fillText('R. E.',44,110);g.textAlign='center';for(let i=0;i<3;i++){g.strokeRect(330+i*150,54,150,112);if(st.FR[i]!=null)g.fillText(String(st.FR[i]),405+i*150,112);}
      g.font='700 120px '+F;g.fillText(String(NP-st.down),900,112);g.font='700 30px '+F;g.globalAlpha=.4;for(let r=0;r<4;r++)for(let i=0;i<10;i++){g.strokeRect(44+i*94,220+r*98,94,80);g.fillText('13',91+i*94,262+r*98);}g.globalAlpha=1;}
    else{const S=score();st.total=S.tot;g.font='700 40px '+F;g.textAlign='left';g.fillText('BANA 13',36,60);g.textAlign='right';g.fillText('DU',988,60);g.textAlign='center';
      for(let f=0;f<10;f++){const x=32+f*96,w=f===9?96:96;g.lineWidth=f===st.fr&&!st.gameEnd?6:3;g.strokeRect(x,120,w,190);g.lineWidth=3;g.font='700 26px '+F;g.globalAlpha=.6;g.fillText(String(f+1),x+48,100);g.globalAlpha=1;
        const m=marks(f),n=f===9?3:2,cw=w/n;g.font='700 44px '+F;for(let i=0;i<n;i++){if(i>0||f===9)g.strokeRect(x+i*cw,120,cw,64);if(m[i]!==undefined&&m[i]!=='')g.fillText(String(m[i]),x+i*cw+cw/2,154);}
        if(S.cum[f]!=null){g.font='700 50px '+F;g.fillText(String(S.cum[f]),x+48,250);}}
      g.font='700 150px '+F;g.fillText(String(S.tot),512,470);}
    tScore.up();}
  drawScore();

  // ---------- styrning ----------
  const dz=(v,d=.16)=>Math.abs(v)<d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);
  const kd=e=>{const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();finish('klev');return;}K[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();e.stopPropagation();};
  const ku=e=>{K[e.key.toLowerCase()]=false;e.stopPropagation();};addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  function flick(p,e){const now=performance.now();let i=p.S.length-1;while(i>0&&now-p.S[i][0]<90)i--;const a=p.S[i],dtm=Math.max(16,now-a[0]),vy=(a[2]-e.clientY)/dtm*1000/Hd;
    const dy=p.low-e.clientY,dx=e.clientX-p.lowX,t0=p.lowT||a[0],mid=p.S.find(s=>s[0]>=t0+(now-t0)*.5)||a,d1=(mid[1]-p.lowX)/Math.max(p.low-mid[2],8),d2=(e.clientX-mid[1])/Math.max(mid[2]-e.clientY,8);
    st.ptr=null;throwNow(clamp((vy-.5)/2.6,0,1),clamp((d2-d1)*2.2,-1,1),clamp(dx/Math.max(dy,1)*.12,-.06,.06));}
  const pd=e=>{if(e.target.tagName==='BUTTON')return;e.preventDefault();if(st.ph!=='aim'||st.ret<1)return;st.px=clamp((e.clientX/Wd-.5)*1.5,-.47,.47);st.ptr={id:e.pointerId,x0:e.clientX,y0:e.clientY,low:e.clientY,lowX:e.clientX,lowT:0,S:[[performance.now(),e.clientX,e.clientY]]};};
  const pm=e=>{const p=st.ptr;if(!p||p.id!==e.pointerId)return;const now=performance.now();p.S.push([now,e.clientX,e.clientY]);if(p.S.length>50)p.S.shift();if(e.clientY>p.low){p.low=e.clientY;p.lowX=e.clientX;p.lowT=now;}st.sw=clamp((p.low-p.y0)/(Hd*.22),0,1);if(st.sw>.25&&e.clientY<p.low-Hd*.16)flick(p,e);};
  const pu=e=>{const p=st.ptr;if(!p||p.id!==e.pointerId)return;if(st.sw>.25&&e.clientY<p.low-Hd*.04)flick(p,e);else{st.ptr=null;st.sw=0;}};
  box.addEventListener('pointerdown',pd);box.addEventListener('pointermove',pm);box.addEventListener('pointerup',pu);box.addEventListener('pointercancel',pu);box.addEventListener('contextmenu',e=>e.preventDefault());
  Q('#bowlOff').addEventListener('click',()=>finish('klev'));
  function input(){let mx=(K.d?1:0)-(K.a?1:0),aim=(K.e?1:0)-(K.q?1:0),rx=0,ry=0,hold=!!K[' '],pad=false;
    for(const gp of pads()){pad=true;mx+=dz(gp.axes[0]||0);const b=i=>gp.buttons[i]&&gp.buttons[i].pressed?1:0;aim+=b(5)-b(4)+b(15)-b(14);rx+=gp.axes[2]||0;ry+=gp.axes[3]||0;if(b(0))hold=true;if(b(1))finish('klev');}
    return {mx:clamp(mx,-1,1),aim:clamp(aim,-1,1),rx:clamp(rx,-1,1),ry:clamp(ry,-1,1),hold,pad};}
  function throwNow(pow,spin=0,dAng=0){if(st.ph!=='aim'||st.ret<1||st.over)return;pow=clamp(pow,0,1);spin=clamp(spin,-1,1);if(Math.abs(spin)<.08)spin=0;W.ev.length=0;
    W.throwBall({x:st.px,ang:clamp(st.ang+dAng,-.09,.09),v:lerp(5.4,9.4,pow),rev:spin?5+25*Math.abs(spin)*(.65+.35*pow):4,spin:Math.sign(spin)});
    st.ph='roll';st.pt=0;st.relT=st.t;st.hitT=null;st.doneT=null;st.standBefore=W.standing().length;st.back=false;st.fwT0=null;st.kHold=false;st.ptr=null;st.rolls++;st.view=NATT&&st.bi===2?'aim':'roll';st.slowArm=st.standBefore===NP&&!(NATT&&st.bi===2);st.pow=pow;
    rumble(.5,.25,130);powEl.classList.remove('in');hiss(.25,.12,500,.7);}
  function finish(r){if(st.over)return;st.over=r;st.endT=r==='klev'?.7:r==='tagen'?3.4:3;
    if(r==='tagen'){st.black=1;st.shake=1;rumble(1,1,900);tone(56,1.8,.9,'sine',30);hiss(.9,.5,380,.8);if(dkG)dkG.gain.setTargetAtTime(1.4,T(),.05);}}
  function close(){cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('resize',fit);removeEventListener('gamepadconnected',hint);
    try{mast.gain.setTargetAtTime(0,T(),.15);setTimeout(()=>ac&&ac.close(),700);}catch{}try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}box.remove();if(o.debug)delete window.BOWL;
    done({result:st.over,down:NATT?st.down:undefined,left:NATT?NP-st.down:undefined,score:NATT?undefined:st.total,rolls:st.rolls,frames:st.FR});}

  // ---------- spelets gång ----------
  function afterRoll(){const stand=W.standing().length,d=st.standBefore-stand;st.last=d;
    if(NATT){st.FR[st.bi]=d;st.down=NP-stand;st.bi++;st.gameEnd=stand===0;st.rerack=false;}
    else{const f=st.FR[st.fr]||(st.FR[st.fr]=[]),first=st.standBefore===10;f.push(d);let next=false,rer=false,end=false;
      if(st.fr<9){next=f.length===2||d===10&&f.length===1;rer=next;}
      else if(f.length===1)rer=d===10;else if(f.length===2){if(f[0]===10)rer=d===10;else if(f[0]+f[1]===10)rer=true;else end=true;}else end=true;
      say(first&&d===10?'Strike':stand===0?'Spärr':d===0?(W.ball&&W.ball.gut?'Ränna':'Miss'):String(d),2.4);if(first&&d===10){tone(880,.5,.08,'sine',1320);rumble(.6,.6,300);}
      if(next)st.fr++;st.rerack=rer;st.gameEnd=end;}
    drawScore();st.ph='sweep';st.pt=0;st.s1=st.s2=st.s3=0;}
  function sweep(dt){const p=st.pt,R=W.rake,z0=HEAD-.5,z1=DE+.22;if(machG)machG.gain.setTargetAtTime(p<4.2?.3:0,T(),.08);
    if(p<.45){R.down=p/.45;R.z=z0;R.v=0;}
    else if(p<1.15){R.down=1;if(!st.s1){st.s1=1;clunk(HEAD,.5);for(const q of W.pins)if(!W.isDown(q))q.held=true;}const k=sstep(.45,1.15,p);for(const q of W.pins)if(q.held)q.lift=k;}
    else if(p<2.25){R.v=(z1-z0)/1.1;R.z=z0+R.v*(p-1.15);for(const q of W.pins)if(!q.held&&!q.out)q.sleep=false;}
    else if(p<3.05){if(!st.s2){st.s2=1;clunk(DE,.4);for(const q of W.pins)if(!q.held)q.out=true;if(st.rerack){W.rack();for(const q of W.pins){q.held=true;q.lift=1;}}}R.v=0;R.z=lerp(z1,z0,(p-2.25)/.8);}
    else if(p<3.8){R.z=z0;const k=1-sstep(3.05,3.8,p);for(const q of W.pins)if(q.held)q.lift=k;}
    else if(p<4.25){if(!st.s3){st.s3=1;clunk(HEAD,.5);for(const q of W.pins)if(q.held){q.held=false;q.lift=0;}W.respot();}R.down=1-(p-3.8)/.45;}
    else{R.down=0;if(machG)machG.gain.setTargetAtTime(0,T(),.05);W.ball=null;
      if(st.gameEnd){if(NATT)finish('klar');else{st.ph='end';st.pt=0;say('Serien är slut. <em>'+st.total+'</em> poäng.',9);}}
      else{st.ph='aim';st.pt=0;st.ret=0;st.sw=0;st.app=0;drawScore();
        if(NATT){st.frost=st.bi===1?.6:.25;const D=st.dk;if(st.bi===1){D.tz=DE-.25;D.ty=.8;D.tr=.8;say('Bakom käglorna har något rest sig. Ljuset når inte dit.',6);}else{D.tz=HEAD-3.2;D.ty=.85;D.tr=.85;say('Det står på banan.',5);}}}}
    if(p>.9&&st.view==='roll'&&!st.cut)st.cut=.001;
    if(p>2.9&&!st.rack&&!st.gameEnd){st.rack=true;if(ac){const pp=pan(RETX,.3,-3);tone(88,.3,.4,'triangle',52,pp);hiss(1.1,.2,240,.7,pp,'lowpass',.5);}}}
  function events(){let n=0;for(const e of W.ev){if(e.k==='land'){if(ac&&!st.mute){const p=pan(e.x,.1,e.z);tone(74,.22,.6,'sine',40,p);hiss(.12,.3,300,.8,p,'lowpass');}rumble(.2,.7,140);}
      else if(e.k==='gut'){if(ac&&!st.mute){const p=pan(e.x,0,e.z);tone(110,.25,.5,'triangle',70,p);hiss(.15,.3,520,2,p);}rumble(.6,.3,180);}
      else if(e.k==='pit'){if(ac&&!st.mute){const p=pan(e.x,0,e.z);tone(62,.3,.5,'sine',38,p);hiss(.3,.25,260,.7,p,'lowpass');}}
      else{if(e.k==='bp'&&st.hitT==null){st.hitT=st.t;if(st.slowArm)st.slow=.75;rumble(1,1,280);st.shake=Math.max(st.shake,.25);}
        if(!st.mute&&n<5&&(e.k!=='pf'||e.j>.35)){n++;clack(e.x,e.y,e.z,clamp(e.j*(e.k==='bp'?.13:.3),.05,1),e.k==='bp');}}}W.ev.length=0;}
  function step(dt){st.t+=dt;st.pt+=dt;if(subT>0){subT-=dt;if(subT<=0)sub.classList.remove('in');}
    if(st.over){st.endT-=dt;st.fade=Math.min(1,st.fade+dt/(st.over==='klev'?.5:1.8));W.step(dt);W.ev.length=0;if(rollG){rollG.gain.setTargetAtTime(0,T(),.05);rumG.gain.setTargetAtTime(0,T(),.05);}if(st.endT<=0){close();return false;}return true;}
    const I=input(),D=st.dk;let ts=1;if(st.slow>0){st.slow-=dt;ts=.3;}
    if(st.cut>0){st.cut+=dt;if(st.cut<.22)st.fade=st.cut/.2;else{if(st.view!=='aim'){st.view='aim';st.snap=1;}st.fade=Math.max(0,1-(st.cut-.22)/.3);if(st.cut>.55){st.cut=0;st.fade=0;}}}
    else if(st.ph!=='intro')st.fade=Math.max(0,st.fade-dt*1.5);
    if(st.ph==='intro'){W.step(dt);
      if(NATT){st.fade=Math.max(0,st.fade-dt*.8);if(machG)machG.gain.setTargetAtTime(st.pt>.8&&st.pt<3?.3:0,T(),.1);if(st.pt>.9&&!st.said.a){st.said.a=1;say('Svepet går i mörkret, fast ingen har kastat.',3.4);}
        if(st.pt>3.1&&!st.said.c){st.said.c=1;clunk(HEAD,.6);}st.lampK=st.pt<3.6?0:st.pt<4.3?(Math.sin(st.pt*61)>.2?1:.06):1;
        if(st.pt>4.6&&!st.said.b){st.said.b=1;say('När ljuset tänds står det käglor där kängorna stod. Du räknar dem. <em>Tretton.</em>',6);}if(st.pt>7.4){st.ph='aim';st.pt=0;}}
      else{st.fade=Math.max(0,st.fade-dt*.9);if(st.pt>1.4){st.ph='aim';st.pt=0;}}}
    else if(st.ph==='aim'){st.px=clamp(st.px+I.mx*.55*dt,-.47,.47);st.ang=clamp(st.ang+I.aim*.035*dt,-.07,.07);if(st.ret<1){st.ret=Math.min(1,st.ret+dt/.75);if(st.ret>=1)st.rack=false;}
      else{if(I.pad&&!st.kHold){const ry=I.ry;
          if(!st.back){if(ry>.5){st.back=true;st.fwT0=null;st.rxS=0;st.rxN=0;}}
          else{st.sw=lerp(st.sw,clamp(ry,0,1),Math.min(1,dt*18));if(ry>.3){st.fwT0=null;st.rxS=0;st.rxN=0;}else if(st.fwT0==null)st.fwT0=st.t;if(st.fwT0!=null){st.rxS+=I.rx;st.rxN++;}
            if(st.fwT0!=null&&ry<-.45){const sp=st.rxN?st.rxS/st.rxN:0;throwNow(1-sstep(.03,.34,st.t-st.fwT0),Math.abs(sp)<.14?0:(sp-Math.sign(sp)*.14)/.6);}
            else if(st.fwT0!=null&&Math.abs(ry)<.25&&st.t-st.fwT0>.4){st.back=false;st.fwT0=null;st.sw=0;}}}
        if(st.ph==='aim'&&!st.back&&!st.ptr){if(I.hold){if(!st.kHold){st.kHold=true;st.kT=0;st.kSp=0;powEl.classList.add('in');}st.kT+=dt;{const a=(K.arrowright?1:0)-(K.arrowleft?1:0)||dz(I.rx,.3);if(a)st.kSp=a;}st.sw=.5-.5*Math.cos(st.kT*3.7);powI.style.width=(st.sw*100).toFixed(0)+'%';}
          else if(st.kHold){throwNow(st.sw,(st.kSp||0)*.85);}}}
      if(st.ph==='aim'){st.app=lerp(st.app,.45*st.sw,Math.min(1,dt*8));
        if(NATT&&st.bi===2&&st.pt>3.5){D.tz-=.42*dt;if(D.tz<9&&!st.said.n){st.said.n=1;say('Det kommer närmare. Slå.',4);}if(D.z<2.7)finish('tagen');}}}
    else if(st.ph==='roll'){W.step(dt*ts);st.app=Math.min(1,st.app+dt*3.2);st.sw=Math.max(0,st.sw-dt*5);const B=W.ball;
      if(NATT&&st.bi===2){if(!st.mute&&(B.z>D.z-.7||B.done)){st.mute=1;st.black=1;rumble(0,.4,200);}if(B.done||st.t-st.relT>10){st.mute=1;st.black=1;st.ph='tyst';st.pt=0;}}
      else{if(B.done&&st.doneT==null)st.doneT=st.t;const end=st.hitT!=null?st.t-st.hitT>3.3&&(W.quiet()||st.t-st.hitT>5.6):st.doneT!=null&&st.t-st.doneT>.9;if(end||st.t-st.relT>16)afterRoll();}}
    else if(st.ph==='tyst'){W.step(dt);if(st.pt>1.9&&!st.crash){st.crash=true;for(let i=0;i<14;i++)setTimeout(()=>{if(!st.over)clack((Math.random()-.5)*1.6,.2+Math.random()*.4,camP[2]-2.2-Math.random(),.95,i<4);},i*48+Math.random()*30);rumble(1,1,600);st.shake=.7;}
      if(st.pt>4.4&&st.black){st.black=0;st.lampT=st.t;D.gone=true;clunk(HEAD,.3);}
      if(st.pt>6.6){const stand=W.standing().length;st.FR[2]=st.standBefore-stand;st.down=NP-stand;drawScore();finish(stand===0?'klar':'kvar');}}
    else if(st.ph==='sweep'){W.step(dt);sweep(dt);}
    else if(st.ph==='end'){W.step(dt);if(st.pt>7.5)finish('klar');}
    events();
    // mörkret
    if(NATT){const k=Math.min(1,dt*1.3);D.x=lerp(D.x,D.tx,k);D.y=lerp(D.y,D.ty,k);D.z=lerp(D.z,D.tz,k);D.r=lerp(D.r,D.tr,k);D.k=lerp(D.k,D.gone?0:1,Math.min(1,dt*(D.gone?.8:2)));
      if(st.lampT!=null)st.lampK=st.t-st.lampT<.7?(Math.sin(st.t*70)>.1?1:.05):1;
      if(dkG&&!st.over)dkG.gain.setTargetAtTime(D.gone?0:clamp(.05+2.2/(1+Math.max(0,D.z-camP[2])),0,.75)*(st.black?1.5:1),T(),.3);}
    st.shake=Math.max(0,st.shake-dt*1.6);
    // klotets ljud
    if(ac){const B=W.ball,on=B&&!B.done&&B.land&&!st.mute,sp=on?Math.hypot(B.vx,B.vz):0,t=T();rollG.gain.setTargetAtTime(on?clamp(sp/9,0,1)*(B.gut?.5:.6):0,t,st.mute?.01:.05);rumG.gain.setTargetAtTime(on?clamp(sp/9,0,1)*.9:0,t,st.mute?.01:.05);
      if(on){rollF.frequency.setTargetAtTime(B.gut?620:240+sp*85,t,.05);mvPan(rollP,B.x,.1,B.z);if(B.z-camP[2]<7&&(st.rt=(st.rt||0)+dt)>.1){st.rt=0;rumble(.22*(1-(B.z-camP[2])/7),0,110);}}
      const l=ac.listener;if(l.positionX){l.positionX.value=camP[0];l.positionY.value=camP[1];l.positionZ.value=-camP[2];}else l.setPosition(camP[0],camP[1],-camP[2]);
      if(!NATT&&(st.far-=dt)<0){st.far=8+Math.random()*14;const x=(Math.random()<.5?-1:1)*PITCH*(2+Math.floor(Math.random()*2)),p=pan(x,.1,9);hiss(2.4,.07,300,.7,p,'lowpass',.6);setTimeout(()=>{if(!st.over)for(let i=0;i<6;i++)setTimeout(()=>clack(x,.2,HEAD,.22,i===0),i*40);},2300);}}
    const tx=NATT?'Slag '+Math.min(3,st.bi+1)+' av 3':st.ph==='end'?'Slut · '+st.total:'Ruta '+(st.fr+1)+' · '+st.total;if(info.textContent!==tx)info.textContent=tx;
    return true;}

  // ---------- bilden ----------
  const P_S=prog(SC_VS,SC_FS,['aP','aN','aT','aUV']),P_L=prog(SC_VS,LA_FS,['aP','aN','aT','aUV']),P_K=prog(DK_VS,DK_FS,['aP']),P_D=prog(FS_VS,DOWN_FS,['aP']),P_B=prog(FS_VS,BLUR_FS,['aP']),P_C=prog(FS_VS,COMP_FS,['aP']);
  const m4=()=>new Float32Array(16),mul=(a,b,o2)=>{for(let c=0;c<4;c++)for(let r=0;r<4;r++)o2[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o2;};
  const mP=m4(),mV=m4(),mVP=m4(),mVPm=m4(),ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),mM=m4(),WHITE=[1,1,1],EXPO=1.2;
  const camP=[.0,1.6,-2.7],camT=[0,.35,12];let cf=[0,0,1],cr=[1,0,0],cu=[0,1,0];
  const persp=(fov,asp,n,f)=>{const t=1/Math.tan(fov*Math.PI/360);mP.fill(0);mP[0]=t/asp;mP[5]=t;mP[10]=(f+n)/(n-f);mP[11]=-1;mP[14]=2*f*n/(n-f);};
  const look=(e,t)=>{const f=nrm([t[0]-e[0],t[1]-e[1],t[2]-e[2]]),r=nrm(crs([0,1,0],f)),u=crs(f,r);cf=f;cr=r;cu=u;mV.set([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-(r[0]*e[0]+r[1]*e[1]+r[2]*e[2]),-(u[0]*e[0]+u[1]*e[1]+u[2]*e[2]),f[0]*e[0]+f[1]*e[1]+f[2]*e[2],1]);};
  const pinMat=p=>{mM.set([p.ex,p.ey,p.ez,0,p.ux,p.uy,p.uz,0,p.fx,p.fy,p.fz,0,p.x-p.ux*PIN_C,p.y-p.uy*PIN_C+p.lift*.6,p.z-p.uz*PIN_C,1]);return mM;};
  const ballMat=(b,x,y,z)=>{const X=b.qx,Y=b.qy,Z=b.qz,Wq=b.qw,s=BR;mM.set([(1-2*(Y*Y+Z*Z))*s,2*(X*Y+Wq*Z)*s,2*(X*Z-Wq*Y)*s,0,2*(X*Y-Wq*Z)*s,(1-2*(X*X+Z*Z))*s,2*(Y*Z+Wq*X)*s,0,2*(X*Z+Wq*Y)*s,2*(Y*Z-Wq*X)*s,(1-2*(X*X+Y*Y))*s,0,x,y,z,1]);return mM;};
  const L=new Float32Array(32),Lc=new Float32Array(32),dkU=[0,0,0,0],uPb=new Float32Array(56),uPh=new Float32Array(56);let nP=0;
  const HANDQ={qx:.36,qy:.1,qz:.05,qw:.93},RQ1={qx:.5,qy:.3,qz:0,qw:.81},RQ2={qx:-.2,qy:.6,qz:.3,qw:.72},MYTINT=NATT?[.2,.24,.28]:[.03,.1,.55];let balls=[];
  const setL=(P,c)=>{gl.uniform3fv(P.u('uCam'),c);gl.uniform4fv(P.u('uLp[0]'),L);gl.uniform4fv(P.u('uLc[0]'),Lc);gl.uniform4fv(P.u('uDark'),dkU);gl.uniform1f(P.u('uPre'),PRE);gl.uniform1f(P.u('uAmb'),NATT?.004:.05);};
  const bindT=(P,name,unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u(name),unit);};
  const drawM=(V,ta,tn,M,nk,spec,em,rb,tint,kind=0)=>{bindT(P_S,'uA',0,ta);bindT(P_S,'uNm',1,tn);gl.uniformMatrix4fv(P_S.u('uM'),false,M);gl.uniform4f(P_S.u('uMat'),nk,spec,em,rb);gl.uniform3fv(P_S.u('uTint'),tint);gl.uniform1i(P_S.u('uKind'),kind);gl.bindVertexArray(V.v);gl.drawArrays(gl.TRIANGLES,0,V.n);};
  function scene(vp,c,clip){gl.useProgram(P_S.p);setL(P_S,c);gl.uniformMatrix4fv(P_S.u('uVP'),false,vp);gl.uniform1f(P_S.u('uClip'),clip);bindT(P_S,'uNz',2,tNz);gl.uniform1f(P_S.u('uFrost'),0);
    for(const g of GR)drawM(g,g.mat.a,g.mat.n,ID,g.nk,g.spec,g.em,g.rb,g.tint);
    if(!clip)for(const l of LAMPS){const k=l.k===0?st.lampNow:NATT?0:1;drawM(l,M_GRA.a,M_GRA.n,ID,0,0,.01+7*k,0,[1,.97,.9],3);}
    drawM(vSpots,M_GRA.a,M_GRA.n,ID,0,0,NATT?.4:5,0,[1,.8,.55],3);
    for(const s of SCR)drawM(s,s.t,M_GRA.n,ID,0,0,NATT?1.3:1.7,0,WHITE,3);
    for(const p of W.pins)if(!p.out)drawM(vPin,M_GRA.a,M_GRA.n,pinMat(p),0,1,0,0,WHITE,1);
    for(const [x,z] of NEIGH){mM.set(ID);mM[12]=x;mM[14]=z;drawM(vPin,M_GRA.a,M_GRA.n,mM,0,1,0,0,WHITE,1);}
    for(const b of balls){gl.uniform1f(P_S.u('uFrost'),b.fr);drawM(vBall,M_GRA.a,M_GRA.n,ballMat(b.q,b.x,b.y,b.z),0,1,0,0,b.tint,2);}
    if(W.rake.down>.01){mM.set(ID);mM[13]=lerp(.64,.012,W.rake.down);mM[14]=W.rake.z;drawM(vRake,M_GRA.a,M_GRA.n,mM,0,.4,0,0,[.05,.05,.055]);}}
  function darkBill(vp){const D=st.dk;if(!NATT||D.k<.01)return;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(P_K.p);gl.uniformMatrix4fv(P_K.u('uVP'),false,vp);gl.uniform4f(P_K.u('uDark'),D.x,D.y,D.z,D.r);gl.uniform3fv(P_K.u('uR'),cr);
    bindT(P_K,'uNz',0,tNz);gl.uniform1f(P_K.u('uT'),st.t);gl.uniform1f(P_K.u('uK'),D.k);gl.bindVertexArray(fVao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);gl.disable(gl.BLEND);}
  function draw(dt){const B=W.ball,asp=RW/RH;
    // kameran: bakom övertrampslinjen när du siktar, efter klotet när det rullar
    let ep,tp,fov,rate;
    if(st.view==='roll'&&B){const bz=B.z,nz=Math.min(bz-2.9,HEAD-4.4),h=lerp(.8,1.12,sstep(6,HEAD-4,bz));ep=[B.x*.55,h,Math.max(nz,-1.2)];tp=[lerp(B.x*.6,0,sstep(10,HEAD,bz)),.22,Math.max(bz+3.5,HEAD+.3)];if(bz>=HEAD-1.5||B.done){ep=[camP[0],1.12,HEAD-4.4];tp=[0,.2,HEAD+.35];}fov=44;rate=st.t-st.relT<.5?2.2:4.2;}
    else{const bob=Math.sin(st.app*9.4)*.018;ep=[st.px-.17,1.6-.1*st.app+bob,-2.7+1.6*st.app];tp=[st.px-.17+st.ang*8,.38,12];fov=38;rate=10;}
    if(st.snap){st.snap=0;camP.splice(0,3,...ep);camT.splice(0,3,...tp);st.fov=fov;}const k=Math.min(1,dt*rate);for(let i=0;i<3;i++){camP[i]=lerp(camP[i],ep[i],k);camT[i]=lerp(camT[i],tp[i],k);}st.fov=lerp(st.fov,fov,Math.min(1,dt*3));
    const sk=st.shake*.03,eye=[camP[0]+(Math.random()-.5)*sk,camP[1]+(Math.random()-.5)*sk,camP[2]];persp(st.fov*(asp<1.2?1.35:1),asp,.08,60);look(eye,camT);mul(mP,mV,mVP);mVPm.set(mVP);for(let i=4;i<8;i++)mVPm[i]=-mVPm[i];
    // ljusen
    const lamp=st.black?0:st.lampK*(NATT?.93+.07*Math.sin(st.t*47)*Math.sin(st.t*13.3):1);st.lampNow=lamp;
    const put=(i,x,y,z,w,r,g,b,R)=>{L.set([x,y,z,w],i*4);Lc.set([r,g,b,R],i*4);};
    put(0,0,.56,HEAD-.62,lamp*(NATT?1.15:1.3),1,.97,.9,4.8);put(1,.3,3.02,-2.2,NATT?.5:5,1,.8,.55,11);if(NATT)put(2,0,2.55,4.2,1.1,1,.1,.06,8.5);else put(2,0,2.55,4.2,.8,.3,.65,1,8.5);
    [-2,-1,1,2].forEach((kk,i)=>put(3+i,kk*PITCH,.56,HEAD-.62,NATT?0:1.2,1,.97,.9,4.8));put(7,0,3.02,9.5,NATT?0:5.5,1,.82,.6,14);
    const D=st.dk;dkU[0]=D.x;dkU[1]=D.y;dkU[2]=D.z;dkU[3]=NATT&&D.k>.02?D.r*D.k:0;
    nP=0;for(const p of W.pins){if(p.out||nP>=13)continue;const ly=p.lift*.6;uPb.set([p.x,p.y+ly,p.z,.062],nP*4);uPh.set([p.x+p.ux*.19,p.y+p.uy*.19+ly,p.z+p.uz*.19,.034],nP*4);nP++;}
    // kloten: det i handen, det som rullar, de som ligger i stället
    balls=[{q:RQ1,x:RETX,y:.57,z:-3.62,tint:[.42,.04,.03],fr:0},{q:RQ2,x:RETX,y:.57,z:-3.86,tint:[.04,.26,.1],fr:0}];
    if(B&&B.z<BK){balls.push({q:B,x:B.x,y:B.y,z:B.z,tint:MYTINT,fr:st.frost});uPb.set([B.x,B.y,B.z,BR],nP*4);uPh.set([B.x,B.y,B.z,BR*.6],nP*4);nP++;}
    else if(st.ph==='aim'||st.ph==='intro'){const s=st.sw,hx=eye[0]+cr[0]*.27+cu[0]*(-.38-.6*s)+cf[0]*(.95-.55*s),hy=eye[1]+cr[1]*.27+cu[1]*(-.38-.6*s)+cf[1]*(.95-.55*s),hz=eye[2]+cr[2]*.27+cu[2]*(-.38-.6*s)+cf[2]*(.95-.55*s),e=sstep(0,1,st.ret);
      balls.push({q:HANDQ,x:lerp(RETX,hx,e),y:lerp(.57,hy,e)+Math.sin(e*Math.PI)*.12,z:lerp(-3.36,hz,e),tint:MYTINT,fr:st.frost});}
    else if(st.rack)balls.push({q:HANDQ,x:RETX,y:.57,z:-3.36,tint:MYTINT,fr:st.frost});
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,1);
    // spegelbilden i lacken
    gl.bindFramebuffer(gl.FRAMEBUFFER,T_R.fb);gl.viewport(0,0,T_R.w,T_R.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(mVPm,[eye[0],-eye[1],eye[2]],1);darkBill(mVPm);
    gl.bindFramebuffer(gl.FRAMEBUFFER,T_S.fb);gl.viewport(0,0,RW,RH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(mVP,eye,0);
    gl.useProgram(P_L.p);setL(P_L,eye);gl.uniformMatrix4fv(P_L.u('uVP'),false,mVP);gl.uniformMatrix4fv(P_L.u('uM'),false,ID);bindT(P_L,'uA',0,tBoards);bindT(P_L,'uMk',1,tMarks);bindT(P_L,'uNz',2,tNz);bindT(P_L,'uRf',3,T_R.tx);gl.uniform2f(P_L.u('uRes'),RW,RH);
    gl.uniform4fv(P_L.u('uPb[0]'),uPb);gl.uniform4fv(P_L.u('uPh[0]'),uPh);gl.uniform1i(P_L.u('uPn'),nP);gl.uniform4f(P_L.u('uAim'),st.px,Math.tan(st.ang),st.ph==='aim'&&st.ret>=1?1:0,7.5);gl.uniform1f(P_L.u('uOil'),1);gl.uniform1f(P_L.u('uRk'),1);gl.bindVertexArray(vFloor.v);gl.drawArrays(gl.TRIANGLES,0,vFloor.n);
    darkBill(mVP);
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(fVao);
    let src=T_S;for(let i=0;i<4;i++){const a=T_B[i*2],b=T_B[i*2+1];gl.useProgram(P_D.p);gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);gl.viewport(0,0,a.w,a.h);bindT(P_D,'uS',0,src.tx);gl.uniform2f(P_D.u('uPx'),.5/src.w,.5/src.h);gl.uniform1f(P_D.u('uThr'),i===0?PRE*.9/EXPO:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.useProgram(P_B.p);gl.bindFramebuffer(gl.FRAMEBUFFER,b.fb);bindT(P_B,'uS',0,a.tx);gl.uniform2f(P_B.u('uPx'),1/a.w,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);bindT(P_B,'uS',0,b.tx);gl.uniform2f(P_B.u('uPx'),0,1/a.h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);src=a;}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,RW,RH);gl.useProgram(P_C.p);bindT(P_C,'uS',0,T_S.tx);bindT(P_C,'uB1',1,T_B[0].tx);bindT(P_C,'uB2',2,T_B[2].tx);bindT(P_C,'uB3',3,T_B[4].tx);bindT(P_C,'uB4',4,T_B[6].tx);
    gl.uniform1f(P_C.u('uExp'),EXPO);gl.uniform1f(P_C.u('uT'),st.t%100);gl.uniform1f(P_C.u('uPre'),PRE);gl.uniform1f(P_C.u('uFade'),st.fade);gl.uniform1f(P_C.u('uVig'),NATT?.62:.4);gl.uniform1f(P_C.u('uCold'),NATT?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);}

  let slow=0;
  function loop(now){const raw=(now-last)/1000,dt=clamp(raw,0,.05);last=now;if(raw>.024)slow++;else slow=Math.max(0,slow-.25);if(slow>30&&scale>.5){scale=Math.max(.5,scale-.15);slow=0;fit();}
    if(step(dt)){try{draw(dt);}catch(err){console.error(err);}raf=requestAnimationFrame(loop);}}
  if(o.debug)window.BOWL={st,W,finish,K,throwNow,camP,get scale(){return scale;},res:()=>[RW,RH],hdr:HDR};
  raf=requestAnimationFrame(loop);
});}
