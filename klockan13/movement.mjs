// Spelets sträckor är filmiskt komprimerade. Fart anges relativt normal gång.
export const profiles = {
  Realistisk: [1, 1.5, 3.8, 5, 0.67, 0.52, 0.85],
  Filmisk: [0.93, 1.4, 3, 4, 0.45, 0.5, 0.65],
  Responsiv: [1.1, 1.65, 9, 12, 0.55, 0.5, 0.5],
  Stabil: [1, 1.5, 4, 6, 0, 0, 0],
  Skräck: [0.83, 1.35, 3.5, 5, 0.72, 0.7, 1.35],
  Experimentell: [1.05, 1.7, 5, 7, 1.05, 1.1, 1.1],
  Original: [1, 1.5, 4, 5, 1, 1, 1]
};
export const sliders = [
  ['Gång', .65, 1.25, .05], ['Löpning', 1.3, 1.9, .05],
  ['Acceleration', 2, 12, .5], ['Broms', 2, 14, .5],
  ['Kameragung', 0, 1.4, .05], ['Lutning', 0, 1.4, .05],
  ['Andning', 0, 1.5, .05]
];
const clamp = (x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
export function stick(x,y,dead=.22){
  const m=Math.hypot(x,y);
  if(m<=dead) return null;
  const dir=Math.abs(x)>Math.abs(y) ? (x>0?'right':'left') : (y>0?'back':'ahead');
  return {dir,power:clamp((m-dead)/(1-dead))};
}

export class Movement {
  constructor(){
    this.select('Realistisk');
    this.meanSpeed=this.push=this.speed=this.inertia=this.roll=this.velocity=this.depth=0;
    this.clear();
  }
  select(name){
    this.name=Object.hasOwn(profiles,name)?name:'Realistisk';
    this.params=[...profiles[this.name]];
  }
  get classic(){return this.name==='Original'}
  clear(){
    this.held=new Map();
    this.latest=null;
    this.pending=null;
    this.slow=false;
    this.power=1;
  }
  press(source,dir,power,busy,now){
    const changed=this.held.get(source)?.dir!==dir;
    if(changed) this.held.delete(source);
    if(!changed){this.held.get(source).power=power;return}
    this.latest={source,dir,power};
    this.held.set(source,this.latest);

    this.pending=null;
    if(busy) this.pending={source,dir,until:now+160};
    else {this.power=power;return dir}
  }
  release(source){
    this.held.delete(source);
    if(this.latest?.source===source)this.latest=[...this.held.values()].at(-1);
    if(this.pending?.source===source)this.pending=null;
  }
  next(now){
    const tap=this.pending;
    this.pending=null;
    if(tap && (now<=tap.until||this.held.has(tap.source))) return tap.dir;
    const h=this.latest;
    if(h?.dir==='ahead'){this.power=h.power;return h.dir}
  }
  tick(dt,walk,run,deep,turn,continuing,remaining=1,grip=1,axis=null,pace=1){
    const [normal,sprint,accel,brake]=this.params;
    const h=this.latest;
    if(h) this.power=h.power;
    const power=this.slow?.5:.43+.57*this.power;
    let target=walk||continuing ? (walk<0?.8:run&&!this.slow?sprint:normal)*power : 0;
    // I fri gång anges riktning och utslag separat. Låt även smyg börja vid noll.
    if(axis&&!this.classic){
      const [,forward,amount]=axis;
      const front=run&&!this.slow?sprint:normal;
      const side=normal*.78,back=normal*.72;
      const limit=side+(forward>0?front-side:back-side)*forward*forward;
      target=amount*(1.22-.22*amount)*(this.slow?.5:1)*limit;
    }else if(walk&&!h)target=Math.min(target,Math.sqrt(2*brake*remaining));
    if(!this.classic)target*=pace;
    // Små delsteg håller fjädern stabil även vid låga bildfrekvenser.
    const n=Math.max(1,Math.ceil(dt*120)), d=dt/n;
    this.meanSpeed=0;
    for(let i=0;i<n;i++){
      this.depth+=((deep?1:0)-this.depth)*(1-Math.exp(-4*d));
      const delta=target*(1-.28*this.depth)-this.speed;
      // Kraft byggs upp under första delen av steget. Bromsen tar direkt.
      const traction=axis ? (.55+.45*grip)*(1-.24*this.depth) : 1;
      this.push=delta>0?Math.min(1,this.push+d*13):0;
      const drive=axis?accel*traction*(.34+.66*this.push):accel;
      const dv=clamp(delta,-brake*grip*d,drive*d);
      this.meanSpeed+=(this.speed+.5*dv)/n;
      this.speed+=dv;
      this.velocity+=dv*.017-(95*this.inertia+16*this.velocity)*d;
      this.inertia+=this.velocity*d;
      this.roll+=(turn-this.roll)*(1-Math.exp(-13*d));
    }
    if(!target) this.power=1;
    return Math.max(.22,this.speed);
  }
  camera(raw,air){
    if(this.classic) return raw;
    const [,,,,bob,lean,breath]=this.params;
    const comfort=this.comfort ? .25 : 1;
    return [
      ((raw[0]-air[0])*bob+air[0]*breath)*comfort,
      ((raw[1]-air[1]+this.inertia)*bob+air[1]*breath)*comfort,
      this.comfort?0:(raw[2]-air[2]+this.roll)*lean+air[2]*breath
    ];
  }
}
