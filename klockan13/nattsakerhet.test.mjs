import test from 'node:test';
import assert from 'node:assert/strict';
import {accepts,nextEvent,parseSave} from './nattsakerhet.mjs';
import {readPair} from './runtime.mjs';
const seed={v:2,night:5,t:1234,k:{},inv:[],f:{},at:15};

test('Nyare skadad fil får inte tränga ut läsbar reserv',()=>{
 for(const bad of [{night:14},{night:0},{t:'9'},{t:-1},{at:'senare'},{k:[]},{inv:{}},{f:[]}]){
   const store={getItem:k=>JSON.stringify(k==='bak'?seed:{...seed,at:45,...bad})};
   const pair=readPair(store,'save','bak',parseSave);
   assert.deepEqual(pair.best,seed);
   assert.equal(pair.damaged,false);
 }
});
test('Noll slag identifierar fortfarande rätt roll i äldre koder',()=>{
 for(const [role,id] of [['ellen','e_raknade'],['portier','counted']]){
   const other=role==='ellen'?'portier':'ellen';
   for(const s of [{...seed,role},{...seed,k:{[id]:0}}]){
     assert.equal(accepts(s,other),false);
     assert.equal(accepts(s,role),true);
   }
 }
 assert.equal(accepts(seed,'ellen'),true);
 assert.equal(accepts(seed,'portier'),true);
});
test('Bänken stannar bara vid en möjlig kommande händelse',()=>{
 const s={...seed,calls:{old:1},sms:{seen:1}};
 const event={night:5,at:1300},gate=e=>e.g||0;
 const calls={old:event,later:{...event,g:-1},past:{...event,g:2},wrong:{...event,night:6},locked:{...event,when:()=>false}};
 const feed=[{...event,id:'seen'},{...event,id:'next',g:1},{...event,id:'a',at:1220}];
 assert.equal(nextEvent(s,calls,feed,gate,3600),3600);
 calls.ring={...event,at:1470,g:1};
 assert.equal(nextEvent(s,calls,feed,gate,3600),1470);
 feed.push({...event,id:'b'});
 assert.equal(nextEvent(s,calls,feed,gate,3600),1300);
});
