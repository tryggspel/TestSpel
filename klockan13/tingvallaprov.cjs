const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'});
try{
await Promise.all([[1280,720],[390,844],[844,390],[320,568]].map(async([width,height])=>{
const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
const errors=[];p.setDefaultTimeout(7500);
p.on('pageerror',e=>errors.push(e.message));
if(width===320)await p.route('**/t-0-1600.webp',r=>r.abort());
await p.goto(process.env.URL||'http://127.0.0.1:3000/tingvallaprov.html');
await p.waitForFunction(()=>!document.querySelector('#go').disabled);
assert.equal(await p.isDisabled('#four'),width===320);
if(width===320)return p.close();
await p.locator('input').evaluate(s=>{s.value=1000;s.oninput()});
await p.screenshot({path:'/tmp/ting'+width+'.jpg'});
const times=[];
for(const id of ['#four','#two']){
 await p.click('#reset');await p.click(id);
 for(const key of ['#go','#arrow']){
 const ms=await p.evaluate(async key=>{
 const t=performance.now();document.querySelector(key).click();
 while(document.querySelector('input').value!=='3000'){await new Promise(requestAnimationFrame);if(performance.now()-t>4000)throw Error('timeout')}
 return Math.round(performance.now()-t)},key);
 times.push(ms);
 }
}
await p.click('#go');await p.waitForTimeout(300);await p.click('#go');
const pos=await p.inputValue('input');await p.waitForTimeout(150);
assert.equal(pos,await p.inputValue('input'));assert(+pos>0&&+pos<3000);
assert.deepEqual(errors,[]);console.log(width,times);await p.close();
}));
}finally{await browser.close()}
})();
