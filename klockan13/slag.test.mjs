import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Slag} from './slag.mjs';
test('Tretton slag tar högst tretton svar från valfri kombination av knappar',()=>{
 const r=new Slag();
 assert.equal(r.tryck(0),false);
 for(let i=1;i<=13;i++){
   assert.equal(r.ring(),true);
   for(let j=0;j<600;j++)assert.equal(r.tryck(780*i+j),j===0);
   assert.equal(r.antal,i);
 }
 assert.equal(r.ring(),false);assert.equal(r.tryck(90000),false);
});
test('Dubbeltryck över gränsen mellan två slag och avbruten räkning',()=>{
 const r=new Slag();r.ring();r.tryck(765);r.ring();
 assert.equal(r.tryck(781),false);
 assert.equal(r.tryck(1060),true);
 r.ring();r.slut();
 assert.equal(r.tryck(2000),false);assert.equal(r.ring(),false);assert.equal(r.antal,2);
});
test('Missade slag går inte att fylla i efteråt',()=>{
 const r=new Slag();
 for(let i=0;i<13;i++)r.ring();
 assert.equal(r.tryck(50000),true);assert.equal(r.tryck(50300),false);
 assert.equal(r.antal,1);
});
