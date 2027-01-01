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
      // Jämför samma snöprov i två separata mixar med olika ljudnivå.
      const voice={seed:731},waves=[];
      for(const vol of [1,.43]){
        const ctx=new OfflineAudioContext(2,8192,48000);
        window.AudioContext=function(){return ctx};
        const audio=createAudio();audio.start();
        audio.play('step',{voice,vol,side:1,kind:'snow',space:acoustics('snow','gata',0,0,1,.85)});
        if(!voice.buffer)throw Error('Stegprovet saknas');
        const buf=await ctx.startRendering();waves.push(buf.getChannelData(1));
      }
      let ab=0,aa=0,bb=0;
      for(let i=0;i<6000;i++){
        const a=waves[0][i],b=waves[1][i];ab+=a*b;aa+=a*a;bb+=b*b;
      }
      if(!(ab/Math.sqrt(aa*bb)>.95&&bb<aa*.35))throw Error('Ekot tappade stegets klang eller dämpning');
      // Riktning, tidsluckor och avbrott i samma ljudmotor som spelet.
      async function render(kind,options={},action=()=>{}){
        const ctx=new OfflineAudioContext(2,48000*3,48000);
        window.AudioContext=function(){return ctx};
        const audio=createAudio();audio.start();
        if(kind)audio.motif({kind,...options});
        action(audio);
        const buf=await ctx.startRendering();
        return (a,b,channel=0)=>buf.getChannelData(channel).subarray(a*48000,b*48000)
          .reduce((sum,v)=>sum+v*v,0);
      }
      const near=await render('chain',{tower:true,distance:2,pan:-.9});
      const far=await render('chain',{tower:true,distance:218,pan:-.9});
      const turn=await render('chain',{tower:true,distance:2,pan:-.9},a=>
        a.aim({distance:2,pan:.9,behind:false}));
      if(!(near(.3,.9)>near(.3,.9,1)*3&&turn(.3,.9,1)>turn(.3,.9)*3))
        throw Error('Blicken ändrade inte riktningen');
      if(!(near(.26,.54)>far(.26,.54)*5&&near(.1,1)>far(.74,1.64)*2))
        throw Error('Avståndet saknar fördröjning eller dämpning');
      const pair=await render('pair'),third=await render('third');
      if(!(third(1.5,1.62)>pair(1.5,1.62)*1.3))throw Error('Tredje knackningen saknas');
      const quiet=await render('still'),plain=await render(null);
      if(!(quiet(.6,1.6)<plain(.6,1.6)*.01&&quiet(2.6,3)>quiet(.6,1.6)*30))
        throw Error('Miljöljudet måste sjunka och återvända');
      const muted=await render('chain',{},a=>{a.duck(.8);a.setMuted(true)});
      if(!(muted(1.2,3)<1e-8))throw Error('Ljudet kom tillbaka trots tyst läge');
      const skip=await render('tune',{},a=>a.clearMotif());
      if(!(skip(.38,.6)<pair(.38,.6)*.1))throw Error('Motivet fortsatte efter avbrott');
      for(const kind of ['paper','relay','tune','breath']){
        const cue=await render(kind,{},a=>a.bedLevel(0));
        if(!(cue(.38,.68)>.04&&cue(0,.35)<1e-8))throw Error(kind+' saknas');
      }
      console.log('Klangprov klart');
      return result;
    });
    console.log(levels);
    for(const [l,r] of levels.slice(2))assert.ok(Number.isFinite(l+r)&&l>r);
    assert.ok(levels[0][0]>levels[0][1]*1.08&&levels[1][1]>levels[1][0]*1.08);
  }finally{await browser.close()}
})();
