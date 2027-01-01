const hill=process.env.HILL==='1',beach=process.env.BEACH==='1',from=hill?'sk_slalom':beach?'v9301_0':'v22_25',to=hill?'sk_kronet':beach?'v9301_4':'v25_24';
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:false,deviceScaleFactor:.15});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(100000);
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(path==='walk.js'){
     const src=fs.readFileSync(path,'utf8').replace('const dt=Math.min(.05,cityDt)','const dt=.05')+
       '\nwindow.readStreet=()=>[streetView?.trail,streetView?.progress,streetView?.count,streetView?.a?.img,streetView?.b?.img,cam.mix,gl.getError()]';
     return r.fulfill({contentType:'text/javascript',body:src});
   }
   if(process.env.MISSING&&path.startsWith(beach?'img/strand/2':'img/kung/15'))return r.abort();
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
 await page.goto('http://localhost/?prov='+(process.env.WHOLE?'skutberget':hill?'slalom':beach?'skutberget':'kungsgatan'));
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(true))));
 const button=async(i,on)=>{await page.evaluate(([i,on])=>gp.buttons[i].pressed=on,[i,on]);await frame();};
 const tap=async i=>{await button(i,true);await button(i,false)};
 await page.waitForSelector('body.pad #btnStart:enabled');
 await tap(0);
 await page.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));

 const axis=async v=>page.evaluate(v=>gp.axes[1]=v,v);
 const read=()=>page.evaluate(()=>readStreet());
 const pos=async n=>page.waitForFunction(n=>readStreet()[1]>=n,n);
 const pause=async()=>{
   await axis(0);for(let i=0;i<5;i++)await frame();
   const a=await read();
   for(let j=0;j<4;j++)await frame();
   assert.deepEqual(await read(),a);
   assert.equal(a[6],0);assert.ok(a[5]===0||a[5]===1);
   console.log('Stilla',a);
   return a[1];
 };
 if(process.env.WHOLE){
   for(const node of ['v9301_4','v9303_3','sk_slalom']){
     await axis(-1);
     await page.waitForFunction(id=>K13.node===id,node);
     await axis(0);for(let n=0;n<4;n++)await frame();
     console.log('Framme vid',node);
     await page.waitForFunction(()=>!K13.busy||readStreet()[0]);
   }
 }
 assert.equal(await page.evaluate(()=>K13.node),from);
 await axis(-1);await pos(hill?.20:.13);
 assert.equal((await read())[2],process.env.MISSING?2:hill?4:6);
 const k=await pause();
 await axis(1);await page.waitForFunction(k=>readStreet()[1]<k-.045,k);
 await page.waitForFunction(()=>!K13.busy);
 await axis(0);await frame();
 assert.equal(await page.evaluate(()=>K13.node),from);
 console.log('Tillbaka vid start');
 await axis(-1);
 if(hill&&!process.env.SKIP){
   for(const [k,line] of [[.22,'andas'],[.71,'handduken']]){
     await pos(k);await pause();
     await page.waitForFunction(t=>document.querySelector('#goal').textContent.includes(t),line);
     console.log(await page.textContent('#goal'));await axis(-1);
   }
 }else if(!process.env.MISSING&&!hill){
   await pos(.39);await pause();await axis(-1);
   await pos(.64);await pause();await axis(-1);
 }
 await page.waitForFunction(n=>K13.node===n,to);
 await axis(0);await frame();
 if(hill){
    await page.waitForSelector('#choices button:visible');
    const choices=await page.locator('#choices button').allTextContents();
    console.log(choices);
    assert.ok(choices.includes(process.env.SKIP?'Till liftstugan':'Håll upp handduken'));
    await page.locator('#choices button').first().click();
    if(process.env.SKIP)await page.waitForFunction(()=>K13.node==='sk_slalom');
    else await page.waitForFunction(()=>document.querySelector('#cardText').textContent.includes('handduken'));
 }
 assert.deepEqual(errors,[]);
 console.log('Framme',await read());
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
