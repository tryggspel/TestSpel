import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bearing,mix,roomAt} from './klang.mjs';
import {nightSound,finalSound} from './natter.mjs?v=85';

test('Domkyrkan stannar på samma plats vid blick och vändning',()=>{
  const here={x:0,z:0,yaw:0},north={x:0,z:-100};
  assert.ok(bearing(here,north,1).pan<0);
  assert.ok(bearing(here,north,-1).pan>0);
  assert.equal(bearing({...here,yaw:180},north).behind,true);
  assert.ok(bearing({...here,yaw:90},north).pan>0);
  assert.equal(bearing(here,{x:281,z:0}),null);
  assert.equal(bearing(here,here).pan,0);
  assert.equal(bearing(here,null),null);
});
test('Avstånd, riktning och material påverkar olika delar av klangen',()=>{
  const street=mix('street',10,false),far=mix('street',100,false);
  assert.ok(street.level>far.level&&street.cutoff>far.cutoff);
  assert.ok(far.cutoff>mix('street',100,true).cutoff);
  assert.equal(far.delay,100/343);
  assert.equal(roomAt('hem_hall'),'home');
  assert.equal(roomAt('ih_lofbergs'),'water');
  assert.equal(roomAt('torn_urverk'),'stone');
  assert.ok(mix('stone',1).reflection>mix('snow',1).reflection);
  assert.ok(mix('home',1).first<mix('water',1).first);
});
test('Två knackningar får ett svar först vid uppvaknandet',()=>{
  const k={tecken:'dubbel'};
  assert.equal(nightSound({night:9,k},false),'pair');
  const next={night:10,k,f:{spar:9}};
  assert.equal(nightSound(next,false,true),'third');
  k.tecken='tyst';
  assert.equal(nightSound({night:9,k},false),'breath');
  assert.equal(nightSound(next,false,true),'tune');
  assert.equal(nightSound({...next,f:{spar:0}},false,true),null);
  assert.equal(nightSound({...next,k:{}},false,true),null);
});
test('Ellen och Robin får bara tillbaka ljud som valen medger',()=>{
  for(const [utrop,sound] of [['svara','relay'],['tiga','still']]){
    assert.equal(finalSound({utrop},true),sound);
    assert.equal(nightSound({night:4,k:{utrop}},true),utrop==='svara'?'relay':'breath');
  }
  assert.equal(finalSound({handen:'tryck'},false),'pair');
  assert.equal(finalSound({handen:'tryck',offer:'handerna'},false),'still');
  for(const role of [false,true])assert.equal(finalSound({},role),null);
});
