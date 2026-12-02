import {chromium,devices} from '/opt/node-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8813/');await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:30000});
await p.screenshot({path:process.env.OUT+'/m_intro.png'});
await p.evaluate(()=>{localStorage.setItem('klockan13:walk:1',JSON.stringify({v:1,node:'kungsgatan',f:{},inv:[],seen:{},visited:{torget:1,kungsgatan:1},hints:0,t0:Date.now(),done:false}));});
await p.reload();await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:30000});await p.tap('#btnStart');await p.waitForTimeout(3500);
await p.screenshot({path:process.env.OUT+'/m_kungsgatan.png'});console.log('big',await p.evaluate(()=>K13.big),errs);await b.close();
