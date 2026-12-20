// Bara korttidsminne. Inga indata loggas eller skickas från webbläsaren.
export class Director{
  rest=0;flight=0;retreat=0;light=0;pressure=0;wait=16;last='';
  tick(dt,speed,reverse,torch){
    this.rest=speed<.08?this.rest+dt:0;
    this.flight=Math.max(0,Math.min(6,this.flight+dt*(speed>1.18?1:-.32)));
    this.retreat=Math.max(0,Math.min(4,this.retreat+dt*(reverse?2:-.23)));
    this.light=Math.max(0,Math.min(8,this.light+dt*(torch?1:-1)));
    this.pressure=Math.max(0,this.pressure-dt/55);
    this.wait-=dt;
  }
  choose(){
    if(this.wait>0)return null;
    const event=this.pressure>.64?'quiet':this.retreat>.6?'behind':this.flight>1?'chain':
      this.light>3?'dim':this.rest>4?'step':'whisper';
    const chosen=this.last===event?'quiet':event;
    this.last=chosen;
    this.wait=chosen==='quiet'?13:21+this.pressure*16;
    if(chosen!=='quiet')this.pressure+=.68;
    return chosen;
  }
}
export class Exposure{
  gain=1;
  update(dt,luma,strength){
    const target=1+strength*Math.max(-.22,Math.min(.22,(.29-luma)*.85));
    this.gain+=(target-this.gain)*(1-Math.exp(-dt/(target<this.gain?.58:1.75)));
    return this.gain;
  }
}

// Tidsstämplade prover i speltid. Konsumera steg en gång vid tidsgränsen.
export class Thirteen{
  time=0;queue=[];prev=null;
  push(dt,pose,play){
    this.time+=dt;
    const goal=this.time-13;
    this.queue.push({...pose,time:this.time});
    while(this.queue.length&&this.queue[0].time<=goal+1e-8){
      this.prev=this.queue.shift();
      if(this.prev.step)play(this.prev.step);
    }
    const a=this.prev,b=this.queue[0];
    if(!a||!b||a.node!==b.node)return a;
    const f=Math.max(0,Math.min(1,(goal-a.time)/(b.time-a.time||1)));
    const out={...a};
    for(const k of ['x','z','yaw','pitch','phase'])out[k]=a[k]+(b[k]-a[k])*f;
    return out;
  }
}
export function figure(g,x,y,h,m,alpha,reflection=false){
  if(!m||h<=0||alpha<=0)return;
  g.save();g.translate(x,y);g.scale(h,reflection?-h*.48:h);
  g.globalAlpha=Math.min(1,alpha);g.fillStyle=g.strokeStyle='#111b23';g.lineCap='round';
  g.beginPath();g.ellipse(.03*m.yaw,-.906,.078,.099,0,0,7);g.fill();
  g.beginPath();g.roundRect(-.114,-.83,.228,.5,.068);g.fill();
  const stride=Math.sin(m.phase*Math.PI);
  for(const s of [-1,1]){
    g.lineWidth=.066;g.beginPath();g.moveTo(.098*s,-.746);
    g.lineTo(s*(.139+.034*stride),-.37+.05*s*stride);g.stroke();
    g.lineWidth=.084;g.beginPath();g.moveTo(s*.052,-.38);
    g.lineTo(s*.057+stride*.071,-.046-.064*Math.max(0,s*stride));g.stroke();
  }
  g.restore();
}

// Kom ihåg vägar som erbjudits flera gånger utan att spelaren har valt dem.
export class Routes{
  count=new Map();previous=null;choices=[];heard=null;
  visit(node,choices){
    if(node===this.previous)return;
    for(const exit of this.choices){
      const n=exit.to===node?0:(this.count.get(exit.to)||0)+1;
      this.count.set(exit.to,n);
    }
    this.previous=node;this.choices=choices;
    this.heard=choices.find(e=>(this.count.get(e.to)||0)>=2);
  }
  take(){
    if(!this.heard)return null;
    const {to,ang}=this.heard;this.heard=null;this.count.delete(to);
    return Math.max(-1,Math.min(1,ang/80));
  }
}
