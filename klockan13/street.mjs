// Rörelse i en fotograferad vy. Måtten är relativa, inte inmätta meter.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export class Street {
  constructor(){this.inputs=new Map();this.reset()}
  reset(){this.x=this.z=0;this.blocked=false;this.stop()}
  stop(){this.inputs.clear();this.turning=false;this.vx=this.vz=0}
  input(key,value){
    if(value)this.inputs.set(key,value);
    else this.inputs.delete(key);
    if(!this.inputs.size)this.blocked=false;
  }
  axis(){
    let x=0,z=0;
    for(const v of this.inputs.values()){
      x+=v.x??(v.dir==='right'?1:v.dir==='left'?-1:0);
      z+=v.z??(v.dir==='ahead'?1:v.dir==='back'?-1:0);
    }
    const length=Math.hypot(x,z);
    if(!length)return [0,0,0];
    return [x/length,z/length,Math.min(1,length)];
  }
  advance(dt,axis,speed,brake,grip=1){
    const [x,z,power]=axis;
    // Integrera riktningsändringen i korta delsteg. Begränsa kraften i båda
    // axlarna tillsammans så att en tvärvändning passerar genom stillastående.
    const count=Math.max(1,Math.ceil(dt*120)),h=dt/count;
    let distance=0;
    for(let i=0;i<count;i++){
      const vx=this.vx,vz=this.vz,old=Math.hypot(vx,vz);
      const tx=power?x*speed:0,tz=power?z*speed:0;
      const change=Math.hypot(tx-vx,tz-vz);
      // Rak acceleration är redan integrerad i Movement. Släpp bromsar
      // exakt till noll, även om stoppet infaller mitt i en bildruta.
      if(power&&old&&vx*x+vz*z<old*.99999)this.turning=true;
      const direct=power&&!this.turning;
      const rate=brake*grip*(power?1.9:1);
      const duration=direct?0:Math.min(h,change/rate);
      const fraction=direct||change<=rate*h?1:rate*h/change;
      if(fraction===1)this.turning=false;
      this.vx=fraction===1?tx:vx+(tx-vx)*fraction;
      this.vz=fraction===1?tz:vz+(tz-vz)*fraction;
      const dx=this.vx*h+(vx-this.vx)*duration*.5;
      const dz=this.vz*h+(vz-this.vz)*duration*.5;
      const ox=this.x,oz=this.z;
      this.x=clamp(ox+dx,-.85,.85);
      this.z=clamp(oz+dz,-.42,1.65);
      if(this.x!==ox+dx)this.vx=0;
      if(this.z!==oz+dz)this.vz=0;
      distance+=Math.hypot(this.x-ox,this.z-oz);
    }
    const exit=this.z>=1.65&&z>.5&&!this.blocked;
    if(exit)this.blocked=true;
    if(this.z<1.6)this.blocked=false;
    return {exit,distance,moving:distance>1e-6};
  }
}

// En gemensam geometri för gatubilden och dess klickpunkter.
const X=128,Y=72;
export function grid(){
  const indices=new Uint16Array(X*Y*6);
  let i=0;
  for(let y=0;y<Y;y++)for(let x=0;x<X;x++){
    const a=y*(X+1)+x,b=a+X+1;
    indices.set([a,b,a+1,a+1,b,b+1],i);i+=6;
  }
  return indices;
}
export function geometry(pixels){
  const vertices=new Float32Array((X+1)*(Y+1)*3);
  for(let y=0;y<=Y;y++)for(let x=0;x<=X;x++){
    const u=x/X,v=y/Y;
    // Lås ytterkanten för att aldrig exponera ytor utanför fotografiet.
    const edge=clamp(Math.min(u,1-u,v,1-v)*9,0,1);
    let sum=0;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)
      sum+=pixels[4*(clamp(y+j,0,Y)*(X+1)+clamp(x+i,0,X))];
    // Mindre sidodrag på fasader och vertikala kanter nära horisonten.
    const ground=clamp((v-.52)*4,0,1);
    // Förankra fjärran fasader och låt nära snö röra sig mer.
    const d=sum/(9*255);
    const inverseDepth=edge*(.035+.965*d*(.67+.33*d))*(.66+.34*ground);
    vertices.set([u,v,inverseDepth],3*(y*(X+1)+x));
  }
  // Begränsa djupsprång mellan grannar. Annars kan en stolpe framför
  // en avlägsen fasad vika trianglar över varandra vid ett sidsteg.
  const row=3*(X+1),limit=.029;
  for(let k=2;k<vertices.length;k+=3){
    if(k>2)vertices[k]=Math.min(vertices[k],vertices[k-3]+limit);
    if(k>=row)vertices[k]=Math.min(vertices[k],vertices[k-row]+limit);
  }
  for(let k=vertices.length-1;k>=2;k-=3){
    if(k+3<vertices.length)vertices[k]=Math.min(vertices[k],vertices[k+3]+limit);
    if(k+row<vertices.length)vertices[k]=Math.min(vertices[k],vertices[k+row]+limit);
  }
  return vertices;
}
export function projectPoint(data,u,v,x,z){
  if(u<0||v<0||u>1||v>1)return [u,v];
  const i=Math.min(X-1,Math.floor(u*X)),j=Math.min(Y-1,Math.floor(v*Y));
  const a=u*X-i,b=v*Y-j,k=3*(j*(X+1)+i)+2;
  const tl=data[k],tr=data[k+3],bl=data[k+3*(X+1)],br=data[k+3*(X+2)];
  const d=a+b<=1 ? tl*(1-a-b)+tr*a+bl*b : br*(a+b-1)+tr*(1-b)+bl*(1-a);
  const w=1-z*d;
  return [.5+(u-.5-x*d)/w,.5+(v-.5)/w];
}

export const vertexShader=`#version 300 es
in vec3 p;
uniform vec2 offsetXZ;
uniform vec4 V0;
uniform bool street;
out vec2 sourceScreen;
void main(){
  sourceScreen=vec2(0.);
  if(!street){gl_Position=vec4(p.xy,0.,1.);return;}
  // Homogen projektion av triangeln efter kamerans förflyttning.
  float w=1.-offsetXZ.y*p.z;
  vec2 q=p.xy-.5-vec2(offsetXZ.x*p.z,0.)+(.5-V0.xy)*w;
  gl_Position=vec4(q*vec2(2.,-2.)/V0.zw,0.,w);
  sourceScreen=.5+(p.xy-V0.xy)/V0.zw;
}`;

export function createMesh(gl,location){
  const vao=gl.createVertexArray(),buffer=gl.createBuffer(),indices=grid();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  let current=null,data=null,dx=0,dz=0;
  return {
    project(u,v){return data&&(dx||dz)?projectPoint(data,u,v,dx,dz):[u,v]},
    draw(U,img,x,z){
      if(img&&current!==img){
        current=img;data=null;
        try{
          const c=document.createElement('canvas');
          c.width=X+1;c.height=Y+1;
          const ctx=c.getContext('2d');
          ctx.drawImage(img,0,0,c.width,c.height);
          data=geometry(ctx.getImageData(0,0,c.width,c.height).data);
          gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
          gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
        }catch(e){console.warn('Djupnät saknas',e)}
      }
      const active=!!(img&&data&&(x||z));
      dx=active?x*.032:0;dz=active?z*.078:0;
      gl.uniform1i(U.street,active?1:0);
      if(!active){gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return}
      gl.uniform2f(U.offsetXZ,dx,dz);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      gl.bindVertexArray(null);
    }
  };
}
