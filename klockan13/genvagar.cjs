const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:false,deviceScaleFactor:.15});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.setDefaultTimeout(150000);
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(!fs.existsSync(path)&&url.host==='localhost'){if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});}
   if(url.host!=='localhost'||path.includes('..')||!fs.existsSync(path))return r.abort();
   return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 await page.addInitScript(()=>{
   window.gp={connected:true,mapping:'standard',id:'Xbox Wireless Controller',axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[null,gp]});
 });
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(true))));
 const button=async(i,on)=>{await page.evaluate(([i,on])=>gp.buttons[i].pressed=on,[i,on]);await frame();};
 const tap=async i=>{await button(i,true);await button(i,false)};
 // Ordinarie spel med separat sparfil i Playwrights tillfälliga profil.
 await page.addInitScript(()=>{
   if(!location.search)localStorage.setItem('k13next:inner:3',JSON.stringify({
     v:2,fs:0,night:2,t:30,node:'v142_158',f:{},inv:[],k:{prolog:1},visited:{v142_158:1}
   }));
 });
 await page.goto('http://localhost/');
 await page.waitForSelector('body.pad #btnStart:enabled');
 await tap(0);
 await page.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));

 const state=()=>page.evaluate(()=>[K13.node,K13.clock,JSON.stringify(localStorage)]);
 const cases=[['nattbussen','BUSS'],['isflaken','ISFLAK'],['farjan','STYR'],['bowling','BOWL'],['kulverten','KULV'],['radiohuset','ROST']];
 for(const direct of [false,true])for(const [i,[name,api]] of cases.entries()){
   if(process.env.QUICK22&&(direct||i>1))continue;
   console.log(name,direct?'direkt':'karta');
   const before=await state();
   if(direct){
     await page.goto('http://localhost/?prov='+name);
     await page.waitForSelector('body.pad #btnStart:enabled');
   }else{
     await tap(3);await page.waitForSelector('#bigMap');
     for(let j=0;j<i;j++)await tap(13);
     assert.equal(await page.evaluate(()=>K13PAD.cur.dataset.practice),name);
   }
   await tap(0);
   await page.waitForFunction(a=>window[a]&&K13.activity,api);
   if(direct)await page.keyboard.press('Escape');
   else{
     await tap(9);await page.waitForSelector('#challenge22 section:not([hidden])');
     const time=()=>page.evaluate(a=>(window[a].st||window[a].S).t,api);
     const t=await time();await frame();await frame();assert.equal(await time(),t);
     await tap(0);await page.waitForSelector('#challenge22 section[hidden]',{state:'attached'});
     if(i===0){
       await page.evaluate(()=>{window.firstBus=BUSS});
       await tap(9);await page.waitForSelector('#challenge22 section:not([hidden])');
       await tap(3);await page.waitForFunction(()=>window.BUSS&&BUSS!==window.firstBus);
       assert.equal(await page.locator('#challenge22').count(),1);
       const high=await page.evaluate(()=>BUSS.st.high);
       await tap(3);await page.waitForFunction(v=>v!==BUSS.st.high,high);
     }else if(i===1){
       await page.waitForFunction(()=>performance.now()>ISFLAK.S.lockT);
       await button(0,true);await page.waitForFunction(()=>ISFLAK.S.hold);
       await button(0,false);await page.waitForFunction(()=>ISFLAK.S.mode!=='stå');
       await page.evaluate(()=>Object.assign(ISFLAK.S,{mode:'hopp',jt:1,jx1:99,jz1:5}));
       await page.waitForFunction(()=>ISFLAK.S.mode==='fall');
       await page.keyboard.press('p');
       await page.waitForTimeout(650);
       assert.equal(await page.evaluate(()=>ISFLAK.S.mode),'fall');
       await page.keyboard.press('p');
       await page.waitForFunction(()=>ISFLAK.S.mode==='simma');
     }else if(i===2){
       await page.evaluate(()=>gp.axes[0]=.8);
       await page.waitForFunction(()=>STYR.axis>.5);
       await page.evaluate(()=>gp.axes[0]=0);
     }
     await button(1,true);
   }
   await page.waitForFunction(()=>!K13.busy&&!K13.activity);
   await button(1,false);
   assert.equal(await page.locator('#challenge22').count(),0);
   if(!direct)assert.deepEqual(await state(),before);
   console.log('OK',name);
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
