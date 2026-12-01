// O'Learys och Domkyrkan: ljudmiljöer som renderas i webbläsaren och läcker igenom från den riktiga staden.
// Allt schemaläggs på ljudklockan (inga timers), så samma kod spelar i spelet och renderar ljudprov offline.

const midi=n=>440*Math.pow(2,(n-69)/12);
function noiseBuf(ctx,sec=3){const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*sec),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
function reverseBuf(buf){const o=new AudioBuffer({length:buf.length,numberOfChannels:buf.numberOfChannels,sampleRate:buf.sampleRate});for(let c=0;c<buf.numberOfChannels;c++){const s=buf.getChannelData(c),d=o.getChannelData(c);for(let i=0,n=s.length;i<n;i++)d[i]=s[n-1-i];}return o;}
export function makeIR(ctx,sec,decay,dark=.25){const sr=ctx.sampleRate,n=Math.floor(sec*sr),b=ctx.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/sr,k=Math.min(.94,dark+t*.12);lp=lp*k+(Math.random()*2-1)*(1-k);d[i]=lp*Math.exp(-t*decay)*(t<.03?t/.03:1)*2.4;}}return b;}
async function offline(sec,draw,sr=44100){const ctx=new OfflineAudioContext(2,Math.ceil(sec*sr),sr);draw(ctx,ctx.destination);return ctx.startRendering();}
const VOWELS=[[730,1090],[270,2290],[300,870],[530,1840],[660,1720],[440,1020],[400,2000]];

// ---------- röster: glottispuls (sågtand) genom två formantfilter, stavelse för stavelse ----------
function voice(ctx,dst,{t0,t1,f0,rate=1,pan=0,vol=.06,laugh=false}){
  const o=ctx.createOscillator();o.type='sawtooth';const f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter();f1.type=f2.type='bandpass';f1.Q.value=7;f2.Q.value=9;
  const g=ctx.createGain();g.gain.value=0;o.connect(f1);o.connect(f2);const m=ctx.createGain();m.gain.value=.6;f2.connect(m);f1.connect(g);m.connect(g);
  const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(dst);
  let t=t0,phrase=0;
  while(t<t1){const d=laugh?.1:(.11+Math.random()*.17)/rate,[a,b]=laugh?VOWELS[0]:VOWELS[Math.floor(Math.random()*VOWELS.length)];
    const ff=f0*(laugh?1.25-phrase*.05:1+.12*Math.sin(phrase*.7)-phrase*.012)*(1+(Math.random()-.5)*.06);
    o.frequency.setTargetAtTime(ff,t,.02);f1.frequency.setTargetAtTime(a,t,.015);f2.frequency.setTargetAtTime(b,t,.015);
    g.gain.setTargetAtTime(vol*(.6+Math.random()*.4),t,.012);g.gain.setTargetAtTime(0,t+d*.7,.025);
    t+=d+(laugh?.03:0);phrase++;
    if(!laugh&&phrase>3+Math.random()*7){phrase=0;t+=.25+Math.random()*1.1;}}
  o.start(t0);o.stop(t1+.3);
}
// sorl: tjugo röster som pratar i munnen på varandra, plus enstaka skratt
export function renderBabble(sec=14){return offline(sec,(ctx,dst)=>{const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;lp.connect(dst);
  for(let v=0;v<22;v++)voice(ctx,lp,{t0:Math.random()*.8,t1:sec,f0:v%3?95+Math.random()*50:175+Math.random()*70,pan:Math.random()*1.6-.8,vol:.045});
  for(let k=0;k<3;k++){const t=1.5+Math.random()*(sec-3);voice(ctx,lp,{t0:t,t1:t+.65,f0:200+Math.random()*60,pan:Math.random()-.5,vol:.07,laugh:true});}});}
// tv:n: publikbrus i en ishall och en kommentator som pratar fort, genom en liten högtalare
export function renderTV(sec=16){return offline(sec,(ctx,dst)=>{const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=.9;bp.connect(dst);
  const n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,sec);const nf=ctx.createBiquadFilter();nf.type='bandpass';nf.frequency.value=800;nf.Q.value=.5;const ng=ctx.createGain();n.connect(nf);nf.connect(ng);ng.connect(bp);
  ng.gain.setValueAtTime(.05,0);for(let t=0;t<sec;t+=1.5)ng.gain.linearRampToValueAtTime(.04+Math.random()*.05,t+1.5);n.start(0);
  voice(ctx,bp,{t0:.3,t1:sec,f0:150,rate:1.5,vol:.11});});}
