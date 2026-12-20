// Vinterutrustning. Alla mått tillhör förstapersonsvyn.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// Svarvade profiler för ärm, fingerleder, handlov och ficklampans metallhölje.
export function model(grip){
  const vertices=[],indices=[];
  function tube(a,b,profile,color,mat=0,flat=1,n=20){
    const axis=unit(b.map((v,i)=>v-a[i]));
    const side=unit(cross(axis,Math.abs(axis[2])>.98?[0,1,0]:[0,0,1]));
    const top=cross(side,axis);
    for(let i=0;i<profile.length;i++){
      const [t,r]=profile[i],center=mix(a,b,t);
      for(let j=0;j<n;j++){
        const angle=j*Math.PI*2/n,c=Math.cos(angle),s=Math.sin(angle);
        const point=center.map((v,k)=>v+r*(side[k]*c+flat*top[k]*s));
        const prev=profile[Math.max(0,i-1)],next=profile[Math.min(profile.length-1,i+1)];
        const slope=(next[1]-prev[1])/Math.max(.001,(next[0]-prev[0])*Math.hypot(...b.map((v,k)=>v-a[k])));
        const normal=unit(axis.map((v,k)=>side[k]*c+top[k]*s/flat-v*slope));
        const id=vertices.length/10;
        vertices.push(...point,...normal,...color,mat);
        if(i){const h=j+1===n?id-n+1:id+1;indices.push(id-n,id,h,h,h-n,id-n)}
      }
    }
  }
  const leather=[.115,.127,.146],knit=[.14,.164,.18],coat=[.14,.195,.213];
  function oval(a,b,r,color=leather,flat=.87,mat=0){
    tube(a,b,Array.from({length:15},(_,i)=>[(1-Math.cos(i*Math.PI/14))*.5,r*Math.sin(i*Math.PI/14)]),color,mat,flat);
  }
  const wrist=[.23,-.19,.08],arm=grip?[1.43,-1.55,.61]:[1.13,-1.18,1.51];
  tube(arm,wrist,[[0,.54],[.31,.53],[.44,.48],[.5,.51],[.54,.46],[.63,.43],[.69,.47],[.74,.44],[.77,.4],[.8,.43],[.91,.4],[.93,.36],[.94,.39],[.99,.38],[1,0]],coat,1);
  tube(arm,wrist,[[.75,.41],[.76,.443],[.79,.44],[.8,.415]],[.29,.34,.33],1);
  tube(arm,wrist,[[.88,.41],[.89,.415],[.94,.41],[.95,.36]],[.075,.09,.105],0);
  tube([.39,-.35,.24],[.085,-.04,-.085],[[0,.32],[.1,.35],[.25,.33],[.87,.31],[1,.28]],knit,2);
  if(grip){
    oval([.43,-.35,.04],[-.27,.26,-.04],.346,leather,.7);
    const a=[.29,-.21,.17],b=[-.74,.77,-1.12],metal=[.085,.106,.12];
    tube(a,b,[[0,0],[.001,.164],[.014,.18],[.055,.18],[.06,.165],[.54,.164],[.57,.196],[.62,.2],[.74,.277],[.97,.28],[1,.265],[1,0]],metal,3,1,36);
    function band(t,r,w,color=metal){
      tube(a,b,[[t,r-.02],[t+.003,r],[t+w,r],[t+w+.003,r-.02]],color,3,1,36);
    }
    for(let i=0;i<5;i++)band(.61+i*.027,.225+i*.014,.012);
    band(.774,.283,.026,[.59,.316,.102]);
    band(.945,.29,.028,[.21,.26,.27]);
    band(.981,.275,.014,[.94,.8,.55]);
    // Fingrarna sluter sig kring greppet. Tummen vilar över strömbrytaren.
    for(let j=0;j<4;j++){
      const x=.23-j*.094,y=-.16+j*.094;
      oval([x+.22,y+.07,-.21-j*.085],[x+.09,y+.22,.15-j*.074],.098,knit);
    }
    oval([.21,-.19,.235],[-.15,.284,.145],.137,leather);
    oval([-.064,.174,.165],[-.30,.365,-.025],.118,knit);
    oval([-.075,.047,.224],[-.192,.249,.195],.069,[.077,.084,.093],.48);
  }else{
    // Lätt sluten löphand. Handryggen utåt, tummen överst, fingrarna inåt.
    oval([.33,-.28,.15],[-.14,.21,-.65],.30,leather,.87);
    for(let j=0;j<4;j++){
      const y=.303-j*.126,x=-.061+j*.025,z=-.48+.034*j;
      const knuckle=[x-.09,y,z-.15];
      oval([.125,y-.18,-.21],knuckle,.095,knit);
      oval([x,y-.018,z-.056],[x-.29,y-.04,z-.052],.091,leather);
      oval([x-.238,y-.03,z-.103],[x-.26,y-.127,z+.135],.074,knit);
    }
    oval([.086,.072,-.017],[-.24,.272,-.347],.13,leather);
    oval([-.165,.239,-.253],[-.365,.174,-.492],.107,knit);
  }
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};
}

