// Granskade foton i faktisk perspektivordning. Distansen i gatunätet
// är 35,9 m. Kameralägena mellan ändpunkterna är konstnärliga.
export const kingSource='v22_25',kingEnd='v25_24';
export const kingFrames=['inner/'+kingSource,'kung/16','kung/15','mid/v22_25','kung/8','inner/'+kingEnd];
// Relativ förflyttning i respektive fasad och vägplan. Anpassad efter
// valvbågar, vägglyktor och snöspår. Tätare lägen kring mittbilden.
const sections=[
  [1.50,.15,.025,.21],
  [2.05,.31,.035,.28],
  [ .85,.055,.022,.09],
  [2.75,.43,.115,.36],
  [2.85,.44,.145,.38]
];
export const kingSpans=sections.map(p=>p[0]);
export const kingSeconds=sections.reduce((s,p)=>s+p[0],0);
const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function kingPose(progress,count=kingFrames.length){
  const k=Math.max(0,Math.min(progress,1));
  if(count===2)return {i:0,from:[0,0,.35,0],to:[0,0,.35,0],blend:ramp((k-.28)/.44),detail:0};
  let i=0,t=k*kingSeconds;
  while(i<sections.length-1&&t>=sections[i][0])t-=sections[i++][0];
  const [duration,left,right,ground]=sections[i],x=k===1?1:t/duration;
  const view=p=>[left*p,right*p,-2,ground*p];
  const blend=ramp(.5+(x-.5)*duration/Math.min(.96*duration,1.22));
  const detail=ramp(.5+(x-.5)*duration/.38)-blend;
  return {i,x,from:view(x),to:view(x-1),blend,detail};
}

// När spaken släpps ska spelaren inte bli stående med dubbla konturer.
// Behåll perspektiv och plats. Låt bara exponeringen gå klart på 0,14 s.
export class RestFocus {
  strength=0;
  endpoint=0;
  apply(pose,moving,dt){
    if(!moving&&this.strength===0)this.endpoint=pose.blend>=.5?1:0;
    this.strength=Math.min(1,Math.max(0,this.strength+(moving?-1:1)*dt/.14));
    const weight=ramp(this.strength);
    return {mix:pose.blend+(this.endpoint-pose.blend)*weight,detail:pose.detail*(1-weight)};
  }
}

// Behåll samma dödzon och precision vid små utslag. Ändra bara
// framåtfarten med ensam pekspak i den fullständiga iPhone-passagen.
export function kingPace(iphone,inputs,z,count){
  return iphone&&count===kingFrames.length&&z>0&&inputs.size===1&&inputs.has('touch')?1.2:1;
}
