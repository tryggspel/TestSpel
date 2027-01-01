import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {walkable,roadIntent,pacePose,cityDuration} from './fotgang.mjs';
import {Passage} from './passage.mjs';
const world=JSON.parse(readFileSync(new URL('./world-inner.json',import.meta.url))).nodes;
test('Hållen riktning går längs Tingvallagatan och undviker markerade husentréer',()=>{
 const id='v158_157',exits=world[id].exits;
 const step=exits.map(e=>({...e,rel:e.rel||'ahead'})).filter(e=>walkable(e,world,id));
 assert.deepEqual(step.map(e=>e.to),['v157_156']);
 assert.equal(walkable({rel:'ahead',to:'v235_234'},world,'v234_235'),false);
});
test('En aning darr på fingret ger inte sprint eller riktningsbyte',()=>{
 assert.equal(roadIntent(7,-6),'ahead');
 assert.equal(roadIntent(55,8),'look');
 assert.equal(roadIntent(1,23),'pause');
 assert.equal(roadIntent(1,45),'back');
 assert.equal(roadIntent(1,37,'back'),'back');
 assert.equal(roadIntent(0,-65),'run');
 assert.equal(roadIntent(0,-48,'run'),'run');
 assert.equal(roadIntent(0,0,'run'),'ahead');
});
test('Överbliven gångsträcka följer med vid låg och hög bildfrekvens',()=>{
 for(const fps of [20,30,60,120]){
   let p=new Passage(),total=0;
   for(let i=0;i<fps*16;i++){
     const duration=cityDuration(total%2);
     if(p.drive(1/fps,1,1.65/duration)){
       const seconds=p.spill*duration;
       total++;p=new Passage();p.k=seconds/cityDuration(total%2);
     }
   }
   assert.equal(total,8);
   assert.ok(Math.abs(p.k*1.72+4*(1.72+2.16)-16)<1e-7);
 }
});
test('Perspektivet behåller rörelseriktningen och samma lutning vid skarven',()=>{
 const e=.0001;
 for(const key of ['zoom','depth']){
   const l=pacePose(-e)[key],m=pacePose(0)[key],r=pacePose(e)[key];
   assert.ok(l<m&&m<r);assert.ok(Math.abs(r-2*m+l)<1e-8);
 }
});
