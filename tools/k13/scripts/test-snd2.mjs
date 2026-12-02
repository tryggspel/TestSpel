import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8813/');
for(const kind of ['ol','kyrka']){
const res=await p.evaluate(async(kind)=>{
  const M=await import('/soundscapes.js?'+Date.now());const sr=44100,T=kind==='ol'?50:56,ctx=new OfflineAudioContext(2,T*sr,sr);
  const sc=kind==='ol'?await M.createOLScene(ctx,ctx.destination):await M.createKyrkaScene(ctx,ctx.destination);
  if(kind==='ol'){sc.setPlace('olearys_ute',0);sc.setPlace('ol_in',6);sc.setPlace('ol_bar',12);sc.ev.goal(15);sc.ev.silence(25);sc.setPlace('ol_bowl',35);sc.ev.pins(37);}
  else{sc.setPlace('kung_ost',0);sc.setPlace('domkyrkan',5);sc.setPlace('dom_port',11);sc.ev.choir(15);sc.ev.wind(25);sc.ev.toll(38);}
  const buf=await ctx.startRendering();
  let pk=0,rms=0;for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(const x of d){pk=Math.max(pk,Math.abs(x));rms+=x*x;}}rms=Math.sqrt(rms/(2*buf.length));
  const g=.89/pk,L=buf.getChannelData(0),R=buf.getChannelData(1),N=buf.length,ab=new ArrayBuffer(44+N*4),v=new DataView(ab),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+N*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,N*4,true);
  for(let i=0;i<N;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]*g))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]*g))*32767,true);}
  let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return {pk,rms,wav:btoa(s)};},kind);
fs.writeFileSync(process.env.OUT+'/'+kind+'.wav',Buffer.from(res.wav,'base64'));console.log(kind,'peak',res.pk.toFixed(3),'rms',res.rms.toFixed(4));}
await b.close();
