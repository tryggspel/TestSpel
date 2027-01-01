import test from 'node:test';
import assert from 'node:assert/strict';
import {storageKey} from './sparplats.mjs';
test('Skarp adress behåller nycklar för Robin, Ellen och gemensamma inställningar',()=>{
 for(const slot of ['inner:3','ellen:2','rad','mute','keys:1','steg2:1','walk:1']){
   assert.equal(storageKey(slot,'karlstad-klockan13.vercel.app'),'klockan13:'+slot);
   assert.equal(storageKey(slot,'localhost'),'k13next:'+slot);
   assert.equal(storageKey(slot,'karlstad-klockan13-exempel.vercel.app'),'k13next:'+slot);
 }
});
