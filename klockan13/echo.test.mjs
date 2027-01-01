import test from 'node:test';
import assert from 'node:assert/strict';
import {FootfallEcho,rememberChoice,avoidedSound} from './director.mjs';
import {City} from './city.mjs';

function run(hz,settings,steps,length=19){
  const echo=new FootfallEcho(),out=[];
  for(let i=1;i<=length*hz;i++){
    const step=steps.get(i/hz);
    echo.advance(1/hz,{step,node:'v22_87',x:0,z:0,pitch:0,yaw:0,phase:0},settings,
      (foot,age)=>out.push({at:i/hz,foot,age}));
  }
  return out;
}
const a={side:-1,kind:'snow',vol:1,voice:{seed:15}},b={side:1,kind:'bridge',vol:.75,voice:{seed:9}};
const steps=new Map([[1,a],[1.5,b],[3,a]]);
test('Två skor, underlag och pauser återkommer efter tretton aktiva sekunder',()=>{
  for(const hz of [30,60,120]){
    const out=run(hz,{rest:1},steps);
    assert.deepEqual(out.map(e=>e.at),[14,14.5,16]);
    for(const {foot,age,at} of out){
      assert.ok(Math.abs(age-13)<1e-7);
      const src=steps.get(at-13);
      assert.deepEqual(foot,{...src,vol:src.vol*.43});
      assert.equal(foot.voice,src.voice);
    }
  }
});
test('Enstaka steg, vanliga promenader och spärrad scen startar inget skräcksvar',()=>{
  assert.equal(run(30,{rest:2},new Map([[1,a]])).length,0);
  assert.equal(run(30,{},steps).length,0);
  assert.equal(run(30,{flight:2,quiet:false},steps).length,0);
  assert.equal(run(30,{demo:true},new Map([[1,a]])).length,1);
});
test('Löpning och backning kan ge svar. Ny serie under återhämtningen förblir tyst.',()=>{
  const more=new Map([...steps,[8,b],[9,a]]);
  for(const opts of [{flight:1.2},{retreat:1}]){
    assert.deepEqual(run(60,opts,more,24).map(x=>x.at),[14,14.5,16]);
  }
});
const options=[{to:'v87_200',ang:0},{to:'v22_26',ang:90},{to:'v22_25',ang:180,rel:'back'},
 {to:'v22_99',ang:-83,needs:()=>false},{to:'v22_98',ang:75,door:true}];
const state=()=>({node:'v22_87',night:1,city:{},f:{}});
test('Bortval räknas vid rätt korsning och återställs när spelaren väljer vägen',()=>{
  const s=state();
  rememberChoice(s,s.node,'v22_25',options);assert.equal(s.bypassed,undefined);
  rememberChoice(s,s.node,'v87_200',options);
  assert.equal(s.bypassed.length,1);assert.equal(avoidedSound(s,options,0),null);
  rememberChoice(s,s.node,'v87_200',options);
  assert.ok(avoidedSound(s,options,0).pan>0);
  assert.equal(avoidedSound(s,options,0),null);
  rememberChoice(s,s.node,'v22_26',options);
  assert.ok(!s.bypassed.some(r=>r.to==='v22_26'));
});
test('En tidigare natts bortval ger ett ljud efter sparning, endast där vägen finns',()=>{
  const s=state();rememberChoice(s,s.node,'v87_200',options);
  const loaded=JSON.parse(JSON.stringify(s));loaded.night++;
  assert.equal(avoidedSound(loaded,[],0),null);
  assert.equal(avoidedSound(loaded,options,0).kind,'latch');
  assert.equal(avoidedSound(loaded,options,0),null);
});
test('Sparningen begränsas till 24 vägval utan rörelseprover',()=>{
  const s=state();
  for(let n=0;n<40;n++)rememberChoice(s,'v'+n+'_22','v87_200',options);
  assert.equal(s.bypassed.length,24);
  assert.deepEqual(Object.keys(s.bypassed[0]).sort(),['count','from','heard','night','to']);
});
test('Ett rum måste ha synts och försvunnit helt innan något ändras',()=>{
  const c=new City(),s=state();c.visit(s,s.node);
  const front=[.17,.5,.3,.9],away=[.7,.5,.3,.9];
  assert.equal(c.watch(s,away,2),false);
  c.watch(s,front,1);
  assert.equal(c.watch(s,[.30,.5,.3,.9],1),false);
  assert.equal(c.watch(s,away,.2),false);assert.equal(c.watch(s,away,.21),true);
  assert.equal(s.city.v22_87,1);assert.equal(c.fade,1);
  c.visit(s,s.node);c.watch(s,front,1);assert.equal(c.watch(s,away,1),false);
});
test('En blick bakåt på en känd plats sparar en bestående förändring',()=>{
  const s=state(),c=new City(),v=[.5,.5,.96,.96];c.visit(s,s.node);
  c.watch(s,v,1);assert.ok(c.watch(s,v,.42,true));assert.equal(s.f.unseenRoom,true);
  s.node='v22_25';c.visit(s,s.node);c.watch(s,v,1);assert.equal(c.watch(s,v,.42,true),false);
});
