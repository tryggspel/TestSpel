import test from 'node:test';
import assert from 'node:assert/strict';
import {addHill,climb,Signals,countHints,ridgeText} from './slalom.mjs';
import {balance,neutral} from './tonkurva.mjs';
import {shore} from './skutberget.mjs';
import {kingFrames} from './kungsgatan.mjs';
test('Avstickaren har en retur och bevarar de gamla vägarna',()=>{
  const n={sk_slalom:{zone:'park',cam:{x:0,y:0,z:0},exits:[{to:'v9303_0'}]}};
  addHill(n);addHill(n);
  assert.deepEqual(n.sk_slalom.exits.map(e=>e.to),['v9303_0',climb.end]);
  assert.equal(n[climb.end].exits[0].to,climb.source);
  assert.equal(n[climb.end].img,climb.frames.at(-1));
});
test('Stopp krävs, delstopp adderas inte, backning kan återvinna en signal',()=>{
  const s=new Signals();
  s.step(.25,true,1);s.step(.25,false,.3);s.step(.26,true,.05);s.step(.26,false,.3);
  assert.equal(s.mask,0);
  s.step(.75,false,.5);assert.equal(countHints(s.mask),1);
  assert.match(s.step(.9,true,.1),/Backa/);
  const retry=new Signals(s.mask);
  retry.step(.25,false,.5);retry.step(.25,false,1);
  assert.equal(retry.mask,3);
  assert.notEqual(ridgeText('lift'),ridgeText('leave'));
});
test('Både skarvar och ändlägen håller rätt fotografi',()=>{
  let last=0;
  for(let n=0;n<=1000;n++){
    const p=climb.pose(n/1000),v=p.i+p.blend;
    assert.ok(v>=last&&v-last<.02);last=v;
    assert.ok(p.from[3]>=0&&p.to[3]<=0);
  }
  assert.equal(last,climb.frames.length-1);
  assert.equal(climb.pose(.99,2).i,0);
});
test('Färgbalansen har fasta ändpunkter och begränsat utslag',()=>{
  for(const series of [climb.frames,shore.frames,kingFrames]){
    const a=balance(series);
    assert.equal(a[0],neutral);assert.equal(a.at(-1),neutral);
    for(const g of a.slice(1,-1)){
      assert.ok(g.some(x=>x!==0));assert.ok(g.every(x=>Math.abs(x)<=.1051));
    }
  }
});
