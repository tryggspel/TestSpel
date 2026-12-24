import {createAudio} from './audio.js?v=20';
import {localSound} from './narvaro.mjs';
const $=id=>document.getElementById(id);
const hints={
  30:'Kontrollera bilar, kiosk och snövall i andra bilden.',
  65:'Återkommer samma snövall och husrad efter kiosken?',
  303:'Följ gångstråkets bredd och siktlinjen genom dimman.',
  343:'Var syns taken första gången? Följ träden på höger sida.',
  520:'Kontrollera bussens placering och sikten mot kyrkan.',
  156:'Hinner man passera bussen och skylten på ett steg?'
};
const shortlist=[30,65,303,343,520,156];
let rows=[],set=[],index=0,serial=0,frame=0,notes={},cam;
const key='k13:granskning:19';
try{notes=JSON.parse(localStorage.getItem(key))||{}}catch{}
function save(){
  const {a,b,street}=set[index];
  notes[a+'>'+b]={street,a,b,decision:$('decision').value,notes:$('notes').value};
  try{localStorage.setItem(key,JSON.stringify(notes));$('saved').textContent='Sparat lokalt'}
  catch{$('saved').textContent='Hämta anteckningarna innan du stänger sidan.'}
}
$('notes').oninput=$('decision').onchange=save;
$('export').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(Object.values(notes),null,2)],{type:'application/json'}));
  link.download='Karlstad-bildval.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
