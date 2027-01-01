// Kartans yaw är positiv åt vänster. Blicken anges i skärmbredder åt höger.
export function bearing(listener,source,look=0){
  if(!listener||!source)return null;
  const dx=source.x-listener.x,dz=source.z-listener.z;
  const distance=Math.hypot(dx,dz);
  if(!Number.isFinite(distance)||distance>280||!Number.isFinite(listener.yaw))return null;
  const angle=Math.atan2(dx,-dz)+listener.yaw*Math.PI/180-look*.56;
  return {distance,pan:distance<1?0:.86*Math.sin(angle),behind:distance>=1&&Math.cos(angle)<0};
}

// Två tidiga reflexer. Sena reflexer är svagare och kommer från motsatt sida.
const rooms={
  snow:[.047,.096,.055,1800],
  street:[.036,.084,.19,2800],
  home:[.011,.023,.24,3100],
  stone:[.058,.152,.39,3800],
  water:[.108,.219,.12,2200]
};
export function roomAt(id,zone){
  if(/^(torn|krypt|verk|mall_|kyrk|operan|bibl|vikenpass)/.test(id))return 'stone';
  if(/^(hem_|rum|reception)/.test(id)||zone==='hotel')return 'home';
  if(/^(ih_|orr_|bro_|strand)/.test(id))return 'water';
  return zone==='gata'||zone==='torg'?'street':'snow';
}
export function mix(room,distance,behind){
  const [first,second,reflection,brightness]=rooms[room]||rooms.snow;
  return {first,second,reflection,delay:distance/343,
    level:1/(1+distance*.013),cutoff:brightness*(behind?.52:1)/(1+distance*.006)};
}

export function reflect(ctx,wall,output,m){
  for(const [lag,level,side] of [[m.first,1,-.68],[m.second,.56,.58]]){
    const delay=ctx.createDelay(.3),bounce=ctx.createGain(),ear=ctx.createStereoPanner?.();
    delay.delayTime.value=lag;bounce.gain.value=m.reflection*level;
    wall.connect(delay);delay.connect(bounce);
    if(ear){ear.pan.value=side;bounce.connect(ear);ear.connect(output);}
    else bounce.connect(output);
  }
}

// En enda berättelsesignal i taget. Tider i ljudklockan, inga timerköer vid paus.
export function createScore(ctx,master,environment,tone,nz){
  let active;
  function clear(){
    if(!active)return;
    const t=ctx.currentTime;
    active.output.gain.setTargetAtTime(0,t,.024);
    environment.gain.cancelScheduledValues(t);
    environment.gain.setTargetAtTime(1,t,.28);
    active=null;
  }
  function follow(position){
    if(!active?.tower)return;
    const t=ctx.currentTime;
    if(!position||t>active.until){clear();return;}
    const sound=mix(active.room,position.distance,position.behind);
    active.pan?.pan.setTargetAtTime(position.pan,t,.075);
    active.wall.frequency.setTargetAtTime(sound.cutoff,t,.1);
    active.direct.gain.setTargetAtTime(sound.level,t,.1);
  }
  function play({kind,room='snow',distance=1,pan=0,behind=false,tower=false}){
    clear();
    const m=mix(room,distance,behind),now=ctx.currentTime;
    const output=ctx.createGain(),direct=ctx.createGain(),wall=ctx.createBiquadFilter();
    const stereo=ctx.createStereoPanner?.();
    output.connect(master);
    direct.gain.value=m.level;
    direct.connect(wall);wall.type='lowpass';wall.frequency.value=m.cutoff;wall.Q.value=.45;
    if(stereo){stereo.pan.value=pan;wall.connect(stereo);stereo.connect(output);}
    else wall.connect(output);
    const t=now+(tower?.1:.38)+m.delay;
    active={output,wall,direct,room,pan:stereo,tower,until:t+3.1};
    const bed=environment.gain;
    bed.cancelScheduledValues(now);
    bed.setTargetAtTime(tower?.54:kind==='still'?.015:.075,now,tower?.21:.09);
    bed.setTargetAtTime(1,t+1.55,.65);
    if(kind==='still')return;
    reflect(ctx,wall,output,m);
    function knock(at,pitch,volume){
      nz(at,.056,1070,1.3,.16*volume,direct);
      tone(at,pitch,.17,.082*volume,direct);
      tone(at,pitch*1.72,.092,.03*volume,direct);
    }
    if(kind==='pair'||kind==='third'){
      knock(t,166,1);knock(t+.245,151,.76);
      if(kind==='third')knock(t+1.12,147,.33);
    }else if(kind==='breath'){
      nz(t,.66,770,.85,.14,direct);nz(t+.73,.48,460,.72,.098,direct);
    }else if(kind==='tune'){
      for(const [i,f] of [392,466.16,369.99].entries()){
        tone(t+i*.39,f,.67,.026,direct);tone(t+i*.39,f*2.013,.29,.009,direct);
      }
    }else if(kind==='paper'){
      nz(t,.16,2200,1.1,.155,direct);nz(t+.115,.21,1350,.8,.195,direct);
    }else if(kind==='relay'){
      knock(t,294,.42);nz(t+.07,.74,1280,2,.045,direct);knock(t+.94,240,.3);
    }else if(kind==='chain'){
      // Belastning, två länkar, sedan järnets efterklang. Ingen extra klockringning.
      nz(t,.75,265,2.4,.175,direct);
      for(const [dt,p] of [[.23,1],[.55,.96]]){
        knock(t+dt,116*p,.94);
        for(const [f,v] of [[196,.06],[483,.029],[817,.015]])
          tone(t+dt,f*p,1.54,v,direct);
      }
    }
  }
  return {play,follow,clear};
}
