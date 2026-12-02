import {chromium,devices} from '/opt/node-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({...devices['iPhone 13 landscape']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8813/');await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});
await p.evaluate(()=>localStorage.setItem('klockan13:walk:1',JSON.stringify({v:1,node:'torget',f:{torgetB:1},inv:[],seen:{},visited:{torget:1,stadshotellet:1,torg_ost:1},hints:0,t0:Date.now(),done:false,posts:{},pages:{},calls:{0:1,1:1},log:[0],pend:null})));
await p.reload();await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});await p.tap('#btnStart');await p.waitForTimeout(4000);
await p.screenshot({path:process.env.OUT+'/l1.png'});
await p.evaluate(()=>K13.teleport('kungsgatan'));await p.waitForTimeout(5000);await p.screenshot({path:process.env.OUT+'/l2.png'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('.exit')].map(e=>e.getBoundingClientRect()).map(r=>[Math.round(r.x),Math.round(r.y)])),await p.evaluate(()=>innerWidth),errs);await b.close();
