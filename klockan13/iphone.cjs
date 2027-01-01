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
       '\nwindow.readStreet=()=>[streetView?.trail,streetView?.progress,streetView?.count,streetView?.a?.img,streetView?.b?.img,cam.mix,gl.getError()]';
     return r.fulfill({contentType:'text/javascript',body:src});
   }
   if(!fs.existsSync(path)&&url.host==='localhost'){if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});}
   if(url.host!=='localhost'||path.includes('..')||!fs.existsSync(path))return r.abort();
   return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 const cdp=await page.context().newCDPSession(page);
 await page.addInitScript(()=>localStorage.setItem('k13:touchStick','1'));
 await page.goto('http://localhost/?prov='+(hill?'slalom':beach?'skutberget':'kungsgatan'));
 assert.match(await page.evaluate(()=>navigator.userAgent),/iPhone/);
 await page.tap('#btnStart:enabled');
 await page.waitForSelector('#nextPad');
 assert.equal(await page.evaluate(()=>K13.node),from);
 if(beach)assert.equal(await page.textContent("#goal"),"Följ lyktorna längs stranden.");
 const pad=await page.locator('#nextPad').boundingBox();
 const drag=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:pad.x+pad.width/2,y:pad.y+pad.height/2+dy}]});
 const forward=async()=>{await drag('touchStart',0);await drag('touchMove',-45)};
 await forward();
 await page.waitForFunction(()=>readStreet()[1]>.22);
 await drag('touchEnd');
 await page.waitForTimeout(300);
 const pos=await page.evaluate(()=>readStreet()[1]);
 await page.waitForTimeout(450);
 assert.equal(await page.evaluate(()=>readStreet()[1]),pos);
 assert.equal(await page.evaluate(()=>readStreet()[2]),hill?4:6);
 if(hill){
   await page.waitForFunction(()=>document.querySelector('#goal').textContent.includes('andas'));
   await forward();
   await page.waitForFunction(()=>readStreet()[1]>.71);await drag('touchEnd');
   await page.waitForFunction(()=>document.querySelector('#goal').textContent.includes('handduken'));
 }
 await forward();
 await page.waitForFunction(n=>K13.node===n,to);
 if(beach)await page.waitForFunction(()=>document.querySelector("#goal").textContent==="Fortsätt mot Slalombacken.");
 await drag('touchEnd');
 const time=await page.evaluate(()=>steps*.05);
 console.log('iPhone · simulerad tid i rörelse',time.toFixed(2));
 assert.ok(hill?time>10&&time<13:beach?time>6.6&&time<7.9:time>8&&time<9.5);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
