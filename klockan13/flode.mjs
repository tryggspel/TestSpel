import {pairs,packed} from './kedjedata.mjs?v=1917';
import {checks,vectors} from './flodesdata.mjs?v=1910';
const starts={v9301_0:0,sk_slalom:5,v22_25:8,v9303_3:13};
export function grid(){
  const data=Uint8Array.from(atob(vectors),c=>c.charCodeAt(0));
  if(data.length!==48*27*2*checks.length)throw Error('Fel antal flödesfält');
  return data;
}
export const chainField=i=>pairs[i]?.[2]>pairs[i]?.[3]?checks.length+i:-1;
export function allFields(){
  const old=grid(),added=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
  if(added.length!==48*27*2*pairs.length)throw Error("Fel på gatans flödesfält");
  const data=new Uint8Array(old.length+added.length);data.set(old);data.set(added,old.length);return data;
}
export function atlas(gl){
  const texture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE5);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,48,27*(checks.length+pairs.length),0,gl.RG,gl.UNSIGNED_BYTE,allFields());
  for(const key of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
  return texture;
}
const ramp=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
// Mät varje övergångs rörelse per sekund. Låt det gemensamma fotot få
// samma hastighet på båda sidor om skarven. Behåll mittprojektionen
// där flödesfältet mättes och rör inte spelets tid eller kollisionsgränser.
export class Rail{
  constructor(trail){
    this.first=starts[trail.source];
    const spans=trail.spans;
    this.joints=[];
    let elapsed=0;
    for(let i=0;i<spans.length-1;i++){
      elapsed+=spans[i];
      const l=spans[i],r=spans[i+1];
      const a=trail.pose((elapsed-l*.5)/trail.seconds).from;
      const b=trail.pose((elapsed+r*.5)/trail.seconds).from;
      const speed=a.map((v,j)=>{
        const u=2*v/l,w=2*b[j]/r;
        return j===2||u*w<=0?0:2*u*w/(u+w);
      });
      this.joints.push({left:speed.map((v,j)=>v*l-2*a[j]),right:speed.map((v,j)=>v*r-2*b[j])});
    }
  }
  apply(pose){
    const {i,x}=pose;
    const edge=x<.5?this.joints[i-1]?.right:this.joints[i]?.left;
    if(edge){
      const t=x<.5?x:x-1;
      const factor=t*(1-ramp(Math.abs(t)/.35));
      for(const j of [0,1,3]){
        pose.from[j]+=edge[j]*factor;
        pose.to[j]+=edge[j]*factor;
      }
    }
    const field=this.first+i;
    const enabled=checks[field]?.[2]>checks[field]?.[3];
    return enabled&&pose.blend>0&&pose.blend<1?field:-1;
  }
}

// En rörelsecykel i referensen har cirka 0,32 pixlars vertikal
// amplitud vid 270 bildpunkters höjd och 0,00124 radianers rullning.
export function stabilize(raw,depth,uphill,strength){
  raw[1]*=1-strength*(.04+depth*.26-(uphill?.06:0));
  raw[2]*=1-strength*(.04+depth*.38);
  return raw;
}
