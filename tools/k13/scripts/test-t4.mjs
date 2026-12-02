import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
const OUT=process.env.OUT;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8813/?lite');
await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:30000});
await p.evaluate(()=>{localStorage.setItem('klockan13:walk:1',JSON.stringify({v:1,node:'torget',f:{},inv:[],seen:{},visited:{torget:1},hints:0,t0:Date.now(),done:false}));});
await p.reload();await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:30000});
await p.click('#btnStart');await p.waitForTimeout(3500);
const go=async(to,tag)=>{await p.evaluate(t=>K13.walk(t),to);const t0=Date.now();let i=0;
  while(await p.evaluate(()=>K13.busy)){await p.screenshot({path:`${OUT}/${tag}_${String(i++).padStart(2,'0')}.png`});await p.waitForTimeout(250);}
  console.log(tag,'took',Date.now()-t0,'frames',i);await p.waitForTimeout(800);};
await go('torg_ost','a');await go('torget','b');await go('kungsgatan','c');
console.log('errors',errs);await b.close();
