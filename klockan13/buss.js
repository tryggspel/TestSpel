// Nattlinje 6. Du sitter på förarplatsen i den övergivna bussen och kör ut ur staden, på en väg som inte finns på kartan.
// Det är totalt mörker. Det enda du ser är det lyktorna når: en bit packad snö framför bussen (ett fotografi ur spelets egna
// bilder) och snön som far mot rutan. Inget står på vägen. Det farliga är vägen själv:
//   Blankis: en mörk fläck i ljuset. Pumpa bromsen. Håller du den inne låser hjulen och bussen glider ner i diket.
//   Dimma: ljuset når bara någon meter, och vägen svänger. Följ den. Missar du kanten blir allt svart.
//   Vägens slut: den tar bara slut. Bromsa. Det räcker inte.
// Gasen har fastnat. Hur det än går vaknar du utanför bussen, där du klev på.
// Styrning: A/D eller pilarna styr, S eller pil ner bromsar, Esc kliver av. Handkontroll: vänster spak styr, vänster avtryckare
// eller A bromsar, B kliver av. Pekskärm: dra i sidled för att styra, ett andra finger bromsar.
// startBuss({muted,touch}) svarar med ett löfte: {result:'diket'|'slutet'|'klev'|'framme', why, got, dist}.

const CAMH=2.3,CAMD=1.25,RW=3.1,END=2350;
// sträckan: is = blankis [från, till], dim = dimma [från, till, täthet], kurvor = [från, till, styrka] (plus åt höger)
const IS=[[330,395],[1120,1200],[1900,1975]];
const DIM=[[560,960,.75],[1380,2080,.92]];
const KURVA=[[640,760,.55],[790,920,-.7],[1450,1560,-.8],[1600,1720,.95],[1760,1860,-.6],[1990,2070,.8]];
const LINES=[
  [12,'Motorn går redan. Sätet är varmt, som om någon nyss har rest sig.'],
  [130,'Gasen sitter fast. Bromsen tar, men bara en stund.'],
  [250,'Staden tar slut fortare än den borde. Lyktorna når några meter. Sedan finns ingenting.'],
  [300,'Det blänker svart på vägen framför dig. Pumpa bromsen. Håll den inte.'],
  [470,'Radion sprakar. «Sexan, kom. Sexan, du är sen. De står och väntar.»'],
  [560,'Dimman kommer rullande över vägen. Du ser motorhuven. Inte mycket mer.'],
  [630,'Vägen svänger. Du känner det i ratten innan du ser det.'],
  [1010,'Det luktar våt ull bakom dig. Du hör någon sätta sig.'],
  [1090,'Svart is igen. Längre den här gången.'],
  [1290,'«Sexan. Du har fler ombord än du har släppt på.»'],
  [1380,'Dimman igen, tätare. Någon bakom dig nynnar, en halv takt före radion.'],
  [1880,'Is under dimman. Du ser den inte. Du känner hur ratten blir lätt.'],
  [2120,'«Sexan. Vägen tar slut. Bromsa. Sexan, BROMSA.»'],
];
const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
const inSpan=(L,z)=>L.find(s=>z>=s[0]&&z<=s[1]);
const fogAt=z=>{let f=0;for(const [a,b,d] of DIM)f=Math.max(f,d*sstep(a,a+70,z)*(1-sstep(b-70,b,z)));return f;};
const curveAt=z=>{for(const [a,b,c] of KURVA)if(z>=a&&z<=b)return c*Math.sin(Math.PI*(z-a)/(b-a));return 0;};

// Ellens färd (mode:'ellen'): samma mörker, men hon ska stanna. Hans telefon lyser till i snön längs vägen, sex gånger.
// Stannar hon vid ljuset får hon en rad tillbaka (o.rader). Kör hon förbi är den raden fortfarande tom.
const E_POS=[230,500,780,1060,1340,1620],E_END=1850;

