// Robin söker signalerna på krönet natt 4. Ellen minns liftstugan natt 3.
import {kingPose} from './kungsgatan.mjs?v=1910';
const source='sk_slalom',end='sk_kronet';
const frames=[source,'backe/1','backe/3','backe/4'];
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
function pose(k,count=frames.length){
  if(count===2)return kingPose(k,2);
  const t=Math.max(0,Math.min(1,k))*(frames.length-1);
  const i=Math.min(frames.length-2,Math.floor(t)),x=t-i;
  const [center,left,right,snow]=[
    [.55,.49,.21,.38],[.51,.35,.29,.39],[.5,.25,.23,.31]
  ][i];
  const view=p=>[left*p,right*p,-4-center,snow*p];
  const blend=smooth((x-.21)/.58);
  return {i,x,from:view(x),to:view(x-1),blend,detail:smooth((x-.41)/.18)-blend};
}
export const climb={spans:[3.2,3.2,3.2],source,end,frames,pose,seconds:9.6,label:'Slalombacken',
  pace:(phone,inputs,z,count)=>phone&&count===frames.length&&inputs.size===1&&inputs.has('touch')&&z>0?1.2:1};
export function addHill(nodes){
  const n=nodes[source];
  if(!n||nodes[end])return;
  nodes[end]={id:end,title:'Krönet',zone:n.zone,img:frames.at(-1),
    cam:{...n.cam,x:n.cam.x+32,z:n.cam.z+23,y:n.cam.y+7},
    exits:[{to:source,rel:'back',label:'Till liftstugan'}]};
  n.exits.push({to:end,rel:'ahead',label:'Upp till krönet'});
}
const lines=['”När jag vrider på huvudet för att andas …”','”… håll upp handduken så jag ser var du är.”'];
export const countHints=mask=>(mask&1)+((mask>>1)&1);
export class Signals {
  constructor(mask=0){this.mask=mask&3;this.dwell=0;this.last=-1}
  step(k,moving,dt){
    const i=Math.abs(k-.25)<.115?0:Math.abs(k-.74)<.115?1:-1;
    if(i!==this.last||moving||i<0)this.dwell=0;
    this.last=i;
    if(i>=0&&!moving){
      this.dwell+=dt;
      if(this.dwell>=.45)this.mask|=1<<i;
      if(this.mask&(1<<i))return lines[i];
    }
    const prefix=countHints(this.mask)+'/2 · ';
    if(this.mask===3)return prefix+'Fortsätt till krönet.';
    if(i>=0&&!(this.mask&(1<<i)))return prefix+(moving?'Signal · Släpp spaken här':'Stå kvar …');
    if(k>.855||(!(this.mask&1)&&k>.365))return prefix+'Backa till signalen.';
    return prefix+'Följ liftvajern uppåt.';
  }
}
export function ridgeText(answer){
  return answer==='lift'?'Du håller upp handduken. På skärmen slutar bilden skaka. En pojke vänder huvudet mot stranden. För ett ögonblick står du där Ellen stod.':
    'Du låter handduken ligga. Bilden fortsätter förbi dig längs stranden. I den svarta skärmen speglas två personer. Du står ensam.';
}

// Sista ansatsen från skogsbrynet till stugan. Två befintliga foton.
export const approach={spans:[3.2],source:'v9303_3',end:source,frames:['inner/v9303_3',source],
  label:'Liftstugan',seconds:3.2,pace:()=>1,pose(k){
    const view=p=>[.42*p,.29*p,-4.54,.48*p];
    const blend=smooth((k-.19)/.62);
    return {i:0,x:k,from:view(k),to:view(k-1),blend,detail:smooth((k-.40)/.20)-blend};
  }};
