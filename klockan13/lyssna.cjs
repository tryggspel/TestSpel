const {chromium,devices}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
 try{
  const p=await browser.newPage({...devices['iPhone 13']});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1);
   if(url.host!=='localhost'||path.includes('..'))return r.abort();
   const file=path.startsWith('img/inner/')&&process.env.PHOTOS?process.env.PHOTOS+'/'+path.split('/').pop():path;
   if(!fs.existsSync(file))return r.abort();
   return r.fulfill({path:file,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
  });
  await p.goto('http://localhost/lyssna.html');
  await p.tap('#listen');await p.waitForSelector('#detail:enabled');
  for(let i=0;i<6;i++){
   await p.selectOption('#where',{index:i});await p.locator('#photo').evaluate(e=>e.decode());
   await p.fill('#look','110');await p.tap('#detail');
   await p.selectOption('#memory',{index:i});
   const lines=new Set();
   for(const b of await p.locator('#options button').all()){
    await b.tap();lines.add(await p.innerText('#result'));
   }
   assert.equal(lines.size,2);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await p.tap('#listen');assert.equal(await p.innerText('#listen'),'Starta ljud');
  assert.equal(await p.evaluate(()=>localStorage.length),0);
  assert.deepEqual(errors,[]);console.log('OK · sex bilder, ljud, tolv svar och orörda sparningar');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
