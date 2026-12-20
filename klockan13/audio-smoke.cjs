// Mät verklig Web Audio-utgång för samma steg i vänster och höger sko.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
  try{
    const p=await browser.newPage();
    await p.route('**/*',r=>{
      const u=new URL(r.request().url()),file=u.pathname.slice(1);
      if(u.host!=='localhost')return r.abort();
      if(!file)return r.fulfill({contentType:'text/html',body:'<title>Test</title>'});
      if(!/^[a-z]+\.m?js$/.test(file))return r.abort();
      return r.fulfill({contentType:'text/javascript',path:file});
    });
    await p.goto('http://localhost/');
    const levels=await p.evaluate(async()=>{
      const {createAudio}=await import('./audio.js');
      const {acoustics}=await import('./weather.mjs');
      const result=[];
      for(const side of [-1,1]){
        const ctx=new OfflineAudioContext(2,24000,48000);
        window.AudioContext=function(){return ctx};
        const audio=createAudio();audio.start();audio.setWind(.35);
        audio.play('step',{side,kind:'snow',space:acoustics('snow','gata',0,0,.4,1)});
        const buf=await ctx.startRendering();
        result.push([0,1].map(i=>buf.getChannelData(i).reduce((a,v)=>a+v*v,0)));
      }
      for(const kind of ['latch','engine','mooring']){
        const ctx=new OfflineAudioContext(2,48000,48000);
        window.AudioContext=function(){return ctx};
        const audio=createAudio();audio.start();
        audio.street({kind,pan:-.75,distance:18,blocked:kind!=='mooring'});
        const buf=await ctx.startRendering();
        result.push([0,1].map(i=>buf.getChannelData(i).reduce((a,v)=>a+v*v,0)));
      }
      return result;
    });
    console.log(levels);
    for(const [l,r] of levels.slice(2))assert.ok(Number.isFinite(l+r)&&l>r);
    assert.ok(levels[0][0]>levels[0][1]*1.08&&levels[1][1]>levels[1][0]*1.08);
  }finally{await browser.close()}
})();
