const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:800,height:448},hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await p.route('**/*',r=>{
   const u=new URL(r.request().url()),file=u.pathname.slice(1);
   if(u.host!=='localhost'||file.includes('..')||!fs.existsSync(file))return r.abort();
   return r.fulfill({path:file,...(/\.m?js$/.test(file)?{contentType:'text/javascript'}:{})});
 });
 await p.goto('http://localhost/kaj.html');
 const at=n=>p.waitForFunction(n=>parseFloat(document.querySelector('#metres').textContent.replace(',','.'))>=n,n);
 const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:'/tmp/kaj'+n+'.png'})};
 await p.waitForFunction(()=>document.querySelector('canvas').width===800);
 await shot(0);
 await p.keyboard.down('Shift');await p.keyboard.down('w');
 await at(4);await p.keyboard.up('w');await p.keyboard.up('Shift');await shot(1);
 await p.click('[value=enter]');
 await p.click('[value=door]');
 const memory=()=>JSON.parse(localStorage.getItem('k13next:kaj:1'));
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('k13next:kaj:1')).door>.25);
 await shot('door');
 await p.click('[value=mail]');
 await p.waitForSelector('[value=key]');
 await p.waitForTimeout(1250);
 await p.click('[value=key]');
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('k13next:kaj:1')).key);
 await p.click('[value=back]');
 await p.keyboard.press('l');assert.equal(await p.locator('#light').count(),0);
 await p.keyboard.down('w');await at(12);await p.keyboard.up('w');if(process.env.SHOTS)await p.waitForTimeout(14000);await shot(2);
 await p.keyboard.down('w');await at(15);await p.keyboard.up('w');
 await p.keyboard.down('s');await p.waitForFunction(()=>document.querySelector('#metres').textContent.startsWith('13,'));await p.keyboard.up('s');
 await p.click('#reset');await p.setViewportSize({width:390,height:705});
 await p.waitForFunction(()=>document.querySelector('#metres').textContent==='0,0');
 await shot(3);
 await p.reload();
 assert.ok((await p.evaluate(memory)).door>.25);
 assert.equal((await p.evaluate(memory)).key,true);
 assert.deepEqual(errors,[]);
 console.log('OK · 3D, gång, löpning utan ficklampa, gräns, backning och omstart');
}finally{await browser.close()}
})()
