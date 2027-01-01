// Bara korttidsminne. Inga indata loggas eller skickas från webbläsaren.
export class Director{
  rest=0;flight=0;retreat=0;pressure=0;wait=16;last='';
  tick(dt,speed,reverse){
    this.rest=speed<.08?this.rest+dt:0;
    this.flight=Math.max(0,Math.min(6,this.flight+dt*(speed>1.18?1:-.32)));
    this.retreat=Math.max(0,Math.min(4,this.retreat+dt*(reverse?2:-.23)));
    this.pressure=Math.max(0,this.pressure-dt/55);
    this.wait-=dt;
  }
  choose(){
    if(this.wait>0)return null;
    const event=this.pressure>.64?'quiet':this.retreat>.6?'behind':this.flight>1?'chain':
      this.rest>4?'step':'whisper';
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
      if(this.prev.step)play(this.prev.step,this.prev);
    }
    const a=this.prev,b=this.queue[0];
    if(!a||!b||a.node!==b.node)return a;
    const f=Math.max(0,Math.min(1,(goal-a.time)/(b.time-a.time||1)));
    const out={...a};
    for(const k of ['x','z','yaw','pitch','phase'])out[k]=a[k]+(b[k]-a[k])*f;
    return out;
  }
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

// Ett kort svar på en verklig stegserie. Ingen timer överlever paus eller nattbyte.
export class FootfallEcho{
  history=new Thirteen();
  recent=[];
  until=-1;ready=0;played=0;recorded=0;
  get active(){return this.history.time<this.until}
  advance(dt,pose,{demo=false,rest=0,flight=0,retreat=0,quiet=true},play){
    const t=this.history.time+dt;
    if(pose.step)this.recorded++;
    this.history.push(dt,pose,(foot,original)=>{
      this.recent=this.recent.filter(stamp=>original.time-stamp<=4);
      this.recent.push(original.time);
      if(!quiet)return;
      if(!demo&&!this.active){
        if(t<this.ready)return;
        // Vid första nedslaget känner vi redan till de följande tretton sekunderna.
        if(this.recent.length<2&&!this.history.queue.some(q=>q.step&&q.time-original.time<4))return;
        if(rest<.65&&flight<1&&retreat<.6)return;
        this.until=t+4.8;
        this.ready=t+39;
      }
      if(demo)this.until=t+1.5;
      this.played++;
      play({...foot,vol:foot.vol*.43},t-original.time,original.node);
    });
  }
}

// Enbart bortvalda, tillgängliga korsningsvägar lagras i sparfilen.
// Inga tidstämplade rörelser eller ljudbuffertar hör hemma där.
const streetId=id=>typeof id==='string'&&/^v\d+_\d+$/.test(id);
function candidates(exits){
  return exits.filter(e=>streetId(e.to)&&!e.turn&&!e.door&&!e.rev&&!e.flip&&
    e.rel!=='back'&&!e.needs&&Number.isFinite(e.ang));
}
function remembered(s){
  if(!Array.isArray(s.bypassed))return [];
  return s.bypassed.slice(-24).filter(r=>r&&streetId(r.from)&&streetId(r.to)&&
    Number.isInteger(r.count)&&r.count>0&&r.count<=3&&Number.isInteger(r.night)&&r.night>0&&r.night<=s.night);
}
export function rememberChoice(s,from,to,exits){
  if(!streetId(from))return;
  const options=candidates(exits);
  if(!options.some(e=>e.to===to))return;
  let rows=remembered(s);
  for(const e of options){
    const same=r=>r.from===from&&r.to===e.to;
    const old=rows.find(same);
    rows=rows.filter(r=>!same(r));
    if(e.to!==to&&options.length>1)rows.push({from,to:e.to,
      count:Math.min(3,(old?.count||0)+1),night:old?.night||s.night,heard:old?.heard||0});
  }
  s.bypassed=rows.slice(-24);
}
export function avoidedSound(s,exits,look){
  const options=candidates(exits);
  const rows=remembered(s).filter(r=>r.from===s.node&&r.heard!==s.night&&
    (r.count>=2||r.night<s.night)).sort((a,b)=>a.night-b.night||b.count-a.count);
  for(const r of rows){
    const exit=options.find(e=>e.to===r.to);
    if(!exit)continue;
    r.heard=s.night;
    const pan=Math.max(-.94,Math.min(.94,Math.sin(exit.ang*Math.PI/180)-look*.32));
    return {kind:r.night<s.night?'latch':'engine',distance:28,blocked:true,pan};
  }
  return null;
}
