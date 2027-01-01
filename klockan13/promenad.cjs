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
       '\nwindow.readStreet=()=>[streetView?.trail,streetView?.progress,streetView?.count,streetView?.a?.img,streetView?.b?.img,cam.mix,gl.getError(),streetView?.seconds]';
     return r.fulfill({contentType:'text/javascript',body:src});
   }
   if(process.env.MISSING&&path.includes('img/gang'))return r.abort();
   if(path.startsWith('img/gang/')&&fs.existsSync(path)){
     console.log('Film',path);
     const buf=fs.readFileSync(path),range=r.request().headers().range;
     const at=range?Number(range.match(/bytes=(\d+)/)[1]):0;
     return r.fulfill({status:range?206:200,contentType:path.endsWith('mp4')?'video/mp4':'video/webm',body:buf.subarray(at),
       headers:{'Accept-Ranges':'bytes',...(range?{'Content-Range':'bytes '+at+'-'+(buf.length-1)+'/'+buf.length}:{})}});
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
 await page.goto('http://localhost/?prov='+(process.env.PROV));
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(true))));
 const button=async(i,on)=>{await page.evaluate(([i,on])=>gp.buttons[i].pressed=on,[i,on]);await frame();};
 const tap=async i=>{await button(i,true);await button(i,false)};
 await page.waitForSelector('body.pad #btnStart:enabled');
 await tap(0);
 await page.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));

 const axis=async v=>page.evaluate(v=>gp.axes[1]=v,v);
 const read=()=>page.evaluate(()=>readStreet());
 const pos=async n=>page.waitForFunction(n=>readStreet()[1]>=n,n);
 const film=process.env.PROV==='orrholmsrundan';
 const timer=setInterval(()=>state().then(s=>console.log('progress',s[0],s[1].position,s[1].video,s[1].failed)).catch(()=>{}),5000);timer.unref();
 const state=()=>page.evaluate(()=>[K13.node,K13.promenade,readStreet()[6]]);
 console.log(await state());
 await axis(-1);await pos(.13);await axis(0);
 for(let i=0;i<5;i++)await frame();
 const a=await state();console.log(a);
 for(let i=0;i<4;i++)await frame();
 assert.deepEqual(await state(),a);assert.equal(a[2],0);
 assert.equal(a[1].video,film&&!process.env.MISSING);
 if(film&&process.env.MISSING)assert.equal((await read())[7],3.6);
 await axis(1);await page.waitForFunction(k=>K13.promenade.position<k-.015,a[1].position);console.log("back",await state());
 await axis(-1);
 const ids=(await import('./promenad.mjs'))[film?'shoreIds':'streetIds'];
 for(const id of ids.slice(1)){
   await page.waitForFunction(id=>K13.node===id,id);
   console.log('Framme',...(await state()));
 }
 await axis(0);assert.deepEqual(errors,[]);
 if(film&&!process.env.MISSING){assert.equal((await state())[1].shown,6);assert.equal((await state())[1].failed,0)}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
