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
