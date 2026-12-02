import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('LOG',m.text()));await p.goto('http://localhost:8813/');
const res=await p.evaluate(async()=>{
  const M=await import('/soundscapes.js?'+Date.now());const sr=44100,SEG=26,T=SEG*4,ctx=new OfflineAudioContext(2,T*sr,sr),stats=[];
  const plan=[[M.createOperaScene,'operan',[['hold',3],['clap',13]]],[M.createHotelScene,'stadshotellet',[['stuck',4],['lid',15]]],[M.createResScene,'residenset',[['unwind',5],['hum',17]]],[M.createRiverScene,'udden',[['boom',3],['horn',9],['call',19]]]];
  for(let i=0;i<plan.length;i++){const [mk,id,evs]=plan[i],t0=i*SEG,sc=await mk(ctx,ctx.destination);sc.setPlace(id,t0+.1);sc.setPlace(null,t0+SEG-1.5);for(const [e,dt] of evs)sc.ev[e](t0+dt);}
  const buf=await ctx.startRendering();
  for(let i=0;i<4;i++){let pk=0,r=0;for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let k=i*SEG*sr;k<(i+1)*SEG*sr;k++){pk=Math.max(pk,Math.abs(d[k]));r+=d[k]*d[k];}}stats.push([pk.toFixed(3),Math.sqrt(r/(2*SEG*sr)).toFixed(4)]);}
  let pk=0;for(let c=0;c<2;c++)for(const x of buf.getChannelData(c))pk=Math.max(pk,Math.abs(x));
  const g=.89/pk,L=buf.getChannelData(0),R=buf.getChannelData(1),N=buf.length,ab=new ArrayBuffer(44+N*4),v=new DataView(ab),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+N*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,N*4,true);
  for(let i=0;i<N;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]*g))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]*g))*32767,true);}
  let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return {stats,wav:btoa(s)};});
fs.writeFileSync(process.env.OUT,Buffer.from(res.wav,'base64'));console.log(JSON.stringify(res.stats));await b.close();
