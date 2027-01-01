import {attachChallenge} from './utmaning.mjs?v=220';
import {followVisibility} from './reseljud.mjs?v=22';
// Nattlinje 6. Du sitter på förarplatsen i den övergivna bussen. Gasen har fastnat. Det är kolsvart.
// Det enda du ser är en smal strimma packad snö i lyktorna (ett fotografi ur spelets egna bilder) och snön som far mot rutan.
// Resan är kort och går fort. Det kommer en rad saker emot dig ur mörkret, tätare och tätare, och varje sak kräver en undanmanöver:
//   Mötet     två strålkastare i din egen fil och ett signalhorn. Väj åt andra hållet.
//   Skuggan   mörkret från torget står mitt i ljuset. Väj åt något håll.
//   Isen      bussen kastar åt sidan. Styr emot. Rör inte bromsen.
//   Smällen   något slår i vindrutan och ratten rycker. Håll dig kvar på vägen.
//   Slutet    vägen tar slut. Det går inte att väja.
// Missar du en enda är det över. Klarar du alla tar vägen slut ändå. Hur det än går vaknar du utanför bussen, där du klev på.
// Ljudet är halva resan: motorn, pulsen som stiger, signalhornet, däcken, skriken, andningen alldeles intill örat. Spela med hörlurar.
// Styrning: A/D eller pilarna styr, S eller pil ner bromsar, Esc kliver av. Handkontroll: vänster spak styr, vänster avtryckare
// eller A bromsar, B kliver av. Pekskärm: dra i sidled för att styra, ett andra finger bromsar.
// startBuss({muted,touch}) svarar med ett löfte: {result:'krock'|'diket'|'slutet'|'klev'|'framme', why, got, dist}.

const CAMH=2.3,CAMD=1.25,RW=3.1;
const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});

// Ellens färd (mode:'ellen'): samma mörker, men lugnare, och hon ska stanna. Hans telefon lyser till i snön längs vägen, sex gånger.
const E_POS=[230,500,780,1060,1340,1620],E_END=1850;

