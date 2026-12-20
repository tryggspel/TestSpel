const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
const p=await browser.newPage({viewport:{width:720,height:405},hasTouch:true});
const errors=[];
p.on('pageerror',e=>{errors.push(e);console.log(e.message,e.stack.slice(0,200))});
await p.route('**/*',r=>{
 const u=new URL(r.request().url()),file=u.pathname.slice(1)||'index.html';
 if(u.host!=='localhost'||file.includes('..'))return r.abort();
 if(fs.existsSync(file))return r.fulfill({path:file,...(/\.m?js$/.test(file)?{contentType:'text/javascript'}:{})});
 if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
 return r.abort()
});
await p.addInitScript(()=>{
 localStorage.setItem('klockan13:inner:3','skyddad');
 if(!localStorage.getItem('k13next:inner:3'))localStorage.setItem('k13next:inner:3',JSON.stringify({v:2,k:{prolog:1},f:{},inv:[],node:'v22_87',visited:{v22_87:1}}));
});
p.setDefaultTimeout(30000);
await p.goto('http://localhost/');
console.log(await p.locator('#btnStart').innerText());
await p.click('#btnStart');
await p.waitForSelector('#nextPad');
await p.keyboard.press('F8');
await p.selectOption('#nextPanel select','Stabil');
await p.click('#nextSave');
await p.keyboard.press('F8');
await p.keyboard.down('w');
await p.waitForFunction(()=>K13.movement.speed>0);
await p.keyboard.up('w');
await p.waitForFunction(()=>!K13.busy);
const state=await p.evaluate(()=>[K13.node,K13.movement,localStorage.getItem('klockan13:inner:3')]);
console.log(state);
assert.notEqual(state[0],'v22_87');assert.equal(state[1].held,0);assert.equal(state[2],'skyddad');
await p.reload();
await p.waitForFunction(()=>window.K13&&K13.node!=='torget'&&!document.querySelector('#btnStart').disabled);
assert.equal(await p.evaluate(()=>K13.movement.profile),'Stabil');
assert.equal(await p.evaluate(()=>K13.node),state[0]);
await p.click('#btnStart');
await p.waitForSelector('#nextPad');
await p.evaluate(()=>{window.nextStick(0,-.8);window.nextStick(0,0)});
assert.equal(await p.evaluate(()=>K13.movement.held),0);
await p.waitForFunction(()=>!K13.busy);
await p.evaluate(async()=>{const ice=await import('./isflak.js');ice.startIsflak({debug:true,muted:true,touch:true})});
await p.waitForFunction(()=>window.ISFLAK&&performance.now()>=(ISFLAK.S.lockT||0));
await p.mouse.move(320,200);
await p.mouse.down();
assert.equal(await p.evaluate(()=>ISFLAK.S.hold),true);
await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1})));
await p.mouse.up();
assert.deepEqual(await p.evaluate(()=>[ISFLAK.S.mode,ISFLAK.S.hold]),['stå',false]);
assert.deepEqual(errors,[]);
console.log('OK · sparning, rörelse, profil, spak och avbrutet hopp');
}finally{await browser.close()}
})()
