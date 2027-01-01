import test from 'node:test';
import assert from 'node:assert/strict';
import {capture,question,reply,trace,returned} from './andra-sidan.mjs';
import {scene,makeBed} from './vinterljud.mjs';
test('Ett solospel fortsätter utan nytt val eller import av främmande text',()=>{
 for(const other of [null,{}, {tecken:'<img>',kvarn:'__proto__'}]){
  for(const ellen of [true,false]){
   const k={};capture(k,other,ellen);
   assert.equal(question(k),null);assert.equal(trace(k),'');assert.equal(reply(k,1),false);
  }
 }
 assert.equal(trace({slinga:'<script>',slingval:1}),'');
});
for(const code of ['tyg','lopp','karta','skratt','dubbel','tyst']){
 test('Båda svaren sparas en gång för '+code,()=>{
  const ellen=['dubbel','tyst'].includes(code),field=ellen?'tecken':['tyg','lopp'].includes(code)?'strand':'kvarn';
  const lines=new Set();
  for(const i of [1,2]){
   const other={[field]:code},k={};capture(k,other,ellen);capture(k,null,ellen);
   assert.equal(k.slinga,code);
   assert.equal(question(k).choices.length,2);
   assert.equal(reply(k,3),false);assert.equal(reply(k,i),true);assert.equal(reply(k,3-i),false);
   const saved=JSON.parse(JSON.stringify(k));
   assert.equal(question(saved),null);assert.ok(trace(saved));
   assert.equal(returned(other,saved,!ellen),trace(saved));
   assert.equal(returned({},saved,!ellen),'');
   lines.add(trace(saved));
  }
  assert.equal(lines.size,2);
 });
}
test('Ett minne Ellen förlorar före slutet får inget svar',()=>{
 const e={strand:'tyg',kvarn:'karta'},r={tecken:'tyst'};
 capture(r,e,false);reply(r,2);assert.equal(r.slinga,'karta');
 e.raddat='tyg';assert.equal(returned(e,r,true),'');
 const again={tecken:'tyst'};capture(again,e,false);assert.equal(again.slinga,'tyg');
});
test('Sex avgränsade ljudmiljöer med tysta ändpunkter och plats för berättelsen',()=>{
 const codes=new Set();
 for(const name of ['Stora torget','Mariebergsskogen','Älvgatan','Inre hamn','Orrholmen','Skutberget']){
  const p={name,gain:1,pan:-1},a=scene(p,1,false);
  codes.add(a.spec[0]);assert.equal(a.pan,-.8);assert.ok(scene(p,1,true).volume<a.volume*.1);
  assert.equal(scene(p,13,false),null);
  const x=makeBed({createBuffer:(_,n)=>{const a=new Float32Array(n);return {getChannelData:()=>a}}},a.spec).getChannelData();
  assert.ok(x[0]===0&&x.at(-1)===0);
  assert.ok(x.some(s=>Math.abs(s)>.05)&&x.every(s=>Number.isFinite(s)&&Math.abs(s)<1));
 }
 assert.equal(codes.size,6);
});
import {followVisibility} from './reseljud.mjs';
test('Utmaningen respekterar paus, avbrott och avslut',()=>{
 const page=new EventTarget(),ac=new EventTarget();
 const change=hidden=>{page.hidden=hidden;page.dispatchEvent(new Event('visibilitychange'))};
 let count=0;
 Object.assign(ac,{state:'running',async suspend(){this.state='suspended';count++},async resume(){this.state='running';count++}});
 const detach=followVisibility(ac,page);
 change(true);change(true);assert.equal(ac.state,'suspended');
 change(false);assert.equal(ac.state,'running');assert.equal(count,2);
 ac.state='suspended';change(true);change(false);assert.equal(count,2);
 ac.state='running';change(true);detach();change(false);assert.equal(count,3);
});
