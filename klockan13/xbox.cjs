const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:false,deviceScaleFactor:.23});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(75000);
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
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
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 const button=async(i,on)=>{await page.evaluate(([i,on])=>gp.buttons[i].pressed=on,[i,on]);await frame()};
 const tap=async i=>{await button(i,true);await button(i,false)};
 await page.waitForSelector('body.pad #btnStart:enabled');
 await tap(0);
 await page.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));
 console.log('Start med A',await page.evaluate(()=>K13.node));
 await tap(3);await page.waitForSelector('#bigMap');
 await tap(1);await page.waitForSelector('#bigMap',{state:'hidden'});
 await tap(9);await page.waitForSelector('#phone');
 await tap(1);await page.waitForSelector('#phone',{state:'hidden'});
 console.log('Y, B, Meny');
 await page.evaluate(()=>gp.axes[2]=.75);await frame();
 assert.ok(await page.evaluate(()=>K13.cam.parT[0]>.65));
 await button(7,true);
 await page.evaluate(()=>gp.axes[1]=-1);
 await page.waitForFunction(()=>K13.street.passage>.12);
 console.log('Gång med RT');
 await page.evaluate(()=>{gp.connected=false;dispatchEvent(new Event('gamepaddisconnected'))});
 await page.waitForFunction(()=>!K13.street.inputs&&!keysHeld.size&&Math.abs(K13.cam.parT[0])<.3&&!K13.movement.speed);
 await page.evaluate(()=>{gp.axes.fill(0);gp.buttons[7].pressed=false;gp.connected=true;dispatchEvent(new Event('gamepadconnected'))});
 await button(6,true);await button(4,true);
 assert.equal(await page.evaluate(()=>keysHeld.has('KeyC')&&keysHeld.has('KeyQ')),true);
 await page.evaluate(()=>dispatchEvent(new Event('blur')));
 assert.equal(await page.evaluate(()=>keysHeld.size),0);
 await page.evaluate(()=>{gp.buttons.forEach(b=>b.pressed=false);dispatchEvent(new Event('focus'))});
 await tap(1);
 assert.equal(await page.evaluate(()=>keysHeld.size),0);
 assert.deepEqual(errors,[]);
 console.log('OK · blick, frånkoppling, återanslutning, fokus, B släpps');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
