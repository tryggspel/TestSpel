import test from 'node:test';
import assert from 'node:assert/strict';
import {Movement,stick} from './movement.mjs';

test('Senaste sväng vinner. Släpp och fokusförlust avbryter.',()=>{
  const m=new Movement();
  assert.equal(m.press('w','ahead',1,false,0),'ahead');
  m.press('d','right',1,true,10);
  m.release('w');
  assert.equal(m.next(820),'right');
  assert.equal(m.next(960),undefined);
  m.press('w','ahead',1,true,1000);
  m.release('w');
  assert.equal(m.next(1040),undefined);
  m.press('a','left',1,true,1100);
  m.clear();
  assert.equal(m.next(1120),undefined);
});
test('En hållen spak går kontinuerligt och dödzonen stoppar',()=>{
  const m=new Movement();
  assert.equal(stick(.1,.05),null);
  assert.equal(stick(-.9,.2).dir,'left');
  assert.ok(stick(0,.5).power<stick(0,.85).power);
  m.press('pad','ahead',1,false,0);
  assert.equal(m.next(1200),'ahead');
  m.release('pad');
  assert.equal(m.next(1210),undefined);
});
test('Samma gång i djupsnö vid 30, 60 och 120 Hz',()=>{
  const results=[30,60,120].map(hz=>{
    const m=new Movement();
    for(let i=0;i<hz;i++)m.tick(1/hz,1,false,true,0,false);
    assert.ok(m.speed<.74&&m.speed>.71);
    const speed=m.speed;
    for(let i=0;i<hz;i++)m.tick(1/hz,0,false,false,0,false);
    assert.equal(m.speed,0);
    return speed;
  });
  assert.ok(Math.max(...results)-Math.min(...results)<1e-6);
});
test('Stabil kamera bevarar löpning, smyg bromsar och Original återger grundkameran',()=>{
  const m=new Movement();
  m.select('Stabil');
  for(let i=0;i<60;i++)m.tick(1/60,1,true,false,.003,false);
  assert.equal(m.speed,1.5);
  assert.deepEqual(m.camera([1,1,1],[.5,.5,.5]),[0,0,0]);
  m.slow=true;
  for(let i=0;i<60;i++)m.tick(1/60,1,true,false,0,false);
  assert.equal(m.speed,.5);
  m.select('Original');
  assert.deepEqual(m.camera([1,1,1],[0,0,0]),[1,1,1]);
});

import {Street,grid,geometry,projectPoint} from './street.mjs';

