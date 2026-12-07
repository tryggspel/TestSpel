// Mitt i City: gallerians musik, baklänges, genom takhögtalare i ett tomt atrium.
// 1) En kort, glad gallerialåt (elpiano, vibrafon, bas, shaker) renderas i webbläsaren (OfflineAudioContext).
// 2) Inspelningen vänds baklänges: varje ton sväller upp och klipps av.
// 3) Spelas genom "takhögtalare" (bandpass, lätt distorsion), med bandglapp (wow) och ett stort atriumeko (faltning).
// 4) Skrämmande händelser: bandet saktar in och dör, låten spelas plötsligt framlänges och för långsamt, eller högtalarnas ding-dong utan något utrop.

const PRE=2.4;
const BPM=92,BEAT=60/BPM,BARS=8,LEN=BARS*4*BEAT;
const midi=n=>440*Math.pow(2,(n-69)/12);
// ackord (midi) per takt, och melodi [takt, slag, längd i slag, ton]
const CHORDS=[[48,55,60,64,71],[45,52,57,60,67],[50,57,60,65,72],[43,50,55,59,65],[48,55,60,64,71],[41,48,53,57,64],[40,47,52,55,62,45,52,57,61,67],[50,57,60,65,72,43,50,55,59,65]];
const MEL=[[0,0,1.5,76],[0,1.5,.5,74],[0,2,2,72],[1,0,1,69],[1,1,1,72],[1,2,2,76],[2,0,1.5,77],[2,1.5,.5,76],[2,2,1,74],[2,3,1,72],[3,0,3,74],[3,3,1,71],
  [4,0,1.5,76],[4,1.5,.5,79],[4,2,2,76],[5,0,1,72],[5,1,1,74],[5,2,2,77],[6,0,1,76],[6,1,1,74],[6,2,1,73],[6,3,1,76],[7,0,2,74],[7,2,1,71],[7,3,1,67]];

function ep(ctx,out,t,f,vel,dur){ // FM-elpiano: bärvåg + modulator 1:1 med avklingande index, och ett kort "tine"-klick
  const c=ctx.createOscillator(),m=ctx.createOscillator(),mg=ctx.createGain(),a=ctx.createGain(),k=ctx.createOscillator(),kg=ctx.createGain();
  c.frequency.value=f;m.frequency.value=f;k.frequency.value=f*14;
  mg.gain.setValueAtTime(f*2.2*vel,t);mg.gain.exponentialRampToValueAtTime(f*.25,t+.9);
  kg.gain.setValueAtTime(f*1.2*vel,t);kg.gain.exponentialRampToValueAtTime(1,t+.06);
  m.connect(mg);mg.connect(c.frequency);k.connect(kg);kg.connect(c.frequency);c.connect(a);a.connect(out);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.16*vel,t+.006);a.gain.exponentialRampToValueAtTime(.06*vel,t+.5);a.gain.exponentialRampToValueAtTime(.0005,t+dur+1.4);
  for(const o of [c,m,k]){o.start(t);o.stop(t+dur+1.5);}
}
function vib(ctx,out,t,f,dur){ // vibrafon: sinus + oharmonisk deltone, med tremolo
  const a=ctx.createGain(),tr=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.2;lg.gain.value=.35;l.connect(lg);lg.connect(tr.gain);tr.gain.value=.65;
  for(const [r,v] of [[1,1],[4,.18],[10,.04]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*r;g.gain.value=v;o.connect(g);g.connect(a);o.start(t);o.stop(t+dur+2.2);}
  a.connect(tr);tr.connect(out);l.start(t);l.stop(t+dur+2.2);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.12,t+.004);a.gain.exponentialRampToValueAtTime(.05,t+.4);a.gain.exponentialRampToValueAtTime(.0005,t+dur+2);
}
function bass(ctx,out,t,f,dur){const o=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();o.type='triangle';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=420;o.connect(lp);lp.connect(g);g.connect(out);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.01);g.gain.exponentialRampToValueAtTime(.12,t+.25);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.start(t);o.stop(t+dur+.05);}
function shaker(ctx,out,t,noise,acc){const n=ctx.createBufferSource();n.buffer=noise;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=6000;const g=ctx.createGain();n.connect(hp);hp.connect(g);g.connect(out);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(acc?.05:.025,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+.09);n.start(t,Math.random());n.stop(t+.12);}
function noiseBuf(ctx,sec=2){const b=ctx.createBuffer(1,ctx.sampleRate*sec,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}

// Renderar låten framlänges (AudioBuffer, stereo).
export async function renderMuzak(sr=44100){
  const ctx=new OfflineAudioContext(2,Math.ceil((LEN+2)*sr),sr),bus=ctx.createGain();bus.gain.value=.9;
  const L=ctx.createStereoPanner(),R=ctx.createStereoPanner();L.pan.value=-.35;R.pan.value=.35;L.connect(bus);R.connect(bus);bus.connect(ctx.destination);
  const nz=noiseBuf(ctx);
  CHORDS.forEach((ch,bar)=>{const t0=bar*4*BEAT,two=ch.length>5;
    for(const beat of [1,3]){const notes=two&&beat===3?ch.slice(5):ch.slice(1,5);notes.forEach((n,i)=>ep(ctx,i%2?L:R,t0+beat*BEAT+i*.012,midi(n),.7,BEAT*1.4));}
    const roots=two?[ch[0],ch[5]]:[ch[0],ch[0]+7];bass(ctx,bus,t0,midi(roots[0]),BEAT*1.8);bass(ctx,bus,t0+2*BEAT,midi(roots[1]),BEAT*1.8);
    for(let e=0;e<8;e++)shaker(ctx,e%2?L:R,t0+e*BEAT/2,nz,e%2===0);});
  for(const [bar,beat,d,n] of MEL)vib(ctx,R,(bar*4+beat)*BEAT,midi(n),d*BEAT);
  const buf=await ctx.startRendering();
  // kapa till exakt låtlängd så att slingan går runt utan glapp (svansen läggs på början)
  const n=Math.floor(LEN*sr),out=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:sr});
  for(let ch=0;ch<2;ch++){const s=buf.getChannelData(ch),d=out.getChannelData(ch);for(let i=0;i<n;i++)d[i]=s[i]+(i+n<s.length?s[i+n]:0);}
  return out;
}
export function reverse(buf){const out=new AudioBuffer({length:buf.length,numberOfChannels:buf.numberOfChannels,sampleRate:buf.sampleRate});
  for(let ch=0;ch<buf.numberOfChannels;ch++){const s=buf.getChannelData(ch),d=out.getChannelData(ch);for(let i=0,n=s.length;i<n;i++)d[i]=s[n-1-i];}return out;}
