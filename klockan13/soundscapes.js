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
// kören sjunger koralen utan ord (formanter för ett "aa"): sju ackord som slutar hemma i d-moll, och klingar ut långsamt under valven
const KORAL=[0,1,2,3,4,7,0];
export function renderChoir(){const CH=2.8,sec=KORAL.length*CH+5;return offline(sec,(ctx,dst)=>{const out=ctx.createGain();out.gain.value=.5;out.connect(dst);
  const fs=[[700,8,1],[1150,10,.6],[2700,12,.25]].map(([f,q,v])=>{const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const g=ctx.createGain();g.gain.value=v;b.connect(g);g.connect(out);return b;});
  // fyra stämmor följer ackorden och glider mjukt mellan tonerna; sopranen dubblas svagt en oktav upp
  for(const [vi,oct,vol] of [[1,0,.085],[2,0,.08],[3,0,.08],[4,0,.085],[4,12,.03],[1,0,.05]])for(const det of [-7,6]){const o=ctx.createOscillator();o.type='sawtooth';o.detune.value=det+(Math.random()-.5)*6;
    KORAL.forEach((ci,i)=>{const ch=CHORALE[ci],f=midi(ch[Math.min(vi,ch.length-1)]+oct);if(i===0)o.frequency.setValueAtTime(f,0);else o.frequency.setTargetAtTime(f,i*CH-.06,.1);});
    const v=ctx.createOscillator(),vg=ctx.createGain();v.frequency.value=4.4+Math.random();vg.gain.value=1.1;v.connect(vg);vg.connect(o.frequency);
    const g=ctx.createGain();o.connect(g);for(const f of fs)g.connect(f);g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(vol*.5,1.5);
    // varje ackord andas: lite starkare i mitten
    KORAL.forEach((_,i)=>{if(i){g.gain.setTargetAtTime(vol*.42,i*CH-.25,.12);g.gain.setTargetAtTime(vol*.5,i*CH+.2,.5);}});
    g.gain.setTargetAtTime(0,KORAL.length*CH-.2,1.5);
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

// Orgeln hörs i hela kyrkan: genom golvet i kryptan, nerifrån i tornet, och ut på gatorna närmast
export const KYRKA_PLACES={domkyrkan:{organ:.62,lp:950,wet:.55},dom_port:{organ:.9,lp:2400,wet:.62},kung_ost:{organ:.3,lp:650,wet:.5},torg_ost:{organ:.16,lp:420,wet:.5},
  krypta:{organ:.5,lp:330,wet:.75},torn_trappa:{organ:.45,lp:520,wet:.7},torn_urverk:{organ:.3,lp:400,wet:.7},torn_tavla:{organ:.22,lp:360,wet:.7},v31_30:{organ:.12,lp:380,wet:.5},v31_32:{organ:.12,lp:380,wet:.5}};
export const KYRKA_SAY={wind:'(orgeln tappar luften. Tonen sjunker och väser, tills den tystnar.)',toll:'(tornklockan slår. Du räknar, fast du inte vill.)',choir:'(en kör sjunger därinne, utan ord. Den klingar ut långsamt under valven.)'};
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
    choir(t=ctx.currentTime){const s=ctx.createBufferSource();s.buffer=choir;const g=ctx.createGain();g.gain.value=3;s.connect(g);g.connect(C.in);s.start(t);return choir.duration+3;}};
  return {setPlace,ev,get place(){return place;}};
}

// ================= fler platser: Operan, Stadshotellet, Residenset, älven och udden =================
// En gemensam scenmotor: slingor (bäddar) per scen, nivåer per plats, och händelser som schemaläggs på ljudklockan.
function makeScene(ctx,dest,{beds,places,ir,hp=60,boost=1,ev}){
  const C=chain(ctx,dest,ir,hp);C.dry.gain.value=.6;C.wet.gain.value=.5;const L={};
  for(const k in beds)L[k]=loop(ctx,beds[k],C.in,Math.random()*beds[k].duration);
  let place=null;
  function setPlace(id,at=ctx.currentTime){place=id;const p=places[id];if(!p){glide(C.out.gain,0,at,.7);return;}
    glide(C.out.gain,boost,at);for(const k in L)glide(L[k].g.gain,p[k]||0,at);glide(C.lp.frequency,p.lp,at);glide(C.wet.gain,p.wet,at);}
  const api={setPlace,get place(){return place;},C,L,lv:k=>places[place]?.[k]||0};api.ev=ev(api);return api;
}
const duck=(g,t,down,hold,up,v)=>{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+down);g.setValueAtTime(0,t+down+hold);g.linearRampToValueAtTime(v,t+down+hold+up);};
function sing(ctx,dst,t,dur,f,vol=.1,bend=0){ // en ensam röst som sjunger "aa", med vibrato
  const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f,t);if(bend)o.frequency.linearRampToValueAtTime(f*bend,t+dur);
  const v=ctx.createOscillator(),vg=ctx.createGain();v.frequency.value=5.4;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.012,t+.8);v.connect(vg);vg.connect(o.frequency);
  const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.35);g.gain.setValueAtTime(vol,t+dur-.4);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(g);
  for(const [ff,q,a] of [[820,9,1],[1200,10,.5],[2900,12,.3],[3500,14,.15]]){const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=ff;b.Q.value=q;const ga=ctx.createGain();ga.gain.value=a;g.connect(b);b.connect(ga);ga.connect(dst);}
  o.start(t);v.start(t);o.stop(t+dur+.05);v.stop(t+dur+.05);}

