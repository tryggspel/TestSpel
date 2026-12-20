import {posts} from './quay.mjs';
// Projektiv textur från gatufotot. Kamerans ursprung, brännvidd och flyktpunkt
// kalibreras i en 800 × 447-referensbild. Y är höjd över marken.
const vs=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in float kind;
layout(location=2) in float shade;
uniform vec3 eye;
uniform vec4 view;
out vec3 world;
flat out int surface;
out float tone;
void main(){
 world=point;surface=int(kind);tone=shade;
 vec3 p=point-eye;
 float c=cos(view.x),s=sin(view.x);
 vec2 a=mat2(c,s,-s,c)*p.xz;
 gl_Position=vec4(a.x/view.z,p.y/view.w+view.y*a.y,a.y-.12,a.y);
}`;
const fs=`#version 300 es
precision highp float;
in vec3 world;
flat in int surface;
in float tone;
uniform sampler2D street;
uniform vec3 eye;
uniform vec4 state;
uniform vec2 size;
uniform vec3 optics;
out vec4 color;
void main(){
 vec2 uv=vec2(394.,236.)+430.*vec2(world.x,1.65-world.y)/world.z;
 float d=distance(world,eye);
 vec3 col;
 if(surface<3){
   if(surface==1){
     // Små rörelser i vattenytan till höger om kajkanten.
     float river=smoothstep(3.55,3.8,world.x);
     uv.x+=river*sin(world.z*28.+state.x*1.3)*1.3;
   }
   if(surface==2)uv.x=min(217.,uv.x);
   col=texture(street,uv/vec2(800.,447.)).rgb;
   float shop=exp(-length((uv-vec2(267.,221.))/vec2(39.,12.)));
   col+=vec3(.39,.47,.45)*shop*(.64+.16*(1.-optics.z)*sin(state.x*4.2));
   float lamp=length((uv-vec2(420.,138.))/vec2(32.,40.));
   col*=1.-.68*state.z*exp(-lamp*lamp);
   vec2 win=abs(uv-vec2(122.,155.));
   col+=vec3(.75,.42,.16)*state.w*(1.-smoothstep(.85,1.,max(win.x/10.,win.y/21.)));
   if(surface==1){
     vec2 pool=(world.xz-vec2(.81,17.4))/vec2(.76,2.1);
     float puddle=1.-smoothstep(.72,1.,length(pool)+.065*sin(world.z*11.));
     col=mix(col,vec3(.22,.31,.36)+vec3(.73,.55,.31)*exp(-25.*pool.x*pool.x)*(.6+.2*sin(world.z*18.+state.x)),.49*puddle);
     float nearest=clamp(round((world.z-3.9)/4.5),0.,5.)*4.5+3.9;
     vec2 q=world.xz-vec2(2.48,nearest);
     col*=1.-.52*exp(-dot(q,q)*9.);
     col+=vec3(.12,.066,.025)*exp(-dot(q,q)*.22);
   }
 }else{
   col=surface==3?vec3(.085,.124,.15)*tone:vec3(.74,.8,.82)*tone;
   col+=vec3(.28,.22,.17)*smoothstep(.68,.75,world.y);
   col=mix(col,vec3(.39,.48,.5),1.-exp(-.022*d));
 }
 vec2 screen=(gl_FragCoord.xy-.5*size)/size.y;
 float beam=state.y*exp(-dot(screen,screen)*19.)/(1.+d*d*.014);
 if(surface==1&&state.y>.0){
   for(int i=0;i<6;i++){
     vec2 q=vec2(2.48,3.9+4.5*float(i))-eye.xz;
     vec2 dir=world.xz-eye.xz;
     float k=clamp(dot(q,dir)/max(.001,dot(dir,dir)),0.,1.);
     beam*=1.-.84*(1.-smoothstep(.1,.18,length(q-dir*k)))*smoothstep(.46,.51,k);
   }
 }
 float moon=.055+.035*cos(state.x*.19+world.x*.13);
 col+=vec3(.38,.57,.8)*moon;
 col+=vec3(.19,.28,.4)*optics.y*exp(-dot(screen-vec2(.24,-.35),screen-vec2(.24,-.35))*8.);
 // Integrera ljusspridning i tre skikt längs siktlinjen.
 for(int i=0;i<3;i++){
   vec3 sampleAt=mix(eye,world,(float(i)+.5)/3.);
   float fog=.014*min(1.,d/12.)*(1.+.45*sin(sampleAt.z*.54+state.x*.27));
   float cone=exp(-.26*dot(sampleAt.xz-vec2(2.4,18.),sampleAt.xz-vec2(2.4,18.)));
   col=mix(col,vec3(.44,.55,.61)+cone*vec3(.85,.53,.27),fog);
 }
 col*=optics.x;
 col+=vec3(.81,.8,.67)*beam*(.25+col);
 col*=1.-.17*dot(screen,screen);
 color=vec4(col,1.);
}`;
function geometry(){
  const v=[];
  function quad(a,b,c,d,k,t=1){
    for(const p of [a,b,c,a,c,d])v.push(...p,k,t);
  }
  quad([-55,-30,30],[55,-30,30],[55,38,30],[-55,38,30],0);
  quad([-12,0,1],[52,0,1],[52,0,30],[-12,0,30],1);
  quad([-12,0,1],[-12,0,29],[-12,20,29],[-12,20,1],2);
  for(const [x,z,r] of posts){
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=a+Math.PI/8;
      const p=(angle,y,radius)=>[x+Math.cos(angle)*radius,y,z+Math.sin(angle)*radius];
      for(const [y,h,radius,kind] of [[0,.12,r*1.28,3],[.12,.68,r,3],[.68,.73,r,4],[.73,.86,r,3],[.86,.89,r*1.08,4]]){
        quad(p(a,y,radius),p(b,y,radius),p(b,h,radius),p(a,h,radius),kind,.87+.38*Math.cos(a+.7));
        quad(p(a,h,radius),p(b,h,radius),[x,h,z],[x,h,z],kind);
      }
    }
  }
  return new Float32Array(v);
}
export async function renderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true});
  if(!gl)throw Error('WebGL 2 behövs för 3D-läget.');
  const prog=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(prog,sh);
  }
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const u=Object.fromEntries(['eye','state','view','size','optics'].map(n=>[n,gl.getUniformLocation(prog,n)]));
  const vertices=geometry();
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  for(const [i,n,offset] of [[0,3,0],[1,1,12],[2,1,16]]){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,20,offset);
  }
  const img=new Image();img.src='img/inner/v22_87_m.jpg';await img.decode();
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
  for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.MIRRORED_REPEAT);
  gl.generateMipmap(gl.TEXTURE_2D);gl.enable(gl.DEPTH_TEST);
  return (eye,yaw,pitch,state,quality,gain,phone,calm)=>{
    const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2350000/(innerWidth*innerHeight)))*quality;
    const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
    if(w!==canvas.width||h!==canvas.height){
      canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const f=Math.min(.46,.86*h/w);
    gl.uniform3f(u.optics,gain,Number(phone),Number(calm));
    gl.uniform4f(u.view,yaw,pitch+.055,f*w/h,f);
    gl.uniform3fv(u.eye,eye);gl.uniform4fv(u.state,state);gl.uniform2f(u.size,w,h);
    gl.drawArrays(gl.TRIANGLES,0,vertices.length/5);
  };
}
