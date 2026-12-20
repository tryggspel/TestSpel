import {clamp} from './quay.mjs';
import {drawSole} from './winter.mjs?v=61';
const key='k13next:kaj:1';
export function memory(){
  let raw={};
  try{raw=JSON.parse(localStorage.getItem(key))||{}}catch{}
  const now=Date.now();
  const state={door:clamp(+raw.door||0,0,1),window:!!raw.window,broken:!!raw.broken,
    cart:clamp(+raw.cart||0,0,1),key:!!raw.key,mail:!!raw.mail,sign:!!raw.sign,
    clear:!!raw.clear,tracks:Array.isArray(raw.tracks)?raw.tracks.filter(p=>p&&now-p.t<90000&&now>=p.t).slice(-32):[]};
  state.save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
  return state;
}
export function line(g,x,y,a,b,w,col){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
}
export function glow(g,x,y,r,color,squash=1){
  g.save();g.translate(x,y);g.scale(1,squash);
  const grad=g.createRadialGradient(0,0,0,0,0,r);
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
  g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore();
}
export function city(ctx,camera,t,state,walker,back,stable,sound,events){
  const g=ctx,w=g.canvas.width,h=g.canvas.height;
  g.clearRect(0,0,w,h);
  const [eye,yaw,pitch]=camera,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const f=h/(2*Math.min(.46,.86*h/w));
  function project(x,y,z){
    const dx=x-eye[0],dz=z-eye[2],d=cs*dz+sn*dx;
    if(d<=.12)return null;
    const k=f/d;
    return [w/2+k*(cs*dx-sn*dz),h*(.5-(pitch+.055)*.5)-k*(y-eye[1]),k];
  }
  function draw(x,y,z,paint){
    const p=project(x,y,z);if(!p)return;
    g.save();g.translate(p[0],p[1]);g.scale(p[2],p[2]);paint(g);g.restore();
  }
  const cycle=t%44,gust=Math.max(0,Math.sin((t-4)*.36))**6;
  if(back)for(const m of state.tracks){
    const age=(Date.now()-m.t)/90000;
    if(age>=1||m.z<walker.z+1.6)continue;
    const p=project(m.x,.01,m.z);if(!p)continue;
    drawSole(g,p[0],p[1],.062*p[2],.062*p[2]*Math.min(1,1.65/(m.z-walker.z)),m,1-age);
  }
  // Avlägsen buss i dimman.
  const bus=(t+12)%39;
  if(bus<15)draw(13-bus*1.65,0,29,g=>{
    g.globalAlpha=.48;g.fillStyle='#445059';g.fillRect(-3,-2.36,6,2.18);
    g.fillStyle='#f8cc89';for(let i=0;i<8;i++)g.fillRect(-2.87+i*.73,-2.17,.6,.77);
    glow(g,-2.9,-.65,1.25,'#ffe9be');
  });
  const col=t%18<9?'#93ffda':'#ff623d';
  draw(1.7,0,24,g=>{
    line(g,0,0,0,-3,.046,'#24262b');g.fillStyle='#1f2c32';g.fillRect(-.15,-3.1,.3,.76);
    glow(g,0,t%18<9?-2.48:-2.96,.29,col);
    g.globalAlpha=.54;glow(g,0,.1,.76,col,.26);
  });
  // Bil med rörlig skugga, lyktor och yrande snö.
  if(cycle>2&&cycle<9)draw(-5.5,0,30-4.3*(cycle-2),g=>{
    const d=cycle-2;g.globalAlpha=Math.min(1,d,(7-d)*2);
    glow(g,0,-.04,1.65,'#09111d',.22);
    g.fillStyle='#1e2931';g.beginPath();g.roundRect(-.91,-.97,1.82,.81,.13);g.fill();
    g.beginPath();g.moveTo(-.87,-.93);g.lineTo(-.56,-1.39);g.lineTo(.56,-1.39);g.lineTo(.87,-.93);g.fill();
    g.fillStyle='#465664';g.fillRect(-.54,-1.32,1.08,.32);
    for(const s of [-1,1]){
      g.fillStyle='#151b22';g.fillRect(s*.72-.13,-.32,.26,.33);
      glow(g,s*.64,.21,1.65,'#ffd9a6bb',.25);glow(g,s*.65,-.67,.68,'#ffeac9');
      g.fillStyle='#fff5cf';g.fillRect(s*.63-.16,-.72,.32,.11);
      g.fillStyle='#dae6ef66';for(let i=0;i<20;i++)g.fillRect(s*(1+.31*Math.sin(t*5+i)),Math.sin(i*53+t*2)*.24-.24,.034,.034);
    }
  });
  // Trädet, den upphängda skylten och snödrevet följer samma vindpust.
  draw(-6,0,20,g=>{
    line(g,0,0,-.12,-3,.095,'#283134');
    for(let i=1;i<=13;i++){
      const d=(i%2?1:-1)*(.5+i/20),y=-1.85-i*.086;
      line(g,-.08,y,d+gust*.18,y-.7,.04,'#273236');
      for(let j=1;j<5;j++)line(g,d*j/5,y-.14*j,d*j/5+gust*.2,y-.5-.17*j,.016,'#283138');
    }
    g.rotate(.08*gust);g.fillStyle='#324551';g.fillRect(-.64,-1.78,1.28,.34);
    g.fillStyle='#f0f3ee';g.font='.18px serif';g.fillText('KAJEN',-.33,-1.54);
  });
  if(cycle>9&&cycle<14){
    if(!events.bird){events.bird=true;sound('bird')}
    const b=cycle-9;
    draw(-5+b*2,2+b,18+b,g=>{
      for(const s of [-1,1])line(g,0,0,.34*s,.2*Math.sin(t*13),.055,'#101a23');
    });
  }else events.bird=false;
  if(!state.cart&&t>13&&!events.cart){events.cart=t;sound('cart')}
  if(events.cart&&state.cart<1){
    const q=clamp((t-events.cart)/5,0,1);state.cart=1-(1-q)**2;
    if(q===1)state.save();
  }
  draw(-6+state.cart*1.7,0,16.9,g=>{
    for(const x of [-.32,.32])glow(g,x,-.08,.103,'#111a22');
    for(let i=0;i<=7;i++)line(g,-.45+.13*i,-.78,-.32+.09*i,-.29,.016,'#47545e');
    for(let i=0;i<5;i++)line(g,-.45+i*.03,-.78+i*.12,.48-i*.03,-.78+i*.12,.018,'#70808b');
    line(g,-.56,-.92,-.31,-.1,.038,'#293840');line(g,-.3,-.13,.37,-.13,.035,'#26343e');
  });
  // Rita den synliga gaveln i perspektiv med material från fasadens högra kant.
  if(eye[0]>-1.55&&eye[2]<9.05){
    const sw=facade.width,sh=facade.height;
    for(let i=0;i<32;i++){
      const z=8+i/32,a=project(-1.55,0,z),b=project(-1.55,0,z+1/32),top=project(-1.55,2.75,z);
      if(!a||!b||!top||b[0]<0||a[0]>w)continue;
      const width=b[0]-a[0]+1,height=a[1]-top[1];
      g.drawImage(facade,sw*(.936+(i%4)*.014),0,sw*.014,sh,a[0],top[1],width,height);
      g.fillStyle='#06132273';g.fillRect(a[0],top[1],width,height);
    }
  }
  draw(-2.65,0,8,g=>{
    booth(g,state,t);
    glow(g,0,.026,1.35,'#0c1826df',.061);
    for(let i=0;i<40;i++)glow(g,-1.08+i*.055,.007,.105,'#aebac599',.3+.16*Math.cos(i));
  });
  if(t>5&&t<7.6){
    if(!events.roof){sound('snow');events.roof=true}
    for(let i=0;i<95;i++)draw(-3.6+Math.sin(i)*.78,Math.max(0,2.7-4*(t-5-i*.007)**2),7.8-.1*Math.sin(i*17),g=>{
      g.fillStyle='#dddfe89c';g.fillRect(0,0,.053,.041);
    });
  }
  if(!stable){
    for(let i=0;i<220;i++){
      const v=(i*.618+t*(.07+.013*(i%7)))%1;
      const u=(i*.371+t*.014+gust*v*.12+Math.sin(t+i)*.013)%1;
      const s=(1+i%3)*w/1450;
      g.fillStyle=Math.abs(u-.54)<.08?'#fff5dfc2':'#dfedfe75';
      g.fillRect(u*w,v*h,s,s*1.32);
    }
    if(gust>.05)for(let i=0;i<32;i++)glow(g,(i*.53+t*.67)%1*w,h*(.78+.19*Math.cos(i*6.7)),w*.09,'rgba(221,233,245,'+gust*.064+')',.12);
  }
}
// Mått i fasadens 600 × 750-referens, oberoende av leveransupplösning.
let facade;
export async function loadFacade(){
  facade=new Image();facade.src='img/hamnkontoret.webp';await facade.decode();
}
export function booth(g,s,t,handle=0){
  glow(g,0,0,1.97,'#091625ee',.14);
  g.save();g.translate(-1.1,-2.75);g.scale(2.2/600,2.2/600);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(facade,0,0,600,750);
  const sx=facade.width/600,sy=facade.height/750;
  const scale=1-.86*s.door;
  if(s.door>0){
    const fill=g.createLinearGradient(78,215,258,716);
    fill.addColorStop(0,'#49362c');fill.addColorStop(.46,'#ffdb98');fill.addColorStop(1,'#9b6039');
    g.fillStyle=fill;g.fillRect(77,215,194,503);
    g.fillStyle='#653a2680';g.fillRect(258,215,13,503);
    for(let i=0;i<5;i++)line(g,77,635+i*17,270,618+i*21,2,'#67412788');
    glow(g,245,714,260,'#ffc279a3',.31);
  }
  if(s.door>0||handle>0){
    g.save();g.translate(77,215);g.scale(scale,1);
    g.drawImage(facade,77*sx,215*sy,194*sx,503*sy,0,0,194,503);
    if(handle>0){
      g.drawImage(facade,231*sx,475*sy,22*sx,8*sy,154,270,22,10);
      g.translate(180,274);g.rotate(-.43*handle);
      g.drawImage(facade,231*sx,485*sy,28*sx,10*sy,-26,-4,28,10);
    }
    g.restore();
  }
  if(s.window){
    glow(g,430,344,230,'#ffab5e55');
    g.globalCompositeOperation='screen';
    for(const x of [358,441])for(const y of [273,350]){
      const grad=g.createLinearGradient(x,y,x+62,y+70);
      grad.addColorStop(0,'#ffc97388');grad.addColorStop(1,'#f0893944');
      g.fillStyle=grad;g.fillRect(x,y,74,69);
    }
    g.globalCompositeOperation='source-over';
    g.drawImage(facade,462*sx,277*sy,46*sx,63*sy,462+5*Math.sin(t*1.6),277,46,63);
  }
  if(!s.clear)glow(g,435,346,90,'#dfecf378');
  if(!s.sign){
    for(let i=0;i<29;i++){
      const n=7+3*Math.sin(i*.68)+Math.cos(i*13);
      g.fillStyle='#bbccd5e5';g.beginPath();g.ellipse(216+i*3.4,147,6,n,0,0,7);g.fill();
    }
  }
  g.restore();
}
