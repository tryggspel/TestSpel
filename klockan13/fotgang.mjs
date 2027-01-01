// Gränser i kartan. Bara faktisk gång längs en gata får löpa vidare.
export function walkable(edge,nodes,source){
  if(!edge||edge.rel!=='ahead'||edge.turn||edge.fly||edge.door||edge.enter||
    edge.paths?.length||edge.path||!/^v\d/.test(edge.to))return false;
  const to=nodes[edge.to];
  if(!to||!Number.isFinite(to.cam?.yaw)||!Number.isFinite(nodes[source]?.cam?.yaw))return false;
  return Math.abs((to.cam.yaw-nodes[source].cam.yaw+540)%360-180)<135;
}
export function pacePose(phase){
  // Förflyttning hos vägbanan och avlägsna motiv har gemensam nollpunkt.
  return {zoom:Math.exp(.089*phase),depth:.235*phase};
}
export function cityDuration(middle){return middle?2.16:1.72}

// Små förflyttningar av fingertoppen ska varken vända eller starta gången.
export function roadIntent(dx,dy,previous='ahead'){
  if(Math.abs(dx)>Math.max(28,Math.abs(dy)*1.3))return 'look';
  if(dy>=41||previous==='back'&&dy>31)return 'back';
  if(dy>19)return 'pause';
  if(dy< -55||previous==='run'&&dy< -39)return 'run';
  return 'ahead';
}

// Manuellt verifierade bakåtkliv i råbilderna. Låt marken passera
// i vanlig takt men minska den extra skillnaden i bildskala vid bytet.
const receding=new Set(['v7_6:v6_5','v140_108:v108_240','v99_269:v269_270']);
export function streetPose(phase,from,to){
  const pose=pacePose(phase);
  if(receding.has(from+':'+to))pose.zoom=Math.exp(.012*phase);
  return pose;
}
