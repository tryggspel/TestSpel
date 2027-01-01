// Glasets övre vänster/höger hörn, höjd och spröjs. Mått i 800 × 450.
// 1 = kors, 2 = mittpost, -1 = befintlig lampa som slocknar bakom glaset.
const rooms=new Map([
  ['inner/v22_87',[[114.5,66,133.5,74,40,1],[172.5,96,184.5,101,28,1]]],
  ['inner/v22_25',[[158,96,206,110,60,-1],[230,134,258,143,45,-1]]],
  ['inner/v64_155',[[590,161,606,160,29,1],[633,160,649,159,29,1]]],
  ['inner/v142_276',[[237,132,270,129,23,2],[198,137,228,134,22,2]]],
  ['mid/v22_25',[[32,36,121,72,80,-1],[160,101,209,122,52,-1]]],
  ['mid/v142_276',[[111,59,164,50,37,2],[50,68,97,62,38,2]]]
]);
const nodes=['v22_87','v22_25','v64_155','v142_276'];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export function restoreCity(s){
  const old=s.city,city={};
  for(const id of nodes){
    const value=old?.[id];
    if(value===1||value===2)city[id]=value;
  }
  if(s.f?.quayWindow&&!city.v22_87)city.v22_87=1;
  s.city=city;
}
// Beständig nivå per plats. Filmer, tillfälliga bilder, paus och
// omladdning får aldrig i sig räknas som ett nytt besök.
export class City {
  node=null;
  elapsed=0;

  fade=1;
  visit(s,id){
    if(!s.city)restoreCity(s);
    this.node=id;this.elapsed=0;this.fade=1;
    this.fired=false;this.seenFor=this.awayFor=0;
    this.target=nodes.includes(id)?(s.city[id]||0):0;
  }
  // Fönstret får bara växla när spelaren faktiskt har sett det och
  // sedan vänt bort blicken. Använd marginal så att hela rutan är dold.
  watch(s,view,dt,back=false){
    const level=s.city?.[this.node]||0;
    const pane=rooms.get('inner/'+this.node)?.[level];
    if(!pane||s.node!==this.node||this.fired||s.f.unseenRoom)return false;
    const lo=view[0]-view[2]/2,hi=view[0]+view[2]/2;
    const x=pane[0]/800,end=pane[2]/800;
    if(!back&&lo<x&&hi>end)this.seenFor+=dt;
    const hidden=back||hi<x-.02||lo>end+.02;
    this.awayFor=hidden?this.awayFor+dt:0;
    if(this.seenFor<.6||this.awayFor<.4)return false;
    if(level===1&&s.cityLast===this.node&&s.cityNight===s.night)return false;
    this.change(s,level);
    this.fade=1;s.f.unseenRoom=true;
    return true;
  }
  change(s,level){
    this.fired=true;this.fade=0;
    s.city[this.node]=this.target=level+1;
    s.cityLast=this.node;s.cityNight=s.night;
    return {id:this.node,level:this.target};
  }
  tick(s,dt,active,demo=false,hold=false){
    if(!active||this.node!==s.node)return null;
    this.elapsed+=dt;
    this.fade=Math.min(1,this.fade+dt/1.35);
    const id=s.node;
    if(!nodes.includes(id)||this.fired)return null;
    const level=s.city[id]||0;
    if(hold||level===2||this.elapsed<(demo?2.8:5.5+nodes.indexOf(id)*.8))return null;
    // Ny natt eller en annan faktiskt besökt plats låser upp nästa rum.
    if(level===1&&s.cityLast===id&&s.cityNight===s.night)return null;
    return this.change(s,level);
  }
  leave(s,id){
    if(s.cityLast&&s.cityLast!==id)delete s.cityLast;
  }
  uniforms(s,img,out){
    out.fill(0);
    const panes=rooms.get(img);
    if(!panes)return out;
    const id=img.slice(img.indexOf('/')+1),level=s.city?.[id]||0;
    for(let i=0;i<level&&i<panes.length;i++){
      const [x,y,x2,y2,h,type]=panes[i];
      const f=this.node===id&&i===this.target-1?this.fade:1;
      out.set([x,y,x2,y2,h,type,f*f*(3-2*f),0],8*i);
    }
    return out;
  }
}
export function localClimate(n){
  const water=n.zone==='alv'||/Älvgatan|bron|kajen/i.test(n.title||'')||n.img==='inner/v22_87';
  const open=water||n.zone==='park'||n.zone==='torg';
  const phase=(n.cam?.x||0)*.021+(n.cam?.z||0)*.013;
  return {water,exposure:open?1:.59+.12*Math.cos(phase),phase};
}
// Avstånd, sidoläge och väggdämpning för en källa utanför bilden.
export function streetSound(n,look,level=0){
  const water=localClimate(n).water;
  const left=n.img==='inner/v22_87'||n.img==='inner/v22_25'||n.img==='inner/v142_276';
  const side=level?(left?-1:1):water?1:((n.cam?.x||0)>0?-1:1);
  const kind=level?'latch':water?'mooring':'engine';
  return {kind,pan:clamp(side*.62-look*.46,-.95,.95),
    distance:level?14:water?27:52,blocked:!!level||!water};
}
