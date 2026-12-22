import test from 'node:test';
import assert from 'node:assert/strict';
import {analyse,compare,profile,correction,footing,Stride} from './kontinuitet.mjs';
import {match,Dissolve,Passage} from './passage.mjs';
import {Movement} from './movement.mjs';

function photo(offset=0){
  const pixels=new Uint8Array(64*36*4);
  for(let i=0;i<64*36;i++){
    const y=55+(i*31+i*i*13)%100+offset;
    pixels.set([y,y,y,255],i*4);
  }
  return analyse(pixels);
}
const a=photo(),b=photo(19),pair=compare(a,b,match(a.gray,b.gray));
test('Ljusskillnad får inte förväxlas med ny arkitektur',()=>{
  assert.equal(pair.error,0);
  assert.equal(pair.light,19);
  assert.ok(pair.tone.every(v=>v>0));
  for(const k of [0,1])assert.ok(correction(pair,k,k).every(v=>v===0));
  assert.ok(correction(pair,.45,0)[0]>0);
  assert.ok(correction(pair,.55,1)[0]<0);
});
test('Riktningsbundna undantag, svag struktur och exponeringshopp',()=>{
  assert.equal(profile(pair,'v142_158','v158_157').grade,'D');
  assert.equal(profile(pair,'v158_157','v142_158').manual,false);
  assert.equal(profile({...pair,detail:0}).grade,'D');
  assert.equal(profile({...pair,light:69}).grade,'D');
  assert.equal(profile({...pair,matched:true,light:0}).grade,'A');
  assert.equal(profile({...pair,matched:false,error:42}).grade,'C');
});
for(const hz of [20,30,60,120])test('Alla profiler går framåt och tillbaka utan studs vid '+hz+' Hz',()=>{
  for(const width of [.029,.046,.071,.105]){
    for(const dir of [-1,1]){
      const mix=new Dissolve();
      let previous=dir<0?1:0;
      for(let j=0;j<=hz;j++){
        const p=dir<0?1-j/hz:j/hz;
        const alpha=mix.update(p,dir,1/hz,width);
        assert.ok((alpha-previous)*dir>=0&&alpha<=1&&alpha>=0);
        previous=alpha;
      }
      assert.equal(previous,dir>0?1:0);
      const paused=new Dissolve();
      paused.update(.5,dir,1/hz,width);
      for(let t=0;t<hz;t++)paused.update(.5,0,1/hz,width);
      assert.ok(Math.min(paused.value,1-paused.value)<1e-8);
      assert.equal(paused.update(dir>0?0:1,-dir,1/hz,width),dir>0?0:1);
    }
  }
});
test('Farten bär genom två gatubyten, vikten återgår vid vila',()=>{
  const m=new Movement(),stride=new Stride();
  let changes=0,passage=new Passage();
  for(let i=0;i<240;i++){
    stride.update(1/60,{zone:'gata'},1);
    m.tick(1/60,1,false,false,0,false,1,1,[0,1,1],stride.pace);
    stride.pose(1/60,i*.1,1,0);
    if(passage.drive(1/60,1,m.meanSpeed)){
      changes++;passage=new Passage();
    }
    if(changes)assert.equal(m.speed,1);
  }
  assert.equal(changes,2);
  for(let i=0;i<60;i++)stride.pose(1/60,1,0,0);
  assert.ok(Math.abs(stride.weight)<.00001);
});
test('Övergång från packad snö till is sker gradvis',()=>{
  const stride=new Stride();
  stride.update(1/60,{zone:'gata'},.5);
  assert.ok(stride.pace<1&&stride.pace>.98);
  assert.equal(stride.kind,'ice');
  assert.equal(footing({zone:'park'}),'powder');
  assert.equal(footing({zone:'alv',title:'Badbryggan'}),'wood');
  assert.equal(footing({zone:'mall'}),'inside');
  assert.equal(footing({title:'Trappan'}),'stairs');
  assert.equal(footing({title:'Slask'}),'slush');
});

import {photoBlend} from './passage.mjs';
test('Xbox · mjuka ljusbyten och kortare överlapp för detaljer, även med mellanbild',()=>{
  for(const [grade,width] of [['D',.024],['C',.046],['B',.071],['A',.11]]){
    for(const middle of [true,false])for(const speed of [.5,.83,1,1.5,1.65]){
      const plan={grade,width};
      let last=0,edge=0;
      for(let i=0;i<=100;i++){
        const p=i/100,b=photoBlend(p,plan,speed,middle);
        assert.ok(b.mix>=last&&b.mix<=1);
        assert.ok(b.mix+b.detail>=edge-1e-10&&b.mix+b.detail<=1);
        if(p<.5)assert.ok(b.detail<=0);
        if(p>.5)assert.ok(b.detail>=0);
        last=b.mix;edge=last+b.detail;
        if(!i||i===100)assert.deepEqual(b,{mix:p,detail:0});
        const dp=speed*(middle?2:1)/(20*1.15);
        assert.ok(photoBlend(p+dp,plan,speed,middle).mix-b.mix<.3);
      }
    }
  }
});