// ---- Värmlandsoperan: en sopran som övar samma fras och aldrig blir klar, och en orkester som stämmer ----
export function renderSoprano(){return offline(14,(ctx,dst)=>{for(const [t,d,n] of [[.5,2.6,76],[3.3,2.2,77],[5.7,3.6,76],[10.2,2.8,77]])sing(ctx,dst,t,d,midi(n),.11);});}
export function renderTuning(sec=12){return offline(sec,(ctx,dst)=>{const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.connect(dst);
  for(let i=0;i<18;i++){const f=[110,220,220,440,440,440,880,330][i%8]*Math.pow(2,(Math.random()-.5)*.012),o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;
    const g=ctx.createGain(),p=ctx.createStereoPanner();p.pan.value=Math.random()*1.6-.8;o.connect(g);g.connect(p);p.connect(lp);
    const a=Math.random()*3,b=a+2+Math.random()*6;g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(0,a);g.gain.linearRampToValueAtTime(.018,a+1.2);g.gain.setValueAtTime(.018,b);g.gain.linearRampToValueAtTime(0,Math.min(sec,b+1.5));o.start(0);o.stop(sec);}});}
export const OPERA_PLACES={operan:{sop:.9,tun:.35,lp:1500,wet:.6},bro_mitt:{sop:.3,tun:.12,lp:700,wet:.5}};
export const OPERA_SAY={hold:'(sopranen håller tonen. Längre än någon kan andas. Den sjunker, långsamt.)',tutti:'(hela orkestern stämmer, på ett A som inte stämmer. Sedan slutar alla samtidigt.)',clap:'(någon applåderar i den tomma salongen. Långsamt. Tretton gånger.)'};
export async function createOperaScene(ctx,dest){const [sop,tun]=await Promise.all([renderSoprano(),renderTuning()]);
  return makeScene(ctx,dest,{beds:{sop,tun},places:OPERA_PLACES,ir:makeIR(ctx,5.5,.9,.3),hp:90,boost:2.3,ev:S=>({
    hold(t=ctx.currentTime){duck(S.L.sop.g.gain,t,.3,9,2,S.lv('sop'));sing(ctx,S.C.in,t+.3,8.5,midi(77),.14,.93);return 11;},
    tutti(t=ctx.currentTime){const g=S.L.tun.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(1.2,t+3);g.setValueAtTime(1.2,t+4.5);g.linearRampToValueAtTime(0,t+4.53);g.setValueAtTime(0,t+9);g.linearRampToValueAtTime(S.lv('tun'),t+12);
      duck(S.L.sop.g.gain,t+4.5,.03,4.5,3,S.lv('sop'));return 12;},
    clap(t=ctx.currentTime){duck(S.L.sop.g.gain,t,.5,13*.9+2,2,S.lv('sop'));for(let i=0;i<13;i++){const tt=t+.8+i*.9,n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,.2);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=1.3;const g=ctx.createGain();n.connect(bp);bp.connect(g);g.connect(S.C.in);
      g.gain.setValueAtTime(.6,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.06);n.start(tt);n.stop(tt+.08);}return 15;}})});}

// ---- Stadshotellet: en ostämd flygel i den tomma balsalen, en långsam vals i a-moll ----
function piano(ctx,dst,t,f,vol=.12,dur=2.5){for(const det of [-7,0,6]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=f;o.detune.value=det+(Math.random()-.5)*4;
  const h=ctx.createOscillator(),hg=ctx.createGain();h.frequency.value=f*2.01;h.connect(hg);hg.connect(g);hg.gain.setValueAtTime(.4,t);hg.gain.exponentialRampToValueAtTime(.01,t+.6);
  o.connect(g);g.connect(dst);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol/3,t+.004);g.gain.exponentialRampToValueAtTime(vol/9,t+.4);g.gain.exponentialRampToValueAtTime(.0003,t+dur);o.start(t);h.start(t);o.stop(t+dur+.05);h.stop(t+dur+.05);}}
