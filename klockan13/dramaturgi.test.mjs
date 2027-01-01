import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STEPS,WHY,SPOTS,actEnd} from './story.js?v=2111';
import {installTrails,sceneSpot} from './vinter.mjs';
import {epilogue} from './vinter17.mjs';
import {letters,sideSpot,current} from './sidobrev.mjs';
const world=JSON.parse(readFileSync('world-inner.json')).nodes;
const all=new Set();
function survey(ellen){
 const steps=[...STEPS];installTrails(steps,{...WHY},ellen);
 let night=1;
 const order=steps.map(s=>s.id);
 assert.equal(new Set(order).size,order.length);
 for(const step of steps){
   if(/^ett/.test(step.id)){assert.equal(step.node,null);night++;continue}
   if(step.node)all.add(step.node);
   if(!step.id.includes('spar_'))continue;
   assert.equal(step.night,night);
   const s={node:step.node,night,k:{}};
   assert.equal(step.done(s),false);
   if(step.scene.hill){s.k.liftVal='leave'}
   else{
     let calls=0;
     const a={note(){},save(){},say(t){calls++;assert.ok(t.length>20)}};
     const spot=sceneSpot(step);
     spot.act(s,a);spot.act(s,a);
     assert.equal(calls,1);
   }
   assert.equal(step.done(JSON.parse(JSON.stringify(s))),true);
   assert.equal(step.done({...s,k:{},night:night+1}),true);
 }
 assert.equal(night,13);
 return order;
}
test('Robin lämnar torget, klarar backen och avslutar natt 11 i tornet',()=>{
 const ids=survey(false);
 assert.deepEqual(ids.slice(0,7),['figur','glas','hem','spar_v1067_1068','spar_v1073_1074','ett','staty']);
 assert.ok(ids.indexOf('spar_sk_slalom')<ids.indexOf('vinter_sk_utsikten'));
 assert.deepEqual(ids.slice(ids.indexOf('ett11')-2,ids.indexOf('ett11')),['tavla','kedjan']);
 const hands=SPOTS.torn_tavla.find(s=>s.id==='visarna');
 assert.equal(hands.when({night:9,k:{}}),false);
 assert.equal(hands.when({night:11,k:{}}),true);
});
test('Fem promenader och tjugo självständiga lässtopp överlever omladdning',()=>{
 let s={k:{}},calls=0;
 for(const [i,[,stops]] of letters.entries()){
  for(const [id] of stops){
   assert.ok(world[id]);all.add(id);
   assert.equal(current(s.k,i)[0],id);
   s.node=id;
   const spot=sideSpot(s,id);
   for(let j=0;j<2;j++)spot.act(s,{say(){calls++},note(){},sfx(){}});
   s=JSON.parse(JSON.stringify(s));
  }
  assert.equal(current(s.k,i),null);
 }
 assert.equal(calls,20);
});
test('Ellen slipper gå tillbaka efter telefonen. Båda rollerna når de fyra områdena i manus tillsammans',async()=>{
 globalThis.location={search:'?ellen'};
 await import('./ellen.js?v=2111');
 const ids=survey(true);
 assert.ok(ids.indexOf('e_telefon')<ids.indexOf('e_banken'));
 const areas=Object.keys(world).filter(x=>/^(sk|mb|orr|ih)_/.test(x));
 assert.equal(areas.length,39);
 assert.deepEqual(areas.filter(id=>!all.has(id)),[]);
 assert.deepEqual(Object.keys(world).filter(id=>!/^v\d/.test(id)&&!all.has(id)),[]);
});
test('Kaffet kräver både handen och femte raden. Det förlorade namnet kommer inte tillbaka',()=>{
 const final=SPOTS.torget.find(x=>x.id==='final');
 for(const e_hand of [0,1])for(const e_rader of [0,4,5,6]){
  const s={night:13,k:{gl:4,e_rad:'hem',e_bakom:1,e_kor:1,e_hand,e_rader,e_sms:'lampan'}};
  let options;
  final.act(s,{choose:(_,o)=>options=o,end(){}});
  const cup=options.find(([label])=>label.includes('kaffet'));
  assert.equal(!!cup,!!e_hand&&e_rader>=5);
  if(!cup)continue;
  cup[1]();
  assert.equal(s.k.slut,'kaffe');assert.equal(s.k.gl,4);
  assert.match(actEnd(s),/diskar båda/);
  assert.match(epilogue(s,true,[])[0].sub,/locket/);
 }
});