test('Diagonaler, stopp och gräns för sidsteg',()=>{
  const s=new Street();
  s.input('w',{dir:'ahead'});s.input('d',{dir:'right'});
  const axis=s.axis();
  assert.ok(Math.abs(Math.hypot(axis[0],axis[1])-1)<1e-6);
  s.advance(.1,axis,1,5);
  assert.equal(s.x,s.z);
  s.input('w',null);
  for(let i=0;i<120;i++)s.advance(1/60,s.axis(),1,5);
  assert.equal(s.x,.85);
  s.stop();
  assert.equal(s.advance(.1,s.axis(),1,5).moving,false);
});
test('En enda övergång vid gränsen, aldrig vid inbromsning utan input',()=>{
  for(const hz of [30,60,120]){
    const s=new Street();
    let exits=0;
    for(let i=0;i<hz*2;i++)if(s.advance(1/hz,[0,1,1],1,5).exit)exits++;
    assert.equal(exits,1);
    s.reset();s.z=1.64;s.vz=1;
    assert.equal(s.advance(1/hz,[0,0,0],1,5).exit,false);
  }
});
test('Nätet har täta kanter och vänder inga trianglar vid ytterlägen',()=>{
  const pixels=new Uint8Array(129*73*4).fill(255);
  pixels.fill(0,4*129*39,4*129*40);
  const data=geometry(pixels),indices=grid();
  assert.equal(indices.length,128*72*6);
  for(const x of [-.0272,.0272])for(const z of [-.033,.129]){
    const pts=Array.from({length:data.length/3},(_,i)=>projectPoint(data,data[i*3],data[i*3+1],x,z));
    assert.deepEqual(pts[0],[0,0]);assert.deepEqual(pts.at(-1),[1,1]);
    for(let i=0;i<indices.length;i+=3){
      const a=pts[indices[i]],b=pts[indices[i+1]],c=pts[indices[i+2]];
      assert.ok((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0);
    }
  }
});

import {Winter,model} from './winter.mjs';

test('Löphandsken har giltiga trianglar och enhetsnormaler',()=>{
  {
    const {vertices,indices}=model();
    assert.ok(vertices.every(Number.isFinite));
    assert.equal(indices.length%3,0);
    assert.ok(indices.every(i=>i<vertices.length/10));
    for(let i=3;i<vertices.length;i+=10)
      assert.ok(Math.abs(Math.hypot(vertices[i],vertices[i+1],vertices[i+2])-1)<1e-5);
  }
});
test('Ingen stämpling på stället. Spåren återfinns tills de snöat igen.',()=>{
  const w=new Winter();
  w.place('gata',0);
  for(let i=0;i<30;i++)w.imprint({x:.1,z:0},i%2?1:-1,i);
  assert.equal(w.tracks.length,1);
  w.imprint({x:.1,z:.45},1,30);
  assert.equal(w.tracks.length,2);
  assert.ok(w.tracks[0].x<w.tracks[1].x);
  w.place('annan',36);
  assert.equal(w.tracks.length,0);
  w.place('gata',40);
  assert.equal(w.tracks.length,2);
  w.place('gata',121);
  assert.equal(w.tracks.length,0);
});
test('Sidsteg kan aldrig skapa en rad sulor i bildens nederkant',()=>{
  const w=new Winter();w.place('torget',0);
  for(let i=0;i<16;i++)w.imprint({x:i/10,z:0},i%2?1:-1,i);
  w.draw({},1280,590,{x:1.5,z:0},17);
});
import {Weather,acoustics,traction,icePatch} from './weather.mjs';
const cam={x:-164.5,z:-47.3,yaw:97.3};

test('Vindbyar, snötäcke och återhämtning vid olika bildfrekvenser',()=>{
  const results=[30,60,120].map(hz=>{
    const w=new Weather();
    for(let i=0;i<hz*15;i++)w.tick(1/hz,true,cam,'gata',true,true,true,{x:0,z:0},false);
    assert.ok(w.coat>.15&&w.coat<1&&w.effort>.95&&w.wind!==0);
    const coat=w.coat;
    for(let i=0;i<hz*12;i++)w.tick(1/hz,false,cam,'mall',false,false,false,{},false);
    assert.ok(w.coat<coat*.2&&w.effort<.1&&w.patch===null);
    return coat;
  });
  assert.ok(Math.max(...results)-Math.min(...results)<.003);
});
test('Smyg återställer grepp. Inget gatubyte av bara glid.',()=>{
  const p=icePatch(cam);
  assert.equal(traction(p,p,true),1);
  assert.equal(traction(null,p,false),1);
  const distances=[1,traction(p,p,false)].map(grip=>{
    const s=new Street();s.vz=1;
    for(let i=0;i<120;i++)s.advance(1/120,[0,0,0],0,5,grip);
    const distance=s.z;
    s.z=1.649;s.vz=1;
    assert.equal(s.advance(.04,[0,0,0],0,5,grip).exit,false);
    return distance;
  });
  assert.ok(distances[1]>2*distances[0]);
});
test('Is mjukar upp tvärvändning utan att skapa fart',()=>{
  const s=new Street();s.vx=1;
  s.advance(.016,[-1,0,1],1,5,.36);
  assert.ok(s.vx>0&&s.vx<1);
  s.stop();assert.equal(s.vx,0);
});
test('Gator och park har olika reflektioner och position påverkar stereobilden',()=>{
  const a=acoustics('snow','gata',-.8,0,.36,1),b=acoustics('snow','park',.8,0,1,1);
  assert.ok(a.pan<0&&b.pan>0&&a.reflection>b.reflection&&a.left<b.left);
  assert.equal(a.ice,1);assert.equal(b.ice,0);
});

import {handPose} from './winter.mjs';
test('Vid gång och smyg håller sig båda händerna under synfältet',()=>{
  const w=new Winter();
  for(let i=0;i<240;i++){
    w.update(1/60,i/60,true,{amp:1,ph:i/30,run:0},[0,0],1.4);
    for(const side of [-1,1])assert.equal(handPose(w,side,1280/590),null);
  }
});
test('Löpsteget visar högst en fri hand.',()=>{
  const w=new Winter(),seen=new Set();
  for(let i=0;i<240;i++){
    w.update(1/60,i/60,true,{amp:1,ph:i/21,run:1},[0,0],1);
    const show=[-1,1].filter(side=>handPose(w,side,2.17));
    assert.ok(show.length<=1);
    for(const side of show){
      const pose=handPose(w,side,2.17);
      assert.equal(pose.angle,0);assert.equal(pose.yaw,0);
      assert.ok(pose.y< -1);seen.add(side);
    }
  }
  assert.equal(seen.size,2);
});

import {Passage,offset} from './passage.mjs';
test('Gatubyte går att pausa vid båda gränserna och backa utan ankomst',()=>{
  const p=new Passage();
  assert.equal(p.step(.05,0,1),null);
  for(let i=0;i<32;i++)assert.equal(p.step(.05,1,1),null);
  const k=p.k;
  for(let i=0;i<120;i++)assert.equal(p.step(.05,0,1),null);
  assert.equal(p.k,k);
  let result=null;
  for(let i=0;i<40&&result===null;i++)result=p.step(.05,-1,1);
  assert.equal(result,false);
  assert.equal(p.k,0);
  for(let i=0;i<33;i++)result=p.step(.05,1,1);
  assert.equal(result,true);
  assert.equal(p.k,1);
});
test('Samma sträcka vid 30, 60 och 120 bilder per sekund. Lägre fart ger kortare sträcka.',()=>{
  for(const fps of [30,60,120]){
    const p=new Passage();
    for(let i=0;i<fps;i++)p.step(1/fps,.75,.66);
    assert.ok(Math.abs(p.k-.3)<1e-10);
  }
});
test('Bildpassning känner igen förskjutning och avstår i dimma eller vid upprepade mönster',()=>{
  const a=new Uint8Array(64*36),b=a.slice();
  assert.deepEqual(offset(a,b),[0,0]);
  for(let i=0;i<a.length;i++)a[i]=b[i]=i%2*255;
  assert.deepEqual(offset(a,b),[0,0]);
  for(let i=0;i<a.length;i++)b[i+2-64]=a[i]=Math.sin(i*i)*100+125;
  assert.deepEqual(offset(a,b),[2/64,-1/36]);
});

test('Egna sulor syns endast efter backning. W döljer dem även i bakåtglid.',()=>{
  const w=new Winter();w.place('Tingvallagatan',0);w.imprint({x:0,z:1},1,1);
  const pos={x:0,z:0,vz:-.7};
  w.direction(pos,-1);assert.equal(w.lookingBack,true);
  w.direction(pos,1);assert.equal(w.lookingBack,false);
  w.draw({},1280,590,pos,2);
  pos.vz=.2;w.direction(pos,-1);assert.equal(w.lookingBack,false);
  pos.vz=0;w.direction(pos,0);assert.equal(w.lookingBack,false);
  w.place('Kungsgatan',5);assert.equal(w.lookingBack,false);
});

import {Director,Exposure,Thirteen} from './director.mjs';
import {Walker,posts} from './quay.mjs';

test('Tretton sekunder, även med olika bildfrekvens. Varje eko hörs en gång.',()=>{
  for(const fps of [30,60,120]){
    const history=new Thirteen(),steps=[];
    for(let i=1;i<=16*fps;i++){
      const x=i/fps;
      const prev=history.push(1/fps,{x,z:x,yaw:0,pitch:0,phase:x*2,step:i===fps?-1:0},side=>steps.push(i));
      if(x<=13)assert.equal(prev,null);
      else assert.ok(Math.abs(prev.x-(x-13))<1e-6);
    }
    assert.deepEqual(steps,[14*fps]);
    assert.ok(history.queue.length<=fps*13+1);
  }
});
test('Regissören reagerar på farten och ger spelaren återhämtning',()=>{
  const d=new Director();
  for(let i=0;i<1000;i++)d.tick(.02,1.5,false,false);
  assert.equal(d.choose(),'chain');assert.equal(d.choose(),null);
});
test('Exponeringen förändras gradvis, även vid stor ljusskillnad',()=>{
  const x=new Exposure();assert.ok(x.update(.05,0,1)<1.02);
  for(let i=0;i<120;i++)x.update(.05,0,1);
  assert.ok(x.gain>1.18&&x.gain<=1.22);
  for(let i=0;i<120;i++)x.update(.05,1,0);
  assert.ok(Math.abs(x.gain-1)<.01);
});
test('Fysiskt stopp vid pollare och hamnkontor ger inga fler steg',()=>{
  for(const x of [posts[0][0],-2.6]){
    const w=new Walker();w.x=x;let steps=0;
    for(let i=0;i<100;i++)w.move(.05,0,1,0,true,()=>steps++);
    const before=steps;
    for(let i=0;i<30;i++)w.move(.05,0,1,0,true,()=>steps++);
    assert.equal(before,steps);assert.ok(w.contact);assert.ok(w.z<8);
  }
});
import {Routes} from './director.mjs';
test('Ljud från en förbigången gata utlöses högst en gång per val',()=>{
  const r=new Routes(),turn=[{to:'kaj',ang:-70}];
  for(const id of ['a','b','a','b','a'])r.visit(id,id==='a'?turn:[]);
  assert.ok(r.take()<0);assert.equal(r.take(),null);
});

import {mixAt,segment,middleView} from './passage.mjs';
test('Bara de tre granskade färdriktningarna får mellanbilder',()=>{
  for(const [a,b] of [['v22_25','v25_24'],['v64_155','v155_156'],['v142_276','v276_277']]){
    assert.equal(middleView(a,b),'mid/'+a);
    assert.equal(middleView(b,a),null);
  }
  assert.equal(middleView('v22_25','torget'),null);
});
test('Båda delarna möts i samma fotografi utan blinkning, även baklänges',()=>{
  for(const direction of [1,-1]){
    let mix=direction===1?0:1,half=direction===1?0:1,previous=half+mix;
    for(let i=0;i<=120;i++){
      const k=direction>0?i/120:1-i/120;
      const s=segment(k,true);
      if(half!==s.half){assert.equal(mix,direction===1?1:0);half=s.half;mix=1-mix}
      mix=mixAt(s.position,mix,direction,1/60,false);
      assert.ok(direction*(half+mix-previous)>=-1e-8);
      previous=half+mix;
    }
    assert.equal(previous,direction===1?2:0);
  }
});
test('Paus mitt i övertoningen lämnar en skarp vy och fortsatt rörelse utan återhopp',()=>{
  for(const m of [.42,.59]){
    let mix=m;
    for(let i=0;i<20;i++)mix=mixAt(.5,mix,0,1/60,true);
    assert.ok(Math.abs(mix-Math.round(m))<.001);
    for(const dir of [-1,1])assert.ok((mixAt(.5,mix,dir,1/60,true)-mix)*dir>=0);
  }
});
test('Stadig horisont håller kameran vågrät utan att ändra hastighet',()=>{
  const m=new Movement();m.comfort=true;
  for(let i=0;i<60;i++)m.tick(1/60,1,true,false,.05,false);
  assert.equal(m.speed,1.5);
  assert.equal(m.camera([.01,.01,.03],[0,0,.001])[2],0);
});
test('Byte mellan framåt och bakåt bromsar innan riktningen vänds',()=>{
  const s=new Street();s.advance(.1,[0,1,1],1,5);
  s.advance(.016,[0,-1,1],1,5);assert.ok(s.vz>0&&s.vz<1);
  for(let i=0;i<20;i++)s.advance(.016,[0,-1,1],1,5);
  assert.ok(s.vz<0);
  for(let i=0;i<40;i++)s.advance(.016,[0,-1,1],1,5);
  assert.equal(s.advance(.016,[0,-1,1],1,5).distance,0);
});

import {balance,match,referenceShift} from './passage.mjs';
import {solePosition} from './winter.mjs';

test('En enda lokal ljuspunkt får inte flytta kameran',()=>{
  const a=new Uint8Array(64*36);
  for(let y=13;y<22;y++)for(let x=8;x<16;x++)a[y*64+x]=Math.sin(x*y)*100+125;
  assert.equal(match(a,a).matched,false);
  for(let i=0;i<a.length;i++)a[i]=Math.sin(i*i)*100+125;
  assert.deepEqual(match(a,a),{matched:true,dx:0,dy:0});
});
test('Riktpunkten hamnar lika i två utsnitt även under zoom',()=>{
  const left=[.52,.5,.75,.9],right=[.5,.5,.88,.94];
  const [dx,dy]=referenceShift('v22_25',1,left,right);
  assert.ok(Math.abs((219/400-left[0]+dx)/left[2]-(205/400-right[0]-dx)/right[2])<1e-8);
  assert.ok(Math.abs((124/225-left[1]+dy)/left[3]-(125/225-right[1]-dy)/right[3])<1e-8);
  assert.equal(referenceShift('okänd',0,left,right),null);
});
test('Tonpassning är begränsad och uteblir när mätningen är osäker',()=>{
  assert.deepEqual(balance(null,[60,90,120]),[0,0,0]);
  assert.deepEqual(balance([20,99,245],[200,99,10]),[.14,0,-.14]);
});
test('Byte av håll mitt på gatan bromsar utan att glida in på nästa gata',()=>{
  const p=new Passage();p.k=.99;p.direction=1;
  p.drive(.016,-1,1.4);assert.equal(p.k,.99);
  for(let i=0;i<8;i++)p.drive(.016,-1,1.4);
  assert.ok(p.k<.95);
  const k=p.k;p.drive(.05,0,1.4);assert.equal(p.k,k);
});
test('Stegets anslag följer sko och fart, snö dämpar bara snöunderlag',()=>{
  const left=acoustics('snow','gata',0,.6,1,.5,1,-1);
  const right=acoustics('snow','gata',0,.6,1,.5,1,1);
  const run=acoustics('hard','gata',0,.6,1,1.6,1,1);
  assert.ok(left.impact<right.impact&&right.impact<run.impact);
  assert.equal(left.powder,1);assert.equal(run.powder,0);
});
test('Spår följer blick och perspektiv vid backning',()=>{
  const mark={x:0,z:1},pos={x:0,z:0};
  const a=solePosition(mark,pos,400,700,[.5,.5,.3,.95]);
  const b=solePosition(mark,pos,400,700,[.56,.5,.3,.95]);
  const c=solePosition(mark,{x:0,z:-.4},400,700,[.5,.5,.3,.95]);
  assert.ok(Math.abs(a.x-b.x-80)<1e-7);
  assert.ok(c.r<a.r&&c.y<a.y);
});
test('Snödrev fyller gamla avtryck även under ett återbesök',()=>{
  const w=new Winter();w.place('A',0);w.imprint({x:0,z:0},1,0);
  for(let i=1;i<=600;i++)w.place('B',i/10,1);
  w.place('A',61);assert.equal(w.tracks.length,0);
});
test('Diagonal spak doserar farten en gång i passagen',()=>{
  const p=new Passage();p.drive(.05,.6,1);
  assert.ok(Math.abs(p.k-.05*.6/1.65)<1e-8);
});
test('Nära snö förflyttas mer än avlägsna ytor för samma sidsteg',()=>{
  const field=d=>geometry(new Uint8Array(129*73*4).fill(d));
  const shift=d=>.5-projectPoint(field(d),.5,.75,.03,0)[0];
  assert.ok(shift(205)>2.5*shift(55));
});

function walkAxis(axis,{hz=60,run=false,deep=false,slow=false,grip=1,time=1}={}){
  const m=new Movement(),s=new Street(),dt=1/hz;
  m.slow=slow;
  for(let i=0;i<Math.round(hz*time);i++){
    m.tick(dt,axis[1]<0?-1:1,run,deep,0,false,1,grip,axis);
    s.advance(dt,axis,m.meanSpeed,m.params[3],grip);
  }
  return {m,s};
}
test('Spaken börjar nära noll och smyg går att dosera',()=>{
  const speed=(v,slow)=>walkAxis([0,1,v],{slow}).m.speed;
  assert.ok(speed(.01)<.013);
  assert.ok(speed(.1,true)<speed(.3,true));
  assert.equal(speed(1,true),.5);
  assert.equal(speed(1,false),1);
});
test('Löpning kräver rörelse framåt. Diagonalens fart ändras kontinuerligt',()=>{
  const speed=z=>walkAxis([Math.sqrt(1-z*z),z,1],{run:true}).m.speed;
  assert.equal(speed(1),1.5);
  assert.equal(speed(0),.78);
  assert.equal(speed(-1),.72);
  for(let i=-99;i<=100;i++)assert.ok(Math.abs(speed(i/100)-speed((i-1)/100))<.016);
});
test('Sämre fäste och djup snö förlänger starten',()=>{
  const start=o=>walkAxis([0,1,1],{time:.2,...o}).s.z;
  assert.ok(start({grip:.36})<start({}));
  assert.ok(start({deep:true})<start({}));
});
test('Lika lång acceleration, inbromsning och sidledsförflyttning vid 30–120 Hz',()=>{
  const samples=[30,60,120].map(hz=>{
    const {s}=walkAxis([0,1,1],{hz,time:.6});
    const start=s.z;
    for(let i=0;i<hz/2;i++)s.advance(1/hz,[1,0,1],.78,5);
    for(let i=0;i<hz;i++)s.advance(1/hz,[0,0,0],0,5);
    return [start,s.x,s.z];
  });
  for(let i=0;i<3;i++)assert.ok(Math.max(...samples.map(v=>v[i]))-Math.min(...samples.map(v=>v[i]))<1e-8);
});
test('Ingen fartspik när en tvärvändning passerar noll',()=>{
  for(const grip of [1,.36]){
    const s=new Street();s.vz=1;s.z=.5;
    for(let i=0;i<65;i++){
      const before=s.vz;
      s.advance(1/120,[0,-1,1],.72,5,grip);
      assert.ok(Math.abs(s.vz-before)<=9.5*grip/120+1e-8);
    }
    assert.equal(s.vz,-.72);
  }
});
test('Paus, mjuk omstart och vändning i samma passage oavsett bildfrekvens',()=>{
  const points=[30,60,120].map(hz=>{
    const p=new Passage();p.k=.47;
    p.drive(.05,0,1);
    assert.equal(p.k,.47);
    for(let i=0;i<hz/5;i++)p.drive(1/hz,1,1);
    assert.ok(p.k<.47+.2/1.65);
    for(let i=0;i<hz/5;i++)p.drive(1/hz,-1,1);
    return p.k;
  });
  assert.ok(Math.max(...points)-Math.min(...points)<1e-8);
});

import {registration,registerViews,Dissolve} from './passage.mjs';
test('Korrigeringen tar hänsyn till stående utsnitt och panorering',()=>{
  const reg=registration('v142_158','v158_157',0,false,{matched:false});
  assert.equal(reg.type,'reference');
  for(const w of [.29,.92])for(const pan of [-1,0,1]){
    const a=[.5+pan*(1-w)/2,.5,w,.88],b=[a[0],.5,w,.97];
    const gap=i=>Math.abs((reg.points[0][i]-a[i])/a[i+2]-(reg.points[1][i]-b[i])/b[i+2]);
    const before=[gap(0),gap(1)];
    registerViews(a,b,reg,.5);
    for(const i of [0,1]){
      assert.ok(gap(i)<before[i]);
      for(const v of [a,b])assert.ok(v[i]>=v[i+2]/2-1e-8&&v[i]<=1-v[i+2]/2+1e-8);
    }
  }
});
test('En gatubild med motsägande geometri får ingen automatisk förskjutning',()=>{
  const m={matched:true,dx:.04,dy:.01};
  assert.equal(registration('v1038_1036','v1036_1039',0,false,m),null);
  assert.equal(registration('v1000_281','v281_129',0,false,m),null);
  assert.equal(registration('v158_157','v142_158',0,false,m).type,'auto');
  assert.equal(registration('v22_25','v25_24',0,false,{matched:false}),null);
});
test('Båda delarna av en passage behåller sina exakta ändlägen',()=>{
  for(const half of [0,1])for(const p of [0,1]){
    const a=[.45,.5,.75,.9],b=[.51,.5,.88,.94];
    const original=[...a,...b];
    registerViews(a,b,registration('v22_25','v25_24',half,true,{}),p);
    assert.deepEqual([...a,...b],original);
  }
});
test('Paus och vändning återupptas utan ett omedelbart hopp i opacitet',()=>{
  for(const hz of [30,60,120])for(const matched of [false,true])for(const dir of [-1,1]){
    const blend=new Dissolve(),dt=1/hz;
    const pos=.5-dir*.012;
    blend.update(pos,dir,dt,matched);
    let still;
    for(let i=0;i<hz/2;i++)still=blend.update(pos,0,dt,matched);
    assert.ok(Math.abs(still-Number(dir<0))<1e-5);
    const next=blend.update(pos+dir*.0001,dir,dt,matched);
    assert.ok(Math.abs(next-still)<.001);
    const middle=blend.update(.5+dir*.04,dir,dt,matched);
    assert.ok(Math.abs(blend.update(.5+dir*.0399,-dir,dt,matched)-middle)<.001);
    assert.equal(blend.update(dir>0?0:1,-dir,dt,matched),Number(dir<0));
  }
});

import {streetCurve,finishStreet,seamRate} from './passage.mjs';
test('Xbox · bibehållen utsnittshastighet vid gränser med och utan mellanbild',()=>{
  const delta=1e-6;
  for(const [end,span] of [[.81,.74],[.39,.37]]){
    const incoming=k=>1+(1/.96-1)*(1-streetCurve(k,span,1/.96-1,true));
    const before=(incoming(1-delta)-incoming(1))/delta;
    assert.ok(Math.abs(before-seamRate)<.00001);
    for(const z of [1.019,1.065,1.10,1.18]){
      const range=1-1/z;
      const outgoing=k=>1-range*streetCurve(k,end,range,false);
      assert.equal(outgoing(0),incoming(1));
      assert.ok(Math.abs((1-outgoing(delta))/delta-before)<.00001);
      for(let j=1;j<=120;j++){
        assert.ok(outgoing(j/120)<=outgoing((j-1)/120)+1e-12);
        assert.ok(incoming(j/120)<=incoming((j-1)/120)+1e-12);
      }
    }
  }
});
test('Xbox · släpp vid olika tidpunkter utan bakåtrörelse',()=>{
  for(const release of [0,.15,.54,.87,.98,1,null]){
    let last=0;
    for(let i=0;i<=120;i++){
      const k=i/120,v=finishStreet(k,release);
      if(release==null||k<=release)assert.equal(v,k);
      assert.ok(v>=last&&v<=1);
      last=v;
    }
    assert.equal(last,1);
  }
});
