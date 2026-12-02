import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
const OUT=process.env.OUT;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1100,height:620}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8813/?lite');await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});
await p.click('#btnStart');await p.waitForFunction(()=>K13.card(),null,{timeout:90000});
await p.screenshot({path:OUT+'/s1_intro.png'});
const sleep=ms=>p.waitForTimeout(ms);
await p.evaluate(()=>K13.ok());await sleep(2500);
console.log('pend after intro:',await p.evaluate(()=>K13.pend),'btn ringing:',await p.evaluate(()=>document.getElementById('btnPhone').className));
await p.screenshot({path:OUT+'/s2_ringing.png'});
await p.click('#btnPhone',{force:true});await sleep(1500);console.log('call card:',(await p.evaluate(()=>K13.card()||'')).slice(0,80));
await p.evaluate(()=>{const c=document.getElementById('cardText');});await sleep(3000);await p.screenshot({path:OUT+'/s3_call.png'});
await p.evaluate(()=>K13.ok());await sleep(400);
console.log('stories torget:',await p.evaluate(()=>K13.stories()));
await p.evaluate(()=>K13.use('post-p01'));await sleep(3500);await p.screenshot({path:OUT+'/s4_post.png'});await p.evaluate(()=>K13.ok());
await p.evaluate(()=>K13.echo());await sleep(900);await p.screenshot({path:OUT+'/s5_echo.png'});
// figur -> stage 1 -> call 1 should ring
await p.evaluate(()=>K13.use('figur'));await sleep(500);await p.evaluate(()=>K13.ok());await sleep(2000);
console.log('pend after figur:',await p.evaluate(()=>K13.pend));
// go to torg_ost (page) while ringing
await p.evaluate(()=>K13.walk('torg_ost'));await p.waitForFunction(()=>!K13.busy,null,{timeout:120000});await sleep(1500);
console.log('stories torg_ost:',await p.evaluate(()=>K13.stories()));
await p.evaluate(()=>K13.ok());await p.evaluate(()=>K13.use('page-e1'));await sleep(3500);await p.screenshot({path:OUT+'/s6_page.png'});await p.evaluate(()=>K13.ok());
// teleport to stadshotellet: ringer should appear
await p.evaluate(()=>K13.teleport('stadshotellet'));await sleep(2500);
console.log('stories stadshotellet:',await p.evaluate(()=>K13.stories()));await p.screenshot({path:OUT+'/s7_ringer.png'});
await p.evaluate(()=>K13.use('ring'));await sleep(1500);console.log('ringer card:',(await p.evaluate(()=>K13.card()||'')).slice(0,60));await p.evaluate(()=>K13.ok());
const ph=await p.evaluate(()=>K13.phone());console.log('phone:',ph.slice(0,300));await sleep(500);await p.screenshot({path:OUT+'/s8_phone.png'});
console.log('errors',errs);await b.close();
