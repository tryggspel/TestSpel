import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {streetIds,shoreIds,segment,Reels} from './promenad.mjs';
import {pairs} from './kedjedata.mjs';
import {chainField,allFields} from './flode.mjs';
const world=JSON.parse(readFileSync(new URL('./world-inner.json',import.meta.url))).nodes;
for(const ids of [streetIds,shoreIds])test(ids[0]+' följer kartan i båda riktningarna inom varje steg',()=>{
 const film=ids===shoreIds;
 assert.equal(ids.length,film?7:24);
 for(const [i,id] of ids.slice(0,-1).entries()){
   const p=segment(id,film);
   assert.ok(world[id].exits.some(e=>e.to===p.end));
   assert.equal(p.end,ids[i+1]);
   assert.equal(p.pose(0).blend,0);assert.equal(p.pose(1).blend,1);
   for(let j=0;j<=100;j++){
     assert.ok(Math.abs(p.pose(j/100).blend+p.pose(1-j/100).blend-1)<1e-6);
   }
 }
 assert.equal(segment(ids.at(-1),film),null);
});
test('Flödesfält följer de nya fotoparen och lämnar osäkra träffar orörda',()=>{
 const data=allFields();
 assert.equal(data.length,37*2592);
 assert.equal(pairs.length,23);
 for(const [i,[a,b,old,now]] of pairs.entries()){
   assert.deepEqual([a,b],streetIds.slice(i,i+2));
   assert.ok(now<=old);
   assert.equal(chainField(i),now<old?14+i:-1);
   assert.equal(data.slice((14+i)*2592,(15+i)*2592).some(x=>x!==128),now<old);
 }
});
test('Stopp fryser filmen, utebliven rörelse bryter och samma ruta laddas bara en gång',async()=>{
 const reels=new Reels(),id=shoreIds[0],p={k:0};
 let uploads=0;
 const v={currentTime:0,duration:10,readyState:4,pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
 reels.clips.set(id,{v});
 const gl=new Proxy({createTexture:()=>({}),texImage2D:()=>uploads++,texSubImage2D:()=>uploads++},{get:(o,k)=>o[k]||(()=>{})});
 const clip=await reels.open(id,gl);
 clip.advance(.05,1,1,p);v.currentTime=1;clip.advance(.05,1,1,p);
 for(let i=0;i<60;i++)clip.advance(.05,0,1,p);
 assert.equal(uploads,2);assert.equal(p.k,.1);assert.ok(v.paused);
 assert.throws(()=>{for(let i=0;i<30;i++)clip.advance(.05,1,1,p)},/stannade/);
 clip.stop();
});
test('Bakåtrörelse samlas under avkodningen utan att avbryta pågående sökning',async()=>{
 const reels=new Reels(),id=shoreIds[0],p={k:.5};
 const v={currentTime:0,duration:10,readyState:4,pause(){},seekable:{length:1,end:()=>10}};
 reels.clips.set(id,{v});
 const gl=new Proxy({createTexture:()=>({})},{get:(o,k)=>o[k]||(()=>{})});
 const clip=await reels.open(id,gl);
 v.currentTime=5;
 for(let i=0;i<3;i++)clip.advance(.025,-1,1,p);
 const first=v.currentTime;
 assert.ok(first<5);
 v.seeking=true;
 for(let i=0;i<8;i++)clip.advance(.025,-1,1,p);
 assert.equal(v.currentTime,first);
 v.seeking=false;
 clip.advance(.025,-1,1,p);
 assert.ok(v.currentTime<first-.1&&v.currentTime>=4.8);
 assert.equal(p.k,first/10);
 clip.stop();
});