const WALTZ=[[45,[57,60,64],76],[40,[56,59,62],74],[45,[57,60,64],72],[38,[57,62,65],77],[40,[56,59,62],76],[45,[57,60,64],72],[41,[57,60,65],74],[40,[56,59,64],71]];
export function renderWaltz(){const B=.72;return offline(WALTZ.length*3*B+2.5,(ctx,dst)=>{WALTZ.forEach(([b,ch,m],i)=>{const t=i*3*B;piano(ctx,dst,t,midi(b),.16,2.2);
  for(const k of [1,2])for(const n of ch)piano(ctx,dst,t+k*B,midi(n),.06,1);piano(ctx,dst,t+.02,midi(m),.13,3*B+.6);if(i%2)piano(ctx,dst,t+2*B,midi(m-(i%4===1?2:1)),.09,1.2);});});}
export const HOTEL_PLACES={stadshotellet:{waltz:.75,lp:1300,wet:.5},kung_vast:{waltz:.18,lp:500,wet:.45},residenset:{waltz:.12,lp:420,wet:.45}};
export const HOTEL_SAY={stuck:'(i balsalen fastnar en tangent. Samma ton, om och om igen. Tretton gånger.)',lid:'(flygelns lock slår igen. Det ekar länge i den tomma salen.)',dance:'(steg på parkettgolvet: ett, två, tre. Ett par som dansar, utan musik.)'};
export async function createHotelScene(ctx,dest){const waltz=await renderWaltz();
  return makeScene(ctx,dest,{beds:{waltz},places:HOTEL_PLACES,ir:makeIR(ctx,3.2,1.6,.3),hp:90,boost:1.5,ev:S=>({
    stuck(t=ctx.currentTime){duck(S.L.waltz.g.gain,t,.05,13*.55+2,3,S.lv('waltz'));for(let i=0;i<13;i++)piano(ctx,S.C.in,t+.2+i*.55,midi(i===12?63:64),.2,1.2);return 13*.55+5;},
    lid(t=ctx.currentTime){duck(S.L.waltz.g.gain,t,.02,7,3,S.lv('waltz'));const n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,.5);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;const g=ctx.createGain();n.connect(lp);lp.connect(g);g.connect(S.C.in);g.gain.setValueAtTime(1.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);n.start(t);n.stop(t+.4);
      for(const f of [41,48,53,57])piano(ctx,S.C.in,t+.01,midi(f),.12,3.5);return 10;},
    dance(t=ctx.currentTime){duck(S.L.waltz.g.gain,t,.6,8,2.5,S.lv('waltz'));for(let i=0;i<12;i++){const tt=t+1+i*.62,n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,.15);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=i%3?900:600;bp.Q.value=2;const g=ctx.createGain();n.connect(bp);bp.connect(g);g.connect(S.C.in);
      g.gain.setValueAtTime(i%3?.25:.45,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.09);n.start(tt);n.stop(tt+.1);}return 11;}})});}

// ---- Residenset: en speldosa i fönstret där handen syns ----
function tine(ctx,dst,t,f,vol=.1){for(const [r,a,d] of [[1,1,1.6],[3.9,.35,.35],[9.3,.12,.12]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*r;o.connect(g);g.connect(dst);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.003);g.gain.exponentialRampToValueAtTime(.0002,t+d);o.start(t);o.stop(t+d+.02);}}
const BOX=[[0,79],[.5,76],[1,72],[1.5,76],[2,74],[2.5,71],[3,67],[4,79],[4.5,77],[5,76],[5.5,72],[6,74],[7,72],[8,79],[8.5,76],[9,72],[9.5,71],[10,72],[10.5,76],[11,74],[12,79],[13,78],[14,79]];
export function renderMusicBox(){return offline(16,(ctx,dst)=>{for(const [b,n] of BOX)tine(ctx,dst,.2+b*.55,midi(n),.1);for(let i=0;i<8;i++)tine(ctx,dst,.2+i*2.2,midi(48+[0,7,5,7][i%4]),.05);});}
export const RES_PLACES={residenset:{box:.8,lp:2400,wet:.5},stadshotellet:{box:.1,lp:600,wet:.4},mall_ute:{box:.12,lp:700,wet:.45}};
export const RES_SAY={unwind:'(speldosan går långsammare och långsammare. Den stannar. Sedan dras den upp igen, klick för klick, av någon i fönstret.)',hum:'(ett barn nynnar med i melodin. Uppe i fönstret. Rösten är din.)'};
export async function createResScene(ctx,dest){const box=await renderMusicBox();
  return makeScene(ctx,dest,{beds:{box},places:RES_PLACES,ir:makeIR(ctx,2.2,2.2,.3),hp:200,boost:3.2,ev:S=>({
    unwind(t=ctx.currentTime){const r=S.L.box.s.playbackRate;r.cancelScheduledValues(t);r.setValueAtTime(1,t);r.linearRampToValueAtTime(.35,t+4);const g=S.L.box.g.gain;duck(g,t+3.5,.6,5,.2,S.lv('box'));r.setValueAtTime(1,t+8.5);
      for(let i=0;i<14;i++){const tt=t+5.5+i*.2,o=ctx.createOscillator(),gg=ctx.createGain();o.type='square';o.frequency.value=2400;o.connect(gg);gg.connect(S.C.in);gg.gain.setValueAtTime(.05,tt);gg.gain.exponentialRampToValueAtTime(.0005,tt+.02);o.start(tt);o.stop(tt+.03);}return 10;},
    hum(t=ctx.currentTime){[[0,1.1,79],[1.2,.5,76],[1.75,1.3,72]].forEach(([d,l,n])=>sing(ctx,S.C.in,t+d,l,midi(n-12),.05));return 4;}})});}

