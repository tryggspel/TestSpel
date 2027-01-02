// Lokalt prov med riktiga startbilder, djupkartor och spärrad nättrafik.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const key='k13next:inner:3',ellen='k13next:ellen:2';
const seed=node=>JSON.stringify({v:2,k:{prolog:1},night:2,t:90,f:{},inv:[],node,visited:{[node]:1},city:{v22_87:1}});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const errors=[];
 async function page(mode){
  const p=await browser.newPage({viewport:{width:420,height:240},deviceScaleFactor:.55,hasTouch:true});
  p.setDefaultTimeout(150000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(/GL_INVALID|INVALID_OPERATION|INVALID_ENUM|shader|Grafikfel/i.test(m.text()))errors.push(m.text())});
  let fail=mode==='network'||mode==='module';
  await p.route('**/*',r=>{
    const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
    if(url.host!=='localhost'||path.includes('..'))return r.abort();
    if(fail&&path===(mode==='module'?'runtime.mjs':'world-inner.json')){fail=false;return r.fulfill({status:503,body:'offline'})}
    const file=process.env.BASE_DIR&&/\.(js|mjs|css|html)$/.test(path)?process.env.BASE_DIR+'/'+path:path;
    if(path==='walk.js'&&!process.env.BASE_DIR){
      // Bara i den isolerade testfliken. Inspektera kartan efter rollens tillägg.
      return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(file,'utf8')+'\nwindow.nattprov='+require('./nattprov.cjs').toString()+';'+
       `
window.photoState=(k)=>{
  hideCard();
  S={...blank(),node:START,night:12,t:1220,f:{gasOk:1},k:{...k,prolog:1}};
  save();openPhone();
};
window.photoCheck=()=>[S.t,photoEnding(S,ELLEN),nodeImg('orr_magasinen'),S.k.bildVal];
window.tryPhoto=async id=>{
  S=fixSave(nattprov(2,id));hideCard();
  await show(S.node);hud();
  return [STEPS[stage(S)].id,S.node];
};
window.afterPhoto=id=>({next:STEPS[stage(S)].id,saved:JSON.parse(localStorage.getItem(SAVE)).k[id],hidden:$('card').hidden});
window.hillTest=async()=>{
  S=fixSave(nattprov(2,'spar_sk_slalom'));S.f.gasOk=1;
  await show('sk_slalom');hud();
  const step=STEPS[stage(S)];
  if(step?.id!=='spar_sk_slalom')throw Error('Fel start '+step?.id);
  useSpot(spotsAt(S.node).find(x=>x.id===step.id));
};
window.checkLetters=()=>{
 const before=S;
 try{
  S={...blank(),night:2,node:START};
  const k=S.k;
  let count=0;
  for(let i=0;i<5;i++){
    let next;
    while((next=nextLetter(k,i))){
      if(!routeTo(next[0]))throw Error('Brevet går inte att nå '+next[0]);
      S.node=next[0];
      const spot=spotsAt(S.node).find(x=>x.id==='brev_'+S.node);
      if(!spot||++count>20)throw Error('Brevet saknas '+S.node);
      spot.act(S,{note(){},sfx(){},say(){}});
    }
  }
  return count;
 }finally{S=before}
};
window.walkSurvey=()=>{
 const saved=S.node, rows=[], reverse=new Map(), seen=new Set([START]), back=new Set([START]);
 try{
  for(const id of seen){
   for(const e of W0.nodes[id].exits){
    seen.add(e.to);
    if(!reverse.has(e.to))reverse.set(e.to,[]);
    reverse.get(e.to).push(id);
   }
   if(!/^v[0-9]/.test(id))continue;
   S.node=id;
   const e=footExit();
   if(e)rows.push({id,to:e.to,angle:e.ang,dist:e.dist,fromImg:nodeImg(id),toImg:nodeImg(e.to),title:W0.nodes[id].title});
  }
  for(const id of back)for(const from of reverse.get(id)||[])back.add(from);
  return {rows,unreachable:Object.keys(W0.nodes).filter(id=>!seen.has(id)),noReturn:[...seen].filter(id=>!back.has(id))};
 }finally{S.node=saved}
};
window.proveLink=()=>{
 const before=S,key=storageKey(ELLEN?'inner:3':'ellen:2');
 const old=localStorage.getItem(key),bak=localStorage.getItem(key+':bak');
 const complete=()=>{showBeat(DLG.beats.length-1);$('cardOk').click()};
 try{
   S={...blank(),node:START,night:12,f:{vakna:1,spar:11},k:ELLEN?{strand:'tyg'}:{tecken:'dubbel'}};
   const other={...blank(),at:42,k:ELLEN?{tecken:'dubbel',slinga:'tyg',slingval:1}:{strand:'tyg',slinga:'dubbel',slingval:1}};
   localStorage.setItem(key,'{');
   localStorage.setItem(key+':bak',JSON.stringify(other));
   showWake();complete();
   if(cardChoices?.length!==2)throw Error('Saknar svar natt 12');
   S=fixSave(JSON.parse(localStorage.getItem(SAVE)));
   hideCard();showWake();complete();
   showBeat(DLG.beats.length-1);$('choices').querySelectorAll('button')[1].click();
   if(S.k.slingval!==2||S.f.vakna)throw Error('Valet sparades inte');
   S.night=13;S.f={vakna:1,spar:12};showWake();complete();
   localStorage.removeItem(key+':bak');
   S=fixSave(JSON.parse(localStorage.getItem(SAVE)));
   S.k.slut=ELLEN?'namn':'tillsammans';
   if(!endHTML().includes(ELLEN?'En liten knut':'Två små märken'))throw Error('Svaret saknas efter omladdning');
   if(ELLEN){
     S.k.kvarn='skratt';S.k.raddat='skratt';
     if(endHTML().includes('En liten knut'))throw Error('Ett förlorat minne kom tillbaka');
   }
   return S.k.slinga;
 }finally{
   hideCard();S=before;save();
   for(const [name,value] of [[key,old],[key+':bak',bak]])if(value===null)localStorage.removeItem(name);else localStorage.setItem(name,value);
 }
};
window.proveNight=()=>{
  const before=S,play=AUDIO.motif,heard=[];
  AUDIO.motif=cue=>{heard.push(cue.kind);play(cue)};
  try{
    const [node,id,night,word]=ELLEN?['mall_atrium','ropet',4,'brevinkastet']:['operan','fonstret',6,'Högerhanden'];
    S={...blank(),node,night,k:{op1:1}};
    useSpot(SPOTS[node].find(x=>x.id===id));
    showBeat(DLG.beats.length-1);
    document.querySelector('#choices button').click();
    hideCard();
    S.night++;S.f={vakna:1,spar:night};
    S=fixSave(JSON.parse(JSON.stringify(S)));
    S.node=START;
    showWake();
    showBeat(0);
    if(heard.length!==1||heard[0]!== (ELLEN?'relay':'still'))throw Error('Fel ljud vid uppvaknandet '+heard);
    if(!DLG.beats.some(x=>x.html.includes(word)))throw Error('Fel uppvaknande '+word);
    hideCard();
  }finally{AUDIO.motif=play;S=before;save()}
};
window.proveChoices=()=>{
         const click=i=>{
           showBeat(DLG.beats.length-1);
           const buttons=document.querySelectorAll('#choices button');
           if(!buttons[i])throw Error('Val saknas');
           buttons[i].click();
         };
         for(const [node,answer,choice] of [['sk_bryggan','handduken',1],['mb_skvaltkvarnen','servetten',0]]){
           hideCard();
           const step=STEPS.find(x=>x.scene&&x.node===node);
           S.node=node;S.night=step.night;
           useSpot(sceneSpot(step));
           $('answerIn').value=answer;
           $('answer').requestSubmit();
           if(!cardChoices||step.done(S))throw Error('Minnet måste väljas först');
           click(choice);
           if(!step.done(S))throw Error('Valet saknas');
         }
         hideCard();S.node='torget';S.night=13;S.k.gl=3;S.k.e_rad='hem';
         useSpot(SPOTS.torget.find(x=>x.id==='final'));
         click(1);
         const k=JSON.parse(localStorage.getItem(SAVE)).k;
         click(0);
         return [k.strand,k.kvarn,k.raddat,actEnd(S)];
       };
       window.readOffice=async ()=>{
         const step=STEPS[stage(S)];
         useSpot(spotsAt(S.node).find(x=>x.id===step.id));
         showBeat(1);
         await document.querySelector('#cardText img').decode();
         showBeat(2);
         document.querySelector('#choices button').click();
         return [S.k[step.id],STEPS[stage(S)].node];
       };
       window.goTest=async night=>{
         hideCard();
         const step=STEPS.find(x=>x.scene?.ride&&x.night===night);
         for(const x of STEPS){if(x===step)break;x.done=()=>true}
         S.night=night;S.t=0;S.f={gasOk:1};S.pend=null;
         await show(step.node);
         const target=spotsAt(step.node).find(x=>x.id===step.id);
         useSpot(target);
         const drive=cardChoices[0][1];hideCard();drive();return step.node;
       };
`+
       '\nwindow.inspectRoutes=()=>({first:STEPS[0].id,role:ROLE.id,nodes:W0.nodes,goals:GOAL_NODE,start:START});window.roundTrip=async()=>readCode(await saveCode());'});
    }
    if((process.env.CLUES||process.env.ALBUM)&&process.env.PHOTOS&&path.startsWith('img/')){
      const photo=process.env.PHOTOS+'/'+path.split('/').pop().replace(/(_m)?[.]jpg$/,'.jpg');
      if(fs.existsSync(photo))return r.fulfill({path:photo});
    }
    if(fs.existsSync(file))return r.fulfill({path:file,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
    if(path.includes('/v22_87_')||path.includes('/v64_155_'))errors.push('Saknar '+path);
    if(r.request().resourceType()==='image')return r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
    return r.abort();
  });
  await p.addInitScript(({key,ellen,robin,other})=>{
    if(!localStorage.getItem(key)){
      localStorage.setItem(key,'{');localStorage.setItem(key+':bak',robin);
      localStorage.setItem(ellen,other);
    }
    const gl=WebGL2RenderingContext.prototype,upload=gl.texImage2D,mip=gl.generateMipmap;
    window.stats={images:[],mips:0};
    gl.texImage2D=function(...a){
      if(a[5]?.naturalWidth)stats.images.push([a[5].src.split('/').pop(),a[5].naturalWidth,a[5].naturalHeight,a[2]]);
      return upload.apply(this,a);
    };
    gl.generateMipmap=function(...a){stats.mips++;return mip.apply(this,a)};
  },{key,ellen,robin:seed('v22_87'),other:seed('v64_155')});
  await p.goto('http://localhost/'+(mode==='ellen'?'?ellen':''));
  return p;
 }
 async function audit(p,expected){
  assert.equal(await p.evaluate(()=>checkLetters()),20);
  console.log('20 brevstopp OK',expected);
  const survey=await p.evaluate(()=>walkSurvey());
  if(process.env.SURVEY)fs.writeFileSync(process.env.SURVEY+'-'+expected+'.json',JSON.stringify(survey));
  console.log('Gång',expected,survey.rows.length,'utanför ruttnät',survey.unreachable.length,'utan retur',survey.noReturn);
  assert.ok(survey.rows.length>500);
  assert.deepEqual(survey.rows.filter(e=>e.dist<.5||Math.abs(e.angle)>=90),[]);
  assert.deepEqual(survey.noReturn,[]);
  assert.equal(await p.evaluate(()=>window.proveLink()),expected==='ellen'?'dubbel':'tyg');
  console.log('Samspel OK',expected);
  await p.evaluate(()=>window.proveNight());
  for(const pre of [1,2]){
    const report=await p.evaluate(n=>window.nattprov(n),pre);
    console.log(expected,pre,JSON.stringify(report));
    assert.deepEqual(report.errors,[]);
    assert.equal(report.minutes.length,13);
    if(expected==="portier"){
      for(const [i,max,travel] of [[1,45,25],[2,47,18],[4,45,17.5]]){
        assert.ok(report.minutes[i]<=max,"Natt "+(i+1)+" slutar för sent");
        assert.ok(report.walked[i]<=travel,"För lång transport natt "+(i+1));
      }
    }
    for(const [index,minutes] of report.minutes.entries()){
      assert.ok(minutes>0&&minutes<60,expected+' natt '+(index+1)+' tog '+minutes+' minuter');
    }
  }
  const summary=await p.evaluate(async()=>{
    const {first,role,nodes,goals,start}=inspectRoutes();
    const seen=new Set([start]),bad=[];
    for(const id of seen)for(const e of nodes[id].exits)nodes[e.to]?seen.add(e.to):bad.push(e.to);
    return {first,role,start,seen:seen.size,bad,goals:goals.filter(Boolean).length,
      missing:goals.filter(g=>g&&!seen.has(g)),restored:(await roundTrip()).node};
  });
  console.log('Berättelse',summary);assert.equal(summary.role,expected);
  assert.equal(summary.start,expected==='ellen'?'hem_hall':'torget');
  assert.equal(summary.first==='e_stovlar',expected==='ellen');
  assert.ok(summary.goals>=(expected==='ellen'?62:103));
  assert.deepEqual(summary.bad,[]);
  assert.deepEqual(summary.missing,[]);
  assert.equal(summary.restored,await p.evaluate(()=>K13.node));
 }
 const p=await page('robin');
 await p.click('#btnStart');await p.waitForFunction(()=>K13.city.elapsed>.1);
 const info=await p.evaluate(()=>({...stats,node:K13.node,t:K13.clock.t,metrics:K13.performance}));
 console.log(info);assert.equal(info.node,'v22_87');assert.equal(info.t,90);
 if(process.env.BASE_DIR)return;
 if(process.env.ALBUM){
   const {frames}=await import('./bildspar.mjs');
   const keys=Object.fromEntries(frames.map(f=>[f.r,1]));
   await p.evaluate(k=>photoState(k),keys);
   const item=id=>p.locator('[data-frame="'+id+'"]');
   const btn=id=>p.locator('[data-photo="'+id+'"]');
   assert.equal(await p.locator('[data-frame]').count(),13);
   await p.locator('.negatives summary').click();
   await item('kalke').click();
   await btn('flip').click();
   const image=p.locator('.paper img:visible');
   await image.evaluate(img=>img.decode());
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'wide.png'});
   const box=await image.boundingBox();
   assert.ok(box.width>100&&box.height>50);
   await p.touchscreen.tap(box.x+.82*box.width,box.y+.13*box.height);
   assert.equal(await btn('keep').count(),0);
   await p.touchscreen.tap(box.x+.30*box.width,box.y+.81*box.height);
   await btn('keep').click();
   const [time,line,variant,kept]=await p.evaluate(()=>photoCheck());
   assert.equal(time,1220);assert.ok(line);assert.equal(kept,'kalke');assert.equal(variant,'orr_magasinen_pulka');
   assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).k.bild_kalke,key),1);
   await p.keyboard.press('Escape');
   await p.setViewportSize({width:390,height:844});
   await item('skola').click();
   await p.evaluate(()=>{
     window.testPad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]});
     dispatchEvent(new Event('gamepadconnected'));
   });
   const press=i=>p.evaluate(async i=>{
     const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
     testPad.buttons[i].pressed=true;await frame();await frame();
     testPad.buttons[i].pressed=false;await frame();await frame();
   },i);
   await press(2);
   assert.equal(await btn('flip').textContent(),'Visa bild A');
   await press(3);
   assert.equal(await btn('answer2').count(),1);
   await btn('answer2').click();
   assert.equal(await btn('keep').count(),0);
   await press(3);await press(0);
   await btn('keep').click();
   assert.equal((await p.evaluate(()=>photoCheck()))[3],'skola');
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'narrow.png'});
   await press(1);
   assert.equal(await p.locator('.lightbox').count(),0);
   assert.deepEqual(errors,[]);
   console.log('OK · album, bildväxling, direkttryck, svar, minne, återbesök och sparning');
   return;
 }
 if(process.env.CLUES){
  for(const [id,key] of [['spar_kung_ost','Skyltfönstret'],['r_racket','Räcket'],['spar_mb_terrassen','Verandan'],['r_bodar','Bodarna'],['r_pyramid','Pyramiden']]){
    const [stage,node]=await p.evaluate(id=>tryPhoto(id),id);
    assert.equal(stage,id);
    if(id==='spar_kung_ost')assert.equal(await p.locator('.spot[aria-label="Skyltdockorna"]').count(),0);
    await p.locator('.spot[aria-label="'+key+'"]').click({timeout:30000});
    const result=await p.evaluate(id=>afterPhoto(id),id);
    console.log(id,node,result);
    assert.equal(result.hidden,true);
    assert.equal(result.saved,1);
    assert.notEqual(result.next,id);
  }
  assert.deepEqual(errors,[]);
  return;
 }
 if(process.env.HILL){
   await p.evaluate(()=>hillTest());
   await p.waitForFunction(()=>K13.node==='sk_kronet'&&!K13.busy);
   await p.locator('#choices button').first().click();
   await p.locator('#choices button').first().click();
   const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.equal(saved.k.liftVal,'lift');
   assert.equal(saved.k.liftBits,3);
   assert.deepEqual(errors,[]);
   console.log('OK · kväll 4, uppstigning, krönet, båda signalerna och sparat val');
   return;
 }
 await audit(p,'portier');