// Atriumets eko: 4,5 s avklingande brus, olika i vänster och höger öra, mörkare mot slutet
export function makeIR(ctx,sec=4.5){const sr=ctx.sampleRate,n=Math.floor(sec*sr),b=ctx.createBuffer(2,n,sr);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const t=i/sr,k=Math.min(.92,.25+t*.18);lp=lp*k+(Math.random()*2-1)*(1-k);d[i]=lp*Math.exp(-t*1.45)*(t<.02?t/.02:1)*2.2;}}return b;}
function shaperCurve(){const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(x*1.8)/Math.tanh(1.8);}return c;}

// Scenen: spelar den baklänges låten i en slinga genom takhögtalare och atriumeko. setPlace(nivå, lågpass, ekomängd) och händelser.
export function createMallScene(ctx,dest,{fwd,rev}){
  const out=ctx.createGain();out.gain.value=0;out.connect(dest);
  const spk=ctx.createBiquadFilter();spk.type='bandpass';spk.frequency.value=1400;spk.Q.value=.45;
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;
  const sh=ctx.createWaveShaper();sh.curve=shaperCurve();sh.oversample='2x';
  const room=ctx.createBiquadFilter();room.type='lowpass';room.frequency.value=6000; // stängda dörrar/glas: lågpass
  const dry=ctx.createGain(),wet=ctx.createGain(),conv=ctx.createConvolver();conv.buffer=makeIR(ctx);
  const pre=ctx.createGain();pre.gain.value=PRE;
  const hp2=ctx.createBiquadFilter();hp2.type='highpass';hp2.frequency.value=240;pre.connect(hp);hp.connect(hp2);hp2.connect(spk);spk.connect(sh);sh.connect(room);room.connect(dry);room.connect(conv);conv.connect(wet);dry.connect(out);wet.connect(out);
  dry.gain.value=.5;wet.gain.value=.6;
  let src=null,cur='rev',stopped=false,home='rev';
  const unmute=()=>{const t=ctx.currentTime;pre.gain.cancelScheduledValues(t);pre.gain.setValueAtTime(0,t);pre.gain.linearRampToValueAtTime(PRE,t+.05);};
  function start(which='rev',offset=0,rate=1){if(src){try{src.stop();}catch{}}src=ctx.createBufferSource();src.buffer=which==='rev'?rev:fwd;src.loop=true;src.playbackRate.value=rate;
    // bandglapp: långsam, ojämn tonhöjdsvobbel som på ett utslitet kassettband
    const w1=ctx.createOscillator(),w2=ctx.createOscillator(),wg=ctx.createGain(),wg2=ctx.createGain();w1.frequency.value=.31;w2.frequency.value=.07;wg.gain.value=.006*rate;wg2.gain.value=.01*rate;
    w1.connect(wg);w2.connect(wg2);wg.connect(src.playbackRate);wg2.connect(src.playbackRate);w1.start();w2.start();src._w=[w1,w2];
    src.connect(pre);src.start(ctx.currentTime+.02,offset%src.buffer.duration);cur=which;src._t0=ctx.currentTime-offset/rate;src._rate=rate;}
  const pos=()=>src?((ctx.currentTime-src._t0)*src._rate)%src.buffer.duration:0;
  let level=0;
  function setPlace(lv,lp=6000,wetAmt=.6){const t=ctx.currentTime;level=lv;
    if(lv>0&&!src)start(home,Math.random()*rev.duration);
    else if(lv>0&&stopped){stopped=false;start(home,pos());unmute();}
    out.gain.setTargetAtTime(lv,t,1.2);room.frequency.setTargetAtTime(lp,t,1);wet.gain.setTargetAtTime(wetAmt,t,1);dry.gain.setTargetAtTime(1-wetAmt*.7,t,1);}
  // 1) bandet saktar in och dör, tystnad, och så startar det igen som om inget hänt
  function tapeStop(){if(!src)return 0;const t=ctx.currentTime,p=src.playbackRate;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(.05,t+1.6);
    pre.gain.setValueAtTime(PRE,t+1.2);pre.gain.linearRampToValueAtTime(0,t+1.6);
    // tystnaden håller tills något i berättelsen startar musiken igen (framlänges), eller tills man har gått ut ur huset och kommer tillbaka
    stopped=true;return 1.6;}
  // 2) låten spelar plötsligt framlänges, för långsamt och lite för lågt, i några takter, och vänder sedan tillbaka
  // efter mötet i atriet spelar den framlänges, och fortsätter med det
  function forwards(){if(!src)return 0;home='fwd';stopped=false;start('fwd',Math.random()*fwd.duration*.5,.82);unmute();return 6.5;}
  // 3) högtalarnas ding-dong. Ingen röst följer. Bara brus från mikrofonen.
  function chime(){const t=ctx.currentTime+.1,g=ctx.createGain();g.gain.value=.5;g.connect(pre);
    [[659.3,0],[523.3,.55],[392,1.1]].forEach(([f,d])=>{for(const [r,v] of [[1,1],[2.76,.25],[5.4,.06]]){const o=ctx.createOscillator(),a=ctx.createGain();o.frequency.value=f*r;o.connect(a);a.connect(g);
      a.gain.setValueAtTime(0,t+d);a.gain.linearRampToValueAtTime(.22*v,t+d+.008);a.gain.exponentialRampToValueAtTime(.0004,t+d+2.2);o.start(t+d);o.stop(t+d+2.3);}});
    const nb=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.5;
    const n=ctx.createBufferSource();n.buffer=nb;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;const ng=ctx.createGain();n.connect(bp);bp.connect(ng);ng.connect(pre);
    ng.gain.setValueAtTime(0,t+1.8);ng.gain.linearRampToValueAtTime(.05,t+2.1);ng.gain.setValueAtTime(.05,t+5.2);ng.gain.linearRampToValueAtTime(0,t+5.4);n.start(t+1.8);n.stop(t+5.5);
    const m=pre.gain;m.setValueAtTime(m.value,t);m.linearRampToValueAtTime(PRE*.2,t+.4);m.setValueAtTime(PRE*.2,t+5.4);m.linearRampToValueAtTime(PRE,t+7);return 5.4;}
  return {setPlace,tapeStop,forwards,chime,get level(){return level;},stop(){if(src){try{src.stop();}catch{}src=null;}out.gain.value=0;}};
}