// bowling på avstånd: klot som rullar och slår ut käglor då och då
function roll(ctx,dst,t,dur=2.4,vol=1){const n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,dur+.2);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(140,t);lp.frequency.linearRampToValueAtTime(520,t+dur);
  const g=ctx.createGain();n.connect(lp);lp.connect(g);g.connect(dst);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5*vol,t+.3);g.gain.linearRampToValueAtTime(.8*vol,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.05);n.start(t);n.stop(t+dur+.1);}
function crash(ctx,dst,t,vol=1){for(let i=0;i<14;i++){const tt=t+Math.random()*.28,n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,.3);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1200+Math.random()*2800;bp.Q.value=3;
    const g=ctx.createGain();n.connect(bp);bp.connect(g);g.connect(dst);g.gain.setValueAtTime(.5*vol,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.12);n.start(tt);n.stop(tt+.15);}
  for(let i=0;i<7;i++){const tt=t+Math.random()*.3,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=600+Math.random()*900;o.connect(g);g.connect(dst);g.gain.setValueAtTime(.12*vol,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.18);o.start(tt);o.stop(tt+.2);}}
export function renderBowl(sec=20){return offline(sec,(ctx,dst)=>{const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2500;lp.connect(dst);
  for(const t of [1.2,8.5,14.3]){roll(ctx,lp,t,2.2,.5);crash(ctx,lp,t+2.2,.5);}});}
// mållur: lågt, distat ackord, som i en hockeyhall
export function renderHorn(){return offline(3.4,(ctx,dst)=>{const sh=ctx.createWaveShaper(),c=new Float32Array(512);for(let i=0;i<512;i++){const x=i/511*2-1;c[i]=Math.tanh(x*3);}sh.curve=c;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;const g=ctx.createGain();sh.connect(lp);lp.connect(g);g.connect(dst);
  g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.35,.08);g.gain.setValueAtTime(.35,2.6);g.gain.linearRampToValueAtTime(0,3.2);
  for(const f of [110,138.6,164.8,220]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;const a=ctx.createGain();a.gain.value=.25;o.connect(a);a.connect(sh);o.start(0);o.stop(3.3);}});}

// ---------- orgel: tretton ackord i d-moll, det sista fel och kvar för länge ----------
const CHORALE=[[38,50,57,62,65],[38,50,58,62,67],[37,49,57,61,64],[38,50,57,62,65],[34,46,58,62,65],[33,45,57,60,65],[31,43,58,62,67],[33,45,57,61,64],[38,50,57,62,69],[36,48,55,60,67],[41,53,57,60,65],[40,52,56,62,65],[38,50,51,57,61,62,63]];
export function renderOrgan(){const CH=2.6,LAST=9;return offline(CHORALE.length*CH+LAST+1,(ctx,dst)=>{
  const wave=ctx.createPeriodicWave(new Float32Array([0,1,.5,.28,.2,.06,.08,.02,.05]),new Float32Array(9));
  const bus=ctx.createGain();bus.gain.value=.11;bus.connect(dst);
  CHORALE.forEach((ch,i)=>{const t=i*CH,end=i===CHORALE.length-1?t+LAST:t+CH+.12;
    ch.forEach((n,j)=>{const f=midi(n),p=ctx.createStereoPanner();p.pan.value=(j/(ch.length-1)-.5)*.7;p.connect(bus);
      for(const det of [-2.5,2.5]){const o=ctx.createOscillator();o.setPeriodicWave(wave);o.frequency.value=f;o.detune.value=det;
        if(i===CHORALE.length-1)o.detune.linearRampToValueAtTime(det-35*(j%2?1:-.6),end); // det sista ackordet glider isär
        const g=ctx.createGain();o.connect(g);g.connect(p);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.07);g.gain.setValueAtTime(.5,end-.05);g.gain.linearRampToValueAtTime(0,end+.25);o.start(t);o.stop(end+.3);}
      if(n<50){const s=ctx.createOscillator(),sg=ctx.createGain();s.frequency.value=f/2;s.connect(sg);sg.connect(p);sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(.12,t+.12);sg.gain.setValueAtTime(.12,end-.05);sg.gain.linearRampToValueAtTime(0,end+.3);s.start(t);s.stop(end+.35);}
      // piplåtens "chiff": kort luftljud när tonen tar
      const nz=ctx.createBufferSource();nz.buffer=noiseBuf(ctx,.2);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=Math.min(8000,f*4);bp.Q.value=4;const ng=ctx.createGain();nz.connect(bp);bp.connect(ng);ng.connect(p);
      ng.gain.setValueAtTime(.25,t);ng.gain.exponentialRampToValueAtTime(.001,t+.09);nz.start(t);nz.stop(t+.12);});});});}
