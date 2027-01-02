// Isolerad filmkontroll med gjorda val. Läser bara befintliga fotografier.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const version of ['kaffe','namn','tillsammans']){
 const ellen=version!=='tillsammans';
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:.25});
 page.setDefaultTimeout(105000);
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(url.host!=='localhost'||path.includes('..'))return r.abort();
   if(path==='walk.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path,'utf8')+
   `\nwindow.lastTest=coffee=>{
      S.night=13;
      const spot=ELLEN?SPOTS.torget.find(x=>x.id==='final'):SPOTS.torn_urverk.find(x=>x.id==='final_u');
      S.k={...S.k,gl:0,hallord:'här',f_verk:1,offer:'kaffet',e_rad:'hem',e_sms:'lampan',strand:'lopp',svar:'ett'};
      if(coffee)Object.assign(S.k,{e_hand:1,e_bakom:1,e_kor:1,e_rader:5});
      spot.act(S,{choose:(text,choices)=>choices[coffee?2:ELLEN?0:1][1](),note(){},end:api.end,epilog:api.epilog});
      return JSON.parse(localStorage.getItem(SAVE)).done
   };`});
   const file=path.startsWith('img/')&&!fs.existsSync(path)&&process.env.PHOTOS?process.env.PHOTOS+'/'+path.slice(4):path;
   if(!fs.existsSync(file))return r.abort();
   return r.fulfill({path:file,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 const key=ellen?'k13next:ellen:2':'k13next:inner:3';
 await page.addInitScript(key=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:2,night:2,k:{prolog:1},f:{},inv:[],node:'v22_87',visited:{torget:1,mb_entren:1}}));
 },key);
 await page.goto('http://localhost/'+(ellen?'?ellen':''));
 await page.click('#btnStart');await page.waitForFunction(()=>K13.city.elapsed>.1);
 await page.click('#btnPhone');assert.match(await page.innerText('#phoneBody'),/platsminnen \(2\)/);await page.click('#phoneClose');
 assert.ok(await page.evaluate(v=>lastTest(v==='kaffe'),version));
 await page.waitForSelector('#filmBox.in');
 await page.waitForFunction(()=>document.querySelector('#sub.in')?.textContent.length>0);
 console.log('Film',await page.innerText('#sub'));
 if(version==='kaffe')assert.match(await page.innerText('#sub'),/locket/);
 if(version!=='namn')await page.click('#filmSkip');
 await page.waitForSelector('#end .lastLetter');
 const line=await page.innerText('#end .lastLetter');
 assert.match(line,ellen?/lampan/:/vid ett/);
 await page.reload();await page.click('#btnStart');
 assert.equal(await page.innerText('#end .lastLetter'),line);
 assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).k.slut,key),version);
 await Promise.all([page.waitForNavigation(),page.click('#btnSide')]);
 assert.equal(new URL(page.url()).searchParams.has('ellen'),!ellen);
 assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).k.slut,key),version);
 assert.deepEqual(errors,[]);await page.close();
 console.log('OK',key);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
