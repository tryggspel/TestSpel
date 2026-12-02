import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/\[scen|error/i.test(m.text()))errs.push(m.text());});
await p.goto('http://localhost:8813/?lite');await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});
await p.evaluate(()=>localStorage.setItem('klockan13:walk:1',JSON.stringify({v:1,node:'olearys_ute',f:{},inv:[],seen:{},visited:{olearys_ute:1,ol_in:1,ol_bar:1,ol_bowl:1,kung_ost:1,domkyrkan:1,dom_port:1},hints:0,t0:Date.now(),done:false,posts:{},pages:{},calls:{0:1,1:1},log:[0,1],pend:null})));
await p.reload();await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});await p.click('#btnStart');await p.waitForTimeout(5000);
const walk=async to=>{await p.evaluate(t=>K13.walk(t),to);await p.waitForFunction(()=>!K13.busy,null,{timeout:120000});await p.waitForTimeout(2500);};
await walk('ol_in');await walk('ol_bar');
for(const ev of ['goal','silence','pins']){await p.evaluate(e=>K13.mallEvent(e),ev);await p.waitForTimeout(800);console.log(ev,'→',await p.evaluate(()=>document.getElementById('echo').textContent).then(t=>t.slice(0,60)));await p.waitForTimeout(3000);}
await p.evaluate(()=>K13.teleport('domkyrkan'));await p.waitForTimeout(3000);await walk('dom_port');
for(const ev of ['choir','wind','toll']){await p.evaluate(e=>K13.mallEvent(e),ev);await p.waitForTimeout(800);console.log(ev,'→',await p.evaluate(()=>document.getElementById('echo').textContent).then(t=>t.slice(0,60)));await p.waitForTimeout(3000);}
console.log('errors',errs);await b.close();
