// Isflaken. Över Klarälven från Orrholmen till Mariebergsskogen, från flak till flak, över svart vatten.
//   Bilderna  spelets egna 4K-bilder från isen (img/is_*), knivskarpa. Ingen 3D: kameran andas, flaket sjunker, hoppet åker in i bilden.
//   Hoppet    håll in för att ta sats, släpp när ringen når det ljusa bågen. För kort: du når inte fram. För långt: du glider av.
//   Flaket    sjunker medan du tvekar. Står du kvar för länge tar vattnet dig.
//   Mitt ute  slutar isen knaka. Du tittar ner. Något håller handen mot isens undersida.
//   Vattnet   tre gånger. Sedan är det över.
// Styrning   mellanslag, musknapp, fingret eller A håller och släpper. Esc eller B: kliv tillbaka (bara på första flaket).
// startIsflak({muted,touch,debug}) svarar med ett löfte: {result:'klar'|'tagen'|'klev', fall}.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const load=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s;});
// flaken i tur och ordning: bild, var nästa flak ligger i bilden (dit hoppet går), hur länge flaket bär (s), ringens fönster [från, till]
const FLAK=[
  {img:'is_0',to:[.24,.53],bär:99,fön:[.50,.72],txt:'Strandisen tar slut vid dina fötter. Sedan svart vatten, och flak som driver mot andra sidan.'},
  {img:'is_1',to:[.50,.47],bär:7.5,fön:[.54,.76]},
  {img:'is_2',to:[.48,.55],bär:6.5,fön:[.60,.79]},
  {img:'is_3',to:[.55,.41],bär:6.5,fön:[.46,.64],mitt:1},
  {img:'is_4',to:[.60,.42],bär:5.5,fön:[.66,.85]},
  {img:'is_5',to:[.50,.52],bär:6,fön:[.56,.75],sist:1}
];
const FALL=['Vattnet slår ihop över dig. Kylan är så stark att den känns som en smäll.\n\nDu hittar kanten. Du drar dig upp. Du vet inte hur.',
  'Igen. Svart, och tyngre nu. Något strök mot ditt ben där nere.\n\nDu kommer upp på flaket. Händerna känns inte längre.',
  'Hålet ovanför dig är så långt borta.'];