const vertex=`#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 fabric;
layout(location=3) in float kind;
uniform vec4 pose;
uniform vec3 view;
out vec3 N,C,P;
flat out int M;
void main(){
  float a=pose.z;
  mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec3 q=p;
  q.xz=mat2(cos(view.z),sin(view.z),-sin(view.z),cos(view.z))*q.xz;
  float w=1.-q.z*.19;
  vec2 scale=vec2(view.y,1.)*pose.w;
  gl_Position=vec4(pose.xy*w+scale*(r*q.xy),-q.z*.35,w);
  vec3 norm=normal;
  norm.xz=mat2(cos(view.z),sin(view.z),-sin(view.z),cos(view.z))*norm.xz;
  N=vec3(r*norm.xy,norm.z);
  N.x*=sign(view.y);
  P=p;C=fabric;M=int(kind);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 N,C,P;
flat in int M;
uniform vec3 light;
uniform float cover;
out vec4 outColor;
void main(){
  vec3 n=normalize(N);
  vec3 l=normalize(vec3(-.44,.89,.35));
  float frost=pow(1.-abs(n.z),3.);
  float grain=fract(sin(dot(floor(P.xy*172.+P.z*23.),vec2(23.37,17.53)))*13432.);
  float weave=sin((P.x+P.y)*143.)*cos((P.x-P.y)*152.);
  vec3 base=C;
  if(M==1)base*=light.z>.5?vec3(1.7,.64,.59):vec3(1.);
  if(M==2)base*=.84+.16*sin((P.x+P.y)*145.);
  float spec=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),M==3?35.:16.);
  vec3 col=base*(.38+.82*max(0.,dot(n,l)))+vec3(.65,.82,1.)*(.133*frost+spec*(M==3?.37:.065));
  col+=light.x*max(0.,dot(n,vec3(-.6,.65,-.42)))*vec3(.18,.131,.071);
  if(M!=3)col+=grain*.034-.017+weave*.011;
  if(M==3 && C.r>.9)col=vec3(1.,.89,.68);
  // Modellkoordinater gör att varje iskristall följer tyget när armen svänger.
  if(M!=3 && cover>.001){
    vec3 cell=floor(P*61.);
    float crystal=fract(sin(dot(cell,vec3(19.17,71.9,37.3)))*18917.);
    float top=smoothstep(-.28,.83,N.y+.32*N.z);
    float dust=cover*top*(.18+grain*.08);
    float speck=smoothstep(.988,.999,crystal+cover*.077)*top*min(1.,cover*5.);
    col=mix(col,vec3(.77,.85,.92),min(.9,dust+speck*.78));
  }
  outColor=vec4(col*light.y,1.);
}`;

export function gloves(gl,compile,world){
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const uniform=k=>gl.getUniformLocation(program,k);
  const cover=uniform('cover'),pose=uniform('pose'),view=uniform('view'),light=uniform('light');
  const objects=[false,true].map(grip=>{
    const {vertices,indices}=model(grip),vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)}
    gl.bindVertexArray(null);return {vao,count:indices.length};
  });
  return (gear,ratio,ellen,fade,snowCover=0)=>{
    if(!gear.show)return;
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(cover,snowCover);gl.uniform3f(light,gear.power,1-fade,ellen?1:0);
    for(const side of [-1,1]){
      const arm=handPose(gear,side,ratio);
      if(!arm)continue;
      const object=objects[+arm.lamp];
      gl.uniform4f(pose,arm.x,arm.y,arm.angle,arm.scale);
      gl.uniform3f(view,0,side/ratio,arm.yaw);
      gl.bindVertexArray(object.vao);gl.drawElements(gl.TRIANGLES,object.count,gl.UNSIGNED_SHORT,0);
    }
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.useProgram(world);
  };
}

// Med blicken framåt syns fria händer bara högst upp i löpstegets framåtsving.
// Båda sidor använder samma handledsvinkel genom hela pendlingen.
export function handPose(gear,side,ratio){
  const scale=Math.min(1,ratio*1.12);
  if(side===1&&gear.on){
    return {lamp:true,x:.63+(gear.x-.5)*.24-.013*gear.swing,
      y:-.747-(1-gear.power)*.66+(.5-gear.y)*.19+gear.bob,
      angle:(.5-gear.x)*.7+(.5-gear.y)*-.65,yaw:(gear.x-.5)*.51,scale:.46*scale};
  }
  const forward=Math.max(0,side*gear.swing)*gear.lift;
  if(forward<.12)return null;
  return {lamp:false,x:side*(.756-.089*forward),y:-1.22+.205*forward,
    angle:0,yaw:0,scale:(.415-.035*forward)*scale};
}

