// Projektion i referensformatet 600 × 338. Relativa kameralägen längs gatan.
// Hörnhusets främre kant ligger 80, 120 respektive 176 px från siktlinjen.
// 1/djup ökar när vi närmar oss hörnet. Sista vyn är förbi hörnet.
const stations=[ [327,184,0],[350,184,.32],[304,185,.54],[312,185,1] ];
export function camera(k,aspect){
  // Mjuk inbromsning, aldrig en riktningsändring.
  const t=k<.88?k/.94:1-(1-k)**2/.2256;
  const i=t<.32?0:t<.54?1:2;
  const a=stations[i],b=stations[i+1];
  const w=Math.min(1,aspect)*600/1.22,h=Math.min(1,1/aspect)*338/1.22;
  return {i,a,b,t,rect:[w,h,-w*(.5+.02*Math.min(1,aspect)),-h/2-15/1.22]};
}
const vertex=`
attribute vec2 pos;
varying vec2 uv;
void main(){
  uv=vec2(pos.x,-pos.y)*.5+.5;
  gl_Position=vec4(pos,0.,1.);
}`;
const fragment=`
precision highp float;
varying vec2 uv;
uniform sampler2D first,second;
uniform vec3 a,b;
uniform vec4 rect;
uniform float time;
const vec2 size=vec2(600.,338.);
void main(){
  vec2 ray=uv*rect.xy+rect.zw;
  // Skär synstrålen med husraderna, tvärgatan och markplanet.
  // Djupen är uppskattade från fotona, i enheter av en passage.
  float left=max(0.,-ray.x)/80.;
  float front=1./max(.001,1.-time);
  // Den bortre änden av den gula fasaden ligger längre bort än hörnet.
  float side=mix(left*.62,left,smoothstep(70.,165.,-ray.x));
  float walls=max(min(side,front),ray.x/400.);
  float ground=max(0.,ray.y)/99.;
  float depth=max(walls,ground);
  // Begränsa parallaxen i periferin. Hela nästa foto ryms då
  // före stationsbytet även vid bred skärm.
  // Använd en gemensam gräns vid alla stationer så att farten inte
  // byts när kameran passerar en fotoposition.
  depth=min(depth,2.25);
  vec2 u=(a.xy+ray/(1.+(time-a.z)*depth))/size;
  float den=1.+(time-b.z)*depth;
  vec2 v=(b.xy+ray/max(.001,den))/size;
  // Nästa foto får ta över först när projektionsytan är täckt.
  vec2 edge=min(v,1.-v);
  vec2 margin=min(b.xy+ray,size-b.xy-ray)/size;
  float coverage=smoothstep(.002,.85,min(edge.x/margin.x,edge.y/margin.y))*step(.001,den);
  float phase=(time-a.z)/(b.z-a.z);
  // Låt snön byta först, sedan fasaderna. Fönster behöver kortare
  // överlapp än marken för att inte tecknas dubbelt i onödan.
  float snow=smoothstep(12.,60.,ray.y-.12*abs(ray.x));
  float center=.55-.13*snow+.055*clamp(-ray.x/150.,-1.,1.);
  float duration=.17+.14*snow;
  float blend=smoothstep(center-duration,center+duration,phase)*coverage;
  vec3 c0=texture2D(first,u).rgb,c1=texture2D(second,v).rgb;
  gl_FragColor=vec4(mix(c0,c1,blend),1.);
}`;
export function renderer(canvas,photos){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false});
  if(!gl)throw Error('WebGL saknas');
  const program=gl.createProgram();
  for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const position=gl.getAttribLocation(program,'pos');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(position);
  const loc=name=>gl.getUniformLocation(program,name);
  const time=loc('time'),rect=loc('rect'),a=loc('a'),b=loc('b');
  gl.uniform1i(loc('first'),0);gl.uniform1i(loc('second'),1);
  const textures=photos.map(img=>{
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    return tex;
  });
  if(gl.getError()!==gl.NO_ERROR)throw Error('Bildminnet räckte inte');
  return k=>{
    const c=camera(k,canvas.width/canvas.height/(16/9));
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(time,c.t);gl.uniform4fv(rect,c.rect);
    gl.uniform3fv(a,c.a);gl.uniform3fv(b,c.b);
    for(let j=0;j<2;j++){
      gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_2D,textures[c.i+j]);
    }
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
