import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sceneSpot,land,installTrails,travelSteps} from './vinter.mjs';
import {resaSpots,FARJA_RIDE,BUSS_STOPS} from './resa.js';
import {savedState} from './runtime.mjs';
import {norm} from './story.js?v=2111';

const {nodes}=JSON.parse(readFileSync(new URL('./world-inner.json',import.meta.url)));
const all=new Set();
for(const ellen of [false,true]){
  const steps=Array.from({length:12},(_,i)=>({id:'ett'+(i+1)}));
  if(ellen)steps.splice(7,0,{id:'e_bakom'});
  const why={};
  installTrails(steps,why,ellen);
  for(const night of ellen?[3,6,8]:[4,7,9,10]){
    const scenes=steps.filter(x=>x.scene&&x.night===night);
    for(const x of scenes){all.add(x.node);if(x.scene.ride)all.add(x.scene.ride.to)}
    test((ellen?'Ellen':'Nattportieren')+' natt '+night+' med omladdning mellan alla mål',()=>{
      assert.ok(scenes.length>=4);
      assert.equal(steps[steps.indexOf(scenes.at(-1))+1].id,night===8?'e_bakom':'ett'+night);
      let s={night,k:{},notes:[]};
      for(const step of scenes){
        const {id,node,scene:{ride,q}}=step;
        assert.ok(nodes[node]&&why[id].txt&&step.hint[1]);
        assert.equal(step.done(s),false);
        assert.equal(step.done({night:night+1,k:{}}),true);
        s.node=node;
        const vehicle=resaSpots(node,s).find(t=>t.id==='resa-'+ride?.kind);
        if(ride)assert.ok(vehicle);
        const spot=sceneSpot(step,vehicle);
        const api={
          save(){},office(finish){finish()},note(t){s.notes.push(t)},
          say(t){assert.ok(t.split('\n\n').length<=3)},
          ask(t,answers,ok){assert.ok(answers.map(norm).includes(norm(q[2].replace(/^(En |Hans )/,'')))||answers.some(x=>norm(x)===norm(q[2])));ok()},
          choose(t,options){assert.ok(t.split('\n\n').length<=3);if(ride)options[2][1]();assert.equal(step.done(s),false);options[0][1]()},
          resa(kind,to,alt){
            assert.equal(alt,false);
            if(kind==='farja')assert.ok(FARJA_RIDE[node+'>'+to]);
            if(kind==='buss')assert.ok(BUSS_STOPS.some(b=>b.id===to));
            const result=kind==='is'?'klar':'framme';
            assert.equal(land(s,step,node,to,kind,result),false);
            s.node=to;
            assert.equal(land(s,step,node,to,kind,'klev'),false);
            assert.equal(land(s,step,node,to,kind,'tagen'),false);
            assert.equal(land(s,step,'annan',to,kind,result),false);
            assert.equal(land({...s,k:{}},step,node,to,kind,'alternativ'),true);
            assert.equal(land(s,step,node,to,kind,result),true);
            assert.equal(land(s,step,node,to,kind,result),false);
          }
        };
        spot.act(s,api);
        s=JSON.parse(savedState(s,null,123));
        assert.equal(step.done(s),true,id);
      }
      assert.equal(s.notes.length,night===7?2:1);
    });
  }
}
test('Alla namngivna platser i fyra områden får mål eller är redan del av ett uppdrag',()=>{
  const existing=['orr_magasinen','orr_fiskebrygga','orr_skolan','orr_udden'];
  const ids=Object.keys(nodes).filter(k=>/^(sk|mb|orr|ih)_/.test(k));
  assert.equal(ids.length,39);
  assert.deepEqual(ids.filter(id=>!all.has(id)&&!existing.includes(id)),[]);
});
test('Kartfilmen tar högst 16 steg. Promenaden behåller avståndet',()=>{
  assert.equal(travelSteps({x:0,z:0},{x:0,z:1500},false),60);
  assert.equal(travelSteps({x:0,z:0},{x:0,z:1500},true),16);
  assert.equal(travelSteps({x:0,z:0},{x:0,z:25},true),1);
});
test('Gatumålen får plats före tidshoppen utan att upprepa avklarade mål',async()=>{
  const {STEPS}=await import('./story.js?v=2111');
  const steps=[...STEPS];
  installTrails(steps,{},false);
  const order=steps.map(s=>s.id);
  assert.equal(new Set(order).size,steps.length);
  for(const [id,before,night] of [
    ['r_racket','spegling',2],['r_porten','spegling',2],
    ['r_bodar','kiosk',3],['r_vita','kiosk',3],['r_pyramid','g1',5]
  ]){
    const index=order.indexOf(id);
    assert.ok(index>order.indexOf(night===2?'ett':'ett'+(night-1))&&index<order.indexOf(before),id);
    assert.ok(steps[index].done({night,k:{[id]:1}}));
  }
});
