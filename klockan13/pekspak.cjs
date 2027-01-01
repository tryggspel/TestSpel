// Egen tom webbläsarkontext. Sparar endast testdata i den fliken.
const {chromium,devices}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({...devices['iPhone 13 landscape'],viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:.25});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(75000);
 const url=process.env.KGURL||'https://karlstad-klockan13.vercel.app/';
 if(!process.env.KGURL)await page.route('**/*',r=>{
   const u=new URL(r.request().url()),path=u.pathname.slice(1)||'index.html';
   if(u.hostname!==new URL(url).hostname||path.includes('..')||!fs.existsSync(path))return r.abort();
   return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 const prefix=new URL(url).hostname==='karlstad-klockan13.vercel.app'?'klockan13:':'k13next:';
 await page.addInitScript(prefix=>{
   const id='v234_235';
   if(!localStorage.getItem(prefix+'inner:3:bak')){
     localStorage.setItem(prefix+'inner:3:bak',JSON.stringify({v:2,night:1,t:10,k:{prolog:1},node:id,f:{},inv:[],visited:{[id]:1}}));
     localStorage.setItem('k13:touchStick','1');
   }
 },prefix);
 const start=async()=>{
   await page.tap('#btnStart:enabled');
   await page.waitForFunction(()=>window.K13&&!K13.busy&&document.querySelector('#intro.out')&&!document.querySelector('#hud').hidden);
   assert.equal(await page.evaluate(()=>K13.node),'v234_235');
   assert.equal(await page.evaluate(()=>K13.roadTouch),false);
   assert.equal(await page.locator('vercel-toolbar,vercel-live-feedback').count(),0);
   assert.match(await page.locator('#gameModule').getAttribute('src'),/walk\.js\?v=2200$/);
 };
 await page.goto(url);await start();
 const pad=page.locator('#nextPad');
 const set=async on=>{
   await page.tap('#nextOpen');await page.locator('#touchStick').setChecked(on);
   await page.locator('#nextPanel button').first().click();
   await page.waitForSelector('#nextOpen:visible');
   await page.waitForTimeout(500);
   assert.equal(await pad.isVisible(),on);
 };
 await pad.waitFor({state:'visible'});await set(false);
 assert.equal(await page.evaluate(()=>localStorage.getItem('k13:touchStick')),'0');
 await page.reload();await start();await page.waitForTimeout(500);
 assert.ok(await pad.isHidden());
 await set(true);await set(false);
 console.log('OK · reservsparning, återvändsgata, av, omladdning, på och av',prefix);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
