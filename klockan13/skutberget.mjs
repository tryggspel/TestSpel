import {kingPace,kingPose} from './kungsgatan.mjs?v=1910';
const source='v9301_0',end='v9301_4';
const frames=['inner/'+source,'strand/1','strand/2','strand/3','strand/4','inner/'+end];
// Flyktpunkt längs strandkanten. Tider, skogsbryn och snö styrs
// separat så att strandstenen hinner lämna förgrunden före nästa lykta.
const focus=[.567,.56,.47,.435,.423,.425];
const sections=[
  [1.0,.24,.31],
  [1.2,.12,.28],
  [1.4,.32,.34],
  [1.4,.43,.39],
  [1.0,.24,.25]
];
const seconds=sections.reduce((s,p)=>s+p[0],0);
const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function pose(progress,count=frames.length){
  if(count===2)return kingPose(progress,2);
  const k=Math.max(0,Math.min(1,progress));
  let i=0,t=k*seconds;
  while(i<sections.length-1&&t>=sections[i][0])t-=sections[i++][0];
  const [duration,trees,snow]=sections[i],x=k===1?1:t/duration;
  const pan=focus[i]-focus[i+1],center=focus[i]-x*pan;
  const view=p=>[pan*p,trees*p,-3-center,snow*p];
  const blend=ramp(.5+(x-.5)*duration/.95);
  const detail=ramp(.5+(x-.5)*duration/.27)-blend;
  return {i,x,from:view(x),to:view(x-1),blend,detail};
}
export const shore={spans:sections.map(p=>p[0]),source,end,frames,pose,seconds,pace:kingPace,label:'Skutberget · 25 m'};
