import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:8813/');
const res=await p.evaluate(async()=>{
  const M=await import('/mallmusic.js');const sr=44100;
  const fwd=await M.renderMuzak(sr),rev=M.reverse(fwd);
  const T=45,ctx=new OfflineAudioContext(2,T*sr,sr);
  const out=ctx.createGain();out.connect(ctx.destination);
  const pre=ctx.createGain(),hp=ctx.createBiquadFilter(),spk=ctx.createBiquadFilter(),sh=ctx.createWaveShaper(),room=ctx.createBiquadFilter(),dry=ctx.createGain(),wet=ctx.createGain(),conv=ctx.createConvolver();
  hp.type='highpass';hp.frequency.value=180;spk.type='bandpass';spk.frequency.value=1400;spk.Q.value=.45;
  const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/1023*2-1;c[i]=Math.tanh(x*1.8)/Math.tanh(1.8);}sh.curve=c;sh.oversample='2x';
  room.type='lowpass';conv.buffer=M.makeIR(ctx);
  const hp2=ctx.createBiquadFilter();hp2.type='highpass';hp2.frequency.value=240;pre.connect(hp);hp.connect(hp2);hp2.connect(spk);spk.connect(sh);sh.connect(room);room.connect(dry);room.connect(conv);conv.connect(wet);dry.connect(out);wet.connect(out);
  pre.gain.value=.55;
  // korridor 0–10 s (dämpad), sedan atriet
  out.gain.setValueAtTime(.55,0);out.gain.linearRampToValueAtTime(.85,10);room.frequency.setValueAtTime(2600,0);room.frequency.linearRampToValueAtTime(7000,10);
  wet.gain.setValueAtTime(.35,0);wet.gain.linearRampToValueAtTime(.65,10);dry.gain.setValueAtTime(.75,0);dry.gain.linearRampToValueAtTime(.55,10);
  const play=(buf,t0,t1,off,rate,stopRamp)=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.setValueAtTime(rate,t0);
    const w=ctx.createOscillator(),wg=ctx.createGain();w.frequency.value=.31;wg.gain.value=.006;w.connect(wg);wg.connect(s.playbackRate);w.start(t0);w.stop(t1);
    if(stopRamp){s.playbackRate.setValueAtTime(rate,t1-1.6);s.playbackRate.linearRampToValueAtTime(.05,t1);}
    const g=ctx.createGain();s.connect(g);g.connect(pre);g.gain.setValueAtTime(1,t0);if(stopRamp){g.gain.setValueAtTime(1,t1-.4);g.gain.linearRampToValueAtTime(0,t1);}else{g.gain.setValueAtTime(1,t1-.03);g.gain.linearRampToValueAtTime(0,t1);}
    s.start(t0,off);s.stop(t1+.01);};
  play(rev,0,17,3,1,true);                 // baklänges, sedan dör bandet
  // ding-dong utan utrop vid 19 s
  const t=19;[[659.3,0],[523.3,.55],[392,1.1]].forEach(([f,d])=>{for(const [r,v] of [[1,1],[2.76,.25],[5.4,.06]]){const o=ctx.createOscillator(),a=ctx.createGain();o.frequency.value=f*r;o.connect(a);a.connect(pre);a.gain.setValueAtTime(0,t+d);a.gain.linearRampToValueAtTime(.11*v,t+d+.008);a.gain.exponentialRampToValueAtTime(.0004,t+d+2.2);o.start(t+d);o.stop(t+d+2.3);}});
  const nb=ctx.createBuffer(1,sr*4,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=(Math.random()*2-1)*.5;const n=ctx.createBufferSource();n.buffer=nb;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;const ng=ctx.createGain();n.connect(bp);bp.connect(ng);ng.connect(pre);
  ng.gain.setValueAtTime(0,t+1.8);ng.gain.linearRampToValueAtTime(.05,t+2.1);ng.gain.setValueAtTime(.05,t+5.2);ng.gain.linearRampToValueAtTime(0,t+5.4);n.start(t+1.8);n.stop(t+5.5);
  play(rev,26,32,9,1,false);               // tillbaka, som om inget hänt
  play(fwd,32,38.5,2,.82,false);           // plötsligt framlänges, för långsamt
  play(rev,38.5,45,14,1,false);
  const buf=await ctx.startRendering();
  // mät och normalisera till -1 dBFS topp
  let pk=0,rms=0;for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(const x of d){pk=Math.max(pk,Math.abs(x));rms+=x*x;}}rms=Math.sqrt(rms/(2*buf.length));
  const g=.89/pk;const L=buf.getChannelData(0),R=buf.getChannelData(1),N=buf.length;
  const ab=new ArrayBuffer(44+N*4),v=new DataView(ab);const w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+N*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,N*4,true);
  for(let i=0;i<N;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]*g))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]*g))*32767,true);}
  let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));
  return {peak:pk,rms,gain:g,wav:btoa(s),len:fwd.duration};
});
fs.writeFileSync(process.env.OUT,Buffer.from(res.wav,'base64'));console.log('peak',res.peak.toFixed(3),'rms',res.rms.toFixed(4),'normgain',res.gain.toFixed(2),'loop s',res.len.toFixed(2));await b.close();
