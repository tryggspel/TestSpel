// Start och avbrott i de separata spelmomenten. Nätet är stängt.
// En neutral testpixel ersätter texturer när bildarkivet inte finns lokalt.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [file,start,ready,opt] of [['bowl','startBowl','BOWL',{mode:'natt'}],['kulvert','startKulvert','KULV',{task:'ventil',order:[1,2,3],p0:0}],['rost','startRost','ROST',{}]]){
 const p=await browser.newPage({viewport:{width:520,height:320},deviceScaleFactor:.5});
 p.setDefaultTimeout(75000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1);
   if(url.host!=='localhost'||path.includes('..'))return r.abort();
   if(!path)return r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'});
   if(fs.existsSync(path))return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
   if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
   return r.abort();
 });
 await p.goto('http://localhost/');
 await p.evaluate(async({file,start,opt})=>{
   const m=await import('./'+file+'.js');
   window.gp={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[gp]});
   m[start]({...opt,touch:true,debug:true,muted:true}).then(x=>window.result=x).catch(e=>window.result={error:String(e)});
 },{file,start,opt});
 await p.waitForFunction(k=>window[k]||window.result,ready);
 await p.evaluate(()=>gp.buttons[1].pressed=true);
 await p.waitForFunction(()=>window.result);
 const result=await p.evaluate(()=>window.result);
 console.log(file,result);assert.equal(result.result,'klev');assert.deepEqual(errors,[]);
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
