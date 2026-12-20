// Positiv riktning går mot nästa fotografi. Bara aktiv styrning får passera en gräns.
export class Passage {
  k=0;
  step(dt,axis,speed){
    if(!axis||speed<=0)return null;
    this.k=Math.max(0,Math.min(1,this.k+axis*speed*dt/1.65));
    if(this.k>=1-1e-10&&axis>0){this.k=1;return true}
    if(this.k<=1e-10&&axis<0){this.k=0;return false}
    return null;
  }
}

// Jämför ljusmönster kring horisonten. Ignorera jämna och tvetydiga motiv.
export function offset(a,b){
  let best=0,second=0,x=0,y=0;
  for(let dy=-3;dy<=3;dy++)for(let dx=-5;dx<=5;dx++){
    let u=0,v=0,uu=0,vv=0,uv=0;
    for(let j=12;j<24;j++)for(let i=20;i<44;i++){
      const p=a[j*64+i],q=b[(j+dy)*64+i+dx];
      u+=p;v+=q;uu+=p*p;vv+=q*q;uv+=p*q;
    }
    const l=uu-u*u/288,r=vv-v*v/288;
    if(Math.min(l,r)<288*25)continue;
    const score=(uv-u*v/288)/Math.sqrt(l*r);
    if(score>best){second=best;best=score;x=dx;y=dy}
    else second=Math.max(second,score);
  }
  return best>.68&&best-second>.025?[x/64,y/36]:[0,0];
}
export function align(a,b){
  try{
    const c=document.createElement('canvas');c.width=64;c.height=36;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    function sample(img){
      ctx.drawImage(img,0,0,64,36);
      const data=ctx.getImageData(0,0,64,36).data;
      return Uint8Array.from({length:64*36},(_,i)=>
        (data[4*i]+2*data[4*i+1]+data[4*i+2])/4);
    }
    return offset(sample(a),sample(b));
  }catch{return [0,0]}
}