function view(mode){
  frame=mode;
  $('pair').classList.toggle('single',!!mode);
  Array.from($('pair').children).forEach((el,i)=>el.hidden=mode!==0&&mode!==i+1);
  $('flip').textContent=mode===1?'Visa andra bilden':'Visa första bilden';
}
$('flip').onclick=()=>view(frame===1?2:1);
$('both').onclick=()=>view(0);
let nodes;
async function show(i){
  const job=++serial;
  index=(i+set.length)%set.length;
  const {n,street,a,b,angle}=set[index];
  cam=nodes[a].cam;scene();
  $('title').textContent=street+' · par '+n;
  $('count').textContent=(index+1)+' / '+set.length;
  $('report').textContent='Riktningsändring '+angle+'°';
  $('hint').textContent=hints[n]||'Följ en fasad eller vägkant genom bytet.';
  $('saved').textContent='';
  const entry=notes[a+'>'+b];
  $('decision').value=entry?.decision||'Ej bedömd';
  $('notes').value=entry?.notes||'';
  $('flip').disabled=true;
  const figs=[a,b].map(id=>{
    const f=document.createElement('figure'),img=new Image(),link=document.createElement('a');
    img.src='img/inner/'+id+'_m.jpg';img.alt=street+' · '+id;
    link.href='img/inner/'+id+'.jpg';link.textContent=id+' ↗';link.target='_blank';link.rel='noopener';
    f.append(img,link);return f;
  });
  $('pair').replaceChildren(...figs);view(0);
  try{
    await Promise.all(figs.map(f=>f.firstChild.decode()));
    if(serial===job)$('flip').disabled=false;
  }catch{if(serial===job)$('hint').textContent='Bilden kunde inte läsas. Prova originalet via bildnumret.'}
}
function select(){
  set=$('priority').value==='short'?shortlist.map(n=>rows.find(r=>r.n===n)):
    rows.filter(r=>!$('street').value||r.street===$('street').value);
  show(0);
}
$('street').onchange=()=>{$('priority').value='all';select()};
$('priority').onchange=()=>{$('street').value='';select()};
$('next').onclick=()=>show(index+1);
$('prev').onclick=()=>show(index-1);
const sound=createAudio();
let ctx,ambient,volume,source,playing=false,field=false,steps=0,side=1,request=0;
function scene(){
  if(!ctx||!cam)return;
  sound.setBed({night:1,indoor:false,street:1});sound.setWind(.32);
  sound.landscape(localSound(cam,0),false);
}
function mix(){
  $('synth').setAttribute('aria-pressed',!field);
  $('field').setAttribute('aria-pressed',field);
  $('db').textContent=$('gain').value+' dB';
  if(!ctx)return;
  for(const [gain,value] of [[ambient.gain,field?0:1],[volume.gain,field?10**($('gain').value/20):0]]){
    gain.cancelScheduledValues(ctx.currentTime);gain.setTargetAtTime(value,ctx.currentTime,.065);
  }
}
function init(){
  if(ctx)return;
  sound.start(({context,bed,master})=>{
    ctx=context;ambient=bed;volume=ctx.createGain();volume.gain.value=0;volume.connect(master);
  });
  if(!ctx)throw Error('Web Audio saknas.');
  scene();mix();
}
function stopSteps(){
  clearInterval(steps);steps=0;$('steps').setAttribute('aria-pressed',false);
}
async function toggle(){
  try{
    init();
    if(playing){stopSteps();await ctx.suspend()}else await ctx.resume();
    playing=ctx.state==='running';
    $('start').textContent=playing?'Pausa ljud':'Starta ljud';
    $('steps').disabled=$('synth').disabled=!playing;
    $('field').disabled=!playing||!source;
  }catch{$('status').textContent='Kunde inte starta ljudet i den här webbläsaren.'}
}
$('start').onclick=toggle;
$('steps').onclick=()=>{
  if(steps)return stopSteps();
  steps=setInterval(()=>sound.play('step',{side:side*=-1,kind:'snow'}),1000/1.83);
  $('steps').setAttribute('aria-pressed',true);
};
$('synth').onclick=()=>{field=false;mix()};
$('field').onclick=()=>{field=true;mix()};
$('gain').oninput=mix;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggle()});
// Överlappa svans och anslag en gång innan bufferten börjar loopa.
function loop(buffer){
  const overlap=Math.floor(buffer.sampleRate*.18),len=buffer.length-overlap;
  const cut=ctx.createBuffer(buffer.numberOfChannels,len,buffer.sampleRate);
  for(let i=0;i<buffer.numberOfChannels;i++){
    const x=buffer.getChannelData(i),y=cut.getChannelData(i);
    y.set(x.subarray(0,len));
    for(let j=0;j<overlap;j++){
      const weight=.5-.5*Math.cos(Math.PI*j/(overlap-1));
      y[j]=x[len+j]*(1-weight)+x[j]*weight;
    }
  }
  return cut;
}
$('file').onchange=async()=>{
  const job=++request,file=$('file').files[0];
  if(!file)return;
  field=false;mix();
  $('field').disabled=true;
  if(source){source.stop(ctx.currentTime+.25);source=null}
  try{
    if(file.size>24*1024*1024)throw Error();
    init();
    if(!playing)await ctx.suspend();
    const b=await ctx.decodeAudioData(await file.arrayBuffer());
    if(job!==request)return;
    if(b.duration<2||b.duration>60||b.numberOfChannels>2)throw Error();
    source=ctx.createBufferSource();source.buffer=loop(b);source.loop=true;source.connect(volume);source.start();
    $('field').disabled=!playing;
    $('status').textContent=file.name+' · '+b.duration.toFixed(1)+' s · '+b.numberOfChannels+' kanaler · välj B för att jämföra';
  }catch{if(job===request)$('status').textContent='Välj spelbar mono eller stereo, 2–60 s och högst 24 MB.'}
};
try{
  const [csv,world]=await Promise.all([fetch('BILDREGISTER19.csv').then(r=>r.text()),fetch('world-inner.json').then(r=>r.json())]);
  nodes=world.nodes;
  rows=csv.trim().split(/\r?\n/).slice(1).map(line=>{
    const [n,,street,a,b,angle]=line.split(',');
    if(!nodes[a]||!nodes[b])throw Error();
    return {n:+n,street,a,b,angle};
  });
  for(const street of [...new Set(rows.map(r=>r.street))].sort((a,b)=>a.localeCompare(b,'sv')))
    $('street').add(new Option(street,street));
  select();
}catch{$('title').textContent='Kunde inte läsa bildregistret. Ladda om sidan.'}
