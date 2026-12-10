// Nattlinje 6. Du sitter på förarplatsen i den övergivna bussen och kör ut ur staden, på en väg som inte finns på kartan.
// Det är totalt mörker. Det enda du ser är det lyktorna når: en bit packad snö framför bussen, snön som far mot rutan,
// och det som plötsligt står på vägen. Allt som syns är fotografier ur spelets egna bilder (kälken, kiosken, katten, båten,
// bänken, stolen), så att skärpan är densamma som i staden. Inget är ritat utom lysdioderna på instrumentbrädan.
// Gasen har fastnat. Du styr undan. Bromsen tar bara en stund. Tre smällar, så är resan slut.
// Styrning: A/D eller pilarna styr, S eller pil ner bromsar, Esc kliver av. Handkontroll: vänster spak styr, vänster avtryckare
// bromsar, B kliver av. Pekskärm: dra i sidled för att styra, två fingrar bromsar.
// startBuss({muted,touch}) svarar med ett löfte: {result:'stannade'|'korde'|'krock'|'klev', hits, dist}.

const CAMH=2.3,CAMD=1.25,RW=3.1,END=4300;
const STOPS=[[640,'1913'],[1500,'1944'],[2500,'1979'],[3500,'1999']];
// föremålen: bredd i meter (hela bilden), var foten står i bilden (andel av höjden), hur brett själva föremålet är (meter, halva)
const OBJ={kalke:{w:3.4,foot:.66,hit:.85},kiosk:{w:3.3,foot:.86,hit:.75},katt:{w:2.6,foot:.72,hit:.45},bat:{w:6.4,foot:.66,hit:1.7},bank:{w:3.6,foot:.72,hit:.95},stol:{w:2.9,foot:.8,hit:.55}};
const ORDER=['kalke','stol','katt','bank','kiosk','bat'];
const LINES=[
  [12,'Motorn går redan. Sätet är varmt, som om någon nyss har rest sig.'],
  [150,'Gasen sitter fast. Bromsen tar, men bara en stund.'],
  [330,'Staden tar slut fortare än den borde. Lyktorna når några meter. Sedan finns ingenting.'],
  [520,'Radion sprakar. «Sexan, kom. Sexan, du är sen. De står och väntar.»'],
  [1000,'Det luktar våt ull bakom dig. Du hör någon sätta sig.'],
  [1900,'«Sexan. Du har fler ombord än du har släppt på.»'],
  [2250,'Den här vägen finns inte. Du har kört den förut.'],
  [2900,'Någon bakom dig nynnar. Det är samma melodi som i radion, en halv takt före.'],
  [3300,'Nästa hållplats har samma årtal som det som är bortskrapat på väggen.'],
  [3950,'«Sexan. Ändhållplatsen. Där kliver alla av. Du också. Bromsen tar nu.»'],
];
const STOPLINE={'1913':'STANNAR lyser. Ingen har tryckt. Det tickar i mittgången, bakom dig.','1944':'En liten hand slår i rutan när du far förbi. Sedan sitter någon längst bak och fnissar.',
  '1979':'«Det där är min buss», säger någon lugnt, alldeles bakom ditt öra.','1999':'Kaffe och våt ull. En lång rock sätter sig bakom dig. «Jag räknar. Kör inte längre än du måste.»'};
const HITLINE=['','Det small i plåten. Bussen saktar inte in.','Vindrutan har spruckit. Kall luft drar in över händerna.',''];
const GHOST=[1250,2380,3180];
const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});

