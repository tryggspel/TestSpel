import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installTrails,sceneSpot} from './vinter.mjs?v=84';
import {retained,bench,mirror,portierEnd,ellenEnd} from './minnen.mjs?v=84';
import {STEPS,SPOTS,WHY,actEnd,ROLE} from './story.js?v=2111';

const variant=[
  ['sk_utsikten','handen','tryck','ropa'],['mb_teatern','tecken','dubbel','tyst'],
  ['sk_bryggan','strand','tyg','lopp'],['mb_skvaltkvarnen','kvarn','karta','skratt']
];
const reload=s=>JSON.parse(JSON.stringify(s));
function dialogue(){
  return {
    say(t){this.text=t;assert.ok(t.split('\n\n').length<=3)},
    ask(t,answers,ok){this.say(t);this.answer=ok},
    choose(t,options){this.say(t);this.options=options},
    select(i){this.options[i][1]()},
    note(t){this.memo=t},sfx(){},save(){this.saved=true},end(){this.ended=true}
  };
}
for(const [node,field,...codes] of variant){
  test(node+' · avbryt, försök igen och behåll det första bekräftade valet',()=>{
    const steps=Array.from({length:12},(_,i)=>({id:'ett'+(i+1)}));
    steps.push({id:'e_bakom'});
    installTrails(steps,{},['strand','kvarn'].includes(field));
    const step=steps.find(x=>x.scene&&x.node===node),spot=sceneSpot(step);
    for(const i of [0,1]){
      const s={node,k:{},night:step.night},a=dialogue();
      spot.act(s,a);a.answer();assert.equal(step.done(s),false);
      spot.act(s,a);a.answer();assert.equal(a.options.length,2);
      a.select(i);a.select(1-i);
      assert.equal(reload(s).k[field],codes[i]);assert.ok(step.done(reload(s)));
      assert.ok(a.memo);
    }
  });
}
function checkPlaces(rows){
  for(const [id,node,spot] of rows){
    const step=STEPS.find(x=>x.id===id);
    assert.equal(step.node,node);
    assert.ok(WHY[id]?.txt&&step.hint[1]);
    assert.ok(SPOTS[node].some(x=>x.id===spot),id);
    assert.equal(STEPS.filter(s=>s.node===node).length,1);
  }
}
test('Nattportierens flyttade scener har vägledning och en aktiv plats',()=>{
  checkPlaces([['op3','strand','dorrarna'],['sj2','bro_mitt','porttelefonen'],['ma2','park1','lapparna'],['po2','residenset','akten']]);
});
test('Nattportierens fyra kombinationer påverkar alla slut utan att ändra priset',()=>{
  const final=SPOTS.torn_urverk.find(x=>x.id==='final_u');
  for(const slut of ['over','tillsammans','tid']){
    const endings=new Set();
    for(const handen of ['tryck','ropa'])for(const tecken of ['dubbel','tyst']){
      const k={handen,tecken,f_verk:1,offer:'kaffet',hallord:'här',gl:0},a=dialogue();
      final.act({night:13,k},a);assert.equal(a.options.length,3);
      assert.match(a.text,handen==='tryck'?/hand|tryck/:/letade/);
      for(const block of [{gl:3},{offer:'rosten'},{hallord:''}]){
        final.act({night:13,k:{...k,...block}},a);assert.equal(a.options.length,2);
      }
      endings.add(actEnd({k:{...k,slut}}));
    }
    assert.equal(endings.size,4);
  }
});
test('Äldre sparningar och ensamma spelomgångar får inga påhittade minnen',()=>{
  assert.equal(bench({}),'');assert.equal(mirror({}),'');
  assert.equal(portierEnd({}),'');assert.equal(ellenEnd({}),'');
  assert.deepEqual(retained({strand:'tyg'}),['tyg']);
});
test('Akten följer Ellens anmälan även när spelaren öppnar sin kopia',()=>{
  const spot=SPOTS.residenset.find(x=>x.id==='akten');
  for(const [report,phrase] of [['signed','Jag vet vem jag saknar.'],['blank','Han som bor hos mig.'],[null,'Jag vet att det var någon.']]){
    const a=dialogue(),s={k:{},night:12};
    a.ellenReport=()=>report;
    spot.act(s,a);assert.ok(a.text.includes(phrase));
    a.select(0);
    assert.ok(a.text.includes(phrase)&&a.memo.includes(phrase));
    assert.equal(s.k.akt,'tagen');
  }
});
test('Ellen möter följderna från båda platserna och räddar ett minne vid stark glömska',async()=>{
  globalThis.location={search:'?ellen'};
  globalThis.localStorage={getItem:id=>id.endsWith(':bak')?JSON.stringify({v:2,k:{handen:'tryck',tecken:'dubbel',slut:'tillsammans'},f:{},inv:[]}):'{'};
  await import('./ellen.js?v=next84');
  assert.equal(ROLE.id,'ellen');
  checkPlaces([['e_lada','bibl','lada'],['e_halsduk','dom_port','jackan'],['e_rad','torg_ost','sistaraden'],['e_buss','kung_vast','bussen']]);
  const final=SPOTS.torget.find(x=>x.id==='final');
  assert.ok(!final.when({night:13,k:{}}));
  const probe=dialogue(),p={k:{},night:8};
  SPOTS.torget.find(x=>x.id==='bakom').act(p,probe);
  assert.match(probe.text,/två gånger mot din handflata/);
  SPOTS.hem_hall.find(x=>x.id==='spegeln').act(p,probe);probe.answer('hem');
  assert.match(probe.text,/Två i spegeln/);
  for(const strand of ['tyg','lopp'])for(const kvarn of ['karta','skratt']){
    for(const gl of [0,2,3,5])for(const index of [0,1])for(const ending of [0,1,2]){
      let s={night:13,k:{gl,strand,kvarn,e_rad:'här'}};
      const a=dialogue();assert.ok(final.when(s));final.act(s,a);
      if(gl>=3){
        assert.equal(a.options.length,2);a.select(index);assert.ok(a.saved);
        s=reload(s);final.act(s,a);
        assert.deepEqual(retained(s.k),[[strand,kvarn][index]]);
      }else assert.deepEqual(retained(s.k),[strand,kvarn]);
      assert.equal(a.options.length,3);a.select(ending);
      assert.ok(a.ended);assert.equal(s.k.gl,gl);
      assert.equal(s.k.slut,['namn','rakna','sova'][ending]);
      const text=actEnd(reload(s));
      assert.equal(text.includes('Två röster, på samma gång'),ending===0&&gl<3);
      for(const [code,part] of [['tyg','vit tråd sitter'],['lopp','började springa'],['karta','vika ett papper'],['skratt','hämtar andan mitt i skrattet']]){
        assert.equal(text.includes(part),retained(s.k).includes(code));
      }
    }
  }
});
