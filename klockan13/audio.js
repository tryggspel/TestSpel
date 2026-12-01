// Syntetiskt ljud, inga ljudfiler: drönare, vind, kyrkklocka, glitch, steg, port, telefonsignal och viskningar.
export function createAudio(){
  let ctx=null,master=null,amb=null,muted=false,noiseBuf=null;
  const now=()=>ctx.currentTime;
  function noise(){if(noiseBuf)return noiseBuf;const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return noiseBuf=b;}
  function start(){
    if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();
    master=ctx.createGain();master.gain.value=muted?0:.9;
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;master.connect(comp);comp.connect(ctx.destination);
    amb=ctx.createGain();amb.gain.value=0;amb.connect(master);amb.gain.linearRampToValueAtTime(1,now()+6);
    // drönare: två lågt stämda sågtänder genom lågpass, långsamt andande
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;lp.Q.value=.7;const dg=ctx.createGain();dg.gain.value=.06;lp.connect(dg);dg.connect(amb);
    for(const f of [41.2,41.9,61.7]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start();}
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.07;lg.gain.value=60;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
    // vind: bandpassat brus med svepande frekvens
    const ns=ctx.createBufferSource();ns.buffer=noise();ns.loop=true;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=500;bp.Q.value=.6;
    const wg=ctx.createGain();wg.gain.value=.05;ns.connect(bp);bp.connect(wg);wg.connect(amb);ns.start();
    const wl=ctx.createOscillator(),wlg=ctx.createGain();wl.frequency.value=.045;wlg.gain.value=320;wl.connect(wlg);wlg.connect(bp.frequency);wl.start();
    const wl2=ctx.createOscillator(),wlg2=ctx.createGain();wl2.frequency.value=.11;wlg2.gain.value=.03;wl2.connect(wlg2);wlg2.connect(wg.gain);wl2.start();
    // högt, svagt pip som kommer och går (tinnitus i kylan)
    const hi=ctx.createOscillator(),hg=ctx.createGain();hi.frequency.value=3520;hg.gain.value=0;hi.connect(hg);hg.connect(amb);hi.start();
    const hl=ctx.createOscillator(),hlg=ctx.createGain();hl.frequency.value=.023;hlg.gain.value=.0035;hl.connect(hlg);hlg.connect(hg.gain);hl.start();
  }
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
  // ett enda steg i snön: kort, mjukt knarr
  function step(){if(!ctx)return;const t=now(),n=ctx.createBufferSource();n.buffer=noise();const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900+Math.random()*500;bp.Q.value=1.4;const g=ctx.createGain();n.connect(bp);bp.connect(g);g.connect(master);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.18);n.start(t,Math.random()*2);n.stop(t+.22);}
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
  function play(name){try{({glitch,step,steps,door,lantern,whisper,tick}[name]||(()=>{}))();}catch{}}
  function setMuted(m){muted=m;if(master)master.gain.setTargetAtTime(m?0:.9,now(),.1);}
  return {start,toll,ring,play,setMuted,get muted(){return muted;},get ready(){return !!ctx;}};
}
