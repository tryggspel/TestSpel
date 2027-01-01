import test from 'node:test';
import assert from 'node:assert/strict';
import {kingPace,kingFrames,kingPose,kingSeconds,RestFocus} from './kungsgatan.mjs';

test('Kungsgatan · bara granskade vyer, samma motiv vid skarven',()=>{
  let last=kingPose(0);
  assert.equal(kingSeconds,10);
  for(let n=1;n<=4000;n++){
    const p=kingPose(n/4000);
    assert.ok(p.blend>=0&&p.blend<=1);
    assert.ok(p.i+p.blend>=last.i+last.blend);
    assert.ok(p.i+1<kingFrames.length);
    if(p.i!==last.i){
      assert.equal(last.blend,1);assert.equal(p.blend,0);
      assert.equal(p.i,last.i+1);
      assert.ok(Math.abs(last.to[0]-p.from[0])<.001);
    }
    last=p;
  }
  assert.equal(last.i+1,kingFrames.length-1);
  assert.equal(last.blend,1);
});
test('Stopp ger ett skarpt foto även mitt i en övergång',()=>{
  for(const fps of [20,30,60,120])for(const k of [.075,.25,.397,.58,.856]){
    const f=new RestFocus(),p=kingPose(k);
    let r;
    for(let i=0;i<fps*.2;i++)r=f.apply(p,false,1/fps);
    assert.equal(r.detail+0,0);
    assert.ok([0,1].includes(r.mix));
    for(let i=0;i<fps*.2;i++)r=f.apply(p,true,1/fps);
    assert.equal(r.mix,p.blend);
  }
});

test('Bara iPhone med pekspak framåt på Kungsgatan får högre fart',()=>{
  const touch=new Map([['touch',{}]]);
  assert.equal(kingPace(true,touch,1,6),1.2);
  assert.equal(kingPace(false,touch,1,6),1);
  assert.equal(kingPace(true,touch,1,2),1);
  for(const z of [-1,0])assert.equal(kingPace(true,touch,z,6),1);
  for(const key of ['w','arrowup','arrowpad','pad']){
    const keys=new Map([[key,{}]]);
    assert.equal(kingPace(true,keys,1,6),1);
    keys.set('touch',{});
    assert.equal(kingPace(true,keys,1,6),1);
  }
});
