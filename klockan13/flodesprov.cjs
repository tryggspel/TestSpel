// Isolerad mätning av fotopar i spelets egen WebGL-kod före snö och HUD.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const cases={skutberget:[1,1.2,1.4,1.4,1],slalom:[3.2,3.2,3.2],kungsgatan:[1.5,2.05,.85,2.75,2.85],stugan:[3.2]};
const dir=process.argv[2]||'/tmp/flow',raw=process.argv.includes('--raw');
fs.mkdirSync(dir,{recursive:true});
function measure(src){
 if(raw)src=src.replace('if(field.x>=0.)','if(false)');
 return src.replace('const before=path.k;',`if(window.take){
    walkV=1;paint(take.k,.05);
    path.a.V=path.b.V=[.5,.5,1,1];
    if(take.side)cam.mix=take.side===1?.01:.99;
    return;
  }const before=path.k;`)
 .replace('vec3 da,db;', 's=screen;vec3 da,db;')
 .replace('float m=mixv;', (raw?'outC=vec4(mixv<.5?col:b,1.);return;':'')+'float m=mixv;')
 .replace('  // ljusstrålar (som solen', '  outC=vec4(col,1.);return;\n  // ljusstrålar (som solen')
 .replace('  drawSnow(dt,t,walkV||localWalk);',`  if(window.take&&streetView?.trail){
    const c=document.createElement('canvas');c.width=480;c.height=270;
    c.getContext('2d').drawImage(cv,0,0,480,270);
    const shot=take;window.take=null;
    shot.resolve({data:c.toDataURL(),error:gl.getError(),count:streetView.count});
  }drawSnow(dt,t,walkV||localWalk);`);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [name,times] of Object.entries(cases)){
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:.5});
   page.on('pageerror',e=>console.error(e.message));
   page.setDefaultTimeout(75000);
   await page.route('**/*',r=>{
     const u=new URL(r.request().url()),f=u.pathname.slice(1)||'index.html';
     if(u.host!=='localhost'||f.includes('..')||!fs.existsSync(f))return r.abort();
     if(f==='walk.js')return r.fulfill({contentType:'text/javascript',body:measure(fs.readFileSync(f,'utf8'))});
     return r.fulfill({path:f,...(/\.m?js$/.test(f)?{contentType:'text/javascript'}:{})});
   });
   await page.goto('http://localhost/?prov='+(name==='stugan'?'slalom':name));
   await page.click('#btnStart:enabled');
   await page.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));
   if(name==='stugan')await page.evaluate(()=>K13.teleport('v9303_3'));
   await page.keyboard.down('w');
   await page.waitForFunction(()=>K13.busy);
   const total=times.reduce((a,b)=>a+b);let offset=0;
   for(const [i,d] of times.entries()){
     for(const j of raw?[1,2]:[30,40,45,50,55,60,70]){
       const k=(offset+d*(raw?.5:j/100))/total;
       const shot=await page.evaluate(([k,side])=>new Promise((resolve,reject)=>{
         window.take={k,side,resolve};setTimeout(()=>reject(Error('Ingen fotopassage')),15000)
       }),[k,raw?j:0]);
       if(shot.error||shot.count!==times.length+1)throw Error('Fel på bildserie '+name);
       fs.writeFileSync(path.join(dir,name+'-'+i+'-'+j+'.png'),Buffer.from(shot.data.split(',')[1],'base64'));
     }
     offset+=d;
   }
   console.log(name,times.length);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
