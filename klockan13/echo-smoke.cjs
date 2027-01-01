// Gång och återspelning på Kungsgatan. Inga externa anrop.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const id='v22_87',route='eko',mobile=!!process.env.PORTRAIT,demo=!process.env.NIGHT;
  const p=await browser.newPage({viewport:mobile?{width:390,height:705}:{width:800,height:450},hasTouch:true,deviceScaleFactor:.35});
  const errors=[];
  p.setDefaultTimeout(240000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(/GL_INVALID|INVALID_OPERATION|shader|Grafikfel/i.test(m.text()))errors.push(m.text())});
  await p.route('**/*',r=>{
    const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
    if(url.host!=='localhost'||path.includes('..'))return r.abort();
    if(fs.existsSync(path))return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
    if(path.includes('/'+id+'_'))errors.push('Saknar '+path);
    if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
    return r.abort();
  });
  const key='k13next:inner:3';
  await p.addInitScript(({key,id,demo})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:2,k:{prolog:1},f:{},inv:[],node:id,visited:{[id]:1},night:demo?1:2,bypassed:demo?[]:[{from:id,to:"v22_26",count:1,night:1,heard:0}]}));
  },{key,id,demo});
  await p.goto('http://localhost/'+(demo?'?prov='+route:''));
  await p.click('#btnStart');
  await p.waitForFunction(()=>K13.city.elapsed>.3);
  assert.equal(await p.evaluate(()=>K13.city.level),0);

  if(!demo){
    await p.waitForFunction(()=>K13.direction.cue==='road');
    const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    const record=await read();
    assert.equal(record.bypassed[0].heard,2);
    assert.ok(!JSON.stringify(record).includes('voice'));
    await p.reload();await p.click('#btnStart');
    await p.waitForFunction(()=>K13.city.elapsed>3.5);
    assert.notEqual(await p.evaluate(()=>K13.direction.cue),'road');
    assert.equal((await read()).bypassed[0].heard,2);
    assert.deepEqual(errors,[]);console.log('OK · föregående natts väg och omladdning');return;
  }
  await p.keyboard.down('w');
  await p.waitForFunction(()=>K13.direction.recorded>=2);
  await p.keyboard.up('w');
  await p.waitForFunction(()=>K13.movement.speed===0);
  const event=await p.evaluate(()=>K13.direction);
  console.log('Steg',event);
  await p.keyboard.press('p');await p.waitForSelector('body.photo');
  const at=await p.evaluate(()=>K13.direction.time);
  await p.waitForTimeout(500);
  assert.equal(await p.evaluate(()=>K13.direction.time),at);
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>K13.direction.played>0&&K13.direction.played===K13.direction.recorded);
  console.log('Eko',await p.evaluate(()=>K13.direction));
  assert.equal(await p.evaluate(()=>K13.city.level),0);
  if(mobile){
    await p.mouse.move(340,300);await p.mouse.down();
    await p.mouse.move(40,300,{steps:5});await p.mouse.up();
  }else await p.keyboard.press('q');
  await p.waitForFunction(()=>K13.city.level===1&&!K13.busy);
  assert.equal(await p.evaluate(()=>K13.clock.t),0);
  assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).city,key),undefined);
  await p.keyboard.press('F8');await p.uncheck('#director');
  await p.waitForFunction(()=>K13.direction.recorded===0&&K13.direction.played===0);
  assert.deepEqual(errors,[]);console.log('OK · blick, sparning, avstängning');
 }finally{await browser.close()}
})();
