// Återge den verkliga gatukanalen utan vind, musik eller nättrafik.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
 try{
  const p=await browser.newPage();
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),path=u.pathname.slice(1);
   if(u.host!=='localhost'||path.includes('..'))return r.abort();
   if(!path)return r.fulfill({contentType:'text/html',body:'<!doctype html>'});
   return /\.m?js$/.test(path)?r.fulfill({path,contentType:'text/javascript'}):r.abort();
  });
  await p.goto('http://localhost/');
  const levels=await p.evaluate(async()=>{
    const {createAudio}=await import('./audio.js'),results=[];
    for(const kind of ['awning','ice','branch','jetty','mooring','reeds','answer','mute']){
      const ctx=new OfflineAudioContext(2,3*44100,44100);
      window.AudioContext=function(){return ctx};
      const sound=createAudio();
      sound.start(({bed})=>bed.disconnect());
      sound.setMuted(kind==='mute');
      sound.street({kind,pan:.74,distance:12,blocked:false});
      const b=await ctx.startRendering(),l=b.getChannelData(0),r=b.getChannelData(1);
      let left=0,right=0,peak=0;
      for(let i=0;i<r.length;i++){
        left+=l[i]**2;right+=r[i]**2;peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      results.push({kind,peak,left,right});
    }
    const {SoundField}=await import('./vinterljud.mjs?v=21');
    for(const name of ['Orrholmen','Mariebergsskogen','Skutberget','Stora torget','Älvgatan','Inre hamn']){
      const ctx=new OfflineAudioContext(2,44100*4,44100);
      const f=new SoundField(ctx,ctx.destination),point={name,pan:.74,gain:1};
      f.update(point,1,false,1);
      const first=f.active.src;
      const change=ctx.suspend(1.5).then(()=>{
        f.update({...point,pan:-.74},1,false,1);
        if(first!==f.active.src)throw Error('Källan startade om vid blickbyte');
        return ctx.resume();
      });
      const stop=ctx.suspend(3).then(()=>{f.update(point,13,false,1);return ctx.resume()});
      const [b]=await Promise.all([ctx.startRendering(),change,stop]);
      const l=b.getChannelData(0),r=b.getChannelData(1);
      let left=0,right=0,peak=0;
      for(let i=0;i<r.length;i++){
        if(i>44100&&i<64000){left+=l[i]**2;right+=r[i]**2}
        if(i>110250&&i<130000&&Math.abs(l[i])<Math.abs(r[i]))throw Error('Vände inte '+name);
        if(i>160000&&(l[i]||r[i]))throw Error('Läckage '+name);
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      results.push({kind:name,peak,left,right});
    }
    return results;
  });
  for(const {kind,peak,left,right} of levels){
    console.log(kind,peak?(20*Math.log10(peak)).toFixed(1)+' dBFS':'tyst');
    if(kind==='mute')assert.equal(peak,0);
    else assert.ok(right>left&&peak>.0001&&peak<.25);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
