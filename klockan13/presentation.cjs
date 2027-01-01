const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:705},hasTouch:true,deviceScaleFactor:.52});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(75000);
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(url.host!=='localhost'||path.includes('..')||!fs.existsSync(path))return r.abort();
   return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 const shot=async n=>{if(process.env.SHOT_DIR){
   fs.mkdirSync(process.env.SHOT_DIR,{recursive:true});
   await page.screenshot({path:process.env.SHOT_DIR+'/'+n+'.png',scale:'css'});
 }};
 await page.goto('http://localhost/?prov=korsningen');
 await page.waitForSelector('#btnStart:enabled');await shot('start');
 await page.click('#btnStart');await page.waitForSelector('#nextPad');
 await page.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector('#intro')).opacity)<.01);
 for(const [width,height] of [[390,705],[568,320],[320,568],[844,390]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(600);
   await shot('gata-'+width);
   assert.equal(await page.isVisible('#btnHint'),false);
   await page.click('#hudMore');
   await page.waitForSelector('#btnHint');
   const overflow=await page.evaluate(()=>[...document.querySelectorAll('#hud button,#placeName,#nextPad,#nextOpen')].filter(e=>{
     const r=e.getBoundingClientRect();
     return r.width&&(r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5);
   }).map(e=>e.id));
   assert.deepEqual(overflow,[]);
   await page.click('#hudMore');
 }
 await page.click('#nextOpen');await shot('meny');
 await page.uncheck('#cinema');await page.click('#nextSave');
 await page.keyboard.press('Escape');
 await page.waitForSelector('#btnHint');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('k13next:settings:1')).cinema),false);
 assert.deepEqual(errors,[]);
 console.log('OK · fyra format, fler kontroller, profil, återgång');
 }finally{await browser.close()}
})();
