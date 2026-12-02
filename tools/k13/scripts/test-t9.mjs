import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[],logs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>logs.push(m.type()+': '+m.text()));
await p.goto('http://localhost:8813/?lite');await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});
await p.evaluate(()=>localStorage.setItem('klockan13:walk:1',JSON.stringify({v:1,node:'mall_ute',f:{},inv:[],seen:{},visited:{mall_ute:1,mall_gang:1,mall_atrium:1},hints:0,t0:Date.now(),done:false,posts:{},pages:{},calls:{0:1,1:1},log:[0,1],pend:null})));
await p.reload();await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});await p.click('#btnStart');await p.waitForTimeout(5000);
for(const to of ['mall_gang','mall_atrium']){await p.evaluate(t=>K13.walk(t),to);await p.waitForFunction(()=>!K13.busy,null,{timeout:120000});await p.waitForTimeout(1500);}
for(const ev of ['chime','tapeStop','forwards']){await p.evaluate(e=>K13.mallEvent(e),ev);await p.waitForTimeout(1200);console.log(ev,'→',await p.evaluate(()=>document.getElementById('echo').textContent));await p.waitForTimeout(6000);}
await p.screenshot({path:process.env.OUT+'/mall.png'});
await p.evaluate(()=>K13.walk('mall_gang'));await p.waitForFunction(()=>!K13.busy,null,{timeout:120000});
console.log('errors',errs,logs.filter(l=>/error|warn/i.test(l)).slice(0,5));await b.close();
