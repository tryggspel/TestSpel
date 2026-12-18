// Färjan, vid ratten. Du står i fören och styr den gamla färjan genom isen, över svart vatten i dimma.
//   Bilderna  spelets egna 4K-bilder från fören (img/ranna_*), knivskarpa. Fören svänger: bilden glider i sidled när du vrider.
//   Isen      flaken kommer emot dig (bilden växer). Hitta den öppna rännan innan de når fören. Missar du skrapar isen mot skrovet.
//   Skuggan   mitt på älven tystnar allt och ratten drar själv, mot något stort under ytan. Håll emot.
//   Skrovet   tre smällar, sedan går färjan på grund.
// Styrning   piltangenterna eller A D, musen i sidled, vänster spak, eller dra med fingret. Esc kliver av (bara innan färjan lagt ut).
// startStyr({steg,muted,touch,debug}) svarar med ett löfte: {result:'framme'|'grund', small}.
//   steg: [{img, gap (var rännan ligger i bilden, 0..1), drag (skuggan: åt vilket håll ratten drar, -1..1), txt}]
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const load=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s;});
const Z0=1.32,PAN=(1-1/Z0)/2; // hur långt fören kan svänga i bilden åt varje håll
export async function startStyr(o={}){
  const steg=o.steg||[];
  const st=document.createElement('style');st.textContent=`#styr{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;cursor:none;transition:opacity .7s}#styr.ut{opacity:0}
#styr canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#styrSub{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);width:min(760px,84vw);margin:0;text-align:center;font:italic 400 clamp(15px,2vw,24px)/1.35 var(--serif,Georgia,serif);color:rgba(240,234,222,.95);text-shadow:0 2px 14px #000,0 0 4px #000;opacity:0;transition:opacity .8s;white-space:pre-line;pointer-events:none}
#styrSub.in{opacity:1}#styrKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 var(--sans,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.45);white-space:nowrap;pointer-events:none}`;
  document.head.append(st);
  const box=document.createElement('div');box.id='styr';box.style.opacity='0';box.innerHTML='<canvas></canvas><p id="styrSub"></p><p id="styrKeys"></p>';document.body.append(box);
  const cv=box.querySelector('canvas'),g=cv.getContext('2d',{alpha:false}),sub=box.querySelector('#styrSub'),keys=box.querySelector('#styrKeys');
  keys.textContent=o.touch?'dra åt sidan för att vrida ratten':'← → eller A D vrider ratten · musen i sidled · vänster spak';
  const big=!o.touch&&Math.max(innerWidth,innerHeight)*(devicePixelRatio||1)>1700,suf=big?'':'_m',IMG={};
  await Promise.all([...new Set(steg.map(s=>s.img))].map(async n=>{IMG[n]=await load('img/'+n+suf+'.jpg?v=1')||await load('img/'+n+'_m.jpg?v=1');}));
  // ---------- ljud ----------
  let ac=null,lp=null,bedG=null,eng=null,engG=null;
  const noiseBuf=()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
  try{if(!o.muted){ac=new (window.AudioContext||window.webkitAudioContext)();const m=ac.createGain();m.gain.value=.9;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(m);m.connect(ac.destination);
    const nb=noiseBuf(),w=ac.createBufferSource();w.buffer=nb;w.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=420;bedG=ac.createGain();bedG.gain.value=.10;w.connect(wf);wf.connect(bedG);bedG.connect(lp);w.start();
    // maskinen: ett lågt dunkande, som en gammal tändkulemotor
    eng=ac.createOscillator();eng.type='sawtooth';eng.frequency.value=38;const ef=ac.createBiquadFilter();ef.type='lowpass';ef.frequency.value=140;engG=ac.createGain();engG.gain.value=.07;eng.connect(ef);ef.connect(engG);engG.connect(lp);eng.start();
    const am=ac.createOscillator(),ag=ac.createGain();am.frequency.value=3.2;ag.gain.value=.05;am.connect(ag);ag.connect(engG.gain);am.start();}}catch(e){ac=null;}
  const burst=(dur,f0,f1,type,vol,q=.8)=>{if(!ac)return;const s=ac.createBufferSource();s.buffer=noiseBuf();const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;const gg=ac.createGain(),t=ac.currentTime;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gg);gg.connect(lp);s.start(t);s.stop(t+dur+.05);};
  const thump=(f=55,vol=.6,d=.5)=>{if(!ac)return;const os=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime;os.frequency.setValueAtTime(f*1.8,t);os.frequency.exponentialRampToValueAtTime(f,t+.12);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(gg);gg.connect(lp);os.start(t);os.stop(t+d+.05);};
  const scrape=()=>{burst(1.4,2600,300,'bandpass',.55,2);burst(.5,5000,800,'highpass',.4,.5);thump(42,.9,.8);};
  const bell=()=>{if(!ac)return;const t=ac.currentTime;for(const [f,v] of [[523,.12],[1310,.05],[2100,.03]]){const os=ac.createOscillator(),gg=ac.createGain();os.frequency.value=f;gg.gain.setValueAtTime(v,t);gg.gain.exponentialRampToValueAtTime(.0001,t+3);os.connect(gg);gg.connect(lp);os.start(t);os.stop(t+3.1);}};
  const silence=on=>{if(!ac)return;const t=ac.currentTime;bedG.gain.setTargetAtTime(on?0:.10,t,.3);engG.gain.setTargetAtTime(on?0:.07,t,.6);};
  // ---------- tillstånd ----------
  let W=0,H=0;const fit=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.width=Math.round(innerWidth*d);H=cv.height=Math.round(innerHeight*d);};fit();addEventListener('resize',fit);
  const S={i:0,head:0,vel:0,in:0,t0:performance.now(),near:0,small:0,shake:0,mode:'kör',done:null,dark:1,cut:0,mouse:null};
  const say=(t,ms=5200)=>{sub.textContent=t;sub.classList.add('in');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>sub.classList.remove('in'),ms);};
  let res;const P=new Promise(r=>res=r);
  const end=r=>{if(S.done)return;S.done=r;box.classList.add('ut');setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);try{ac&&ac.close();}catch{}box.remove();st.remove();res({result:r,small:S.small});},800);};
  // rita bilden så att den täcker skärmen, inzoomad z gånger mot punkten (u,v)
  const view=(im,z,u,v,dx=0,dy=0,rot=0,bright=1)=>{if(!im)return;const s0=Math.max(W/im.width,H/im.height),s=s0*z,w=im.width*s,h=im.height*s;
    const px=u*im.width*s0+(W-im.width*s0)/2,py=v*im.height*s0+(H-im.height*s0)/2;
    g.save();g.translate(W/2,H/2);g.rotate(rot);g.translate(-W/2+dx*W,-H/2+dy*H);g.filter=bright<.999?`brightness(${bright.toFixed(3)})`:'none';g.drawImage(im,px-u*w,py-v*h,w,h);g.restore();};
  const DUR=8.5; // sekunder från att flaken syns tills de når fören
  let raf=0,last=performance.now(),keyL=0,keyR=0,padX=0;
  const tick=now=>{raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;const T=steg[S.i],t=(now-S.t0)/1000;
    g.fillStyle='#000';g.fillRect(0,0,W,H);if(!T)return;
    // ratten: tangenter/spak ger fart åt sidan, musen och fingret pekar ut kursen direkt
    let want=(keyR-keyL)+padX;if(S.mouse!=null)want=clamp((S.mouse-S.head)*3,-1,1);
    const drag=T.drag&&S.mode==='kör'?T.drag*ss(1.5,4,t)*.75:0,ström=Math.sin(t*.9+S.i)*.12;
    S.vel=lerp(S.vel,want*.55+drag+ström*.3,1-Math.pow(.08,dt));S.head=clamp(S.head+S.vel*dt,-1,1);
    S.shake*=Math.pow(.03,dt);const sh=S.shake*(Math.random()-.5);
    const k=S.mode==='kör'?clamp(t/DUR,0,1):1,z=Z0*(1+k*k*.55),u=.5+S.head*PAN,roll=-S.vel*.035+Math.sin(t*.8)*.006+sh*.02,bob=Math.sin(t*1.3)*.006;
    view(IMG[T.img],z,u,.55,sh*.012,bob,roll,T.drag?.88:1);
    // fören: bilden har relingen i mitten nertill; den följer med kursen (det är fören som svänger, inte du)
    if(S.mode==='kör'&&k>=1){const miss=Math.abs(u-T.gap);if(miss<(T.tol||.085))pass();else crash();}
    S.dark=lerp(S.dark,S.mode==='mörkt'?1:0,1-Math.pow(.015,dt));if(S.dark>.01){g.fillStyle=`rgba(0,0,0,${S.dark})`;g.fillRect(0,0,W,H);}
  };
  const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  const next=()=>{S.mode='mörkt';setTimeout(()=>{S.i++;if(!steg[S.i]){silence(false);bell();return end('framme');}S.t0=performance.now();S.mode='kör';S.head=clamp(S.head*.3,-1,1);const T=steg[S.i];
    if(T.drag){silence(true);}else silence(false);if(T.txt)say(T.txt,T.drag?7000:4800);},700);};
  const pass=()=>{S.mode='förbi';burst(1.8,900,200,'lowpass',.25,.7);setTimeout(next,500);};
  const crash=()=>{S.mode='smäll';S.small++;S.shake=3;scrape();
    if(S.small>=3){say('Isen trycker in skrovet. Färjan lägger sig på sidan, långsamt, och stannar.\n\nDet är grunt här. Du kan gå i land. Du vet inte var du är.',0);setTimeout(()=>end('grund'),4200);return;}
    say(S.small===1?'Isen skrapar längs skrovet. Det låter som naglar.':'Igen. Plankorna ger efter. Vatten på däck.',3600);setTimeout(next,1300);};
  // ---------- styrning ----------
  const kd=e=>{if(e.repeat)return;if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')keyL=1;if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')keyR=1;S.mouse=null;if(e.key==='Escape'&&S.i===0&&(performance.now()-S.t0)<2500)end('framme');};
  const ku=e=>{if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')keyL=0;if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')keyR=0;};
  let dragX=null,dragH=0;
  const pm=e=>{if(o.touch){if(dragX==null)return;S.mouse=clamp(dragH+(e.clientX-dragX)/innerWidth*2.4,-1,1);}else S.mouse=clamp((e.clientX/innerWidth-.5)*2.2,-1,1);};
  const pu=()=>{dragX=null;};
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('pointermove',pm);addEventListener('pointerup',pu);
  cv.addEventListener('pointerdown',e=>{if(ac&&ac.state==='suspended')ac.resume();if(o.touch){dragX=e.clientX;dragH=S.head;}});
  const pad=()=>{if(S.done)return;const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(p){const x=p.axes[0]||0;padX=Math.abs(x)>.15?x:0;if(padX)S.mouse=null;}setTimeout(pad,30);};pad();
  if(o.debug)window.STYR={S,steg,end,set:h=>{S.mouse=null;S.head=h;S.vel=0;}};
  requestAnimationFrame(()=>{box.style.opacity='1';});raf=requestAnimationFrame(tick);
  if(steg[0]&&steg[0].txt)say(steg[0].txt,5200);
  return P;
}
