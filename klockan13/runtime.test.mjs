import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Cache,Photos,FrameTimes,textureBytes,readPair,writePair,savedState} from './runtime.mjs';

test('En enda nivå för djup, hela kedjan för färg även vid udda storlek',()=>{
  assert.equal(textureBytes(1376,768,true),1056768);
  assert.equal(textureBytes(7,3,false),3*(21+3+1));
});
test('En aktiv bild överlever trimning och senast visad bild prioriteras',()=>{
  const freed=[],cache=new Cache(9,3,v=>freed.push(v));
  for(const name of ['A','B','C'])cache.add(name,name,3);
  cache.get('B');cache.add('D','D',4);
  cache.trim(new Set(['A','D']));
  assert.deepEqual(freed,['C','B']);assert.equal(cache.bytes,7);
  cache.add('E','E',15);cache.trim(new Set(['E']));
  assert.equal(cache.get('E'),'E');cache.trim(new Set());assert.equal(cache.bytes,0);
});
test('En gemensam hämtning vid samtidig förladdning och gång',async()=>{
  let calls=0;
  const photos=new Photos(new Cache(500,3),async()=>{calls++;return {naturalWidth:10,naturalHeight:10}},()=>new Set());
  const a=photos.load('a.jpg'),b=photos.load('a.jpg');
  assert.equal(a,b);await a;await photos.load('a.jpg');
  assert.equal(calls,1);assert.equal(photos.pending.size,0);assert.equal(photos.cache.bytes,400);
});
test('Saknat stort foto får reservbild. Djup får aldrig ersättas med ett färgfoto.',async()=>{
  const calls=[];
  const photos=new Photos(new Cache(500,3),async src=>{
    calls.push(src);if(src!=='a_m.jpg')throw Error('offline');
    return {naturalWidth:1,naturalHeight:1};
  },()=>new Set());
  await photos.load('a.jpg');
  await assert.rejects(photos.load('a_d.jpg'));await assert.rejects(photos.load('a_d.jpg'));
  assert.deepEqual(calls,['a.jpg','a_m.jpg','a_d.jpg','a_d.jpg']);
  assert.equal(photos.fallbacks,1);assert.equal(photos.pending.size,0);
});
test('Bildtider har begränsat minne och rätt percentiler',()=>{
  const f=new FrameTimes();f.record(4000);
  for(let i=1;i<=240;i++)f.record(i);
  assert.deepEqual(f.snapshot(),{frames:240,p50:120,p95:228,slow:190});
});
test('Kartresans tillfälliga plats hamnar inte i sparningen',()=>{
  const s={node:'glimt',t:30,city:{v22_87:1}};
  const out=JSON.parse(savedState(s,'start',120));
  assert.equal(s.node,'glimt');assert.equal(out.node,'start');assert.equal(out.t,30);
  assert.deepEqual(out.city,s.city);
});
test('Återställning med en trasig kopia och skrivfel på den andra',()=>{
  const data=new Map([['a','fel'],['b','{"at":8}']]);
  const storage={getItem:k=>data.get(k)??null,setItem(k,v){if(k==='a')throw Error();data.set(k,v)}};
  const parse=v=>{try{return JSON.parse(v)}catch{return null}};
  assert.equal(readPair(storage,'a','b',parse).best.at,8);
  assert.equal(writePair(storage,'a','b','{"at":9}'),1);
  data.set('a','{"at":10}');assert.equal(readPair(storage,'a','b',parse).best.at,10);
  data.set('a','fel');data.set('b','fel');assert.equal(readPair(storage,'a','b',parse).damaged,true);
});
test('Kartans alla utgångar har mål och alla platser har väg tillbaka till starten',()=>{
  const {nodes,start}=JSON.parse(readFileSync(new URL('./world-inner.json',import.meta.url)));
  const reverse=new Map(Object.keys(nodes).map(id=>[id,[]]));
  for(const [id,n] of Object.entries(nodes)){
    assert.ok(n.img&&Number.isFinite(n.cam.x)&&Number.isFinite(n.cam.z),id);
    for(const e of n.exits){
      assert.ok(reverse.has(e.to),id+' → '+e.to);reverse.get(e.to).push(id);
    }
  }
  const returns=new Set([start]);
  for(const id of returns)for(const from of reverse.get(id))returns.add(from);
  assert.equal(returns.size,reverse.size);
});
