// Provet använder riktiga fotografier för alla fyra gatubilderna och inga externa anrop.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [route,id] of Object.entries({staden:'v22_87',tingvallagatan:'v64_155',kungsgatan:'v22_25',alvgatan:'v142_276'})){
  const demo=!process.env.SAVE,mobile=!!process.env.PORTRAIT;
  if(mobile&&route!=='staden')continue;
  if(!demo&&route!=='staden')continue;
  const p=await browser.newPage({viewport:mobile?{width:390,height:705}:{width:800,height:450},hasTouch:true,deviceScaleFactor:mobile ? .6 : demo ? 1 : .4});
  const errors=[];
  p.setDefaultTimeout(240000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(/GL_INVALID|INVALID_OPERATION|shader|Grafikfel/i.test(m.text()))errors.push(m.text())});
  await p.route('**/*',r=>{
    const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
    if(url.host!=='localhost'||path.includes('..'))return r.abort();
    if(fs.existsSync(path))return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
    if(path.includes('/'+id+'_'))errors.push('Saknar '+path);
    if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
    return r.abort();
  });
  const key='k13next:inner:3';
  await p.addInitScript(({key,id})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:2,k:{prolog:1},f:{},inv:[],node:id,visited:{[id]:1}}));
  },{key,id});
  await p.goto('http://localhost/'+(demo?'?prov='+route:''));
  await p.click('#btnStart');
  await p.waitForFunction(()=>K13.city.elapsed>.3);
  assert.equal(await p.evaluate(()=>K13.city.level),0);
  const shot=async label=>{if(process.env.SHOT_DIR){
    fs.mkdirSync(process.env.SHOT_DIR,{recursive:true});
    await p.screenshot({path:process.env.SHOT_DIR+'/'+route+'-'+label+'.png'});
  }};
  if(mobile)assert.equal(await p.isVisible('#place'),false);
  await shot('before');
  await p.waitForFunction(()=>K13.city.level===1&&K13.city.fade===1);
  await shot('after');
  const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const saved=await read();
  if(demo)assert.equal(saved.city,undefined);
  else{
    assert.equal(saved.city[id],1);
    await p.reload();await p.click('#btnStart');
    await p.waitForFunction(()=>K13.city.elapsed>6);
    assert.equal(await p.evaluate(()=>K13.city.level),1);
    await p.addInitScript(key=>{
      const s=JSON.parse(localStorage.getItem(key));s.night++;s.f={};s.at=Date.now()+1000;
      localStorage.setItem(key,JSON.stringify(s));
      localStorage.setItem(key+':bak',JSON.stringify(s));
    },key);
    await p.reload();await p.click('#btnStart');
    await p.waitForFunction(()=>K13.city.level===2&&K13.city.fade===1);
    assert.equal((await read()).city[id],2);
  }
  assert.equal(await p.evaluate(()=>K13.clock.t),0);
  assert.deepEqual(errors,[]);console.log('OK',route,demo?'prov':'sparning och nattbyte');await p.close();
 }
 }finally{await browser.close()}
})();
