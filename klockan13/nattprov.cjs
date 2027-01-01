// Injiceras endast av release-smoke.cjs. Kör med motorns egna vägval och dörrvillkor.
// Simulerar lösta uppdrag, inte användarens inmatning eller filmtid.
module.exports=function nattprov(pre,until){
  const before=S,walked=[],minutes=[],errors=[];
  const starting=ELLEN?780:0;
  S={...blank(),node:START,t:starting};
  const move=(to,why)=>{
    if(!to||S.node===to)return;
    const start=S.t;let path=routeTo(to);
    if(!path){errors.push([S.night,S.node,to,why]);return}
    const nodes=W0.nodes;
    while(path.length>=3&&INDOOR(nodes[S.node].zone)){
      const next=path.shift();
      S.t+=STEP_S*travelSteps(nodes[S.node].cam,nodes[next].cam,false);
      S.node=next;
    }
    const fly=path.some((x,i)=>nodes[i?path[i-1]:S.node].exits.some(e=>e.fly&&e.to===x));
    const film=path.length>=3&&!INDOOR(nodes[S.node].zone);
    const first=!fly&&path.length>=SKY_MIN&&path.slice(0,pre).every(x=>/^v\d/.test(x)&&/^inner\//.test(nodeImg(x)))?pre:0;
    const stops=film?[...path.slice(0,first),to]:path;
    for(const [i,x] of stops.entries()){
      const a=nodes[S.node],b=nodes[x];
      S.t+=STEP_S*travelSteps(a.cam,b.cam,(film&&i===first)||a.exits.some(e=>e.to===x&&e.fly));
      S.node=x;
    }
    walked[S.night-1]=(walked[S.night-1]||0)+(S.t-start)/60;
  };
  function alarm(){
    S.t=Math.max(S.t,GAS[S.night].at);
    S.f.gas=S.t;
    move(GAS_GOAL(S).node,'larm');
    if(S.night===4){S.f.vlog=1;move(GAS_GOAL(S).node,'ventiler');S.k.verk1=1}
    S.f.gasOk=1;
  }
  try{
    for(const step of STEPS){
      const end=/^ett/.test(step.id);
      if(GAS[S.night]&&!S.f.gasOk&&(end||S.t>=GAS[S.night].at||step.id==='verk1'))alarm();
      if(end){
        minutes.push(S.t/60);
        S.night++;S.t=starting;S.node=START;S.f={};continue;
      }
      if(step.done(S))continue;
      move(step.node,step.id);
      if(until===step.id)return JSON.parse(JSON.stringify(S));
      if(step.id==='e_bakom'&&!spotsAt(S.node).some(x=>x.id==='bakom'&&x.when(S)))errors.push('låst bänk');
      if(!ELLEN)S.t=Math.max(S.t,({spegling:2700,kiosk:2520,g1:1200,g2:1980,g3:2460})[step.id]||0);
      if(step.scene){
        if(STEPS[stage(S)]!==step)errors.push([step.id,'föregående mål',STEPS[stage(S)]?.id]);
        const spot=spotsAt(S.node).find(x=>x.id===step.id);
        if(!spot)errors.push([step.id,'saknar handling']);
        if(step.scene.hill){
          move(climb.end,'slalombacken');
          S.k.liftBits=3;S.k.liftVal='lift';
        }
        const ride=step.scene.ride;
        if(ride){
          S.t+=({buss:BUSS_TID,is:IS_TID,farja:FARJA_TID})[ride.kind];
          S.node=ride.to;
        }
      }
      S.k[step.id]=1;
      const flag=({hem:'fonster',ida:'imma',imma:'skrev',logg:'fallvagg',fall:'vagg',sangimma:'sangskriven',ansikten:'q_ansikten',hall:'hallord',sista:'slut',e_sista:'slut'})[step.id];
      if(flag)S.k[flag]=1;
    }
    minutes.push(S.t/60);
    return {minutes,errors,walked};
  }finally{S=before}
};