export async function startIsflak(o={}){
  const st=document.createElement('style');st.textContent=`#isflak{position:fixed;inset:0;z-index:80;background:#000;touch-action:none;cursor:none;transition:opacity .7s}#isflak.ut{opacity:0}
#isflak canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#isSub{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);width:min(760px,84vw);margin:0;text-align:center;font:italic 400 clamp(15px,2vw,24px)/1.35 var(--serif,Georgia,serif);color:rgba(240,234,222,.95);text-shadow:0 2px 14px #000,0 0 4px #000;opacity:0;transition:opacity .8s;white-space:pre-line;pointer-events:none}
#isSub.in{opacity:1}#isKeys{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;font:600 10px/1.2 var(--sans,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(233,228,216,.45);white-space:nowrap;pointer-events:none}
#isOff{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));font:600 11px/1 var(--sans,system-ui);letter-spacing:.12em;text-transform:uppercase;color:rgba(233,228,216,.7);background:rgba(10,12,14,.6);border:1px solid rgba(233,228,216,.25);border-radius:20px;padding:8px 14px;cursor:pointer}`;
  document.head.append(st);
  const box=document.createElement('div');box.id='isflak';box.style.opacity='0';
  box.innerHTML='<canvas></canvas><p id="isSub"></p><p id="isKeys"></p><button id="isOff" type="button">Kliv tillbaka</button>';document.body.append(box);
  const cv=box.querySelector('canvas'),g=cv.getContext('2d',{alpha:false}),sub=box.querySelector('#isSub'),keys=box.querySelector('#isKeys'),off=box.querySelector('#isOff');
  keys.textContent=o.touch?'håll fingret · släpp för att hoppa':'håll mellanslag, musknappen eller A · släpp för att hoppa · esc kliv tillbaka';
  // bilderna: full upplösning på stor skärm (knivskarpt), mindre på telefonen
  const big=!o.touch&&Math.max(innerWidth,innerHeight)*(devicePixelRatio||1)>1700,suf=big?'':'_m';
  const names=[...FLAK.map(f=>f.img),'is_mitt','is_fall','mb_naturum'],IMG={};
  await Promise.all(names.map(async n=>{IMG[n]=await load('img/'+n+suf+'.jpg?v=1')||await load('img/'+n+'_m.jpg?v=1');}));
  // ---------- ljud ----------
  let ac=null,master=null,bedG=null,waterG=null,lp=null;
  const noiseBuf=()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
  try{if(!o.muted){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.9;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(master);master.connect(ac.destination);
    const nb=noiseBuf();
    // vinden: brus genom ett mörkt filter
    const w=ac.createBufferSource();w.buffer=nb;w.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=380;bedG=ac.createGain();bedG.gain.value=.10;w.connect(wf);wf.connect(bedG);bedG.connect(lp);w.start();
    // vattnet mot isen: brus i ett smalt band som gungar
    const v=ac.createBufferSource();v.buffer=nb;v.loop=true;const vf=ac.createBiquadFilter();vf.type='bandpass';vf.frequency.value=620;vf.Q.value=1.4;waterG=ac.createGain();waterG.gain.value=.05;v.connect(vf);vf.connect(waterG);waterG.connect(lp);v.start();
    const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.23;lg.gain.value=.035;lfo.connect(lg);lg.connect(waterG.gain);lfo.start();}}catch(e){ac=null;}
  const burst=(dur,f0,f1,type,vol,q=.8)=>{if(!ac)return;const s=ac.createBufferSource();s.buffer=noiseBuf();const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;const gg=ac.createGain(),t=ac.currentTime;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(gg);gg.connect(lp);s.start(t);s.stop(t+dur+.05);};
  const thump=(f=55,vol=.6,d=.5)=>{if(!ac)return;const os=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime;os.frequency.setValueAtTime(f*1.8,t);os.frequency.exponentialRampToValueAtTime(f,t+.12);gg.gain.setValueAtTime(vol,t);gg.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(gg);gg.connect(lp);os.start(t);os.stop(t+d+.05);};
  const creak=()=>{if(!ac)return;for(let i=0;i<3;i++)setTimeout(()=>burst(.05+Math.random()*.07,900+Math.random()*1800,400,'bandpass',.18,9),i*(40+Math.random()*90));};
  const crack=()=>{burst(.35,5000,600,'highpass',.5,.5);thump(70,.35,.35);};
  const splash=()=>{burst(1.3,3500,180,'lowpass',.9,.6);thump(45,.9,.9);};
  const under=on=>{if(!ac)return;const t=ac.currentTime;lp.frequency.cancelScheduledValues(t);lp.frequency.setTargetAtTime(on?240:18000,t,on?.05:.4);};
  const silence=on=>{if(!ac)return;const t=ac.currentTime;bedG.gain.setTargetAtTime(on?0:.10,t,.25);waterG.gain.setTargetAtTime(on?0:.05,t,.25);};
  let heartT=0;
  // ---------- tillstånd ----------
  let W=0,H=0;const fit=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.width=Math.round(innerWidth*d);H=cv.height=Math.round(innerHeight*d);};fit();addEventListener('resize',fit);
  const S={i:0,img:FLAK[0].img,t0:performance.now(),hold:0,holdOn:false,charge:0,fall:0,mode:'stå',k:0,jumpT:0,shake:0,sink:0,done:null,dark:1,tilt:0,mitt:0};
  const say=(t,ms=5200)=>{sub.textContent=t;sub.classList.add('in');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>sub.classList.remove('in'),ms);};
  let res;const P=new Promise(r=>res=r);
  const end=r=>{if(S.done)return;S.done=r;box.classList.add('ut');setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('pointerup',release);try{ac&&ac.close();}catch{}box.remove();st.remove();res({result:r,fall:S.fall});},800);};
  // ---------- rita ----------
  // bilden täcker skärmen; z>1 zoomar in mot punkten (u,v); kameran andas och flaket sjunker (bilden glider upp och lutar)
  // rita bilden så att den täcker skärmen, inzoomad z gånger mot punkten (u,v)
  const view=(im,z,u,v,dx=0,dy=0,rot=0,bright=1)=>{if(!im)return;const s0=Math.max(W/im.width,H/im.height),s=s0*z,w=im.width*s,h=im.height*s;
    const px=u*im.width*s0+(W-im.width*s0)/2,py=v*im.height*s0+(H-im.height*s0)/2; // punkten på skärmen vid z=1
    const x=px-u*w,y=py-v*h;
    g.save();g.translate(W/2,H/2);g.rotate(rot);g.translate(-W/2+dx*W,-H/2+dy*H);g.filter=bright<.999?`brightness(${bright.toFixed(3)})`:'none';g.drawImage(im,x,y,w,h);g.restore();};
  const ring=(c,f0,f1,a)=>{const r=Math.min(W,H)*.055,cx=W/2,cy=H*.80;g.save();g.globalAlpha=a;g.lineCap='round';
    g.lineWidth=r*.10;g.strokeStyle='rgba(233,228,216,.16)';g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.stroke();
    const A=t=>-Math.PI/2+t*Math.PI*2;g.strokeStyle='rgba(205,228,240,.55)';g.lineWidth=r*.16;g.beginPath();g.arc(cx,cy,r,A(f0),A(f1));g.stroke();
    g.strokeStyle='rgba(250,244,232,.95)';g.lineWidth=r*.08;g.beginPath();g.arc(cx,cy,r,A(0),A(c));g.stroke();g.restore();};
  let raf=0,last=performance.now();
  const tick=now=>{raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;const F=FLAK[S.i],t=(now-S.t0)/1000;
    g.fillStyle='#000';g.fillRect(0,0,W,H);
    // andning och sjunkande
    const br=Math.sin(t*1.1)*.004,sway=Math.sin(t*.7)*.006;S.shake*=Math.pow(.02,dt);const sh=S.shake*(Math.random()-.5);
    if(S.mode==='stå'){
      if(S.holdOn)S.charge=Math.min(1.08,S.charge+dt*(.55+S.i*.03));
      if(F.bär<90){S.sink=clamp(t/F.bär,0,1);if(S.sink>=1&&!S.holdOn)return fall('sjönk');if(S.sink>.55&&Math.random()<dt*2.2)creak();}
      if(S.sink>.75){heartT-=dt;if(heartT<=0){heartT=.55-S.sink*.2;thump(48,.35,.25);}}
      const z=1.02+S.sink*.05,dy=br+S.sink*.035+sh*.01,rot=sway*.3+S.sink*.045*(S.i%2?1:-1)+sh*.01;
      view(IMG[S.img],z,.5,.5,sh*.01,dy,rot,1-S.sink*.35);
      if(S.mitt>0){g.save();g.globalAlpha=S.mitt;view(IMG.is_mitt,1.03,.5,.5,0,br,0,.9);g.restore();}
      if(F.bär<90||S.holdOn||S.charge>0)ring(Math.min(1,S.charge),F.fön[0],F.fön[1],S.holdOn||S.charge>0?.95:.55);
      // vattnet kryper upp: svart från nederkanten
      if(S.sink>.3){const gr=g.createLinearGradient(0,H,0,H*(1-S.sink*.5));gr.addColorStop(0,`rgba(0,0,0,${(S.sink-.3)*1.2})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}
    }else if(S.mode==='hopp'){const k=clamp((now-S.jumpT)/650,0,1),e=k*k*(3-2*k);
      if(k<.62){view(IMG[S.img],1.02+e*1.9,F.to[0],F.to[1],0,-Math.sin(k*Math.PI)*.05,0,1-e*.4);}
      else{const n=FLAK[S.i+1]?FLAK[S.i+1].img:'mb_naturum',q=(k-.62)/.38;view(IMG[n],1.35-q*.33,.5,.5,0,.03*(1-q),0,.6+q*.4);}
      if(k>=1){S.i++;S.img=FLAK[S.i]?FLAK[S.i].img:'mb_naturum';S.t0=now;S.charge=0;S.sink=0;S.shake=1;crack();S.mode='stå';
        if(!FLAK[S.i]){S.mode='i land';silence(false);say('Snön på stranden bär. Du ligger på knä i den och andas.\n\nBakom dig, ute i dimman, knäpper isen. Sedan är det tyst.',0);setTimeout(()=>end('klar'),4200);}
        else if(FLAK[S.i].mitt)mitt();}
    }else if(S.mode==='fall'){const k=clamp((now-S.jumpT)/1000,0,1);view(IMG.is_fall,1.05+k*.1,.5,.4,0,0,0,.8-k*.2);
      g.fillStyle=`rgba(0,6,10,${.25+Math.sin(t*3)*.05})`;g.fillRect(0,0,W,H);
    }else if(S.mode==='i land'){view(IMG.mb_naturum,1.02,.5,.5,0,br,0,1);}
    // mörker in och ut
    S.dark=lerp(S.dark,S.mode==='fall'?.15:0,1-Math.pow(.02,dt));if(S.dark>.01){g.fillStyle=`rgba(0,0,0,${S.dark})`;g.fillRect(0,0,W,H);}
  };
  // mitt ute: isen slutar knaka, du tittar ner
  const mitt=()=>{silence(true);const L=6400;S.t0=performance.now()+L;S.lockT=performance.now()+L;let a=0;const up=setInterval(()=>{a=Math.min(1,a+.05);S.mitt=a;if(a>=1)clearInterval(up);},40);
    setTimeout(()=>say('Under ytan, alldeles intill flaket: en hand. Fingrarna utspärrade.\n\nDen följer med.',4600),1300);
    setTimeout(()=>{thump(40,.8,.9);S.shake=2;},3000);
    setTimeout(()=>{const dn=setInterval(()=>{S.mitt=Math.max(0,S.mitt-.05);if(S.mitt<=0)clearInterval(dn);},40);silence(false);S.t0=performance.now();},L);};
  const fall=why=>{if(S.mode==='fall'||S.done)return;S.mode='fall';S.jumpT=performance.now();S.holdOn=false;S.charge=0;splash();under(true);S.fall++;
    if(S.fall>=3){say(FALL[2],0);setTimeout(()=>end('tagen'),3400);return;}
    say(FALL[S.fall-1],6000);setTimeout(()=>{under(false);S.mode='stå';S.t0=performance.now();S.sink=0;S.shake=1.4;thump(60,.5,.4);},4200);};
  const press=()=>{if(S.done||S.mode!=='stå'||(S.lockT&&performance.now()<S.lockT))return;if(ac&&ac.state==='suspended')ac.resume();S.holdOn=true;S.charge=0;};
  const release=()=>{if(!S.holdOn||S.mode!=='stå')return;S.holdOn=false;const F=FLAK[S.i],c=S.charge;
    if(c<F.fön[0]){burst(.25,1200,300,'lowpass',.3);S.jumpT=performance.now();S.mode='hopp-kort';return shortJump();}
    if(c>F.fön[1])return fall('för långt');
    burst(.4,900,200,'lowpass',.25);S.jumpT=performance.now();S.mode='hopp';};
  // för kort: du landar i vattnet framför flaket
  const shortJump=()=>{S.mode='hopp';const orig=FLAK[S.i].to;setTimeout(()=>{if(S.mode==='hopp'){S.mode='stå';fall('för kort');}},360);void orig;};
  // ---------- styrning ----------
  const kd=e=>{if(e.repeat)return;if(e.code==='Space'||e.key===' '){e.preventDefault();press();}if(e.key==='Escape'&&S.i===0&&S.mode==='stå')end('klev');};
  const ku=e=>{if(e.code==='Space'||e.key===' '){e.preventDefault();release();}};
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  cv.addEventListener('pointerdown',e=>{e.preventDefault();press();});addEventListener('pointerup',release);
  off.addEventListener('click',e=>{e.stopPropagation();if(S.i===0&&S.mode==='stå')end('klev');else say('Det finns ingen väg tillbaka härifrån. Bara framåt.',3000);});
  let padA=false;const pad=()=>{if(S.done)return;const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(p){const a=!!p.buttons[0]?.pressed;if(a&&!padA)press();if(!a&&padA)release();padA=a;if(p.buttons[1]?.pressed&&S.i===0&&S.mode==='stå')end('klev');}setTimeout(pad,30);};pad();
  if(o.debug)window.ISFLAK={S,end,press,release,fall,FLAK};
  requestAnimationFrame(()=>{box.style.opacity='1';});raf=requestAnimationFrame(tick);
  say(FLAK[0].txt,6500);
  return P;
}