export class Winter {
  constructor(){
    this.on=this.show=false;this.power=this.swing=this.lift=this.bob=0;
    this.x=.5;this.y=.56;this.node=null;this.tracks=[];
  }
  update(dt,t,show,gait,aim,intensity){
    this.show=show;
    const blend=1-Math.exp(-11*dt);
    const strength=clamp(intensity,0,1);
    const wave=Math.sin(gait.ph*Math.PI)*gait.amp*strength;
    this.swing+=(wave-this.swing)*blend;
    const run=clamp((gait.run-.28)/.72,0,1);
    this.lift=run*run*(3-2*run)*gait.amp;
    this.bob=strength*(.006*Math.sin(t*1.52)+.016*Math.abs(wave));
    this.x+=(clamp(.5+.43*aim[0]+.018*this.swing,.055,.945)-this.x)*blend;
    this.y+=(clamp(.55+.4*aim[1]-this.bob*.46,.05,.95)-this.y)*blend;
    this.power=show&&this.on?Math.min(1,this.power+dt*6):0;
  }
  place(node,t){
    if(node!==this.node){
      this.places??=new Map();
      if(this.node&&this.tracks.length)this.places.set(this.node,this.tracks);
      if(this.places.size>32)this.places.delete(this.places.keys().next().value);
      this.node=node;this.tracks=this.places.get(node)||[];this.places.delete(node);
      this.last=null;this.lookingBack=false;
    }
    while(this.tracks.length&&t-this.tracks[0].t>90)this.tracks.shift();
  }
  imprint(pos,side,t){
    const prev=this.last;
    const dx=pos.x-(prev?.x??pos.x),dz=pos.z-(prev?.z??pos.z);
    if(prev&&Math.hypot(dx,dz)<.29)return;
    const angle=Math.atan2(dx*(dz<0?-1:1),Math.abs(dz)+.001)*.4;
    const mark={x:pos.x+side*.093,z:pos.z,t,side,angle:angle+side*.09+.06*Math.sin(t*23)};
    // Snön kan bara innehålla en fördjupning på samma ställe.
    if(this.tracks.some(m=>Math.hypot((m.x-mark.x)/.145,(m.z-mark.z)/.31)<1))return;
    this.last={x:pos.x,z:pos.z};this.tracks.push(mark);
    if(this.tracks.length>24)this.tracks.shift();
  }
  direction(pos,forward=0){
    // Dölj redan vid kommando framåt, även under glid eller riktningsbyte.
    if(forward>.001||pos.vz>.001)this.lookingBack=false;
    else if(pos.vz<-.001)this.lookingBack=true;
  }
  draw(fc,w,h,pos,t){
    if(!this.lookingBack||pos.vz>0)return;
    const scale=Math.min(w,h*1.65),visible=[];
    for(let i=this.tracks.length-1;i>=0;i--){
      const m=this.tracks[i],dz=m.z-pos.z;
      // Fotisättningen sker under kameran. Ingen fast rad vid skärmkanten.
      if(dz<.22)continue;
      const k=1/(1+.43*dz);
      const x=w*.5+(m.x-pos.x)*scale*.32*k,y=h*(.51+.53*k);
      const r=scale*.011*k;
      if(visible.some(p=>Math.hypot((x-p.x)/(r*2.7),(y-p.y)/(r*3.5))<1))continue;
      visible.push({x,y});
      const fade=clamp(1-(t-m.t)/90,0,1)**1.5*clamp((dz-.22)*4,0,1);
      drawSole(fc,x,y,r,r*k*.63,m,fade);
    }
  }
}

const stamps=[];
export function drawSole(c,x,y,rx,ry,m,alpha){
  const n=Math.floor(Math.abs(m.t*17))%4;
  if(!stamps[n]){
    const s=document.createElement('canvas');s.width=64;s.height=128;
    const g=s.getContext('2d');g.translate(32,64);
    // Mjuk kant av upptryckt snö, välvd tå och smalare häl.
    const sole=new Path2D('M-16 -5 Q-26 -45 -6 -49 Q19 -54 19 -24 C18 -4 9 2 14 22 Q19 47 0 46 Q-18 46 -14 24 Q-10 12 -16 -5');
    g.filter='blur(3px)';g.fillStyle='#cee0e6';g.translate(2,4);g.fill(sole);
    g.translate(-2,-4);g.fillStyle='#152a36';g.fill(sole);
    g.filter='none';g.clip(sole);g.globalCompositeOperation='destination-out';
    for(let i=0;i<36;i++){
      g.globalAlpha=.12+.21*Math.abs(Math.sin(i+n));
      g.beginPath();g.ellipse(Math.sin(i*12+n)*16,Math.cos(i*1.76+n)*46,2+i%5,1+i%3,.12,0,7);g.fill();
    }
    stamps[n]=s;
  }
  c.save();c.translate(x,y);c.scale(rx,ry);c.rotate(m.angle);c.scale(m.side,1);
  c.globalAlpha=clamp(alpha,0,1)*.34;c.drawImage(stamps[n],-1.6,-3.2,3.2,6.4);c.restore();
}
