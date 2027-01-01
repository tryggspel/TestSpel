// Jämför 60 lika stora steg i B med radiell blockmatchning.
// Kör med URL till valfri provversion. Mäter bildrörelse, inte faktisk fps.
// Svag textur och ljusväxling kan påverka resultatet.
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
try {
for(const [width,height] of [[640,360],[300,580]]){
const p=await browser.newPage({viewport:{width,height}});
await p.goto(process.env.URL||'http://127.0.0.1:3000/tingvallaprov.html');
await p.waitForFunction(()=>!document.querySelector('#go').disabled);
if(await p.getAttribute('#four','aria-pressed')!=='true')throw Error('B saknas');
const result=await p.evaluate(()=>{
 const s=document.querySelector('input'),cv=document.querySelector('canvas:not([hidden])'),w=cv.width,h=cv.height;
 const buf=document.createElement('canvas');buf.width=w;buf.height=h;
 const ctx=buf.getContext('2d',{willReadFrequently:true});
 const f=[],x0=w*(.5+.02*Math.min(1,w/h*9/16)),y0=h*.55;
 for(let i=0;i<=60;i++){
  s.value=i*50;s.oninput();ctx.drawImage(cv,0,0);
  const a=ctx.getImageData(0,0,w,h).data;
  f.push(Uint8Array.from({length:w*h},(_,i)=>a[i*4+1]));
 }
 const steps=[];
 for(let i=1;i<f.length;i++){
  let forward=0,back=0,still=0,all=0,error=0;
  for(let y=22;y<h-22;y+=18)for(let x=22;x<w-22;x+=18){
   let best=Infinity,d=0;
   const r=Math.hypot(x-x0,y-y0);if(r<40)continue;
   for(let j=-10;j<=10;j++){
    const dx=Math.round(j*(x-x0)/r),dy=Math.round(j*(y-y0)/r);
    let sad=0;
    for(let b=-7;b<=7;b+=2)for(let a=-7;a<=7;a+=2){
     const u=(y+b)*w+x+a;sad+=Math.abs(f[i-1][u]-f[i][u+dy*w+dx]);
    }
    sad+=Math.abs(j)*2;
    if(sad<best){best=sad;d=j}
   }
   if(d<0)back++;else if(d>0)forward++;else still++;
   all++;error+=best/64;
  }
  steps.push([forward/all,back/all,still/all,error/all]);
 }
 return [steps.filter(([a,b])=>b>a).length,...steps[0].map((_,i)=>Math.round(steps.reduce((s,v)=>s+v[i],0)/60*100)/100),Math.max(...steps.map(v=>v[3]))];
});
const [reverseSteps,outward,inward,stationary,residual,peak]=result;
console.log({width,reverseSteps,outward,inward,stationary,residual,peak});
if(reverseSteps||inward>.08||outward<.4)process.exitCode=1;
await p.close();
}
}finally{await browser.close()}
})();