export async function startBuss(o={}){const EL=o.mode==='ellen';
  const mark=await load('img/buss/mark.jpg');
  return new Promise(done=>{
  const cv=document.createElement('canvas'),g=cv.getContext('2d');
  const box=document.createElement('div');box.id='buss';box.innerHTML='<p id="bussSub"></p><p id="bussKeys"></p><button id="bussOff" type="button">Kliv av</button>';box.prepend(cv);document.body.append(box);
  const sub=box.querySelector('#bussSub'),keys=box.querySelector('#bussKeys');
  keys.textContent=EL?(o.touch?'Dra i sidled för att styra · ett andra finger bromsar · stanna där det lyser':'A D styr · S bromsar · stanna där det lyser · Esc kliv av'):o.touch?'Dra i sidled för att styra · släpp aldrig':'A D styr · håll i ratten · Esc kliv av';
  let W=0,H=0,dpr=1;const fit=()=>{dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(dpr,0,0,dpr,0,0);};fit();addEventListener('resize',fit);
  const st={z:0,x:0,vx:0,v:EL?8:14,steer:0,t:0,fade:1,fadeT:0,over:null,why:'',said:{},shake:0,flash:0,dark:0,endT:0,ice:0,iceDir:1,lock:0,hold:0,
    ev:null,evN:0,next:5.5,glare:0,fear:0,wall:0,got:0,ei:0,glows:[],squeeze:0};
  // ordningen på det som kommer: slumpad för varje resa, men alltid ett möte först och alltid vägens slut sist
  const ORD=(()=>{const a=['skugga','is','mote','small','mote','skugga'];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return ['mote',...a.slice(0,4+Math.floor(Math.random()*2)),'slut'];})();
  const K={};let touchX=null,touches=0,raf=0,last=performance.now(),subT=0;

  // ---------- ljudet ----------
  let ac=null,eng=null,engG=null,mast=null,scrG=null,scrF=null,scrO=null,scrP=null,windG=null,droneG=null,buf=null;
  try{ac=new (window.AudioContext||window.webkitAudioContext)();
    const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.2;lim.connect(ac.destination);
    mast=ac.createGain();mast.gain.value=o.muted?0:(EL?.6:1.15);mast.connect(lim);
    const len=ac.sampleRate*2;buf=ac.createBuffer(1,len,ac.sampleRate);{const a=buf.getChannelData(0);for(let i=0;i<len;i++)a[i]=Math.random()*2-1;}
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;engG=ac.createGain();engG.gain.value=0;lp.connect(engG);engG.connect(mast);
    eng=[38,57,76.5].map((f,i)=>{const os=ac.createOscillator();os.type=i?'sawtooth':'square';os.frequency.value=f;const q=ac.createGain();q.gain.value=[.5,.3,.16][i];os.connect(q);q.connect(lp);os.start();return os;});
    engG.gain.setTargetAtTime(.55,ac.currentTime,.6);
    // däcken som skriker
    scrG=ac.createGain();scrG.gain.value=0;scrP=ac.createStereoPanner?ac.createStereoPanner():null;if(scrP){scrG.connect(scrP);scrP.connect(mast);}else scrG.connect(mast);
    {const nz=ac.createBufferSource();nz.buffer=buf;nz.loop=true;scrF=ac.createBiquadFilter();scrF.type='bandpass';scrF.frequency.value=2300;scrF.Q.value=14;nz.connect(scrF);scrF.connect(scrG);nz.start();
      scrO=ac.createOscillator();scrO.type='sawtooth';scrO.frequency.value=1150;const og=ac.createGain();og.gain.value=.13;const of=ac.createBiquadFilter();of.type='bandpass';of.frequency.value=1500;of.Q.value=5;scrO.connect(of);of.connect(og);og.connect(scrG);scrO.start();}
    // vinden mot rutan, och ett lågt muller under allt som stiger med rädslan
    {windG=ac.createGain();windG.gain.value=0;const wn=ac.createBufferSource();wn.buffer=buf;wn.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=420;wn.connect(wf);wf.connect(windG);windG.connect(mast);wn.start();
      droneG=ac.createGain();droneG.gain.value=0;for(const f of [41,43.5,61.7]){const os=ac.createOscillator();os.type='sine';os.frequency.value=f;os.connect(droneG);os.start();}droneG.connect(mast);}
  }catch{}
  const detachSound=followVisibility(ac);
  const T=()=>ac.currentTime;
  const out=pan=>{if(!pan||!ac.createStereoPanner)return mast;const p=ac.createStereoPanner();p.pan.value=pan;p.connect(mast);return p;};
  const tone=(f,d,v=.2,type='sine',f2,pan=0)=>{if(!ac)return;const t=T(),os=ac.createOscillator(),q=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.linearRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(out(pan));os.start(t);os.stop(t+d+.05);};
  const hiss=(d,v=.2,f=1200,pan=0,Q=1)=>{if(!ac)return;const n=ac.createBufferSource();n.buffer=buf;n.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=Q;const q=ac.createGain(),t=T();q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(bp);bp.connect(q);q.connect(out(pan));n.start(t,Math.random());n.stop(t+d+.05);};
  // pulsen: två dova slag, fortare ju räddare du är
  let beatT=0;const beat=()=>{if(!ac)return;for(const [dt,v] of [[0,.5],[.16,.32]]){const t=T()+dt,os=ac.createOscillator(),q=ac.createGain();os.frequency.setValueAtTime(62,t);os.frequency.exponentialRampToValueAtTime(34,t+.16);q.gain.setValueAtTime(v*(.5+.7*st.fear),t);q.gain.exponentialRampToValueAtTime(.001,t+.22);os.connect(q);q.connect(mast);os.start(t);os.stop(t+.25);}};
  // signalhornet: två sågtoner som faller i tonhöjd när det far förbi
  let horn=null;const hornOn=pan=>{if(!ac)return;const t=T(),q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.5,t+.08);const p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){p.pan.value=pan;q.connect(p);p.connect(mast);}else q.connect(mast);
    const os=[392,494].map(f=>{const x=ac.createOscillator();x.type='sawtooth';x.frequency.value=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;x.connect(lp);lp.connect(q);x.start(t);return x;});horn={q,os,p};};
  const hornOff=()=>{if(!horn)return;const t=T();for(const x of horn.os){x.frequency.cancelScheduledValues(t);x.frequency.setTargetAtTime(x.frequency.value*.8,t,.12);x.stop(t+.9);}horn.q.gain.cancelScheduledValues(t);horn.q.gain.setTargetAtTime(0,t+.05,.18);if(horn.p)horn.p.pan.setTargetAtTime(-horn.p.pan.value,t,.1);horn=null;};
  // skriet: en röst som inte är en röst, med eko
  const skri=(pan=0,vol=.3,dur=3.2)=>{if(!ac)return;const t=T(),q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vol,t+.12);q.gain.setValueAtTime(vol,t+dur*.45);q.gain.exponentialRampToValueAtTime(.001,t+dur);const p=out(pan);q.connect(p);
    const dl=ac.createDelay(1);dl.delayTime.value=.27;const fb=ac.createGain();fb.gain.value=.45;q.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(p);
    for(const [mul,fq,Q] of [[1,1150,7],[1.007,2700,9],[.5,820,5],[2.01,3400,12]]){const os=ac.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(600*mul,t);os.frequency.linearRampToValueAtTime(1080*mul,t+dur*.16);os.frequency.linearRampToValueAtTime(990*mul,t+dur*.5);os.frequency.exponentialRampToValueAtTime(360*mul,t+dur);
      const lf=ac.createOscillator();lf.frequency.value=6.8;const lg=ac.createGain();lg.gain.value=16*mul;lf.connect(lg);lg.connect(os.frequency);lf.start(t);lf.stop(t+dur);
      const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=fq;bf.Q.value=Q;os.connect(bf);bf.connect(q);os.start(t);os.stop(t+dur);}};
  // andningen alldeles intill örat
  const andas=(pan,vol=.3)=>{if(!ac)return;const t=T(),n=ac.createBufferSource();n.buffer=buf;n.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(700,t);bp.frequency.linearRampToValueAtTime(1500,t+.9);bp.frequency.linearRampToValueAtTime(500,t+2.1);bp.Q.value=1.2;
    const q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vol,t+.7);q.gain.linearRampToValueAtTime(.02,t+1.1);q.gain.linearRampToValueAtTime(vol*.8,t+1.8);q.gain.exponentialRampToValueAtTime(.001,t+2.6);n.connect(bp);bp.connect(q);q.connect(out(pan));n.start(t);n.stop(t+2.7);};
  // tre slag i plåten bakom dig
  const knack=(pan=0)=>{for(let i=0;i<3;i++)setTimeout(()=>{tone(95,.22,.6,'sine',48,pan);hiss(.06,.35,900,pan);},i*230);};
  const smallLjud=()=>{tone(70,.9,.9,'square',30);tone(160,.2,.7,'sawtooth',45);hiss(.5,.9,300);hiss(.22,.7,5200,0,2);setTimeout(()=>hiss(1.4,.4,3800,0,2),70);setTimeout(()=>hiss(.8,.25,7000,0,3),230);};
  const say=(txt,sec=5)=>{sub.textContent=txt;sub.classList.add('in');subT=sec;if(/«/.test(txt))hiss(1.2,.2,1800,0,3);};

  // ---------- styrning ----------
  const kd=e=>{if(session.paused||e.code==="KeyP")return;const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();finish('klev');return;}K[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();e.stopPropagation();};
  const ku=e=>{K[e.key.toLowerCase()]=false;e.stopPropagation();};
  addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const pd=e=>{if(e.target.id==='bussOff'||e.pointerType==='mouse')return;e.preventDefault();touches++;if(touches===1)touchX=e.clientX;};
  const pm=e=>{if(e.pointerType!=='mouse'&&touchX!=null&&touches===1)touchX=e.clientX;};
  const pu=e=>{if(e.pointerType==='mouse')return;touches=Math.max(0,touches-1);if(!touches)touchX=null;};
  box.addEventListener('pointerdown',pd);box.addEventListener('pointermove',pm);box.addEventListener('pointerup',pu);box.addEventListener('pointercancel',pu);box.addEventListener('contextmenu',e=>e.preventDefault());
  box.querySelector('#bussOff').addEventListener('click',()=>finish('klev'));
  function input(){let brk=K.s||K.arrowdown||K[' ']?1:0,sx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0);
    const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);
    if(gp){const ax=gp.axes[0]||0;if(Math.abs(ax)>.12)sx=ax;brk=Math.max(brk,(gp.buttons[6]?.value||0)>.4?1:0,gp.buttons[0]?.pressed?1:0);if(gp.buttons[1]?.pressed&&st.t>1.5)finish('klev');}
    if(touchX!=null){sx=clamp((touchX-W/2)/(W*.28),-1,1);if(touches>=2)brk=1;}
    return {brk,sx};}
  function finish(r,why=''){if(st.over)return;st.over=r;st.why=why;st.endT=r==='klev'?.9:5.4;hornOff();
    if(scrG)scrG.gain.setTargetAtTime(0,T(),.05);if(droneG)droneG.gain.setTargetAtTime(0,T(),.3);
    if(r==='klev'){st.fadeT=1;return;}
    if(r==='framme'){st.fadeT=1;say('Lyktorna på Järnvägsgatan kommer emot dig ur mörkret. Bussen stannar av sig själv.',5);return;}
    // katastrofen: vitt, sedan svart, sedan bara det som ringer i öronen
    st.dark=9;st.shake=1;st.flash=1;smallLjud();if(engG)engG.gain.setTargetAtTime(0,T()+.25,.05);
    setTimeout(()=>{tone(4100,3.6,.12,'sine');tone(4160,3.6,.07,'sine');},350);
    setTimeout(()=>say(r==='slutet'?'Vägen tar slut. Det finns ingen skylt. Det finns ingenting.':why==='mote'?'Lyktorna fyller hela rutan. Du hinner tänka att ingen sitter bakom dem.':why==='skugga'?'Det stod kvar. Du körde rakt in i det, och det var inte luft.':why==='is'?'Hjulen släpper. Bussen glider, långsamt och tyst, ut i det svarta.':'Kanten ger efter under hjulen. Sedan finns ingen väg.',4.4),900);}
  function close(){session.close();detachSound();cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('resize',fit);try{mast.gain.setTargetAtTime(0,T(),.15);setTimeout(()=>ac&&ac.close(),700);}catch{}box.remove();done({result:st.over,why:st.why,got:st.got,dist:Math.round(st.z)});}

  // ---------- Ellens färd ----------
  function stepEllen(dt,I){
    const tgt=I.brk?0:10.5;st.v+=(tgt-st.v)*Math.min(1,dt*(tgt<st.v?1.9:.5));
    st.steer+=(I.sx-st.steer)*Math.min(1,dt*6);st.x+=st.steer*(3.4+st.v*.16)*dt;if(Math.abs(st.x)>RW){st.x=clamp(st.x,-RW-.3,RW+.3);st.shake=Math.max(st.shake,.4);}
    st.z+=st.v*dt;
    if(st.t>1.5&&!st.said.a){st.said.a=1;say('Bussen vet vart den ska. Det är du som bestämmer var den stannar.',6);}
    if(st.z>110&&!st.said.b){st.said.b=1;say('Hans telefon lyser till i snön, långt fram. Stanna där det lyser. Kör inte förbi.',6);}
    while(st.ei<E_POS.length&&st.z>E_POS[st.ei]-70){st.glows.push({z:E_POS[st.ei],x:(rnd(st.ei,3)-.5)*3});st.ei++;tone(1320,.12,.05);setTimeout(()=>tone(1320,.12,.05),180);}
    for(const ob of st.glows){const d=ob.z-st.z;if(ob.done){if(ob.got)ob.fade=Math.min(1,(ob.fade||0)+dt*.45);continue;}
      if(st.v<.9&&d>1.5&&d<16){ob.done=1;ob.got=1;st.got++;tone(660,.9,.14);setTimeout(()=>tone(880,1.4,.12),300);say((o.rader&&o.rader[st.got-1])||'En rad till.',7.5);}
      else if(d<1){ob.done=1;hiss(.4,.2,900);say('Du körde förbi. Den raden är fortfarande tom.',5.5);}}
    st.glows=st.glows.filter(ob=>ob.z-st.z>-2&&!(ob.fade>=1));
    if(st.z>=E_END)finish('framme');}

  // ---------- Robins färd: en rad undanmanövrar ----------
  function nextEvent(){const ty=ORD[st.evN++];if(!ty)return;const e={ty,t:0};st.ev=e;
    if(ty==='mote'){e.lane=Math.random()<.5?-1:1;e.x=e.lane*1.55;e.d=150;e.cs=st.v+26;hornOn(e.lane*.75);if(!st.said.m){st.said.m=1;say('Lyktor. I din fil.',2.6);}}
    else if(ty==='skugga'){e.x=clamp(st.x,-1.2,1.2);e.d=58;skri(Math.random()<.5?-.8:.8,.34,2.6);}
    else if(ty==='is'){e.dur=2.3;st.iceDir=Math.random()<.5?-1:1;hiss(.5,.3,3200,st.iceDir*.7,4);if(!st.said.i){st.said.i=1;say('Is. Styr emot. Rör inte bromsen.',2.6);}}
    else if(ty==='small'){e.dur=1.9;e.dir=Math.random()<.5?-1:1;tone(110,.35,.95,'square',40);hiss(.3,.9,1800,e.dir*.6,1);st.flash=.6;st.shake=1;st.vx+=e.dir*8.5;setTimeout(()=>andas(-e.dir*.95,.5),350);if(!st.said.s){st.said.s=1;say('Något slog i rutan. Det sitter kvar.',2.8);}}
    else if(ty==='slut'){e.d=95;say('«Sexan. Vägen tar slut. BROMSA.»',3);skri(0,.4,3.4);}}
  function stepRobin(dt,I){
    st.fear=clamp(st.evN/ORD.length+(st.ev?.25:0),0,1);
    const base=14+12*clamp(st.t/55,0,1);st.v+=(base*(I.brk&&!st.ice?.82:1)-st.v)*Math.min(1,dt*.7);
    if(I.brk)st.hold+=dt;else st.hold=0;
    const ice=st.ev&&st.ev.ty==='is'?1:0;st.ice+=(ice-st.ice)*Math.min(1,dt*7);
    if(ice&&I.brk&&st.hold>.25)st.lock=Math.min(1,st.lock+dt*3.2);else st.lock=Math.max(0,st.lock-dt*2);
    const grip=ice?.45*(1-st.lock):1;st.steer+=(I.sx-st.steer)*Math.min(1,dt*7);
    const want=st.steer*(4.2+st.v*.2)*grip+(ice?st.iceDir*(3.1+st.lock*8):0);
    st.vx+=(want-st.vx)*Math.min(1,dt*(ice?2.2:7));st.x+=st.vx*dt;st.z+=st.v*dt;
    const edge=Math.abs(st.x)/RW;
    if(edge>.8){st.shake=Math.max(st.shake,(edge-.8)*2.4);if(Math.random()<dt*12)hiss(.14,.3,280,Math.sign(st.x)*.9);}
    if(edge>1.2){finish('diket',ice||st.lock>.3?'is':'kant');return;}
    // det som händer nu
    const e=st.ev;
    if(e){e.t+=dt;
      if(e.ty==='mote'){e.d-=e.cs*dt;st.glare=clamp(1-e.d/150,0,1);if(horn&&horn.p)horn.p.pan.value=clamp((e.x-st.x)/2.2,-1,1);
        if(e.d<3){if(Math.abs(e.x-st.x)<2.35){finish('krock','mote');return;}hornOff();hiss(.5,.7,700,Math.sign(e.x-st.x)*.9);st.shake=.7;st.glare=0;st.ev=null;st.next=lerp(3.4,1.5,st.fear);}}
      else if(e.ty==='skugga'){e.d-=st.v*dt;if(e.d<2.2){if(Math.abs(e.x-st.x)<1.55){finish('krock','skugga');return;}andas(Math.sign(e.x-st.x)*.95,.55);st.ev=null;st.next=lerp(3.2,1.4,st.fear);}}
      else if(e.ty==='is'){if(e.t>e.dur){st.ev=null;st.next=lerp(3,1.5,st.fear);}}
      else if(e.ty==='small'){if(e.t>e.dur){st.ev=null;st.next=lerp(2.8,1.3,st.fear);}}
      else if(e.ty==='slut'){e.d-=st.v*dt;st.wall=clamp(1-e.d/95,0,1);if(Math.random()<dt*5)tone(880,.08,.12,'square');if(e.d<=0){finish('slutet');return;}}}
    else{st.next-=dt;if(st.next<=0)nextEvent();
      // mellan sakerna: konstigheter i mörkret
      if(Math.random()<dt*.16){const r=Math.random();if(r<.3)knack((Math.random()-.5)*1.2);else if(r<.6)andas(Math.random()<.5?-.95:.95,.4);else if(r<.8)skri((Math.random()-.5)*1.8,.12,2.4);else hiss(.6,.3,2200,0,6);}}
    // inledning
    if(st.t>.6&&!st.said.a){st.said.a=1;say('Gasen sitter fast. Håll i ratten.',3.2);}
    // ljudet som följer med hela vägen
    beatT-=dt;if(beatT<=0){beatT=lerp(.95,.36,st.fear);beat();}
    const slip=clamp(st.lock*1.1+(ice?Math.abs(st.vx)/5+.3:0)+(edge>1?.6:0)+(I.brk?.25:0),0,1);
    if(scrG){const t=T();scrG.gain.setTargetAtTime(slip*.55,t,.04);scrF.frequency.setTargetAtTime(1900+st.v*55+Math.sin(st.t*31)*160,t,.04);scrO.frequency.setTargetAtTime(950+st.v*24+Math.sin(st.t*23)*60,t,.04);if(scrP)scrP.pan.setTargetAtTime(clamp(st.vx/4,-.8,.8),t,.1);
      windG.gain.setTargetAtTime(.1+st.v*.012,t,.3);droneG.gain.setTargetAtTime(.06+.2*st.fear,t,.5);}
    st.squeeze+=(st.fear-st.squeeze)*Math.min(1,dt*.6);}

  function step(dt){const I=input();st.t+=dt;
    if(!st.over){if(EL)stepEllen(dt,I);else stepRobin(dt,I);}
    else{st.v=Math.max(0,st.v-dt*14);st.z+=st.v*dt;st.endT-=dt;if(st.endT<=0){close();return false;}}
    st.shake=Math.max(0,st.shake-dt*2.2);st.flash=Math.max(0,st.flash-dt*(st.over?1.6:5));if(!st.over||st.over==='framme'||st.over==='klev')st.dark=Math.max(0,st.dark-dt);
    st.fade+=(st.fadeT-st.fade)*Math.min(1,dt*(st.over?.7:1.6));
    if(subT>0){subT-=dt;if(subT<=0)sub.classList.remove('in');}
    if(eng){const f=34+st.v*3.1;eng[0].frequency.value=f;eng[1].frequency.value=f*1.5;eng[2].frequency.value=f*2.02;}
    return true;}

  // ---------- bilden ----------
  function draw(){const sh=st.shake+(EL?0:.06+.1*st.fear),jx=(Math.random()-.5)*16*sh,jy=(Math.random()-.5)*11*sh,hor=H*.42+jy,k=H*.95,cx=W/2+jx;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
    const lightK=clamp(1-st.dark*1.6,0,1),yAt=z=>hor+CAMD/Math.max(.6,z)*CAMH*k,sq=EL?0:st.squeeze;
    // det lyktorna når: packad snö med hjulspår, som rusar emot dig
    if(mark&&lightK>0){const bw=Math.max(W*1.1,H*1.7),bh=bw*mark.height/mark.width,by=H*.8-bh+jy,f=(st.z/14)%1;
      for(const p of [f,(f+.5)%1]){const sc=1+p*.9,a=1-Math.abs(2*p-1),w=bw*sc,h=bh*sc,ox=cx-st.x*W*.05-st.steer*W*.025;g.globalAlpha=a*lightK*(EL?.95:.8);g.drawImage(mark,ox-w/2,hor+(by-hor)*sc,w,h);}
      g.globalAlpha=1;}
    // isen: marken blir svart och blank under dig
    if(st.ice>.02){const a=st.ice*lightK,gr=g.createLinearGradient(0,hor,0,H*.86);gr.addColorStop(0,`rgba(1,3,7,${.5*a})`);gr.addColorStop(1,`rgba(1,3,7,${.9*a})`);g.fillStyle=gr;g.fillRect(0,hor,W,H*.5);
      g.save();g.translate(cx+st.iceDir*W*.04,H*.74);g.scale(W*.16,H*.12);const s2=g.createRadialGradient(0,0,0,0,0,1);s2.addColorStop(0,`rgba(170,190,220,${.16*a})`);s2.addColorStop(1,'rgba(170,190,220,0)');g.fillStyle=s2;g.fillRect(-1,-1,2,2);g.restore();}
    // Ellen: hans telefon som lyser i snön
    for(const ob of st.glows){const z=ob.z-st.z;if(z<.7)continue;const s=CAMD/z,X=cx+s*(ob.x-st.x)*k,Y=yAt(z),r=Math.max(10,s*2.4*k),a=clamp(1.1*Math.exp(-z/26)+.12,0,1)*(1-(ob.fade||0))*(.75+.25*Math.sin(st.t*5));
      g.save();g.translate(X,Y);g.scale(1,.38);const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(190,215,255,${a})`);gr.addColorStop(.25,`rgba(150,185,245,${a*.55})`);gr.addColorStop(1,'rgba(120,160,240,0)');g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.restore();}
    const e=st.ev;
    // mörkret som står i ljuset: det har ingen kontur, det tar bara bort det som lyser
    if(e&&e.ty==='skugga'){const z=Math.max(1.2,e.d),s=CAMD/z,X=cx+s*(e.x-st.x)*k,Y=yAt(z),h=3.3*s*k,w=.95*s*k,a=clamp(1.25-z/44,0,.98);
      for(let j=0;j<8;j++){const ox=Math.sin(st.t*1.3+j*2.1)*w*.45,cy=Y-h*(.05+j*.14),r=w*(2-j*.15),gr=g.createRadialGradient(X+ox,cy,0,X+ox,cy,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(.55,`rgba(0,0,0,${a*.85})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(X+ox-r,cy-r,r*2,r*2);}}
    // vägens slut: ljuset har inget att falla på
    if(e&&e.ty==='slut'){const y=yAt(Math.max(.7,e.d));g.fillStyle='#000';g.fillRect(0,0,W,Math.min(H*.86,y));const q=g.createLinearGradient(0,y,0,y+H*.05);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,y,W,H*.05);}
    // snön i ljuset
    g.lineCap='round';for(let j=0;j<240;j++){const zz=((rnd(j,1)*46-st.z-st.t*3)%46+46)%46+1.1,s=CAMD/zz,fx=(rnd(j,2)-.5)*22+Math.sin(st.t*.6+j)*.4,fy=((rnd(j,3)*6-st.t*(1.1+rnd(j,4)))%6+6)%6-1.6,X=cx+s*(fx-st.x*.3)*k,Y=hor-s*(fy-CAMH+1.1)*k,b=clamp(1.6*Math.exp(-zz/13),0,1)*lightK;if(Y<0||Y>H*.86||b<.04)continue;
      const len=clamp(st.v*.032*s*k,0,46),ax=X-cx,ay=Y-hor,nn=Math.hypot(ax,ay)||1;g.strokeStyle=`rgba(236,238,244,${b*.75})`;g.lineWidth=clamp(.018*s*k,.7,2.8);g.beginPath();g.moveTo(X,Y);g.lineTo(X+ax/nn*len,Y+ay/nn*len+1);g.stroke();}
    // mörkret runt om: ju räddare du är, desto smalare blir strimman du ser
    g.save();g.translate(cx,H*.86);g.scale(1-.34*sq,.8-.12*sq);const cone=g.createRadialGradient(0,0,H*(.1-.04*sq),0,0,Math.max(W*.5,H*.85));cone.addColorStop(0,'rgba(0,0,0,0)');cone.addColorStop(.42,'rgba(0,0,0,.4)');cone.addColorStop(.76,'rgba(0,0,0,.95)');cone.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=cone;g.fillRect(-W*2,-H*2,W*4,H*3);g.restore();
    // mötet: två strålkastare som växer tills de fyller rutan
    if(e&&e.ty==='mote'&&lightK>0){const z=Math.max(2.5,e.d),s=CAMD/z,Y=hor+s*(CAMH-1.1)*k,q=st.glare;g.globalCompositeOperation='lighter';
      for(const sd of [-1,1]){const X=cx+s*(e.x+sd*.95-st.x)*k,r=Math.max(5,s*k*(.42+q*1.5))*(1+.06*Math.sin(st.t*60+sd));
        // lyktan: en vit kärna och ett sken runt om
        let gr=g.createRadialGradient(X,Y,0,X,Y,r*2.6);gr.addColorStop(0,'rgba(255,253,244,1)');gr.addColorStop(.12,'rgba(255,248,226,.95)');gr.addColorStop(.34,`rgba(255,238,198,${.3+.25*q})`);gr.addColorStop(1,'rgba(255,230,180,0)');g.fillStyle=gr;g.fillRect(X-r*2.6,Y-r*2.6,r*5.2,r*5.2);
        // bländningen i rutan: ett mjukt, utdraget sken i sidled (ingen kant)
        g.save();g.translate(X,Y);g.scale(r*9,r*.5);gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,`rgba(255,246,224,${.22+.4*q})`);gr.addColorStop(.4,`rgba(255,240,210,${.08+.14*q})`);gr.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore();}
      g.globalCompositeOperation='source-over';if(q>.72){g.fillStyle=`rgba(255,248,230,${(q-.72)*2.4})`;g.fillRect(0,0,W,H);}}
    // instrumentbrädan: bara mörker och lysdioder. Taket och brädan kryper närmare.
    const dashY=H*(.84-.05*sq),topH=H*(.06+.07*sq);g.fillStyle='#000';g.fillRect(0,dashY,W,H-dashY);g.fillRect(0,0,W,topH);
    const fs=Math.max(13,H*.027);g.font=`600 ${fs}px ui-monospace,Consolas,monospace`;g.textBaseline='middle';
    g.textAlign='left';g.fillStyle='rgba(255,170,60,.8)';g.fillText('6   EJ I TRAFIK',W*.04,H*.035);
    g.fillText(String(Math.round(st.v*3.6)).padStart(2,'0')+' km/h',W*.08,H*.93);
    if(EL){g.fillStyle='rgba(255,170,60,.55)';g.fillText('RADER '+'▮'.repeat(st.got)+'▯'.repeat(6-st.got),W*.46,H*.93);}
    else{const blink=Math.sin(st.t*16)>0;g.fillStyle=st.lock>.25?(blink?'rgba(255,70,50,.95)':'rgba(120,30,24,.6)'):st.ice>.4?'rgba(140,190,255,.95)':'rgba(70,80,96,.35)';g.fillText(st.lock>.25?'HJULEN LÅSTA':'HALKA',W*.3,H*.93);
      if(e&&e.ty==='slut'){g.fillStyle=blink?'rgba(255,70,50,.95)':'rgba(120,30,24,.6)';g.textAlign='right';g.fillText('VÄGEN SLUT',W*.92,H*.93);}}
    // korn, smällen, mörkret
    g.fillStyle='rgba(255,255,255,.05)';for(let j=0;j<380;j++)g.fillRect(Math.random()*W,Math.random()*H,1.3,1.3);
    if(st.flash>0){g.fillStyle=`rgba(255,250,240,${Math.min(1,st.flash)})`;g.fillRect(0,0,W,H);}
    const blk=Math.max(clamp(st.fade,0,1),st.over&&st.over!=='klev'&&st.over!=='framme'?clamp(1-st.flash*1.1,0,1):0);
    if(blk>.01){g.fillStyle=`rgba(0,0,0,${blk})`;g.fillRect(0,0,W,H);}
  }
  const session=attachChallenge('buss',o,ac,elapsed=>{for(const k in K)K[k]=false;touches=0;touchX=null},()=>finish('klev'),()=>Math.round(st.z)+' m körda',()=>st.over);
  function loop(now){if(session.block()){last=now;raf=requestAnimationFrame(loop);return;}const dt=Math.min(.05,(now-last)/1000);last=now;if(step(dt)){draw();raf=requestAnimationFrame(loop);}}
  if(o.debug)window.BUSS={st,finish,K,ORD};
  raf=requestAnimationFrame(loop);
});}
