import test from 'node:test';
import assert from 'node:assert/strict';
import {busStop,guides} from './utmaning.mjs';

test('Bussen måste stå nästan still inom 35 meter på båda sidor om hållplatsen',()=>{
 for(const left of [-35,0,35]){
   assert.equal(busStop(left,.89),'arrive');
   assert.equal(busStop(left,.9),'hold');
 }
 assert.equal(busStop(35.01,0),'slow');
});
test('En missad hållplats kan inte räddas genom att stanna för sent',()=>{
 for(const speed of [0,.9,18])assert.equal(busStop(-35.01,speed),'miss');
});
test('Bromsrådet kommer tidigare vid halka eller högre fart',()=>{
 assert.equal(busStop(90,15),'drive');
 assert.equal(busStop(90,15,1),'slow');
 assert.equal(busStop(90,24),'slow');
 assert.equal(busStop(250,24,1),'drive');
});
test('Varje moment har tips och tre styranvisningar',()=>{
 assert.deepEqual(Object.keys(guides).sort(),['bowl','buss','isflak','kulvert','rost','styr']);
 for(const row of Object.values(guides)){
   assert.equal(row.length,5);
   assert.ok(row.every(s=>s.trim().length));
 }
});