// kör som nynnar ett d-moll-ackord (formanter för ett "aa"), används som händelse
export function renderChoir(sec=9){return offline(sec,(ctx,dst)=>{const out=ctx.createGain();out.gain.value=.5;out.connect(dst);
  const fs=[[700,8,1],[1150,10,.6],[2700,12,.25]].map(([f,q,v])=>{const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const g=ctx.createGain();g.gain.value=v;b.connect(g);g.connect(out);return b;});
  for(const n of [50,57,62,65,69,50,57,62,65,74]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=midi(n)*(1+(Math.random()-.5)*.006);
    const v=ctx.createOscillator(),vg=ctx.createGain();v.frequency.value=4.6+Math.random();vg.gain.value=midi(n)*.004;v.connect(vg);vg.connect(o.frequency);
    const g=ctx.createGain();o.connect(g);for(const f of fs)g.connect(f);g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.08,2.5);g.gain.setValueAtTime(.08,sec-.3);g.gain.linearRampToValueAtTime(0,sec);
    o.start(0);v.start(0);o.stop(sec);v.stop(sec);}});}

// ---------- scenerna ----------
function chain(ctx,dest,ir,hp=70){const out=ctx.createGain();out.gain.value=0;out.connect(dest);
  const h=ctx.createBiquadFilter();h.type='highpass';h.frequency.value=hp;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4000;
  const dry=ctx.createGain(),wet=ctx.createGain(),conv=ctx.createConvolver();conv.buffer=ir;h.connect(lp);lp.connect(dry);lp.connect(conv);conv.connect(wet);dry.connect(out);wet.connect(out);
  return {in:h,out,lp,dry,wet};}
function loop(ctx,buf,dst,off=0){const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;const g=ctx.createGain();g.gain.value=0;s.connect(g);g.connect(dst);s.start(ctx.currentTime+.02,off%buf.duration);return {s,g};}
const glide=(p,v,t,tc=.9)=>{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.setTargetAtTime(v,t,tc);};

export const OL_PLACES={olearys_ute:{babble:.28,tv:.08,bowl:.05,lp:650,wet:.25},ol_in:{babble:.75,tv:.4,bowl:.3,lp:3600,wet:.32},ol_bar:{babble:.95,tv:.8,bowl:.25,lp:5200,wet:.28},ol_bowl:{babble:.5,tv:.3,bowl:.9,lp:4600,wet:.42}};
export const OL_SAY={silence:'(allt sorl tystnar på en gång. Som om alla vände sig om och tittade på dig. Sedan ett enda skratt.)',goal:'(mål på tv:n. Mållurens ljud går baklänges. Speakern säger ställningen: tretton–tretton.)',pins:'(ett klot rullar hela banan. Maskinen ställer upp käglorna och räknar dem, en i taget. Den slutar på tretton.)'};
export async function createOLScene(ctx,dest){
  const [bab,tv,bowl,horn]=await Promise.all([renderBabble(),renderTV(),renderBowl(),renderHorn()]),hornR=reverseBuf(horn);
  const C=chain(ctx,dest,makeIR(ctx,1.6,3.2,.3),80);C.dry.gain.value=.8;C.wet.gain.value=.3;
  const tvBus=ctx.createGain(),tvHp=ctx.createBiquadFilter(),tvLp=ctx.createBiquadFilter();tvHp.type='highpass';tvHp.frequency.value=320;tvLp.type='lowpass';tvLp.frequency.value=3400;tvBus.connect(tvHp);tvHp.connect(tvLp);tvLp.connect(C.in);
  const L={babble:loop(ctx,bab,C.in,Math.random()*10),tv:loop(ctx,tv,tvBus,Math.random()*10),bowl:loop(ctx,bowl,C.in,Math.random()*10)};
  let place=null;
  function setPlace(id,at=ctx.currentTime){place=id;const p=OL_PLACES[id];if(!p){glide(C.out.gain,0,at,.6);return;}
    glide(C.out.gain,1,at);for(const k of ['babble','tv','bowl'])glide(L[k].g.gain,p[k],at);glide(C.lp.frequency,p.lp,at);glide(C.wet.gain,p.wet,at);}
  const one=(buf,dst,t,rate=1,vol=1)=>{const s=ctx.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;const g=ctx.createGain();g.gain.value=vol;s.connect(g);g.connect(dst);s.start(t);};
  const ev={
    silence(t=ctx.currentTime){for(const k of ['babble','tv','bowl']){const g=L[k].g.gain,v=OL_PLACES[place]?.[k]||0;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.04);g.setValueAtTime(0,t+6);g.linearRampToValueAtTime(v,t+9);}
      voice(ctx,C.in,{t0:t+3.6,t1:t+4.3,f0:215,vol:.09,laugh:true});return 9;},
    goal(t=ctx.currentTime){const n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,5);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.5;const g=ctx.createGain();n.connect(bp);bp.connect(g);g.connect(tvBus);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.5);g.gain.linearRampToValueAtTime(0,t+4.5);n.start(t);n.stop(t+5);
      one(horn,tvBus,t+.2,1,.32);one(hornR,tvBus,t+4.2,.9,.32);return 8;},
    pins(t=ctx.currentTime){roll(ctx,C.in,t,2.6,.45);crash(ctx,C.in,t+2.6,.9);
      for(let i=0;i<13;i++){const tt=t+4.6+i*.42,o=ctx.createOscillator(),bp=ctx.createBiquadFilter(),g=ctx.createGain();o.type='square';o.frequency.value=180;bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=4;o.connect(bp);bp.connect(g);g.connect(C.in);
        g.gain.setValueAtTime(i===12?.5:.3,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.05);o.start(tt);o.stop(tt+.06);}return 10.5;}};
  return {setPlace,ev,get place(){return place;}};
}

