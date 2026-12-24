import test from 'node:test';
import assert from 'node:assert/strict';
import {shore} from './skutberget.mjs';
import {RestFocus} from './kungsgatan.mjs';
test('Stranden håller bildordningen och kommer tillbaka samma väg',()=>{
  let last=0;
  assert.equal(shore.frames[0],'inner/'+shore.source);
  assert.equal(shore.frames.at(-1),'inner/'+shore.end);
  for(let n=0;n<=2000;n++){
    const p=shore.pose(n/2000),pos=p.i+p.blend;
    assert.ok(pos>=last&&pos-last<.01);
    assert.ok([...p.from,...p.to,p.detail].every(Number.isFinite));
    assert.ok(p.from[3]>=0&&p.to[3]<=0);
    last=pos;
  }
  assert.equal(last,shore.frames.length-1);
  assert.equal(shore.seconds,6);
});
test('En enda exponering vid stopp i samtliga bildbyten',()=>{
  for(let n=0;n<=80;n++){
    const f=new RestFocus(),p=shore.pose(n/80);
    f.apply(p,true,.05);
    const {mix,detail}=f.apply(p,false,.15);
    assert.ok(mix===0||mix===1);
    assert.ok(detail===0);
  }
});
test('Pekspakens ökning gäller bara framåt på iPhone med hela serien',()=>{
  const touch=new Set(['touch']);
  assert.equal(shore.pace(true,touch,1,shore.frames.length),1.2);
  assert.equal(shore.pace(true,touch,-1,6),1);
  assert.equal(shore.pace(true,touch,1,2),1);
  assert.equal(shore.pose(.9,2).i,0);
  assert.equal(shore.pace(true,new Set(['pad']),1,6),1);
});
