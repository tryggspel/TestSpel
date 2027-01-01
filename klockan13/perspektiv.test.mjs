import test from 'node:test';
import assert from 'node:assert/strict';
import {views,project,match,Planes,tracks,locate} from './perspektiv.mjs';
import {shore} from './skutberget.mjs';
import {approach,climb} from './slalom.mjs';

test('Samma lykta efter panorering, även när listans ordning ändras',()=>{
  const a=views['strand/1'],b=views['strand/2'];
  for(const order of [b,b.slice().reverse()]){
    const p=match(a,order,-61);
    assert.deepEqual(p.map(([l,r])=>[l[1],r[1]]),[[155,49],[355,293],[420,331]]);
    assert.equal(new Set(p.map(x=>x[1])).size,p.length);
  }
  assert.equal(match([[3,90,226,192,87]],[[3,93,177,76,45]]).length,0);
  assert.equal(tracks('saknas','strand/2').length,0);
});
test('Ljusmätning avstår utan källa, flyttar högst två pixlar',()=>{
  const a=views['strand/1'][2],rgb=new Uint8ClampedArray(480*270*4);
  assert.equal(locate(a,rgb),a);
  rgb.fill(255,4*(44*480+411),4*(44*480+418));
  assert.equal(locate(a,rgb)[3],118);
});
test('Förstoring beror på avstånd, även då objekt passerar bildens kant',()=>{
  const a=[1,300,135,100,10],b=[1,360,145,200,20];
  assert.ok(Math.abs(project(a,b,.5)[2]-400/3)<1e-8);
  assert.equal(project(a,b,.5)[0],320);
  assert.ok(tracks('backe/3','backe/4').some(([p,q])=>p[0]===3&&q[1]<0));
});
for(const route of [shore,approach,climb]){
  test(route.label+' · alla delsträckor går att backa exakt utan krympning framåt',()=>{
    const planes=new Planes(route.frames);
    const previous=new Map(),history=[];
    for(let n=0;n<=1200;n++){
      const {i,x}=route.pose(n/1200);
      planes.update(i,x);
      assert.ok(planes.count>=1&&planes.count<=4);
      const values=Array.from(planes.dest.slice(0,4*planes.count));
      assert.ok(values.every(Number.isFinite));
      for(let j=0;j<planes.count;j++){
        const key=i+'-'+j,old=previous.get(key),v=values.slice(4*j,4*j+3);
        if(old){
          assert.ok(v[2]>=old[2]);
          assert.ok(Math.hypot(...v.map((a,k)=>a-old[k]))<6);
        }
        previous.set(key,v);
      }
      history.push(values);
    }
    for(let n=1200;n>=0;n--){
      const {i,x}=route.pose(n/1200);
      planes.update(i,x);
      assert.deepEqual(Array.from(planes.dest.slice(0,4*planes.count)),history[n]);
    }
  });
}
test('Ansatsens tre lager behåller rätt ordning i övergången',()=>{
  const plan=new Planes(approach.frames);
  plan.update(0,.5);
  assert.deepEqual([plan.dest[3],plan.dest[7],plan.dest[11]],[4,3,1]);
  assert.ok(plan.dest[0]<plan.dest[4]&&plan.dest[4]<plan.dest[8]);
  assert.equal(new Planes([shore.source,shore.end]).list[0].pairs.length,0);
});
