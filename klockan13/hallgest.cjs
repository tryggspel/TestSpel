const hill=process.env.HILL==='1',beach=process.env.BEACH==='1',from=hill?'sk_slalom':beach?'v9301_0':'v22_25',to=hill?'sk_kronet':beach?'v9301_4':'v25_24';
const {chromium,devices}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({...devices['iPhone 13 landscape'],viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:.25});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(100000);
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(path==='walk.js'){
     const src=fs.readFileSync(path,'utf8').replace('const before=path.k;', 'const before=path.k; if(z>0)window.steps=(window.steps||0)+1;').replace('const dt=Math.min(.05,cityDt)','const dt=.05')+
       '\nwindow.diag=()=>[dragging,roadTouch,street.axis(),crossing?.k,canWalk(),K13.busy];window.readStreet=()=>[streetView?.trail,streetView?.progress,streetView?.count,streetView?.a?.img,streetView?.b?.img,cam.mix,gl.getError()]';
     return r.fulfill({contentType:'text/javascript',body:src});
   }
   if(!fs.existsSync(path)&&url.host==='localhost'){if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});}
   if(url.host!=='localhost'||path.includes('..')||!fs.existsSync(path))return r.abort();
   return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 const cdp=await page.context().newCDPSession(page);
 await page.addInitScript(()=>{for(const t of ['pointerdown','pointerup','pointercancel'])addEventListener(t,e=>console.log(t,e.target.id,e.target.tagName,e.clientY),true)});page.on('console',m=>{if(m.text().startsWith('pointer'))console.log(m.text())});
 const route=process.env.PROV||'kungsgatan';
 await page.goto('http://localhost/?prov='+route);
 await page.tap('#btnStart:enabled');
 await page.waitForFunction(()=>K13.roadTouch&&document.querySelector('#intro.out')&&!document.querySelector('#hud').hidden);
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(true))));
 await frame();
 assert.ok(await page.locator('#nextPad').isHidden());
 const point=await page.evaluate(()=>{
   for(const x of [.59,.4,.7,.32])for(const y of [.76,.67,.87]){
     if(!document.elementFromPoint(innerWidth*x,innerHeight*y)?.closest('button,input,dialog,#mapBox,#hud,#inv'))
       return {x:innerWidth*x,y:innerHeight*y};
   }
 });
 const drag=(type,dy=0,dx=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x:point.x+dx,y:point.y+dy}]});
 const pos=()=>page.evaluate(()=>K13.promenade.position);
 console.log('Start',point,await page.evaluate(()=>K13.node));
 await drag('touchStart');await drag('touchMove',0,50);await drag('touchEnd');
 await frame();assert.equal(await pos(),undefined);
 await drag('touchStart');
 await page.waitForTimeout(1400);console.log(await page.evaluate(()=>diag()));
 await page.waitForFunction(()=>K13.promenade.position>.19);
 await drag('touchEnd');await frame();await frame();
 const k=await pos();await page.waitForTimeout(380);assert.equal(await pos(),k);
 console.log('Paus',k);
 await drag('touchStart');await drag('touchMove',45);
 await page.waitForFunction(k=>K13.promenade.position<k-.04,k);
 console.log('Back',await pos());
 await drag('touchMove',-70);
 await page.waitForFunction(k=>K13.promenade.position>k+.03,k);
 await drag('touchCancel');await frame();await frame();
 const q=await pos();await page.waitForTimeout(340);assert.equal(await pos(),q);
 console.log('Stopp',q);
 await page.tap('#nextOpen');await page.locator('#touchStick').check();
 await page.locator('#nextPanel button').first().click();await page.waitForSelector('#nextPad');
 assert.deepEqual(errors,[]);
 console.log('Pekspak OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