if(process.env.TRAVEL){
  await p.evaluate(()=>{
    window.testPad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]});
    dispatchEvent(new Event('gamepadconnected'));
  });
  // Låt de riktiga modulerna starta. Använd deras provreglage för att korta färden.
  for(const [kind,night,to,seconds] of [['buss',4,'sk_hallplatsen',300],['farja',7,'ih_lofbergs',240],['is',9,'mb_naturum',360]]){
    const from=await p.evaluate(async n=>window.goTest(n),night);
    if(kind==='buss'){
      await p.waitForFunction(()=>window.BUSS);
      await p.evaluate(()=>{BUSS.st.s=630;BUSS.st.u=0;BUSS.st.d=1.5;BUSS.st.psi=0;BUSS.K.s=true});
      await p.waitForFunction(()=>BUSS.st.over==='framme');
      await p.evaluate(()=>BUSS.st.endT=.01);
    }
    if(kind==='is'){
      await p.waitForFunction(()=>window.ISFLAK);
      await p.waitForFunction(()=>performance.now()>ISFLAK.S.lockT);
      await p.evaluate(()=>testPad.buttons[0].pressed=true);
      await p.waitForFunction(()=>ISFLAK.S.hold);
      await p.evaluate(()=>testPad.connected=false);
      await p.waitForFunction(()=>!ISFLAK.S.hold);
      assert.equal(await p.evaluate(()=>ISFLAK.S.mode),'stå');
      await p.evaluate(()=>ISFLAK.end('klar'));
    }
    if(kind==='farja'){
      for(const node of ['farja_1','farja_3','farja_ih']){
        if(node==='farja_ih'){
          await p.waitForFunction(()=>window.STYR);
          await p.evaluate(()=>{testPad.axes[0]=.7;testPad.buttons[3].pressed=true});
          await p.waitForFunction(()=>STYR.axis>.5);
          await p.keyboard.press('t');await p.keyboard.press('F8');
          assert.ok(await p.evaluate(()=>K13.activity&&document.querySelector('#phone').hidden&&!document.querySelector('#nextPanel').open&&document.querySelector('#bigMap').hidden));
          await p.evaluate(()=>testPad.connected=false);
          await p.waitForFunction(()=>STYR.axis===0);
          await p.evaluate(()=>{testPad.axes[0]=0;testPad.buttons[3].pressed=false;testPad.connected=true;dispatchEvent(new Event('gamepadconnected'));STYR.end('framme')});
        }
        await p.waitForFunction(n=>K13.node===n&&!document.querySelector('#card').hidden,node);
        assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).node,key),from);
        await p.evaluate(()=>document.querySelector('#cardOk').click());
      }
    }
    await p.waitForFunction(n=>K13.node===n&&!K13.busy,to);
    const state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    console.log(kind,state.node,state.t,state.k['vinter_'+from]);
    assert.equal(state.node,to);assert.equal(state.t,seconds);assert.ok(state.k['vinter_'+from]);
    if(kind==='farja')assert.deepEqual(await p.evaluate(()=>readOffice()),[1,'ih_magasin1']);
  }
  assert.deepEqual(errors,[]);return;
}

 assert.equal(info.mips,1);assert.ok(info.images.some(([file,,,format])=>file.endsWith('_d.jpg')&&format===33321));
 assert.equal(info.metrics.fallbacks,0);
 await p.keyboard.press('F8');await p.waitForSelector('#nextPanel[open]');
 await p.click('#perf summary');await p.waitForFunction(()=>document.querySelector('#perfData').textContent.includes('MiB'));
 await p.keyboard.press('Escape');
 await p.evaluate(()=>document.querySelector('#gl').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
 await p.waitForSelector('#recovery[open]');
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).t,key),90);
 // Återhämtning får inte kräva mus när grafiken har stannat.
 await p.evaluate(()=>{
   window.testPad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[null,testPad]});
   dispatchEvent(new Event('gamepadconnected'));
 });
 await p.waitForSelector('#resumeGame.padf');
 for(const id of ['recoverCode','resumeGame']){
   await p.evaluate(()=>testPad.buttons[13].pressed=true);
   await p.waitForSelector('#'+id+'.padf');
   await p.evaluate(()=>new Promise(r=>{testPad.buttons[13].pressed=false;requestAnimationFrame(()=>r(true))}));
 }
 await Promise.all([p.waitForNavigation(),p.evaluate(()=>{testPad.buttons[0].pressed=true})]);
 await p.waitForSelector('#btnStart:enabled');
 assert.equal(await p.evaluate(()=>K13.node),'v22_87');await p.close();
 for(const fault of ['network','module']){
 const q=await page(fault);
 await q.waitForSelector('#recovery[open]');
 assert.equal(await q.evaluate(k=>localStorage.getItem(k+':bak'),key),seed('v22_87'));
 await q.click('#resumeGame');await q.waitForSelector('#btnStart:enabled');
 assert.equal(await q.evaluate(()=>K13.node),'v22_87');await q.close();
 }
 const e=await page('ellen');await e.click('#btnStart');await e.waitForFunction(()=>K13.city.elapsed>.1);
 assert.equal(await e.evaluate(()=>K13.node),'v64_155');
 assert.equal(await e.evaluate(k=>localStorage.getItem(k+':bak'),key),seed('v22_87'));
 await audit(e,'ellen');
 const [strand,kvarn,kept,ending]=await e.evaluate(()=>proveChoices());
 assert.deepEqual([strand,kvarn,kept],['lopp','karta','karta']);
 assert.match(ending,/vika ett papper/);assert.doesNotMatch(ending,/började springa/);
 await e.close();assert.deepEqual(errors,[]);console.log('OK · grafik, reservkopia, nätfel och båda rollerna');
 }finally{await browser.close()}
})();
