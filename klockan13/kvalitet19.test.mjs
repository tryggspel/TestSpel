import test from 'node:test';
import assert from 'node:assert/strict';
import {placeCue} from './platsljud.mjs';
import {Reels,shoreIds,segment,photoSeconds} from './promenad.mjs';
import {localSound} from './narvaro.mjs';
test('Samma källa följer blicken och blir dov bakom spelaren',()=>{
 const hear=yaw=>placeCue(localSound({x:-290,z:1720,yaw},0));
 assert.ok(hear(0).pan>0&&hear(180).pan<0);
 assert.equal(hear(180).blocked,true);
 assert.equal(hear(0).kind,'jetty');
 assert.ok(hear(180).distance>hear(0).distance);
 assert.equal(placeCue({name:'Orrholmen',gain:.05}),null);
 assert.equal(placeCue(null),null);
});
test('En enda film på långsam uppkoppling, återkalla gammal blob när vi går vidare',()=>{
 const reels=new Reels(),id=shoreIds[0],paused=[];
 for(const key of shoreIds.slice(0,2))reels.clips.set(key,{abort:new AbortController(),v:{
   pause(){paused.push(key)},removeAttribute(){},load(){}},url:URL.createObjectURL(new Blob())});
 reels.warm(id,false,true);
 assert.deepEqual([...reels.clips.keys()],[id]);
 reels.warm(null,false);
 assert.equal(reels.clips.size,0);
 assert.deepEqual(paused,[shoreIds[1],id]);
});
test('Stillbilder får vanlig gångtid när filmen saknas',async()=>{
 const reels=new Reels();
 assert.equal(await reels.open(shoreIds[0],null),null);
 assert.equal(photoSeconds,segment('v172_173',false).seconds);
 assert.ok(photoSeconds<4);
});
import {Cache} from './runtime.mjs';
test('Bakgrundsläge frigör bara oanvända texturer och behåller vanlig budget',()=>{
 const freed=[],cache=new Cache(100,10,data=>freed.push(data));
 for(const key of ['A','B','före','nästa'])cache.add(key,key,10);
 cache.trim(new Set(['A','B']),true);
 assert.deepEqual(freed,['före','nästa']);
 assert.equal(cache.bytes,20);
 cache.add('ny','ny',10);cache.trim(new Set());
 assert.equal(cache.bytes,30);
});
import {streetPose,pacePose} from './fotgang.mjs';
test('Korrigeringen minskar skalskillnaden utan att bromsa marken eller ändra vilobilden',()=>{
 for(const [a,b] of [['v7_6','v6_5'],['v140_108','v108_240'],['v99_269','v269_270']]){
  assert.deepEqual(streetPose(0,a,b),pacePose(0));
  for(let i=-100;i<100;i++){
   const k=i/100,p=streetPose(k,a,b);
   assert.equal(p.depth,pacePose(k).depth);
   assert.ok(p.zoom<streetPose(k+.01,a,b).zoom);
   assert.deepEqual(streetPose(k,b,a),pacePose(k));
  }
  assert.ok(streetPose(.5,a,b).zoom/streetPose(-.5,a,b).zoom<1.013);
 }
});
