// Granskade silhuetter i ett gemensamt 480 × 270-plan. Mitt på
// nederkanten, höjd och bredd. Delvis skymda objekt får ligga utanför.
// Samma mått gäller mobil och dator oberoende av källfilens pixelantal.
const lamp=(x,y,h,w=16)=>[1,x,y,h,w];
const rock=(x,y,h,w)=>[2,x,y,h,w];
const lift=(x,y,h,w)=>[3,x,y,h,w];
const hut=(x,y,h,w)=>[4,x,y,h,w];
const trunk=(x,y,h,w)=>[5,x,y,h,w];
export const views={
 'inner/v9301_0':[lamp(404,154,98),rock(210,195,26,38),lamp(352,141,46,9)],
 'strand/1':[rock(155,226,38,61),lamp(355,142,50,10),lamp(420,161,120)],
 'strand/2':[lamp(331,165,120),lamp(293,145,50,10),rock(49,239,41,71),trunk(438,173,195,18)],
 'strand/3':[lamp(367,165,126,25),lamp(286,146,52,10)],
 'strand/4':[lamp(314,148,63,12),lamp(414,194,202,26)],
 'inner/v9301_4':[lamp(326,152,80,16)],
 'inner/v9303_3':[hut(224,158,18,24),lift(231,151,29,17),lamp(289,139,38,9)],
 sk_slalom:[lift(168,167,73,37),lamp(276,148,54,13),hut(134,193,62,81)],
 'backe/1':[hut(20,240,136,208),lift(121,188,130,59),lamp(279,146,54,13)],
 'backe/3':[lamp(291,155,75,15),lift(90,226,192,87)],
 'backe/4':[lift(93,177,76,45),lamp(375,185,115,22)]
};
// Förväntad sidoförflyttning hos fjärrpunkter när kameran svänger.
const pan={'strand/1':-61,'strand/2':-6,'strand/3':20,'backe/3':28};
export function match(a,b,turn=0){
  // Minimera sammanlagd kostnad, inklusive möjligheten att avstå.
  // Dessa korta listor innehåller högst tre kandidater per bild.
  let best=Infinity,solution=[];
  function search(i,cost,pairs,used){
    if(cost>=best)return;
    if(i===a.length){best=cost;solution=pairs;return}
    const p=a[i];
    for(let j=0;j<b.length;j++){
      const q=b[j],growth=q[3]/p[3];
      if(used&(1<<j)||p[0]!==q[0]||growth<.94||growth>3.6)continue;
      const aspect=Math.abs(Math.log(q[4]/p[4]/growth));
      const drift=Math.abs(q[1]-p[1]-turn);
      const vertical=Math.abs(q[2]-p[2]);
      if(aspect>.56||drift>132||vertical>65)continue;
      const score=drift/140+vertical/120+aspect*.6+Math.log(growth)*.38;
      search(i+1,cost+score,[...pairs,[p,q]],used|(1<<j));
    }
    search(i+1,cost+2,pairs,used);
  }
  search(0,0,[],0);
  return solution;
}
export function tracks(from,to,images){
  if(!views[from]||!views[to])return [];
  const refine=name=>views[name].map(b=>locate(b,images?.get(name)));
  const pairs=match(refine(from),refine(to),pan[from]);
  for(const pair of pairs)if(pair[1][3]<pair[0][3])pair[1]=[...pair[1].slice(0,3),pair[0][3],pair[1][4]];
  // Nära objekt som passerar bildkanten får en virtuell slutposition.
  // En stolpe längre bort ska aldrig vara en krympt version av den första.
  if(from==='strand/4')pairs.push([views[from][1],lamp(548,252,313,39)]);
  if(from==='strand/2'){
    pairs.push([views[from][2],rock(-74,286,62,104)]);
    pairs.push([views[from][3],trunk(526,199,254,24)]);
  }
  if(from==='backe/1')pairs.push([views[from][0],hut(-168,308,210,312)]);
  if(from==='backe/3')pairs.push([views[from][1],lift(-75,284,305,135)]);
  return pairs;
}
// Rörelse längs en rät linje i djupled. Det relativa bildmåttet
// är omvänt proportionellt mot avståndet till kameran.
export function project(a,b,x,out=[],n=0){
  const t=Math.max(0,Math.min(1,x));
  const size=1/((1-t)/a[3]+t/b[3]),k=t*size/b[3];
  out[n]=a[1]+(b[1]-a[1])*k;out[n+1]=a[2]+(b[2]-a[2])*k;out[n+2]=size;
  if(out instanceof Float32Array)out[n+3]=a[0];
  return out;
}
export class Planes{
  constructor(names,images){
    this.list=names.slice(1).map((name,i)=>{
      const pairs=tracks(names[i],name,images);
      const left=new Float32Array(16),right=new Float32Array(16);
      pairs.forEach(([a,b],j)=>{
        left.set(a.slice(1),4*j);right.set(b.slice(1),4*j);
        if(b[1]<0||b[1]>480)right[4*j+3]=0;
      });
      return {pairs,left,right};
    });
    this.dest=new Float32Array(16);
  }
  update(i,t){
    const {pairs,left,right}=this.list[i];
    this.a=left;this.b=right;this.count=pairs.length;
    for(let j=0;j<this.count;j++){
      const [a,b]=pairs[j];
      project(a,b,t,this.dest,j*4);
    }
  }
}

// Bildfönster markeras en gång i views. Sök sedan lampans faktiska kärna
// i levererad bild. Avstå vid klippning, svag signal eller stor avvikelse.
export function locate(box,pixels){
  const [type,x,y,h,w]=box;
  if(type!==1||!pixels||y-h<5)return box;
  let sum=0,sy=0;
  for(let j=y-h-4;j<=y-h+6;j++)for(let i=x-w;i<=x+2;i++){
    const n=(j*480+i)*4;
    const weight=Math.max(0,Math.min(pixels[n]-225,pixels[n+1]-167,pixels[n+2]-84));
    sum+=weight;sy+=weight*j;
  }
  if(sum<28)return box;
  const delta=sy/sum-(y-h);
  return [type,x,y,h-Math.max(-2,Math.min(2,delta)),w];
}
export function readPhoto(name,img){
  if(!views[name]||!img)return;
  try{
    const c=document.createElement('canvas');c.width=480;c.height=270;
    const g=c.getContext('2d');g.drawImage(img,0,0,480,270);
    return g.getImageData(0,0,480,270).data;
  }catch{return}
}
