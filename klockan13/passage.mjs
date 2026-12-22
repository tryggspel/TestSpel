import {analyse,compare} from './kontinuitet.mjs?v=13';
// Positiv riktning går mot nästa fotografi. Bara aktiv styrning får passera en gräns.
export class Passage {
  k=0;
  // Bromsa vid motstyrning. Släppt reglage ska alltid pausa direkt.
  direction=0;
  drive(dt,axis,speed){
    if(!axis){this.direction=0;this.paused=true;return null}
    const sign=Math.sign(axis);
    if(!this.direction&&!this.paused)this.direction=sign;
    this.paused=false;
    // Integrera bara den del av rörelsen som går åt önskat håll.
    // Samma stoppsträcka vid hög och låg bildfrekvens, utan glid över gränsen.
    const tau=.055,loss=1-this.direction*sign;
    const start=loss>1?Math.min(dt,tau*Math.log(loss)):0;
    const end=Math.exp(-dt/tau);
    this.direction=sign*(1-loss*end);
    const moving=dt-start-tau*loss*(Math.exp(-start/tau)-end);
    return moving>0?this.step(moving,axis,speed):null;
  }
  step(dt,axis,speed){
    if(!axis||speed<=0)return null;
    this.k=Math.max(0,Math.min(1,this.k+axis*speed*dt/1.65));
    if(this.k>=1-1e-10&&axis>0){this.k=1;return true}
    if(this.k<=1e-10&&axis<0){this.k=0;return false}
    return null;
  }
}

// Jämför ljusmönster kring horisonten. Ignorera jämna och tvetydiga motiv.
function patch(a,b,left){
  let best=0,second=0,x=0,y=0;
  for(let dy=-3;dy<=3;dy++)for(let dx=-5;dx<=5;dx++){
    let u=0,v=0,uu=0,vv=0,uv=0;
    for(let j=12;j<24;j++)for(let i=left;i<left+24;i++){
      const p=a[j*64+i],q=b[(j+dy)*64+i+dx];
      u+=p;v+=q;uu+=p*p;vv+=q*q;uv+=p*q;
    }
    const l=uu-u*u/288,r=vv-v*v/288;
    if(Math.min(l,r)<288*25)continue;
    const score=(uv-u*v/288)/Math.sqrt(l*r);
    if(score>best){second=best;best=score;x=dx;y=dy}
    else second=Math.max(second,score);
  }
  return best>.68&&best-second>.025?[x,y]:null;
}
// Kräv stöd från minst två delar av gatubilden. Ett enstaka skyltfönster
// eller en ny ljuskälla får inte styra kameran.
export function match(a,b){
  const votes=[6,20,34].map(i=>patch(a,b,i)).filter(Boolean);
  for(const [x,y] of votes){
    const same=votes.filter(([u,v])=>Math.abs(u-x)<=1&&Math.abs(v-y)<=1);
    if(same.length>=2)return {dx:same.reduce((s,v)=>s+v[0],0)/same.length/64,
      dy:same.reduce((s,v)=>s+v[1],0)/same.length/36,matched:true};
  }
  return {dx:0,dy:0,matched:false};
}
export function offset(a,b){const {dx,dy}=match(a,b);return [dx,dy]}
const samples=new WeakMap();
function sample(img){
  if(samples.has(img))return samples.get(img);
  const c=document.createElement('canvas');c.width=64;c.height=36;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,0,0,64,36);
  const data=ctx.getImageData(0,0,64,36).data;
  const value=analyse(data);
  samples.set(img,value);return value;
}
export function balance(a,b){
  return [0,1,2].map(i=>a&&b?Math.max(-.14,Math.min(.14,(b[i]-a[i])/Math.max(48,(b[i]+a[i])/2))):0);
}
export function align(a,b){
  try{
    const first=sample(a),last=sample(b);
    return compare(first,last,match(first.gray,last.gray));
  }catch{return {matched:false,dx:0,dy:0,tone:[0,0,0]}}
}

// Endast granskade vypar, i fotograferad riktning.
const bridges=new Map([
  ['v22_25','v25_24'],['v64_155','v155_156'],['v142_276','v276_277']
]);
export function middleView(from,to){
  return to&&bridges.get(from)===to?'mid/'+from:null;
}

// En övergång har högst två aktiva lager. Mittbilden är identisk på
// båda sidor om lagerbytet, även när man går bakåt eller stannar.
export function segment(k,middle){
  const half=middle&&k>=.5?1:0;
  return {half,position:middle?k*2-half:k};
}
export function mixAt(p,previous,direction,dt,matched){
  const width=typeof matched==='number'?matched:matched?.11:.075;
  const x=Math.min(1,Math.max(0,(p-.5+width)/(2*width)));
  const target=x*x*(3-2*x);
  if(!direction){
    const nearest=Number(previous>=.5);
    return nearest+(previous-nearest)*Math.exp(-32*dt);
  }
  // Ett återupptaget steg kan aldrig backa över bländningen av sig självt.
  return direction>0?Math.max(previous,target):Math.min(previous,target);
}

