import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STEPS,SPOTS} from './story.js?v=2111';
import {readFileSync} from 'node:fs';
globalThis.location={search:'?ellen'};
const {busPages}=await import('./ellen.js?v=18');
const step=STEPS.find(x=>x.id==='e_kor');
const wheel=SPOTS[step.node].find(x=>x.id==='ratten');
const last=SPOTS.torg_ost.find(x=>x.id==='sistaraden');
function play(result,got){
 const s={k:{},night:8,node:step.node};
 const a={note(){},say(t,next){next?.()},drive(o){o.after({result,got})}};
 wheel.act(s,a);
 return s;
}
test('Ellen kan kliva av utan att förbruka uppgiften eller få rader',()=>{
 for(const r of ['klev','diket','saknas',undefined]){
   const s=play(r,3);
   assert.ok(!step.done(s)&&wheel.when(s));assert.equal(busPages(s.k),'');
 }
});
test('Natt 13 respekterar precis de rader som räddades på natt 8',()=>{
 for(let n=0;n<=6;n++){
   const s=play('framme',n);
   assert.ok(step.done(s)&&!wheel.when(s));
   const page=busPages(JSON.parse(JSON.stringify(s.k)));
   assert.ok(page.includes(n+' av 6'));
   assert.equal(page.includes('hon heter Ellen'),n===6);
   s.night=13;s.node='torg_ost';
   last.act(s,{ask:t=>{
     assert.equal(t.includes('Alla utom den sista'),n===6);
     assert.equal(t.includes('Bland de tomma'),n===0);
     assert.equal(t.includes('lyckades rädda'),n>0&&n<6);
     assert.ok(t.split('\n\n').length<=3);
   }});
 }
});
test('En linjebuss utan WebGL 2 får inte starta en annan tur',async()=>{
 const {startBuss}=await import('./buss.js?v=18');
 globalThis.document={createElement:()=>({getContext:()=>null})};
 try{assert.deepEqual(await startBuss({mode:'linje'}),{result:'saknas'})}
 finally{delete globalThis.document}
});
test('Gatukartan och berättelsen använder samma sparmodul',()=>{
 const url=f=>readFileSync(f,'utf8').match(/from '(\.\/runtime\.mjs[^']*)'/)[1];
 assert.equal(url('walk.js'),url('ellen.js'));
});
