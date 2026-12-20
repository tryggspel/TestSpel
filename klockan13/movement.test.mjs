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
