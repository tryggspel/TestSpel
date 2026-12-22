import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chapter,archive,epilogue,lastLine,response,record} from './vinter17.mjs';
import {closeNight} from './natter.mjs';
import {trails,sceneSpot} from './vinter.mjs';
const a={fonster:1,st2:1,logg:1,handen:'tryck',sang:1,scen:'stilla',krypta:1,annika_val:'ga',tecken:'tyst',ma1:1,pappa:1,akt:'tagen'};
const b={e_telefon:1,e_kur:1,strand:'tyg',utrop:'svara',e_ryde:1,kvarn:'skratt',e_lada:1,e_kor:1,e_staty:1,e_lykta:1,e_buss:1,e_panna:1};
for(const e of [false,true])test('Tretton kapitel utan falska avslut · '+(e?'Ellen':'Robin'),()=>{
 const titles=new Set();
 for(let night=1;night<=13;night++){
   const s={night,k:e?b:a},c=chapter(s,e);
   titles.add(c.title);assert.ok(c.question);
   assert.equal(chapter({night,k:{}},e).answer,'');
   const end=closeNight(s,e,c.answer);
   if(night<13){assert.ok(c.answer);assert.ok(end.includes(c.answer))}
   assert.ok(end.split('\n\n').length<=3);
 }
 assert.equal(titles.size,13)
});
test('En återkomst på samma gata får ett svar på en senare natt',()=>{
 const s={night:7,k:{handen:'tryck'},node:'A',f:{}},d={pressure:0,rest:7};
 const cue=response(s,false,d,0);
 assert.equal(cue.kind,'pair');record(s,cue);
 assert.equal(response(s,false,d,0),null);
 const next=JSON.parse(JSON.stringify({...s,f:{},night:8}));
 const echo=response(next,false,d,0);assert.equal(echo.kind,'third');
 record(next,echo);assert.ok(!next.k.trace17);
 assert.equal(response({...s,f:{},night:13},false,d,3),null);
 assert.equal(response({...s,f:{}},false,{...d,pressure:.8},2),null);
});
test('Handlingar, glömska och sparade minnen styr ljud och film',()=>{
 const s={night:8,k:{...b,raddat:'tyg',e_sms:'kommer'},f:{}};
 const d={rest:6,pressure:0};
 assert.equal(response(s,true,d,0).kind,'paper');
 assert.equal(response(s,true,d,2).kind,'relay');
 assert.equal(response(s,true,{...d,flight:4},0).kind,'chain');
 assert.equal(response(s,true,{...d,retreat:2},0).kind,'breath');
 for(const slut of ['namn','rakna','sova']){
   const shots=epilogue({k:{...s.k,gl:3,slut}},true);
   assert.match(shots[1].sub,/tråden/);
   assert.doesNotMatch(JSON.stringify(shots),/skratt/);
 }
 assert.equal(lastLine({slut:'tid',timeout:1,svar:'ett'},false),'');
 for(const slut of ['over','tillsammans','tid'])assert.ok(lastLine({slut,svar:'nyckel'},false).includes('nyckel'));
});
test('Bara besökta platser finns i arkivet',()=>{
 assert.equal(archive({visited:{torget:0}}),'');
 assert.match(archive({visited:{torget:1,mb_entren:1,mb_holken:1,orr_farjelaget:1,sk_stranden:1,ih_pramkanalen:1,ih_lofbergs:1}}),/\(6\)/);
});
test('Färjan och stranden påverkar nästa scen',()=>{
 function line(node,k){
   const t=trails.find(t=>t.steps.some(x=>x[0]===node));
   const row=t.steps.find(x=>x[0]===node);let text;
   sceneSpot({node,night:t.night,id:'x',done:()=>false,scene:{text:row[3]}}).act({night:t.night,k,node},{save(){},say(x){text=x}});
   return text;
 }
 assert.match(line('ih_expo',{vinter_e_orr_farjelaget:'grund'}),/grund/);
 assert.doesNotMatch(line('ih_expo',{}),/grund/);
 assert.match(line('mb_lillskogen',{strand:'tyg'}),/tråden/);
 assert.match(line('mb_lillskogen',{strand:'lopp'}),/försprång/);
});
