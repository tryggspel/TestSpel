import test from 'node:test';
import assert from 'node:assert/strict';
import {STEPS,WHY,SPOTS} from './story.js?v=2111';
import {installTrails,sceneSpot} from './vinter.mjs';
installTrails(STEPS,WHY,false);
const get=id=>STEPS.find(x=>x.id===id);
const spot=(id,key)=>SPOTS[get(id).node].find(p=>p.id===key);
function fixture(id,night){
 const s={node:get(id).node,night,k:{},f:{}};
 const lines=[],notes=[],cards=[];
 const a={sfx(){},save(){},note:t=>notes.push(t),say:t=>cards.push(t),glimpse:t=>lines.push(t)};
 return {a,s,lines,notes,cards};
}
test('Ingen ny resa efter älven, källaren eller frågan i telefonen',()=>{
 for(const route of [
 ['st1','st2','r_racket','r_porten','spar_mb_terrassen','spar_mb_lillskogen','spegling','ett2'],
 ['st3','r_bodar','r_vita','spar_kung_ost','kiosk','marta','logg','fall','ett3'],
 ['r_pyramid','g1','g2','r_skylt','mu2','g3','fraga','sang','ett5']]){
  const i=STEPS.indexOf(get(route[0]));
  assert.deepEqual(STEPS.slice(i,i+route.length).map(x=>x.id),route);
 }
});
test('En busscen ger biljetten. En äldre sparning kan fortfarande läsa tidtabellen',()=>{
 const bus=spot('st1','bussen'),table=spot('st2','tidtabellen');
 for(const old of [true,false]){
  const {s,a,cards,notes}=fixture('st1',2);
  if(old)s.k.st1=1;
  assert.equal(bus.when(s),!old);
  if(old)assert.ok(table.when(s));
  (old?table:bus).act(s,a);
  assert.equal(cards.length,1);
  assert.match(notes[0],/1913/);
  const loaded=JSON.parse(JSON.stringify(s));
  assert.ok(get('st1').done(loaded)&&get('st2').done(loaded));
  assert.ok(!table.when(loaded));
  assert.ok(spot('st3','dorren').when({...loaded,night:3}));
 }
});
test('Fem direkta svar sparas utan att öppna textkort',()=>{
 for(const [id,key,night] of [['r_racket','racket',2],['spar_mb_terrassen',null,2],['r_bodar','bodarna',3],['spar_kung_ost',null,3],['r_pyramid','pyramid',5]]){
  const {s,a,lines,notes,cards}=fixture(id,night);
  const p=key?spot(id,key):sceneSpot(get(id));
  p.act(s,a);
  assert.ok(get(id).done(JSON.parse(JSON.stringify(s))));
  assert.equal(cards.length,0);
  assert.equal(lines.length,1);
  assert.equal(notes.length,1);
 }
});
test('Museet behåller ordningsgåtan och avslöjar namnbrickan först efter tredje föremålet',()=>{
 const {s,a,cards,notes,lines}=fixture('mu2',5);
 s.k.g2=1;
 const take=id=>spot('mu2',id).act(s,a);
 take('lurarna');
 assert.equal(cards.length,1);
 assert.ok(!get('mu2').done(s));
 take('uret');
 s.f=JSON.parse(JSON.stringify(s.f));
 take('lurarna');
 assert.equal(lines.length,2);
 assert.equal(cards.length,1);
 take('vaskan');
 assert.equal(notes.length,3);
 assert.match(cards[1],/R. Ek.*Tullholmen/);
 assert.ok(get('mu2').done(s));
});
