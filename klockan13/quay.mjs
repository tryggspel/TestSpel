// Uppskattade meter från kamerahöjd 1,65 och bildens flyktpunkt.
// X går mot vattnet, Z längs gatan. Samma mått används i fysiken och renderaren.
export const posts=[3.9,8.4,12.9,17.4,21.9,26.4].map(z=>[2.48,z,.115]);
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export class Walker{
  x=0;z=0;vx=0;vz=0;distance=0;phase=0;side=1;contact=false;
  move(dt,x,z,yaw,run,step){
    const norm=Math.max(1,Math.hypot(x,z)),speed=(run?3.9:1.55)/norm;
    const tx=(x*Math.cos(yaw)+z*Math.sin(yaw))*speed;
    const tz=(z*Math.cos(yaw)-x*Math.sin(yaw))*speed;
    const count=Math.ceil(dt*120);
    this.contact=false;
    for(let i=0;i<count;i++){
      const h=dt/count,f=1-Math.exp(-h*(x||z?9:14));
      this.vx+=(tx-this.vx)*f;this.vz+=(tz-this.vz)*f;
      const ox=this.x,oz=this.z;
      let a=ox+this.vx*h,b=oz+this.vz*h;
      for(const [px,pz,r] of posts){
        const dx=a-px,dz=b-pz,d=Math.hypot(dx,dz),min=r+.31;
        if(d>=min)continue;
        this.contact=true;
        const nx=d?dx/d:1,nz=d?dz/d:0;
        a=px+min*nx;b=pz+min*nz;
        const dot=Math.min(0,nx*this.vx+nz*this.vz);
        this.vx-=dot*nx;this.vz-=dot*nz;
      }
      if(a< -1.24&&b>7.66&&b<9.36){
        if(oz<=7.66){b=7.66;this.vz=0}
        else if(oz>=9.36){b=9.36;this.vz=0}
        else{a=-1.24;this.vx=0}
        this.contact=true;
      }
      this.x=clamp(a,-4,3.05);this.z=clamp(b,0,15);
      if(this.x!==a){this.vx=0;this.contact=true}
      if(this.z!==b){this.vz=0;this.contact=true}
      const ds=Math.hypot(this.x-ox,this.z-oz);
      this.distance+=ds;this.phase+=ds/(run?1.18:.74);
      if(this.phase>=1){this.phase--;this.side*=-1;step(this.side)}
    }
  }
}

// Händelserna har lokalt minne. Att backa över en gräns spelar inte upp dem igen.
export class Night{
  stage=0;elapsed=0;window=0;lamp=0;
  advance(dt,z,sound){
    if(this.stage<3&&z>=[2,6,11][this.stage]){
      this.stage++;this.elapsed=0;
      sound(['chain','steps','bell'][this.stage-1]);
    }
    this.elapsed+=dt;
    this.window+=(Number(this.stage===1)-this.window)*(1-Math.exp(-dt*5));
    this.lamp+=(Number(this.stage===2&&this.elapsed<2)-this.lamp)*(1-Math.exp(-dt*3));
  }
}