// ---- älven och udden: isen som "sjunger", vind och en mistlur över vattnet ----
function chirp(ctx,dst,t,vol=.1){const o=ctx.createOscillator(),g=ctx.createGain();const f0=2500+Math.random()*3500;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(180+Math.random()*200,t+.35+Math.random()*.25);
  o.connect(g);g.connect(dst);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+.55);o.start(t);o.stop(t+.6);}
export function renderIce(sec=26){return offline(sec,(ctx,dst)=>{const n=ctx.createBufferSource();n.buffer=noiseBuf(ctx,sec);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;const g=ctx.createGain();n.connect(lp);lp.connect(g);g.connect(dst);
  g.gain.setValueAtTime(.06,0);for(let t=0;t<sec;t+=2)g.gain.linearRampToValueAtTime(.03+Math.random()*.06,t+2);n.start(0);
  for(let i=0;i<9;i++){const t=Math.random()*(sec-1),p=ctx.createStereoPanner();p.pan.value=Math.random()*1.8-.9;p.connect(dst);chirp(ctx,p,t,.04+Math.random()*.05);}});}
export const RIVER_PLACES={alven:{ice:.6,lp:5000,wet:.5},bro_start:{ice:.5,lp:5000,wet:.5},bro_mitt:{ice:.7,lp:5000,wet:.55},strand:{ice:.8,lp:6000,wet:.55},park0:{ice:.4,lp:3000,wet:.5},park1:{ice:.45,lp:3500,wet:.5},park2:{ice:.65,lp:5000,wet:.55},udden:{ice:1,lp:7000,wet:.65},sandgrund:{ice:.25,lp:2500,wet:.45},museum:{ice:.3,lp:2500,wet:.45}};
export const RIVER_SAY={boom:'(isen brister långt ute på älven. Sprickan sjunger hela vägen fram till dina fötter.)',horn:'(en mistlur ute på vattnet. Ingen båt syns.)',call:'(någon ropar från andra stranden. Ett namn. Ditt.)'};
export async function createRiverScene(ctx,dest){const ice=await renderIce();
  return makeScene(ctx,dest,{beds:{ice},places:RIVER_PLACES,ir:makeIR(ctx,5,.85,.3),hp:90,boost:.75,ev:S=>({
    boom(t=ctx.currentTime){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(28,t+1.2);o.connect(g);g.connect(S.C.in);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+1.4);o.start(t);o.stop(t+1.5);
      for(let i=0;i<16;i++){const p=ctx.createStereoPanner();p.pan.value=-.9+i/8;p.connect(S.C.in);chirp(ctx,p,t+.1+i*.11+Math.random()*.05,.09-i*.004);}return 4;},
    horn(t=ctx.currentTime){for(const d of [0,3.4]){const g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=480;lp.connect(g);g.connect(S.C.in);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.16,t+d+.4);g.gain.setValueAtTime(.16,t+d+2.2);g.gain.linearRampToValueAtTime(0,t+d+2.8);
      for(const f of [92,138.5]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start(t+d);o.stop(t+d+2.9);}}return 8;},
    call(t=ctx.currentTime){const p=ctx.createStereoPanner();p.pan.value=Math.random()<.5?-.7:.7;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;p.connect(lp);lp.connect(S.C.in);
      sing(ctx,p,t,.45,midi(67),.07);sing(ctx,p,t+.5,.9,midi(64),.07,.97);return 4;}})});}
