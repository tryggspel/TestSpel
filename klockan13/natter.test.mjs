import {test} from 'node:test';
import assert from 'node:assert/strict';
import {closeNight,wakeNight} from './natter.mjs?v=85';
import {NIGHT_INTRO,SPOTS,actEnd,ROLE,MINNS} from './story.js?v=2111';

const routes=[
  {fonster:1,st2:1,logg:1,handen:'tryck',sang:1,scen:'vinka',krypta:1,annika_val:'ga',tecken:'tyst',ma1:1,pappa:1,akt:'tagen'},
  {e_telefon:1,e_kur:1,strand:'tyg',utrop:'svara',e_ryde:1,kvarn:'skratt',e_lada:1,e_kor:1,e_staty:1,e_lykta:1,e_buss:1,e_panna:1}
];
function dialogue(){
  return {sfx(){},note(){},say(t){this.text=t},choose(t,o){this.text=t;this.options=o}};
}
function bridge(night,k,ellen){
  const s={night,k},echo=(ellen?ROLE.minns:MINNS)?.[night]?.(s);
  const next=JSON.parse(JSON.stringify({k,night:night+1,f:{vakna:1,spar:night}}));
  const original=NIGHT_INTRO[next.night];
  const end=closeNight(s,ellen,echo),wake=wakeNight(next,ellen,original);
  for(const card of [end,wake])assert.ok(card.split('\n\n').length<=3);
  assert.equal(wake.includes('<b>'),original.includes('<b>'));
  assert.ok(wake.includes('Natt '+next.night+' av 13'));
  next.f.spar=0;
  const missed=wakeNight(next,ellen,original);
  assert.equal(missed,wakeNight({...next,k:{}},ellen,original));
  assert.equal(wakeNight({...next,f:{}},ellen,original),original);
  return [end,wake,missed];
}
test('Tornet kräver ett offer och ger aldrig tillbaka det som brunnit',()=>{
  const tower=SPOTS.torn_urverk.find(x=>x.id==='final_u');
  const fire=Object.values(SPOTS).flat().find(x=>x.id==='final_v');
  for(const [i,loss] of ['hör du bara din egen','doftar ingenting','länkarna'].entries()){
    const s={night:13,k:{handen:'tryck',hallord:'här'}},a=dialogue();
    assert.equal(tower.when(s),false);tower.act(s,a);assert.equal(a.options,undefined);
    fire.act(s,a);a.options[i][1]();
    assert.ok(tower.when(s));tower.act(s,a);assert.equal(a.options.length,i===0?2:3);
    const end=actEnd({k:{...s.k,slut:'over'}});
    assert.ok(end.includes(loss),end);
    if(i===2)assert.doesNotMatch(a.text+end,/två tryck|två gånger/);
  }
  assert.match(actEnd({k:{slut:'tid',timeout:1}}),/Tiden tog slut/);
  assert.match(actEnd({k:{slut:'tid'}}),/Du väntade/);
});
for(const ellen of [false,true]){
  const role=ellen?'Ellen':'Robin';
  test(role+' · tolv olika övergångar, avbrott och återladdning',async()=>{
    if(ellen){globalThis.location={search:'?ellen'};await import('./ellen.js?v=next84');}
    const k=routes[+ellen],ends=new Set(),starts=new Set();
    for(let n=1;n<=12;n++){
      const [end,wake,missed]=bridge(n,k,ellen);
      assert.notEqual(wake,missed,'natt '+n);
      assert.equal(bridge(n,{},ellen)[1],missed);
      ends.add(end);starts.add(wake);
    }
    assert.equal(ends.size,12);assert.equal(starts.size,12);
    for(const [n,change] of ellen?[[3,{strand:'lopp'}],[6,{kvarn:'karta'}],[8,{e_hand:1}]]:
      [[4,{handen:'ropa'}],[8,{annika_val:'lyssna'}],[9,{tecken:'dubbel'}],[12,{akt:'kvar'}]]){
      const alt=bridge(n,{...k,...change},ellen),normal=bridge(n,k,ellen);
      for(const i of [0,1])assert.notEqual(alt[i],normal[i]);
    }
  });
  test(role+' · ett valt svar återkommer vid uppvaknandet och i finalen',()=>{
    const [node,id,n,field]=ellen?['mall_atrium','ropet',4,'utrop']:['operan','fonstret',6,'scen'];
    const spot=SPOTS[node].find(x=>x.id===id),outcomes=new Set(),starts=new Set();
    for(let i=0;i<2;i++){
      const s={night:n,k:{op1:1}},a=dialogue();
      spot.act(s,a);assert.ok(spot.when(s));assert.equal(s.k[field],undefined);
      a.options[i][1]();assert.ok(!spot.when(s));
      const code=s.k[field];a.options[1-i][1]();assert.equal(s.k[field],code);
      starts.add(bridge(n,s.k,ellen)[1]);
      if(ellen){
        SPOTS.torget.find(x=>x.id==='final').act({night:13,k:{...s.k,e_rad:'hem'}},a);
        outcomes.add(a.text);
      }else outcomes.add(actEnd({k:{...s.k,slut:'over'}}));
    }
    assert.equal(outcomes.size,2);assert.equal(starts.size,2);
  });
}
