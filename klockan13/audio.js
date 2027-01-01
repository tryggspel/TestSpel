import {SoundField} from './vinterljud.mjs?v=21';
import {texture} from './platsljud.mjs?v=2019';
import {createScore,mix,reflect} from './klang.mjs?v=85';
// Syntetiskt ljud, inga ljudfiler: drönare, vind, kyrkklocka, glitch, steg, port, telefonsignal och viskningar.
import {renderMuzak,reverse,createMallScene} from './mallmusic.js?v=2';
import {createOLScene,createKyrkaScene,OL_PLACES,OL_SAY,KYRKA_PLACES,KYRKA_SAY,createOperaScene,OPERA_PLACES,OPERA_SAY,createHotelScene,HOTEL_PLACES,HOTEL_SAY,createResScene,RES_PLACES,RES_SAY,createRiverScene,RIVER_PLACES,RIVER_SAY} from './soundscapes.js?v=3';

// Var i gallerian man står: musikens nivå, hur mycket som tar sig igenom glaset (lågpass) och hur stort ekot är
const MALL={mall_ute:[.32,1100,.3],mall_gang:[.6,3200,.45],mall_atrium:[.9,7000,.65],mall_plan1:[.72,5500,.78]};
const MALL_SAY={tapeStop:'(musiken saktar in, som ett band som tar slut. Sedan tystnad.)',chime:'(ding-dong i högtalarna. Ingen säger något. Någon står vid mikrofonen och väntar.)',forwards:'(låten spelar framlänges nu. Långsamt. Som om den har hittat rätt håll.)'};

