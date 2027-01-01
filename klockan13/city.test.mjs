import test from 'node:test';
import assert from 'node:assert/strict';
import {City,restoreCity,localClimate,streetSound} from './city.mjs';
import {Weather} from './weather.mjs';

const fresh=()=>({node:'v22_87',night:1,t:90,f:{},visited:{}});
function visit(c,s){c.visit(s,s.node)}
function wait(c,s,active=true){
  const events=[];
  for(let i=0;i<600;i++){
    const change=c.tick(s,1/60,active);
    if(change)events.push(change.level);
  }
  return events;
}
test('Ingen förändring vid paus. En enda händelse när man dröjer sig kvar.',()=>{
  const c=new City(),s=fresh();visit(c,s);
  assert.deepEqual(wait(c,s,false),[]);
  assert.deepEqual(wait(c,s),[1]);
  assert.deepEqual(wait(c,s),[]);
  assert.equal(s.t,90);assert.deepEqual(s.f,{});
});
test('Omladdning är inget återbesök. Avklarat platsbyte räknas.',()=>{
  const c=new City(),s=fresh();visit(c,s);wait(c,s);
  const loaded=JSON.parse(JSON.stringify(s));restoreCity(loaded);visit(c,loaded);
  assert.deepEqual(wait(c,loaded),[]);
  c.leave(loaded,'v22_25');visit(c,loaded);
  assert.deepEqual(wait(c,loaded),[2]);
  assert.equal(loaded.city.v22_87,2);
});
test('Nattbyte bevarar första förändringen. Nytt spel har egna rum.',()=>{
  const s=fresh(),c=new City();visit(c,s);wait(c,s);
  s.f={};s.night++;visit(c,s);
  assert.equal(s.city.v22_87,1);assert.deepEqual(wait(c,s),[2]);
  const next=fresh();visit(c,next);assert.deepEqual(next.city,{});
});
test('Äldre sparning och okända nivåer',()=>{
  const s={f:{quayWindow:true},city:{v22_25:100,v64_155:2,hall:2}};
  restoreCity(s);assert.deepEqual(s.city,{v22_87:1,v64_155:2});
});
test('Ljuset följer rätt fotografi. Andra bildlager är tomma.',()=>{
  const c=new City(),s=fresh(),buf=new Float32Array(16);
  for(const id of ['v22_87','v64_155','v142_276','v22_25']){
    s.node=id;visit(c,s);wait(c,s);
    assert.equal(c.uniforms(s,'inner/'+id,buf)[6],1);
    assert.equal(c.uniforms(s,'inner/'+id+'_b',buf)[6],0);
  }
  assert.equal(c.uniforms(s,'mid/v22_25',buf)[6],1);
  assert.equal(c.uniforms(s,'mid/v64_155',buf)[6],0);
  assert.ok(c.uniforms(s,null,buf).every(v=>v===0));
});
test('Vind och snö varierar mellan kaj och skyddad gata utan omedelbara hopp',()=>{
  const a=new Weather(),b=new Weather(),cam={x:1,z:1,yaw:90};
  const quay=localClimate({cam,title:'Älvgatan',zone:'gata'}),street=localClimate({cam,title:'Gatan',zone:'gata'});
  for(let i=0;i<400;i++)for(const [w,c] of [[a,quay],[b,street]])
    w.tick(.02,true,cam,'gata',false,false,false,{},false,c);
  assert.ok(a.snowfall>b.snowfall&&Math.abs(a.wind)>Math.abs(b.wind));
  const before=a.snowfall;a.tick(.02,true,cam,'gata',false,false,false,{},false,street);
  assert.ok(Math.abs(before-a.snowfall)<.01);
});
test('Riktning och avstånd för ljud bakom glas och ut mot vattnet',()=>{
  const n={zone:'gata',img:'inner/v22_87'};
  const a=streetSound(n,0,1),b=streetSound(n,0);
  assert.ok(a.blocked&&a.pan<0&&!b.blocked&&b.pan>0&&a.distance<b.distance);
  assert.ok(streetSound(n,-1,1).pan>a.pan);
  assert.equal(streetSound({zone:'gata'},0).kind,'engine');
});
