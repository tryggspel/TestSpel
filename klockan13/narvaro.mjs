import {bearing} from './klang.mjs?v=85';

// Fasta ljudpunkter i samma koordinater som kartan. Konstnärliga placeringar.
// En ton per plats i det befintliga vindbruset, inga nya loopar vid nodbyte.
const points=[
  ['Stora torget',25,15,170,235,1.8],
  ['Älvgatan',-324,76,165,1240,.8],
  ['Mariebergsskogen',-1089,1106,275,1780,1.2],
  ['Orrholmen',-280,1706,250,184,4],
  ['Inre hamn',257,359,250,415,3.8],
  ['Skutberget',-6948,856,280,840,.72]
];
export function listener(a,b,k=0){
  if(!a||!b)return a;
  const delta=(b.yaw-a.yaw+540)%360-180;
  return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,yaw:a.yaw+delta*k};
}
export function localSound(cam,look){
  let best=null;
  for(const [name,x,z,radius,hz,q] of points){
    const source=bearing(cam,{x,z},look);
    if(!source||source.distance>=radius)continue;
    const gain=(1-source.distance/radius)**2*(source.behind?.6:1);
    if(!best||gain>best.gain)best={name,hz,q,gain,pan:source.pan,behind:source.behind};
  }
  return best;
}
export function echoSpace(foot,source,cam,look){
  if(!foot.space)return foot;
  const point=bearing(cam,source,look);
  if(!point)return {...foot,vol:foot.vol*.24};
  return {...foot,vol:foot.vol/(1+point.distance/48),
    space:{...foot.space,pan:Math.max(-.7,Math.min(.7,foot.space.pan+point.pan*.72))}};
}
export class Quiet{
  until=0;last='';next=0;
  allow(kind,t){
    if(t<this.until||kind===this.last&&t<this.next)return false;
    this.last=kind;this.until=t+8;this.next=t+64;return true;
  }
}
// Provrummet placerar lyssnaren en meter söder om källan.
export function audition(name,angle){
  const [,x,z]=points.find(p=>p[0]===name);
  return localSound({x,z:z+1,yaw:-angle},0);
}
