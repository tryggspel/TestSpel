import {clamp} from './quay.mjs';
import {drawSole} from './winter.mjs?v=62';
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
export function city(ctx,camera,t,state,walker,back,stable){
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
  const gust=Math.max(0,Math.sin((t-4)*.36))**6;
  if(back)for(const m of state.tracks){
    const age=(Date.now()-m.t)/90000;
    if(age>=1||m.z<walker.z+1.6)continue;
    const p=project(m.x,.01,m.z);if(!p)continue;
    drawSole(g,p[0],p[1],.062*p[2],.062*p[2]*Math.min(1,1.65/(m.z-walker.z)),m,1-age);
  }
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
  if(!stable){
    for(let i=0;i<220;i++){
      const v=(i*.618+t*(.07+.013*(i%7)))%1;
      const u=(i*.371+t*.014+gust*v*.12+Math.sin(t+i)*.013)%1;
      const s=(1+i%3)*w/1450;
      g.fillStyle=Math.abs(u-.54)<.08?'#fff5dfc2':'#dfedfe75';
      g.beginPath();g.arc(u*w,v*h,s*.55,0,Math.PI*2);g.fill();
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
