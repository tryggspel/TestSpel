import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
const OUT=process.env.OUT;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:360}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
p.on('requestfailed',r=>errs.push('FAIL '+r.url()));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
await p.goto('http://localhost:8813/?lite');
await p.waitForFunction(()=>!document.getElementById('btnStart').disabled,null,{timeout:90000});
await p.click('#btnStart');
await p.waitForFunction(()=>K13.card(),null,{timeout:60000});
await p.screenshot({path:OUT+'/01_start.png'});
console.log('INTRO',(await p.evaluate(()=>K13.card())).slice(0,60));
const ok=async()=>{await p.evaluate(()=>{if(K13.card())K13.ok();});await p.waitForTimeout(950);await p.evaluate(()=>{if(K13.pend!=null){K13.answerCall();}});await p.evaluate(()=>{if(K13.card())K13.ok();});};
const sleep=ms=>p.waitForTimeout(ms);
let shot=2;
async function walk(to,snap){
  await ok();const r=await p.evaluate(t=>K13.walk(t),to);if(!r)throw new Error('no exit to '+to+' from '+await p.evaluate(()=>K13.node));
  if(snap){await sleep(1500);await p.screenshot({path:`${OUT}/${String(shot++).padStart(2,'0')}_path_${to}.png`});}
  await p.waitForFunction(()=>!K13.busy,null,{timeout:90000});await sleep(1100);
  if(snap)await p.screenshot({path:`${OUT}/${String(shot++).padStart(2,'0')}_at_${to}.png`});
}
async function use(id,answer){await ok();const r=await p.evaluate(i=>K13.use(i),id);if(!r)throw new Error('no spot '+id+' at '+await p.evaluate(()=>K13.node));await sleep(400);
  console.log('USE',id,'→',(await p.evaluate(()=>K13.card()||'')).replace(/\n/g,' ').slice(0,90));
  if(answer){await p.evaluate(()=>K13.ok&&0);
    // spots may first say(), then ask on OK; loop until answer field visible
    for(let i=0;i<4&&await p.evaluate(()=>document.getElementById('answer').hidden);i++){await ok();await sleep(300);}
    await p.evaluate(()=>K13.answer('fel'));await sleep(300);
    await p.evaluate(a=>K13.answer(a),answer);await sleep(500);console.log('  ANS',answer,'→',(await p.evaluate(()=>K13.card()||'')).replace(/\n/g,' ').slice(0,90));}
}
// keyboard: W at torget should go ahead to freds
await ok();console.log('dbg',await p.evaluate(()=>({intro:document.getElementById('intro').hidden,card:document.getElementById('card').hidden,busy:K13.busy,ae:document.activeElement.tagName})));await p.keyboard.press('w');await sleep(1500);await p.screenshot({path:`${OUT}/02_key_path.png`});
await p.waitForFunction(()=>!K13.busy,null,{timeout:90000});console.log('after W:',await p.evaluate(()=>K13.node));
await sleep(1200);await p.screenshot({path:`${OUT}/03_freds_card.png`});
await walk('torget');
await use('figur');await use('lapp');
await walk('freds');await use('staty','13');
await walk('torget');await walk('torg_ost',1);await walk('kung_ost',1);await walk('domkyrkan',1);
await use('dorr','klocka');await walk('dom_port',1);await walk('domkyrkan');
await walk('kung_ost');await walk('torg_ost');await walk('torget');await walk('kungsgatan');await walk('kung_vast',1);await walk('stadshotellet',1);
await walk('residenset',1);await walk('mall_ute',1);await walk('mall_gang',1);await walk('mall_atrium',1);await walk('mall_plan1',1);
await walk('mall_atrium');await walk('mall_gang');await walk('mall_ute');await walk('residenset');await walk('stadshotellet');
await walk('bro_start',1);await walk('alven',1);await use('spegling');await use('lykta');await walk('bro_mitt',1);await walk('operan',1);
await walk('bro_mitt');await walk('alven');await walk('bro_start');await walk('stadshotellet');await walk('kung_vast');await walk('kungsgatan');
await use('glas');await walk('vt1',1);await walk('biskop',1);await walk('bibl',1);await walk('sandgrund',1);
await walk('museum',1);await walk('strand',1);await walk('park0',1);await walk('park1',1);await walk('park2',1);await walk('udden',1);await use('ringar');
await walk('park2');await walk('park1');await walk('park0');await walk('strand');await walk('museum');await walk('sandgrund');
// O'Learys via torget
await p.evaluate(()=>K13.teleport('torget'));await sleep(500);await walk('olearys_ute',1);await walk('ol_in',1);await walk('ol_bar',1);await walk('ol_bowl',1);
await p.evaluate(()=>K13.teleport('sandgrund'));await sleep(800);
await use('telefon','d');await sleep(1000);for(let i=0;i<3;i++){await ok();await sleep(400);}
await p.waitForFunction(()=>!document.getElementById('end').hidden,null,{timeout:90000}).catch(()=>console.log('END NOT SHOWN'));
await sleep(2500);await p.screenshot({path:`${OUT}/99_end.png`});
console.log('calls',JSON.stringify(await p.evaluate(()=>K13.state.log)));console.log('state',JSON.stringify(await p.evaluate(()=>({f:K13.state.f,inv:K13.state.inv,visited:Object.keys(K13.state.visited).length}))));
console.log('errors',errs);await b.close();
