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
   if(path==='walk.js'){
     // Isolerad testflik. Byt bara aktivt mål, hindra sparning och logga riktiga resor.
     const src=fs.readFileSync(path,'utf8').replace('const trial=','let trial=')
       .replace('const goalNode=()=>{','const goalNode=()=>{if(window.target)return target;')
       .replace('async function travel(ex,manual=false){','async function travel(ex,manual=false){legs.push([ex.to,ex.jour?.sky?"flyg":ex.jour?"glimtar":"steg",preSky?.n]);')
       // Håll spaken genom passagen. Släpp exakt vid nodgränsen innan nästa steg börjar.
       .replace('S.node=ex.to;S.visited','S.node=ex.to;if(manual?.foot){gp.axes[1]=0;steer("arrowpad",null)}S.visited')
       .replace('const dt=Math.min(.05,cityDt)','const dt=.05')+
       `\nwindow.legs=[];window.prepare=async (id,night=2)=>{
          trial=null;S.night=night;S.t=30;S.done=false;jourHalf=null;
          stopRoute();resetWalk();window.target=id;
          await show('v142_158');legs.length=0;
          return routeTo(id);
       };window.mapTrip=startRoute;window.pathTo=routeTo;`;
     return r.fulfill({contentType:'text/javascript',body:src});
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
 const ahead=async()=>{await page.evaluate(()=>gp.axes[1]=-1);await frame()};
 const neutral=async()=>{await page.evaluate(()=>gp.axes[1]=0);await frame()};
 const finish=async()=>page.waitForFunction(()=>!K13.busy&&!K13.goal);
 const log=()=>page.evaluate(()=>legs.map(v=>v[1]));
 for(const [night,free] of [[1,false],[2,true],[2,false]]){
   const path=await page.evaluate(n=>prepare('v156_155',n),night);
   assert.equal(path.length,3);
   if(free)await tap(10);
   await ahead();await page.waitForFunction(()=>legs.length>0);if((await log())[0]!=='steg')await neutral();await finish();await neutral();
   const guided=night===2&&!free;
   assert.deepEqual(await log(),[guided?'glimtar':'steg']);
   assert.equal(await page.evaluate(()=>K13.node),guided?'v156_155':'v158_157');
   if(free)await tap(10);
   console.log(night,free,await log());
 }
 await page.evaluate(()=>prepare('v87_200'));
 await ahead();await page.waitForFunction(()=>legs.length>0);if((await log())[0]!=='steg')await neutral();await finish();await neutral();
 assert.deepEqual(await log(),['steg']);
 await page.evaluate(()=>prepare('v14_13'));
 await ahead();await page.waitForFunction(()=>legs.length>0);if((await log())[0]!=='steg')await neutral();await finish();await neutral();
 assert.deepEqual(await log(),['glimtar']);
 assert.notEqual(await page.evaluate(()=>K13.node),'v14_13');
 console.log('Frivillig avvikelse och etappstopp OK');
 await page.evaluate(async()=>{await prepare('v14_13');mapTrip('v14_13')});
 await finish();
 assert.deepEqual(await log(),['steg','steg','flyg']);
 assert.equal(await page.evaluate(()=>K13.node),'v14_13');
 console.log('Två försteg och flyg OK');
 await page.evaluate(async()=>{await prepare('v14_13');mapTrip('v14_13')});
 await tap(1);await finish();await page.waitForTimeout(300);
 assert.deepEqual(await log(),['steg']);
 console.log('B stoppar före flyg OK');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