// Ellens färd (mode:'ellen'): samma mörker, omvänd regel. Det som står på vägen är hans saker. Hon ska inte väja för dem, hon ska
// stanna vid dem. Varje sak hon stannar vid ger tillbaka en rad i hans telefon (o.rader). Kör hon på eller förbi är den raden borta.
const E_POS=[230,500,780,1060,1340,1620],E_TY=['bank','stol','kalke','bank','stol','kalke'],E_END=1850;
export async function startBuss(o={}){const EL=o.mode==='ellen';
  const names=[...Object.keys(OBJ),'mark'],imgs={};(await Promise.all(names.map(n=>load('img/buss/'+n+'.jpg')))).forEach((im,i)=>{imgs[names[i]]=im;});
  // föremålen får en mjuk kant: de tonar ut i mörkret runt om, som det gör där lyktorna inte når
  for(const n of Object.keys(OBJ)){const im=imgs[n];if(!im)continue;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='destination-in';x.translate(c.width/2,c.height/2);x.scale(c.width/2,c.height/2);const gr=x.createRadialGradient(0,0,.42,0,0,.98);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.6,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(-1,-1,2,2);imgs[n]=c;}
  return new Promise(done=>{
  const cv=document.createElement('canvas'),g=cv.getContext('2d');
  const box=document.createElement('div');box.id='buss';box.innerHTML='<p id="bussSub"></p><p id="bussKeys"></p><button id="bussOff" type="button">Kliv av</button>';box.prepend(cv);document.body.append(box);
  const sub=box.querySelector('#bussSub'),keys=box.querySelector('#bussKeys');
  keys.textContent=EL?(o.touch?'Dra i sidled för att styra · två fingrar bromsar · stanna vid det som är hans':'A D styr · S bromsar · stanna vid det som är hans · Esc kliv av'):o.touch?'Dra i sidled för att styra · två fingrar bromsar':'A D styr · S bromsar · Esc kliv av';
  let W=0,H=0,dpr=1;const fit=()=>{dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(dpr,0,0,dpr,0,0);};fit();addEventListener('resize',fit);
  const st={z:0,x:0,v:8,steer:0,t:0,hits:0,brk:1,fade:1,fadeT:0,over:null,said:{},stop:{},ding:0,shake:0,flash:0,dark:0,endT:0,next:95,n:0,objs:[],ghost:null,gi:0,nextYr:'',got:0,ei:0};
  const K={};let touchX=null,touches=0,raf=0,last=performance.now(),subT=0;
  // ljud: motorn som stiger, STANNAR-klockan, bruset i radion, smällen
  let ac=null,eng=null,engG=null,mast=null;
  try{ac=new (window.AudioContext||window.webkitAudioContext)();mast=ac.createGain();mast.gain.value=o.muted?0:.55;mast.connect(ac.destination);
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;engG=ac.createGain();engG.gain.value=0;lp.connect(engG);engG.connect(mast);
    eng=[38,57,76.5].map((f,i)=>{const os=ac.createOscillator();os.type=i?'sawtooth':'square';os.frequency.value=f;const q=ac.createGain();q.gain.value=[.5,.3,.16][i];os.connect(q);q.connect(lp);os.start();return os;});
    engG.gain.setTargetAtTime(.5,ac.currentTime,.8);}catch{}
  const tone=(f,d,v=.2,type='sine',f2)=>{if(!ac)return;const t=ac.currentTime,os=ac.createOscillator(),q=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.linearRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(mast);os.start(t);os.stop(t+d+.05);};
  const hiss=(d,v=.2,f=1200,pan=0)=>{if(!ac)return;const n=ac.createBufferSource(),b=ac.createBuffer(1,Math.floor(ac.sampleRate*d),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);n.buffer=b;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;const q=ac.createGain();q.gain.value=v;n.connect(bp);bp.connect(q);
    if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;q.connect(p);p.connect(mast);}else q.connect(mast);n.start();};
  const ding=()=>{tone(988,.5,.16);setTimeout(()=>tone(784,.9,.16),260);};
  const say=(txt,sec=6.5)=>{sub.textContent=txt;sub.classList.add('in');subT=sec;if(/«/.test(txt))hiss(1.4,.12,1800);};
  // styrning
  const kd=e=>{const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();finish('klev');return;}K[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();e.stopPropagation();};
  const ku=e=>{K[e.key.toLowerCase()]=false;e.stopPropagation();};
  addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const pd=e=>{if(e.target.id==='bussOff'||e.pointerType==='mouse')return;e.preventDefault();touches++;touchX=e.clientX;};
  const pm=e=>{if(e.pointerType!=='mouse'&&touchX!=null)touchX=e.clientX;};
  const pu=e=>{if(e.pointerType==='mouse')return;touches=Math.max(0,touches-1);if(!touches)touchX=null;};
  box.addEventListener('pointerdown',pd);box.addEventListener('pointermove',pm);box.addEventListener('pointerup',pu);box.addEventListener('pointercancel',pu);box.addEventListener('contextmenu',e=>e.preventDefault());
  box.querySelector('#bussOff').addEventListener('click',()=>finish('klev'));
  function input(){let brk=K.s||K.arrowdown?1:0,sx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0);
    const gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);
    if(gp){const ax=gp.axes[0]||0;if(Math.abs(ax)>.12)sx=ax;brk=Math.max(brk,gp.buttons[6]?.value||0,gp.buttons[0]?.pressed?1:0);if(gp.buttons[1]?.pressed&&st.t>1.5)finish('klev');}
    if(touchX!=null){sx=clamp((touchX-W/2)/(W*.28),-1,1);if(touches>=2)brk=1;}
    return {brk,sx};}
  function finish(r){if(st.over)return;st.over=r;st.fadeT=1;st.endT=r==='klev'?.9:6.2;
    if(r==='framme'){say('Lyktorna på Järnvägsgatan kommer emot dig ur mörkret. Bussen stannar av sig själv.',5);st.endT=5;return;}
    if(r==='krock'){say('Den tredje smällen är inte plåt. Sedan står allt stilla, och motorn går fortfarande.',5.5);tone(55,2.8,.45,'sawtooth',30);}
    else if(r==='stannade'){say('Du bromsar. Bakom dig reser sig alla på en gång. Dörrarna öppnas mot ingenting, och det blir lättare i bussen, säte för säte.',6);hiss(2,.25,500);}
    else if(r==='korde'){say('Skylten far förbi i mörkret: ÄNDHÅLLPLATS. Årtalet på den är i år. Lyktorna slocknar.',6);}}
  function close(){cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('resize',fit);try{engG&&engG.gain.setTargetAtTime(0,ac.currentTime,.2);setTimeout(()=>ac&&ac.close(),700);}catch{}box.remove();done({result:st.over,hits:st.hits,got:st.got,dist:Math.round(st.z)});}
  function hit(){st.hits++;st.shake=1;st.flash=1;st.dark=.5;st.v*=.72;tone(70,.5,.5,'square',35);hiss(.5,.5,300);setTimeout(()=>hiss(.9,.2,3800),120);if(st.hits>=3)finish('krock');else say(HITLINE[st.hits],5);}

  function stepEllen(dt,I){
    const tgt=I.brk?0:10.5;st.v+=(tgt-st.v)*Math.min(1,dt*(tgt<st.v?1.9:.5));
    st.steer+=(I.sx-st.steer)*Math.min(1,dt*6);st.x+=st.steer*(3.4+st.v*.16)*dt;if(Math.abs(st.x)>RW){st.x=clamp(st.x,-RW-.3,RW+.3);st.shake=Math.max(st.shake,.4);}
    st.z+=st.v*dt;
    if(st.t>1.5&&!st.said.a){st.said.a=1;say('Bussen vet vart den ska. Det är du som bestämmer var den stannar.');}
    if(st.z>110&&!st.said.b){st.said.b=1;say('Det som står på vägen är hans. Kör inte på det. Kör inte förbi.');}
    while(st.ei<E_POS.length&&st.z>E_POS[st.ei]-64){st.objs.push({ty:E_TY[st.ei],z:E_POS[st.ei],x:(rnd(st.ei,3)-.5)*2.2,i:st.ei});st.ei++;}
    for(const ob of st.objs){const d=ob.z-st.z,O=OBJ[ob.ty];if(ob.done){if(ob.got)ob.fade=Math.min(1,(ob.fade||0)+dt*.5);continue;}
      if(st.v<.9&&d>2.6&&d<16){ob.done=1;ob.got=1;st.got++;tone(660,.9,.14);setTimeout(()=>tone(880,1.4,.12),300);say((o.rader&&o.rader[st.got-1])||'En rad till.',7.5);}
      else if(d<2.4){ob.done=1;if(Math.abs(ob.x-st.x)<O.hit+1.15){st.shake=1;st.flash=.8;tone(70,.5,.45,'square',35);hiss(.5,.4,300);say('Du körde över det. Den raden kommer inte tillbaka.',5.5);}else{hiss(.4,.2,900);say('Du körde förbi. Den raden är fortfarande tom.',5.5);}}}
    st.objs=st.objs.filter(ob=>ob.z-st.z>-1&&!(ob.fade>=1));
    if(st.z>=E_END)finish('framme');}
  function step(dt){const I=input();st.t+=dt;const endZone=!EL&&st.z>END-300;
    if(EL&&!st.over)stepEllen(dt,I);else if(!st.over){
      // gasen har fastnat: farten stiger med sträckan. Bromsen tar bara så länge den räcker (utom vid ändhållplatsen, där tar den)
      const base=11+9.5*clamp(st.z/END,0,1);let tgt=base;
      if(endZone){if(I.brk)tgt=0;}else if(I.brk&&st.brk>0){tgt=base*.58;st.brk=Math.max(0,st.brk-dt*.42);}else st.brk=Math.min(1,st.brk+dt*.16);
      st.v+=(tgt-st.v)*Math.min(1,dt*(tgt<st.v?1.5:.55));
      st.steer+=(I.sx-st.steer)*Math.min(1,dt*6);st.x+=st.steer*(3.4+st.v*.16)*dt;
      if(Math.abs(st.x)>RW){st.x=clamp(st.x,-RW-.3,RW+.3);st.shake=Math.max(st.shake,.5);st.v*=1-dt*.5;if(Math.random()<dt*9)hiss(.14,.14,280,Math.sign(st.x)*.8);}
      st.z+=st.v*dt;
      // det som står på vägen
      if(!endZone&&st.z>st.next&&st.z<END-380){const k=st.n++,ty=ORDER[Math.floor(rnd(k,5)*ORDER.length)],gap=lerp(78,40,clamp(st.z/END,0,1))*(.75+.5*rnd(k,2));st.next=st.z+gap;
        let ox=(rnd(k,3)*2-1)*(RW-.7);if(rnd(k,4)<.45)ox=clamp(st.x+(rnd(k,6)-.5)*1.2,-RW+.7,RW-.7);   // ofta precis där du kör
        st.objs.push({ty,z:st.z+64,x:ox});
        if(st.z>1600&&rnd(k,7)<.38){const ty2=ORDER[Math.floor(rnd(k,8)*ORDER.length)],o2=ox>0?ox-3.6-rnd(k,9):ox+3.6+rnd(k,9);if(Math.abs(o2)<RW)st.objs.push({ty:ty2,z:st.z+64+6*rnd(k,10),x:o2});}}
      for(const ob of st.objs){const d=ob.z-st.z,O=OBJ[ob.ty];if(!ob.done&&d<2.4){ob.done=1;const dx=Math.abs(ob.x-st.x);if(dx<O.hit+1.15)hit();else if(dx<O.hit+2.2)hiss(.35,.22,900,clamp((ob.x-st.x)/2,-1,1));}}
      st.objs=st.objs.filter(ob=>ob.z-st.z>-1);
      // mörkret från torget: det står mitt i ljuset, följer dig i sidled, och går inte att väja för. Det går rakt igenom bussen.
      if(!st.ghost&&st.gi<GHOST.length&&st.z>GHOST[st.gi]){st.ghost={z:st.z+46,x:st.x};st.gi++;}
      if(st.ghost){const G=st.ghost;G.x+=(st.x-G.x)*Math.min(1,dt*1.4);if(G.z-st.z<1.5){st.ghost=null;st.dark=1.1;tone(90,1.6,.22,'sine',60);hiss(1.6,.16,420);
        say(['Den gick rakt igenom bussen. Det blev kallt, bakifrån och framåt.','Den gick igenom igen. Den här gången stannade kylan kvar.','Nu sitter den bakom dig.'][st.gi-1],6);}}
      for(const [d,txt] of LINES)if(st.z>=d&&!st.said[d]){st.said[d]=1;say(txt);}
      for(const [d,yr] of STOPS){const s=st.stop[yr]||(st.stop[yr]={});if(!s.ding&&st.z>d-190){s.ding=1;ding();st.ding=5;st.nextYr=yr;}if(!s.done&&st.z>d){s.done=1;ding();setTimeout(ding,420);st.ding=4;say(STOPLINE[yr],7);}}
      if(endZone){st.nextYr='ÄND';if(st.v<.6)finish('stannade');}
      if(st.z>=END+40)finish('korde');
    }else{st.v=Math.max(0,st.v-dt*(st.over==='korde'?2:8));st.z+=st.v*dt;st.endT-=dt;if(st.endT<=0){close();return false;}}
    st.ding=Math.max(0,st.ding-dt);st.shake=Math.max(0,st.shake-dt*2.4);st.flash=Math.max(0,st.flash-dt*5);st.dark=Math.max(0,st.dark-dt);
    st.fade+=(st.fadeT-st.fade)*Math.min(1,dt*(st.over?.7:1.2));
    if(subT>0){subT-=dt;if(subT<=0)sub.classList.remove('in');}
    if(eng){const f=34+st.v*3;eng[0].frequency.value=f;eng[1].frequency.value=f*1.5;eng[2].frequency.value=f*2.02;}
    return true;}

  function draw(){const sh=st.shake,jx=sh?(Math.random()-.5)*14*sh:0,jy=sh?(Math.random()-.5)*10*sh:0,hor=H*.4+jy,k=H*.95,cx=W/2+jx;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
    const lightK=clamp(1-st.dark*1.6,0,1);
    // det lyktorna når: packad snö med hjulspår (fotografi), som rusar emot dig
    const M=imgs.mark;if(M&&lightK>0){const bw=Math.max(W*1.1,H*1.7),bh=bw*M.height/M.width,by=H*.8-bh+jy,f=(st.z/14)%1;
      for(const p of [f,(f+.5)%1]){const sc=1+p*.9,a=1-Math.abs(2*p-1),w=bw*sc,h=bh*sc,ox=cx-st.x*W*.035-st.steer*W*.02;g.globalAlpha=a*lightK*.95;g.drawImage(M,ox-w/2,hor+(by-hor)*sc,w,h);}g.globalAlpha=1;}
    // det som står på vägen, längst bort först
    const list=st.objs.slice().sort((a,b)=>b.z-a.z);
    for(const ob of list){const z=ob.z-st.z;if(z<.6)continue;const O=OBJ[ob.ty],im=imgs[ob.ty];if(!im)continue;const s=CAMD/z,w=s*O.w*k,h=w*im.height/im.width,X=cx+s*(ob.x-st.x)*k,Y=hor+s*CAMH*k,a=clamp(1.7*Math.exp(-z/15),0,1)*lightK*(1-(ob.fade||0));if(a<.02)continue;
      g.globalAlpha=a;g.drawImage(im,X-w/2,Y-h*O.foot,w,h);}
    g.globalAlpha=1;
    // mörkret som står i ljuset: det har ingen kontur, det tar bara bort det som lyser
    if(st.ghost){const z=st.ghost.z-st.z,s=CAMD/Math.max(1.2,z),X=cx+s*(st.ghost.x-st.x)*k,Y=hor+s*CAMH*k,h=3.1*s*k,w=.85*s*k,a=clamp(1.2-z/40,0,.97);
      for(let j=0;j<7;j++){const ox=Math.sin(st.t*.9+j*2.1)*w*.4,cy=Y-h*(.08+j*.15),r=w*(1.9-j*.16),gr=g.createRadialGradient(X+ox,cy,0,X+ox,cy,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(.55,`rgba(0,0,0,${a*.8})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(X+ox-r,cy-r,r*2,r*2);}}
    // snön i ljuset
    g.lineCap='round';for(let j=0;j<230;j++){const zz=((rnd(j,1)*46-st.z-st.t*3)%46+46)%46+1.1,s=CAMD/zz,fx=(rnd(j,2)-.5)*22+Math.sin(st.t*.6+j)*.4,fy=((rnd(j,3)*6-st.t*(1.1+rnd(j,4)))%6+6)%6-1.6,X=cx+s*(fx-st.x*.3)*k,Y=hor-s*(fy-CAMH+1.1)*k,b=clamp(1.6*Math.exp(-zz/13),0,1)*lightK;if(Y<0||Y>H*.86||b<.04)continue;
      const len=clamp(st.v*.03*s*k,0,30),ax=X-cx,ay=Y-hor,nn=Math.hypot(ax,ay)||1;g.strokeStyle=`rgba(236,238,244,${b*.75})`;g.lineWidth=clamp(.018*s*k,.7,2.8);g.beginPath();g.moveTo(X,Y);g.lineTo(X+ax/nn*len,Y+ay/nn*len+1);g.stroke();}
    // ljuskäglans kanter
    g.save();g.translate(cx,H*.86);g.scale(1,.8);const cone=g.createRadialGradient(0,0,H*.1,0,0,Math.max(W*.5,H*.85));cone.addColorStop(0,'rgba(0,0,0,0)');cone.addColorStop(.5,'rgba(0,0,0,.35)');cone.addColorStop(.82,'rgba(0,0,0,.93)');cone.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=cone;g.fillRect(-W,-H*1.4,W*2,H*2);g.restore();
    // instrumentbrädan: bara mörker och lysdioder
    g.fillStyle='#000';g.fillRect(0,H*.84,W,H*.16);const fs=Math.max(13,H*.027);g.font=`600 ${fs}px ui-monospace,Consolas,monospace`;g.textBaseline='middle';
    g.textAlign='left';g.fillStyle='rgba(255,170,60,.85)';g.fillText('6   EJ I TRAFIK',W*.04,H*.045);
    g.fillText(String(Math.round(st.v*3.6)).padStart(2,'0')+' km/h',W*.08,H*.93);
    g.fillStyle=st.ding>0&&Math.sin(st.t*9)>-.3?'rgba(255,70,50,.95)':'rgba(90,30,24,.45)';g.fillText('STANNAR',W*.28,H*.93);
    if(st.nextYr){g.fillStyle='rgba(255,170,60,.8)';g.textAlign='right';g.fillText(st.nextYr==='ÄND'?'ÄNDHÅLLPLATS '+new Date().getFullYear():'NÄSTA  '+st.nextYr,W*.92,H*.93);}
    g.textAlign='left';g.fillStyle='rgba(255,170,60,.55)';if(EL)g.fillText('RADER '+'▮'.repeat(st.got)+'▯'.repeat(6-st.got),W*.46,H*.93);else{const bars=Math.round(st.brk*6);g.fillText('BROMS '+'▮'.repeat(bars)+'▯'.repeat(6-bars),W*.46,H*.93);}
    // korn, smällen, mörkret vid start och slut
    g.fillStyle='rgba(255,255,255,.05)';for(let j=0;j<380;j++)g.fillRect(Math.random()*W,Math.random()*H,1.3,1.3);
    if(st.flash>0){g.fillStyle=`rgba(255,250,240,${st.flash*.55})`;g.fillRect(0,0,W,H);}
    if(st.fade>.01){g.fillStyle=`rgba(0,0,0,${clamp(st.fade,0,1)})`;g.fillRect(0,0,W,H);}
  }
  function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(step(dt)){draw();raf=requestAnimationFrame(loop);}}
  if(o.debug)window.BUSS={st,finish,K};
  raf=requestAnimationFrame(loop);
});}
