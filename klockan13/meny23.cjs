const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:false,deviceScaleFactor:.15});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(75000);
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(path==='walk.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path,'utf8')+
    "\nwindow.ask23=()=>showCard('Vilket svar?',{answers:[norm('ab')],ok:()=>window.solved=true});"});
   if(!fs.existsSync(path)&&url.host==='localhost'){if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});}
   if(url.host!=='localhost'||path.includes('..')||!fs.existsSync(path))return r.abort();
   return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 await page.addInitScript(()=>{
   window.gp={connected:true,mapping:'standard',id:'Xbox Wireless Controller',axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[null,gp]});
   window.keysHeld=new Set();
   addEventListener('keydown',e=>{if(['ShiftRight','ArrowDown','KeyC','KeyQ','Space'].includes(e.code))keysHeld.add(e.code)});
   addEventListener('keyup',e=>keysHeld.delete(e.code));
 });
 await page.goto('http://localhost/?prov=korsningen');
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(true))));
 const button=async(i,on)=>{await page.evaluate(([i,on])=>gp.buttons[i].pressed=on,[i,on]);await frame();};
 const tap=async i=>{await button(i,true);await button(i,false)};
 await page.waitForSelector('body.pad #btnStart:enabled');
 await tap(5);
 await page.waitForSelector('#nextPanel[open]');
 for(let i=0;i<3;i++)await tap(13);
 for(const id of ['largeType','darkText','relaxed']){
   assert.equal(await page.evaluate(()=>K13PAD.cur.id),id);
   await tap(0);await tap(13);
 }
 await tap(2);await tap(1);
 await page.reload();
 await page.waitForSelector('body.pad.largeType.darkText.relaxed #btnStart:enabled');
 console.log('Sparade val OK');
 await tap(0);
 await page.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));
 await page.evaluate(()=>ask23());
 await page.waitForSelector('#answerIn');
 assert.equal(await page.locator('#ansTime').evaluate(e=>e.style.animationDuration),'90s');
 await tap(0);
 await page.waitForSelector('#svarPad[open]');
 for(const i of [0,3,2,15,0])await tap(i);
 assert.equal(await page.inputValue('#answerIn'),'ab');
 await tap(1);
 assert.equal(await page.locator('#svarPad[open]').count(),0);
 await tap(0);await tap(9);
 assert.equal(await page.evaluate(()=>window.solved),true);
 assert.deepEqual(errors,[]);
 console.log('Svar med kontroll OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
