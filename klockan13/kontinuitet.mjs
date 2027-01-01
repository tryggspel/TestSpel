import {reviewed} from './bildval.mjs?v=13';
// Små, lokala bildprov. Mät struktur separat från ljus så att en varm
// gatlykta inte ensam får ett i övrigt stabilt foto att byta klass.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function analyse(bytes){
  const gray=new Uint8Array(64*36),rgb=[0,0,0],snow=[0,0,0];
  let n=0,s=0,sky=0,sum=0,sq=0,edge=0;
  for(let i=0;i<gray.length;i++){
    const y=gray[i]=(bytes[4*i]+2*bytes[4*i+1]+bytes[4*i+2])/4;
    if(i<64*7)sky+=y;
    if(i%64)edge+=Math.abs(y-gray[i-1]);
    sum+=y;sq+=y*y;
    if(y<18||y>212)continue;
    const ground=i>=64*25&&y>65;
    for(let c=0;c<3;c++){
      rgb[c]+=bytes[4*i+c];
      if(ground)snow[c]+=bytes[4*i+c];
    }
    n++;if(ground)s++;
  }
  const light=sum/gray.length;
  return {gray,light,sky:sky/448,edge:edge/gray.length,
    contrast:Math.sqrt(Math.max(0,sq/gray.length-light**2)),
    rgb:n>256?rgb.map((v,i)=>s>90?.78*v/n+.22*snow[i]/s:v/n):null};
}
export function compare(a,b,match){
  const dx=Math.round(match.dx*64),dy=Math.round(match.dy*36);
  const delta=clamp(b.light-a.light,-22,22);
  let error=0,worst=0;
  // Separata fält för fasader, mitten och snö. Avvikelser flaggas för
  // granskning, algoritmen identifierar inte enskilda byggnader.
  for(let y=6;y<30;y+=8)for(let x=8;x<56;x+=12){
    let block=0;
    for(let j=y;j<y+8;j++)for(let i=x;i<x+12;i++)
      block+=Math.abs(a.gray[j*64+i]+delta-b.gray[(j+dy)*64+i+dx]);
    error+=block/96;worst=Math.max(worst,block/96);
  }
  const rgb=a.rgb&&b.rgb?a.rgb.map((v,i)=>clamp((b.rgb[i]-v)/Math.max(48,(b.rgb[i]+v)/2),-.23,.23)):[0,0,0];
  const contrast=clamp((b.contrast-a.contrast)/Math.max(30,a.contrast,b.contrast),-.12,.12);
  return {...match,error:error/12,worst,light:b.light-a.light,sky:b.sky-a.sky,
    contrast,detail:Math.min(a.edge,b.edge),tone:rgb};
}
const review=new Set(['v142_158:v158_157','v1038_1036:v1036_1039','v1000_281:v281_129']);
export function flagged(from,to){return review.has(from+':'+to)}
export function profile(pair,from,to,reference=false){
  const manual=flagged(from,to);
  const risk=pair.error+.18*pair.worst+.12*Math.abs(pair.sky);
  let grade='C';
  if(manual||pair.detail<1||risk>49||Math.abs(pair.light)>52)grade='D';
  else if(pair.matched&&risk<22&&Math.abs(pair.light)<18)grade='A';
  else if((pair.matched||reference)&&risk<39||risk<27&&Math.abs(pair.light)<25)grade='B';
  const factor=Number.isFinite(risk)?clamp((32-risk)/180,-.065,.065):0;
  const width={A:.105,B:.071,C:.046,D:.031}[grade]*(1+factor);
  const zoom={A:1.18,B:1.14,C:1.10,D:1.065}[grade]+factor*.16;
  const view=reviewed.get(from+':'+to);
  if(!view)return {grade,width,zoom,manual};
  // Behåll riktningen och korta ned dubbla kanter. Undvik att öka
  // förstoringen när fotografiet redan byter kamerariktning.
  const type=view.type;
  const scale={turn:.34,object:.62,open:.55,light:.84,line:1}[type];
  const duration={turn:.85,object:.82,open:.95,light:1.04,line:1}[type];
  return {grade:view.grade,manual,type,angle:view.angle,
    width:Math.max(.024,width*duration),zoom:1+(zoom-1)*scale,scale};

}
// Begränsa kompensationen vid stora skillnader. Noll på båda ändbilderna.
export function correction(pair,p,mix,type){
  const inset=type==='light'||type==='open'?0:.06;
  const x=clamp((p-inset)/(1-2*inset),0,1),k=x*x*(3-2*x)-mix;
  return [...pair.tone.map(v=>v*k),k*(pair.contrast||0)];
}

export function footing(node,grip=1){
  const title=node?.title||'';
  if(/trapp/i.test(title))return 'stairs';
  if(/bryggan|träbrygga/i.test(title))return 'wood';
  if(/^(mall|hotel|ol)$/.test(node?.zone))return 'inside';
  if(grip<.94)return 'ice';
  if(/^(alv|park)$/.test(node?.zone))return 'powder';
  if(/slask/i.test(title))return 'slush';
  return 'packed';
}
const materials={
  packed:[1,1,1], powder:[1,1,.84], ice:[.86,1.14,.55],
  wood:[.96,1.04,.85], stairs:[.76,1.22,1.09], inside:[.93,1.08,.72],slush:[.87,1.07,.91]
};
export class Stride{
  pace=1;cadence=1;lift=1;weight=0;kind='packed';
  update(dt,node,grip){
    this.kind=footing(node,grip);
    const [pace,cadence,lift]=materials[this.kind],a=1-Math.exp(-dt*8);
    this.pace+=(pace-this.pace)*a;
    this.cadence+=(cadence-this.cadence)*a;
    this.lift+=(lift-this.lift)*a;
  }
  pose(dt,phase,amplitude,run){
    // Kroppens tyngd följer foten ett ögonblick senare än blicken.
    this.weight+=(Math.sin(phase)*amplitude-this.weight)*(1-Math.exp(-dt*12));
    return [this.weight*.0018,amplitude*Math.cos(phase*2)*.00185*this.lift/(1+.24*run),this.weight*.0025];
  }
}
