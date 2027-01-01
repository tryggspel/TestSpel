// Node + Playwright. Prova vänsterspaken på riktiga fotografier och djupkartor.
// Endast i testfliken låser vi simulerad tid och läser den färdiga WebGL-bilden.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const routes=[
 ['Sandbäcksgatan','v7_6','v6_5'],
 ['Bjurbäcksgatan','v99_269','v269_270'],
 ['Tingvalla öst','v140_108','v108_240'],
 ['Hamngatan','v128_127','v127_126','v126_180','v180_75'],
 ['Kungsgatan','v22_25','v25_24','v24_23','v23_90'],
 ['Älvgatan','v142_276','v276_277','v277_278','v278_279'],
 ['Östra Torggatan','v189_190','v190_207','v207_208','v208_209'],
 ['Västra Kyrkogatan','v34_35','v35_36','v36_292','v292_164'],
 ['Holken','v9104_0','v9104_4'],['Klipporna','v9302_0','v9302_4'],
 ['Tingvallagatan','v142_158','v158_157','v157_156','v156_155']
];
function file(path){
 if(fs.existsSync(path))return path;
 if(process.env.PHOTOS&&/^img\/inner\/v\d+_\d+_d.jpg$/.test(path))return process.env.PHOTOS+'/'+path.split('/').pop();
 const id=path.match(/^img\/inner\/(v\d+_\d+)_m.jpg$/);
 if(id&&process.env.PHOTOS)return process.env.PHOTOS+'/'+id[1]+'.jpg';
 return path;
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-compositing']});
 try{
 const p=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:.25});
 p.setDefaultTimeout(120000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(m.text().startsWith('Passage'))console.log(m.text())});
 await p.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
   if(url.host!=='localhost'||path.includes('..'))return r.abort();
   if(path==='walk.js'){
     const src=fs.readFileSync(path,'utf8').replace('const dt=Math.min(.05,cityDt)','const dt=window.runTest?.05:Math.min(.05,cityDt)')
       .replace('  drawSnow(dt,t,walkV||localWalk);','  if(window.runTest)window.sampleFrame(gl,streetView,S.node,cam.mix);');
     return r.fulfill({contentType:'text/javascript',body:src});
   }
   if(!fs.existsSync(file(path)))return r.abort();
   return r.fulfill({path:file(path),...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
 });
 await p.addInitScript(()=>{
   window.gp={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[gp]});
   window.sampleFrame=(gl,v,id,mix)=>{
     if(!v?.progress)return;
     if(v.destination===lastNode&&v.progress>=1-1e-10){gp.axes[1]=0;window.nextStick(0,0,true)}
     const key=id+'>'+v.destination;
     const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,data=new Uint8Array(w*h*4);
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
     if(!report[key])console.log('Passage',key);
     const entry=report[key]??={peak:0,delta:0,frames:0,bridge:v.bridge};
     if(prev?.key===key){
       let diff=0;
       for(let i=1;i<data.length;i+=4)diff+=Math.abs(data[i]-prev.data[i]);
       entry.peak=Math.max(entry.peak,diff/(w*h));
       entry.delta=Math.max(entry.delta,mix+(v.half||0)-prev.weight);
     }
     entry.frames++;window.prev={key,data,weight:mix+(v.half||0)};
   };
 });
 await p.goto('http://localhost/?prov=korsningen');
 await p.waitForSelector('body.pad #btnStart:enabled');
 await p.click('#btnStart');
 await p.waitForFunction(()=>document.querySelector('#intro.out')&&!K13.busy&&document.querySelector('#spots .exit'));
 for(const [name,...ids] of routes){
   if(process.env.ONLY&&!process.env.ONLY.includes(name))continue;
   console.log('Start',name);
   for(const id of ids)for(const kind of ['m','d'])assert.ok(fs.existsSync(file('img/inner/'+id+'_'+kind+'.jpg')),id);
   // Mät renderingen när de beställda fotona hunnit avkodas.
   // En testklocka på 50 ms per ruta kan annars köras snabbare än nätet.
   await p.evaluate(id=>K13.teleport(id),ids[0]);
   await p.waitForFunction(()=>K13.performance.pending===0);
   await p.evaluate(({ids,sprint})=>{
     window.report={};window.prev=null;window.lastNode=ids.at(-1);window.runTest=true;gp.buttons[7].pressed=sprint;gp.axes[1]=-1;
   },{ids,sprint:!!process.env.SPRINT});
   await p.waitForFunction(()=>K13.node===lastNode&&!K13.busy);
   const report=await p.evaluate(()=>{window.runTest=false;return report});
   console.log(name,JSON.stringify(report));
   assert.equal(Object.keys(report).length,ids.length-1);
   for(const [i,pair] of Object.values(report).entries()){
     assert.ok(pair.frames>=10&&pair.peak>0&&pair.delta>0&&pair.delta<.35,name+' · abrupt eller uteblivet byte');
     assert.ok(report[ids[i]+'>'+ids[i+1]]);
   }
   if(ids[0]==='v142_276')assert.ok(Object.values(report)[0].bridge);
   assert.deepEqual(errors,[]);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
