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
   if(path==='walk.js'&&process.env.FLOW){
     const src=fs.readFileSync('walk.js','utf8').replace('upFlows(A,0);',`
       if(window.trace)window.trace.push([S.node,A.img,A.V[2],streetView?.progress,dt,motion.speed,performance.now()]);
       upFlows(A,0);`);
     // Fördröj destinationsbilden i testfliken. Den första bilden ska
     // fortsätta röra sig innan den andra är tillgänglig.
     const code=process.env.BUFFER?src.replace('const dest=await loadDest;',`
       await new Promise(resolve=>{
         let n=0;
         function tick(){if(++n===5)resolve();else requestAnimationFrame(tick)}
         requestAnimationFrame(tick);
       });
       const dest=await loadDest;`):src;
     return r.fulfill({contentType:'text/javascript',body:code});
   }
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
 await tap(0);
 await page.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));
 console.log('Start med A',await page.evaluate(()=>K13.node));
 if(process.env.FLOW){
   await page.evaluate(()=>{window.trace=[];gp.axes[1]=-1});
   await page.waitForFunction(()=>K13.node==='v156_155');
   const trace=await page.evaluate(()=>{gp.axes[1]=0;return window.trace});
   // Faktor per sekund vid normal gång. De två mittersta proverna
   // omger bytet av gatunod inom samma fotografi.
   for(const node of ['v158_157','v157_156']){
     const i=trace.findIndex(t=>t[0]===node);
     assert.ok(i>2);
     const rates=trace.slice(i-3,i+3).map((t,j)=>{
       const prev=trace[i-4+j];
       assert.equal(t[1],prev[1]);
       return Math.round(1000*(1-t[2]/prev[2])/t[4]/t[5])/1000;
     });
     console.log(node,rates);
     assert.ok(rates.every(rate=>rate>.02&&rate<.22),'Stopp eller kamerahopp vid '+node);
   }
   await page.waitForFunction(()=>!K13.busy);
   assert.equal(await page.evaluate(()=>K13.node),'v155_64');
   assert.deepEqual(errors,[]);
   return;
 }
 await tap(3);await page.waitForSelector('#bigMap');
 await page.evaluate(()=>gp.axes[2]=.8);await frame();
 await page.waitForSelector('#padCursor');
 await page.evaluate(()=>gp.axes[2]=0);await tap(13);await tap(13);
 assert.ok(await page.evaluate(()=>K13PAD.cur.closest('#lmk')&&!document.querySelector('#padCursor')&&K13.node==='v142_158'));
 await tap(1);await page.waitForSelector('#bigMap',{state:'hidden'});
 await tap(9);await page.waitForSelector('#phone');
 await tap(1);await page.waitForSelector('#phone',{state:'hidden'});
 await tap(5);await page.waitForSelector('#nextPanel[open]');
 await tap(13);await tap(13);
 assert.equal(await page.evaluate(()=>K13PAD.cur.tagName),'SELECT');
 const profile=await page.evaluate(()=>K13PAD.cur.selectedIndex);
 await tap(profile?14:15);
 assert.notEqual(await page.evaluate(()=>K13PAD.cur.selectedIndex),profile);
 await tap(profile?15:14);await tap(1);
 console.log('Y, markör, styrkors, B, Meny, RB, profil');
 const startTime=await page.evaluate(()=>K13.clock.t);
 await page.evaluate(()=>gp.axes[1]=-.2);await frame();
 assert.equal(await page.evaluate(()=>K13.busy),false);
 // Ett kort utslag under exakt ett av spelets avläsningstillfällen, även med mjukvarurendering.
 await page.evaluate(()=>new Promise(resolve=>{
   gp.axes[1]=-.85;
   requestAnimationFrame(()=>{gp.axes[1]=0;resolve(true)});
 }));
 await page.waitForFunction(()=>!K13.busy&&K13.node==='v158_157');
 assert.ok(await page.evaluate(()=>K13.clock.t)>startTime);
 console.log('Kort spaktryck till v158_157');
 await page.evaluate(()=>gp.axes[2]=.75);await frame();
 assert.ok(await page.evaluate(()=>K13.cam.parT[0]>.65));
 await button(7,true);
 await page.evaluate(()=>gp.axes[1]=-1);
 await page.waitForFunction(()=>K13.node==='v157_156'&&K13.busy);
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
 await page.waitForFunction(()=>!K13.busy);
 await tap(3);await page.waitForSelector('#bigMap');
 await page.evaluate(()=>gp.axes[1]=1);await frame();await page.evaluate(()=>gp.axes[1]=0);
 await tap(5);
 const first=await page.evaluate(()=>K13PAD.cur.dataset.id);
 assert.ok(first);
 await tap(4);
 assert.equal(await page.evaluate(()=>K13PAD.cur.dataset.practice),'nattbussen');
 await tap(5);
 assert.equal(await page.evaluate(()=>K13PAD.cur.dataset.id),first);
 const target=await page.evaluate(()=>K13PAD.cur.dataset.id);
 assert.ok(target);
 await tap(0);
 await page.waitForSelector('#routeBar');
 assert.equal(await page.evaluate(()=>K13.goal),target);
 await tap(1);await page.waitForSelector('#routeBar',{state:'hidden'});
 assert.equal(await page.evaluate(()=>K13.goal),null);
 console.log('Karta, välj plats, start och stopp');
 await tap(3);await page.waitForSelector('#bigMap');
 await page.evaluate(()=>{
   bigMapC.addEventListener('click',e=>window.pickedX=e.clientX,{once:true});
   gp.axes[2]=1;
 });
 await page.waitForFunction(()=>parseFloat(document.querySelector('#padCursor')?.style.left)>innerWidth*.52);
 await page.evaluate(()=>gp.axes[2]=0);await tap(0);
 assert.ok(await page.evaluate(()=>bigMap.hidden&&pickedX>innerWidth*.51));
 assert.deepEqual(errors,[]);
 console.log('OK · blick, frånkoppling, återanslutning, fokus, B släpps');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