export const KYRKA_PLACES={domkyrkan:{organ:.5,lp:850,wet:.55},dom_port:{organ:.85,lp:2400,wet:.62},kung_ost:{organ:.16,lp:450,wet:.5},torg_ost:{organ:.08,lp:380,wet:.5}};
export const KYRKA_SAY={wind:'(orgeln tappar luften. Tonen sjunker och väser, tills den tystnar.)',toll:'(tornklockan slår. Du räknar, fast du inte vill.)',choir:'(en kör nynnar därinne. Tonen sjunker långsamt, och så tar den slut, mitt i.)'};
function bell(ctx,dst,t,f=196,vol=.35){const out=ctx.createGain();out.gain.value=vol;out.connect(dst);
  for(const [m,a,d] of [[.5,1,7],[1,.8,5],[1.19,.55,4],[1.56,.35,3],[2,.4,3.4],[2.51,.22,2.4],[3.01,.12,1.8]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*m;o.connect(g);g.connect(out);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.3,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.1);}}
export async function createKyrkaScene(ctx,dest){
  const [organ,choir]=await Promise.all([renderOrgan(),renderChoir()]);
  const C=chain(ctx,dest,makeIR(ctx,7,.75,.35),70);C.dry.gain.value=.55;C.wet.gain.value=.6;
  const O=loop(ctx,organ,C.in,Math.random()*20);
  const out2=ctx.createGain();out2.gain.value=1.1;out2.connect(dest); // tornklockan hörs utomhus, inte genom väggarna
  const bellRev=ctx.createConvolver();bellRev.buffer=makeIR(ctx,4,1.1,.3);const bw=ctx.createGain();bw.gain.value=.5;out2.connect(bellRev);bellRev.connect(bw);bw.connect(dest);
  let place=null;
  function setPlace(id,at=ctx.currentTime){place=id;const p=KYRKA_PLACES[id];if(!p){glide(C.out.gain,0,at,.8);return;}
    glide(C.out.gain,1.5,at);glide(O.g.gain,p.organ,at);glide(C.lp.frequency,p.lp,at);glide(C.wet.gain,p.wet,at);}
  const ev={
    wind(t=ctx.currentTime){const r=O.s.playbackRate,g=O.g.gain,v=KYRKA_PLACES[place]?.organ||0;
      r.cancelScheduledValues(t);r.setValueAtTime(1,t);r.linearRampToValueAtTime(.84,t+2.8);r.setValueAtTime(1,t+3.2);
      g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+3);g.setValueAtTime(0,t+8);g.linearRampToValueAtTime(v,t+11);
      const n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,4);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=3;const ng=ctx.createGain();n.connect(bp);bp.connect(ng);ng.connect(C.in);
      ng.gain.setValueAtTime(0,t+.8);ng.gain.linearRampToValueAtTime(.07,t+2.4);ng.gain.linearRampToValueAtTime(0,t+3.8);n.start(t+.8);n.stop(t+4);return 11;},
    toll(t=ctx.currentTime){for(let i=0;i<13;i++)bell(ctx,out2,t+i*1.7,i===12?185:196,i===12?.45:.32);return 13*1.7+3;},
    choir(t=ctx.currentTime){const s=ctx.createBufferSource();s.buffer=choir;s.playbackRate.setValueAtTime(1,t);s.playbackRate.linearRampToValueAtTime(.944,t+6.5);const g=ctx.createGain();s.connect(g);g.connect(C.in);
      g.gain.setValueAtTime(3,t);g.gain.setValueAtTime(3,t+6.4);g.gain.linearRampToValueAtTime(0,t+6.43);s.start(t);s.stop(t+6.5);return 8;}};
  return {setPlace,ev,get place(){return place;}};
}
