import {city,memory,loadFacade} from './harbour.mjs?v=2';
import {Office} from './office.mjs?v=2';
import {Thirteen,Exposure} from './director.mjs?v=2';
import {Walker,Night,clamp} from './quay.mjs';
import {renderer} from './quay-render.mjs?v=2';
import {createAudio} from './audio.js?v=next4';
import {acoustics} from './weather.mjs';
const $=q=>document.querySelector(q),canvas=$('canvas'),info=$('output');
const audio=createAudio(),keys=new Set(),stick=$('#stick');
const layer=$('#events'),g=layer.getContext('2d'),state=memory(),office=new Office(state,event);
let history,exposure,back,phase,phone=false,near=false;
let walker,night,yaw,pitch,clock,bob,run=false,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let axes=[0,0],left=null,right=null,lastX,lastY;
function release(){
  keys.clear();left=right=null;axes=[0,0];$('i').style.transform='';
}
function reset(){
  release();office.act('back');history=new Thirteen();exposure=new Exposure();back=false;phase=0;walker=new Walker();night=new Night();yaw=pitch=clock=bob=0;
  info.textContent=matchMedia('(pointer:coarse)').matches?'Gå med spaken · Dra för att se dig om':'WASD · Shift springer · Dra för att se dig om';
  info.hidden=false;
}
reset();
function toggle(id,action,initial){
  const button=$(id);let on=initial;
  button.setAttribute('aria-pressed',String(on));
  button.onclick=()=>{on=!on;button.setAttribute('aria-pressed',String(on));action(on)};
}
toggle('#phone',v=>phone=v,false);
toggle('#run',v=>run=v,false);toggle('#calm',v=>calm=v,calm);
$('#reset').onclick=reset;
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  audio.start();keys.add(e.code);
  if(e.code==='Escape'||office.open&&e.code==='KeyS'){office.act('back');release()}
  if(e.code==='KeyE'&&near&&!e.repeat)office.act('enter');

  if(e.code.startsWith('Arrow'))e.preventDefault();
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{release();audio.setMuted(document.hidden)});
addEventListener('pointerdown',()=>audio.start(),{passive:true});
function aim(dx,dy){
  yaw=clamp(yaw+dx,-.24,.24);pitch=clamp(pitch+dy,-.38,.35);
}
function pad(e){
  if(e.pointerId!==left)return;
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const scale=Math.max(36,Math.hypot(x,y));
  axes=[x/scale,-y/scale];$('i').style.transform='translate('+axes[0]*32+'px,'+(-axes[1]*32)+'px)';
}
stick.onpointerdown=e=>{if(left!==null)return;left=e.pointerId;stick.setPointerCapture(left);pad(e)};
stick.onpointermove=pad;
stick.onlostpointercapture=e=>{if(left===e.pointerId){left=null;axes=[0,0];$('i').style.transform=''}};
canvas.onpointerdown=e=>{
  if(right!==null)return;
  right=e.pointerId;canvas.setPointerCapture(right);lastX=e.clientX;lastY=e.clientY;
};
canvas.onpointermove=e=>{
  if(right!==e.pointerId)return;
  aim((e.clientX-lastX)/innerWidth,(lastY-e.clientY)/innerHeight);
  lastX=e.clientX;lastY=e.clientY;
};
canvas.onlostpointercapture=()=>right=null;
const held=(...codes)=>Number(codes.some(code=>keys.has(code)));
function event(name){
  if(name==='bell')audio.toll(1);
  else if(name==='steps')audio.play('step',{kind:'hard',side:-1,vol:.45});
  else audio.play(name);
}
let last=0,quality=1,frames=0,total=0;
const dead=v=>Math.abs(v)>.18?v:0;
async function start(){
  const [draw]=await Promise.all([renderer(canvas),loadFacade()]);
  function frame(now){
    const sec=(now-last)/1000,dt=Math.min(.05,sec);last=now;
    if(document.hidden){requestAnimationFrame(frame);return}
    if(sec<.25&&++frames){
      total+=sec;
      if(frames>=60){
        quality=clamp(quality+(total>1.55?-.12:total<1.12?.04:0),.82,1);
        frames=total=0;
      }
    }
    if(layer.width!==canvas.width||layer.height!==canvas.height){layer.width=canvas.width;layer.height=canvas.height}
    document.body.classList.toggle('inside',office.open);
    near=walker.z>=3&&walker.z<7.7&&walker.x<1;
    office.menus(near);
    if(office.open){
      release();g.clearRect(0,0,layer.width,layer.height);office.render(g,dt,clock);
      requestAnimationFrame(frame);return;
    }
    clock+=dt;
    const gp=document.hasFocus()&&navigator.getGamepads?.().find(g=>g?.connected);
    const axis=i=>dead(gp?.axes[i]||0);
    aim(axis(2)*dt,-axis(3)*dt);
    const x=axes[0]+axis(0)+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
    const z=axes[1]-axis(1)+held('KeyW','ArrowUp')-held('KeyS','ArrowDown');
    const fast=run||held('ShiftLeft','ShiftRight')||gp?.buttons[7]?.pressed;
    const before=walker.distance;
    let step=0;
    walker.move(dt,x,z,yaw,fast,side=>{
      step=side;
      audio.play('step',{side,kind:'snow',vol:fast?.94:.64,
        space:acoustics('snow',walker.x>1?'alv':'gata',walker.x*.25,.3,1,fast?1.6:1)});
      const m={x:walker.x+side*.095,z:walker.z,side,t:Date.now(),angle:yaw+side*.075};
      if(!state.tracks.some(p=>Math.hypot((p.x-m.x)/.16,(p.z-m.z)/.31)<1)){
        state.tracks.push(m);if(state.tracks.length>32)state.tracks.shift();state.save();
      }
    });
    if(z>0||walker.vz>0)back=false;
    else if(walker.vz<-.02)back=true;
    phase+=(walker.distance-before)/(fast?1.18:.74);
    history.push(Math.min(.25,sec),{x:walker.x,z:walker.z,yaw,pitch,phase,step},
      side=>audio.play('step',{kind:'snow',side,vol:.22}));
    night.advance(dt,walker.z,event);
    if((clock>7||night.stage)&&!state.window){state.window=true;state.save()}
    if(night.stage>=2&&!state.broken){state.broken=true;state.save()}
    const speed=(walker.distance-before)/Math.max(.001,dt);
    bob+=(Math.min(1,speed/1.5)-bob)*(1-Math.exp(-dt*10));
    const a=calm?0:bob,wave=walker.phase*Math.PI;
    const eye=[walker.x+walker.side*Math.cos(wave)*.026*a,1.65-.022*Math.cos(2*wave)*a,walker.z];
    const gain=exposure.update(dt,.23+Number(phone)*.45+.12*Math.cos(yaw*9),calm?0:.8);
    draw(eye,yaw,pitch,[clock,0,state.broken?1:night.lamp,Number(state.window)],quality,gain,phone,calm);
    city(g,[eye,yaw,pitch],clock,state,walker,back,calm);
    const w=layer.width,h=layer.height;
    if(phone){
      g.save();g.translate(w*.57,h*.57);g.rotate(-.16);
      g.fillStyle='#0c1015';g.beginPath();g.roundRect(0,0,h*.23,h*.46,h*.025);g.fill();
      g.fillStyle='#bddee9';g.fillRect(h*.014,h*.034,h*.202,h*.37);
      g.font=h*.062+'px Georgia';g.fillStyle='#1f2c39';g.fillText('00:13',h*.035,h*.148);g.restore();
    }
    $('#metres').textContent=walker.z.toFixed(1).replace('.',',');
    if(walker.z>=14.99){info.textContent='Provet slutar här · Backa eller börja om';info.hidden=false}
    else if(clock>6||walker.distance>.4)info.hidden=true;
    if(near)info.hidden=true;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
start().catch(e=>{info.textContent='Kunde inte visa kajen. '+e.message;console.error(e)});