// Horisont och gatans försvinningspunkt i respektive granskad vy.
// Koordinaterna är avlästa i en kontaktkarta med 400 × 225 per bild.
const landmarks=new Map([
  ['v22_25',[[219,124],[219,124],[205,125]]],
  ['v64_155',[[216,126],[201,125],[197,125]]],
  ['v142_276',[[218,126],[217,126],[204,126]]]
]);
export function referenceShift(from,half,left,right){
  const pair=landmarks.get(from);
  if(!pair)return null;
  const a=pair[half],b=pair[half+1];
  // Korrigera även för olika utsnitt. En lika stor förskjutning i
  // skärmrummet fördelas mellan de två bilderna.
  return [400,225].map((size,i)=>{
    const l=left[i+2],r=right[i+2];
    return ((b[i]/size-right[i])/r-(a[i]/size-left[i])/l)/(1/l+1/r);
  });
}

// Direktpar avlästa i 360 × 201. Riktningen hör till just dessa två foton.
const direct=new Map([
  ['v142_158:v158_157',[[196,110],[187,111]]],
  ['v36_292:v292_164',[[181,111],[181,110]]],
  ['v296_129:v129_128',[[184,111],[166,107]]]
]);
const uncertain=new Set(['v1038_1036:v1036_1039','v1000_281:v281_129']);
export function registration(from,to,half,middle,measured){
  if(middle&&bridges.get(from)===to)return {type:'reference',from,half};
  const key=from+':'+to;
  if(uncertain.has(key))return null;
  const points=direct.get(key);
  if(points)return {type:'reference',points:points.map(([x,y])=>[x/360,y/201])};
  if(!measured.matched)return null;
  return {type:'auto',points:[[.5,.5],[.5+measured.dx,.5+measured.dy]]};
}

// Vyerna är redan beskurna och panorerade. En korrigering får aldrig
// visa en bildkant. Låt det andra fotot ta återstoden om det finns plats.
export function registerViews(left,right,reg,p){
  if(!reg)return;
  const weight=Math.sin(Math.PI*p)**2;
  const ref=reg.points?null:referenceShift(reg.from,reg.half,left,right);
  for(let i=0;i<2;i++){
    const l=left[i+2],r=right[i+2];
    const gap=ref?ref[i]*(1/l+1/r):
      (reg.points[1][i]-right[i])/r-(reg.points[0][i]-left[i])/l;
    const limit=(i?.016:.029)*(reg.type==='auto'?.68:1);
    const bound=(v,d)=>Math.max(v[i+2]/2-v[i],-limit,Math.min(1-v[i+2]/2-v[i],limit,d));
    const a=bound(left,-gap/(1/l+1/r));
    const b=bound(right,r*(gap+a/l));
    left[i]+=weight*bound(left,l*(b/r-gap));
    right[i]+=weight*b;
  }
}

// Vid paus går bilden till närmaste skarpa foto. Vid omstart utgår vi från
// det synliga fotot och fördelar återstoden över den kvarvarande sträckan.
export class Dissolve{
  update(p,direction,dt,matched){
    const value=this.value??(direction<0?1:0);
    if(!direction){
      this.origin=p;
      this.start=this.value=mixAt(p,value,0,dt,matched);
      this.sign=0;
    }else{
      const sign=Math.sign(direction);
      if(this.sign&&sign!==this.sign){this.origin=this.last;this.start=value;}
      this.sign=sign;
      const width=typeof matched==='number'?matched:matched?.11:.075;
      const t=sign*(p-.5),origin=sign*(this.origin-.5);
      if(this.origin!==undefined&&origin>-width&&origin<width){
        const x=Math.min(1,Math.max(0,(t-origin)/(width-origin)));
        this.value=this.start+(Number(sign>0)-this.start)*x*x*(3-2*x);
      }else this.value=mixAt(p,value,direction,dt,matched);
    }
    this.last=p;
    return this.value;
  }
}

// Samma relativa ändring av utsnittets bredd på båda sidor om en gatugräns.
// Hermitekurvorna går från/till ordinarie utsnitt, utan att förväxla
// förstoring med bildbredd. Begränsa tangenten vid mycket små zoomomfång.
export const seamRate=.06;
export function streetCurve(k,span,range,incoming){
  const t=Math.max(0,Math.min(1,incoming?1-(1-k)/span:k/span));
  const tangent=Math.min(3,seamRate*span/Math.max(range,1e-6));
  return t*t*(3-2*t)+tangent*t*(1-t)*(incoming?-t:1-t);
}

// Släpp under rörelsen. Behåll läge och fart vid släppet, stanna vid målet.
export function finishStreet(k,release){
  if(release==null||k<=release||release>=1)return k;
  const t=(k-release)/(1-release);
  return k+(1-release)*t*t*(1-t);
}

// Xbox: avsätt tid även åt de svåraste paren och varje halva med mellanbild.
// Korta mjuka ändar ger jämnare byte vid låg bildfrekvens än vanlig smoothstep.
function ramp(x){
  const u=Math.min(1,Math.max(0,x)),edge=.18;
  if(u<edge)return u*u/(2*edge*(1-edge));
  if(u>1-edge)return 1-(1-u)**2/(2*edge*(1-edge));
  return (u-edge/2)/(1-edge);
}
export function photoBlend(p,plan,speed,middle){
  const pace=Math.max(.78,Math.min(1.7,speed));
  const span=Math.min(.39,Math.max(plan.width,plan.grade==='D'?.113:.10)*pace*(middle?2:1));
  const x=(p-.5)/(2*span);
  const mix=ramp(.5+x);
  const edge=ramp(.5+x/(plan.grade==='A'?.74:plan.grade==='B'?.56:.40));
  return {mix,detail:edge-mix};
}
