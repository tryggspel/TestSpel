// Vinterutrustning. Alla mått tillhör förstapersonsvyn.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// Svarvade profiler för ärm, fingerleder och handlov.
export function model(){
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
  const wrist=[.23,-.19,.08],arm=[1.13,-1.18,1.51];
  tube(arm,wrist,[[0,.54],[.31,.53],[.44,.48],[.5,.51],[.54,.46],[.63,.43],[.69,.47],[.74,.44],[.77,.4],[.8,.43],[.91,.4],[.93,.36],[.94,.39],[.99,.38],[1,0]],coat,1);
  tube(arm,wrist,[[.75,.41],[.76,.443],[.79,.44],[.8,.415]],[.29,.34,.33],1);
  tube(arm,wrist,[[.88,.41],[.89,.415],[.94,.41],[.95,.36]],[.075,.09,.105],0);
  tube([.39,-.35,.24],[.085,-.04,-.085],[[0,.32],[.1,.35],[.25,.33],[.87,.31],[1,.28]],knit,2);
  {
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
uniform vec2 light;
uniform float cover;
out vec4 outColor;
void main(){
  vec3 n=normalize(N);
  vec3 l=normalize(vec3(-.44,.89,.35));
  float frost=pow(1.-abs(n.z),3.);
  float grain=fract(sin(dot(floor(P.xy*172.+P.z*23.),vec2(23.37,17.53)))*13432.);
  float weave=sin((P.x+P.y)*143.)*cos((P.x-P.y)*152.);
  vec3 base=C;
  if(M==1)base*=light.x>.5?vec3(1.7,.64,.59):vec3(1.);
  if(M==2)base*=.84+.16*sin((P.x+P.y)*145.);
  float spec=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),16.);
  vec3 col=base*(.38+.82*max(0.,dot(n,l)))+vec3(.65,.82,1.)*(.133*frost+spec*.065);
  col+=grain*.034-.017+weave*.011;

  // Modellkoordinater gör att varje iskristall följer tyget när armen svänger.
  if(cover>.001){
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
  const object=(()=>{
    const {vertices,indices}=model(),vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)}
    gl.bindVertexArray(null);return {vao,count:indices.length};
  })();
  return (gear,ratio,ellen,fade,snowCover=0)=>{
    if(!gear.show)return;
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(cover,snowCover);gl.uniform2f(light,ellen?1:0,1-fade);
    for(const side of [-1,1]){
      const arm=handPose(gear,side,ratio);
      if(!arm)continue;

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
  const forward=Math.max(0,side*gear.swing)*gear.lift;
  if(forward<.12)return null;
  return {x:side*(.756-.089*forward),y:-1.22+.205*forward,
    angle:0,yaw:0,scale:(.415-.035*forward)*scale};
}

export class Winter {
  constructor(){
    this.show=false;this.swing=this.lift=0;
    this.node=null;this.tracks=[];
  }
  update(dt,t,show,gait,aim,intensity){
    this.show=show;
    const blend=1-Math.exp(-11*dt);
    const strength=clamp(intensity,0,1);
    const wave=Math.sin(gait.ph*Math.PI)*gait.amp*strength;
    this.swing+=(wave-this.swing)*blend;
    const run=clamp((gait.run-.28)/.72,0,1);
    this.lift=run*run*(3-2*run)*gait.amp;
  }
  place(node,t,drift=0){
    // Snödrev fyller gamla avtryck snabbare, även på gator man lämnat.
    const elapsed=Math.max(0,t-(this.snowTime??t));
    this.snowTime=t;
    this.fill=(this.fill||0)+Math.min(.1,elapsed)*Math.min(1,Math.abs(drift))*.7;
    if(node!==this.node){
      this.places??=new Map();
      if(this.node&&this.tracks.length)this.places.set(this.node,this.tracks);
      if(this.places.size>32)this.places.delete(this.places.keys().next().value);
      this.node=node;this.tracks=this.places.get(node)||[];this.places.delete(node);
      this.last=null;this.lookingBack=false;
    }
    while(this.tracks.length&&t-this.tracks[0].t+this.fill-this.tracks[0].fill>90)this.tracks.shift();
  }
  imprint(pos,side,t){
    const prev=this.last;
    const dx=pos.x-(prev?.x??pos.x),dz=pos.z-(prev?.z??pos.z);
    if(prev&&Math.hypot(dx,dz)<.29)return;
    // Ett rent sidsteg förblir parallellt med gatan.
    const angle=Math.abs(dx)>2*Math.abs(dz)?0:Math.atan2(dx*(dz<0?-1:1),Math.abs(dz)+.001)*.4;
    const mark={x:pos.x+side*.093,z:pos.z,t,fill:this.fill||0,side,angle:angle+side*.09+.06*Math.sin(t*23)};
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
  draw(fc,w,h,pos,t,view){
    if(!this.lookingBack||pos.vz>0)return;
    const visible=[];
    for(let i=this.tracks.length-1;i>=0;i--){
      const m=this.tracks[i],dz=m.z-pos.z;
      // Fotisättningen sker under kameran. Ingen fast rad vid skärmkanten.
      if(dz<.22)continue;
      const {x,y,k,r}=solePosition(m,pos,w,h,view);
      if(x< -r||x>w+r||y>h+r)continue;
      if(visible.some(p=>Math.hypot((x-p.x)/(r*2.7),(y-p.y)/(r*3.5))<1))continue;
      visible.push({x,y});
      const fade=clamp(1-(t-m.t+this.fill-m.fill)/90,0,1)**1.5*clamp((dz-.22)*4,0,1);
      // Tona mjukt vid periferin så att en sula inte klipps mot skärmens kant.
      const border=clamp(Math.min(x,w-x,h-y)/(4*r),0,1);
      drawSole(fc,x,y,r,r*k*.63,m,fade*border*.82);
    }
  }
}

// Samma bildutsnitt som gatan, även vid zoom, panorering och stående mobil.
export function solePosition(m,pos,w,h,view=[.5,.5,1,1]){
  const [cx,cy,vw,vh]=view,k=1/(1+.43*(m.z-pos.z));
  const x=w*(.5+(.5-cx)/vw)+(m.x-pos.x)*h*.52*k/vh;
  const y=h*(.5+(.51+.50*k-cy)/vh);
  return {x,y,k,r:h*.0165*k/vh};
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