export async function startBuss(o={}){const EL=o.mode==='ellen';
  const mark=await load('img/buss/mark.jpg');
  return new Promise(done=>{
  const cv=document.createElement('canvas'),g=cv.getContext('2d');
  const box=document.createElement('div');box.id='buss';box.innerHTML='<p id="bussSub"></p><p id="bussKeys"></p><button id="bussOff" type="button">Kliv av</button>';box.prepend(cv);document.body.append(box);
  const sub=box.querySelector('#bussSub'),keys=box.querySelector('#bussKeys');
  keys.textContent=EL?(o.touch?'Dra i sidled för att styra · ett andra finger bromsar · stanna där det lyser':'A D styr · S bromsar · stanna där det lyser · Esc kliv av'):o.touch?'Dra i sidled för att styra · ett andra finger bromsar':'A D styr · S bromsar · Esc kliv av';
  let W=0,H=0,dpr=1;const fit=()=>{dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(dpr,0,0,dpr,0,0);};fit();addEventListener('resize',fit);
  const st={z:0,x:0,vx:0,v:8,steer:0,t:0,fade:1,fadeT:0,over:null,why:'',said:{},shake:0,flash:0,dark:0,endT:0,ice:0,lock:0,hold:0,was:0,fog:0,curve:0,ghost:null,gdone:0,warn:0,got:0,ei:0,glows:[]};
  const K={};let touchX=null,touches=0,raf=0,last=performance.now(),subT=0;
  // ljud: motorn som stiger, däcken mot is, bruset i radion, smällen
  let ac=null,eng=null,engG=null,mast=null,scrG=null,scrF=null,scrO=null,scrP=null,windG=null;
  try{ac=new (window.AudioContext||window.webkitAudioContext)();mast=ac.createGain();mast.gain.value=o.muted?0:.55;mast.connect(ac.destination);
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;engG=ac.createGain();engG.gain.value=0;lp.connect(engG);engG.connect(mast);
    eng=[38,57,76.5].map((f,i)=>{const os=ac.createOscillator();os.type=i?'sawtooth':'square';os.frequency.value=f;const q=ac.createGain();q.gain.value=[.5,.3,.16][i];os.connect(q);q.connect(lp);os.start();return os;});
    engG.gain.setTargetAtTime(.5,ac.currentTime,.8);
    // däcken som skriker: brus genom ett smalt, gällt filter plus en sågton som vobblar. Styrkan sätts av hur mycket bussen glider.
    scrG=ac.createGain();scrG.gain.value=0;scrP=ac.createStereoPanner?ac.createStereoPanner():null;if(scrP){scrG.connect(scrP);scrP.connect(mast);}else scrG.connect(mast);
    {const len=ac.sampleRate*2,b=ac.createBuffer(1,len,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<len;i++)a[i]=Math.random()*2-1;const nz=ac.createBufferSource();nz.buffer=b;nz.loop=true;
      scrF=ac.createBiquadFilter();scrF.type='bandpass';scrF.frequency.value=2300;scrF.Q.value=14;nz.connect(scrF);scrF.connect(scrG);nz.start();
      scrO=ac.createOscillator();scrO.type='sawtooth';scrO.frequency.value=1150;const og=ac.createGain();og.gain.value=.13;const of=ac.createBiquadFilter();of.type='bandpass';of.frequency.value=1500;of.Q.value=5;scrO.connect(of);of.connect(og);og.connect(scrG);scrO.start();
      // vinden i dimman
      windG=ac.createGain();windG.gain.value=0;const wn=ac.createBufferSource();wn.buffer=b;wn.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=380;wn.connect(wf);wf.connect(windG);windG.connect(mast);wn.start();}
    }catch{}
  const tone=(f,d,v=.2,type='sine',f2)=>{if(!ac)return;const t=ac.currentTime,os=ac.createOscillator(),q=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.linearRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(mast);os.start(t);os.stop(t+d+.05);};
  const hiss=(d,v=.2,f=1200,pan=0)=>{if(!ac)return;const n=ac.createBufferSource(),b=ac.createBuffer(1,Math.floor(ac.sampleRate*d),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);n.buffer=b;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;const q=ac.createGain();q.gain.value=v;n.connect(bp);bp.connect(q);
    if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;q.connect(p);p.connect(mast);}else q.connect(mast);n.start();};
  // skriet i natten: långt borta, åt ett håll, en röst som inte är en röst. Två sågtoner genom formanter, med eko.
  const skri=(pan=0,vol=.16)=>{if(!ac)return;const t=ac.currentTime,out=ac.createGain();out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(vol,t+.25);out.gain.setValueAtTime(vol,t+1.5);out.gain.exponentialRampToValueAtTime(.001,t+3.4);
    const p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){p.pan.value=pan;out.connect(p);p.connect(mast);}else out.connect(mast);
    const dl=ac.createDelay(1);dl.delayTime.value=.31;const fb=ac.createGain();fb.gain.value=.42;out.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(p||mast);
    for(const [mul,fq,q] of [[1,1150,7],[1.006,2700,9],[.5,820,5]]){const os=ac.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(620*mul,t);os.frequency.linearRampToValueAtTime(1040*mul,t+.5);os.frequency.linearRampToValueAtTime(980*mul,t+1.6);os.frequency.exponentialRampToValueAtTime(380*mul,t+3.3);
      const lf=ac.createOscillator();lf.frequency.value=6.5;const lg=ac.createGain();lg.gain.value=14*mul;lf.connect(lg);lg.connect(os.frequency);lf.start(t);lf.stop(t+3.5);
      const bf=ac.createBiquadFilter();bf.type='bandpass';bf.frequency.value=fq;bf.Q.value=q;os.connect(bf);bf.connect(out);os.start(t);os.stop(t+3.5);}};
  const say=(txt,sec=6.5)=>{sub.textContent=txt;sub.classList.add('in');subT=sec;if(/«/.test(txt))hiss(1.4,.12,1800);};
  // styrning
  const kd=e=>{const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();finish('klev');return;}K[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();e.stopPropagation();};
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
  function finish(r,why=''){if(st.over)return;st.over=r;st.why=why;st.endT=r==='klev'?.9:5.2;
    if(r==='klev'){st.fadeT=1;return;}
    if(r==='framme'){st.fadeT=1;say('Lyktorna på Järnvägsgatan kommer emot dig ur mörkret. Bussen stannar av sig själv.',5);return;}
    // allt blir svart på en gång
    st.dark=9;st.shake=1;st.flash=r==='slutet'?1:.5;tone(60,1.8,.55,'square',28);tone(140,.25,.5,'sawtooth',40);hiss(.7,.6,260);hiss(.25,.5,5200);if(r==='slutet'){setTimeout(()=>hiss(1.6,.35,3600),90);setTimeout(()=>hiss(.9,.2,6800),260);}
    if(scrG)scrG.gain.setTargetAtTime(0,ac.currentTime,.05);
    say(r==='slutet'?'Vägen tar slut. Det finns ingen skylt. Det finns ingenting.':why==='is'?'Hjulen låser sig. Bussen glider, långsamt och tyst, ut i det svarta.':why==='dimma'?'Vägen svängde. Du gjorde det inte.':'Kanten ger efter under hjulen. Sedan finns ingen väg.',4.6);}
  function close(){cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('resize',fit);try{engG&&engG.gain.setTargetAtTime(0,ac.currentTime,.2);setTimeout(()=>ac&&ac.close(),700);}catch{}box.remove();done({result:st.over,why:st.why,got:st.got,dist:Math.round(st.z)});}

  function stepEllen(dt,I){
    const tgt=I.brk?0:10.5;st.v+=(tgt-st.v)*Math.min(1,dt*(tgt<st.v?1.9:.5));
    st.steer+=(I.sx-st.steer)*Math.min(1,dt*6);st.x+=st.steer*(3.4+st.v*.16)*dt;if(Math.abs(st.x)>RW){st.x=clamp(st.x,-RW-.3,RW+.3);st.shake=Math.max(st.shake,.4);}
    st.z+=st.v*dt;
    if(st.t>1.5&&!st.said.a){st.said.a=1;say('Bussen vet vart den ska. Det är du som bestämmer var den stannar.');}
    if(st.z>110&&!st.said.b){st.said.b=1;say('Hans telefon lyser till i snön, långt fram. Stanna där det lyser. Kör inte förbi.');}
    while(st.ei<E_POS.length&&st.z>E_POS[st.ei]-70){st.glows.push({z:E_POS[st.ei],x:(rnd(st.ei,3)-.5)*3});st.ei++;tone(1320,.12,.05);setTimeout(()=>tone(1320,.12,.05),180);}
    for(const ob of st.glows){const d=ob.z-st.z;if(ob.done){if(ob.got)ob.fade=Math.min(1,(ob.fade||0)+dt*.45);continue;}
      if(st.v<.9&&d>1.5&&d<16){ob.done=1;ob.got=1;st.got++;tone(660,.9,.14);setTimeout(()=>tone(880,1.4,.12),300);say((o.rader&&o.rader[st.got-1])||'En rad till.',7.5);}
      else if(d<1){ob.done=1;hiss(.4,.2,900);say('Du körde förbi. Den raden är fortfarande tom.',5.5);}}
    st.glows=st.glows.filter(ob=>ob.z-st.z>-2&&!(ob.fade>=1));
    if(st.z>=E_END)finish('framme');}

  function step(dt){const I=input();st.t+=dt;
    if(EL&&!st.over)stepEllen(dt,I);else if(!st.over){
      const base=12+7*clamp(st.z/END,0,1),ice=inSpan(IS,st.z)?1:0,last=st.z>END-230;st.ice+=(ice-st.ice)*Math.min(1,dt*6);
      st.fog+=(fogAt(st.z+12)-st.fog)*Math.min(1,dt*2);st.curve=curveAt(st.z);
      // bromsen: på torr snö tar den. På is får den inte hållas: efter en dryg halv sekund låser hjulen.
      if(I.brk){st.hold+=dt;if(!st.was&&ice){st.v=Math.max(6,st.v-2.6);hiss(.18,.16,2400);}}else st.hold=0;st.was=I.brk;
      if(ice&&I.brk&&st.hold>.6)st.lock=Math.min(1,st.lock+dt*2.6);else st.lock=Math.max(0,st.lock-dt*(ice?.7:3));
      const tgt=last&&I.brk?base*.45:I.brk&&!ice?base*.55:base;st.v+=(tgt-st.v)*Math.min(1,dt*(tgt<st.v?1.6:.5));
      // greppet: på is svarar ratten sämre ju fortare det går, och bussen vill gå sin egen väg
      const grip=ice?clamp(1.15-st.v/15,.12,.6)*(1-st.lock):1;
      st.steer+=(I.sx-st.steer)*Math.min(1,dt*6);
      const want=st.steer*(3.4+st.v*.16)*grip-st.curve*st.v*.26;
      if(ice){const push=(Math.sin(st.t*1.7+st.z*.05)*.9+Math.sin(st.t*.6)*.6)*(st.v>11?2.2:.7)+(st.lock>.6?Math.sign(st.vx||1)*6*st.lock:0);st.vx+=(want*.35+push-st.vx*.25)*dt*1.6;}
      else st.vx+=(want-st.vx)*Math.min(1,dt*7);
      st.x+=st.vx*dt;st.z+=st.v*dt;
      const edge=Math.abs(st.x)/RW;
      if(edge>.78){st.shake=Math.max(st.shake,(edge-.78)*2.2);if(Math.random()<dt*10)hiss(.14,.16,280,Math.sign(st.x)*.85);}
      if(st.lock>.5&&Math.random()<dt*12)hiss(.2,.12,3400);
      if(edge>1.22)finish('diket',ice||st.lock>.3?'is':st.fog>.4?'dimma':'kant');
      // mörkret från torget: en gång, mitt i dimman. Det går inte att väja för. Det går rakt igenom bussen.
      if(!st.gdone&&st.z>1500){st.gdone=1;st.ghost={z:st.z+38,x:st.x};}
      if(st.ghost){const G=st.ghost;G.x+=(st.x-G.x)*Math.min(1,dt*1.6);if(G.z-st.z<1.5){st.ghost=null;st.dark=Math.max(st.dark,1);tone(90,1.6,.22,'sine',60);hiss(1.6,.16,420);say('Något stod i dimman. Det gick rakt igenom bussen. Det blev kallt, bakifrån och framåt.',6);}}
      for(const [d,txt] of LINES)if(st.z>=d&&!st.said[d]){st.said[d]=1;say(txt);}
      for(const [d,pan,vol] of [[720,-.85,.13],[1250,.7,.1],[1680,-.5,.2],[2040,.9,.16]])if(st.z>=d&&!st.said['s'+d]){st.said['s'+d]=1;skri(pan,vol);}
      // däcken: skriker när hjulen är låsta, när bussen glider i sidled på isen, och när du står på bromsen mot vägens slut
      {const slip=clamp(st.lock*1.1+(ice?Math.abs(st.vx)/5:0)+(last&&I.brk?.75:0)+(edge>1?.5:0),0,1);
        if(scrG){scrG.gain.setTargetAtTime(slip*.34,ac.currentTime,.05);scrF.frequency.setTargetAtTime(1900+st.v*55+Math.sin(st.t*31)*160,ac.currentTime,.04);scrO.frequency.setTargetAtTime(950+st.v*24+Math.sin(st.t*23)*60,ac.currentTime,.04);if(scrP)scrP.pan.setTargetAtTime(clamp(st.vx/4,-.8,.8),ac.currentTime,.1);}
        if(windG)windG.gain.setTargetAtTime(.05+st.fog*.22,ac.currentTime,.4);}
      st.warn=last?1:0;if(last&&Math.random()<dt*3)tone(880,.09,.06,'square');
      if(st.z>=END)finish('slutet');
    }else{st.v=Math.max(0,st.v-dt*9);st.z+=st.v*dt;st.endT-=dt;if(st.endT<=0){close();return false;}}
    st.shake=Math.max(0,st.shake-dt*2.4);st.flash=Math.max(0,st.flash-dt*5);if(!st.over||st.over==='framme'||st.over==='klev')st.dark=Math.max(0,st.dark-dt);
    st.fade+=(st.fadeT-st.fade)*Math.min(1,dt*(st.over?.7:1.2));
    if(subT>0){subT-=dt;if(subT<=0)sub.classList.remove('in');}
    if(eng){const f=34+st.v*3;eng[0].frequency.value=f;eng[1].frequency.value=f*1.5;eng[2].frequency.value=f*2.02;}
    return true;}

  function draw(){const sh=st.shake,jx=sh?(Math.random()-.5)*14*sh:0,jy=sh?(Math.random()-.5)*10*sh:0,hor=H*.4+jy,k=H*.95,cx=W/2+jx;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
    const lightK=clamp(1-st.dark*1.6,0,1),yAt=z=>hor+CAMD/Math.max(.6,z)*CAMH*k;
    // det lyktorna når: packad snö med hjulspår, som rusar emot dig. I kurvorna glider vägen åt sidan.
    if(mark&&lightK>0){const bw=Math.max(W*1.1,H*1.7),bh=bw*mark.height/mark.width,by=H*.8-bh+jy,f=(st.z/14)%1;
      g.save();g.transform(1,0,-st.curve*.55,1,st.curve*.55*H*.8,0);
      for(const p of [f,(f+.5)%1]){const sc=1+p*.9,a=1-Math.abs(2*p-1),w=bw*sc,h=bh*sc,ox=cx-st.x*W*.045-st.steer*W*.02;g.globalAlpha=a*lightK*.95;g.drawImage(mark,ox-w/2,hor+(by-hor)*sc,w,h);}
      g.restore();g.globalAlpha=1;}
    // blankisen: en mörk, blank yta som äter ljuset
    if(!EL)for(const [a,b] of IS){const z0=a-st.z,z1=b-st.z;if(z1<1||z0>75)continue;const yT=yAt(Math.max(1.4,z1)),yB=Math.min(H*1.25,yAt(Math.max(1.4,z0))),A=clamp(1.5-Math.max(0,z0)/48,0,1)*lightK;
      // en mjuk fläck utan kanter: bred nära bussen, smal långt bort, och djupast i mitten
      const mx=cx-st.x*W*.045,cy=(yT+yB)/2,ry=Math.max(H*.02,(yB-yT)*.62),rx=Math.max(W*.05,W*.42*clamp((cy-hor)/(H*.46),.08,1.5));
      g.save();g.translate(mx,cy);g.scale(rx,ry);let gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,`rgba(1,3,7,${.93*A})`);gr.addColorStop(.55,`rgba(1,3,7,${.8*A})`);gr.addColorStop(.82,`rgba(1,3,7,${.38*A})`);gr.addColorStop(1,'rgba(1,3,7,0)');g.fillStyle=gr;g.fillRect(-1,-1,2,2);
      // blänket: lyktorna speglar sig svagt i isen
      g.scale(.34,.8);gr=g.createRadialGradient(0,-.1,0,0,-.1,1);gr.addColorStop(0,`rgba(170,190,220,${.16*A})`);gr.addColorStop(1,'rgba(170,190,220,0)');g.fillStyle=gr;g.fillRect(-1,-1.2,2,2.2);g.restore();}
    // Ellen: hans telefon som lyser i snön
    for(const ob of st.glows){const z=ob.z-st.z;if(z<.7)continue;const s=CAMD/z,X=cx+s*(ob.x-st.x)*k,Y=yAt(z),r=Math.max(10,s*2.4*k),a=clamp(1.1*Math.exp(-z/26)+.12,0,1)*(1-(ob.fade||0))*(.75+.25*Math.sin(st.t*5));
      g.save();g.translate(X,Y);g.scale(1,.38);const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(190,215,255,${a})`);gr.addColorStop(.25,`rgba(150,185,245,${a*.55})`);gr.addColorStop(1,'rgba(120,160,240,0)');g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.restore();}
    // mörkret som står i ljuset: det har ingen kontur, det tar bara bort det som lyser
    if(st.ghost){const z=st.ghost.z-st.z,s=CAMD/Math.max(1.2,z),X=cx+s*(st.ghost.x-st.x)*k,Y=yAt(z),h=3.1*s*k,w=.85*s*k,a=clamp(1.2-z/40,0,.97);
      for(let j=0;j<7;j++){const ox=Math.sin(st.t*.9+j*2.1)*w*.4,cy=Y-h*(.08+j*.15),r=w*(1.9-j*.16),gr=g.createRadialGradient(X+ox,cy,0,X+ox,cy,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(.55,`rgba(0,0,0,${a*.8})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(X+ox-r,cy-r,r*2,r*2);}}
    // vägens slut: ljuset har inget att falla på
    if(!EL){const z=END-st.z;if(z<95&&z>0){const y=yAt(z);g.fillStyle='#000';g.fillRect(0,0,W,Math.min(H*.86,y));const e=g.createLinearGradient(0,y,0,y+H*.05);e.addColorStop(0,'rgba(0,0,0,1)');e.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=e;g.fillRect(0,y,W,H*.05);}}
    // snön i ljuset
    g.lineCap='round';for(let j=0;j<230;j++){const zz=((rnd(j,1)*46-st.z-st.t*3)%46+46)%46+1.1,s=CAMD/zz,fx=(rnd(j,2)-.5)*22+Math.sin(st.t*.6+j)*.4,fy=((rnd(j,3)*6-st.t*(1.1+rnd(j,4)))%6+6)%6-1.6,X=cx+s*(fx-st.x*.3)*k,Y=hor-s*(fy-CAMH+1.1)*k,b=clamp(1.6*Math.exp(-zz/13),0,1)*lightK;if(Y<0||Y>H*.86||b<.04)continue;
      const len=clamp(st.v*.03*s*k,0,30),ax=X-cx,ay=Y-hor,nn=Math.hypot(ax,ay)||1;g.strokeStyle=`rgba(236,238,244,${b*.75})`;g.lineWidth=clamp(.018*s*k,.7,2.8);g.beginPath();g.moveTo(X,Y);g.lineTo(X+ax/nn*len,Y+ay/nn*len+1);g.stroke();}
    // dimman: ljuset slår tillbaka mot dig. Ju tätare, desto närmare.
    if(st.fog>.02&&lightK>0){const F=st.fog*lightK,top=hor-H*.16,bot=lerp(H*.5,H*.8,st.fog),gr=g.createLinearGradient(0,top,0,bot);gr.addColorStop(0,'rgba(120,126,134,0)');gr.addColorStop(.3,`rgba(128,134,142,${.5*F})`);gr.addColorStop(.7,`rgba(140,146,154,${.82*F})`);gr.addColorStop(1,'rgba(140,146,154,0)');g.fillStyle=gr;g.fillRect(0,top,W,bot-top);
      for(let j=0;j<5;j++){const px=((rnd(j,5)*1.6-.3+st.t*.012*(j%2?1:-1)-st.z*.0016)%1.6+1.6)%1.6-.3,X=px*W,Y=lerp(hor,H*.66,rnd(j,6)),r=W*(.22+.2*rnd(j,7)),q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,`rgba(150,156,164,${.2*F})`);q.addColorStop(1,'rgba(150,156,164,0)');g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2);}}
    // ljuskäglans kanter
    g.save();g.translate(cx,H*.86);g.scale(1,.8);const cone=g.createRadialGradient(0,0,H*.1,0,0,Math.max(W*.5,H*.85));cone.addColorStop(0,'rgba(0,0,0,0)');cone.addColorStop(.5,'rgba(0,0,0,.35)');cone.addColorStop(.82,'rgba(0,0,0,.93)');cone.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=cone;g.fillRect(-W,-H*1.4,W*2,H*2);g.restore();
    // instrumentbrädan: bara mörker och lysdioder
    g.fillStyle='#000';g.fillRect(0,H*.84,W,H*.16);const fs=Math.max(13,H*.027);g.font=`600 ${fs}px ui-monospace,Consolas,monospace`;g.textBaseline='middle';
    g.textAlign='left';g.fillStyle='rgba(255,170,60,.85)';g.fillText('6   EJ I TRAFIK',W*.04,H*.045);
    g.fillText(String(Math.round(st.v*3.6)).padStart(2,'0')+' km/h',W*.08,H*.93);
    if(EL){g.fillStyle='rgba(255,170,60,.55)';g.fillText('RADER '+'▮'.repeat(st.got)+'▯'.repeat(6-st.got),W*.46,H*.93);}
    else{const blink=Math.sin(st.t*14)>0;
      g.fillStyle=st.lock>.25?(blink?'rgba(255,70,50,.95)':'rgba(120,30,24,.6)'):st.ice>.4?'rgba(140,190,255,.9)':'rgba(70,80,96,.4)';g.fillText(st.lock>.25?'HJULEN LÅSTA':'HALKA',W*.3,H*.93);
      if(st.warn){g.fillStyle=blink?'rgba(255,70,50,.95)':'rgba(120,30,24,.6)';g.textAlign='right';g.fillText('VÄGEN SLUT',W*.92,H*.93);}}
    // korn, smällen, mörkret
    g.fillStyle='rgba(255,255,255,.05)';for(let j=0;j<380;j++)g.fillRect(Math.random()*W,Math.random()*H,1.3,1.3);
    if(st.flash>0){g.fillStyle=`rgba(255,250,240,${st.flash*.6})`;g.fillRect(0,0,W,H);}
    const blk=Math.max(clamp(st.fade,0,1),st.over&&st.over!=='klev'&&st.over!=='framme'?clamp(1-st.flash*1.2,0,1):0);
    if(blk>.01){g.fillStyle=`rgba(0,0,0,${blk})`;g.fillRect(0,0,W,H);}
  }
  function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(step(dt)){draw();raf=requestAnimationFrame(loop);}}
  if(o.debug)window.BUSS={st,finish,K};
  raf=requestAnimationFrame(loop);
});}
