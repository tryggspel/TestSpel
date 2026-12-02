import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:800,height:450}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/\[scen|error/i.test(m.text()))errs.push(m.text());});
await p.goto('http://localhost:8813/?lite');await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});
await p.evaluate(()=>localStorage.setItem('klockan13:walk:1',JSON.stringify({v:1,node:'operan',f:{},inv:[],seen:{},visited:{operan:1,stadshotellet:1,residenset:1,udden:1},hints:0,t0:Date.now(),done:false,posts:{},pages:{},calls:{0:1,1:1},log:[0,1],pend:null})));
await p.reload();await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});await p.click('#btnStart');await p.waitForTimeout(6000);
const plan={operan:['hold','tutti','clap'],stadshotellet:['stuck','lid','dance'],residenset:['unwind','hum'],udden:['boom','horn','call']};
for(const [id,evs] of Object.entries(plan)){if(id!=='operan'){await p.evaluate(i=>K13.teleport(i),id);await p.waitForTimeout(4000);}
  for(const ev of evs){await p.evaluate(e=>K13.mallEvent(e),ev);await p.waitForTimeout(700);console.log(id,ev,'→',(await p.evaluate(()=>document.getElementById('echo').textContent)).slice(0,50));await p.waitForTimeout(1500);}}
console.log('errors',errs);await b.close();