export function createAudio(){
  let environment,score,field;
  let ctx=null,master=null,amb=null,muted=false,noiseBuf=null,comp=null,bed=null,hush=1,crossNext=0,mf=null;
  const bedO={indoor:false,night:1,street:0,cross:0};
  const now=()=>ctx.currentTime;
  function noise(){if(noiseBuf)return noiseBuf;const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return noiseBuf=b;}
  function start(onReady){
    if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();
    master=ctx.createGain();master.gain.value=muted?0:.9;
    comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;mf=ctx.createBiquadFilter();mf.type='lowpass';mf.frequency.value=20000;mf.Q.value=.5;master.connect(mf);mf.connect(comp);comp.connect(ctx.destination);
    environment=ctx.createGain();environment.connect(master);
    score=createScore(ctx,master,environment,tone,nz);
    amb=ctx.createGain();amb.gain.value=0;amb.connect(environment);field=new SoundField(ctx,amb);amb.gain.linearRampToValueAtTime(1,now()+6);
    // drönare: två lågt stämda sågtänder genom lågpass, långsamt andande
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;lp.Q.value=.7;const dg=ctx.createGain();dg.gain.value=.06;lp.connect(dg);dg.connect(amb);
    for(const f of [41.2,41.9,61.7]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start();}
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.07;lg.gain.value=60;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
    // vind: bandpassat brus med svepande frekvens
    const ns=ctx.createBufferSource();ns.buffer=noise();ns.loop=true;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=500;bp.Q.value=.6;
    const wg=ctx.createGain();wg.gain.value=.05;ns.connect(bp);bed={dg,wg,bp};bp.connect(wg);
    bed.gust=ctx.createGain();wg.connect(bed.gust);
    if(ctx.createStereoPanner){
      bed.windPan=ctx.createStereoPanner();bed.gust.connect(bed.windPan);bed.windPan.connect(amb);
    }else bed.gust.connect(amb);
    const local=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
    local.type='bandpass';gain.gain.value=0;
    ns.connect(local);local.connect(gain);
    if(pan){gain.connect(pan);pan.connect(amb)}else gain.connect(amb);
    Object.assign(bed,{local,gain,pan});
    ns.start();
    const wl=ctx.createOscillator(),wlg=ctx.createGain();wl.frequency.value=.045;wlg.gain.value=320;wl.connect(wlg);wlg.connect(bp.frequency);wl.start();bed.wlg=wlg;
    const wl2=ctx.createOscillator(),wlg2=ctx.createGain();wl2.frequency.value=.11;wlg2.gain.value=.03;wl2.connect(wlg2);wlg2.connect(wg.gain);wl2.start();bed.wlg2=wlg2;
    // högt, svagt pip som kommer och går (tinnitus i kylan)
    const hi=ctx.createOscillator(),hg=ctx.createGain();hi.frequency.value=3520;hg.gain.value=0;hi.connect(hg);hg.connect(amb);hi.start();
    const hl=ctx.createOscillator(),hlg=ctx.createGain();hl.frequency.value=.023;hlg.gain.value=.0035;hl.connect(hlg);hlg.connect(hg.gain);hl.start();bed.hlg=hlg;
    // gatans eget lager: lyktornas surr (nätbrum med övertoner, svagt fladdrande). Övergångsställets tickande läggs ut av crossTick.
    const sg=ctx.createGain();sg.gain.value=0;sg.connect(amb);const slp=ctx.createBiquadFilter();slp.type='lowpass';slp.frequency.value=760;slp.connect(sg);
    for(const [f,a] of [[100,1],[200,.42],[300,.2],[500,.07],[700,.03]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.detune.value=(Math.random()-.5)*6;g.gain.value=a;o.connect(g);g.connect(slp);o.start();}
    const sl=ctx.createOscillator(),slg=ctx.createGain();sl.frequency.value=.31;slg.gain.value=.0025;sl.connect(slg);slg.connect(sg.gain);sl.start();bed.sg=sg;
    setInterval(crossTick,300);setBed();
    if(typeof onReady==="function")onReady({context:ctx,bed:amb,master});
  }
  // Grunden följer platsen och natten. Inomhus hörs vinden bara genom väggarna. Natt för natt tystnar staden, ett lager i taget:
  // övergångsstället slutar ticka (natt 4), lyktorna slutar surra (natt 7), vinden lägger sig (natt 10). Kvar blir drönaren och pipet i öronen.
  const WIND=[1,1,1,1,1,1,1,.92,.8,.34,.24,.18,.12];
  function setBed(o){Object.assign(bedO,o||{});if(!ctx||!bed)return;const t=now(),n=Math.max(1,Math.min(13,bedO.night||1)),k=(n-1)/12;
    const wind=(bedO.indoor?.2:1)*WIND[n-1]*hush;
    bed.wg.gain.setTargetAtTime(.05*wind,t,1.1);bed.wlg2.gain.setTargetAtTime(.03*wind,t,1.1);
    bed.bp.frequency.setTargetAtTime(bedO.indoor?230:500,t,1.1);bed.wlg.gain.setTargetAtTime(bedO.indoor?90:320,t,1.1);
    bed.hlg.gain.setTargetAtTime(.0035+.0045*k,t,2);bed.dg.gain.setTargetAtTime(.06*(1+.3*k),t,2);
    bed.sg.gain.setTargetAtTime(bedO.indoor||n>=7?0:.011*(bedO.street||0),t,.9);}
  // står du stilla sjunker vinden undan, så att platsens egna ljud kommer fram
  function still(on){hush=on?.42:1;setBed();}
  // uppvaknandet: allt hörs dovt, som genom vatten (k = 1), och klarnar (k = 0)
  function bedLevel(v){if(!ctx||!amb)return;amb.gain.cancelScheduledValues(now());amb.gain.setTargetAtTime(v,now(),.35);}
  function muffle(k){if(!ctx||!mf)return;mf.frequency.setTargetAtTime(20000*Math.pow(.015,Math.max(0,Math.min(1,k))),now(),.18);}
  function tickAt(t,lv){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700+3600*lv;lp.connect(amb);
    const n=ctx.createBufferSource();n.buffer=noise();const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=1650;b.Q.value=7;const g=ctx.createGain();n.connect(b);b.connect(g);g.connect(lp);env(g,t,.001,.09*lv,.03);n.start(t,Math.random()*2);n.stop(t+.07);
    const o=ctx.createOscillator(),og=ctx.createGain();o.frequency.setValueAtTime(980,t);o.frequency.exponentialRampToValueAtTime(700,t+.03);o.connect(og);og.connect(lp);env(og,t,.001,.022*lv,.035);o.start(t);o.stop(t+.08);}
  function crossTick(){if(!ctx||ctx.state!=='running')return;const lv=bedO.indoor||bedO.night>=4||muted?0:(bedO.cross||0);if(lv<=0){crossNext=0;return;}
    const t=now();if(crossNext<t)crossNext=t+.15;
    // tredje natten hoppar den över slag: något håller på att ta slut
    while(crossNext<t+.7){if(!(bedO.night===3&&Math.random()<.24))tickAt(crossNext,lv);crossNext+=.8;}}
  function env(g,t,a,peak,dec){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec);}
  // kyrkklocka: oharmoniska deltoner med lång avklingning
  function bell(t=now(),f=196,vol=.32){
    if(!ctx)return;const out=ctx.createGain();out.gain.value=vol;const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;if(pan){pan.pan.value=-.25;out.connect(pan);pan.connect(master);}else out.connect(master);
    const parts=[[.5,1,7],[1,.8,5],[1.19,.55,4],[1.56,.35,3],[2,.4,3.4],[2.51,.22,2.4],[2.66,.18,2.2],[3.01,.12,1.8],[4.1,.08,1.2]];
    for(const [m,a,d] of parts){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*m*(1+(Math.random()-.5)*.002);o.connect(g);g.connect(out);env(g,t,.004,a*.3,d);o.start(t);o.stop(t+d+.2);}
    const n=ctx.createBufferSource();n.buffer=noise();const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=2500;const ng=ctx.createGain();n.connect(hp);hp.connect(ng);ng.connect(out);env(ng,t,.001,.08,.08);n.start(t);n.stop(t+.2);
  }
  function toll(count=13,gap=1.75,onEach){if(!ctx)return 0;const t0=now()+.4;for(let i=0;i<count;i++){bell(t0+i*gap,i===12?185:196,i===12?.42:.32);if(onEach)setTimeout(()=>onEach(i+1),(.4+i*gap)*1000);}return (.4+count*gap)*1000;}
  function glitch(){
    if(!ctx)return;const t=now(),n=ctx.createBufferSource();n.buffer=noise();const g=ctx.createGain(),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(180,t+.5);f.Q.value=2;
    n.connect(f);f.connect(g);g.connect(master);g.gain.setValueAtTime(.0001,t);for(let i=0;i<9;i++){g.gain.setValueAtTime(Math.random()*.35,t+i*.045);}g.gain.exponentialRampToValueAtTime(.0001,t+.6);n.start(t);n.stop(t+.7);
    const o=ctx.createOscillator(),og=ctx.createGain();o.type='square';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(30,t+.5);o.connect(og);og.connect(master);env(og,t,.005,.06,.5);o.start(t);o.stop(t+.6);
  }
  function thump(t,vol=.5){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(32,t+.35);o.connect(g);g.connect(master);env(g,t,.004,vol,.45);o.start(t);o.stop(t+.5);
    const n=ctx.createBufferSource();n.buffer=noise();const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;const ng=ctx.createGain();n.connect(lp);lp.connect(ng);ng.connect(master);env(ng,t,.002,vol*.6,.2);n.start(t);n.stop(t+.3);}
  // fotsteg med underlag: snön knarrar (korta korn av brus), bron låter ihåligt, sten och golv klickar, och i passagen ekar det
  const crunchBufs=[];
  function crunch(){if(crunchBufs.length<6){const sr=ctx.sampleRate,len=Math.floor(sr*.26),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);let g=0;
    for(let i=0;i<len;i++){const tt=i/sr,e=Math.min(1,tt/.018)*Math.exp(-tt/.075);if(Math.random()<.012)g=.6+Math.random()*.6;g*=.93;d[i]=(Math.random()*2-1)*(g+.12)*e;}crunchBufs.push(b);return b;}
    return crunchBufs[Math.floor(Math.random()*crunchBufs.length)];}
  // Separat förstärkning bevarar berättelsens nattvisa dämpning.
  let previousWind=NaN,quietWind=false;
  function setWind(wind){
    if(!bed||Math.abs(wind-previousWind)<.02)return;
    previousWind=wind;
    const t=now();
    bed.gust.gain.setTargetAtTime((quietWind?.26:1)*(1+.58*Math.abs(wind)),t,.18);
    bed.windPan?.pan.setTargetAtTime(.42*wind,t,.22);
  }
  function landscape(point,quiet){
    if(!bed)return;
    const t=now(),night=Math.max(0,Math.min(12,(bedO.night||1)-1));
    quietWind=quiet;
    field.update(bedO.indoor||muted?null:point,night+1,quiet,WIND[night]*hush);
    const level=point&&!bedO.indoor&&!muted?point.gain*.034*WIND[night]*hush:0;
    bed.gain.gain.setTargetAtTime(level*(quiet?.16:1),t,.38);
    bed.gust.gain.setTargetAtTime((quiet?.26:1)*(1+.58*Math.abs(previousWind||0)),t,.34);
    if(!level)return;
    bed.local.frequency.setTargetAtTime(point.hz,t,.6);
    bed.local.Q.setTargetAtTime(point.q,t,.48);
    bed.pan?.pan.setTargetAtTime(point.pan,t,.16);
  }
  function step(o={}){if(!ctx)return;const kind=o.kind||'snow',t=now(),out=ctx.createGain(),pan=ctx.createStereoPanner?ctx.createStereoPanner():null;out.gain.value=o.vol??1;
    // Ett litet frö och samma snöprov bevarar anslaget vid återspelning.
    // Objektet finns bara i den lokala rörelsehistoriken.
    let seed=o.voice?.seed;
    const random=seed===undefined?Math.random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const space=o.space;
    // Snö dämpar de höga frekvenserna. En kort rullning följer hälen.
    const wood=o.material==='wood',wet=o.material==='slush';
    const soft=wet?.66:space?.powder||0,impact=space?.impact??1;
    if(space){
      // Två tidiga reflexer från olika håll. Ingen återkoppling eller extra ljudbuss.
      for(const side of [-1,1]){
        const delay=ctx.createDelay(.3),wall=ctx.createBiquadFilter(),gain=ctx.createGain();
        delay.delayTime.value=side<0?space.left:space.right;
        wall.type='lowpass';wall.frequency.value=1450+space.ice*1750;
        gain.gain.value=space.reflection*(1+side*space.pan);
        out.connect(delay);delay.connect(wall);wall.connect(gain);
        if(pan){
          const echo=ctx.createStereoPanner();
          echo.pan.value=side*.79;gain.connect(echo);echo.connect(master);
        }else gain.connect(master);
      }
      if(space.ice>.05){
        const scrape=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain();
        scrape.buffer=noise();bp.type='bandpass';bp.frequency.value=3200+space.speed*1200;bp.Q.value=1.8;
        scrape.connect(bp);bp.connect(g);g.connect(out);
        env(g,t,.018,.088*space.ice,.09+.13*space.speed);
        scrape.start(t,random()*2);scrape.stop(t+.32);
      }
    }
    if(pan){pan.pan.value=(o.side||0)*(space ? .22 : .14)+(space?.pan||0);out.connect(pan);pan.connect(master);}else out.connect(master);
    if(kind==='snow'||kind==='bridge'){const br=kind==='bridge',n=ctx.createBufferSource();n.buffer=o.voice?(o.voice.buffer??=crunch()):crunch();n.playbackRate.value=space ? .87+space.speed*.21+random()*.07-soft*.11 : .85+random()*.3;
      const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=wood?840:br?1100:(1500+random()*600)*(1-.32*soft);bp.Q.value=.8;const g=ctx.createGain();g.gain.value=impact*(br?.14:.26*(1-.63*(space?.ice||0)));n.connect(bp);bp.connect(g);g.connect(out);n.start(t+(space&&!br?.016+.035*soft:0));
      // tyngden i steget: ett mjukt dovt ljud i marken (på bron ett ihåligt dunk i plankor och järn)
      const o2=ctx.createOscillator(),g2=ctx.createGain();o2.frequency.setValueAtTime(wood?137:br?110:80,t);o2.frequency.exponentialRampToValueAtTime(45,t+.12);o2.connect(g2);g2.connect(out);env(g2,t,.004,impact*(br?.13:.05),br?.22:.1+.055*soft);o2.start(t);o2.stop(t+.3);
      if(br){const r=ctx.createBufferSource();r.buffer=noise();const rb=ctx.createBiquadFilter();rb.type='bandpass';rb.frequency.value=(wood?163:240)+random()*40;rb.Q.value=9;const rg=ctx.createGain();r.connect(rb);rb.connect(rg);rg.connect(out);env(rg,t,.003,.2,.16);r.start(t,random()*2);r.stop(t+.25);}}
    else{const n=ctx.createBufferSource();n.buffer=noise();const hp=ctx.createBiquadFilter();hp.type='bandpass';hp.frequency.value=2600+random()*900;hp.Q.value=1.2;const g=ctx.createGain();n.connect(hp);hp.connect(g);g.connect(out);env(g,t,.001,.12,.035);n.start(t,random()*2);n.stop(t+.08);
      const o2=ctx.createOscillator(),g2=ctx.createGain();o2.frequency.setValueAtTime(150,t);o2.frequency.exponentialRampToValueAtTime(70,t+.06);o2.connect(g2);g2.connect(out);env(g2,t,.002,.08,.07);o2.start(t);o2.stop(t+.12);
      const ec=kind==='echo',d=ctx.createDelay(1),fb=ctx.createGain(),lp=ctx.createBiquadFilter(),eg=ctx.createGain();d.delayTime.value=ec?.19:.07;fb.gain.value=ec?.42:.2;lp.type='lowpass';lp.frequency.value=1800;eg.gain.value=ec?.5:.22;
      out.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(eg);eg.connect(master);setTimeout(()=>{try{d.disconnect();fb.disconnect();lp.disconnect();eg.disconnect();}catch{}},2500);}
  }
  function steps(){if(!ctx)return;const t=now()+.2;for(let i=0;i<5;i++)thump(t+i*.62,.55+i*.1);}
  function door(){if(!ctx)return;const t=now();const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(48,t);for(let i=1;i<14;i++)o.frequency.setValueAtTime(40+Math.random()*30,t+i*.12);f.type='bandpass';f.frequency.value=700;f.Q.value=6;o.connect(f);f.connect(g);g.connect(master);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.3);g.gain.linearRampToValueAtTime(.0001,t+1.8);o.start(t);o.stop(t+1.9);thump(t+1.9,.6);}
  function lantern(){if(!ctx)return;const t=now();for(const [f,d] of [[880,1.6],[1318,1.2],[1760,.9]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g);g.connect(master);env(g,t,.01,.05,d);o.start(t);o.stop(t+d+.1);}}
  // gammal telefonklocka: två toner som klapprar 20 gånger i sekunden
  function ring(times=3,onDone){if(!ctx){onDone?.();return;}const t0=now()+.3;for(let r=0;r<times;r++){const t=t0+r*3;const o1=ctx.createOscillator(),o2=ctx.createOscillator(),am=ctx.createOscillator(),amg=ctx.createGain(),g=ctx.createGain();
    o1.frequency.value=1150;o2.frequency.value=1380;am.type='square';am.frequency.value=20;amg.gain.value=.5;am.connect(amg);amg.connect(g.gain);o1.connect(g);o2.connect(g);const v=ctx.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.09,t+.02);v.gain.setValueAtTime(.09,t+1.6);v.gain.linearRampToValueAtTime(0,t+1.65);g.gain.value=.5;g.connect(v);v.connect(master);
    for(const o of [o1,o2,am]){o.start(t);o.stop(t+1.7);}}setTimeout(()=>onDone?.(),(times*3+.3)*1000);}
  function whisper(){if(!ctx)return;const t=now(),n=ctx.createBufferSource();n.buffer=noise();const f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter();f1.type='bandpass';f2.type='bandpass';f1.Q.value=8;f2.Q.value=10;
    const g=ctx.createGain();n.connect(f1);n.connect(f2);f1.connect(g);f2.connect(g);const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;if(pan){pan.pan.value=Math.random()<.5?-.8:.8;g.connect(pan);pan.connect(master);}else g.connect(master);
    for(let i=0;i<8;i++){const tt=t+i*.16;f1.frequency.setValueAtTime(500+Math.random()*700,tt);f2.frequency.setValueAtTime(1500+Math.random()*1300,tt);}
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.2);g.gain.linearRampToValueAtTime(.05,t+.9);g.gain.linearRampToValueAtTime(0,t+1.4);n.start(t);n.stop(t+1.5);}
  function tick(){if(!ctx)return;const t=now(),o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=2200;o.connect(g);g.connect(master);env(g,t,.001,.05,.05);o.start(t);o.stop(t+.08);}
  // ---------- ekon från den riktiga staden: allt syntetiskt, avlägset och lite fel ----------
  function out(pan=0,vol=1){const g=ctx.createGain();g.gain.value=vol;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;g.connect(lp);
    if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;lp.connect(p);p.connect(master);}else lp.connect(master);return g;}
  const side=()=>(Math.random()<.5?-1:1)*(.4+Math.random()*.5);
  function nz(t,dur,f,q,vol,dst,type='bandpass'){const n=ctx.createBufferSource();n.buffer=noise();const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ctx.createGain();n.connect(b);b.connect(g);g.connect(dst);env(g,t,.01,vol,dur);n.start(t,Math.random()*2);n.stop(t+dur+.1);return b;}
  function tone(t,f,dur,vol,dst,type='sine'){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;o.connect(g);g.connect(dst);env(g,t,.005,vol,dur);o.start(t);o.stop(t+dur+.05);return o;}
  // cykelkedjan: ett tunt klick per länk
  function chain(){if(!ctx)return;const t=now(),d=dst(.6,.05),o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=2100+Math.random()*500;g.gain.setValueAtTime(.022,t);g.gain.exponentialRampToValueAtTime(.0001,t+.03);o.connect(g);g.connect(d);o.start(t);o.stop(t+.04);}
  // ett stön när det är tungt att gå: en kort utandning med lite röst i
  function grunt(o={}){if(!ctx)return;const t=now(),d=dst(.8,.12),v=(o.vol??1)*.07,dur=.38+Math.random()*.2;
    const nz=ctx.createBufferSource();nz.buffer=noise();const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(520,t);bp.frequency.linearRampToValueAtTime(300,t+dur);bp.Q.value=1.4;const g1=ctx.createGain();g1.gain.setValueAtTime(0,t);g1.gain.linearRampToValueAtTime(v,t+.05);g1.gain.exponentialRampToValueAtTime(.0005,t+dur);nz.connect(bp);bp.connect(g1);g1.connect(d);nz.start(t);nz.stop(t+dur+.05);
    const os=ctx.createOscillator();os.type='sawtooth';const f0=95+Math.random()*30;os.frequency.setValueAtTime(f0,t);os.frequency.linearRampToValueAtTime(f0*.78,t+dur);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;const g2=ctx.createGain();g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(v*.55,t+.06);g2.gain.exponentialRampToValueAtTime(.0005,t+dur*.8);os.connect(lp);lp.connect(g2);g2.connect(d);os.start(t);os.stop(t+dur);}
  const SFX={
    // resan över staden: ett sus som stiger när kameran lyfter och sjunker när den dyker, med ett dovt ryck
    rise(){const t=now(),d=out(0,.9),n=ctx.createBufferSource();n.buffer=noise();const b=ctx.createBiquadFilter();b.type='bandpass';b.Q.value=1.1;b.frequency.setValueAtTime(260,t);b.frequency.exponentialRampToValueAtTime(2600,t+.42);const g=ctx.createGain();n.connect(b);b.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.55);n.start(t,Math.random()*2);n.stop(t+.6);thump(t,.22);},
    dive(){const t=now(),d=out(0,.9),n=ctx.createBufferSource();n.buffer=noise();const b=ctx.createBiquadFilter();b.type='bandpass';b.Q.value=1.1;b.frequency.setValueAtTime(2400,t);b.frequency.exponentialRampToValueAtTime(240,t+.4);const g=ctx.createGain();n.connect(b);b.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.15,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.5);n.start(t,Math.random()*2);n.stop(t+.55);thump(t+.32,.3);},
    buzz(){const t=now(),d=out(0,.9);for(const k of [0,.45]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=150;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=320;o.connect(lp);lp.connect(g);g.connect(d);g.gain.setValueAtTime(0,t+k);g.gain.linearRampToValueAtTime(.12,t+k+.02);g.gain.setValueAtTime(.12,t+k+.3);g.gain.linearRampToValueAtTime(0,t+k+.33);o.start(t+k);o.stop(t+k+.35);}},
    laugh(){const t=now()+.05,d=out(side(),.8);for(let i=0;i<5;i++){const tt=t+i*.17,b=nz(tt,.12,700+Math.random()*300,6,.12,d);b.frequency.setValueAtTime(900+Math.random()*400,tt);b.frequency.linearRampToValueAtTime(600,tt+.12);}},
    slam(){thump(now()+.05,.35);nz(now()+.05,.15,1800,1,.05,out(side(),.7));},
    radio(){const t=now(),d=out(side(),.7);nz(t,1.6,1400,.8,.05,d);const o=tone(t+.3,440,1.1,.03,d,'triangle');o.frequency.setValueAtTime(440,t+.3);o.frequency.setValueAtTime(392,t+.7);o.frequency.setValueAtTime(330,t+1.0);},
    walk(){const t=now()+.1,d=out(side(),.8);for(let i=0;i<6;i++)nz(t+i*.34,.08,900+Math.random()*200,1.2,.09-i*.01,d);},
    bell(){const t=now(),d=out(side(),.6);tone(t,1760,.9,.06,d);tone(t+.16,1318,1.1,.06,d);},
    organ(){const t=now(),d=out(0,.5);for(const f of [130.8,155.6,196,246.9]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=(Math.random()-.5)*14;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;o.connect(lp);lp.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.4);g.gain.setValueAtTime(.035,t+1.6);g.gain.linearRampToValueAtTime(0,t+1.65);o.start(t);o.stop(t+1.7);}},
    ice(){const t=now(),d=out(side(),.9);for(let i=0;i<4;i++){const tt=t+i*.09+Math.random()*.05;nz(tt,.05,3000+Math.random()*2500,3,.14,d,'highpass');}thump(t+.05,.18);},
    dog(){const t=now(),d=out(side(),.5);for(const k of [0,.38]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(520,t+k);o.frequency.exponentialRampToValueAtTime(260,t+k+.14);const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=900;b.Q.value=2;o.connect(b);b.connect(g);g.connect(d);env(g,t+k,.01,.18,.14);o.start(t+k);o.stop(t+k+.2);}},
    hum(){const t=now(),d=out(0,.7);const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=58;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=220;o.connect(lp);lp.connect(g);g.connect(d);g.gain.setValueAtTime(.06,t);g.gain.setValueAtTime(.06,t+.8);g.gain.linearRampToValueAtTime(0,t+.9);g.gain.setValueAtTime(0,t+1.5);g.gain.linearRampToValueAtTime(.06,t+1.7);g.gain.linearRampToValueAtTime(0,t+2.6);o.start(t);o.stop(t+2.7);},
    pins(){const t=now(),d=out(side()*.5,.9);const r=nz(t,1.4,260,.7,.08,d,'lowpass');r.frequency.linearRampToValueAtTime(420,t+1.4);for(let i=0;i<9;i++)nz(t+1.4+Math.random()*.25,.06,2000+Math.random()*1500,4,.12,d);},
    cheer(){const t=now(),d=out(0,.6);const n=ctx.createBufferSource();n.buffer=noise();const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=1100;b.Q.value=.7;const g=ctx.createGain();n.connect(b);b.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.3);g.gain.linearRampToValueAtTime(.0,t+1.8);n.start(t);n.stop(t+1.9);},
    glass(){const t=now(),d=out(side(),.7);tone(t,2637,.6,.05,d);tone(t+.02,3136,.5,.04,d);tone(t+.25,2349,.6,.04,d);},
    // Hesa Fredrik på långt håll: en lång, hes ton som stiger och lägger sig, genom dimma
    siren(){const t=now(),d=out(0,.55);for(const f of [440,446]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.8,t);o.frequency.linearRampToValueAtTime(f,t+.8);o.frequency.setValueAtTime(f,t+2.2);o.frequency.linearRampToValueAtTime(f*.7,t+3);
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;o.connect(lp);lp.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.6);g.gain.setValueAtTime(.05,t+2.3);g.gain.linearRampToValueAtTime(0,t+3);o.start(t);o.stop(t+3.1);}},
    static(){const t=now(),d=out(side()*.4,.8);for(let i=0;i<4;i++)nz(t+i*.22+Math.random()*.08,.12,2200+Math.random()*1500,.6,.09,d);tone(t+.9,1000,.25,.03,d,'square');},
    vma(){const t=now(),d=out(0,.7);for(let i=0;i<3;i++){tone(t+i*.5,853,.22,.06,d,'square');tone(t+i*.5+.22,960,.22,.06,d,'square');}},
    chime(){const t=now(),d=out(0,.6);tone(t,659.3,1.5,.05,d);tone(t+.6,523.3,2,.05,d);},
    page(){const t=now(),d=out(0,.8);nz(t,.25,3500,.8,.06,d,'highpass');nz(t+.18,.2,2500,.8,.04,d,'highpass');}
  };
  // ---------- de stora ögonblicken: egen buss förbi resten av ljudet (så att staden kan tystna medan detta hörs), med ett stort rum ----------
  let fxb=null,room=null;
  // riktningen: allt som låter de närmaste sekunderna kommer från vänster (-1) eller höger (1)
  let panN=null;function panTo(p,sec=4){try{bus();if(!panN)return;const t=now();panN.pan.cancelScheduledValues(t);panN.pan.setTargetAtTime(p,t,.03);panN.pan.setTargetAtTime(0,t+sec,.4);}catch{}}
  function bus(){if(fxb)return fxb;fxb=ctx.createGain();fxb.gain.value=muted?0:1;panN=ctx.createStereoPanner?ctx.createStereoPanner():null;if(panN){fxb.connect(panN);panN.connect(comp);}else fxb.connect(comp);
    // rummet: en lång efterklang (kyrka), räknad ur avklingande brus
    const len=Math.floor(ctx.sampleRate*4.2),b=ctx.createBuffer(2,len,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
    room=ctx.createConvolver();room.buffer=b;const wet=ctx.createGain();wet.gain.value=.55;room.connect(wet);wet.connect(fxb);return fxb;}
  function dst(dry=1,wet=1){const g=ctx.createGain(),o=bus();g.gain.value=dry;g.connect(o);if(wet>0){const w=ctx.createGain();w.gain.value=wet;g.connect(w);w.connect(room);}return g;}
  function saws(t0,t1,freqs,dest,det=5){for(const f of freqs)for(const dv of [-det,det]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dv;o.connect(dest);o.start(t0);o.stop(t1);}}
  function boomAt(t,vol=1,dest){const d=dest||dst(1,.8);const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(24,t+1.4);o.connect(g);g.connect(d);env(g,t,.005,.9*vol,1.6);o.start(t);o.stop(t+1.8);
    const n=ctx.createBufferSource();n.buffer=noise();const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(1800,t);lp.frequency.exponentialRampToValueAtTime(120,t+1.2);const ng=ctx.createGain();n.connect(lp);lp.connect(ng);ng.connect(d);env(ng,t,.002,.6*vol,1.3);n.start(t);n.stop(t+1.5);}
  function bellTo(t,f,vol,d){const parts=[[.5,1,8],[1,.8,6],[1.19,.55,5],[1.56,.35,3.5],[2,.4,4],[2.51,.22,2.6],[3.01,.12,2]];for(const [m,a,dc] of parts){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*m;o.connect(g);g.connect(d);env(g,t,.004,a*vol,dc);o.start(t);o.stop(t+dc+.2);}}
  let swellN=Math.floor(Math.random()*3),lastSwell='';
  const BIG={
    // Orgel och kör i moll som växer i fem sekunder mot en smäll. Det som kommer efter är aldrig ljust:
    // dom   = moll som klingar ut, låga klockor, inget glitter (Domkyrkans port)
    // sjunk = ackordet sjunker ett halvt tonsteg och tappar luften, som en orgel när strömmen går
    // kluster = smällen lämnar ett skavande kluster (små sekunder, tritonus) som svävar och dör
    // tyst  = allt klipps vid smällen. Kvar blir en enda låg klocka och ett andetag
    swell(v){const VS=['sjunk','kluster','tyst'];let k=v;if(!VS.includes(k)&&k!=='dom'){k=VS[(swellN++ +Math.floor(Math.random()*2))%3];if(k===lastSwell)k=VS[(VS.indexOf(k)+1)%3];}lastSwell=k;
      const t=now(),d=dst(1,1),peak=t+5.2,end=t+(k==='tyst'?9:13);
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(160,t);lp.frequency.exponentialRampToValueAtTime(3000,peak);lp.frequency.setValueAtTime(k==='kluster'?2600:1800,peak+.05);lp.frequency.exponentialRampToValueAtTime(500,end);lp.connect(d);
      const g1=ctx.createGain();g1.gain.setValueAtTime(0,t);g1.gain.linearRampToValueAtTime(.07,peak-.05);g1.gain.setValueAtTime(0,peak);g1.connect(lp);
      saws(t,peak+.05,[73.4,110,146.8,174.6,220,293.7,349.2],g1);
      if(k!=='tyst'){const g2=ctx.createGain();g2.gain.setValueAtTime(0,peak-.02);g2.gain.linearRampToValueAtTime(k==='kluster'?.075:.07,peak+.1);g2.gain.setValueAtTime(k==='kluster'?.06:.07,peak+2.5);g2.gain.exponentialRampToValueAtTime(.0001,end);g2.connect(lp);
        const fr=k==='kluster'?[73.4,77.8,103.8,146.8,155.6,207.7,311.1]:[73.4,110,146.8,174.6,220,293.7,349.2];
        for(const f of fr)for(const dv of [-9,9]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dv;
          if(k==='sjunk'){o.detune.setValueAtTime(dv,peak+1.2);o.detune.linearRampToValueAtTime(dv-100,peak+5.5);o.detune.linearRampToValueAtTime(dv-140,end);}
          o.connect(g2);o.start(peak-.02);o.stop(end);}}
      // kören: brus genom formanterna, ett mörkt "oo" som inte lyfter vid smällen
      for(const [f,q,vv] of [[430,12,.5],[820,14,.3],[2300,18,.08]]){const n=ctx.createBufferSource();n.buffer=noise();n.loop=true;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;const g=ctx.createGain();n.connect(bp);bp.connect(g);g.connect(d);
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vv*.8,peak);if(k==='tyst')g.gain.setValueAtTime(0,peak+.02);else g.gain.exponentialRampToValueAtTime(.0001,end);n.start(t);n.stop(end+.1);}
      const sub=ctx.createOscillator(),sg=ctx.createGain();sub.frequency.setValueAtTime(30,t);sub.frequency.linearRampToValueAtTime(42,peak);sub.connect(sg);sg.connect(d);sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(.32,peak);sg.gain.setValueAtTime(0,peak+.02);sub.start(t);sub.stop(peak+.1);
      const n=ctx.createBufferSource();n.buffer=noise();n.loop=true;const hp=ctx.createBiquadFilter();hp.type='bandpass';hp.Q.value=.9;hp.frequency.setValueAtTime(260,t+2);hp.frequency.exponentialRampToValueAtTime(4500,peak);const ng=ctx.createGain();n.connect(hp);hp.connect(ng);ng.connect(d);ng.gain.setValueAtTime(0,t+2);ng.gain.linearRampToValueAtTime(.1,peak-.03);ng.gain.setValueAtTime(0,peak);n.start(t+2);n.stop(peak+.1);
      boomAt(peak,1.1,d);
      if(k==='dom')for(const [q,f,vv] of [[0,73.4,.34],[1.1,110,.24],[2.3,69.3,.26],[3.6,73.4,.2]])bellTo(peak+q,f,vv,d);
      else if(k==='sjunk')bellTo(peak+2.4,69.3,.22,d);
      else if(k==='tyst'){bellTo(peak+2.2,55,.28,d);const br=ctx.createBufferSource();br.buffer=noise();const bf=ctx.createBiquadFilter();bf.type='bandpass';bf.frequency.value=700;bf.Q.value=.7;const bg=ctx.createGain();br.connect(bf);bf.connect(bg);bg.connect(d);bg.gain.setValueAtTime(0,peak+4);bg.gain.linearRampToValueAtTime(.05,peak+5.2);bg.gain.linearRampToValueAtTime(0,peak+7);br.start(peak+4);br.stop(peak+7.2);}
      return 5.2;},
    boom(v){boomAt(now()+.02,v||1);},
    // trettonde slaget: djupare och starkare än de andra, med smäll
    midnight(){bell(now()+.01,196,.21);},
    bell13(){const t=now()+.02,d=dst(1,1.2);bellTo(t,130.8,.6,d);boomAt(t,.9,d);},
    // ett sus som stiger i flera sekunder (prologen)
    riser(dur){const t=now(),D=dur||12,d=dst(1,.6),n=ctx.createBufferSource();n.buffer=noise();n.loop=true;const b=ctx.createBiquadFilter();b.type='bandpass';b.Q.value=1.4;b.frequency.setValueAtTime(120,t);b.frequency.exponentialRampToValueAtTime(5200,t+D);const g=ctx.createGain();n.connect(b);b.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11,t+D);g.gain.setValueAtTime(0,t+D+.01);n.start(t);n.stop(t+D+.1);
      const o=ctx.createOscillator(),og=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(55,t);o.frequency.exponentialRampToValueAtTime(220,t+D);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;o.connect(lp);lp.connect(og);og.connect(d);og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.05,t+D);og.gain.setValueAtTime(0,t+D+.01);o.start(t);o.stop(t+D+.1);},
    // bowlingklotet: mullret längs banan som tonar bort, och sedan käglorna
    roll(dur){const t=now(),D=dur||3,d=dst(1,.5),n=ctx.createBufferSource();n.buffer=noise();n.loop=true;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(220,t);lp.frequency.linearRampToValueAtTime(420,t+D);const g=ctx.createGain();n.connect(lp);lp.connect(g);g.connect(d);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.5);g.gain.linearRampToValueAtTime(.09,t+D);g.gain.setValueAtTime(0,t+D+.02);n.start(t);n.stop(t+D+.1);
      for(let i=0;i<11;i++){const tt=t+D+Math.random()*.32;const b=ctx.createBufferSource();b.buffer=noise();const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1600+Math.random()*1800;f.Q.value=5;const gg=ctx.createGain();b.connect(f);f.connect(gg);gg.connect(d);env(gg,tt,.001,.2,.09);b.start(tt,Math.random()*2);b.stop(tt+.15);}
      const o=ctx.createOscillator(),og=ctx.createGain();o.frequency.setValueAtTime(140,t+D);o.frequency.exponentialRampToValueAtTime(60,t+D+.2);o.connect(og);og.connect(d);env(og,t+D,.003,.25,.25);o.start(t+D);o.stop(t+D+.3);},
    // kundvagnen: hjulen skramlar på stengolvet en kort stund, och korgen klirrar till när den stannar
    cart(){const t=now(),d=dst(1,.5);for(let i=0;i<10;i++){const tt=t+i*.075*(1+i*.06),b=ctx.createBufferSource();b.buffer=noise();const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1800+Math.random()*900;f.Q.value=4;const g=ctx.createGain();b.connect(f);f.connect(g);g.connect(d);env(g,tt,.002,.09*(1-i/12),.05);b.start(tt,Math.random()*2);b.stop(tt+.08);}
      const n=ctx.createBufferSource();n.buffer=noise();const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const g=ctx.createGain();n.connect(lp);lp.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.15);g.gain.linearRampToValueAtTime(0,t+1.1);n.start(t);n.stop(t+1.2);
      for(const f of [2637,3520]){const o=ctx.createOscillator(),gg=ctx.createGain();o.frequency.value=f;o.connect(gg);gg.connect(d);env(gg,t+1.08,.002,.02,.5);o.start(t+1.08);o.stop(t+1.7);}},
    // hjärtslag: dubbelslag, långsamt
    heart(n){const t=now()+.05,d=dst(1,.2);for(let i=0;i<(n||4);i++){for(const [k,v] of [[0,.7],[.22,.45]]){const tt=t+i*1.05+k,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(62,tt);o.frequency.exponentialRampToValueAtTime(34,tt+.18);o.connect(g);g.connect(d);env(g,tt,.006,v,.22);o.start(tt);o.stop(tt+.3);}}},
    // glas som spricker: små klickar och en klingande ton
    crack(){const t=now(),d=dst(1,.7);for(let i=0;i<14;i++){const tt=t+i*.018+Math.random()*.03,b=ctx.createBufferSource();b.buffer=noise();const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=3500+Math.random()*3000;const g=ctx.createGain();b.connect(f);f.connect(g);g.connect(d);env(g,tt,.001,.25,.04);b.start(tt,Math.random()*2);b.stop(tt+.06);}
      for(const f of [2793,3322,4186]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g);g.connect(d);env(g,t+.02,.002,.03,1.6);o.start(t);o.stop(t+1.8);}},
    // ett lågt, utdraget andetag, alldeles nära
    breath(){const t=now()+.05,d=dst(1,.3),n=ctx.createBufferSource();n.buffer=noise();const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(500,t);b.frequency.linearRampToValueAtTime(900,t+1.2);b.Q.value=1.6;const g=ctx.createGain();n.connect(b);b.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.5);g.gain.linearRampToValueAtTime(0,t+1.7);n.start(t);n.stop(t+1.8);}
  };
  // ---------- musik och ljud som texten berättar om: det som står i rutan ska också höras ----------
  // Allt går genom en egen ratt, så att det kan tystna mitt i en ton (när rutan stängs eller texten säger det).
  let mus=null;
  function stopMus(fade=.25){if(!mus||!ctx)return;const m=mus;mus=null;m.tm.forEach(clearTimeout);try{const t=now();m.g.gain.cancelScheduledValues(t);m.g.gain.setValueAtTime(m.g.gain.value,t);m.g.gain.linearRampToValueAtTime(0,t+fade);}catch{}setTimeout(()=>{try{m.g.disconnect();}catch{}},fade*1000+200);}
  // o: vol, pan, wet (rummet), lp (dämpat, långt bort eller bakom glas), hp (tunt och plåtigt), keep (lägg till utan att tysta det som spelar)
  function musOut(o={}){if(!o.keep)stopMus(.2);const g=ctx.createGain();g.gain.value=o.vol??1;let n=g;
    if(o.lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;n.connect(f);n=f;}
    if(o.hp){const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=o.hp;n.connect(f);n=f;}
    if(o.pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=o.pan;n.connect(p);n=p;}
    n.connect(dst(1,o.wet??.4));const m={g,tm:[]};if(!o.keep)mus=m;else if(mus)mus.tm.push(setTimeout(()=>{try{g.disconnect();}catch{}},60000));return g;}
  const later=(ms,f)=>{const id=setTimeout(()=>{try{f();}catch{}},ms);if(mus)mus.tm.push(id);return id;};
  const HZ=n=>440*Math.pow(2,(n-69)/12);
  // speldosans tand: ren ton med ett hårt litet anslag och en oharmonisk överton
  function tine(t,f,vol,d,dec=1.5){for(const [m,a,dc] of [[1,1,dec],[2.76,.22,dec*.35],[5.4,.08,.12]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*m;o.connect(g);g.connect(d);env(g,t,.002,vol*a,dc);o.start(t);o.stop(t+dc+.1);}}
  // vissling: ren ton som glider in, lite vibrato, luft runt
  function whistle(t,f,dur,vol,d){const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();o.frequency.setValueAtTime(f*.955,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);l.frequency.value=5.6;lg.gain.value=f*.006;l.connect(lg);lg.connect(o.frequency);
    o.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.05);g.gain.setValueAtTime(vol,t+dur-.06);g.gain.linearRampToValueAtTime(0,t+dur);o.start(t);l.start(t);o.stop(t+dur+.05);l.stop(t+dur+.05);
    const n=ctx.createBufferSource();n.buffer=noise();const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=14;const ng=ctx.createGain();n.connect(b);b.connect(ng);ng.connect(d);ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(vol*.5,t+.04);ng.gain.linearRampToValueAtTime(0,t+dur);n.start(t,Math.random()*2);n.stop(t+dur+.05);}
  // positivets pipa: ihålig ton som svajar, med ett litet blås i anslaget
  function pipe(t,f,dur,vol,d,wow=0){for(const [m,ty,a] of [[1,'square',.5],[2,'triangle',.35],[.5,'triangle',.25]]){const o=ctx.createOscillator(),g=ctx.createGain();o.type=ty;o.frequency.value=f*m;o.detune.value=wow+(Math.random()-.5)*8;o.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.035);g.gain.setValueAtTime(vol*a,t+Math.max(.05,dur-.05));g.gain.linearRampToValueAtTime(0,t+dur);o.start(t);o.stop(t+dur+.05);}
    nz(t,.05,f*2,2,vol*.25,d);}
  // röst utan ord: sågtänder genom munnens formanter. barn = ljusare formanter
  function voice(t,f,dur,vol,d,o={}){const F=o.barn?[[620,9,1],[1350,10,.5],[3200,12,.12]]:o.hum?[[260,5,1],[700,6,.08]]:[[520,9,1],[1050,10,.45],[2700,12,.1]],at=o.at??.12,mix=ctx.createGain();mix.gain.setValueAtTime(0,t);mix.gain.linearRampToValueAtTime(vol,t+at);mix.gain.setValueAtTime(vol,t+Math.max(at,dur-(o.rel??.12)));mix.gain.linearRampToValueAtTime(0,t+dur);mix.connect(d);
    const src=ctx.createGain();for(const dv of (o.n===1?[0]:[-11,0,9])){const os=ctx.createOscillator();os.type='sawtooth';os.frequency.value=f;os.detune.value=dv+(Math.random()-.5)*6;if(o.vib){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=4.8+Math.random();lg.gain.value=f*.007;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+dur+.1);}os.connect(src);os.start(t);os.stop(t+dur+.1);}
    for(const [ff,q,a] of F){const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=ff;b.Q.value=q;const g=ctx.createGain();g.gain.value=a;src.connect(b);b.connect(g);g.connect(mix);}}
  function knock(t,vol,d){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(95,t+.06);o.connect(g);g.connect(d);env(g,t,.002,vol,.09);o.start(t);o.stop(t+.15);nz(t,.03,900,1.2,vol*.5,d);}
  function ringBurst(t,dur,vol,d,f1=1150,f2=1380,rate=20){const o1=ctx.createOscillator(),o2=ctx.createOscillator(),am=ctx.createOscillator(),amg=ctx.createGain(),g=ctx.createGain(),v=ctx.createGain();o1.frequency.value=f1;o2.frequency.value=f2;am.type='square';am.frequency.value=rate;amg.gain.value=.5;am.connect(amg);amg.connect(g.gain);g.gain.value=.5;o1.connect(g);o2.connect(g);g.connect(v);v.connect(d);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.02);v.gain.setValueAtTime(vol,t+dur-.04);v.gain.linearRampToValueAtTime(0,t+dur);for(const o of [o1,o2,am]){o.start(t);o.stop(t+dur+.05);}}
  // Stilla natt (Gruber 1818), i åttondelar: [ton, längd]
  const STILLA=[[79,3],[81,1],[79,2],[76,6],[79,3],[81,1],[79,2],[76,6],[86,4],[86,2],[83,6],[84,4],[84,2],[79,6],[81,4],[81,2],[84,3],[83,1],[81,2],[79,3],[81,1],[79,2],[76,6]];
  // de fyra tonerna: Robins melodi. Någon visslar den på stan, och någon nynnar den i Värmeverket.
  const FYRA=[[0,1],[3,1],[2,1],[-5,2]];
  function fyra(t0,base,unit,fn){let t=t0;for(const [n,l] of FYRA){fn(t,HZ(base+n),l*unit*.92);t+=l*unit;}return t;}
  // positivets vals i moll: de tre första tonerna är de som hörs natten innan
  const VALS=[[62,1],[65,1],[69,1],[69,2],[67,1],[65,1],[64,1],[62,1],[64,3],[60,1],[64,1],[67,1],[67,2],[65,1],[64,1],[62,1],[61,1],[62,3],
              [65,1],[69,1],[74,1],[74,2],[72,1],[70,1],[69,1],[67,1],[69,3],[70,1],[69,1],[67,1],[65,2],[64,1],[62,1],[64,1],[61,1],[62,3]];
  const VALSBAS=[38,38,38,33,36,36,33,38,38,38,43,38,43,38,33,38];
  // psalmen ur brunnen: tolv toner, en per siffra. Den slutar utan att komma hem.
  const PSALM=[62,62,64,65,64,62,65,67,69,67,65,64];
  const MUS={
    tyst(){stopMus(.15);},
    // Granen: julsången går för långsamt och allt långsammare, och sjunker när fjädern tar slut
    speldosa(){const d=musOut({vol:.9,wet:.35,lp:5200}),t0=now()+.15;let t=t0,k=1;const N=STILLA.length;
      STILLA.forEach(([n,l],i)=>{const sag=i>N-8?Math.pow(2,-(i-(N-8))*.035/1.2):1;tine(t,HZ(n+12)*sag,.075,d,1.7);if(i===0||l>=4||i%4===0)tine(t,HZ(n-12)*sag,.03,d,2);t+=l*.3*k;k*=1.045;});},
    // Den stannar mitt i en ton. Nyckeln vrids tretton varv. Sedan börjar den om, i rätt fart.
    veva(){stopMus(.03);const d=musOut({vol:.9,wet:.25}),t0=now()+.9;for(let v=0;v<13;v++)for(let c=0;c<4;c++){const tt=t0+v*.36+c*.045;nz(tt,.02,2600+c*260+Math.random()*300,5,.45,d);}
      let t=t0+13*.36+.7;STILLA.slice(0,4).forEach(([n,l])=>{tine(t,HZ(n+12),.06,d,1.7);t+=l*.24;});},
    // Visslingen: bakom dig (dämpad, åt sidan), sedan framifrån (nära, mitt i)
    vissla(){const d=musOut({vol:.55,wet:.7,lp:2400,pan:-.75});let t=now()+.3;for(let r=0;r<3;r++)t=fyra(t,84,.3,(tt,f,l)=>whistle(tt,f,l,.07,d))+.75;},
    vissla2(){const d=musOut({vol:1,wet:.3});let t=now()+.5;for(let r=0;r<2;r++)t=fyra(t,84,.3,(tt,f,l)=>whistle(tt,f,l,.1,d))+.75;},
    // Värmeverket: någon nynnar samma fyra toner. Sedan fortare.
    nynna(){const d=musOut({vol:.9,wet:.8,lp:900,keep:true});let t=now()+1.6;for(let r=0;r<3;r++)t=fyra(t,57,.52,(tt,f,l)=>voice(tt,f,l,.09,d,{hum:1,n:1,vib:1}))+1.3;},
    nynna2(){stopMus(.1);const d=musOut({vol:1,wet:.8,lp:1000});let t=now()+2.2;for(let r=0;r<4;r++)t=fyra(t,57,.36,(tt,f,l)=>voice(tt,f,l,.1,d,{hum:1,n:1,vib:1}))+.5;},
    // Operan: en kör som håller samma ton, utan att andas
    korton(){const d=musOut({vol:.9,wet:1,lp:1700}),t=now()+.2;for(const n of [45,57,57,69])voice(t,HZ(n),13,.035,d,{at:1.6,rel:.4});},
    // Isen sjunger: långa toner som faller, och sedan knackningar underifrån
    issang(){const d=musOut({vol:1,wet:1}),t0=now()+.2;[0,1.3,2.1,3.6,4.4].forEach((k,i)=>{const t=t0+k,f=[1500,2100,1250,1800,980][i],dur=[1.3,.9,1.6,1,1.8][i];for(const [m,a] of [[1,.1],[1.5,.04]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(f*m,t);o.frequency.exponentialRampToValueAtTime(f*m*.22,t+dur);o.connect(g);g.connect(d);env(g,t,.004,a,dur);o.start(t);o.stop(t+dur+.1);}});
      const dk=musOut({vol:1,wet:.5,lp:700,keep:true});for(const k of [0,.38,.76])knock(t0+6.6+k,.28,dk);},
    // Positivet i Mariebergsskogen: tre toner, om och om igen, långt borta
    positiv3(){const d=musOut({vol:.6,wet:.9,lp:1900});let t=now()+.3;for(let r=0;r<6;r++){VALS.slice(0,3).forEach(([n,l])=>{pipe(t,HZ(n+12),.4,.05,d,Math.sin(t*1.3)*14);t+=.44;});t+=.44;}later(4200,()=>SFX.laugh());},
    // Hela melodin. Den saktar in mot slutet.
    positiv(){const d=musOut({vol:.75,wet:.8,lp:2600});let t=now()+.3,q=.46,beat=0;
      VALS.forEach(([n,l],i)=>{if(i>VALS.length-7)q*=1.07;if(beat%3===0){const b=VALSBAS[(beat/3)%16];pipe(t,HZ(b+12),q*1.1,.04,d);pipe(t+q,HZ(b+24),q*.5,.016,d);pipe(t+q*2,HZ(b+24),q*.5,.016,d);}
        pipe(t,HZ(n+12),l*q*.96,.05,d,Math.sin(t*1.1)*12);t+=l*q;beat+=l;});},
    // Barnen i brunnen: räkning som en psalm. Tolv toner, och sedan väntar de.
    psalm(){const d=musOut({vol:.9,wet:1,lp:1500});let t=now()+.4;PSALM.forEach((n,i)=>{const l=i===11?2.6:.95;for(const dn of [0,0,12])voice(t,HZ(n+dn),l*.9,dn?.012:.03,d,{barn:1,at:.09,rel:.2});t+=.95;});},
    // Musik ur någons hörlurar: tunt och plåtigt, tätt bakom örat
    lurar(){const d=musOut({vol:.9,wet:.05,hp:2200,pan:-.8}),t0=now()+.2,s=.125,A=[69,72,76,72,69,72,77,72,67,71,74,71,64,67,71,76];
      for(let i=0;i<112;i++){const t=t0+i*s;nz(t,.02,7000,1,i%4===2?.2:.09,d,'highpass');if(i%8===0)nz(t,.05,2500,1.5,.2,d);const o=tone(t,HZ(A[i%16]+12),s*.8,.1,d,'square');}},
    // gammal telefon av metall, långt bort
    tfn(){const d=musOut({vol:.7,wet:.9,lp:2300,pan:side()*.6}),t=now()+.3;ringBurst(t,1.5,.08,d);ringBurst(t+3,1.1,.07,d);},
    // kontorstelefon bakom glas: den ringer länge, sedan lyfter någon luren
    kontor(){const d=musOut({vol:.6,wet:.5,lp:1500}),t=now()+.3;for(let r=0;r<4;r++){ringBurst(t+r*2.4,.4,.08,d,1000,1333,16);ringBurst(t+r*2.4+.6,r===3?.15:.4,.08,d,1000,1333,16);}knock(t+4*2.4-1.1,.12,d);},
    // en mobil som ringer dovt, som genom ett täcke
    mobil(){const d=musOut({vol:.9,wet:.2,lp:620}),t0=now()+2.6;for(let r=0;r<3;r++){const t=t0+r*2.1;[76,79,83,79,76,79].forEach((n,i)=>tone(t+i*.16,HZ(n),.2,.14,d,'triangle'));for(let b=0;b<2;b++){const o=tone(t+b*.5,150,.35,.1,d,'square');}}},
    // ringklockan på disken, som ringer någon annanstans
    pingla(){const d=musOut({vol:.6,wet:1,lp:3800}),t=now()+1.1;for(const [f,a,dc] of [[2093,.09,1.6],[5240,.03,.6],[7800,.012,.3]])tone(t,f,dc,a,d);},
    skolklocka(){const d=musOut({vol:.5,wet:.9,lp:3600,pan:side()*.5}),t=now()+.1;ringBurst(t,2.6,.07,d,1900,2750,23);ringBurst(t,2.6,.03,d,4100,5300,23);},
    krita(){const d=musOut({vol:.35,wet:.5,keep:true});let t=now()+2.2;for(let i=0;i<3;i++){const o=ctx.createOscillator(),b=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(2600+Math.random()*300,t);o.frequency.linearRampToValueAtTime(3300+Math.random()*400,t+.3);b.type='bandpass';b.frequency.value=3100;b.Q.value=9;o.connect(b);b.connect(g);g.connect(d);env(g,t,.03,.12,.3);o.start(t);o.stop(t+.4);t+=.55+Math.random()*.2;}},
    // hjärtmonitorn: pip som blir fortare. Sedan en enda lång ton.
    monitor(){const d=musOut({vol:.6,wet:.15});let t=now()+.3,g=.9;for(let i=0;i<16;i++){tone(t,880,.1,.26,d);t+=g;g=Math.max(.42,g*.94);}},
    flatline(){stopMus(.02);const d=musOut({vol:.6,wet:.15}),t=now()+.05,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;o.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.1,t+.02);g.gain.setValueAtTime(.1,t+4.2);g.gain.linearRampToValueAtTime(0,t+4.22);o.start(t);o.stop(t+4.3);},
    // någon knackar inifrån väggen: tre gånger, paus, tre gånger
    knack(){const d=musOut({vol:1,wet:.3,lp:800}),t=now()+.4;for(const k of [0,.3,.6,1.7,2,2.3])knock(t+k,.3,d);},
    // rören skriker genom hallen och tystnar tvärt
    ror(){const d=musOut({vol:.7,wet:1}),t=now()+.05,g=ctx.createGain(),b=ctx.createBiquadFilter();b.type='bandpass';b.Q.value=7;b.frequency.setValueAtTime(1300,t);b.frequency.exponentialRampToValueAtTime(3400,t+1.7);b.connect(g);g.connect(d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.25);g.gain.setValueAtTime(.22,t+1.75);g.gain.linearRampToValueAtTime(0,t+1.78);
      for(const f of [1310,1397,1865,2110]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*.8,t);o.frequency.exponentialRampToValueAtTime(f*1.5,t+1.7);o.connect(b);o.start(t);o.stop(t+1.8);}},
    // en gatlykta som dör: brummet sjunker och slocknar, glaset knäpper till i kylan
    lampa(v=.5){const d=musOut({vol:v,wet:.7,lp:2600,keep:true}),t=now();for(const [f,a] of [[100,.16],[200,.08],[303,.04]]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.34,t+.42);g.gain.setValueAtTime(a,t);g.gain.setValueAtTime(a*.3,t+.04);g.gain.setValueAtTime(a,t+.07);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g);g.connect(d);o.start(t);o.stop(t+.5);}tone(t+.16,3100+Math.random()*900,.25,.02,d);},
    // något i tornet som tickar, för långsamt för att vara ett ur
    torntick(){const d=musOut({vol:.8,wet:1,lp:2400}),t=now()+.6;for(let i=0;i<5;i++){const tt=t+i*1.7;tone(tt,620,.07,.1,d,'triangle');knock(tt,.25,d);}}
  };
  // tystnaden: hela staden (vind, drönare, ljudmiljöer) dör ut en stund, men de stora ljuden hörs ändå
  function duck(sec=2.5,to=.02){if(!ctx||muted)return;const t=now();master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(.9*to,t,.08);master.gain.setTargetAtTime(.9,t+sec,.6);}
  function play(name,arg){try{if(!ctx)return;if(MUS[name])return MUS[name](arg);if(BIG[name])return BIG[name](arg);if(SFX[name])return SFX[name](arg);({glitch,steps,door,lantern,whisper,tick,step,chain,grunt}[name]||(()=>{}))(arg);}catch(e){console.warn('[ljud]',name,e);}}
  // ---------- Mitt i City: gallerians musik, baklänges ----------
  let mall=null,mallP=null,scene=null,mallT=0,onSay=null;
  function initMall(){if(mallP)return mallP;mallP=(async()=>{const fwd=await renderMuzak(ctx.sampleRate);mall=createMallScene(ctx,environment,{fwd,rev:reverse(fwd)});return mall;})().catch(e=>{console.warn('[mall]',e);mallP=null;});return mallP;}
  // O'Learys och Domkyrkan: egna ljudmiljöer med egna händelser
  const SC={ol:{places:OL_PLACES,say:OL_SAY,make:createOLScene,pick:id=>id==='ol_bowl'?['pins','silence','pins']:id==='ol_bar'?['goal','silence','goal']:['silence','goal','pins']},
            kyrka:{places:KYRKA_PLACES,say:KYRKA_SAY,make:createKyrkaScene,pick:id=>id==='torg_ost'||/^v/.test(id)?['choir']:['choir','wind','choir','toll']},
            opera:{places:OPERA_PLACES,say:OPERA_SAY,make:createOperaScene,pick:id=>['hold','tutti','clap']},
            hotel:{places:HOTEL_PLACES,say:HOTEL_SAY,make:createHotelScene,pick:id=>id==='stadshotellet'?['stuck','lid','dance']:[]},
            res:{places:RES_PLACES,say:RES_SAY,make:createResScene,pick:id=>id==='residenset'?['unwind','hum']:[]},
            river:{places:RIVER_PLACES,say:RIVER_SAY,make:createRiverScene,pick:id=>['boom','horn','call']}};
  const scP={},scObj={};let scT=0;
  function sceneOf(k){if(!scP[k])scP[k]=SC[k].make(ctx,environment).then(o=>scObj[k]=o).catch(e=>{console.warn('[scen '+k+']',e);delete scP[k];});return scP[k];}
  async function setOther(id){clearTimeout(scT);const act=[];
    for(const k in SC){if(SC[k].places[id]){act.push(k);sceneOf(k).then(o=>{if(o&&scene===id)o.setPlace(id);});}else if(scObj[k])scObj[k].setPlace(null);}
    const evs=act.flatMap(k=>SC[k].pick(id).map(e=>[k,e]));if(!evs.length)return;
    const next=(first)=>{scT=setTimeout(()=>{if(scene!==id)return;if(muted){next();return;}const kor=first&&act.includes('kyrka')&&evs.find(x=>x[1]==='choir'),[k,e]=kor||evs[Math.floor(Math.random()*evs.length)],o=scObj[k];if(!o){next(first);return;}
      const d=o.ev[e]();onSay?.(SC[k].say[e]);scT=setTimeout(()=>next(),d*1000);},first?(act.includes('kyrka')?4000+Math.random()*3000:12000+Math.random()*14000):24000+Math.random()*26000);};next(true);}
  async function setScene(id){scene=id;if(!ctx)return;const p=MALL[id];setOther(id);
    if(!p){if(mall)mall.setPlace(0,1000,.3);clearTimeout(mallT);return;}
    const m=await initMall();if(!m||scene!==id)return;m.setPlace(p[0],p[1],p[2]);
    clearTimeout(mallT);const next=()=>{mallT=setTimeout(()=>{if(!MALL[scene]||muted){next();return;}const ev='chime';m[ev]();onSay?.(MALL_SAY[ev]);next();},22000+Math.random()*26000);};next();}
  function setMuted(m){
    muted=m;
    if(m){score?.clear();field?.stop()}
    for(const [node,level] of [[master,.9],[fxb,1]])if(node){
      node.gain.cancelScheduledValues(now());
      node.gain.setTargetAtTime(m?0:level,now(),.04);
    }
  }
  // skriken: de enda ljudfilerna, ett skrik långt borta som ekar mellan husen
  const sbuf={};async function scream(i){if(!ctx||muted)return;try{const k=i||1+Math.floor(Math.random()*3);if(!sbuf[k])sbuf[k]=await ctx.decodeAudioData(await (await fetch('snd/skrik'+k+'.mp3')).arrayBuffer());
    const s=ctx.createBufferSource();s.buffer=sbuf[k];const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400+Math.random()*1200;const g=ctx.createGain();g.gain.value=.55;s.connect(lp);lp.connect(g);
    if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=(Math.random()<.5?-1:1)*(.35+Math.random()*.5);g.connect(p);p.connect(master);}else g.connect(master);s.start();}catch(e){}}
  // Separat signalväg för staden. Låt dialog, steg och telefon behålla sitt stereoläge.
  function street({kind,pan,distance,blocked,room:localRoom}){
    if(!ctx||muted)return;
    const room=localRoom||(kind==='mooring'?'water':bedO.room||'street');
    const sound=mix(room,distance,blocked);
    const t=now()+sound.delay;
    const source=ctx.createGain(),wall=ctx.createBiquadFilter();
    wall.type='lowpass';wall.frequency.value=Math.min(blocked?1050:3100,sound.cutoff);
    source.gain.value=1/(1+distance*.043);
    source.connect(wall);
    const stereo=ctx.createStereoPanner?.();
    if(stereo){
      stereo.pan.setValueAtTime(pan,t);
      if(kind==='engine')stereo.pan.linearRampToValueAtTime(-pan*.7,t+4);
      wall.connect(stereo);stereo.connect(environment);
    }else wall.connect(environment);
    reflect(ctx,wall,environment,sound);
    if(kind==='answer'){
      for(const dt of [0,.23]){
        nz(t+dt,.074,1260,2,.14,source);
        tone(t+dt,342,.105,.034,source);
      }
      return;
    }
    if(texture(kind,t,source,nz,tone))return;
    if(kind==='latch'){
      nz(t,.13,910,1.8,.15,source);
      tone(t+.045,206,.17,.036,source);
      nz(t+.18,.24,420,1.6,.12,source);
    }else if(kind==='mooring'){
      for(const dt of [0,.63,1.55]){
        nz(t+dt,.29,860,3,.092,source);
        tone(t+dt,522,.62,.021,source);
        tone(t+dt,808,.26,.011,source);
      }
    }else{
      const tyre=ctx.createBufferSource(),motor=ctx.createOscillator(),gain=ctx.createGain();
      tyre.buffer=noise();tyre.loop=true;motor.type='triangle';
      motor.frequency.setValueAtTime(91,t);motor.frequency.linearRampToValueAtTime(66,t+4);
      const low=ctx.createBiquadFilter();low.frequency.value=410;
      tyre.connect(low);low.connect(gain);motor.connect(gain);gain.connect(source);
      env(gain,t,1.9,.063,2.4);
      tyre.start(t);motor.start(t);tyre.stop(t+4.4);motor.stop(t+4.4);
    }
  }
  function background(hidden){
    if(!ctx||ctx.state==='closed')return;
    if(hidden){score?.clear();field?.stop()}
    if(hidden)ctx.suspend?.().catch(()=>{});
    else if(ctx.state!=='running')ctx.resume?.().catch(()=>{});
  }
  return {
    motif:cue=>{if(!muted&&score&&cue)score.play(cue);},
    aim:position=>score?.follow(position),
    clearMotif:()=>score?.clear(),
    background,street,landscape,setWind,stopMusic:stopMus,side:panTo,scream,start,toll,ring,play,duck,setMuted,setScene,setBed,still,muffle,bedLevel,get bed(){return {...bedO,hush};},mallFx:ev=>{if(mall&&mall[ev])mall[ev]();},mallEvent:ev=>{if(mall&&mall[ev]){mall[ev]();onSay?.(MALL_SAY[ev]);return;}for(const k in scObj){const o=scObj[k];if(o.place&&o.ev[ev]){o.ev[ev]();onSay?.(SC[k].say[ev]);return;}}},set onSay(f){onSay=f;},get muted(){return muted;},get ready(){return !!ctx;}};
}
