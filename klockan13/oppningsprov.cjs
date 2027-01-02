const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const ellen of [true,false]){
 const page=await browser.newPage({viewport:ellen?{width:390,height:770}:{width:1280,height:720},hasTouch:true,deviceScaleFactor:.25});
 page.setDefaultTimeout(105000);
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(url.host!=='localhost'||path.includes('..'))return r.abort();
   const file=path.startsWith('img/')&&!fs.existsSync(path)&&process.env.PHOTOS?process.env.PHOTOS+'/'+path.slice(4):path;
   if(!fs.existsSync(file))return r.abort();
   return r.fulfill({path:file,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 await page.goto('http://localhost/'+(ellen?'?ellen':''));
 await page.waitForSelector('#btnStart:enabled');
 await page.evaluate(()=>{
   window.testAt=performance.now();window.tally=[];
   const box=document.querySelector('#filmBox');
   const label=document.querySelector('#countBox small');
   new MutationObserver(()=>{
     if(!label.classList.contains('strike')||box.hidden)return;
     if(!window.location.search){
       const key=repeat=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',repeat,bubbles:true}));
       key(true);
       const i=tally.length%3;
       if(i===0){K13PAD.press(0,true);K13PAD.press(0,false)}
       if(i===1)key(false);
       if(i===2)box.click();
       for(let j=0;j<20;j++){key(false);box.click()}
     }
     tally.push(Number(document.querySelector('#countN').textContent));
   }).observe(label,{attributes:true,attributeFilter:['class']});
   document.querySelector('#btnStart').click();
 });
 await page.waitForSelector('#choices button');
 console.log('Sms',ellen,await page.evaluate(()=>[performance.now()-testAt,document.querySelector('#cardText').innerText]));
 if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/'+(ellen?'ellen':'robin')+'17.png',scale:'css'});
 await page.locator('#choices button').first().click();
 await page.waitForFunction(()=>document.querySelector('#choices').hidden&&!document.querySelector('#card').hidden);
 await page.evaluate(()=>{K13.next();K13.next()});
 await page.waitForSelector('#countBox');
 await page.waitForFunction(()=>K13.state.k.prolog===1);
 const result=await page.evaluate(()=>[tally,K13.state.k,K13.state.node,K13.state.t]);
 console.log(result);
 assert.deepEqual(result[0],Array.from({length:13},(_,i)=>ellen?0:i+1));
 assert.equal(result[1][ellen?'e_raknade':'counted'],ellen?0:13);
 assert.equal(result[2],ellen?'hem_hall':'torget');assert.equal(result[3],ellen?780:0);
 assert.deepEqual(errors,[]);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
