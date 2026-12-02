import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});
await p.goto('http://localhost:8813/?lite');await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:60000});
await p.evaluate(()=>localStorage.setItem('klockan13:walk:1',JSON.stringify({v:1,node:'udden',f:{},inv:[],seen:{},visited:{udden:1},hints:0,t0:Date.now(),done:false})));
await p.reload();await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:60000});await p.click('#btnStart');await p.waitForTimeout(4000);
await p.screenshot({path:process.env.OUT+'/f_udden.png'});
for(const id of ['stadshotellet','ol_bowl','torget']){await p.evaluate(i=>K13.teleport(i),id);await p.waitForTimeout(2500);await p.screenshot({path:process.env.OUT+'/f_'+id+'.png'});}
await b.close();
