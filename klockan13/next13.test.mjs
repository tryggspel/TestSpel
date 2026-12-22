import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {listener,localSound,echoSpace,Quiet} from './narvaro.mjs';
import {reviewed} from './bildval.mjs';
import {profile,correction} from './kontinuitet.mjs';
import {aheadBudget,approachQueue,idleFrame,Cache,Photos,MiB} from './runtime.mjs';
const {nodes}=JSON.parse(readFileSync(new URL('./world-inner.json',import.meta.url)));
test('Granskade bildpar gäller i angiven riktning och behåller naturligt ljus i ändlägena',()=>{
  assert.equal(reviewed.size,75);
  const pair={tone:[-.11,.14,.01],contrast:.05,light:10,error:25,sky:3,worst:54};
  for(const [key,value] of reviewed){
    const [a,b]=key.split(':');
    assert.ok(nodes[a].exits.some(x=>x.to===b));
    const plan=profile(pair,a,b);
    assert.equal(plan.type,value.type);
    assert.ok(plan.width>=.024&&plan.zoom>1&&plan.zoom<1.2);
    for(const k of [0,1])assert.ok(correction(pair,k,k,plan.type).every(v=>v===0));
  }
  assert.equal(profile(pair,'v158_157','v142_158').type,undefined);
});
test('Ljudbilden följer kortaste vinkel över norr och tonar av med avstånd',()=>{
  const a={x:25,z:155,yaw:359},b={x:25,z:20,yaw:1};
  assert.equal(listener(a,b,.5).yaw,360);
  assert.ok(localSound(a,0).gain<localSound(b,0).gain);
  assert.ok(localSound(b,-1).pan>localSound(b,1).pan);
  assert.equal(localSound(null,0),null);
  const areas=['v280_279','v1187_1185','v9111_4','v9301_4','v9206_4','torget'];
  assert.equal(new Set(areas.map(id=>localSound(nodes[id].cam,0).name)).size,6);
});
test('Återspelade steg följer ursprunget och ändrar inte det lagrade steget',()=>{
  const f={vol:1,space:{pan:0}},a={x:0,z:0,yaw:0};
  const shifted=echoSpace(f,{x:-20,z:0},a,0);
  assert.ok(shifted.space.pan<0&&shifted.vol<1);assert.equal(f.space.pan,0);
  assert.equal(echoSpace(f,{x:300,z:0},a,0).vol,.24);
});
test('Dubbla bakgrundsljud tränger inte undan en paus',()=>{
  const q=new Quiet();
  assert.ok(q.allow('engine',0));assert.ok(!q.allow('mooring',5));
  assert.ok(!q.allow('engine',41));assert.ok(q.allow('engine',65));
});
test('Nät och minne begränsar bara spekulativa bilder',()=>{
  assert.equal(aheadBudget({saveData:true},8,16),0);
  assert.equal(aheadBudget({effectiveType:'slow-2g'},8,16),0);
  assert.equal(aheadBudget({},2,16),1);
  assert.deepEqual(approachQueue('A','B',['A','C','D'],3),['A','B','C']);
  assert.ok(idleFrame(16,true,false,false));
  assert.ok(!idleFrame(16,true,true,false));
  assert.ok(!idleFrame(34,true,false,false));
});
test('Cache stabil efter 10 000 simulerade bildbyten, misslyckad hämtning kan göras om',async()=>{
  let selected='0',online=false;
  const c=new Cache(72*MiB,32),images=new Photos(c,async()=>{
    if(!online)throw Error('offline');
    return {naturalWidth:1600,naturalHeight:900};
  },()=>new Set([selected]));
  await assert.rejects(images.load(selected));
  online=true;
  for(let i=0;i<10000;i++){
    selected=String(i%1267);await images.load(selected);
    assert.ok(c.get(selected)&&c.bytes<=c.limit);
  }
  assert.equal(images.pending.size,0);
  assert.ok(c.evictions>9900);
});
