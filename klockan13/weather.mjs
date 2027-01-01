// Exponering och vind följer gatan. Tiden går bara under aktiv simulering.
const limit=x=>Math.min(1,Math.max(0,x));
const approach=(a,b,k)=>a+(b-a)*k;
export function icePatch(cam){
  const n=Math.sin(cam.x*.18+cam.z*.27);
  return {x:.29*n,z:.83+.22*n};
}
export function traction(patch,pos,slow){
  if(!patch||slow)return 1;
  const r=Math.hypot((pos.x-patch.x)/.56,(pos.z-patch.z)/.61);
  const a=limit((1-r)*2.1);
  return 1-.64*a*a*(3-2*a);
}
export function acoustics(kind,zone,x,wind,grip,speed,depth=0,side=0){
  const open=zone==='park'||zone==='alv'||kind==='bridge';
  const walls=kind==='echo'?.45:kind==='hard'?.63:open?2.4:1;
  const reflection=open?.045:kind==='echo'?.23:.134;
  const powder=kind==='snow'?limit(depth+.13*Math.abs(wind)):0;
  const impact=.85+.25*limit(speed/1.6)+.025*Math.sign(side);
  return {powder,impact,pan:Math.max(-.15,Math.min(.15,x*.1-wind*.038)),
    speed:limit(speed/1.6),ice:limit((1-grip)/.64),reflection,
    left:walls*(.043+x*.012),right:walls*(.058-x*.012)};
}
export class Weather {
  snowfall=1;
  time=0;wind=0;gust=0;coat=0;effort=0;patch=null;grip=1;drift=0;
  tick(dt,outdoors,cam,zone,moving,run,allowIce,pos,slow,climate){
    this.time+=dt;
    const t=this.time;
    const open=zone==='park'||zone==='alv'||zone==='torg';
    const phase=climate?.phase||0;
    const exposure=climate?.exposure??(open?1:.82);
    const gust=Math.pow(.5+.5*Math.sin(t*.59+.8*Math.sin(t*.17)+phase),4);
    const snow=outdoors?.62+exposure*(.25+.25*gust):1;
    this.snowfall=approach(this.snowfall,snow,1-Math.exp(-dt*.68));
    const angle=(cam?.yaw||0)*Math.PI/180;
    const cross=Math.sin(angle+.54*Math.sin(t*.125)+.18*Math.sin(t*.85));
    const k=1-Math.exp(-dt*2.7);
    this.gust=approach(this.gust,outdoors?gust:0,k);
    this.wind=approach(this.wind,outdoors?cross*(.23+.77*gust)*exposure:0,k);
    this.drift+=dt*this.wind;
    this.effort=approach(this.effort,moving?(run?1:.25):0,1-Math.exp(-dt*(moving?.86:.22)));
    const loss=!outdoors?.14:run?.038:.004;
    const deposition=outdoors?(.022+.065*Math.abs(this.wind))*this.snowfall:0;
    this.coat=limit(this.coat+dt*(deposition*(1-this.coat)-loss*this.coat));
    this.patch=outdoors&&allowIce&&cam&&zone==='gata'?icePatch(cam):null;
    this.grip=traction(this.patch,pos,slow);
  }
  // Ett tunt lager drivsnö. Partiklarna lämnar bildkanten innan de återanvänds.
  ground(c,w,h,pos){
    const t=this.time,wind=this.wind;
    c.save();
    if(this.patch){
      const k=1/(1+.43*(this.patch.z-pos.z));
      const s=Math.min(w,h*1.65);
      const x=w*.5+(this.patch.x-pos.x)*s*.32*k;
      const y=h*(.51+.46*k);
      const rx=.18*s*k,ry=.12*h*k*k;
      c.save();c.translate(x,y);c.scale(rx,ry);
      const cold=c.createRadialGradient(0,0,.03,0,0,1);
      cold.addColorStop(0,'rgba(48,104,151,.37)');
      cold.addColorStop(.58,'rgba(111,163,195,.28)');
      cold.addColorStop(1,'rgba(140,179,187,0)');
      c.fillStyle=cold;c.fillRect(-1,-1,2,2);
      c.fillStyle='#cef1ff';
      for(let i=1;i<=29;i++){
        const dx=.76*Math.sin(i*37),dy=.74*Math.cos(i*13.4);
        c.globalAlpha=limit(1-dx*dx-dy*dy)*.39;
        c.fillRect(dx-.08,dy,.03+.18*Math.abs(Math.sin(i)),.018);
      }
      c.restore();
    }
    const intensity=Math.abs(wind)*(.25+.75*this.gust);
    if(intensity>.03){
      c.globalCompositeOperation='screen';
      c.fillStyle='#deedf2';
      for(let i=1;i<=64;i++){
        const depth=(i*.618034)%1;
        const u=(i*.317+this.drift*(.31+.8*depth))%1;
        const x=(u<0?1+u:u)*w,y=h*(.68+.31*depth+.016*Math.sin(i+t*2.5));
        const size=.35+.95*depth;
        c.globalAlpha=intensity*size*(.35+.15*Math.sin(t*4+i));
        c.fillRect(x,y,size*(3+16*intensity),Math.max(.7,h*.0016*size));
      }
    }
    c.restore();
  }
  breath(c,p,w,h){
    const q=p.t;
    const life=Math.sin(Math.PI*q)*(1-q*.5);
    const size=Math.min(w,h*1.45);
    c.save();
    for(let i=0;i<5;i++){
      const x=(p.x+p.d*q+p.dx)*w+size*q*.026*Math.sin(i*4+q*7);
      const y=h*(1.015-q*(.18+i*.024)-.012*Math.cos(q*8+i*2));
      const r=size*(.018+q*(.08+i*.013));
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#e1eff8');g.addColorStop(1,'rgba(199,226,240,0)');
      c.globalAlpha=life*(.058+.049*p.effort);
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    c.restore();
  }
}
