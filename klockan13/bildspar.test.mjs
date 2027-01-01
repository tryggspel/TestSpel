import {test} from 'node:test';
import assert from 'node:assert/strict';
import {frames,available,solved,hit,decideFrame,keep,photoWake,photoEnding,sealPhoto,revisit,album} from './bildspar.mjs';
import {STEPS,WHY} from './story.js?v=2111';
import {installTrails} from './vinter.mjs';
const role=e=>({k:Object.fromEntries(frames.map(f=>[e?f.e:f.r,1])),night:12});
test('Tretton bildspår har giltiga områden, tre svar och unika nycklar',()=>{
 assert.equal(frames.length,13);
 assert.equal(frames.filter(f=>f.after).length,11);
 assert.equal(new Set(frames.map(f=>f.id)).size,13);
 for(const f of frames){
   const [l,t,r,b]=f.box;
   assert.ok(hit(f,(l+r)/2,(t+b)/2)&&!hit(f,0,0)&&l<r&&t<b&&l>=0&&t>=0&&r<=1&&b<=1);
   assert.ok(f.options[f.right]&&f.options.length===3);
   assert.notEqual(f.ellen,f.robin);
 }
});
test('Båda manusen låser upp alla bilder via befintliga händelser',async()=>{
 for(const ellen of [false,true]){
   if(ellen){globalThis.location={search:'?ellen'};await import('./ellen.js?v=2111')}
   const steps=[...STEPS];installTrails(steps,{...WHY},ellen);
   const flags=new Set(steps.map(x=>x.id));
   for(const f of frames){
     const key=ellen?f.e:f.r;
     const id=({fonster:'hem',liftVal:'spar_sk_slalom',hallord:'hall'})[key]||key;
     assert.ok(flags.has(id),id);
     assert.deepEqual(available({k:{[key]:1}},ellen),[f]);
   }
 }
});
test('Låsta bilder, feltryck och dubbeltryck ger inga extra fynd',()=>{
 const s={k:{},night:1},f=frames[0];
 assert.equal(album(s,false),'');
 assert.equal(decideFrame(s,false,f,true),false);
 s.k.figur=1;
 assert.equal(decideFrame(s,false,f,false),false);
 assert.equal(keep(s,false,f),false);
 assert.ok(decideFrame(s,false,f,true));
 assert.equal(decideFrame(s,false,f,true),false);
 assert.ok(solved(JSON.parse(JSON.stringify(s.k)),f));
});
test('Valet fungerar i båda riktningarna och fryser vid sista uppvaknandet',()=>{
 for(const e of [false,true])for(const f of frames){
  const first=role(e),second=role(!e);
  assert.ok(decideFrame(first,e,f,true)&&keep(first,e,f));
  assert.ok(decideFrame(second,!e,f,true,first.k)&&keep(second,!e,f));
  assert.equal(second.k['delad_'+f.id],1);
  first.night=13;
  sealPhoto(first,e,second.k);
  assert.ok(photoWake(first,e).includes(e?f.robin:f.ellen));
  assert.equal(keep(first,e,frames[2]),false);
  const loaded=JSON.parse(JSON.stringify(first));
  sealPhoto(loaded,e,null);
  assert.ok(photoEnding(loaded,e).includes('tumavtryck'));
  loaded.k.timeout=1;
  assert.equal(photoEnding(loaded,e),'');
 }
});
test('Bara fyra utomhusplatser byter fotografi vid återbesök',()=>{
 const s=role(false);
 let n=0;
 for(const f of frames){
  assert.equal(revisit(s,f.before,false),null);
  decideFrame(s,false,f,true);
  if(revisit(s,f.before,false)){n++;assert.equal(revisit(s,f.before,false),f.after)}
 }
 assert.equal(n,4);
 assert.equal(revisit(s,'torget',false),null);
});
