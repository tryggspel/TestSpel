import test from 'node:test';
import assert from 'node:assert/strict';
import {grid,Rail,stabilize} from './flode.mjs';
import {checks} from './flodesdata.mjs';
import {shore} from './skutberget.mjs';
import {climb,approach} from './slalom.mjs';
import {kingSource,kingSpans,kingPose,kingSeconds} from './kungsgatan.mjs';
const city={source:kingSource,spans:kingSpans,pose:kingPose,seconds:kingSeconds};
test('Fältet rymmer 14 bildpar, utan överstyrda eller försämrade par',()=>{
  const data=grid();
  assert.equal(data.length,36288);
  for(const [i,[,,before,after]] of checks.entries()){
    const slice=data.subarray(i*2592,(i+1)*2592);
    assert.ok(after<=before);
    assert.equal(slice.some(x=>x!==128),after<before);
    for(let n=0;n<slice.length;n+=2){
      assert.ok(Math.hypot(slice[n]-128,slice[n+1]-128)<=161);
      for(const d of [2,96])if(n>=d&&(d!==2||n%96))
        assert.ok(Math.hypot(slice[n]-slice[n-d],slice[n+1]-slice[n+1-d])<40);
    }
  }
});
for(const [name,route] of Object.entries({kungsgatan:city,skutberget:shore,slalom:climb,stugan:approach})){
 test(name+' · kontinuerlig hastighet, rätt bildpar och exakt retur',()=>{
   const r=new Rail(route);
   let t=0;
   for(const [i,d] of route.spans.entries()){
     const mid=route.pose((t+d/2)/route.seconds),a=structuredClone(mid);
     const field=r.apply(mid);
     assert.deepEqual(mid,a);
     assert.deepEqual(checks[r.first+i].slice(0,2),[name,i]);
     assert.equal(field===-1,checks[r.first+i][2]===checks[r.first+i][3]);
     t+=d;
     if(i===route.spans.length-1)break;
     const e=.000001,left=route.pose((t-e)/route.seconds),right=route.pose((t+e)/route.seconds);
     r.apply(left);r.apply(right);
     for(const j of [0,1,3])assert.ok(Math.abs((left.to[j]+right.from[j])/e)<.00001);
   }
   assert.ok(Math.abs(t-route.seconds)<1e-8);
   const get=k=>{const p=route.pose(k);r.apply(p);return p};
   const forward=Array.from({length:601},(_,i)=>get(i/600));
   for(let i=600;i>=0;i--){
     const p=get(i/600);
     assert.deepEqual(p,forward[i]);
     assert.ok(p.from[3]>=-1e-7&&p.to[3]<=1e-7);
     if(i>0&&p.i===forward[i-1].i)assert.ok(p.from[3]>=forward[i-1].from[3]);
   }
 });
}
test('Stabilisering respekterar sträckans ändar och tom rörelse',()=>{
  assert.deepEqual(stabilize([1,1,1],1,false,0),[1,1,1]);
  assert.deepEqual(stabilize([0,0,0],1,true,1),[0,0,0]);
  assert.ok(stabilize([1,1,1],1,true,1)[1]>stabilize([1,1,1],1,false,1)[1]);
});
