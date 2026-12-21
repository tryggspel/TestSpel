// Återspelbar jämförelse. Ange BASE_DIR för äldre källkod och SHOT_DIR för bilder.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const routes=process.env.CROSSING?[['v142_158','v158_157']]:[['v22_25','v25_24'],['v64_155','v155_156'],['v142_276','v276_277']];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [index,[node,to]] of routes.entries()){
  if(process.env.MOBILE_ONLY&&index!==1)continue;
  const p=await browser.newPage({viewport:index===1?{width:390,height:705}:{width:640,height:360},hasTouch:true,deviceScaleFactor:process.env.FAST ? .4 : 1});
  p.setDefaultTimeout(210000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(/GL_INVALID|INVALID_OPERATION|shader|Grafikfel/i.test(m.text()))errors.push(m.text())});
  await p.route('**/*',r=>{
    const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
    if(url.host!=='localhost'||path.includes('..'))return r.abort();
    const file=process.env.BASE_DIR&&/\.(js|mjs|css|html)$/.test(path)?process.env.BASE_DIR+'/'+path:path;
    if(process.env.NO_MID&&path.startsWith('img/mid/'))return r.abort();
    if(fs.existsSync(file))return r.fulfill({path:file,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
    if(path.includes('/mid/')||[node,to].some(id=>path.includes('/'+id+'_')))errors.push('Saknar '+path);
    if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
    return r.abort();
  });
  await p.addInitScript(id=>localStorage.setItem('k13next:inner:3',JSON.stringify({v:2,k:{prolog:1},f:{},inv:[],node:id,visited:{[id]:1}})),process.env.BASE_DIR?node:'v22_87');
  await p.goto('http://localhost/'+(process.env.BASE_DIR?'':process.env.CROSSING?'?prov=korsningen':'?prov='+['kungsgatan','tingvallagatan','alvgatan'][index]));await p.click('#btnStart');await p.waitForSelector('#nextPad');
  const shot=async n=>{if(process.env.SHOT_DIR){
    fs.mkdirSync(process.env.SHOT_DIR,{recursive:true});
    await p.screenshot({path:process.env.SHOT_DIR+'/'+node+'-'+n+'.png'});
  }};
  const time=await p.evaluate(()=>K13.clock.t);
  await p.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('intro')).opacity)<.01);
  if(!process.env.BASE_DIR&&index===1){
    for(const [width,height] of [[320,610],[568,320],[390,705]]){
      await p.setViewportSize({width,height});
      await p.waitForTimeout(350);
      const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll('#hudBtns button,#placeName,#nextPad,#nextOpen')).filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&(r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5);
      }).map(e=>e.id));
      assert.deepEqual(overflow,[]);
    }
  }
  await shot('start');
  if(process.env.CLICK){
    await p.locator('.exit.ahead').first().click();
    await p.waitForFunction(()=>K13.street.matches?.length);
    const info=await p.evaluate(()=>K13.street);
    if(process.env.CROSSING){
      assert.equal(info.profiles[0].grade,'D');assert.equal(info.profiles[0].manual,true);
      assert.deepEqual(info.matches,['none']);
    }
    assert.equal(info.bridge,process.env.NO_MID||process.env.CROSSING?null:'mid/'+node);
    assert.equal(info.matches.length,process.env.NO_MID||process.env.CROSSING?1:2);
    assert.equal(info.passage,null);
    await p.waitForFunction(()=>!K13.busy);await shot('end');
    assert.equal(await p.evaluate(()=>K13.node),to);
    assert.ok(await p.evaluate(t=>K13.clock.t>t,time));
    assert.deepEqual(errors,[]);
    console.log('Klick',node,to,info.matches);
    await p.close();continue;
  }
  await p.keyboard.down('Shift');await p.keyboard.down('w');
  await p.waitForFunction(()=>K13.street.passage>=.47);
  await p.keyboard.up('w');await p.keyboard.up('Shift');
  await p.waitForFunction(()=>K13.movement.speed===0);
  const mid=await p.evaluate(()=>[K13.node,K13.clock.t,K13.street.passage,K13.street.bridge]);
  assert.deepEqual(mid.slice(0,2),[node,time]);await shot('pause');
  console.log('Paus',mid);
  if(process.env.MOBILE_ONLY){assert.deepEqual(errors,[]);await p.close();continue}
  if(!process.env.BASE_DIR){
    const pairs=await p.evaluate(()=>K13.street.matches);
    console.log('Bildpassning',pairs);
    assert.deepEqual(pairs,process.env.CROSSING?['none']:['reference','reference']);
    if(index===1){
      // Prova blicken när gångreglaget är släppt mitt i passagen.
      await p.mouse.move(260,300);await p.mouse.down();
      await p.mouse.move(176,300,{steps:4});await p.mouse.up();
      await p.waitForFunction(()=>K13.street.pan>.08);
      assert.equal(await p.evaluate(()=>K13.street.passage),mid[2]);
    }
    assert.equal(mid[3],process.env.CROSSING?null:"mid/"+node);
    await p.keyboard.down('s');await p.waitForFunction(()=>!K13.busy);await p.keyboard.up('s');
    assert.deepEqual(await p.evaluate(()=>[K13.node,K13.clock.t]),[node,time]);
    await p.keyboard.down('w');await p.waitForFunction(()=>K13.street.passage>.6);
    await p.waitForFunction(()=>!K13.busy);await p.keyboard.up('w');
    assert.equal(await p.evaluate(()=>K13.node),to);
    assert.ok(await p.evaluate(t=>K13.clock.t>t,time));
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('k13next:inner:3')).node),'v22_87');
    await shot('end');
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close()}
})();
