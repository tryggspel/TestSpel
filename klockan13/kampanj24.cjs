// Endast lokal testflik. Startar motorns kart- och manusladdning utan att spela upp filmer.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 async function edges(){
   const role=ROLE.id;
   S={...blank(),node:START,night:4,t:900,k:{prolog:1},f:{gas:600}};
   const original=await saveCode(),back=await readCode(original);
   if(back?.role!==role||back.t!==900||!accepts(back,role))throw Error('Fel efter sparkod');
   if(accepts(back,ELLEN?'portier':'ellen'))throw Error('Koden kan byta roll');
   if(!ELLEN){
     waitTo(NIGHT_LEN);
     if(S.t!==900)throw Error('Kan vänta bort trycket');
     S.f.gasOk=1;S.pend='g4';waitTo(NIGHT_LEN);
     if(S.t!==900)throw Error('Kan vänta bort samtal');
     S.pend=null;S.f.gasOk=0;api.jump(2200);
     if(S.k.gl!==1||!S.f.caught||S.t!==NIGHT_LEN)throw Error('Trycket stannade');
     gasTick(900);
     if(S.k.gl!==1)throw Error('Dubbelt larm');
     hideCard();
   }
   const expired=nattprov(2,ELLEN?'e_sista':'sista');
   S=fixSave(expired);
   if(S.night!==13)throw Error('Fel finalnatt');
   S.t=NIGHT_LEN;S.k.prolog=1;S.f={};busy=false;
   await endNight();
   showBeat(DLG.beats.length-1);$('cardOk').click();
   return JSON.parse(localStorage.getItem(SAVE)).k;
 }
 const runs=[],fail=[];
 try{
 for(const role of ['robin','ellen']){
   const p=await browser.newPage({viewport:{width:480,height:320},deviceScaleFactor:.2});
   p.on('pageerror',e=>fail.push(e.message));
   await p.route('**/*',r=>{
     const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
     if(url.host!=='localhost'||path.includes('..')||!fs.existsSync(path))return r.abort();
     if(path==='walk.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path,'utf8')+
       '\nwindow.run24='+require('./nattprov.cjs').toString()+';window.nattprov=window.run24;window.edges='+edges.toString()+';'});
     return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
   });
   await p.addInitScript(role=>localStorage.setItem(role==='ellen'?'k13next:ellen:2':'k13next:inner:3',JSON.stringify({v:2,node:'v22_87',night:1,t:0,inv:[],k:{prolog:1},f:{}})),role);
   await p.goto('http://localhost/'+(role==='ellen'?'?ellen':''));
   await p.waitForSelector('#btnStart:enabled',{timeout:90000});
   for(const variant of [0,1,2,3]){
     const report=await p.evaluate(v=>run24(2,null,v),variant);
     console.log(role,variant,report.minutes.join(' '),report.restores,report.scenes,report.memories,report.errors.slice(0,5));
     runs.push({role,variant,...report});
     fail.push(...report.errors);
     assert.equal(report.minutes.length,13);
     assert.ok(report.minutes.every(m=>m>0&&m<60));
   }
   const [first,alt,ground,retry]=runs.slice(-4);
   assert.notDeepEqual(first.memories,alt.memories);
   assert.equal(first.restores,first.rows.length);
   assert.equal(first.restores,role==='robin'?103:73);
   assert.equal(first.results.length,role==='robin'?3:2);
   for(const [night,kind,result] of alt.results){
     assert.equal(result,'alternativ');
     assert.equal(first.minutes[night-1],alt.minutes[night-1]);
     if(kind!=='farja')assert.ok(retry.minutes[night-1]>=first.minutes[night-1]+(kind==='buss'?5:6));
     if(kind==='farja')assert.equal(ground.minutes[night-1],first.minutes[night-1]+4);
   }
   const end=await p.evaluate(()=>edges());
   assert.equal(end.slut,'tid');assert.equal(end.timeout,1);
   console.log(role,'sparkod och tidsgräns OK');
   await p.close();
 }
 if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify(runs));
 assert.deepEqual(fail,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
