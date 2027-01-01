// Förgranskade lokala slingor läggs till här efter nivå- och rättighetskontroll.
// Exempel: K01:'./snd/K01-loop.mp3'. Tom lista ger inga nätanrop.
export const recordings=Object.freeze({});
const sites=new Map([
 ['Orrholmen',['K01',360,930]],['Mariebergsskogen',['K02',720,2150]],
 ['Skutberget',['K03',480,2840]],['Stora torget',['K04',175,590]],
 ['Älvgatan',['K07',275,1360]],['Inre hamn',['K08',190,750]]
]);
export function scene(point,night,quiet){
 const spec=sites.get(point?.name);
 if(!spec||night>=13||!(point.gain>.008))return null;
 return {spec,volume:Math.sqrt(point.gain)*(quiet?.08:1),
   pan:Math.max(-.8,Math.min(.8,point.pan||0)),behind:point.behind};
}
// Två överlappande brusband. Oberoende rörelser i vatten, trädkronor och vind.
export function makeBed(ctx,[code,low,high]){
 const sr=16000,b=ctx.createBuffer(1,Math.round(sr*8),sr),a=b.getChannelData(0);
 let seed=Number(code.slice(1)),slow=0,fast=0,dc=0;
 const pole=f=>1-Math.exp(-2*Math.PI*f/sr),lo=pole(low),hi=pole(high),cut=pole(95);
 const water=['K01','K07','K08'].includes(code);
 for(let i=0;i<a.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1,t=i*2*Math.PI/a.length;
   slow+=lo*(noise-slow);fast+=hi*(noise-fast);dc+=cut*(noise-dc);
   const swell=.56+.25*Math.sin(t*3)+.19*Math.sin(t*5+.9);
   const spray=water?swell**4:.26+.15*Math.sin(t*7)+.09*Math.sin(t*11);
   a[i]=((slow-dc)*swell+(fast-slow)*spray)*Math.min(1,i/(sr*.02),(a.length-1-i)/(sr*.02));
 }
 return b;
}
export class SoundField{
 constructor(ctx,destination,files=recordings){
   this.buffers=new Map();this.ctx=ctx;this.files=files;this.out=destination;this.active=null;
 }
 stop(){
   const a=this.active;if(!a)return;
   this.active=null;a.abort.abort();
   a.gain.gain.setTargetAtTime(0,this.ctx.currentTime,.075);
   a.src.stop(this.ctx.currentTime+.5);
 }
 update(point,night,quiet,wind){
   const next=scene(point,night,quiet);
   if(!next||!wind){this.stop();return}
   const [key]=next.spec,c=this.ctx,t=c.currentTime;
   if(this.active?.key!==key){
     this.stop();
     const gain=c.createGain(),pan=c.createStereoPanner?.(),filter=c.createBiquadFilter();
     gain.gain.value=0;filter.type='lowpass';filter.connect(gain);
     if(pan){gain.connect(pan);pan.connect(this.out)}else gain.connect(this.out);
     const a=this.active={key,gain,filter,pan,abort:new AbortController()};
     if(!this.buffers.has(key)){
       if(this.buffers.size>=2)this.buffers.delete(this.buffers.keys().next().value);
       this.buffers.set(key,makeBed(c,next.spec));
     }
     a.src=this.play(a,this.buffers.get(key));
     if(this.files[key])this.replace(a,this.files[key]);
   }
   const a=this.active;
   a.pan?.pan.setTargetAtTime(next.pan,t,.2);
   a.filter.frequency.setTargetAtTime(next.behind?820:4000,t,.28);
   a.gain.gain.setTargetAtTime(next.volume*.105*wind,t,quiet?.06:.48);
 }
 play(a,buffer){
   const c=this.ctx,src=c.createBufferSource(),mix=c.createGain();src.buffer=buffer;src.loop=true;
   mix.gain.value=0;mix.gain.linearRampToValueAtTime(1,c.currentTime+.18);
   src.connect(mix);mix.connect(a.filter);src.mix=mix;
   src.onended=()=>{src.disconnect();mix.disconnect()};src.start();return src;
 }
 async replace(a,file){
   try{
     const r=await fetch(file,{signal:a.abort.signal});
     if(!r.ok||this.active!==a)return;
     const b=await this.ctx.decodeAudioData(await r.arrayBuffer());
     if(this.active!==a||b.duration<2||b.duration>32)return;
     const old=a.src,t=this.ctx.currentTime;
     a.src=this.play(a,b);
     old.mix.gain.setTargetAtTime(0,t,.08);old.stop(t+.5);
   }catch{} // Fortsätt med den lokala syntesen vid nät- eller avkodningsfel.
 }
}
