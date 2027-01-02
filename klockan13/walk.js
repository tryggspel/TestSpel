import {storageKey} from './sparplats.mjs?v=19182';
import {walkable,streetPose,cityDuration,roadIntent} from './fotgang.mjs?v=1919';
import {Rail,atlas,stabilize,chainField} from './flode.mjs?v=1917';
import {segment as chainPart,streetIds,shoreIds,Reels,photoSeconds} from './promenad.mjs?v=1919';
const reels=new Reels();
addEventListener('visibilitychange',()=>{if(document.hidden)for(const {v} of reels.clips.values())v.pause()});
import {Planes,readPhoto} from './perspektiv.mjs?v=1910';
import {approach,climb,addHill,Signals,countHints,ridgeText} from './slalom.mjs?v=1910';
import {balance,neutral} from './tonkurva.mjs?v=194';
import {shore} from './skutberget.mjs?v=1910';
import {kingSpans,kingPace,RestFocus,kingFrames,kingPose,kingSeconds,kingSource,kingEnd} from './kungsgatan.mjs?v=1910';
import {chapter,archive,lastLine,epilogue,response,record} from './vinter17.mjs?v=210';
import {album,available,solved,inspect,revisit,photoEnding,sealPhoto,photoWake} from './bildspar.mjs?v=212';
import {sidePhone,sideSpot,current as nextLetter} from './sidobrev.mjs?v=211';
import {capture,question,reply,trace,returned} from './andra-sidan.mjs?v=21';
import {placeCue} from './platsljud.mjs?v=2019';
import {listener,localSound,echoSpace,Quiet} from './narvaro.mjs?v=2019';
const hushWindow=new Quiet();
let localPoint=null,nextAcoustic=0,echoQuietUntil=0;
import {closeNight,wakeNight,nightSound,finalSound} from './natter.mjs?v=85';
import {bearing,roomAt} from './klang.mjs?v=85';
// KLOCKAN 13 · gångbar natt i Karlstad. Byggt som Sutherland i regn: ett nät av platser (en bild per plats), utgångar framåt/vänster/höger/bakåt
// och en resefilm mellan platserna (kameran går in mot utgången, en stigbild glider förbi, och nästa plats kommer fram ur dimman).
// Bildmotor: WebGL med två lager (A och B) som var och en har egen vy (zoom/mittpunkt), djupparallax, dimma, organisk övertoning, glitch och filmkorn.
import {WHY,SPOTS,HINTS,WHISPERS,stage,norm,STEPS,STATUE,CALLS,FEED,NIGHT_INTRO,PROLOGUE,wakeText,actEnd,clock,NIGHTS,NIGHT_LEN,STEP_S,ACT_NIGHTS,HOME,WINDOW,ACT,STORY_NODES,CAUGHT_END,ROAD,GAS,gasOn,gasP,GAS_GOAL,GAS_FAIL,GAS_RISE,NODE_KIMG,ROLE,AVVAG,BUSS_END,MINNS} from './story.js?v=2111';
import {ELLEN,busPages} from './ellen.js?v=2111';
import {resaSpots,BUSS_TID,BUSS_FRAMME,FARJA_NODES,FARJA_RIDE,FARJA_GRUND,FARJA_TID,IS_TID,IS_SLUT} from './resa.js?v=6';
import {NODE_TEXT,NODE_SPOTS,PATH_TEXT} from './places.js?v=9';
import {POSTS,ECHOES,PAGES,RINGERS} from './lore.js?v=11';
import {installTrails,sceneSpot,land,travelSteps} from './vinter.mjs?v=2111';
const INNER=!/[?&](klassisk|steg2)\b/.test(location.search);
if(INNER)installTrails(STEPS,WHY,ELLEN);
const GOALS=STEPS.map(x=>x.goal),GOAL_NODE=STEPS.map(x=>x.node);
import {createAudio} from './audio.js?v=21';
import {STREET_TEXT} from './gator.js?v=1';
import {FLOWS,BALLS} from './flows.js?v=10';

import {Winter} from './winter.mjs?v=next55';
import {Weather,acoustics} from './weather.mjs?v=next60';
import {Director,Exposure,FootfallEcho,rememberChoice,avoidedSound} from './director.mjs?v=13';
let echoes=new FootfallEcho(),echoStep=null,checks=0,director=new Director(),echoNight=0;
const exposure=new Exposure(),meters=new Map();
const echoDemo=new URLSearchParams(location.search).get('prov')==='eko'&&!ELLEN;
const weather=new Weather();
const gear=new Winter();
import {Movement} from './movement.mjs?v=1011';
import {profile,correction,Stride,flagged} from './kontinuitet.mjs?v=13';
const strideModel=new Stride();
import {install} from './controls.mjs?v=230';
import {photoBlend,walkPose,finishStreet,Passage,align,registration,registerViews,segment,Dissolve,middleView} from './passage.mjs?v=1918';
let crossing=null,streetView=null,photo=false;
const motion=new Movement();
let walking=false,remaining=1;
import {aheadBudget,approachQueue,idleFrame,Cache,Photos,FrameTimes,MiB,textureBytes,imageRequest,readPair,writePair,savedState} from './runtime.mjs?v=1919';
const $=id=>document.getElementById(id);
let stopped=false,loaded=false,started=false,storageBlocked=false,savedCopies=null,readyMs=0;
const frameTimes=new FrameTimes(),loads=new FrameTimes();
let lastStepMs=0,previousStreet=null;
import {City,restoreCity,streetSound,localClimate} from './city.mjs?v=70';
const city=new City(),roomA=new Float32Array(16),roomB=new Float32Array(16);
let towerAt=0,towerUntil=0,towerAim=0;
let ambientDelay=18,climate=null,roadChecked=false;
function hushCity(){
  nextEvent=Math.max(nextEvent,performance.now()+10500);
  director.wait=Math.max(director.wait,10);
  ambientDelay=Math.max(ambientDelay,12);
}
const AUDIO=createAudio();
// Handkontrollen känner de tunga ljuden: klockslag, smällar, hjärtslag. [stark, svag, ms, antal, mellanrum ms]
const RUMBLE={boom:[.9,.5,420],bell13:[1,.6,650],crack:[.5,.9,260],slam:[.7,.4,200],glitch:[.15,.55,120],swell:[.45,.3,900],steps:[.6,.2,140,5,620],heart:[.55,.1,130,0,1050],thump:[.6,.3,180],pins:[.4,.6,300],roll:[.25,.2,900],cart:[.2,.5,500],door:[.6,.3,220]};
const rumble=(s,w,ms)=>window.K13PAD?.rumble?.(s,w,ms);
{const p0=AUDIO.play,t0=AUDIO.toll;
 AUDIO.play=(n,a)=>{const r=RUMBLE[n];if(r&&!AUDIO.muted){const k=n==='heart'?(a||4):r[3]||1;for(let i=0;i<k;i++)setTimeout(()=>{rumble(r[0],r[1],r[2]);if(n==='heart')setTimeout(()=>rumble(r[0]*.6,0,110),220);},i*(r[4]||0));}return p0(n,a);};
 AUDIO.toll=(c=13,g=1.75,on)=>t0(c,g,i=>{if(!AUDIO.muted)rumble(i===13?.9:.5,i===13?.5:.22,i===13?520:Math.min(300,g*400));on?.(i);});}
// ?steg2 = provstycket för steg 2 (en bild per riktning var 25:e meter längs Kungsgatan). Egen värld och egen sparplats; spelet i övrigt är orört.
// Standard = hela innerstaden (world-inner.json, bilder i img/inner). ?inner ger samma sak (gamla länkar fungerar).
// ?klassisk = den första versionen (world.json). Egen sparplats per version.
const STEG2=INNER||/[?&]steg2\b/.test(location.search);
const exercises=new Map([
  ['nattbussen',['Kör nattbussen','kungsgatan']],
  ['isflaken',['Hoppa på isflaken','orr_badbrygga']],
  ['farjan',['Styr färjan','orr_farjelaget']],
  ['bowling',['Bana 13','ol_bowl']],
  ['kulverten',['Ventilerna','verk']],
  ['radiohuset',['Sök rösten','radio']]
]);
const practiceName=INNER&&!ELLEN&&new URLSearchParams(location.search).get('prov');
const trial=INNER&&!ELLEN&&(exercises.get(practiceName)?.[1]||new Map([['hamngatan','v128_127'],['ostra-torggatan','v189_190'],['vastra-kyrkogatan','v34_35'],['holken','v9104_0'],['klipporna','v9302_0'],['korsningen','v142_158'],['eko','v22_87'],['staden','v22_87'],['kungsgatan','v22_25'],['skutberget',shore.source],['slalom',climb.source],['tingvallagatan','v64_155'],['alvgatan','v142_276'],['orrholmsrundan',shoreIds[0]],['drottninggatan',streetIds[0]],['drottninggatan-ny',streetIds[0]]]).get(practiceName));
const SAVE=trial?'k13next:prov:'+trial:INNER?(ELLEN?storageKey('ellen:2'):storageKey('inner:3')):STEG2?storageKey('steg2:1'):storageKey('walk:1');
const IMG_AR=3840/2144, FOV=74, EYE=1.68;
let W0=null; // världen (world.json)
let blankStart=ROLE.start||'torget';const START=ROLE.start||'torget';
const blank=()=>({v:2,...(INNER?{role:ROLE.id}:{}),night:1,t:0,k:{},imma:{},notes:[],sms:{},node:blankStart,f:{},inv:[],seen:{},visited:{},hints:0,t0:Date.now(),done:false,posts:{},pages:{},calls:{},log:[],pend:null});
let S=blank();
// Sparning. Spelet sparas i webbläsaren efter varje steg, i två kopior (huvud och reserv), och när sidan göms eller stängs.
// En sparning kastas aldrig: finns platsen inte längre (ny version av staden) börjar man på torget med allt annat kvar.
// Sparkoden i telefonen flyttar spelet till en annan webbläsare eller räddar det om webbläsaren har rensat.
const BAK=SAVE+':bak';
import {parseSave,accepts,nextEvent as scheduledEvent} from './nattsakerhet.mjs?v=240';
function parseRole(raw){
  const o=parseSave(raw);
  return !INNER||accepts(o,ROLE.id)?o:null;
}
function fixSave(o){const s=Object.assign(blank(),o);restoreCity(s);for(const k of ['f','seen','visited','posts','pages','calls','k','imma','sms'])if(!s[k]||typeof s[k]!=='object')s[k]={};if(!Array.isArray(s.log))s.log=[];if(!Array.isArray(s.notes))s.notes=[];if(!Number.isInteger(s.night)||s.night<1||s.night>13)s.night=1;s.t=Number.isFinite(s.t)?clamp(s.t,0,NIGHT_LEN):0;
  if(INNER)s.role=ROLE.id;
  if(s.pend!=null&&(!Object.hasOwn(CALLS,s.pend)||CALLS[s.pend].night!==s.night||s.calls[s.pend]))s.pend=null;
  if(!Object.hasOwn(W0.nodes,s.node))s.node=W0.nodes[START]?START:blankStart;if(s.done&&!s.k.slut&&stage(s)<STEPS.length){s.done=false;s.resume=1;s.node=START;s.t=0;s.f={};}if(stage(s)>=STEPS.length&&!s.done){s.done=true;s.endAt=s.endAt||s.at||Date.now();}return s;}
function load(){
  if(trial)return fixSave({node:trial,k:{prolog:1},visited:{[trial]:1}});
  let pair;
  try{pair=readPair(localStorage,SAVE,BAK,parseRole)}
  catch{storageBlocked=true;return blank()}
  storageBlocked=pair.damaged;
  return pair.best?fixSave(pair.best):blank();
}
function save(){
  if(trial||!loaded||!S||stopped)return false;
  savedCopies=0;
  if(!storageBlocked){
    try{
      const at=Date.now();
      savedCopies=writePair(localStorage,SAVE,BAK,savedState(S,jFrom,at));
      if(savedCopies)S.at=at;
    }catch{}
  }
  if(!savedCopies&&!save.warned){
    save.warned=true;
    setTimeout(()=>toast('Spelet kunde inte sparas. Kopiera en sparkod i telefonen.'),800);
  }
  return !!savedCopies;
}
function wipeSave(){try{localStorage.removeItem(SAVE);localStorage.removeItem(BAK);}catch{}}
// sparkod: spelet packat (deflate där det finns) och skrivet med vanliga tecken
const b64u=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode(...u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const u8of=t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;};
async function pipeThru(u8,stream){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer());}
async function saveCode(){const raw=new TextEncoder().encode(savedState(S,jFrom,Date.now()));
  if(typeof CompressionStream!=='undefined'){try{return 'K13Z.'+b64u(await pipeThru(raw,new CompressionStream('deflate-raw')));}catch{}}return 'K13J.'+b64u(raw);}
async function readCode(code){code=String(code||'').replace(/\s+/g,'');const m=/^K13([ZJ])\.([A-Za-z0-9_-]+)$/.exec(code);if(!m)return null;
  try{let u=u8of(m[2]);if(m[1]==='Z')u=await pipeThru(u,new DecompressionStream('deflate-raw'));return parseSave(new TextDecoder().decode(u));}catch{return null;}}
addEventListener('pagehide',()=>{if(started)save()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&started){
    save();
    // Frigör buffertar på telefonen. Låt aktiva passager och filmtexturer vara.
    if(phoneTouch&&!busy&&!crossing&&!streetView&&!filmOn){
      const keep=keepImages();
      imgCache.trim(keep,true);
      texCache.trim(keep,true);
      if(reels.clips.size)reels.warm(shoreIds.includes(S.node)?S.node:null,BIG,true);
    }
  }else if(!document.hidden&&started&&phoneTouch&&!busy&&trailAt()?.film){
    reels.warm(S.node,BIG,limitedVideo());
  }
  last=performance.now();
  AUDIO.background(document.hidden||stopped);
});

// ---------- WebGL 2 (samma bildmotor som Sutherland i regn) ----------
// Varje lager har en vy (V: mittpunkt och storlek i bilden), en kamerarörelse (P: sidled, höjd, vridpunkt i djupet, inåkning)
// och dimma (X: dimbank, skärpedjup, fokus). Inåkningen är äkta: varje bildpunkt flyttas efter sitt djup i djupkartan (strålgång genom djupet),
// så att det nära kommer emot dig snabbare än det som ligger långt bort. Dimbanken kommer ur djupet (längst bort först) och lättar åt andra hållet (nära först).
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
import {Street,createMesh,vertexShader as VS} from './street.mjs?v=next86';
const street=new Street(),depthImages=new WeakMap();
let mesh,streetImage=null,streetWeight=0,localWalk=0,travelSpeed=null;
const FS=`#version 300 es
precision highp float;
in vec2 sourceScreen;uniform bool street;
uniform sampler2D C0,D0,C1,D1;uniform vec4 V0,P0,X0,F0,V1,P1,X1,F1;uniform vec2 res;
uniform vec2 adaptation;
uniform mat3 gradeA,gradeB;
uniform float balanced;
uniform sampler2D snowPhoto;
uniform sampler2D optical;
uniform vec2 field;
uniform vec4 tread;
uniform vec4 passageTone;
uniform float detailShift;
uniform vec4 roomsA[4],roomsB[4];
vec3 windowLight(vec3 color,vec2 point,vec4 top,vec4 pane){
  if(pane.z<=0.)return color;
  float u=(point.x-top.x)/(top.z-top.x);
  float v=(point.y-mix(top.y,top.w,u))/pane.x;
  vec2 edge=min(vec2(u,v),1.-vec2(u,v));
  if(min(edge.x,edge.y)<-.16)return color;
  float glass=smoothstep(.0,.075,min(edge.x,edge.y));
  if(pane.y<0.){
    // Ta ned befintligt lampljus mjukt, utan att svärta fönsterposterna.
    float lit=smoothstep(.23,.66,color.r)*smoothstep(.025,.19,color.r-color.b);
    return color*(1.-pane.z*lit*glass*vec3(.69,.65,.53));
  }
  float frame=smoothstep(.045,.1,abs(u-.48));
  if(pane.y<1.5)frame*=smoothstep(.018,.056,abs(v-.32));
  float light=(.65+.35*v)*(.85+.15*cos(9.*u));
  float reveal=smoothstep(.035,.15,dot(color,vec3(.3,.55,.15)));
  float spill=.026*smoothstep(-.16,0.,min(edge.x,edge.y));
  return color+pane.z*vec3(1.,.61,.28)*(spill+glass*frame*light*(.19+.23*reveal));
}
uniform float t,mixv,org,glitch,fog,flick,grain,fade,shake;

uniform vec3 look,mot;uniform float life;
// de stora ögonblicken: ljusstrålar från en punkt i bilden (ray: u, v, styrka, hur snabbt de avtar), deras färg, och en vit blixt
uniform vec4 ray;uniform vec3 rayc;uniform float flash;
// knuff: hur långt saker som rullar av sig själva (kundvagnen) har hunnit rulla, 0–1
uniform float nudge;
// mörkret som rullar längs gatan: allt som ligger längre bort än fronten har slocknat (djupet: 0 längst bort, 1 närmast)
uniform float natt;
// bowlingklotet: BL rullande klot (u, v, radie, synlighet), BS klotet som ligger still i bilden (u, v, radie, dolt), BD (förskjutning för att måla bort det, rotation, bildens bredd/höjd); BLI = lagret
uniform vec4 BL,BS,BD;uniform int BLI;
uniform mat3 FH0[6],FI0[6],FH1[6],FI1[6];uniform vec4 FP0[6],FP1[6];uniform int FN0,FN1;
out vec4 outC;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.1;a*=.5;}return s;}
float dep(sampler2D D,vec2 q){return textureLod(D,clamp(q,.001,.999),0.).r;}
vec2 inv(vec2 p,vec2 c,float z,vec4 P){float S=(1.-P.w*P.z)/max(.25,1.-P.w*z);return c+(p-c-P.xy*(z-P.z))/S;}
vec3 march(sampler2D D,vec2 p,vec2 c,vec4 P){
  float zp=1.;
  for(int i=0;i<=22;i++){float z=1.-float(i)/22.;vec2 q=inv(p,c,z,P);
    if(dep(D,q)>=z){if(i==0)return vec3(q,dep(D,q));float a=zp,b=z;
      for(int k=0;k<5;k++){float m=.5*(a+b);if(dep(D,inv(p,c,m,P))>=m)b=m;else a=m;}
      vec2 qh=inv(p,c,b,P);return vec3(qh,dep(D,qh));}
    zp=z;}
  vec2 q0=inv(p,c,0.,P);return vec3(q0,dep(D,q0));
}
// Bildlager ur originalfotot. Ankaret sitter vid objektets fot.
// En mjuk stödzon fördelar förflyttningen över den närmaste bakgrunden.
uniform vec4 sourceA[4],sourceB[4],landmarks[4];
uniform int landmarkCount;
// Stugan blir mer än tre gånger så stor på ansatsen. En lokal
// förskjutning kan då visa både den gamla och nya stugan. Fördela
// utrymmet monotont mellan bildkanten, taket och nästa lyktstolpe.
float spanMap(float x,float a,float b,float l,float r){
  return mix(l,r,clamp((x-a)/max(b-a,.01),0.,1.));
}
vec4 approachLayer(vec2 screen,inout vec2 q,int li){
  vec4 hut=li==0?sourceA[0]:sourceB[0],target=landmarks[0];
  vec4 tower=li==0?sourceA[1]:sourceB[1],lift=landmarks[1];
  vec4 light=li==0?sourceA[2]:sourceB[2],lamp=landmarks[2];
  float r=hut.w*.5,h=r*target.z/hut.z;
  float x=screen.x,y=screen.y;
  float left=target.x-h,right=target.x+h;
  float top=target.y-target.z,cap=lift.y-lift.z;
  float sx=x<left?spanMap(x,0.,left,0.,hut.x-r):
    x<right?spanMap(x,left,right,hut.x-r,hut.x+r):
    x<lamp.x?spanMap(x,right,lamp.x,hut.x+r,light.x):
    spanMap(x,lamp.x,480.,light.x,480.);
  float sy=y<cap?spanMap(y,0.,cap,0.,tower.y-tower.z):
    y<top?spanMap(y,cap,top,tower.y-tower.z,hut.y-hut.z):
    y<target.y?spanMap(y,top,target.y,hut.y-hut.z,hut.y):
    spanMap(y,target.y,270.,hut.y,270.);
  float weightY=1.-smoothstep(right+5.,lamp.x+15.,x);
  q=vec2(sx/480.,mix(q.y,sy/270.,weightY));
  vec2 outside=vec2(abs(x-target.x)-h,max(y-target.y,top-y));
  return vec4(q,1.-smoothstep(0.,2.,max(outside.x,outside.y)),hut.z/target.z);
}
vec4 foreground(vec2 p,inout vec2 q,int li){
  const vec2 frame=vec2(480.,270.);
  vec2 screen=p*frame,base=q*frame,shift=vec2(0.);
  if(landmarkCount==3&&landmarks[0].w==4.&&sourceA[0].z<20.)return approachLayer(screen,q,li);
  float weights=0.,maxWeight=0.;
  vec4 cut=vec4(0.);
  for(int j=0;j<4;j++){
    if(j>=landmarkCount)break;
    vec4 src=li==0?sourceA[j]:sourceB[j],dst=landmarks[j];
    if(src.w<=0.)continue;
    float inv=src.z/dst.z;
    vec2 d=(screen-dst.xy)*inv;
    vec2 uv=src.xy+d;
    float halfW=.5*src.w;
    float height=src.z;
    if(abs(d.x)>halfW+126.||d.y>126.||d.y< -height-126.)continue;
    // Masker för lampans armatur och skaft, sten, liftbygel,
    // stugans takfall respektive stam. Mått i referensbilden.
    float t=clamp(-d.y/height,0.,1.);
    float flank=halfW;
    if(dst.w<1.5)flank*=mix(.26,1.35,smoothstep(.86,.95,t));
    else if(dst.w<2.5)flank*=sqrt(max(.02,1.-(t-.38)*(t-.38)*2.4964));
    else if(dst.w<3.5)flank*=mix(.25,1.03,smoothstep(.74,.82,t));
    else if(dst.w<4.5)flank*=1.-.86*smoothstep(.73,1.,t);
    vec2 outside=vec2(abs(d.x)-flank,max(d.y,-d.y-height));
    float edge=max(outside.x,outside.y);
    // Om stugans vänstra del redan ligger utanför fotot, förankra
    // den synliga väggen i kanten. Extrapolera aldrig utanför texturen.
    if(src.x<halfW&&dst.w==4.&&li==1){
      float right=dst.x+halfW/inv;
      if(screen.x<right)uv.x=screen.x*(src.x+halfW)/right;
    }
    vec2 margin=min(uv,frame-uv);
    float valid=smoothstep(.0,4.,min(margin.x,margin.y));
    // Mjukt avtagande rörelse i bildkanten när material saknas.
    vec2 outward=max(abs(uv-base),vec2(1.));
    vec2 room=mix(base,frame-base,step(base,uv));
    vec2 edgeRate=smoothstep(vec2(.0),1.7*outward,room);
    vec2 back=mix(base,uv,edgeRate);
    float alpha=(1.-smoothstep(-.8,1.6,edge))*valid;
    if(alpha>cut.z)cut=vec4(uv/frame,alpha,inv);
    vec2 delta=uv-base;
    float reach=min(126.,28.+length(delta)*1.55+halfW*.30);
    vec2 bound=vec2(abs(d.x)-halfW,outside.y);
    float w=1.-smoothstep(0.,reach,length(max(bound,vec2(0.))));
    w*=1.-smoothstep(0.,32.,max(0.,-min(margin.x,margin.y)));
    float weight=w*w/(1.02-w);
    shift+=weight*(back-base);
    weights+=weight;
    maxWeight=max(maxWeight,w);
  }
  q+=maxWeight*shift/(max(.0001,weights)*frame);
  return cut;
}
float objectCore=0.;
float corridorCoverage=1.;
vec3 shade(sampler2D C,sampler2D D,vec4 V,vec4 P,vec4 X,vec4 F,vec2 s,mat3 FH[6],mat3 FI[6],vec4 FP[6],int FN,int li,out vec3 detail){
  vec2 c=V.xy,p=c+(s-.5)*V.zw;vec3 m;
  // Gångfoto. Mjuk markprojektion runt horisonten. Djupkartan
  // påverkar nära föremål vid sidorna, inte himmel eller fjärrfasader.
  if(P.z< -2.5&&P.z> -4.){
    // Vänerns horisont ligger still. På stigen förflyttas snön mot
    // bildens nederkant och högra skogsbrynet passerar i sidled.
    vec2 h=vec2(-P.z-3.,.5),r=p-h;
    float bank=smoothstep(-.05,.17,r.x);
    float ground=max(0.,r.y)*2.;
    float trunk=bank*max(0.,r.x)*1.8;
    float nearLand=smoothstep(-.42,-.07,r.x+ground*.26);
    float flow=mix(P.y*trunk,P.w*ground*nearLand,smoothstep(.0,.16,r.y-.11*trunk));
    vec2 q=h+r/(1.+flow);
    vec2 margin=min(p,1.-p);
    q.x+=P.x*smoothstep(0.,.10,margin.x);
    if(li==1){
      margin=min(q,1.-q);
      corridorCoverage=smoothstep(.0,.018,min(margin.x,margin.y));
    }
    m=vec3(q,dep(D,q));
  }else if(P.z< -1.5){
    // Lokal perspektivförflyttning i bildens vänstra och högra fasad
    // och i markplanet. Samma flyktpunkt i båda fotona.
    vec2 h=P.z< -4.?vec2(-P.z-4.,.416):vec2(.535,.547),r=p-h;
    float wall=mix(P.x,P.y,smoothstep(-.04,.04,r.x))*abs(r.x)*1.95;
    float floorP=P.w*max(0.,r.y)*2.22;
    float f=mix(wall,floorP,smoothstep(.0,.11,r.y-.21*abs(r.x)));
    if(P.z< -4.){
      // Stugan och liftstolparna ska följa ett och samma styva utsnitt.
      // Låt bara öppen snö nära kameran få extra perspektiv.
      float lane=1.-smoothstep(.15,.31,abs(r.x));
      float plane=smoothstep(.16,.53,r.y)*lane;
      f=mix(.53*P.w,floorP,plane);
    }
    vec2 q=h+r/(1.+f);
    if(P.z< -4.&&f<0.){
      // Komprimera den inkommande bildens marginaler i respektive axel.
      // Ingen vertikal förskjutning av stolparnas olika delar i sidled.
      vec2 margin=min(p,1.-p);
      q=p+(q-p)*smoothstep(vec2(.0),vec2(.21),margin);
    }
    if(li==1){
      vec2 margin=min(q,1.-q);
      corridorCoverage=smoothstep(.0,.018,min(margin.x,margin.y));
    }
    m=vec3(q,dep(D,q));
  }else if(P.z<0.){
    vec2 h=vec2(c.x,.46);
    float ground=smoothstep(.47,.91,p.y);
    float side=smoothstep(.18,.48,abs(p.x-c.x));
    float nearObj=smoothstep(.35,.91,dep(D,p))*side;
    float rate=max(ground,nearObj*.34);
    vec2 shift=(p-h)*P.w*rate;
    // Det inkommande fotot saknar marginal utanför själva bilden.
    vec2 edge=min(p,1.-p);
    if(P.w<0.)shift*=smoothstep(0.,.115,min(edge.x,edge.y));
    vec2 q=p-shift-P.xy*(dep(D,p)-.35);
    m=vec3(q,dep(D,q));
  }else if(abs(P.w)<1e-5){float d=dep(D,p);vec2 q=p-P.xy*(d-P.z);d=dep(D,q);q=p-P.xy*(d-P.z);m=vec3(q,dep(D,q));}
  else m=march(D,p,c,P);
  vec2 q=m.xy;float d=m.z;
  vec4 cut=vec4(0.);
  if(landmarkCount>0){
    cut=foreground(p,q,li);
    objectCore=max(objectCore,cut.z);
    if(li==1){
      vec2 margin=min(q,1.-q);
      corridorCoverage=smoothstep(.0,.015,min(margin.x,margin.y));
    }
  }
  // rörliga ytor (flows.js): punkten räknas om till ytans egna koordinater (perspektivriktigt), flyttas där och räknas tillbaka.
  // steg: exakt ett steg per varv, så att varvet aldrig syns. vatten: strömmande brus som vrider bildpunkterna lite.
  // snödrev: ljusa slöjor av snö som blåser över ytan (läggs ovanpå bilden). Vatten och drev kan begränsas till det som ligger
  // längre bort än ett djup (Q.y), så att broräcken och annat framför vattnet står still.
  vec2 qb=q;float wb=0.,dr=0.,fk=0.,stm=0.,sg=0.;vec4 cup=vec4(0);
  for(int i=0;i<6;i++){if(i>=FN)break;vec3 h=FI[i]*vec3(q,1.);vec2 w=h.xy/h.z;vec4 Q=FP[i];
    float mk=smoothstep(0.,.05,w.x)*smoothstep(1.,.95,w.x)*smoothstep(1.,.97,w.y)*smoothstep(0.,.03,w.y);
    if(Q.x>1.5&&Q.y>0.)mk*=smoothstep(Q.y+.03,Q.y-.03,d);
    if(mk>0.&&h.z>0.){vec2 w2=w;
      // steg: två lägen av trappan, ett steg isär, tonas mot varandra under varvet, så att varvet aldrig syns
      if(Q.x<1.5){float ph=fract(t*Q.z);w2.y-=ph/Q.y;if(w2.y<0.)w2.y+=1./Q.y;vec2 wq=vec2(w.x,w.y+(1.-ph)/Q.y);if(wq.y>1.)wq.y-=1./Q.y;vec3 gb=FH[i]*vec3(wq,1.);qb=gb.xy/gb.z;wb=ph*mk;
        // glimt: takljuset fångas i stegens framkant och följer med stegen, så att rörelsen syns även när trappan är liten i bild
        // (liggande läge visar hela hallen och trappan blir en smal remsa). Q.w = hur stark glimten är.
        float gp=fract(w.y*Q.y-ph);sg+=mk*Q.w*mix(1.,1.7,step(res.y,res.x))*smoothstep(0.,.08,gp)*smoothstep(.34,.12,gp)*(.6+.4*smoothstep(.15,.5,w.x)*smoothstep(.85,.5,w.x));}
      // ånga: en kopp (ritad, nederst mitt i ytan) och ånga som stiger ur den, slingrar sig och dras ut av luften.
      // Koppen är en femtedel av ytans höjd och en tiondel av bredden; ångan fyller resten. Q.z = hur fort den stiger, Q.w = hur tät den är.
      // knuff: saken i ytan (kundvagnen med sin skugga) rullar en liten bit mot dig: den blir större och kommer närmare, med mittpunkten vid hjulen.
      // Q.y = var hjulen står i ytan (0 överst, 1 nederst), Q.w = hur långt den rullar. Kanterna tonar ut brett så att golvet runt om står still.
      else if(Q.x>7.5){vec2 A=vec2(.5,Q.y);float sN=1.+.09*Q.w*nudge;w2=A+(w-A)/sN-vec2(0.,.045*Q.w*nudge);mk*=smoothstep(0.,.22,w.x)*smoothstep(1.,.78,w.x)*smoothstep(0.,.12,w.y)*smoothstep(1.,.86,w.y);}
      else if(Q.x>6.5){float ch=.2,ty=1.-ch,ph=t*Q.z,rise=1.-clamp(w.y/ty,0.,1.);
        float cx=.5+sin(rise*5.-ph*1.3)*.08*rise+sin(rise*12.-ph*2.3)*.03*rise,wid=.03+.24*rise;
        float n=fbm(vec2((w.x-cx)*5./(.25+rise)+ph*.15,rise*4.5-ph*1.7));
        stm+=mk*Q.w*exp(-pow((w.x-cx)/wid,2.))*smoothstep(.32,.72,n)*smoothstep(1.,.6,rise)*smoothstep(0.,.08,rise)*step(w.y,ty);
        float yy=(w.y-ty)/ch;if(yy>0.&&yy<1.){float hw=.05*(.8+.2*(1.-yy)),ax=abs(w.x-.5),e=smoothstep(hw,hw-.007,ax);
          float nx=clamp((w.x-.5)/hw,-1.,1.),sh=.3+.7*sqrt(1.-nx*nx)*(.8-.2*nx);vec3 c=vec3(.84,.8,.74)*sh*.55;
          if(yy<.15)c=vec3(.09,.07,.06)*(.7+.6*sqrt(1.-nx*nx));else if(yy>.4&&yy<.74)c=vec3(.4,.27,.16)*sh*.6;if(abs(yy-.15)<.03)c+=.06;
          cup=vec4(c,e*mk*smoothstep(1.,.96,yy));}}
      // fladder: ljuset i ytan (stearinljus, neon, skärmar) pulserar och slocknar ibland, med lite värmedaller
      else if(Q.x>5.5){float fi=float(i);fk+=mk*Q.w*((noise(vec2(t*Q.z,fi*7.3))-.5)+.6*(noise(vec2(t*Q.z*2.7,fi*3.1))-.5)-.9*step(.93,noise(vec2(t*Q.z*.6,fi*11.))));w2.y+=(noise(vec2(w.x*8.,w.y*12.-t*3.))-.5)*.012*Q.w;}
      // gunga: en hängande lampa svänger kring upphängningen mitt i övre kanten
      else if(Q.x>4.5){float a=Q.w*(sin(t*Q.z+float(i)*1.7)+.25*sin(t*Q.z*2.3+1.));w2.x-=a*w.y;w2.y+=abs(a)*.12*w.y;}
      // skärm: TV-sändning. Bilden på skärmen är inzoomad och panorerar, och var femte sekund klipper sändningen till en ny kamera (blixt)
      else if(Q.x>3.5){float fi=float(i),ct=t/5.3+fi*.37,seg=floor(ct),z=Q.y*(1.+.2*hash(vec2(seg+3.,fi))),r=1.-1./z;
        vec2 c0=.5+(vec2(hash(vec2(seg,7.+fi)),hash(vec2(seg,9.+fi)))-.5)*r*.8+vec2(sin(t*.55+seg),sin(t*.37+seg*2.)*.45)*r*.32;
        w2=clamp(c0+(w-.5)/z,.02,.98);if(hash(vec2(seg,fi+1.))>.72)w2.x=1.-w2.x;fk+=mk*(.07*(noise(vec2(t*8.,fi))-.5)+.35*(1.-smoothstep(0.,.03,fract(ct)))+.12*smoothstep(.96,1.,sin(w.y*3.-t*1.7)));}
      else if(Q.x>2.5){float ph=t*Q.z;dr+=mk*Q.w*smoothstep(.5,.85,fbm(vec2(w.x*2.2-ph*.35,w.y*9.+sin(w.x*3.+ph*.2))))*(.5+.5*noise(vec2(w.x*1.3-ph*.5,t*.2)));}
      else{float a=Q.w*(.35+.65*w.y),ph=t*Q.z;w2+=vec2(noise(vec2(w.x*5.,w.y*70.-ph))-.5+.5*(noise(vec2(w.x*11.+3.,w.y*140.-ph*1.7))-.5),.3*(noise(vec2(w.x*4.+7.,w.y*50.-ph*.8))-.5))*a;}
      vec3 g=FH[i]*vec3(w2,1.);q=mix(q,g.xy/g.z,mk);}}
  // Beräkna skalan för båda axlarna även när mobilen beskär bilden.
  vec2 texels=vec2(textureSize(C,0))*V.zw/res;
  float lod=max(0.,log2(max(texels.x,texels.y))-.27);lod+=min(4.,X.y*abs(d-X.z)*7.);
  float ca=.0016*glitch;
  vec3 col=ca>.0002?vec3(textureLod(C,q+vec2(ca,0),lod).r,textureLod(C,q,lod).g,textureLod(C,q-vec2(ca,0),lod).b):textureLod(C,q,lod).rgb;
  if(cut.z>0.){
    vec3 plate=textureLod(C,cut.xy,max(0.,lod+log2(cut.w))).rgb;
    col=mix(col,plate,cut.z);
  }
  // Samma skarpa texel som i stillbilden. Separera bara lokal kontrast
  // under fotobytet så att kanter inte ligger dubbla under hela ljusbytet.
  // Fast tonkurva per foto, även när spelaren stannar eller backar.
  // Skydda svärta och lampkärnor. Ingen oskärpa i den visade texturen.
  if(balanced>.5){
    mat3 g=li==0?gradeA:gradeB;
    vec3 correction=mix(g[0],g[1],smoothstep(.16,.5,q.y));
    correction=mix(correction,g[2],smoothstep(.5,.83,q.y));
    float l=dot(col,vec3(.25,.5,.25));
    col+=correction*smoothstep(.02,.17,l)*(1.-smoothstep(.65,.97,l));
  }
  detail=vec3(0.);
  if(abs(detailShift)>.001)detail=clamp(col-textureLod(C,q,lod+3.4).rgb,-.21,.21);
  vec2 point=q*vec2(800.,450.);
  if(li==0){
    if(roomsA[1].z>0.)col=windowLight(col,point,roomsA[0],roomsA[1]);
    if(roomsA[3].z>0.)col=windowLight(col,point,roomsA[2],roomsA[3]);
  }else{
    if(roomsB[1].z>0.)col=windowLight(col,point,roomsB[0],roomsB[1]);
    if(roomsB[3].z>0.)col=windowLight(col,point,roomsB[2],roomsB[3]);
  }
  if(wb>.001)col=mix(col,textureLod(C,qb,lod).rgb,wb);
  if(sg>.001)col+=min(.5,sg)*vec3(.62,.66,.74);
  if(dr>.001)col=mix(col,col*1.2+vec3(.09,.1,.12),min(1.,dr));
  if(cup.a>.001)col=mix(col,cup.rgb,cup.a);
  if(stm>.001)col=mix(col,max(col*1.15,vec3(.93,.9,.86)),min(.9,stm));
  if(abs(fk)>.001)col*=max(0.,1.+fk*smoothstep(.2,.55,dot(col,vec3(.3,.55,.15))));
  // bowlingklotet: det som låg still på banan målas bort (med banan strax bakom), och ett klot rullar mot käglorna.
  // Klotet är ett klot på riktigt: ljus uppifrån, glans, speglingar av hallen och tre fingerhål som snurrar när det rullar.
  vec3 bc=vec3(0);float ba=0.;
  if(li==BLI){vec2 ar=vec2(BD.w,1.);
    if(BS.w>.001){float e=smoothstep(BS.z*1.6,BS.z*.9,length((q-BS.xy)*ar))*BS.w;if(e>.001)col=mix(col,.5*(textureLod(C,q+BD.xy,lod).rgb+textureLod(C,q-BD.xy,lod).rgb),e);}
    if(BL.w>.001){vec2 o=(q-BL.xy)*ar;float r=BL.z,dd=length(o);
      float sh=smoothstep(r*1.4,r*.2,length(vec2(o.x,(o.y-r*.85)*2.6)));col*=1.-.55*sh*BL.w;
      if(dd<r*1.05){vec2 n2=o/r;float nz=sqrt(max(0.,1.-dot(n2,n2)));vec3 N=vec3(n2.x,-n2.y,nz);
        float ca=cos(BD.z),sa=sin(BD.z);vec3 Pq=vec3(N.x,N.y*ca-N.z*sa,N.y*sa+N.z*ca);
        float ho=smoothstep(.984,.993,dot(Pq,normalize(vec3(-.13,.24,.96))))+smoothstep(.984,.993,dot(Pq,normalize(vec3(.13,.24,.96))))+smoothstep(.98,.99,dot(Pq,normalize(vec3(0.,-.17,.98))));
        float sw=fbm(Pq.xy*2.6+Pq.z*1.7+3.);vec3 base=mix(vec3(.035,.09,.09),vec3(.08,.18,.18),sw);
        float l=max(0.,dot(N,normalize(vec3(-.3,.62,.72))));vec3 env=textureLod(C,clamp(BL.xy+vec2(n2.x/BD.w,n2.y)*r*3.-vec2(0.,r*4.),.001,.999),lod+2.5).rgb;
        vec3 env2=mix(vec3(dot(env,vec3(.3,.55,.15))),env,.25);vec3 b=base*(.45+.9*l)+env2*(.06+.3*pow(1.-nz,2.))+vec3(.3,.34,.34)*pow(max(0.,dot(N,normalize(vec3(-.1,.85,.5)))),7.)+vec3(1.,.95,.88)*pow(max(0.,dot(N,normalize(vec3(-.2,.6,.78)))),70.)*.7;
        b*=1.-.85*min(1.,ho)*BD.x;bc=b;ba=smoothstep(r*1.04,r*.96,dd)*BL.w;}}}
  // rörelseoskärpa: utåt från mitten när kameran åker framåt (mot.x), i sidled när den svänger (mot.yz)
  vec2 mv=((s-.5)*mot.x+mot.yz)*V.zw;
  if(dot(mv,mv)>1e-9){vec3 a=vec3(0);for(int i=0;i<7;i++)a+=textureLod(C,q+mv*(float(i)/6.-.5),lod).rgb;col=a/7.;}
  // levande ljus: det som lyser i bilden (lyktor, fönster, skyltar) får glöd och ett svagt horisontellt linsblänk, och några lyktor fladdrar.
  // Allt räknas ur bildens egna ljuspunkter, så bilden förblir skarp och samma ljus lever på alla platser.
  if(life>.001){float L0=float(textureSize(C,0).x);float sp=1./L0;
    vec3 g1=textureLod(C,q,lod+3.5).rgb,g2=textureLod(C,q,lod+5.5).rgb;
    vec3 st=textureLod(C,q+vec2(sp*48.,0),lod+4.).rgb+textureLod(C,q-vec2(sp*48.,0),lod+4.).rgb+textureLod(C,q+vec2(sp*120.,0),lod+5.).rgb+textureLod(C,q-vec2(sp*120.,0),lod+5.).rgb;
    // bara riktiga ljuspunkter (mycket ljusare än omgivningen) fladdrar, inte ljus snö, annars syns rutnätet som fyrkanter
    float lum=dot(col,vec3(.3,.55,.15)),hl=smoothstep(.12,.3,lum-dot(g2,vec3(.3,.55,.15)))*smoothstep(.1,.22,lum-dot(g1,vec3(.3,.55,.15)))*smoothstep(.8,.9,lum),bright=max(0.,lum-.72)*hl;
    vec2 cell=floor(q*vec2(26.,15.));float hc=hash(cell+7.3),fl=1.;
    if(hc>.955){float ph=t*(9.+hc*14.)+hc*50.;fl=step(.18,noise(vec2(ph,hc*9.)))*(.75+.25*sin(ph*3.));
      // mjuka kanter: fladdret tonar ut mot rutans kant, så att rutnätet aldrig syns som fyrkanter
      vec2 cf=fract(q*vec2(26.,15.));fl=mix(1.,fl,smoothstep(0.,.3,cf.x)*smoothstep(1.,.7,cf.x)*smoothstep(0.,.3,cf.y)*smoothstep(1.,.7,cf.y));}
    col-=col*bright*1.6*(1.-fl);
    vec3 glow=max(g1-.66,0.)*.5+max(g2-.56,0.)*.5+max(st*.25-.6,0.)*vec3(.55,.7,1.)*.45;
    col+=glow*life*mix(1.,fl,.7*hl)*vec3(1.,.93,.82);}
  // klotet ritas efter glöden, så att lampornas sken från banan inte färgar det
  if(ba>.001)col=mix(col,bc,ba);
  vec3 fc=F.rgb;
  float n=fbm(q*vec2(2.2,4.6)+vec2(t*.022,t*.003)),far=pow(1.-d,1.35);
  col=mix(col,fc*(.85+.3*n),clamp(fog*far*(.06+.28*n),0.,.32));
  float n2=fbm(s*vec2(2.3,2.6)+vec2(t*.045,t*.006)-P.xy*6.);
  col=mix(col,fc*1.06,smoothstep(.5,.9,n2)*smoothstep(.85,.3,d)*fog*.14);
  if(natt>-.05){float w=max(natt,0.)*.34;float dk=smoothstep(natt+.03+w*.5,natt-.05-w,d+(n-.5)*.1*smoothstep(0.,.3,natt));col=mix(col,col*vec3(.030,.036,.044)+col*col*col*.035,dk);}
  if(X.x>.001){float tt=mix(1.2,-.35,X.x),cov=smoothstep(tt-.22,tt+.04,1.-d+(n-.5)*.35)*smoothstep(0.,.1,X.x);col=mix(col,fc*(.93+.14*n2),cov);}
  float ob=max(max(-q.x,q.x-1.),max(-q.y,q.y-1.));col=mix(col,fc*(.93+.14*n2),smoothstep(0.,.035,ob));
  return col;
}
void main(){
  vec2 screen=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y);
  vec2 s=street?sourceScreen:screen;
  // kroppen: gången gungar (höjd, sidled, lutning) och handkameran andas när du står still
  {float ar=res.x/res.y,cr=cos(look.z),sr=sin(look.z);vec2 d=(s-.5)*vec2(ar,1.);d=vec2(cr*d.x-sr*d.y,sr*d.x+cr*d.y);s=.5+d/vec2(ar,1.)+look.xy;}
  s+=vec2(noise(vec2(t*7.,1.))-.5,noise(vec2(2.,t*6.))-.5)*shake*.004;
  float row=floor(s.y*48.),gg=glitch*step(.62,hash(vec2(row,floor(t*24.))));s.x+=(hash(vec2(row*3.1,floor(t*30.)))-.5)*.06*gg;
  vec3 da,db;
  vec2 come=s,leave=s;
  if(field.x>=0.){
    vec2 uv=V0.xy+(s-.5)*V0.zw;
    vec2 cell=clamp(uv*vec2(48.,27.),vec2(.5),vec2(47.5,26.5));
    cell.y+=27.*field.x;
    vec2 f=(textureLod(optical,cell/vec2(textureSize(optical,0)),0.).rg*255.-128.)/(16.*vec2(480.,270.));
    // Fas följer avstånd, aldrig klocka eller exponering vid stopp.
    float weight=4.*field.y*(1.-field.y);
    leave-=f*weight*field.y/V0.zw;
    come+=f*weight*(1.-field.y)/V1.zw;
  }
  // Den nya exponeringen först. Behåll den gamla bara där den
  // fortfarande bidrar, även om den behövs längs bildkanten.
  vec3 b=vec3(0.);
  if(mixv>.001)b=shade(C1,D1,V1,P1,X1,F1,come+(street?screen-sourceScreen:vec2(0.)),FH1,FI1,FP1,FN1,1,db);
  bool covered=mixv==1.&&P0.z< -1.5&&corridorCoverage==1.&&detailShift==0.;
  vec3 col=b;
  if(!covered)col=shade(C0,D0,V0,P0,X0,F0,leave,FH0,FI0,FP0,FN0,0,da);
  if(!covered&&mixv>.001){float m=mixv;
    if(org>.5){float nz=fbm(s*vec2(9.,5.)+vec2(t*.05,0.));m=smoothstep(nz-.18,nz+.18,mixv*1.36-.18);}
    if(P0.z< -1.5){
      // Låt fond, fasader och närmaste mark byta vid något olika tid.
      float span=P0.z< -2.5&&P0.z> -4.?max(max(0.,s.x-.55),max(0.,s.y-.5)):max(abs(s.x-.535),max(0.,s.y-.55));
      float pivot=.40+.23*smoothstep(.02,.48,span);
      m=balanced>.5?mix(m,smoothstep(pivot-.42,pivot+.42,m),.42):smoothstep(pivot-.30,pivot+.30,m);
    }
    // Byt motiv snabbare inne i silhuetten än i den omgivande snön.
    // Samma vikt i båda riktningarna, också när spaken släpps.
    m=mix(m,smoothstep(.30,.70,m),objectCore*.86);
    m*=corridorCoverage;
    vec3 blended=mix(col,b,m)+detailShift*corridorCoverage*(P0.z< -1.5?4.*m*(1.-m):1.)*(db-da);
    col=clamp(blended,min(col,b),max(col,b));}
  // Samma princip som bussens vSX. Låt avståndet till snön styra
  // hastigheten. Sampla enbart lokal kontrast ur ett och samma foto.
  if(tread.w>0.){
    vec2 p=V0.xy+(s-.5)*V0.zw;
    float depth=max(.12,p.y-tread.z);
    float mask=smoothstep(.64,.90,p.y)*(1.-smoothstep(.24,.50,abs(p.x-tread.y)));
    if(tread.y>.6)mask*=smoothstep(.32,.54,p.x+.26*(p.y-.65));
    if(mask>.001){
      float z=1./depth+tread.x;
      // Speglade sömmar och svag sidoförskjutning undviker raka skarvar.
      vec2 uv=vec2(.5+(p.x-tread.y)*.45/depth+.016*z,z*.24);
      uv=1.-abs(mod(uv,2.)-1.);
      uv=vec2(tread.y>.6?.55:.29,.74)+uv*vec2(tread.y>.6?.37:.43,.245);
      float lod=max(0.,log2(float(textureSize(snowPhoto,0).y)/res.y*.41/depth));
      vec3 grainSnow=textureLod(snowPhoto,uv,lod).rgb-textureLod(snowPhoto,uv,lod+2.7).rgb;
      float fleck=clamp(dot(grainSnow,vec3(.25,.5,.25)),-.10,.10);
      col+=vec3(fleck*mask*tread.w);
    }
  }
  col=max(vec3(0.),col*(1.+passageTone.rgb)+(col-.34)*passageTone.a);
  // ljusstrålar (som solen genom ett kyrkfönster): bildens ljus samlas längs linjen mot källan och dras ut i strimmor
  if(ray.z>.001){vec2 sr=(ray.xy-V0.xy)/V0.zw+.5,dl=s-sr;float acc=0.;
    for(int i=0;i<22;i++){float k=float(i)/22.;vec2 sp=s-dl*k;vec3 c=textureLod(C0,clamp(V0.xy+(sp-.5)*V0.zw,.001,.999),3.).rgb;
      if(mixv>.001)c=mix(c,textureLod(C1,clamp(V1.xy+(sp-.5)*V1.zw,.001,.999),3.).rgb,mixv);acc+=max(0.,dot(c,vec3(.3,.55,.15))-.33)*(1.-k*.5);}
    acc/=22.;vec2 dv=dl*vec2(res.x/res.y,1.);float ang=atan(dv.y,dv.x),dist=length(dv);
    float stk=.3+1.2*pow(noise(vec2(ang*6.,t*.22)),2.)+.55*noise(vec2(ang*17.+3.,t*.37));float fall=exp(-dist*ray.w);
    col+=rayc*(acc*5.5*stk+fall*.5*stk*smoothstep(0.,.06,dist)+fall*fall*.35)*ray.z;}
  col=mix(col,vec3(1.,.97,.9),clamp(flash,0.,1.));
  col*=1.-flick*.55;
  col+=(hash(gl_FragCoord.xy+fract(t*7.13)*311.)-.5)*grain;
  vec2 vq=(s-.5)*vec2(1.,.85);col*=1.-.42*pow(length(vq)*1.3,2.4);
  col*=adaptation.x;
  col+=vec3(.11,.16,.22)*adaptation.y*exp(-9.*dot(s-vec2(.5,.95),s-vec2(.5,.95)));
  col*=1.-fade;outC=vec4(max(col,0.),1.);
}`;
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
const U={};let prog,flowAtlas;
function initGL(){
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  mesh=createMesh(gl,p);
  for(const k of ['optical','field','landmarkCount','sourceA','sourceB','landmarks','tread','snowPhoto','gradeA','gradeB','balanced','roomsA','roomsB','passageTone','detailShift','adaptation','street','offsetXZ','C0','D0','C1','D1','V0','P0','X0','F0','V1','P1','X1','F1','res','t','mixv','org','glitch','fog','flick','grain','fade','shake','look','mot','life','FH0','FI0','FP0','FN0','ray','rayc','flash','nudge','natt','BL','BS','BD','BLI','FH1','FI1','FP1','FN1'])U[k]=gl.getUniformLocation(prog,k);
  gl.uniform1i(U.C0,0);gl.uniform1i(U.D0,1);gl.uniform1i(U.C1,2);gl.uniform1i(U.D1,3);gl.uniform1i(U.snowPhoto,4);gl.uniform1i(U.optical,5);flowAtlas=atlas(gl);
}
const maxTex=gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):0;
// Datorläge: mus och stor skärm. Gränssnittet skalas upp (--ui) och bilden får full upplösning upp till 4K.
const DESK=matchMedia('(hover:hover) and (pointer:fine)').matches&&!/[?&]lite\b/.test(location.search);
let UI=1;const SCL=()=>UI>1?` scale(${UI})`:'';function uiScale(){const k=UI=DESK&&innerWidth>=1100&&innerHeight>=620?Math.max(1,Math.min(2.2,innerWidth/1280,innerHeight/760)):1;document.documentElement.style.setProperty('--ui',k.toFixed(3));document.body.classList.toggle('desk',k>1);}
const BIG=maxTex>=4096&&!navigator.connection?.saveData&&
  Math.max(innerWidth,innerHeight*1.79)*Math.min(devicePixelRatio||1,2)>1700&&!/[?&]lite\b/.test(location.search);
// Bilder och texturer: en cache med de senast använda (texturer i grafikminnet tas bort när det blir för många).
const TEX_MAX=BIG?(DESK?12:8):16;
const imgCache=new Cache(MiB*(BIG?(DESK?192:110):72),TEX_MAX*2);
const texCache=new Cache(MiB*(BIG?(DESK?192:110):72),TEX_MAX,t=>gl.deleteTexture(t));
const pinned=new Set();
function keepImages(extra){
  return new Set([layer.A.img,layer.B.img,streetView?.bridge,extra,...pinned].filter(Boolean).flatMap(n=>[srcOf(n),depthOf(n)]));
}
const photos=new Photos(imgCache,imageRequest,keepImages);
const loadImg=(src,priority)=>photos.load(src,priority);
const srcOf=n=>`img/${n}${BIG?'':'_m'}.jpg`, depthOf=n=>n.startsWith('p_')||n.startsWith('mid/')||n.startsWith('kung/')||n.startsWith('strand/')||n.startsWith('backe/')?'img/p_grad_d.jpg':`img/${n.replace(/_b$/,'')}_d.jpg`;
// dimmans färg för varje bild: bildens egen medelton, ljusad, så att dimbanken smälter in i natten
const fogOf=new Map();
function measureFog(src,img){if(fogOf.has(src))return;try{const c=document.createElement('canvas');c.width=16;c.height=9;const g=c.getContext('2d');g.drawImage(img,0,0,16,9);const d=g.getImageData(0,0,16,9).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];}const n=d.length/4;
  meters.set(src,Uint8Array.from({length:144},(_,i)=>(d[4*i]+2*d[4*i+1]+d[4*i+2])/4));
  fogOf.set(src,[Math.min(.4,r/n/255*.95+.05),Math.min(.43,gg/n/255*.95+.07),Math.min(.47,b/n/255*.95+.09)]);}catch{fogOf.set(src,[.24,.28,.31]);}}
function tex(src,img,depth=false){
  const existing=texCache.get(src);
  if(existing)return existing;
  const t=gl.createTexture();
  if(!t)throw Error('Grafikminnet räcker inte');
  gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  // Djup läses alltid ur röd kanal på nivå noll. Fotona behåller alla nivåer.
  gl.texImage2D(gl.TEXTURE_2D,0,depth?gl.R8:gl.RGB,depth?gl.RED:gl.RGB,gl.UNSIGNED_BYTE,img);
  if(!depth)gl.generateMipmap(gl.TEXTURE_2D);
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,depth?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  if(depth)depthImages.set(t,img);
  texCache.add(src,t,textureBytes(img.naturalWidth,img.naturalHeight,depth));
  return t;
}
// Förbered fotografiet utan att hålla en bortstädad GPU-textur i en väntande scen.
async function plate(n){
  const src=srcOf(n);
  const [color,depth]=await Promise.all([loadImg(src),loadImg(depthOf(n))]);
  measureFog(src,color);
  return {img:n,color,depth,F:fogOf.get(src)||[.36,.41,.45],fl:flowsOf(n)};
}
function stats(){
  return {...frameTimes.snapshot(),passages:loads.snapshot(),lastStepMs,readyMs,images:imgCache.entries.size,decoded:imgCache.bytes,
    textures:texCache.entries.size,texels:texCache.bytes,pending:photos.pending.size,
    hits:photos.hits,misses:photos.misses,failed:photos.failed,fallbacks:photos.fallbacks,
    evictions:texCache.evictions,copies:savedCopies};
}
function showStats(){
  const m=stats(),ms=n=>Math.round(n)+' ms',memory=n=>(n/MiB).toFixed(1)+' MiB';
  $('perfData').textContent=[
    'Startklar '+ms(m.readyMs)+' · '+m.frames+' bildrutor',
    'Median '+ms(m.p50)+' · 95:e percentilen '+ms(m.p95),
    'Över 50 ms · '+m.slow,
    'Gatubild klar · senaste '+ms(m.lastStepMs)+' · P95 '+ms(m.passages.p95),
    'Bildcache ≈ '+memory(m.decoded),
    'Texturer ≈ '+memory(m.texels),
    'Pågående hämtningar · '+m.pending,
    'Reservbilder · '+m.fallbacks+' · Bildfel · '+m.failed,
    trial?'Prov utan sparning':m.copies===null?'Ingen skrivning ännu':'Sparade kopior · '+m.copies+'/2'
  ].join('\n');
}
// Rörliga ytor (flows.js): för varje yta en avbildning från enhetskvadraten till fyrhörningen i bilden (perspektiv, Heckbert) och dess invers.
const flowCache=new Map(),NOFLOW={n:0,H:new Float32Array(54),I:new Float32Array(54),P:new Float32Array(24)};
function homog(q){const [[x0,y0],[x1,y1],[x3,y3],[x2,y2]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1;
  const g=(dx3*dy2-dx2*dy3)/den,h=(dx1*dy3-dx3*dy1)/den,a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
  const M=[a,b,x0,d,e,y0,g,h,1],det=M[0]*(M[4]*M[8]-M[5]*M[7])-M[1]*(M[3]*M[8]-M[5]*M[6])+M[2]*(M[3]*M[7]-M[4]*M[6]);
  const I=[M[4]*M[8]-M[5]*M[7],M[2]*M[7]-M[1]*M[8],M[1]*M[5]-M[2]*M[4],M[5]*M[6]-M[3]*M[8],M[0]*M[8]-M[2]*M[6],M[2]*M[3]-M[0]*M[5],M[3]*M[7]-M[4]*M[6],M[1]*M[6]-M[0]*M[7],M[0]*M[4]-M[1]*M[3]].map(v=>v/det);
  const col=R=>[R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]];return [col(M),col(I)];}
function flowsOf(n){const list=FLOWS[n];if(!list||NOFLOWS)return NOFLOW;if(flowCache.has(n))return flowCache.get(n);
  const f={n:Math.min(6,list.length),H:new Float32Array(54),I:new Float32Array(54),P:new Float32Array(24)};
  list.slice(0,6).forEach((s,i)=>{const [H,I]=homog(s.q);f.H.set(H,i*9);f.I.set(I,i*9);f.P.set([{steps:1,water:2,drift:3,screen:4,sway:5,flicker:6,steam:7,nudge:8}[s.mode]||2,s.mode==='steps'?s.n||1:s.mode==='screen'?s.zoom||1.15:s.mode==='nudge'?s.at||.7:s.dmax||0,s.speed||0,s.amp||0],i*4);});flowCache.set(n,f);return f;}
const NOFLOWS=/[?&]noflow\b/.test(location.search);
function upFlows(L,k){const f=L.fl||NOFLOW;gl.uniform1i(U['FN'+k],f.n);if(!f.n)return;gl.uniformMatrix3fv(U['FH'+k],false,f.H);gl.uniformMatrix3fv(U['FI'+k],false,f.I);gl.uniform4fv(U['FP'+k],f.P);}
const preload=(n,priority='auto')=>{
  if(!n)return;
  for(const src of [srcOf(n),depthOf(n)])loadImg(src,priority).catch(()=>{});
};
let preloadGeneration=0;
const forwardHeld=()=>motion.latest?.dir==='ahead'&&['arrowpad','arrowup'].includes(motion.latest.source);
// Den vanliga kön väntar tills spelaren står still. Ladda i stället en
// gatubild i förväg under pågående gång. Använd samma cache och minnestak.
function warmStreet(path,id){
  if(navigator.connection?.saveData||document.hidden||navigator.onLine===false)return;
  const next=aheadOf(id);
  if(!next||!/^v\d/.test(next)||next===S.node)return;
  const img=nodeImg(next);
  const mid=middleView(id,next);
  if(mid)preload(mid,'low');
  const valid=()=>!document.hidden&&streetView===path&&(forwardHeld()||street.axis()[1]>.15)&&canWalk()&&nodeImg(next)===img;
  const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn):setTimeout(fn,30);
  Promise.all([loadImg(srcOf(img),'high'),loadImg(depthOf(img),'high')]).then(([color,depth])=>{
    idle(()=>{
      if(!valid())return;
      try{
        measureFog(srcOf(img),color);
        tex(srcOf(img),color);
        texCache.trim(keepImages());
        idle(()=>{
          if(!valid())return;
          try{tex(depthOf(img),depth,true)}catch{}finally{texCache.trim(keepImages())}
        });
      }catch{texCache.trim(keepImages())}
    });
  }).catch(()=>{}); // Vid fel får den ordinarie hämtningen försöka igen.
}
const cityWalk={spans:kingSpans,source:kingSource,end:kingEnd,frames:kingFrames,pose:kingPose,
  seconds:kingSeconds,pace:kingPace,label:'Kungsgatan · 36 m'};
const trailDemo=practiceName==='kungsgatan'?cityWalk:practiceName==='skutberget'?shore:practiceName==='slalom'?climb:null;
const limitedVideo=()=>navigator.deviceMemory<=2||/^(slow-)?2g$/.test(navigator.connection?.effectiveType);
const phoneTouch=/iPhone/i.test(navigator.userAgent);
const trailRelease=new Set();
// Styrning genom en skarv kräver att samma reglage fortfarande hålls.
function footExit(){
  if(!INNER||motion.classic||cyc.on||!S||!/^v\d/.test(S.node))return null;
  const edge=exitsOf(S.node).filter(e=>e.rel==='ahead'&&!e.turn&&!e.door&&!e.enter).sort((a,b)=>Math.abs(a.ang)-Math.abs(b.ang))[0];
  if(!edge||edge.needs&&!edge.needs(S))return null;
  if(trailAt()?.end===edge.to)return edge;
  if(!motion.near||!walkable(edge,W0.nodes,S.node))return null;
  return [S.node,edge.to].every(id=>/^(inner|kedja)\//.test(nodeImg(id)))?edge:null;
}
function continueFoot(spill=0){
  const next=footExit();
  const pad=street.inputs.has('arrowpad');
  if(!canWalk()||street.axis()[1]<=.15||!next)return false;
  if(pad&&!trial&&!roam&&motion.followGoal&&guideJourney(next))return true;
  travel(next,{foot:true,spill});return true;
}
function stopFoot(dir){
  for(const [key,input] of street.inputs)if(input.dir===dir)trailRelease.add(key);
  street.reset();motion.clear();
}
function trailAt(){
  if(!INNER||motion.classic||cyc.on||navigator.connection?.saveData)return null;
  if(!ELLEN){
    const part=chainPart(S.node,shoreIds.includes(S.node));
    if(part&&nodeImg(S.node)===part.frames[0]&&nodeImg(part.end)===part.frames[1])return part;
  }
  if(!ELLEN&&S.node===climb.source)return climb;
  if(!ELLEN&&S.node===approach.source)return approach;
  const route=S.node===kingSource?cityWalk:S.node===shore.source?shore:null;
  if(!route||nodeImg(route.source)!=='inner/'+route.source||nodeImg(route.end)!=='inner/'+route.end)return null;
  return route;
}
const loadTrail=route=>Promise.all(route.frames.slice(1).map(plate));
function prepareStreet(id,n){
  const trail=trailAt();
  if(trail)loadTrail(trail).catch(()=>{});
  const token=++preloadGeneration;
  if(navigator.onLine===false||document.hidden)return;
  const first=aheadOf(id);
  const firstUrl=first&&srcOf(nodeImg(first));
  // Samma löfte för hämtning och ljusanalys. Ingen extra cacheträff per gata.
  const forward=firstUrl&&loadImg(firstUrl,'high').catch(()=>null);
  if(first)loadImg(depthOf(nodeImg(first)),'high').catch(()=>{});
  const budget=aheadBudget(navigator.connection,navigator.deviceMemory,TEX_MAX);
  const mid=middleView(id,first);
  if(mid&&!navigator.connection?.saveData)preload(mid,'high');
  if(!budget)return;
  const next=first&&aheadOf(first);
  const queue=new Set();
  if(next&&next!==id){
    queue.add(nodeImg(next));
    const second=middleView(first,next);
    if(second)queue.add(second);
  }
  for(const e of n.exits){
    if(e.to!==first)queue.add(nodeImg(e.to));
    if(!S.visited[e.to])for(const via of viasOf(e))queue.add(via);
  }
  // Avbryt återstående spekulativa hämtningar vid nytt vägval.
  const back=previousStreet&&n.exits.some(e=>e.to===previousStreet)?nodeImg(previousStreet):null;
  queue.delete(first&&nodeImg(first));
  const pending=approachQueue(next&&next!==id?nodeImg(next):null,back,queue,budget);
  if(forward){
    // Endast i ledig tid och för aktuell riktning. Avkoda före första steget.
    forward.then(img=>{
      if(!img)return;
      const prepare=()=>{
        if(token!==preloadGeneration||document.hidden||S.node!==id||busy)return;
        measureFog(firstUrl,img);
      };
      if(window.requestIdleCallback)requestIdleCallback(prepare);else setTimeout(prepare,120);
    }).catch(()=>{});
  }
  function pump(){
    if(token!==preloadGeneration||S.node!==id||!pending.length||document.hidden||navigator.onLine===false)return;
    if(busy||photos.pending.size>2){setTimeout(pump,240);return}
    if(imgCache.bytes>imgCache.limit*.93)return;
    const image=pending.shift();
    Promise.allSettled([loadImg(srcOf(image),'low'),loadImg(depthOf(image),'low')])
      .then(()=>{if(pending.length)setTimeout(pump,45)});
  }
  setTimeout(pump,100);
}

// ---------- vyer och lager ----------
// En vy är en rektangel i bilden: [mitt u, mitt v, bredd, höjd] i bildens mått (v uppifrån). Rektangeln har alltid skärmens form.
let W=0,H=0,DPR=1;
const layer={A:{img:null,tex:null,dep:null,F:[.36,.41,.45],V:[.5,.5,1,1],P:[0,0,.35,0],X:[0,0,.5,0]},B:{img:null,tex:null,dep:null,F:[.36,.41,.45],V:[.5,.5,1,1],P:[0,0,.35,0],X:[0,0,.5,0]}};
const cam={pan:0,panT:0,par:[0,0],parT:[0,0],mix:0,org:0,glitch:0,flick:0,fade:1,fadeT:1,fog:1,shake:0,mot:[0,0,0],lean:0};
// de stora ögonblicken: ljusstrålar (källa i bilden, styrka, avtagande, färg), vit blixt, extra glöd i alla ljus, filmkorn, snön som stannar eller faller uppåt
const FX={nudge:0,ray:[.5,.5],rs:0,rf:2.4,rc:[1,.82,.55],flash:0,boost:0,grain:.04,freeze:0,freezeT:0,up:0};
// Gången (som kameran i GTA och Red Dead): en rytm som styr gungningen, lutningen och fotstegen samtidigt, så att ljud och bild går i takt.
// Varje fotisättning: kameran sjunker lite, väger åt sidan, och ett steg hörs med underlaget där du går (snö, bro, sten, eko).
const gait={ph:0,amp:0,n:0,rate:1.85,run:0,was:0};
// Blicken (som att sikta i Red Dead eller kisa i Silent Hill): håll höger musknapp, C, vänster avtryckare eller ett finger stilla,
// så lutar du dig in i bilden och ser dig om med äkta djup. Mushjulet kisar. Farten: håll Skift (höger avtryckare), eller tryck igen
// medan du går, så springer du: snabbare steg, tyngre gung, och andan syns i kylan när du stannar.
const gaze={on:0,z:1,zT:1,x:0,y:0,wheel:1,held:0};
let shiftDown=false,runUntil=0,ranT=0,settle=0,settleV=0,puffs=[],puffT=2;
let roadRun=false;
const running=()=>roadRun||shiftDown||performance.now()<runUntil;
function lookRect(R){const z=gaze.z;if(z<1.002)return R;const w=R[2]/z,h=R[3]/z;return fitRect([R[0]+gaze.x*(R[2]-w)/2,R[1]+gaze.y*(R[3]-h)/2,w,h]);}
function lookTick(dt){
  if(busy||filmOn||!$('card').hidden){gaze.on=0;gaze.wheel=1;}
  gaze.zT=gaze.on?Math.max(1.3,gaze.wheel):gaze.wheel;gaze.z+=(gaze.zT-gaze.z)*Math.min(1,dt*(gaze.zT>gaze.z?3.2:5));
  const m=gaze.z>1.01?1:0;gaze.x+=(cam.parT[0]*m-gaze.x)*Math.min(1,dt*4);gaze.y+=(cam.parT[1]*m-gaze.y)*Math.min(1,dt*4);
  // den som stirrar för länge ut i natten får sällskap: ett andetag bakom ryggen, en gång per natt
  if(gaze.z>1.2&&INNER&&S&&S.night>=2&&!S.done&&snow){gaze.held+=dt;if(gaze.held>7&&!S.f.lookEv){S.f.lookEv=1;gaze.on=0;gaze.wheel=1;AUDIO.play('breath');setTimeout(()=>{cam.shake=.3;cam.flick=.5;},600);}}
  else gaze.held=Math.max(0,gaze.held-dt*2);
  // ljudet har riktning: vänder du blicken dit det kom ifrån tystnar det tvärt
  if(dirEv){if(performance.now()>dirEv.t)dirEv=null;else if(gaze.z>1.15&&gaze.x*dirEv.s>.35){AUDIO.duck(1.6,.03);cam.flick=.4;dirEv=null;}}}
// Blicken bakåt (håll Q eller vänster axelknapp): ett kast över axeln till bilden åt andra hållet, och tillbaka när du släpper.
let glance=null,brakeKey=false,dirEv=null,skyCruise=false;
function soundFrom(sec=5){const sd=Math.random()<.5?-1:1;AUDIO.side(sd*.85,sec);dirEv={s:sd,t:performance.now()+sec*1000};}
async function glanceBack(){if(glance||!INNER||layer.B.tex||!inGameNow())return;
  const ex=exitsOf(S.node).find(e=>e.rel==='back'&&/^v\d/.test(e.to)),img=ex&&nodeImg(ex.to);if(!img||img===layer.A.img){cam.shake=.2;return;}
  busy=true;glance={up:false};document.body.classList.add('glance');
  try{const D=await plate(img);put(layer.B,D);layer.B.V=layer.A.V;AUDIO.play('step',{kind:surface(S.node),side:1});
    await anim(.2,k=>{cam.mix=ease.io(k);cam.mot=[0,.07*Math.sin(Math.PI*k),0];cam.lean=.012*Math.sin(Math.PI*k);});
    cam.mot=[0,0,0];cam.lean=0;const t0=performance.now();
    await anim(60,()=>{const el=performance.now()-t0;if((glance.up&&el>420)||el>6000)return true;});
    if(motion.director&&!motion.classic&&!S.done&&!routeGoal&&S.pend==null&&!document.hidden){
      checks=Math.min(3,checks+1);
      if(city.watch(S,layer.A.V,.42,true)){save();hushCity();}
    }
    await anim(.2,k=>{cam.mix=1-ease.io(k);cam.mot=[0,-.07*Math.sin(Math.PI*k),0];});
  }catch(err){console.error(err);}
  cam.mix=0;cam.mot=[0,0,0];cam.lean=0;layer.B.img=null;layer.B.tex=null;layer.B.dep=null;busy=false;glance=null;document.body.classList.remove('glance');
  // när du vänder dig fram igen: ett enda steg, alldeles bakom dig (en gång per natt, från natt 4)
  if(S.night>=4&&!S.f.glEv&&!S.done&&Math.random()<.35){S.f.glEv=1;save();setTimeout(()=>{AUDIO.play('step',{kind:surface(S.node),side:-1});cam.shake=.25;},500);}}
// Gestalten är inget som har en kontur. I bilderna är den en mörk, formlös massa, och här rör den sig: mörkret andas,
// tunnas ut uppåt som rök, och växer när du vänder blicken mot den. (plats i bilden: mitt u, mitt v, halv bredd, halv höjd)
const GEST={torget:[.504,.556,.011,.05],kungsgatan_b:[.505,.503,.010,.062],alven_k:[.502,.452,.008,.052],kungsgatan:[.885,.558,.012,.118]};
let gestK=0;
// På torget kommer den närmare när du inte ser den: efter att du läst något, tittat i telefonen, stått stilla tills gränssnittet försvann,
// vänt bort blicken eller varit någon annanstans. Du ser den aldrig röra sig. Den står kvar i samma siktlinje, så den större massan
// täcker den som finns i bilden. Högst tre steg per natt; i sista steget står den nära bänken. (S.f.gst = steg i natt)
const gst={cool:0,creep:0,away:0,ov:0,was:null,box:null,c:null,nz:null};
const GFEET=[.606,.668,.735,.805];
const gestOn=()=>INNER&&!ELLEN&&S&&S.node==='torget'&&!S.f.torgetB;
function gestStep(sedd){if(!gestOn()||layer.A.img!=='torget'||busy||filmOn||nightEnding||ending)return false;const now=performance.now(),n=S.f.gst||0;if(n>=3||now<gst.cool)return false;
  S.f.gst=n+1;save();gst.cool=now+24000;gst.creep=0;gst.away=0;setTimeout(()=>{if(!busy)placeSpots();},60);
  // syns den när det händer blinkar du, och hjärtat slår en gång
  if(sedd){cam.fade=1;cam.fadeT=0;AUDIO.duck(1.8,.03);AUDIO.play('heart',1);}return true;}
function drawGest(dt,t,k){
  {const on=gestOn();if(on!==gst.was){gst.was=on;bedFor(S.node);}}
  gst.box=null;const G0=GEST[layer.A.img]||vgSpot();if(!G0||STILL||!INNER||filmOn||cam.mix>.4){gestK=0;return;}
  const n=layer.A.img==='torget'&&gestOn()?Math.min(3,S.f.gst||0):0;let G=G0;
  if(n>0){const top=.512-n*.004,feet=GFEET[n],rvn=(feet-top)/2;G=[G0[0],top+rvn,rvn*.2,rvn];}
  const V=layer.A.V,[u,v,ru,rv]=G,[x,y]=toScreen(u,v),[x1,y1]=toScreen(u+ru,v+rv),rx=(x1-x)*k,ry=(y1-y)*k,X=x*k,Y=y*k;
  if(X<-rx*2||X>fx.width+rx*2){
    // du har vänt bort blicken: en andning bakom dig, och den tar ett steg
    if(layer.A.img==='torget'&&gestOn()&&!busy&&$('card').hidden){gst.away+=dt;if(gst.away>3.2){gst.away=-30;if(gestStep(false)){AUDIO.side?.(V[0]<u?1:-1,3);AUDIO.play('breath');}}}
    return;}
  gst.away=Math.max(0,gst.away);
  const seen=gaze.z>1.12&&Math.abs(V[0]-u)<V[2]*.28&&Math.abs(V[1]-v)<V[3]*.3;gestK+=((seen?1:0)-gestK)*Math.min(1,dt*(seen?.5:1.2));
  const vgf=!GEST[layer.A.img],grow=1+(n?.12:vgf?.2:.55)*gestK,a0=n?.3+.1*n+.14*gestK:(vgf?.56:.2)+.25*gestK;
  // skuggan den kastar. På torget ligger den mot dig, oavsett var lyktorna står, och den kryper närmare så länge du står kvar.
  {const torg=layer.A.img==='torget'&&gestOn(),L=LJUS&&LJUS[layer.A.img],lean=torg?-.06:(L?clamp((u-L[0])*1.6,-.5,.5):0),fy=Y+ry*(n?.86:.92);
    if(torg&&!busy&&$('card').hidden)gst.creep=Math.min(.42,gst.creep+dt*.0045);
    if(torg){gst.box=[X,Y+ry*.25,rx*(n?1.9:1.5),ry*(n?.9:1.05)];fc.save();fc.translate(X,fy);fc.scale(1,.2);const hr=rx*(6.5+n),hg=fc.createRadialGradient(0,0,0,0,0,hr);hg.addColorStop(0,'rgba(5,7,12,'+(.3+.05*n).toFixed(3)+')');hg.addColorStop(.5,'rgba(5,7,12,'+(.13+.03*n).toFixed(3)+')');hg.addColorStop(1,'rgba(5,7,12,0)');fc.fillStyle=hg;fc.fillRect(-hr,-hr,hr*2,hr*2);fc.restore();}
    const reach=torg?(toScreen(u,Math.min(1.06,G[1]+G[3]+.1+gst.creep+.05*gestK))[1]*k-fy):0;
    const len=Math.max(reach,ry*(n?1.4:vgf?1.0:4.2+2.6*gestK))*(1+.02*Math.sin(t*.4)),bx=X+lean*len,w0=rx*(n?1.7:.9),w1=rx*(n?2.8:vgf?1.5:2.6)+rx*gestK+(torg?len*.1:0);
    const g=fc.createLinearGradient(0,fy,0,fy+len);g.addColorStop(0,'rgba(6,9,16,'+(.46+.2*gestK+.05*n).toFixed(3)+')');g.addColorStop(.6,'rgba(6,9,16,'+(.28+.12*gestK+.04*n).toFixed(3)+')');g.addColorStop(1,'rgba(6,9,16,0)');
    const xa=Math.min(X-w0,bx-w1),xb=Math.max(X+w0,bx+w1);softShape(xa,fy,xb-xa,len,Math.max(1.5,rx*(n?.8:.45)),c=>{c.fillStyle=g;c.beginPath();c.moveTo(X-w0,fy);c.lineTo(X+w0,fy);c.lineTo(bx+w1,fy+len);c.lineTo(bx-w1,fy+len);c.closePath();c.fill();});}
  // massan: tät i mitten, utan kant, smalare uppåt. Närmare dig är den tätare och täcker den som står i bilden.
  // På torget ritas den för sig, får samma filmkorn som bilden (annars ser den ritad ut bredvid fotografiet) och läggs sedan in.
  // Den lutar långsamt, upptill mest, och mer åt bänkens håll ju närmare den står.
  const torg2=layer.A.img==='torget'&&gestOn(),bw=Math.ceil(rx*(n?11:7)),bh=Math.ceil(ry*(n?5.6:4.4)),ox=Math.round(X-bw/2),oy=Math.round(Y-ry*3.1);
  let c=fc;if(torg2&&bw>8&&bh>8){if(!gst.c)gst.c=document.createElement('canvas');if(gst.c.width!==bw||gst.c.height!==bh){gst.c.width=bw;gst.c.height=bh;}c=gst.c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,bw,bh);c.translate(-ox,-oy);}
  const sway=torg2?Math.sin(t*.16)*.22+Math.sin(t*.07+1.3)*.14-n*.1:0;
  // Närmare dig är den ingen pelare. Den är som något i en lång kappa: smal upptill, bredare nedåt, och nederkanten löses upp mot snön
  // utan att sluta någonstans. Kanten är ojämn och rör sig, och ena sidan hänger lägre än den andra.
  if(n){const ROWS=10;for(let j=0;j<ROWS;j++){const q=j/(ROWS-1),sh=q<.8,hw=sh?rx*(2.05-1.05*q/.8):rx*(1.0-(q-.8)/.2*.34),m=sh?3:1,al=a0*(.3+.7*Math.min(1,q*2.4));
    for(let i=0;i<m;i++){const o=m>1?(i/(m-1)-.5)*2:0,ph=t*(.2+j*.027)+j*1.9+i*2.3,skew=o*(1+.35*Math.sin(t*.09+j*.7))+.18*Math.sin(t*.05+2),
      cx=X+skew*hw*.6+Math.sin(ph)*rx*.2+sway*rx*q*q,cy=Y+ry*(.86-q*1.72)+Math.cos(ph*.8)*ry*.02+(sh?o*ry*.05*(1-q):0),r=hw*(m>1?.8:1.12)*(1+.1*Math.sin(ph*1.3));
      const g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(2,3,5,'+Math.min(1,al*(i===1||m===1?1.35:.8)).toFixed(3)+')');g.addColorStop(.42,'rgba(2,3,5,'+(al*(i===1||m===1?.85:.45)).toFixed(3)+')');g.addColorStop(1,'rgba(2,3,5,0)');c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);}}}
  const NB=n?0:7;
  for(let j=0;j<NB;j++){const q=j/(NB-1),ph=t*(.23+j*.031)+j*1.9,cx=X+Math.sin(ph)*rx*(n?.3:.55)+sway*rx*q*q,cy=n?Y+ry*(.8-q*1.62)+Math.cos(ph*.8)*ry*.025:Y+ry*(.75-j*.3*grow)+Math.cos(ph*.8)*ry*.06,
      r=n?rx*(1.5-q*.72)*(1+.12*Math.sin(ph*1.3))*grow:rx*(1.9-j*.13)*(1+.25*Math.sin(ph*1.3))*grow;
    const g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(2,3,5,'+a0.toFixed(3)+')');if(n)g.addColorStop(.5,'rgba(2,3,5,'+(a0*.6).toFixed(3)+')');g.addColorStop(1,'rgba(2,3,5,0)');c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);}
  // röken som stiger ur den
  for(let j=0;j<3;j++){const q=(t*.11+j/3)%1,cx=X+Math.sin(t*.3+j*2.4)*rx*(.4+q)+sway*rx,cy=Y-ry*(1.0+q*(n?.5:1.3)*grow),r=rx*(1.1+q*1.6),a=(1-q)*q*4*(.12+.18*gestK);
    const g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(2,3,5,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(2,3,5,0)');c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);}
  if(c!==fc){
    if(!gst.nz){const z=gst.nz=document.createElement('canvas');z.width=z.height=192;const zx=z.getContext('2d'),im=zx.createImageData(192,192);for(let i=0;i<im.data.length;i+=4){const v=Math.random();im.data[i]=im.data[i+1]=im.data[i+2]=v>.5?150:0;im.data[i+3]=Math.floor(Math.abs(v-.5)*150);}zx.putImageData(im,0,0);}
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=.5;const nx=-Math.floor(Math.random()*96),ny=-Math.floor(Math.random()*96);
    for(let yy=ny;yy<bh;yy+=192)for(let xx=nx;xx<bw;xx+=192)c.drawImage(gst.nz,xx,yy);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;fc.drawImage(gst.c,ox,oy);}}
// Din egen skugga: en gatlykta bakom dig kastar den framför dig i snön när du går. Den följer stegen, blir längre och kortare
// mellan lyktorna och bleknar när du står still. Från natt 4 stannar den en halv sekund efter dig. Från natt 8 kan den, en gång
// per natt, få sällskap av en till när du har stått still en stund.
// Din egen skugga, som i Red Dead Redemption 2: den kommer alltid ur scenens eget ljus, aldrig ur något påhittat.
// Varje gatubild är mätt en gång (skugga.json): är marken närmast dig ljusare än marken längre bort står ljuset bakom eller bredvid dig,
// och då faller din skugga framåt, åt det håll och i den färgton som bildens egna skuggor har. Står ljuset framför dig faller skuggan
// bakom dig, och då ritas ingenting. Hellre ingen skugga än en som inte stämmer med bilden.
// Formen räknas ut på marken: ljuset 5,2 m upp och D meter bakom dig, din kropp 1,82 m, ögonen 1,65 m. En punkt på höjden y kastar sin
// skugga d = D·y/(5,2−y) meter framför dig, och marken d meter bort ligger på bildraden horisont + f·1,65/d. Därför ser du ditt eget
// huvud och dina axlar från bildens nederkant, inte en liten figur. Kanten blir mjukare ju längre bort den faller, och kontrasten är låg.
// Från natt 4 dröjer den en halv sekund efter dig. Från natt 8 kan den, en gång per natt, få sällskap av en till när du har stått still.
const shade={a:0,ph:0,lag:0,two:0,still:0,img:'',L:null,k:0};
// Mjukning. Chrome och Firefox har ett oskärpefilter i ritytan; Safari på iPhone har det inte, och då blev skuggan hård och kantig.
// Där det saknas krymps bilden och förstoras igen i två steg, vilket ger samma mjuka kant.
// Safari kan ha egenskapen utan att den gör något, så det räcker inte att fråga: en vit ruta ritas med oskärpa och en punkt strax utanför den läses av.
// På iPhone och iPad (där alla webbläsare är Safari under skalet) används alltid ersättningen.
const CF=(()=>{try{if(/[?&]nofilter\b/.test(location.search)||/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)))return false;
  const cv=document.createElement('canvas');cv.width=cv.height=24;const c=cv.getContext('2d',{willReadFrequently:true});c.filter='blur(3px)';c.fillStyle='#fff';c.fillRect(8,8,8,8);return c.getImageData(5,12,1,1).data[3]>8;}catch{return false;}})();
const soft={a:null,b:null};
function softDraw(img,dx,dy,dw,dh,px){
  if(CF){try{fc.filter='blur('+px.toFixed(1)+'px)';}catch{}fc.drawImage(img,dx,dy,dw,dh);return;}
  if(!soft.a){soft.a=document.createElement('canvas');soft.b=document.createElement('canvas');}
  const q=Math.max(1,px*1.5),tw=Math.max(6,Math.round(dw/q)),th=Math.max(6,Math.round(dh/q)),a=soft.a,b=soft.b;
  if(img.width<=tw*1.3){fc.drawImage(img,dx,dy,dw,dh);return;}
  a.width=tw*2;a.height=th*2;const ax=a.getContext('2d');ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality='high';ax.drawImage(img,0,0,tw*2,th*2);
  b.width=tw;b.height=th;const bx=b.getContext('2d');bx.imageSmoothingEnabled=true;bx.imageSmoothingQuality='high';bx.drawImage(a,0,0,tw,th);
  ax.clearRect(0,0,tw*2,th*2);ax.drawImage(b,0,0,tw*2,th*2);
  fc.drawImage(a,dx,dy,dw,dh);}
// en form (ritad av draw) med mjuk kant, även utan filter
function softShape(x0,y0,bw,bh,px,draw){
  if(CF){fc.save();try{fc.filter='blur('+px.toFixed(1)+'px)';}catch{}draw(fc);fc.restore();return;}
  if(!soft.s)soft.s=document.createElement('canvas');const m=px*3,q=Math.max(1,px*.75),c=soft.s;c.width=Math.max(4,Math.ceil((bw+2*m)/q));c.height=Math.max(4,Math.ceil((bh+2*m)/q));
  const x=c.getContext('2d');x.setTransform(1/q,0,0,1/q,-(x0-m)/q,-(y0-m)/q);draw(x);softDraw(c,x0-m,y0-m,bw+2*m,bh+2*m,px);}
// Ljusdis: bildens starkaste lykta (mätt en gång per bild, ljus.json) får svaga strålar genom dimman, som motljus i dis.
// Strålarna dras ur bildens egna ljusa punkter av samma skuggare som kyrkfönstrets ljus, så inget ritas ovanpå bilden.
let LJUS=null;fetch('ljus.json?v=1').then(r=>r.ok?r.json():null).then(j=>{LJUS=j;}).catch(()=>{});
const amb={s:0,u:.5,v:.3,c:[1,.85,.6],img:''};
function ambTick(dt){const im=layer.A.img,L=LJUS&&LJUS[im],z=W0&&S&&W0.nodes[S.node]?.zone;
  const ok=L&&INNER&&!STILL&&!filmOn&&!busy&&snow&&!INDOOR(z)&&FX.rs<.01&&!document.body.classList.contains('sky');
  if(im!==amb.img){amb.s+=(0-amb.s)*Math.min(1,dt*8);if(amb.s<.004){amb.img=im;amb.s=0;if(L){amb.u=L[0];amb.v=L[1];amb.c=[L[2],L[3],L[4]];}}return;}
  amb.s+=((ok?L[5]*.042:0)-amb.s)*Math.min(1,dt*(ok?.7:6));}
let SKUGGA=null;fetch('skugga.json?v=1').then(r=>r.ok?r.json():null).then(j=>{SKUGGA=j;}).catch(()=>{});
function deepSnow(id){const z=W0&&W0.nodes[id]?.zone;return z==='alv'||z==='park';}
function shadeFigure(sw,br){
  if(!shade.c){shade.c=document.createElement('canvas');shade.c.width=240;shade.c.height=560;shade.x=shade.c.getContext('2d');}
  const c=shade.c,x=shade.x,m=60;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,240,560);x.save();try{x.filter='blur(3px)';}catch{}x.scale(2,2);
  x.fillStyle='#000';x.strokeStyle='#000';x.lineCap='round';x.lineJoin='round';
  // benen: det ena fram, det andra bak
  x.lineWidth=15;for(const sd of [-1,1]){const f=sd*sw;x.beginPath();x.moveTo(m+sd*7,150);x.quadraticCurveTo(m+sd*(8+f),206,m+sd*8+f*6,270-Math.max(0,-f)*14);x.stroke();}
  // jackan (axlarna höjs lite när du andas in), armarna i mottakt mot benen, halsen och huvudet
  const sy=62-br*1.6;x.beginPath();x.moveTo(m-16,158);x.lineTo(m-20,86);x.quadraticCurveTo(m-20,sy+4,m-8,sy);x.lineTo(m+8,sy);x.quadraticCurveTo(m+20,sy+4,m+20,86);x.lineTo(m+16,158);x.closePath();x.fill();
  x.lineWidth=10;for(const sd of [-1,1]){
    const f=-sd*sw;x.beginPath();x.moveTo(m+sd*18,sy+16);x.quadraticCurveTo(m+sd*22,114,m+sd*19+f*6,150);x.stroke();}
  x.fillRect(m-6,sy-12,12,16);x.beginPath();x.ellipse(m,sy-22,9.5,12,0,0,7);x.fill();x.restore();return c;}
// D = meter till ljuset bakom dig, tan = hur snett det står, al = hur mörk skuggan är som mest, col = bildens egen skuggfärg
function castShadow(D,tan,al,sw,br,col,k){if(al<.008||D<1.6)return;
  const src=shadeFigure(sw,br),CW=240,CH=560,HL=5.2,HP=1.82,HE=1.65,MW=120/84;
  const f=W*.66,hor=H*.5,Wd=Math.round(W*.5),Hd=Math.round(H*.25);
  if(!shade.d||shade.d.width!==Wd||shade.d.height!==Hd){shade.d=document.createElement('canvas');shade.d.width=Wd;shade.d.height=Hd;shade.y=shade.d.getContext('2d');}
  const d=shade.d,y=shade.y;y.globalCompositeOperation='source-over';y.clearRect(0,0,Wd,Hd);y.imageSmoothingEnabled=true;
  const step=2;let top=H;
  for(let Y=H+step;Y>hor+6;Y-=step){const dist=f*HE/(Y-hor),yb=HL*dist/(D+dist);if(yb>HP)break;const d2=f*HE/(Y-step-hor),yb2=Math.min(HP,HL*d2/(D+d2));
    const sy=CH*(1-yb/HP),sy2=CH*(1-yb2/HP),ppm=f/dist,w=MW*ppm,X=W/2+f*tan-w/2;
    y.drawImage(src,0,sy2,CW,Math.max(.5,sy-sy2),X*.5,(Y-step-hor)*.5,w*.5,step*.5+.6);top=Y-step;}
  if(top>=H)return;
  // samma färgton som bildens egna skuggor
  y.globalCompositeOperation='source-in';y.fillStyle='rgb('+col[0]+','+col[1]+','+col[2]+')';y.fillRect(0,0,Wd,Hd);
  // blekare ju längre bort den faller, och den löses upp mot huvudet
  y.globalCompositeOperation='destination-in';const t0=(top-hor)*.5,g=y.createLinearGradient(0,Hd,0,t0);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.72)');g.addColorStop(.85,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,.16)');y.fillStyle=g;y.fillRect(0,0,Wd,Hd);
  // två lager: den nära delen (vid bildens nederkant) hålls skarp, den bortre mjuk, och de tonar över i varandra
  if(!shade.e||shade.e.width!==Wd||shade.e.height!==Hd){shade.e=document.createElement('canvas');shade.e.width=Wd;shade.e.height=Hd;shade.z=shade.e.getContext('2d');}
  const e=shade.e,z=shade.z,mid=Hd-(Hd-t0)*.62;z.globalCompositeOperation='source-over';z.clearRect(0,0,Wd,Hd);z.drawImage(d,0,0);
  let m=z.createLinearGradient(0,Hd,0,mid);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(1,'rgba(0,0,0,0)');z.globalCompositeOperation='destination-in';z.fillStyle=m;z.fillRect(0,0,Wd,Hd);
  m=y.createLinearGradient(0,Hd,0,mid);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,1)');y.globalCompositeOperation='destination-in';y.fillStyle=m;y.fillRect(0,0,Wd,Hd);
  fc.save();fc.imageSmoothingEnabled=true;fc.imageSmoothingQuality='high';fc.globalAlpha=al;
  softDraw(d,0,hor*k,W*k,H*.5*k,(3+D*.34)*k);
  softDraw(e,0,hor*k,W*k,H*.5*k,1.3*k);fc.restore();}
function drawOwnShadow(dt,t,k){if(STILL||!INNER||filmOn||!snow||document.body.classList.contains('sky')||glance){shade.a=0;return;}
  const z=W0.nodes[S.node]?.zone;if(INDOOR(z)||!SKUGGA){shade.a=0;return;}
  // ljuset i den bild du står i just nu. Byts bilden tonar den gamla skuggan ut och den nya in.
  const im=layer.A.img,skyLight=LJUS?.[im];
  const L=SKUGGA[im]||(!motion.classic&&skyLight&&streetMode()?
    [.25,(.5-skyLight[0])*.5,19,29,39,9]:null);
  const mov=gait.amp>.3&&(walkV>0||localWalk)&&!cyc.on;if(mov){if(motion.classic)shade.ph+=dt*gait.rate*(1+.55*gait.run);else shade.ph=gait.ph;shade.still=0;}else shade.still+=dt;
  if(im!==shade.img){shade.a+=(0-shade.a)*Math.min(1,dt*9);if(shade.a<.04){shade.img=im;shade.L=L;shade.a=0;}}
  else{// under själva förflyttningen (bilden rusar förbi) syns den bara de första ögonblicken, medan du tar klivet
    if(mov)shade.lag=S.night>=4?.5:.12;else shade.lag=Math.max(0,shade.lag-dt);
    const want=shade.L&&!busy?1:(shade.L&&shade.lag>0?1:0);shade.a+=(want-shade.a)*Math.min(1,dt*(want?2.2:7));}
  if(S.night>=8&&!S.f.tva&&!S.done&&shade.still>9&&!busy&&$('card').hidden&&shade.L&&shade.L[0]>.25&&Math.random()<dt*.12){S.f.tva=1;save();shade.two=4.5;AUDIO.play('breath');}
  shade.two=Math.max(0,shade.two-dt);const a2=Math.min(1,shade.two)*Math.min(1,(4.5-shade.two)*2);
  const P=shade.L;if(!P||shade.a<.01)return;
  const br=Math.sin(t*.9)*.5+.5,sw=mov?Math.sin(shade.ph*Math.PI):Math.sin(t*.45)*.06,col=[P[2],P[3],P[4]];
  const lateral=gear.show?street.x*.052:0;
  castShadow(P[5]+(gear.show?street.z:0),P[1]+lateral,shade.a*P[0]*.5,sw,br,col,k);
  // den andra skuggan: en kropp till, som står stilla bredvid din, i samma ljus
  if(a2>.02)castShadow(P[5]*.9,P[1]+(P[1]>0?-.22:.22),a2*P[0]*.42,0,0,col,k);}
// Cykeln: på en väg du valt (knappen Cykla, eller B) rullar du resten av sträckan i stället för att gå. Ingen gung, bara kedjan och farten.
// I snön går det inte fort, och det är halt: ibland slinter hjulet.
const cyc={on:false,k:0,t:0};
function cycle(on){if(on&&(!routeGoal||INDOOR(W0.nodes[S.node]?.zone)))return;cyc.on=!!on;const b=$('routeCyc');if(b)b.textContent=cyc.on?'Gå':'Cykla';if(on){const ry=ROLE.wheels&&S&&ROLE.wheels(S)==='ryde';cyc.ryde=ry;if(!ry)AUDIO.play('chain');toast(ry?'Du åker':'Du cyklar');}}
function cycTick(dt){if(!routeGoal)cyc.auto=null;else if(ROLE.wheels&&cyc.auto!==routeGoal&&!cyc.on&&S&&ROLE.wheels(S)&&!INDOOR(W0.nodes[S.node]?.zone)){cyc.auto=routeGoal;cycle(true);}
  const act=cyc.on&&!!routeGoal;if(cyc.on&&!routeGoal)cycle(false);cyc.k+=((act&&busy&&walkV>0?1:0)-cyc.k)*Math.min(1,dt*3);
  if(cyc.k>.4){cyc.t-=dt;if(cyc.t<=0){cyc.t=.13;if(!cyc.ryde)AUDIO.play('chain');}if(Math.random()<dt*.07){cam.shake=.35;cam.lean=(Math.random()-.5)*.02;AUDIO.play('step',{kind:'snow',side:0});}}}
// snön som yr: i djupsnö, och när du springer, sparkar varje steg upp ett moln av torr snö vid bildens nederkant
let kicks=[];
function kick(side){for(let i=0;i<6;i++)kicks.push({t:0,x:.5+side*(.13+Math.random()*.1),y:1.03,vx:side*(.02+Math.random()*.05),vy:-(.09+Math.random()*.13),r:.02+Math.random()*.035,l:.55+Math.random()*.45});}
function drawKick(dt,k){if(!kicks.length)return;for(const p of kicks){p.t+=dt/p.l;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.3*dt;const a=.17*(1-p.t)*Math.min(1,p.t*8);if(a<=0)continue;
    const x=p.x*W*k,y=p.y*H*k,r=p.r*(1+p.t*1.6)*W*k,g=fc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(232,238,246,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(232,238,246,0)');fc.fillStyle=g;fc.fillRect(x-r,y-r,r*2,r*2);}
  kicks=kicks.filter(p=>p.t<1);}
// andedräkten i kylan: en tunn ånga som stiger framför dig när du står still ute, tätare när du har sprungit
function drawBreath(dt,k){if(STILL||!INNER||busy||filmOn){puffs.length=0;return;}
  if(!motion.classic){
    if(!gear.show||!snow){puffs.length=0;return;}
    puffT=Math.min(puffT,4.6-3.3*weather.effort)-dt;
    if(puffT<=0){
      puffT=4.6-3.3*weather.effort;
      puffs.push({t:0,x:.5+cam.par[0]*.026,d:(Math.random()-.5)*.045,dx:0,effort:weather.effort});
    }
    for(const p of puffs){
      p.t+=dt/(2.7-.58*Math.abs(weather.wind));
      p.dx=(p.dx||0)+weather.wind*dt*(.036+.071*p.t);
      p.effort??=0;
      if(p.t<1)weather.breath(fc,p,fx.width,fx.height);
    }
    puffs=puffs.filter(p=>p.t<1);
    return;
  }
  puffT-=dt;if(puffT<=0){puffT=ranT>1?1.15:4.4+Math.random()*1.5;puffs.push({t:0,x:.5+(Math.random()-.5)*.05,d:(Math.random()-.5)*.03});}
  for(const p of puffs){p.t+=dt/2.8;const q=p.t,a=(.085+.09*Math.min(1,ranT/3))*Math.sin(Math.PI*Math.min(1,q))*(1-q*.4);if(a<=0)continue;
    const x=(p.x+p.d*q+cam.par[0]*.01)*W*k,y=(1.03-.2*q)*H*k,r=(.05+.13*q)*W*k,g=fc.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(226,232,240,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(226,232,240,0)');fc.fillStyle=g;fc.fillRect(x-r,y-r,r*2,r*2);}
  puffs=puffs.filter(p=>p.t<1);}
// levande ljus i bilderna (glöd, linsblänk, fladdrande lyktor), ?nolife stänger av
const LIFE=/[?&]nolife\b/.test(location.search)?0:1;
// ?still: kameran står helt stilla (för att leta efter det som rör sig fel i bilderna)
const STILL=/[?&]still\b/.test(location.search);
function surface(id){const n=W0&&W0.nodes[id];if(!n)return 'snow';if(INDOOR(n.zone))return 'hard';if(/Vikenpassagen/.test(n.title))return 'echo';if(/bron\b|^Mitt på bron/i.test(n.title))return 'bridge';return 'snow';}
function body(dt,t,walkV){
  const on=walkV!==0&&!filmOn&&(travelSpeed==null||travelSpeed>.001);
  // Ett laddningsglapp eller det sista delsteget vid en gräns är
  // ingen inbromsning. Håll vikten, men räkna aldrig fiktiva steg.
  const carrying=!on&&!motion.classic&&!filmOn&&gait.was&&motion.speed>.05&&
    ((crossing||streetMode())&&street.axis()[1]>.15||walking&&forwardHeld())&&canWalk();
  const amplitude=on?(travelSpeed==null?1:Math.min(1,.22+.78*travelSpeed)):carrying?gait.amp:0;
  gait.amp+=(amplitude-gait.amp)*(1-Math.exp(-dt*(on?10:7)));
  const rn=on&&walkV>0&&(travelSpeed==null||travelSpeed>motion.params[0]*1.07)&&running()&&(motion.classic||!motion.slow)?1:0;gait.run+=(rn-gait.run)*Math.min(1,dt*4);ranT=clamp(ranT+(rn?dt*1.4:-dt*.3),0,6);
  // tyngden när du stannar: kroppen sjunker ihop ett ögonblick och rätar upp sig (mer efter en språngmarsch)
  if(gait.was&&!on&&!carrying){settleV=.03*(1+gait.run*1.2);if(ranT>2.5&&snow){AUDIO.play('breath');AUDIO.play('heart',3);}}gait.was=on||carrying?1:0;
  settleV+=(-settle*70-settleV*9)*dt;settle+=settleV*dt;
  if(gait.amp>.02||travelSpeed>0){gait.ph+=dt*gait.rate*(motion.classic?(gait.jit||1)*(1+.55*gait.run)*(walkV<0?.8:1):Math.min(1.7,(travelSpeed??motion.speed)*strideModel.cadence*(1+.22*motion.depth)));const k=Math.floor(gait.ph);if(k!==gait.n){gait.n=k;gait.jit=1+(Math.random()-.5)*.14;if((travelSpeed==null?gait.amp>.5:travelSpeed>.01)&&cyc.k<.4){
      const shoe=k%2?1:-1;
      if(localWalk&&travelSpeed>.09&&gear.show&&snow&&surface(S.node)==='snow'&&!busy)gear.imprint(street,k%2?1:-1,t);
      {const tung=Math.min(1,ranT/4)+(gait.deep||0)*.6,r=Math.random(),nu=performance.now();
        if(motion.classic&&r<.055+.04*tung&&nu-(gait.wobT||0)>7000){gait.wobT=nu;gait.wob=1;gait.wobD=Math.random()<.5?-1:1;settleV+=.018;setTimeout(()=>AUDIO.play('step',{kind:surface(S.node),side:gait.wobD,vol:1.25}),160);}
        else if(r<.05+.09*tung&&nu-(gait.gruT||0)>11000&&INNER&&S.night>=2){gait.gruT=nu;AUDIO.play('grunt',{vol:.7+.6*tung});}}
      const footSpeed=travelSpeed??motion.speed;
      const footNode=streetView?.progress>.5?streetView.destination:S.node;
      const kind=motion.classic?surface(footNode):
        strideModel.kind==='wood'?'bridge':strideModel.kind==='stairs'?'hard':surface(footNode);
      const foot={kind,side:shoe,material:motion.classic?null:strideModel.kind,
        space:motion.classic?null:acoustics(kind,W0.nodes[footNode]?.zone,street.x,weather.wind,weather.grip,footSpeed,gait.deep,shoe),
        vol:motion.classic?1:clamp(.27+.67*footSpeed,.32,1.18)};
      if(travelSpeed>.015&&motion.director&&!motion.classic&&!routeGoal&&!cyc.on){
        foot.voice={seed:Math.floor(Math.random()*4294967296)};
        echoStep=foot;
      }
      AUDIO.play('step',foot);if(snow&&(gait.deep>.5||gait.run>.6))kick(k%2?1:-1);if(motion.classic&&gait.deep>.5)setTimeout(()=>AUDIO.play('step',{kind:'snow',side:k%2?1:-1,vol:.5}),110);}}}
  else if(motion.classic&&travelSpeed==null){gait.ph=Math.ceil(gait.ph)-.15;gait.n=Math.floor(gait.ph);}
  // höjden går upp och ner en gång per steg, sidled och lutning en gång per två steg (vänster fot, höger fot)
  const deep=INNER&&S&&snow&&deepSnow(streetView?.progress>.5?streetView.destination:S.node)?1:0;gait.deep=(gait.deep||0)+(deep-(gait.deep||0))*Math.min(1,dt*1.5);
  const p=gait.ph*Math.PI,up=motion.classic?Math.abs(Math.sin(p)):.5-.5*Math.cos(p*2),a=gait.amp*(1+.7*gait.run)*(1+.9*gait.deep)*(1-cyc.k);
  // handkameran: långsam, oregelbunden andning (flera vågor som aldrig går i takt)
  const h=motion.classic?1-a:(1-Math.min(1,a))*(1+ranT*.13),hx=(Math.sin(t*.61)+Math.sin(t*.37+2)*.7+Math.sin(t*1.13+4)*.25)*.0011,hy=(Math.sin(t*.47+1)+Math.sin(t*.83+3)*.6)*.0009+Math.sin(t*.25)*.0006,hr=(Math.sin(t*.29+5)+Math.sin(t*.71)*.5)*.0012;
  gait.wob=Math.max(0,(gait.wob||0)-dt*1.7);const wb=Math.sin(Math.PI*(gait.wob||0))*(gait.wobD||1);
  const raw=[a*Math.sin(p)*.0026+h*hx+wb*.006,a*(.5-up)*.0052+h*hy+settle+gait.deep*.006+cyc.k*.003,a*Math.sin(p)*.0042+h*hr+cam.lean+wb*.016];
  if(!motion.classic){
    const stride=strideModel.pose(dt,p,a,gait.run);
    if(streetView?.trail)stabilize(stride,gait.deep,streetView.uphill,sstep(0,.08,streetView.progress)*(1-sstep(.92,1,streetView.progress)));
    const [side,bob,roll]=stride;
    raw[0]=side+h*hx;raw[1]=bob+h*hy+settle+gait.deep*.003+cyc.k*.003;
    raw[2]=roll+h*hr+cam.lean;
  }
  return motion.camera(raw,[h*hx,h*hy,h*hr]);
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function fitRect(r){const k=Math.min(1,1/Math.max(r[2],1e-3),1/Math.max(r[3],1e-3)),vx=r[2]*k,vy=r[3]*k;return [clamp(r[0],vx/2,1-vx/2),clamp(r[1],vy/2,1-vy/2),vx,vy];}
function zoomAt(r,u,v,Z){return fitRect([u+(r[0]-u)/Z,v+(r[1]-v)/Z,r[2]/Z,r[3]/Z]);}
// vilovyn: hela bildens bredd eller höjd (det som räcker för att fylla skärmen), lite inzoomad, och panorerad med pan (−1…1)
const est={z:1,zT:1,k:.8};
function homeRect(z=1.05,pan=cam.pan){const sAR=W/H;let w=1,h=1;if(sAR<IMG_AR)w=sAR/IMG_AR;else h=IMG_AR/sAR;w/=z*est.z;h/=z*est.z;const cx=.5+pan*Math.max(0,(1-w)/2);return fitRect([cx,.5+(cam.tilt||0)*Math.max(0,(1-h)/2),w,h]);}
function toScreen(u,v,r=layer.A.V){if(mesh&&r===layer.A.V)[u,v]=mesh.project(u,v);return [((u-r[0])/r[2]+.5)*W,((v-r[1])/r[3]+.5)*H];}
function resize(){uiScale();DPR=Math.min(devicePixelRatio||1,BIG?2:1.85);W=innerWidth;H=innerHeight;const k=Math.min(1,(DESK&&BIG?3840:2560)/(Math.max(W,H)*DPR),Math.sqrt((DESK?8294400:3200000)/(W*H))/DPR);cv.width=Math.round(W*DPR*k);cv.height=Math.round(H*DPR*k);fx.width=Math.round(W*Math.min(DPR,1.5));fx.height=Math.round(H*Math.min(DPR,1.5));if(gl)gl.viewport(0,0,cv.width,cv.height);if(!busy&&layer.A.tex)layer.A.V=homeRect();}

// ---------- projektion: var i bilden ligger grannplatsen? ----------
// Bilderna är tagna ur 3D-staden med samma kamera som spelet (lodrätt synfält 74°, ögonhöjd 1,68 m), så en punkt i staden kan räknas om till en punkt i bilden.
function project(cam3,X,Y,Z){
  const ps=cam3.yaw*Math.PI/180,th=cam3.pitch*Math.PI/180;
  const f=[-Math.sin(ps)*Math.cos(th),Math.sin(th),-Math.cos(ps)*Math.cos(th)],r=[Math.cos(ps),0,-Math.sin(ps)],u=[Math.sin(ps)*Math.sin(th),Math.cos(th),Math.cos(ps)*Math.sin(th)];
  const d=[X-cam3.x,Y-(EYE+cam3.y),Z-cam3.z],xc=d[0]*r[0]+d[2]*r[2],yc=d[0]*u[0]+d[1]*u[1]+d[2]*u[2],zc=d[0]*f[0]+d[1]*f[1]+d[2]*f[2];
  const tf=Math.tan(FOV*Math.PI/360);
  return {u:.5+xc/(zc*tf*IMG_AR)/2,v:.5-yc/(zc*tf)/2,z:zc,ang:Math.atan2(xc,zc)*180/Math.PI,dist:Math.hypot(d[0],d[2])};
}
// Utgångarna från en plats: riktning (framåt/vänster/höger/bakåt) och var markören ska stå i bilden.
function exitsOf(id){
  const n=W0.nodes[id];
  return n.exits.filter(e=>!e.fly).map(e=>{const to=W0.nodes[e.to];
    // vändning på samma punkt (steg 2): riktningen står i utgången, projektionen går inte att räkna
    // turn: berättelsens plats och gatan intill (innerstaden), markören står som vid en vändning
    const same=e.turn||Math.hypot(to.cam.x-n.cam.x,to.cam.z-n.cam.z)<.5;
    let p=same?(e.rel==='ahead'?{u:.5,v:.8,z:1,ang:0,dist:0}:{u:.5,v:.9,z:1,ang:e.rel==='left'?-90:e.rel==='right'?90:180,dist:0}):project(n.cam,to.cam.x,to.cam.y,to.cam.z);
    if(e.door)p={...p,...e.door};
    const a=p.ang,abs=Math.abs(a),rel=e.rel||(p.z>0&&abs<28?'ahead':abs>140?'back':a<0?'left':'right');
    // markören: på marken mot grannen, men aldrig utanför bilden eller uppe i himlen
    let mu=p.z>0?p.u:(a<0?.06:.94),mv=p.z>0?Math.min(.92,Math.max(.58,p.v+.04)):.9;
    if(rel==='left'&&mu>.3)mu=Math.max(.04,Math.min(mu,.18));if(rel==='right'&&mu<.7)mu=Math.min(.96,Math.max(mu,.82));
    if(rel==='back'){mu=.5;mv=.93;}
    // vända om på gatan heter "Vänd om", annars ser den ut som en väg framåt längs samma gata
    // flip: vända om till grannpunkten, rev: backa längs gatan (bilden åt andra hållet finns inte än)
    const title=e.label||((same&&!e.turn&&rel==='back')||e.flip?'Vänd om':e.rev?'Tillbaka':to.title);
    return {...e,rel,ang:a,u:Math.min(.97,Math.max(.03,mu)),v:mv,title,dist:p.dist};}).map((e,i,all)=>{
    // två utgångar på nästan samma ställe (t.ex. två vägar åt höger): lägg dem bredvid varandra i stället för på varandra
    const k=all.slice(0,i).filter(o=>Math.abs(o.u-e.u)<.07&&Math.abs(o.v-e.v)<.09).length;if(!k)return e;
    return e.rel==='back'||e.rel==='ahead'?{...e,u:e.u+(e.ang<0?-.09:.09)*k}:{...e,v:e.v-.13*k};});
}

// ---------- snö ----------
const fx=$('fx'),fc=fx.getContext('2d');let flakes=[],snow=null;
const sprite=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.35,'rgba(240,245,255,.55)');r.addColorStop(1,'rgba(240,245,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return c;})();
const SNOW={torg:{n:170,dir:1,speed:.55,size:1},gata:{n:150,dir:1,speed:.5,size:1},kyrka:{n:110,dir:1,speed:.45,size:.9},alv:{n:90,dir:1,speed:.3,size:.8},park:{n:150,dir:1,speed:.5,size:1},mall:null,ol:null,up:{n:260,dir:-1,speed:.8,size:1.1}};
function setSnow(cfg){snow=cfg;flakes=cfg?Array.from({length:Math.round(cfg.n*(W*H>900000?1:.6))},()=>newFlake(true)):[];}
function newFlake(any){const z=Math.random();return {x:Math.random(),y:any?Math.random():(snow.dir*(FX.up?-1:1)>0?-.05:1.05),z,s:(1.2+z*z*5.5)*snow.size,v:(.025+z*.11)*snow.speed,ph:Math.random()*6.28,w:.3+Math.random()*.9};}
// Separata steg i skräckhändelsen. Spelarens egna sulor ritas i winter.mjs.
function footAt(x,y,ang,r,a,left){
  fc.save();fc.translate(x,y);fc.rotate(ang+Math.PI/2);fc.scale(left?-1:1,.62);fc.globalAlpha=a;fc.filter='blur('+Math.max(.5,r*.05).toFixed(2)+'px)';
  const g=fc.createRadialGradient(0,0,r*.2,0,0,r*1.9);g.addColorStop(0,'rgba(18,22,28,.34)');g.addColorStop(1,'rgba(18,22,28,0)');fc.fillStyle=g;fc.beginPath();fc.ellipse(0,0,r*.95,r*1.9,0,0,7);fc.fill();
  fc.fillStyle='rgba(24,27,32,.86)';
  fc.beginPath();fc.ellipse(r*.05,r*1.05,r*.34,r*.42,0,0,7);fc.fill();
  fc.beginPath();fc.ellipse(r*.2,r*.25,r*.2,r*.55,.1,0,7);fc.fill();
  fc.beginPath();fc.ellipse(r*.02,-r*.55,r*.46,r*.42,-.15,0,7);fc.fill();
  for(const [tx,ty,tr] of [[-.36,-1.08,.15],[-.1,-1.2,.12],[.13,-1.17,.105],[.33,-1.08,.09],[.5,-.94,.08]]){fc.beginPath();fc.ellipse(tx*r,ty*r,tr*r,tr*r*1.25,0,0,7);fc.fill();}
  fc.strokeStyle='rgba(214,220,228,.18)';fc.lineWidth=Math.max(.5,r*.07);fc.beginPath();fc.ellipse(r*.04,-r*.05,r*.62,r*1.55,0,3.6,5.9);fc.stroke();
  fc.restore();fc.filter='none';fc.globalAlpha=1;}
// Händelserna på gatan som syns i bilden: kälken som glider ut och dras tillbaka, lyktorna som slocknar mot dig, stegen bredvid dig.
let roadFx=null,nattFront=-1;const sledImg=new Image();
// lyktorna dör en i taget, längst bort först: fronten hoppar framåt i bildens djup, och går tillbaka samma väg när det har passerat
const NATTSTEG=[.05,.11,.19,.31,.5,1.15];
const nattUt=(x,sek)=>{let f=-.15;NATTSTEG.forEach((v,i)=>{f+=(v-(i?NATTSTEG[i-1]:-.15))*sstepN((x-i*sek)/.13);});return f;};const sstepN=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
const easeO=x=>1-Math.pow(1-x,3),easeI=x=>x*x*x;
function runRoadFx(kind){return new Promise(res=>{
  const start=()=>{roadFx={kind,t0:(performance.now()-T0)/1000,done:res,snd:{}};};
  if(kind==='kalke'){if(sledImg.complete&&sledImg.naturalWidth)start();else{sledImg.onload=start;sledImg.onerror=()=>res();sledImg.src='img/fx_kalke.png';}}else start();});}
const ROAD_FX_LEN={kalke:10.5,lyktor:7,steg:7.5,osynlig:7};
function drawRoadFx(t){if(!roadFx)return;const el=t-roadFx.t0,k=fx.width/W,L=ROAD_FX_LEN[roadFx.kind]||5;
  const once=(id,f)=>{if(!roadFx.snd[id]){roadFx.snd[id]=1;f();}};
  if(el>=L){const d=roadFx.done;roadFx=null;nattFront=-1;fx.style.opacity='';d();return;}
  if(roadFx.kind==='kalke'){
    // ut från höger, baklänges, saktar in och stannar; repet ligger slakt; repet spänns; den dras långsamt tillbaka in i mörkret
    once('a',()=>AUDIO.play('roll'));
    const gy=H*.93,w=W*.23,h=w*sledImg.naturalHeight/sledImg.naturalWidth;let x;
    if(el<2.4)x=lerp(W*1.12,W*.42,easeO(el/2.4));else if(el<6)x=W*.42+(el>4.6&&el<5.2?Math.sin(el*60)*W*.002:0);else x=lerp(W*.42,W*1.25,easeI(Math.min(1,(el-6)/3.6)));
    if(el>=6)once('b',()=>{AUDIO.play('roll');cam.flick=.4;});
    const sx=x-w/2,sy=gy-h,fa=Math.min(1,el/.3)*(el>9.6?Math.max(0,1-(el-9.6)/.6):1);
    // skuggan och spåret efter medarna
    fc.save();fc.globalAlpha=.85*fa;const sg=fc.createRadialGradient((x)*k,(gy-h*.08)*k,0,(x)*k,(gy-h*.08)*k,w*.6*k);sg.addColorStop(0,'rgba(10,12,16,.7)');sg.addColorStop(1,'rgba(10,12,16,0)');fc.fillStyle=sg;fc.beginPath();fc.ellipse(x*k,(gy-h*.06)*k,w*.62*k,h*.16*k,0,0,7);fc.fill();fc.restore();
    // repet: från framänden (höger) ut ur bilden till höger, slakt i snön tills det spänns
    const rx=(sx+w*.92)*k,ry=(sy+h*.62)*k,ex2=W*1.05*k,ey=(gy-h*.05)*k,tens=el<4.6?0:Math.min(1,(el-4.6)/.5),sag=(1-tens)*h*.35*k;
    fc.save();fc.globalAlpha=.85*fa;fc.strokeStyle='rgba(120,110,92,.8)';fc.lineWidth=Math.max(1,w*.006*k);fc.filter='blur(.6px)';fc.beginPath();fc.moveTo(rx,ry);fc.quadraticCurveTo((rx+ex2)/2,Math.max(ry,ey)+sag,ex2,ey-tens*h*.15*k);fc.stroke();fc.restore();
    // kälken själv, mörk och lite suddig när den rör sig
    const mv=el<2.4?1-el/2.4:el>6?Math.min(1,(el-6)/2):0;fc.save();fc.globalAlpha=.92*fa;fc.filter='brightness(.5) saturate(.55) contrast(.85) blur('+(.9+mv*2.4).toFixed(2)+'px)';fc.drawImage(sledImg,sx*k,sy*k,w*k,h*k);fc.restore();fc.filter='none';
    // snö som yr upp vid medarna
    if(mv>.05){fc.save();fc.fillStyle='rgba(230,234,240,.5)';for(let i=0;i<14;i++){const ph=(el*3+i*.37)%1,px=(sx+w*(.1+(i%7)*.12)+ph*W*.03)*k,py=(gy-ph*h*.25)*k;fc.globalAlpha=(1-ph)*.6*mv*fa;fc.beginPath();fc.arc(px,py,(1+ph*2)*k,0,7);fc.fill();}fc.restore();}
  }else if(roadFx.kind==='lyktor'||roadFx.kind==='osynlig'){
    if(roadFx.kind==='osynlig'){for(let i=0;i<9;i++)if(el>.5+i*.55)once('w'+i,()=>AUDIO.play('step',{kind:'snow',side:i<5?(i%2?.4:-.4):(i%2?3:2),vol:i<5?.1+i*.08:.5-(i-5)*.1}));if(el>3.2)once('br',()=>{AUDIO.side?.(1,3);AUDIO.play('breath');});}
    // mörkret rullar längs gatans djup mot dig, en lykta i taget. Den osynlige går förbi i mörkret och lyktorna tänds bakom honom, närmast först.
    const OS=roadFx.kind==='osynlig',sek=.5,ut=.25+NATTSTEG.length*sek,hem=OS?ut+1.15:5.6;
    NATTSTEG.forEach((v,i)=>{if(el>.25+i*sek)once('s'+i,()=>{AUDIO.play('lampa',.25+i*.15);cam.flick=.12+i*.05;});});
    if(el<hem)nattFront=nattUt(el-.25,sek);
    else if(OS){const q=Math.min(1,(el-hem)/1.7);once('on',()=>AUDIO.play('buzz'));nattFront=lerp(1.15,-.2,1-Math.pow(1-q,2.2));}
    else{once('on',()=>{AUDIO.play('buzz');cam.flick=1;});nattFront=-1;}
    fx.style.opacity=String(1-.82*sstepN((nattFront-.35)/.6));
  }else if(roadFx.kind==='steg'){
    // spår av bara fötter dyker upp ett i taget, bakifrån och fram, ända fram bredvid dig. Det sista hamnar för nära.
    const N=7;for(let i=0;i<N;i++){const at=.6+i*.72+(i===N-1?.9:0),ap=el-at;if(ap<0)break;once('f'+i,()=>AUDIO.play('step',{kind:'snow',side:i%2?1:-1,vol:.22+i*.04}));
      const s=i/(N-1),px=lerp(W*.5,W*.36,s),py=lerp(H*.62,H*.97,s*s),r=lerp(8,36,s*s)*k,left=i%2===0;
      footAt((px+(left?-1:1)*lerp(4,22,s))*k,py*k,Math.PI/2-.12,r,Math.min(1,ap/.5)*Math.max(0,1-(el-6.6)/.9),left);}
  }}
function drawGasFog(){if(!INNER||S.done)return;const a=Math.min(.42,(S.k.gl||0)*.05+Math.max(0,gasP(S)-.25)*.35);if(a<.01)return;const k=fx.width/W;
  const g=fc.createLinearGradient(0,H*.35*k,0,fx.height);g.addColorStop(0,'rgba(150,160,150,0)');g.addColorStop(1,'rgba(150,160,150,'+a.toFixed(3)+')');fc.fillStyle=g;fc.fillRect(0,0,fx.width,fx.height);}
// ---------- De som lever sitt eget liv i staden ----------
// Vandraren: Gestalten har en egen plats i staden och går mot dig, en korsning i taget, men bara när du inte ser den. Står den en korsning
// bort rakt fram längs gatan syns den där, liten, i dimman. Ser du på den står den kvar. Står du stilla, läser du något eller vänder du
// ryggen till kommer den fram: du blinkar, någon andas vid örat, och sedan är den långt borta igen. Går du emot den är den inte där.
// Den som inte syns: går samma sträcka längs Kungsgatan fram och tillbaka hela natten, efter klockan. Står du i dess väg slocknar
// lyktorna mot dig, stegen går förbi och lyktorna tänds igen. Samma tid i morgon natt går den där igen.
const vg={next:0,g:null,was:false,osCool:0,route:null};
const npcOn=()=>INNER&&!ELLEN&&S&&!S.done&&S.night>=2&&!filmOn&&!wk.on&&!nightEnding&&!ending&&!/[?&]nonpc\b/.test(location.search);
function hops(from,to){if(!W0.nodes[from]||!W0.nodes[to])return null;if(from===to)return [from];const prev={[from]:null},q=[from];
  while(q.length){const a=q.shift();for(const e of W0.nodes[a].exits){if(e.to in prev||!W0.nodes[e.to])continue;prev[e.to]=a;if(e.to===to){const p=[to];let x=a;while(x){p.unshift(x);x=prev[x];}return p;}q.push(e.to);}}
  return null;}
const aheadOf=id=>{const e=exitsOf(id).find(x=>x.rel==='ahead'&&!x.turn&&!x.door&&x.dist>6&&!INDOOR(W0.nodes[x.to].zone));return e?e.to:null;};
function vgSpawn(far=4){
  // helst längre fram längs gatan du står på, så att du får se den komma
  if(Math.random()<.6){const a=aheadOf(S.node),b=a&&aheadOf(a);if(b&&b!==S.node&&b!=='torget')return b;}
  const seen={[S.node]:0},q=[S.node],best=[];while(q.length){const a=q.shift();if(seen[a]>=far){best.push(a);continue;}for(const e of W0.nodes[a].exits)if(!(e.to in seen)&&W0.nodes[e.to]){seen[e.to]=seen[a]+1;q.push(e.to);}}
  const ok=best.filter(id=>!INDOOR(W0.nodes[id].zone)&&id!=='torget');return ok.length?ok[Math.floor(Math.random()*ok.length)]:null;}
// står den en korsning bort, rakt fram längs gatan? Då: var i bilden, och hur stor (fötterna på marken där, 1,9 meter hög)
function vgSee(){const at=S.f.vg,me=W0.nodes[S.node];if(!at||!W0.nodes[at]||INDOOR(me.zone)||S.node==='torget'||GEST[nodeImg(S.node)])return null;
  const e=exitsOf(S.node).find(x=>x.to===at&&x.rel==='ahead'&&!x.turn&&!x.door&&x.dist>6);if(!e)return null;
  const c=W0.nodes[at].cam,f=project(me.cam,c.x,c.y,c.z),h=project(me.cam,c.x,c.y+1.9,c.z);if(!(f.z>0)||f.u<.08||f.u>.92||f.v<.4||f.v>.9)return null;
  const rv=clamp((f.v-h.v)/2,.014,.07);return [f.u,f.v-rv*.9,rv*.21,rv];}
function vgSpot(){return vg.g&&!busy&&nodeImg(S.node)===layer.A.img?vg.g:null;}
function vgReach(){S.f.vgN=(S.f.vgN||0)+1;S.f.vg=null;vg.g=null;cam.fade=1;cam.fadeT=0;AUDIO.duck(2.2,.03);AUDIO.side?.(Math.random()<.5?-1:1,3);AUDIO.play('breath');setTimeout(()=>AUDIO.play('heart',2),900);
  note('Den följer efter mig genom staden. Jag ser den aldrig gå. Den står bara närmare');save();}
const OS_TXT='Lyktorna slocknar längs gatan, en i taget, mot dig.\n\nSteg i snön. De kommer närmare, går förbi dig och fortsätter. Du ser ingen.\n\nLyktorna tänds igen. Du ser på klockan. Du vet inte varför du vill minnas tiden.';
// rutten: varje punkt på Kungsgatan, från väster till öster och tillbaka. Den går även när du står still (klockan i spelet går bara när du går).
function osNode(){if(!vg.route){vg.route=Object.keys(W0.nodes).filter(id=>(/Kungsgatan/.test(W0.nodes[id].title||'')||/^kung/.test(id))&&id!=='torget'&&W0.nodes[id].cam&&W0.nodes[id].cam.x<1000&&!INDOOR(W0.nodes[id].zone)).sort((a,b)=>W0.nodes[a].cam.x-W0.nodes[b].cam.x);}
  // den går längs gatan från väster till öster och tillbaka, fyrtio sekunder åt varje håll. Den är "här" de sekunder den passerar din punkt.
  const r=vg.route;if(r.length<2)return null;const x0=W0.nodes[r[0]].cam.x,x1=W0.nodes[r[r.length-1]].cam.x,ph=((S.t+S.night*17)/38+performance.now()/40000)%2,x=lerp(x0,x1,ph<1?ph:2-ph),win=Math.max(8,(x1-x0)/40*1.6);
  if(r.includes(S.node)&&Math.abs(W0.nodes[S.node].cam.x-x)<win)return S.node;return r.reduce((m,id)=>Math.abs(W0.nodes[id].cam.x-x)<Math.abs(W0.nodes[m].cam.x-x)?id:m,r[0]);}
function osRun(){vg.osCool=performance.now()+90000;S.f.osN=(S.f.osN||0)+1;busy=true;clearSpots();
  runRoadFx('osynlig').then(()=>{busy=false;hud();const first=!S.k.osSett;S.k.osSett=1;note('Något gick förbi mig på '+W0.nodes[S.node].title+', '+clock(S.t)+'. Lyktorna slocknade framför det och tändes bakom det');save();if(first&&$('card').hidden)showCard(OS_TXT);});}
function vgTick(){
  if(!npcOn()){vg.g=null;return;}
  const now=performance.now(),open=!$('card').hidden;
  if(S.node==='torget'||(S.f.vgN||0)>=3){vg.g=null;}
  else if(!busy){
    if(!S.f.vg||!W0.nodes[S.f.vg]||S.f.vg===S.node){S.f.vg=vgSpawn(4);vg.next=now+rand(14000,24000);}
    const see=vgSee();
    if(see&&!open&&!stilla)vg.next=Math.max(vg.next,now+5000);
    else if(now>vg.next&&S.f.vg){const p=hops(S.f.vg,S.node);vg.next=now+rand(15000,24000)*(S.night>=8?.7:1);
      if(!p)S.f.vg=null;else if(p.length>2)S.f.vg=p[1];else if(open)vg.next=now+2500;else vgReach();}
    vg.g=vgSee();if(vg.g&&!vg.was)AUDIO.play('heart',1);vg.was=!!vg.g;
  }
  if(S.night>=3&&!busy&&!open&&!roadFx&&now>vg.osCool&&(S.f.osN||0)<3&&S.node!=='torget'&&!INDOOR(W0.nodes[S.node].zone)&&S.t<NIGHT_LEN-15&&osNode()===S.node)osRun();
}
function drawSnow(dt,t,walkV){
  fc.clearRect(0,0,fx.width,fx.height);const k=fx.width/W;ambTick(dt);vgTick();drawGest(dt,t,k);
  if(gear.show&&snow&&!busy&&!motion.classic&&!STILL)
    weather.ground(fc,fx.width,fx.height,street);
  if(gear.show&&snow&&!busy&&streetMode()&&surface(S.node)==='snow')gear.draw(fc,fx.width,fx.height,street,t,layer.A.V);
  drawOwnShadow(dt,t,k);
  drawRoadFx(t);drawGasFog();if(!snow)return;
  const sd=dt*(1-FX.freeze),sdir=snow.dir*(FX.up?-1:1);for(const f of flakes){f.y+=f.v*sd*sdir*(FX.up?1.6:1)+walkV*f.z*dt*.25;f.x+=(Math.sin(t*.6*f.w+f.ph)*.054*f.w+(motion.classic?0:weather.wind*(.06+.28*f.z)))*sd+(f.x-.5)*walkV*f.z*dt*.5;
    if(wk.sky>0){const a=wk.sky*(.25+f.z)*dt*.85*(1-FX.freeze);f.x+=(f.x-.5)*a;f.y+=(f.y-.5)*a-f.v*sd*sdir*wk.sky*.85;if(f.y>1.06||f.y<-.06||f.x<-.05||f.x>1.05)Object.assign(f,newFlake(true),{x:.5+(Math.random()-.5)*.5,y:.5+(Math.random()-.5)*.5});}
    if(f.y>1.06||f.y<-.06||f.x<-.05||f.x>1.05)Object.assign(f,newFlake(false),{x:Math.random()});
    const px=(f.x+cam.par[0]*f.z*.012)*W*k,py=(f.y+cam.par[1]*f.z*.008)*H*k,s=f.s*k;if(gst.box&&f.z<.62){const B=gst.box,ex=(px-B[0])/B[2],ey=(py-B[1])/B[3];if(ex*ex+ey*ey<1)continue;}fc.globalAlpha=(.25+f.z*.6)*(motion.classic||filmOn?1:weather.snowfall);fc.drawImage(sprite,px-s,py-s,s*2,s*2);}
  fc.globalAlpha=1;drawKick(dt,k);drawBreath(dt,k);
}

// ---------- tidslinje (resefilmen, som i Sutherland i regn) ----------
let anims=[];
const ease={in:t=>t*t,out:t=>1-(1-t)*(1-t),io:t=>t<.5?2*t*t:1-2*(1-t)*(1-t),lin:t=>t,sin:t=>.5-.5*Math.cos(Math.PI*t)};
// anim: kör fn(k) varje ruta i dur sekunder (k går från 0 till 1)
function anim(dur,fn){return new Promise(res=>{anims.push({dur:Math.max(.001,dur),t:0,fn,res});fn(0);});}
function tween(obj,to,dur,e='io'){const from={};for(const k in to)from[k]=obj[k];return anim(dur,k=>{const q=ease[e](k);for(const p in to)obj[p]=from[p]+(to[p]-from[p])*q;});}
// fn kan svara true för att avsluta rörelsen i förtid (t.ex. när du trycker Stanna mitt i resan)
function stepAnims(dt){
  const done=[];
  for(const a of anims){
    const next=a.t+dt/a.dur;
    a.t=Math.min(1,next);
    if(a.fn(a.t,next-a.t)===true)a.t=1;
    if(a.t>=1)done.push(a);
  }
  if(done.length){anims=anims.filter(a=>!done.includes(a));done.forEach(a=>a.res());}
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const lerp=(a,b,k)=>a+(b-a)*k,lerpA=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
let busy=false,walkV=0,jFrom=null;

// Lagret B blir det nya A (efter en övertoning).
function swapLayers(){const a=layer.A;layer.A=layer.B;layer.B=a;cam.mix=0;cam.org=0;}
function bind(a,b){
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,flowAtlas);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,streetView?.snowTex||a.tex);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a.tex);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,a.dep);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,b.tex);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,b.dep);
}
const streetPhotos=new Set();
const nodeImg=id=>{const n=W0.nodes[id];const variant=INNER&&!trial&&revisit(S,id,ELLEN);if(variant)return variant;if(n.kImg){const f=n.kImg[1];if(typeof f==='number'?S.night>=f:(S.k[f]||S.f[f]))return n.kImg[0];}return n.after&&S.f[n.after.flag]?n.after.img:streetPhotos.has(id)&&n.img==='inner/'+id?'kedja/'+id:n.img;};
const viasOf=ex=>(ex.paths||(ex.path?[ex.path]:[]));
function put(L,P){
  const {img,F,fl}=P,tx=tex(srcOf(img),P.color),dep=tex(depthOf(img),P.depth,true);
  Object.assign(L,{img,F,fl,tex:tx,dep,P:[0,0,.35,0],X:[0,0,.5,0]});
  texCache.trim(keepImages(img));
}

// En plats visas: bilden i lager A (och händelsebilden i B om platsen har en).
let mirImg=null;
function restoreImg(){if(!mirImg)return;if(busy||!$('card').hidden||revealing){setTimeout(restoreImg,800);return;}const want=nodeImg(S.node),m=mirImg;mirImg=null;if(m===want)return;
  plate(want).then(p=>{if(mirImg||busy)return;put(layer.B,p);layer.B.V=layer.A.V;doReveal(1800);}).catch(()=>{});}
async function show(id,onArrival){
  const image=await plate(nodeImg(id));mirImg=null;
  const n=W0.nodes[id];city.leave(S,id);S.node=id;S.visited[id]=1;onArrival?.();save();
  put(layer.A,image);cam.pan=cam.panT=0;layer.A.V=homeRect();
  if(n.after&&!S.f[n.after.flag]){put(layer.B,await plate(n.after.img));layer.B.V=layer.A.V;}else{layer.B.img=null;layer.B.tex=null;layer.B.dep=null;}
  cam.mix=0;cam.org=0;arrive(id);
}
// Ljudet byter plats en stund innan bilden gör det (som en J-klippning i film): det du ska se hör du först.
let audioAt=null;function sceneTo(id){if(audioAt!==id){audioAt=id;AUDIO.setScene(id);}bedFor(id);}
// var övergångsstället hörs (det står vid Kungsgatan), och hur nära
const CROSS={kungsgatan:1,torget:.8,kung_ost:.55,kung_vast:.55,freds:.5,torg_ost:.42};
function bedFor(id){const n=W0?.nodes[id];if(!n)return;const ind=INDOOR(n.zone),tyst=id==='torget'&&gestOn();AUDIO.setBed({room:roomAt(id,n.zone),indoor:ind,night:S.night,street:ind||tyst?0:n.zone==='gata'||n.zone==='torg'?1:.35,cross:ind||tyst?0:CROSS[id]||0});}
// Världen minns: det som hördes de första nätterna och sedan slutar. En rad, en gång, första gången du går där det borde ha hörts.
const ABSENT=[
 [4,'tick',(id,n)=>(CROSS[id]||0)>=.5,'Övergångsstället vid Kungsgatan tickade de första nätterna. Rött, för ingen.\n\nI natt tickar det inte.'],
 [7,'surr',(id,n)=>n.zone==='gata'||n.zone==='torg','Lyktorna har surrat varje natt.\n\nDu märker det först nu, när surret är borta.'],
 [10,'vind',(id,n)=>n.zone==='gata','Vinden har lagt sig, natt för natt.\n\nDina steg är det högsta som hörs.']];
function absentNote(id){if(ELLEN||!INNER)return false;const n=W0.nodes[id];if(!n||INDOOR(n.zone))return false;
  const a=ABSENT.find(a=>S.night>=a[0]&&!S.seen['abs:'+a[1]]&&a[2](id,n));if(!a)return false;
  S.seen['abs:'+a[1]]=1;save();setTimeout(()=>{if($('card').hidden&&S.node===id&&!busy)talk(a[3]);},900);return true;}
function arrive(id){
  city.visit(S,id);
  climate=localClimate(W0.nodes[id]);
  if(trial==='v22_87')$('place').style.visibility=id===trial?'hidden':'';
  if(trial==='v22_87'&&id===trial){
    cam.pan=cam.panT=-.95;layer.A.V=homeRect();
  }
  const n=W0.nodes[id];FX.nudge=0;clearTimeout(cartT);if(FLOWS[nodeImg(id)]?.some(f=>f.mode==='nudge'))cartT=setTimeout(()=>{if(S.node===id&&!busy)cartRoll();},6500+Math.random()*4000);sceneTo(id);$('placeName').textContent=n.title;setSnow(n.snow==='up'?SNOW.up:SNOW[n.zone]||null);
  hud();bedFor(id);
  checks=0;roadChecked=false;
  if(reels.clips.size||shoreIds.includes(id))reels.warm(trailAt()?.film?id:null,BIG,limitedVideo());
  if(streetMode()||trailAt())prepareStreet(id,n);
  else for(const e of n.exits){preload(nodeImg(e.to));if(!S.visited[e.to])viasOf(e).forEach(v=>preload(v));}
  nextEvent=performance.now()+rand(9000,16000);
  if(id==='torget'&&gestOn()){gst.creep=0;gst.away=0;if(S.f.gstSett){if((S.f.gst||0)<3)S.f.gst=(S.f.gst||0)+1;}else S.f.gstSett=1;gst.cool=performance.now()+18000;}
}

// Ett steg: en sammanhängande gång genom bilderna. 1) kameran går in mot stället där vägen fortsätter (äkta djup, högst 1,14 gånger)
// och en dimbank rullar in ur djupet, 2) stigbilderna (första gången du går vägen), 3) nästa plats kommer fram ur dimman, nära saker först,
// medan kameran fortsätter framåt och stannar exakt där spelet tar över. Sidosteg vrider och glider, bakåt är en snabb vändning.
// Kommer en bild inte fram (dåligt nät) får spelet aldrig låsa sig: du blir stående där du var och kan försöka igen.
async function travel(ex,manual=false){camReset();
  if(busy)return;
  remaining=1;walking=!ex.jour&&!routeGoal&&!ex.door&&!ex.enter;
  try{await travel0(ex,manual);}
  catch(err){crossing=streetView=null;walking=false;resetWalk();console.error(err);if(jFrom!=null){S.node=jFrom;jFrom=null;drawMap();}busy=false;skyCruise=false;walkV=0;cam.mix=0;cam.shake=0;cam.mot=[0,0,0];cam.lean=0;hideSub();loading(false);
    if(skyC&&!skyC.hidden){skyC.hidden=true;document.body.classList.remove('sky');cam.fadeT=0;}
    layer.A.P=[0,0,.35,0];layer.A.X=[0,0,.5,0];layer.B.img=null;layer.B.tex=null;layer.B.dep=null;
    route=[];routeGoal=null;routeBar();hud();placeSpots();resetWalk();
    toast(navigator.onLine===false?'Offline. Du är kvar på samma plats.':'Bilden kom inte fram. Försök igen.');}
}
async function travel0(ex,manual){
  busy=true;hideCard();clearSpots();if(!manual&&!(forwardHeld()&&motion.speed>.05))AUDIO.play('tick');
  // på väg till ett ställe du valt på kartan: inga omvägsbilder eller berättelsetexter förrän du är framme
  const passing=!!routeGoal&&ex.to!==routeGoal;
  const learn=INNER&&motion.director&&!motion.classic&&!routeGoal&&!cyc.on&&walking&&!S.done;
  const fromId=S.node,to=W0.nodes[ex.to],quick=(!!S.visited[ex.to]&&!ex.door)||passing,rel=ex.rel,sg=rel==='left'?-1:rel==='right'?1:0;
  const vias=quick?[]:viasOf(ex);
  const waitStart=performance.now();
  const loadVias=Promise.all(vias.map(v=>plate(v).catch(()=>null))),loadDest=plate(nodeImg(ex.to));
  // syns det inte att något händer inom en halv sekund: visa att bilden laddas
  const slow=setTimeout(()=>loading(true),450);loadDest.then(()=>{clearTimeout(slow);loading(false);},()=>{clearTimeout(slow);loading(false);});
  const A=layer.A,R0=A.V.slice(),eu=rel==='back'?R0[0]:ex.u,ev=rel==='back'?R0[1]:ex.v;
  // Gatusteg i innerstaden (25 m framåt): ingen dimvägg. Kameran åker på riktigt in i bilden (djupkartan: det nära kommer emot dig),
  // och mitt i rörelsen glider nästa bild in, som själv fortsätter framåt den sista biten. Gången gungar lätt.
  const direct=!!manual?.foot;let carry=0;
  const STREET=INNER&&rel==='ahead'&&!vias.length&&/^(inner|kedja)\//.test(nodeImg(fromId))&&/^(inner|kedja)\//.test(nodeImg(ex.to));
  let signalWalk=false;
  const trail=walking&&(STREET||ex.to===climb.end||ex.to===climb.source)?trailAt():null;
  if(ex.jour&&ex.jour.sky){
    // långa resor: över staden, som när GTA byter person (se skyFly)
    jFrom=fromId;const landAt=await skyFly(ex.jour,fromId,ex.to,loadDest);
    for(const id of ex.jour.path){S.visited[id]=1;if(id===landAt)break;}
    ex.to=landAt;
  }else if(ex.jour){
    // Resan på kartan (som i Sutherland i regn): hela vägen är en enda film. Kameran går in mot gatan du börjar på, sedan glimtar du
    // gatorna du svänger in på, med gatans namn, och landar på målet. Pricken på kartan följer med. Stanna: du blir stående vid glimten du ser.
    const J=ex.jour,N=W0.nodes,jolt=motion.classic?1:0;jFrom=fromId;
    const GP=J.gl.map(id=>plate(nodeImg(id)).catch(()=>null)),slowG=setTimeout(()=>loading(true),450);
    await Promise.race([Promise.all(GP),wait(3000)]);clearTimeout(slowG);loading(false);
    const P0=A.P.slice();walkV=1;
    await anim(.75,k=>{const e=ease.in(k);A.V=lerpA(R0,zoomAt(R0,eu,ev,1.32),e);A.P=[P0[0]*(1-e),P0[1]*(1-e),0,.4*e];A.X[0]=.28*sstep(.3,1,k);cam.shake=.1*jolt;cam.mot=[.04*e*jolt,0,0];});
    let landAt=ex.to,last=null;
    for(let i=0;i<J.gl.length;i++){
      if(!routeGoal)break;                                        // du tryckte Stanna: du blir stående här
      const G=await Promise.race([GP[i],wait(1500).then(()=>null)]);if(!G)continue;
      if(!routeGoal)break;
      const id=J.gl[i],B=layer.B;put(B,G);cam.pan=cam.panT=0;const Rg=homeRect();B.V=Rg;
      S.node=id;drawMap();routeBar();showSub(N[id].title);$("placeName").textContent=N[id].title;
      const run=anim(1.55,k=>{const e=ease.lin(k);B.V=lerpA(Rg,zoomAt(Rg,.5,.53,1.13),e);B.P=[0,Math.sin(k*Math.PI*4)*.002,0,lerp(-.06,.24,e)];
        B.X[0]=.25*(1-sstep(0,.3,k))+.28*sstep(.75,1,k);cam.shake=.08*jolt;cam.mot=[jolt*(.02+.02*Math.abs(Math.cos(Math.PI*k))),0,0];});
      await anim(.35,k=>{cam.mix=k;});swapLayers();await run;last=id;}
    if(!routeGoal)landAt=last||J.path[0];
    const D=landAt===ex.to?await loadDest:await plate(nodeImg(landAt)),B=layer.B,PA=layer.A.P.slice();put(B,D);cam.pan=cam.panT=0;
    const R1=homeRect(),Rb=zoomAt(R1,.5,.5,.9),Ab=layer.A,RA=Ab.V.slice();B.V=Rb;S.node=landAt;drawMap();sceneTo(landAt);
    await anim(1.1,k=>{const ea=ease.out(Math.min(1,k/.6)),kb=sstep(.25,1,k),eb=ease.out(kb);Ab.V=lerpA(RA,zoomAt(RA,.5,.5,1.12),ea);Ab.P=[PA[0],PA[1],0,PA[3]+.15*ea];
      cam.mix=sstep(.0,.4,k);B.V=lerpA(Rb,R1,eb);B.P=[0,0,0,lerp(-.22,0,eb)];B.X[0]=.35*(1-kb);B.X[1]=.45*(1-kb)*jolt;B.X[2]=lerp(.85,.5,kb);cam.shake=.06*(1-k)*jolt;cam.mot=[.04*(1-eb)*jolt,0,0];});
    swapLayers();walkV=0;hideSub();
    for(const id of J.path){S.visited[id]=1;if(id===landAt)break;}          // gatorna du gick är gångna, också de du inte såg
    ex.to=landAt;
  }else if(trail&&ex.to===trail.end&&
    (trail.chain||forwardHeld()||manual||trailDemo===trail||trail===climb||trail===approach)){
    // Samma destinationsnod och spelklocka som ett vanligt gatusteg.
    const path=streetView=new Passage(),B=layer.B,previous={...B};
    const held=forwardHeld()?motion.latest:null;
    const driven=!!held||manual;
    let clip=null;
    path.chain=trail.chain;
    path.streetPair=trail.chain&&!trail.film;
    path.trail=true;path.destination=trail.end;path.seconds=trail.film?photoSeconds:trail.seconds;
    if(driven){
      crossing=path;
      if(held){street.input(held.source,held);motion.release(held.source)}
    }
    const names=trail.frames.slice(1,-1);
    names.forEach(n=>pinned.add(n));
    let completed=true;
    try{
      if(direct)warmStreet(path,ex.to);
      const data=await Promise.all([loadDest,loadTrail(trail).catch(()=>null)]);
      if(trail.film&&driven){
        clip=await reels.open(fromId,gl).catch(()=>null);
        if(clip)path.seconds=trail.seconds;
        else toast('Filmen är inte klar. Fortsätter med fotografier.');
      }
      put(B,data[0]);B.V=homeRect();
      let layers=[A,B];
      if(data[1]){
        layers=[A,...data[1].slice(0,-1).map(photo=>{const layer={};put(layer,photo);return layer}),B];
      }else{
        path.seconds=1.65;
        toast('En vy saknas. Fortsätter med gatans två ändbilder.');
      }
      path.count=layers.length;path.bridge=layers[1].img;
      const rail=data[1]&&!trail.chain?new Rail(trail):null;
      path.uphill=trail===climb;
      if(data[1]&&(trail===shore||trail===climb||trail===approach)){
        const images=new Map(data[1].map(photo=>[photo.img,readPhoto(photo.img,photo.color)]));
        path.planes=new Planes(layers.map(l=>l.img),images);
      }
      const focus=new RestFocus();
      const colors=balance(layers.map(l=>l.img));
      if(layers.length>2){
        path.snowTex=layers[1].tex;
        path.track=trail===shore?[8.5,.655,.50]:trail===climb?[11,.53,.416]:[13,.535,.547];
      }
      const signals=trail===climb&&driven&&layers.length>2&&!S.k.liftVal?new Signals(S.k.liftBits):null;
      signalWalk=!!signals;
      if(signals){$('goal').classList.remove('new');$('goal').style.opacity='1';}
      const paint=(k,dt=0)=>{
        const pose=trail.pose(k,layers.length);
        path.field=rail?rail.apply(pose):path.streetPair&&pose.blend>0&&pose.blend<1?chainField(trail.index):-1;
        // Fördela ljusbytet över fler rutor utan att förlänga gångtiden.
        const m=pose.blend;
        // Ytterparen vid stranden får jämnast ljus med den ursprungliga kurvan.
        if(trail!==shore || (pose.i>0 && pose.i<layers.length-2))pose.blend=m+.54*m*(1-m)*(1-2*m);
        path.phase=pose.blend;
        path.light=pose.x===undefined?pose.blend:sstep(.04,.96,pose.x);
        const a=path.a=layers[pose.i],b=path.b=layers[pose.i+1];
        const rect=homeRect();
        a.V=lerpA(R0,rect,sstep(0,.14,k));b.V=rect;
        a.P=pose.from;b.P=pose.to;
        path.planes?.update(pose.i,pose.x);
        path.gradeA=colors[pose.i];path.gradeB=colors[pose.i+1];
        if(signals){
          const line=signals.step(k,!!walkV,dt);
          if($('goal').textContent!==line)$('goal').textContent=line;
          if(signals.mask!==(S.k.liftBits||0)){S.k.liftBits=signals.mask;save()}
        }
        const exposure=focus.apply(pose,!driven||!!walkV,dt);
        cam.mix=exposure.mix;path.detail=exposure.detail;path.progress=k;
        streetWeight=0;cam.mot=[0,0,0];
      };
      const movie=clip?{...A,tex:clip.tex,P:[0,0,.35,0]}:null;
      const showFrame=()=>{
        const k=path.progress=path.k;
        const rect=lerpA(R0,homeRect(),sstep(0,.14,k));
        movie.V=rect;path.a=k<.5?A:movie;path.b=k<.5?movie:B;
        path.light=k;path.detail=0;path.field=-1;path.video=true;
        cam.mix=k<.5?sstep(0,.025,k):sstep(.975,1,k);
      };
      paint(0);if(clip)B.P=[0,0,.35,0];
      if(driven){
        completed=await new Promise(resolve=>{
          path.render=(dt,z)=>{
            const before=path.k;
            const speed=motion.meanSpeed*trail.pace(phoneTouch,street.inputs,z,path.count);
            let result;
            if(clip){
              try{result=clip.advance(dt,z,speed,path)}
              catch{
                reels.failed++;clip.stop();clip=null;path.video=false;path.seconds=photoSeconds;
                toast('Filmen stannade. Fortsätter med fotografier.');
              }
            }
            if(!clip)result=path.drive(dt,z,speed*1.65/path.seconds);
            walkV=Math.sign(path.k-before);
            if(walkV)wake();
            cam.pan+=(cam.panT-cam.pan)*(1-Math.exp(-dt*7));
            if(clip)showFrame();else paint(path.k,dt);
            if(result!==null)resolve(result);
          };
        });
      }else{
        walkV=1;await anim(path.seconds,k=>paint(k));
      }
    }finally{
      clip?.stop();
      if(trail===climb)$('goal').style.opacity='';
      names.forEach(n=>pinned.delete(n));
      // Återgång till start får inte också välja korsningens bakåtpil.
      if(driven&&(!completed||trailDemo===trail||(trial&&trail.chain&&!chainPart(trail.end,trail.film)))){
        for(const [key,input] of street.inputs)
          if(input.dir===(completed?'ahead':'back'))trailRelease.add(key);
      }
      crossing=streetView=null;walkV=0;streetWeight=0;cam.mix=0;
      A.P=[0,0,.35,0];A.V=R0;
    }
    if(!completed){
      Object.assign(B,previous);street.reset();busy=walking=false;hud();placeSpots();return;
    }
    B.V=homeRect();swapLayers();sceneTo(ex.to);
    if(driven&&!trail.chain&&(!direct||trailDemo===trail)){street.reset();motion.clear()}
    if(driven&&trailDemo===trail&&trail!==climb)toast(trail.label+' · släpp spaken för att fortsätta');
  }else if(STREET&&!motion.classic){
    // Gång och klick använder samma utsnitt. Bara gång får styra tiden själv.
    const controlled=!!manual&&walking&&(direct||streetMode());
    const path=streetView=new Passage(),B=layer.B,previous={...B};
    if(controlled)crossing=path;
    path.foot=direct;
    const rest=new RestFocus();
    const initialWeight=streetWeight;
    const P0=A.P.slice(),X0=A.X.slice(),pan=cam.pan,mix=cam.mix;
    const standard=A.img===W0.nodes[fromId].img&&nodeImg(ex.to)===to.img;
    const id=!navigator.connection?.saveData&&standard?
      middleView(fromId,ex.to):null;
    const flowWalk=walking&&!controlled&&forwardHeld();
    // Låt nuvarande foto börja röra sig medan nästa hämtas. Högst
    // en fjärdedels passage kan spelas utan det inkommande fotot.
    let lead=0,skipMid;
    const early=id&&flowWalk?new Promise(resolve=>{skipMid=()=>resolve(null)}):null;
    const middleReady=id?Promise.all([loadImg(srcOf(id),'high'),loadImg(depthOf(id),'high')]).catch(()=>null):null;
    const poseAt=direct?k=>streetPose(k,standard&&!id?fromId:null,ex.to):walkPose;
    const stridePhoto=k=>{
      const pose=poseAt(k);
      A.V=zoomAt(R0,R0[0],.46,pose.zoom);
      A.P=[P0[0]*(1-k),P0[1]*(1-k),-1,pose.depth];
    };
    if(direct){
      path.seconds=cityDuration(!!id);
      path.k=Math.min(.09,manual.spill/path.seconds);
      path.destination=ex.to;
      warmStreet(path,ex.to);
      // Börja i det redan avkodade fotot även om nätverket dröjer.
      path.render=(dt,z)=>{
        const before=path.k;
        path.drive(dt,z,motion.meanSpeed*1.65/path.seconds);
        path.k=Math.min(path.k,id?.075:.21);
        path.progress=path.k;walkV=Math.sign(path.k-before);
        stridePhoto(path.k);
      };
    }
    if(flowWalk){
      walkV=1;
      if(early)setTimeout(skipMid,350);
      path.buffer=dt=>{
        if(!forwardHeld()||!canWalk()){skipMid?.();return}
        lead=Math.min(.25,lead+dt/1.15);
        stridePhoto(lead);
        if(lead>=.12)skipMid?.();
        if(lead===.25)walkV=0;
      };
    }
    const dest=await loadDest;
    put(B,dest);B.V=homeRect();cam.mix=0;
    // Spelaren rör sig i A under hela den första delen.
    // En långsam eller saknad mellanbild får inte blockera gatan.
    let middle=null;
    if(id){
      if(await Promise.race([middleReady,early||wait(120).then(()=>null)])){
        pinned.add(id);
        try{const plateMid=await plate(id);middle={};put(middle,plateMid)}
        catch{middle=null}
        finally{pinned.delete(id)}
      }
    }
    if(direct)path.seconds=cityDuration(!!middle);
    const frames=middle?[A,middle,B]:[A,B];
    const images=await Promise.all(frames.map(L=>imgCache.get(srcOf(L.img))));
    const pairs=images.slice(1).map((img,i)=>align(images[i],img));
    const regs=pairs.map((pair,h)=>registration(standard?fromId:null,ex.to,h,!!middle,pair));
    const plans=pairs.map((pair,h)=>profile(pair,standard?fromId:null,ex.to,regs[h]?.type==='reference'));
    path.profiles=plans.map((plan,h)=>({grade:plan.grade,view:plan.type,error:pairs[h].error,light:pairs[h].light,manual:plan.manual}));
    path.bridge=middle?id:null;
    path.destination=ex.to;
    path.matches=regs.map((reg,i)=>['A','B'].includes(plans[i].grade)?reg?.type||'none':'none');
    delete path.buffer;
    let release=null,prepared=false;
    const paint=(dt,k,direction,over=0)=>{
      if(flowWalk){
        if(release===null&&(!forwardHeld()||!canWalk()))release=Math.max(.76,k);
        if(!prepared&&k>.08&&release===null){prepared=true;warmStreet(path,ex.to)}
        k=finishStreet(k,release);
      }
      const {half,position:p}=segment(k,!!middle);
      if(path.half!==half){path.half=half;path.dissolve=new Dissolve()}
      const plan=plans[half];
      // Fortsätt med bibehållen riktning genom båda delarna av en passage.
      const outEnd=middle?.39:.81,inStart=middle?.63:.26;
      const outZoom=middle?Math.min(1.13,plans[0].zoom):plans[0].zoom;
      const a=sstep(0,outEnd,k);
      const b=sstep(inStart,1,k);
      const scale=plan.scale??1;
      const home=homeRect(),start=zoomAt(home,home[0],.55,flowWalk?.96:1-.02*scale);
      // Markören för nästa steg sitter i snön. Låt horisonten ligga kvar
      // medan kameran närmar sig den, även i en smal stående vy.
      const initial=fitRect([R0[0]+(cam.pan-pan)*(1-R0[2])*.5,R0[1],R0[2],R0[3]]);
      const focus=initial[0]+scale*clamp(eu-initial[0],-.07,.07)*(flowWalk?sstep(0,.24,k):1);
      const zoom=zoomAt(initial,focus,.55,outZoom);
      // Behåll stegets perspektiv i ursprungsfotot. Det inkommande fotot har egen projektion.
      streetWeight=half===0?initialWeight:0;
      A.V=lerpA(initial,zoom,a);A.P=[P0[0]*(1-a),P0[1]*(1-a),P0[2]*(1-a),.085*a*scale];
      B.V=lerpA(start,home,b);B.P=[0,0,.35*b,-.045*(1-b)*scale];
      if(flowWalk||direct){
        // Båda fotografierna förflyttas i samma takt genom hela blandningen.
        stridePhoto(k);
        const spill=release===null&&/^v\d/.test(ex.to)&&aheadOf(ex.to)&&(S.done||ex.to!==goalNode())?over:0;
        const place=(layer,phase)=>{
          const pose=poseAt(phase);
          layer.V=zoomAt(home,home[0],.46,pose.zoom);
          layer.P=[0,0,-1,pose.depth];
        };
        place(B,k-1+spill);
        if(middle)place(middle,k-.5);
      }else if(middle)middle.V=zoomAt(home,home[0],.55,.98+Math.min(.15,plans[1].zoom-.98)*sstep(.12,.88,k));
      path.a=frames[half];path.b=frames[half+1];
      if(plan.grade==='A'||plan.grade==='B')registerViews(path.a.V,path.b.V,regs[half],p);
      if(flowWalk||direct){
        // Lås tidsfönstret innan överlappningen. RT får aldrig kasta
        // tillbaka blandningen när farten ändras mitt i ett fotobyte.
        if(path.blendHalf!==half||p<.1){
          path.blendHalf=half;
          path.blendSpeed=Math.max(motion.speed,running()?motion.params[1]:motion.params[0]);
        }
        const blend=photoBlend(p,plan,path.blendSpeed,!!middle);
        const exposure=direct?rest.apply({blend:blend.mix,detail:blend.detail},!!direction,dt):blend;
        cam.mix=exposure.mix;path.detail=exposure.detail;
      }else cam.mix=path.dissolve.update(p,direction,dt,plan.width);
      path.tone=correction(pairs[half],p,cam.mix,plan.type);
      path.progress=k;
      cam.mot=[0,0,0];
    };
    lastStepMs=performance.now()-waitStart;loads.record(lastStepMs);
    let completed=true;
    if(controlled){
      completed=await new Promise(resolve=>{
        path.render=(dt,z)=>{
          const before=path.k,result=path.drive(dt,z,motion.meanSpeed*(direct?1.65/path.seconds:1));
          if(result===true&&direct)carry=path.spill*path.seconds;
          walkV=Math.sign(path.k-before);
          if(walkV)wake();
          cam.pan+=(cam.panT-cam.pan)*(1-Math.exp(-dt*7));
          paint(dt,path.k,walkV);
          if(result!==null)resolve(result);
        };
      });
    }else{
      walkV=1;sceneTo(ex.to);
      await anim(1.15*(1-lead),(phase,over=0)=>{
        const k=lead+(1-lead)*phase;
        remaining=1.15*(1-k);paint(0,k,1,over*(1-lead));
      });
    }
    crossing=streetView=null;walkV=0;cam.mot=[0,0,0];
    if(!completed){
      Object.assign(B,previous);A.V=R0;A.P=P0;A.X=X0;
      A.V=homeRect();cam.mix=mix;
      if(direct)stopFoot('back');
      street.z=direct?0:1.64;street.vx=street.vz=0;street.blocked=street.turning=false;streetWeight=direct?0:1;
      busy=walking=false;hud();placeSpots();return;
    }
    swapLayers();if(controlled)sceneTo(ex.to);
  }else if(STREET){
    const D=await loadDest,B=layer.B,P0=A.P.slice(),Rz=zoomAt(R0,eu,ev,1.45);put(B,D);cam.pan=cam.panT=0;const R1=homeRect(),Rb=zoomAt(R1,.5,.5,.92);B.V=Rb;
    // snabbt som ett klick i Street View: drygt en sekund, rörelsen sätter fart direkt och nästa bild tar över tidigt
    // Kameran har en kropp: gången gungar i takt med fotstegen (body), skärpan glider ut mot där gatan fortsätter (du tittar dit du går),
    // det nära blir lite suddigt av farten, och nästa bild landar med skärpan tillbaka. Ljudet från nästa plats börjar innan bilden är framme.
    walkV=1;sceneTo(ex.to);
    await anim(1.15,k=>{remaining=1.15*(1-k);const ea=ease.out(Math.min(1,k/.7)),kb=sstep(.3,1,k),eb=ease.out(kb);
      A.V=lerpA(R0,Rz,ea);A.P=[P0[0]*(1-ea),P0[1]*(1-ea),0,.46*ea];A.X[0]=.1*sstep(.2,.6,k);A.X[1]=.38*sstep(.05,.45,k);A.X[2]=lerp(.5,.2,sstep(0,.5,k));
      cam.mix=sstep(.32,.6,k);B.V=lerpA(Rb,R1,eb);B.P=[0,0,0,lerp(-.2,0,eb)];B.X[0]=.12*(1-kb);B.X[1]=.38*(1-sstep(.4,1,k));B.X[2]=lerp(.2,.5,kb);
      cam.mot=[.032*Math.sin(Math.PI*Math.min(1,k/.85)),0,0];cam.shake=.04;});
    swapLayers();walkV=0;
  }else if(INNER&&ex.rev){
    // backa: kameran glider bakåt ur bilden, och förra bilden kommer in från nära håll och drar sig tillbaka till vila
    const D=await loadDest,B=layer.B,P0=A.P.slice();put(B,D);cam.pan=cam.panT=0;const R1=homeRect(),Rb=zoomAt(R1,.5,.56,1.4);B.V=Rb;
    walkV=-.6;sceneTo(ex.to);
    await anim(1.25,k=>{const ea=ease.out(Math.min(1,k/.7)),kb=sstep(.3,1,k),eb=ease.out(kb);
      A.V=lerpA(R0,zoomAt(R0,.5,.5,.9),ea);A.P=[P0[0]*(1-ea),P0[1]*(1-ea),0,-.18*ea];A.X[0]=.1*sstep(.2,.6,k);
      cam.mix=sstep(.3,.6,k);B.V=lerpA(Rb,R1,eb);B.P=[0,0,0,lerp(.4,0,eb)];B.X[0]=.1*(1-kb);B.X[2]=.5;cam.shake=.05;cam.mot=[-.03*Math.sin(Math.PI*k),0,0];});
    swapLayers();walkV=0;
  }else if(INNER&&(sg||rel==='back')&&!vias.length&&!ex.door&&!ex.enter){
    // Blicken leder svängen. Bara Original använder rörelseoskärpa här.
    // den nya gatan glider in från samma håll och landar. Vända om är samma rörelse, längre.
    const dir=sg||1,D=await loadDest,B=layer.B,P0=A.P.slice();put(B,D);cam.pan=cam.panT=0;const R1=homeRect(),sw=sg?.36:.55,off=(R,x)=>[R[0]+x*R[2],R[1],R[2],R[3]];
    walkV=.7;sceneTo(ex.to);
    await anim(sg?.85:1.05,k=>{const ka=sstep(0,motion.classic?.74:.67,k),kb=sstep(.24,1,k);
      const bell=Math.sin(Math.PI*(motion.classic?k:sstep(.12,1,k)))**2;
      A.V=off(zoomAt(R0,.5,.5,1+.04*ka),dir*sw*ka);A.P=[P0[0]*(1-ka),P0[1]*(1-ka),0,.06*ka];
      B.V=off(zoomAt(R1,.5,.5,1.05-.05*kb),-dir*sw*(1-kb));B.P=[0,0,0,lerp(-.06,0,kb)];B.X[0]=0;B.X[2]=.5;
      cam.mix=sstep(.3,.6,k);cam.mot=motion.classic?[0,dir*.038*bell,0]:[0,0,0];cam.lean=-dir*.005*bell;cam.shake=motion.classic?.015*bell:0;});
    swapLayers();walkV=0;cam.mot=[0,0,0];cam.lean=0;
  }else{
  let shot;
  if(rel==='ahead')shot={dur:quick?.85:1.05,R1:zoomAt(R0,eu,ev,1.14),P1:[0,0,0,.12],fog:quick?.5:.6};
  else if(sg)shot={dur:.7,R1:zoomAt(R0,eu,ev,1.08),P1:[-sg*.022,0,0,.04],fog:.42,pan:1};
  else shot={dur:.55,R1:zoomAt(R0,R0[0]+R0[2]*.3,R0[1],1.06),P1:[-.02,0,0,0],fog:.34,pan:1.5};
  walkV=1;
  // 1. in i bilden du står i
  const P0=A.P.slice();
  await anim(shot.dur,k=>{const e=ease.in(k);A.V=lerpA(R0,shot.R1,e);A.P=[lerp(P0[0],shot.P1[0],e),lerp(P0[1],shot.P1[1],e),0,lerp(0,shot.P1[3],e)];A.X[0]=shot.fog*sstep(.25,1,k);cam.shake=.2;if(rel==='ahead')cam.mot=[.03*e,0,0];});
  cam.mot=[0,0,0];
  // 2. stigbilderna
  const VP=(await loadVias).filter(Boolean);
  for(let i=0;i<VP.length;i++){
    const B=layer.B;put(B,VP[i]);const long=VP.length>1,dur=long?1.7:2.0,fin=.75,fout=.55;
    const a=[.5,.55,1.0],b=[.5,.51,1.12],rc=z=>homeRect(z,0);
    if(i===0)showSub(ex.text||'');
    const run=anim(dur,k=>{const e=ease.lin(k),z=lerp(a[2],b[2],e),r=rc(z);B.V=fitRect([r[0],lerp(a[1],b[1],e),r[2],r[3]]);
      B.P=[0,lerp(.004,-.004,e),0,lerp(-.03,.16,e)];B.X[0]=fin*(1-sstep(0,.5,k))+fout*sstep(.62,1,k);cam.shake=.5;});
    await anim(.3,k=>{cam.mix=k;});swapLayers();await run;
  }
  // 3. nästa plats ur dimman
  const D=await loadDest,B=layer.B;put(B,D);cam.pan=cam.panT=0;const R1=homeRect();sceneTo(ex.to);
  let Bs;
  if(rel==='ahead')Bs={dur:quick?.95:1.15,V0:R1,P0:[0,0,0,-.07],fog:quick?.7:.85,dof:1};
  else if(sg)Bs={dur:.9,V0:zoomAt(R1,R1[0]-sg*R1[2]*.3,R1[1],1.05),P0:[sg*.02,0,0,0],fog:.62};
  else Bs={dur:.8,V0:zoomAt(R1,R1[0]-R1[2]*.3,R1[1],1.06),P0:[.018,0,0,0],fog:.55};
  const land=anim(Bs.dur,k=>{const e=ease.out(k);B.V=lerpA(Bs.V0,R1,e);B.P=[lerp(Bs.P0[0],0,e),0,0,lerp(Bs.P0[3],0,e)];B.X[0]=Bs.fog*(1-sstep(0,.8,k));
    B.X[1]=Bs.dof?.9*(1-sstep(.2,1,k)):0;B.X[2]=lerp(.9,.5,sstep(0,.9,k));cam.shake=.15*(1-k);});
  await anim(.3,k=>{cam.mix=k;});swapLayers();walkV=.4;await land;walkV=0;
  }
  layer.A.P=[0,0,.35,0];layer.A.X=[0,0,.5,0];cam.shake=0;cam.mot=[0,0,0];cam.lean=0;
  // händelsebilden ligger redo i B
  if(learn&&motion.director&&!motion.classic)rememberChoice(S,fromId,ex.to,exitsOf(fromId));
  const n=W0.nodes[ex.to];city.leave(S,ex.to);S.node=ex.to;S.visited[ex.to]=1;jFrom=null;
  {const st=travelSteps(W0.nodes[fromId].cam,n.cam,INNER&&(ex.jour||ex.fly));tick(st*STEP_S);S.f.road=(S.f.road||0)+st;}save();
  if(n.after&&!S.f[n.after.flag]){put(layer.B,await plate(n.after.img));layer.B.V=layer.A.V;}else{layer.B.img=null;layer.B.tex=null;layer.B.dep=null;}
  if(gait.run>.5&&INNER)S.f.ranN=(S.f.ranN||0)+1;
  strayStep(fromId,ex.to);
  street.x=street.z=street.vx=street.vz=0;street.blocked=street.turning=false;
  streetImage=layer.A.img;
  previousStreet=fromId;arrive(ex.to);busy=false;walking=false;hideSub();
  if(ex.to===climb.end&&!routeGoal){
    resetWalk();ridge(!signalWalk);return;
  }
  if(ex.to===climb.source&&fromId===climb.end&&!routeGoal){
    resetWalk();toast(S.k.liftVal==='lift'?'En våt rand på din ärm.':S.k.liftVal?'Två avtryck i snön vid stugan.':'Sök efter de saknade signalerna.');return;
  }
  if(strayEvent(ex.to)){resetWalk();return;}
  if(roadEvent(ex.to)){resetWalk();return;}
  if(direct){
    const endOfTest=trial&&(trailDemo===trail&&!!trail||trail?.chain&&!chainPart(trail.end,trail.film));
    const story=!trial&&((!S.done&&ex.to===goalNode())||NODE_TEXT[ex.to]&&!S.seen['cap:'+ex.to]||nightEnding||S.t>=NIGHT_LEN);
    if(!story&&!endOfTest&&continueFoot(carry))return;
    stopFoot('ahead');
    if(endOfTest){toast('Promenaden är klar. Släpp spaken för att fortsätta.');return}
  }
  if(!direct&&trail?.chain&&ex.to===trail.end){
    if(canWalk()&&street.axis()[1]>.15&&trailAt()?.chain){goRel('ahead',true);return}
    street.reset();motion.clear();
    if(!trailAt()?.chain)toast('Promenaden är klar. Släpp spaken för att fortsätta.');
    return;
  }
  // ett steg som beställdes medan du gick (tangent eller tryck på gatan) tas direkt, så att man kan gå i ett svep
  if(!/^v\d/.test(ex.to)||!canWalk()){motion.clear();street.stop()}
  const padStep=motion.latest?.source==='arrowpad';
  if((padStep||!motion.classic) && canWalk() && /^v\d/.test(ex.to)){
    const dir=motion.next(performance.now());
    // Vissa återvändsgator har en motriktad vy märkt som vägen framåt.
    // Kräv ett nytt utslag för en sådan vändning, även vid fri utforskning.
    if(dir&&(!padStep||((S.done||ex.to!==goalNode())&&exitsOf(ex.to).some(e=>
      e.rel===dir&&!e.turn&&/^v\d/.test(e.to)&&
      Math.abs((W0.nodes[e.to].cam.yaw-n.cam.yaw+540)%360-180)<135)))){
      goRel(dir,false,padStep);return;
    }
  }
  if(queued){const q=queued;queued=null;if($('card').hidden&&/^v\d/.test(ex.to)){setTimeout(()=>goRel(q),40);return;}}
  // du valde ett nytt mål på kartan medan du gick: det gäller från och med nu
  if(pendingPick){const ids=pendingPick;pendingPick=null;if(pickRoute(ids))return;}
  // vägen du valde på kartan: nästa steg direkt tills du är framme. Platser du går förbi berättar ingenting (det gör de när du går dit själv).
  // Kommer ett kort (t.ex. ett samtal) väntar vägen och fortsätter när du trycker Fortsätt.
  // inifrån (tornet, kryptan, en butik) går du steg för steg ut på gatan; väl ute blir resten en resa i ett svep
  if(route.length>=3&&INNER&&!INDOOR(n.zone)&&INDOOR(W0.nodes[fromId]?.zone)){const g=routeGoal;route=[];routeGoal=null;routeBar();setTimeout(()=>{if(!busy&&$('card').hidden)startRoute(g);else{routeGoal=null;hud();}},80);return;}
  if(preSky&&routeGoal===preSky.g&&route.length&&--preSky.n<=0&&$('card').hidden){launchAfterSteps(60);return;}
  if(route.length){const e=exitsOf(S.node).find(x=>x.to===route[0]);routeBar();route.slice(0,4).forEach(id=>preload(nodeImg(id)));
    if(e){if($('card').hidden)setTimeout(()=>{if(!busy&&routeGoal&&$('card').hidden&&route[0]===e.to){route.shift();go(e,false,!!preSky);}},60);return;}
    route=[];routeGoal=null;routeBar();toast('Vägen tog slut här');}
  else if(routeGoal){const g=routeGoal;routeGoal=null;routeBar();guideMark();goThereBtn();declSig='';if(g===ex.to&&!(NODE_TEXT[ex.to]&&!S.seen['cap:'+ex.to])){toast('Framme: '+((LANDMARKS.find(l=>l[0]===ex.to)||[])[1]||n.title));setTimeout(checkCall,2600);return;}}
  if(NODE_TEXT[ex.to]&&!S.seen['cap:'+ex.to]){S.seen['cap:'+ex.to]=1;save();setTimeout(()=>{if($('card').hidden&&S.node===ex.to)talk(NODE_TEXT[ex.to]);},700);}
  else if(absentNote(ex.to)){}
  else{toast(n.title);
    // första gången du svänger in på en gata: en rad om gatan (som stigarnas berättarrader i Sutherland i regn)
    const st=STREET_TEXT[n.title];if(INNER&&st&&!S.seen['gata:'+n.title]&&W0.nodes[fromId].title!==n.title){S.seen['gata:'+n.title]=1;save();setTimeout(()=>{if(S.node===ex.to&&!busy)showSub(st,7500);},500);}}
  setTimeout(checkCall,2600);
}

// ---------- utgångsmarkörer och interaktionspunkter ----------
let exitEls=[],spotEls=[],lastGoal=null,goalT=0;
// Resorna: nattbussen (du kör, buss.js) och färjan (bilderna från däck, en text per bild). Tiden går under färden.
let ride=false;
async function resa(kind,to,alternative=false){
  if(busy||!W0.nodes[to]||ride)return;
  const from=S.node,step=STEPS[stage(S)];
  const dark=ms=>new Promise(r=>{cam.fadeT=1;setTimeout(r,ms);});
  const card=t=>new Promise(r=>showCard(t,{after:r,kick:'Färjan'}));
  const leave=()=>{ride=false;busy=false;AUDIO.duck(.1,1);$('hud').hidden=false;cam.fadeT=0;};
  const arriveBy=async(result,seconds,message)=>{
    busy=true;ride=true;
    await dark(400);
    ride=false;
    await show(to,()=>{
      jFrom=null;
      land(S,step,from,to,kind,result);
      tick(seconds);
    });
    leave();hud();save();
    if(message)showCard(message);
  };
  const retry=(message,unavailable=false)=>{
    if(!step?.scene?.ride||step.node!==from||S.node!==from||step.done(S)||S.t>=NIGHT_LEN||gasOn(S)){
      showCard(message);return;
    }
    const {action,alt}=step.scene.ride;
    const again=useAlt=>()=>api.resa(kind,to,useAlt);
    const choices=[[alt,again(true)],['Stanna kvar',()=>{}]];
    if(!unavailable)choices.unshift([action+' igen',again(false)]);
    showCard(message,{choices});
  };
  if(alternative){
    const alt={buss:[BUSS_TID,'Du sätter dig längst bak. När du vaknar står bussen vid Sista hållplatsen.'],
      farja:[FARJA_TID,'Du väntar på nästa tur. När dimman lättar står du på kajen vid Rosteritornet.'],
      is:[IS_TID,'Du tar vägen runt. När du kommer fram till Naturum hör du samma knackning igen.']}[kind];
    return arriveBy('alternativ',...alt);
  }
  if(kind==='buss'){
    const line=step?.scene?.ride?.kind==='buss'&&step.node===from&&to==='sk_hallplatsen';
    api.drive({mode:line?'linje':undefined,after:async r=>{
      if(r.result==='saknas'){hud();retry('Förarplatsen kunde inte laddas. Du kan åka med från hållplatsen.',true);return;}
      if(r.result==='klev'){hud();showCard('Du kliver av. När dimman lättar står du där du klev på.');return;}
      if(line&&r.result!=='framme'){
        tick(BUSS_TID);save();hud();
        retry(r.result==='slutet'?'Du passerade de sista lyktorna. I backspegeln är du redan tillbaka på Kungsgatan. Bromsa tidigare nästa gång.':'Du vaknar vid kuren på Kungsgatan. Försök med mindre rattutslag på isen.');
        return;
      }
      try{await arriveBy(r.result,BUSS_TID,BUSS_FRAMME[r.result]||BUSS_FRAMME.framme);}
      catch{recover('Hållplatsen kunde inte hämtas. Ladda om för att försöka igen.');}
    }});
    return;
  }
  busy=true;clearSpots();
  if(kind==='is'){
    $('hud').hidden=true;cam.fadeT=1;AUDIO.duck(900,.02);
    let r;
    try{r=await import('./isflak.js?v=220').then(m=>m.startIsflak({muted:AUDIO.muted,touch:!DESK,debug:/[?&]test\b/.test(location.search)||navigator.webdriver}));}
    catch{r={result:'klev',ingen3d:true};}
    if(!r.ingen3d&&r.result!=='klev')S.k.isN=(S.k.isN||0)+1;
    if(r.result==='klar'){
      await arriveBy('klar',IS_TID);
      S.k.isKlar=1;note('Isflaken: jag tog mig över till Naturum, från flak till flak.');save();return;
    }
    if(r.result==='tagen'){tick(IS_TID);note('Isflaken: vattnet tog mig. Jag vaknade på bryggan');}
    leave();save();hud();showClock();
    if(r.ingen3d)retry('Isen kunde inte laddas. Du står kvar på bryggan.',true);
    else if(r.result==='tagen')retry(IS_SLUT.tagen+' Sikta framför flaket och släpp när ringen lyser.');
    else showCard(IS_SLUT.klev);
    return;
  }
  const L=FARJA_RIDE[from+'>'+to];if(!L){leave();hud();return;}
  ride=true;jFrom=from;AUDIO.play('swell');
  for(const [n,txt] of L.ut){await dark(800);await show(n);cam.fadeT=0;busy=false;await card(txt);busy=true;}
  $('hud').hidden=true;AUDIO.duck(900,.02);
  let r;
  try{r=await import('./styr.js?v=220').then(m=>m.startStyr({langd:L.langd,fran:from,till:to,muted:AUDIO.muted,touch:!DESK,debug:/[?&]test\b/.test(location.search)||navigator.webdriver}));}
  catch{r={ingen3d:true};}
  AUDIO.duck(.1,1);$('hud').hidden=false;
  if(r.ingen3d||!['framme','grund'].includes(r.result)){
    await show(from);jFrom=null;leave();hud();save();
    if(r.result==='klev'&&!r.ingen3d)showCard('Du lämnar rodret. När dimman lättar står du på samma kaj.');
    else retry('Styrningen kunde inte laddas. Du är kvar vid kajen.',true);
    return;
  }
  S.k.farjaN=(S.k.farjaN||0)+1;
  if(r.result==='grund'){
    S.k.farjaGrund=(S.k.farjaGrund||0)+1;
    return arriveBy('grund',FARJA_TID+240,FARJA_GRUND);
  }
  const [n,txt]=L.inn;await show(n);cam.fadeT=0;busy=false;await card(txt);
  return arriveBy('framme',FARJA_TID);
}
function addResaNodes(){const F=W0.nodes.orr_farjelaget;if(!F)return;for(const d of [...FARJA_NODES,{id:'is_5',title:'Stranden vid Naturum',img:'is_5'},{id:'farja_ih',title:'Inre hamn',img:'farja_ih'}])W0.nodes[d.id]={id:d.id,title:d.title,zone:'alv',img:d.img,cam:{...F.cam},exits:[]};}
function clearSpots(){$('spots').replaceChildren();exitEls=[];spotEls=[];}
// Gå dit (som Zip i Myst och filmkameran i RDR2): har du redan varit vid målet, eller på gatan precis utanför,
// tar ett tryck dig hela vägen som en kort resa med glimtar. Klockan går lika mycket som om du gått.
let nightEnding=false;
const goalNode=()=>{const g=!S.done&&GAS_GOAL(S);return g?g.node:GOAL_NODE[stage(S)];};
// Kusliga saker på långa gator (ROAD i story.js): efter ungefär 250 meter gata, högst två per natt, aldrig när du följer en vald väg.
// Avvägar: varje steg som inte för dig närmare målet räknas. Efter tre steg bort från den blå färdriktningen,
// minst sex steg från målet, kan ett av ekona från de försvunna komma (högst ett per natt, vart och ett en gång).
const avOn=()=>INNER&&!S.done&&!nightEnding&&S.night>=2&&!route.length&&!routeGoal&&!gasOn(S);
function strayStep(from,to){if(!avOn())return;const gid=goalNode();if(!gid||!W0.nodes[gid]||from===to)return;
  const a=routeTo(gid,from),b=routeTo(gid,to);if(!a||!b)return;S.f.stray=b.length<a.length?0:(S.f.stray||0)+1;}
function strayEvent(id){const n=W0.nodes[id];if(!avOn()||!n||!/^v\d/.test(id)||n.zone!=='gata'||id===HOME)return false;
  const har=AVVAG.filter(e=>e.gata===n.title&&e.from<=S.night&&!(S.k.av||[]).includes(e.id));
  if((S.f.stray||0)<(har.length||(S.f.ranN||0)>=3?1:3)||(S.f.avN||0)>=((S.f.ranN||0)>=6?2:1)||S.t>NIGHT_LEN-150||!$('card').hidden||spotsAt(id).length||GOAL_NODE.includes(id))return false;
  const gid=goalNode(),p=gid&&routeTo(gid);if(!p||p.length<6)return false;
  S.k.av=S.k.av||[];const left=har.length?har:AVVAG.filter(e=>!e.gata&&e.from<=S.night&&!S.k.av.includes(e.id));if(!left.length)return false;
  const e=left[Math.floor(Math.random()*left.length)];S.k.av.push(e.id);S.f.avN=(S.f.avN||0)+1;S.f.stray=0;S.f.road=0;note(e.note);save();
  soundFrom(6);AUDIO.play(e.sfx);cam.flick=.8;cam.glitch=.6;setTimeout(()=>{if(!busy&&$('card').hidden)showCard(e.txt);},700);return true;}
function roadEvent(id){const n=W0.nodes[id];if(!INNER||S.done||nightEnding||S.night<2||route.length||routeGoal||!n||!/^v\d/.test(id)||n.zone!=='gata')return false;
  if((S.f.road||0)<10||(S.f.roadN||0)>=2||S.t>NIGHT_LEN-150||!$('card').hidden||spotsAt(id).length||GOAL_NODE.includes(id))return false;
  S.k.road=S.k.road||[];let left=ROAD.filter(r=>!S.k.road.includes(r.id));if(!left.length){S.k.road=[];left=ROAD;}
  const r=left[Math.floor(Math.random()*left.length)];S.k.road.push(r.id);S.f.road=0;S.f.roadN=(S.f.roadN||0)+1;save();
  soundFrom(5);AUDIO.play(r.sfx);cam.flick=.7;cam.glitch=.4;const fk={lyktor:'lyktor'}[r.id];
  if(fk){busy=true;clearSpots();setTimeout(()=>runRoadFx(fk).then(()=>{busy=false;hud();if($('card').hidden)showCard(r.txt);}),500);}
  else if(r.id==='kalke'){busy=true;clearSpots();setTimeout(()=>{cam.flick=.5;},1500);setTimeout(()=>{AUDIO.play('roll');cam.flick=.35;},3400);setTimeout(()=>{busy=false;hud();if($('card').hidden)showCard(r.txt);},5600);}
  else setTimeout(()=>{if(!busy&&$('card').hidden)showCard(r.txt);},700);return true;}
function goThereBtn(){let bt=$('goThere');if(!bt){bt=document.createElement('button');bt.id='goThere';bt.type='button';bt.textContent='Gå dit ›';
    bt.addEventListener('click',e=>{e.stopPropagation();const g=bt.dataset.g;if(g&&!busy&&$('card').hidden)startRoute(g);});$('place').append(bt);}
  let ok=false;const gid=!hillGoal(S.node)&&!(trial&&trailDemo===shore&&[shore.source,shore.end].includes(S.node))&&!S.done&&INNER&&!nightEnding?goalNode():null;
  if(gid&&gid!==S.node&&W0.nodes[gid]&&!route.length){const p=routeTo(gid);if(p&&((gasOn(S)&&p.length>=2)||(p.length>=5&&(p.length>=12||S.visited[gid]||S.visited[p[p.length-2]]))))ok=true;}
  bt.hidden=!ok;bt.dataset.g=ok?gid:'';bt.textContent=ok&&gasOn(S)?'Gå dit · Värmeverket ›':'Gå dit ›';bt.classList.toggle('gas',ok&&gasOn(S));}
function forgetCheck(){const g=S.k.gl||0;if(g<=(S.k.glSeen||0))return;S.k.glSeen=g;const old=(S.notes||[]).filter(n=>n.n<S.night);if(!old.length)return;const n=old[Math.floor(Math.random()*old.length)];S.notes.splice(S.notes.indexOf(n),1);save();setTimeout(()=>toast('En anteckning i telefonen är borta. Du minns inte vad den handlade om.'),1200);}
function ridge(assisted=false){
  const finish=value=>{
    if(S.k.liftVal)return;
    S.k.liftVal=value;save();hud();
    showCard(ridgeText(value)+(STEPS[stage(S)]?.node==='sk_vindskyddet'?'\n\nFrån Vindskyddet kommer lukten av vedrök.':' '),{kick:'På krönet'});
  };
  if(S.k.liftVal)return showCard(ridgeText(S.k.liftVal),{kick:'På krönet'});
  if(assisted&&S.k.liftBits!==3)return showCard('Två meddelanden har fastnat i telefonen. ”När jag vrider på huvudet för att andas … håll upp handduken så jag ser var du är.”',{
    kick:'Ellens telefon',choices:[['Spela upp minnet',()=>{S.k.liftBits=3;save();ridge()}],['Till liftstugan',()=>goRel('back')]]});
  if(S.k.liftBits!==3)return showCard('Skärmen visar en pojke ute i vattnet. Bilden fryser när han vänder huvudet. Du har hittat '+countHints(S.k.liftBits)+'/2 signaler. Gå ner och stanna när nästa signal visas.',{
    kick:'Avbruten film',choices:[['Till liftstugan',()=>goRel('back')],['Stanna här',()=>{}]]});
  showCard('På skärmen simmar pojken längs stranden. Du ser genom Ellens ögon. I dina händer ligger en blå handduk med vita ränder. Han vrider huvudet mot land.',{
    kick:'Ellens telefon · en sommar på Skutberget',choices:[['Håll upp handduken',()=>finish('lift')],['Låt den ligga',()=>finish('leave')]]});
}
function hillGoal(id){
  if(ELLEN)return '';
  if(id===climb.end)return S.k.liftVal?'Gå tillbaka till liftstugan.':'Undersök telefonen vid bygeln.';
  if(id===climb.source&&!trial&&S.k.liftVal)return '';
  if(id===climb.source&&!routeGoal)return S.k.liftVal?'Minnet finns kvar på krönet.':countHints(S.k.liftBits)+'/2 · Stanna vid signalerna på väg upp.';
  if(!trial)return '';
  if(id===shore.end)return 'Fortsätt mot Slalombacken.';
  if(id==='v9303_3')return 'Gå fram till liftstugan.';
  return '';
}
function hud(){setTimeout(checkNightDone,0);forgetCheck();
  clearSpots();const box=$('spots'),id=S.node;
  for(const ex of exitsOf(id)){
    const b=document.createElement('button');b.type='button';b.className='exit '+ex.rel;b.setAttribute('aria-label','Gå till '+ex.title);
    // dörrar: "Gå in" utifrån, "Gå ut" inifrån; långa namn kortas så att pilarnas namn inte går in i varandra
    const out=ex.door&&!INDOOR(W0.nodes[ex.to].zone)&&INDOOR(W0.nodes[id].zone),pre=out?'Gå ut · ':ex.door||ex.enter?'Gå in · ':'';
    const t=ex.title.length<=20?ex.title:ex.title.includes(' och ')?ex.title.split(' och ')[0]:ex.title.replace(/ i Mitt i City$/,'');
    b.innerHTML=`<i></i><span>${pre}${t}</span>`;
    b.addEventListener('click',e=>{e.stopPropagation();if(!dragged)go(ex);});box.append(b);exitEls.push([b,ex]);
  }
  guideMark();
  const spots=spotsAt(id),gl=hillGoal(id)||(trial&&trailDemo===shore&&id===shore.source?'Följ lyktorna längs stranden.':S.done?ACT.name+' är klar. Du går fritt i natten.':(GAS_GOAL(S)?.txt||GOALS[stage(S)]||'')),ge=$('goal');if(lastGoal!=null&&gl&&gl!==lastGoal){ge.classList.remove('new');void ge.offsetWidth;ge.classList.add('new');clearTimeout(goalT);goalT=setTimeout(()=>ge.classList.remove('new'),9000);}lastGoal=gl;setTimeout(whyCheck,0);ge.textContent=gl;goThereBtn();phoneBadge();checkSms();
  for(const sp of spots){if(sp.when&&!sp.when(S))continue;
    const b=document.createElement('button');b.type='button';b.className='spot'+(sp.key?' key':'')+(sp.cls?' '+sp.cls:'')+(S.seen[id+':'+sp.id]&&!sp.cls?' seen':'');b.setAttribute('aria-label',sp.label);
    const l=document.createElement('span');l.textContent=sp.label;b.append(l);
    // medan en film, drömmen eller en förflyttning pågår går punkterna inte att trycka på (ett tryck på ett klockslag öppnade annars en punkt på torget)
    b.addEventListener('click',e=>{e.stopPropagation();if(dragged||busy||filmOn||wk.on)return;S.seen[id+':'+sp.id]=1;save();useSpot(sp);});box.append(b);spotEls.push([b,sp]);
    setTimeout(()=>b.classList.add('on'),400+Math.random()*900);
  }
  placeSpots();drawMap();guideMark();declutter();setTimeout(checkFilm,1200);
}
// Den blå guiden (som i Sutherland i regn): pilen i bilden som leder mot målet lyser blått, så att du ser vart du ska utan kartan.
// Målet är platsen du valt på kartan, annars berättelsens nästa plats.
function useSpot(sp){DLG.ancNext={u:sp.x,v:sp.y};DLG.kickNext=sp.cls?'':sp.label;sp.act(S,api);setTimeout(()=>{DLG.ancNext=null;DLG.kickNext='';},0);}
function guideMark(){if(!INNER||!W0.map)return;const gid=routeGoal||(S.done?null:goalNode());
  for(const [b] of exitEls)b.classList.remove('guide');const ph=!S.done&&!routeGoal&&goalNode()==null&&!/^ett/.test(STEPS[stage(S)]?.id||'');$('btnPhone').classList.toggle('guide',ph);for(const [b] of spotEls)b.classList.remove('guide');
  // framme vid målet: punkten du ska trycka på lyser blått i stället för en pil
  if(gid&&gid===S.node&&(!routeGoal||routeGoal===S.node)){const active=STEPS[stage(S)],ks=spotEls.filter(([b,sp])=>active?.scene?sp.id===active.id:sp.key);(ks.length?ks:spotEls).forEach(([b])=>b.classList.add('guide'));
    // stående telefon: ligger punkten utanför bilden glider kameran dit av sig själv
    const g0=(ks.length?ks:spotEls)[0];if(g0){const r=homeRect(1.05,0),half=(1-r[2])/2;if(half>.01){const u=g0[1].x,vis=r[2]/2*.8;if(Math.abs(u-.5)>vis)cam.panT=Math.max(-1,Math.min(1,(u-.5)/half));}}
    return;}
  if(!gid||gid===S.node||!W0.nodes[gid])return;
  // riktningen får aldrig saknas: är målet bakom en låst dörr leder pilen fram till dörren, och där lyser dörren själv
  let p=routeTo(gid);
  if(!p){const d=STORY_NODES.find(x=>x.id===gid);if(d&&d.from){if(S.node===d.from){const h=exitEls.find(([,ex])=>ex.to===gid);if(h)h[0].classList.add('guide');return;}p=routeTo(d.from);}}
  if(!p||!p.length)return;const hit=exitEls.find(([,ex])=>ex.to===p[0]);if(hit)hit[0].classList.add('guide');}
// Tryck i bilden (som i Sutherland i regn): mot en pil eller en sidogata går du dit, mitt på gatan går du rakt fram. En ring visar var du tryckte.
function tapGo(x,y){
  const r=document.createElement('div');r.className='tapRing';r.style.left=x+'px';r.style.top=y+'px';document.body.append(r);setTimeout(()=>r.remove(),650);
  if(crossing&&canWalk()&&!crossing.uphill){crossing.finish=true;return;}
  if(busy){if(motion.classic&&walkV>0)runUntil=performance.now()+3500;goRel('ahead');return;}
  const xs=exitEls.filter(([,ex])=>ex.rel!=='back').map(([b,ex])=>{const q=b.getBoundingClientRect();return {ex,x:q.left+q.width/2,y:q.top+q.height/2};});
  const mid=x>W*.3&&x<W*.7&&y>H*.55,R=Math.max(90,W*.22);
  let best=null,bd=1e9;for(const p of xs){const d=Math.hypot(p.x-x,(p.y-y)*.7);if(d<bd){bd=d;best=p;}}
  if(best&&bd<R&&!(mid&&best.ex.rel!=='ahead')){go(best.ex);return;}
  if(y<H*.5)return;
  const rel=x<W*.3?'left':x>W*.7?'right':'ahead',c=xs.filter(p=>p.ex.rel===rel).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));
  if(c.length){go(c[0].ex);return;}goRel('ahead');}
// ---------- berättelsens saker: telefoner i snön, blad, telefoner som ringer ----------
const INDOOR=z=>z==='mall'||z==='ol'||z==='hotel';
function spotsAt(id){
  const z=W0.nodes[id].zone,out=[...(SPOTS[id]||[]),...(NODE_SPOTS[id]||[])];
  if(id===climb.end)out.push({id:'liften',label:'Telefonen',x:.48,y:.51,act:()=>ridge(!trial&&!!STEPS[stage(S)]?.scene?.hill)});
  if(!ride){
    const transport=resaSpots(id,S);
    const step=!S.done&&!GAS_GOAL(S)&&STEPS[stage(S)];
    if(step?.scene&&id===step.node&&S.night===step.night){
      // Båda frivilliga scenerna vid samma fönster återkommer efter ledtråden.
      if(step.id==="spar_kung_ost"){
        for(let i=out.length-1;i>=0;i--)if(out[i].label==="Skyltdockorna")out.splice(i,1);
      }
      const idx=transport.findIndex(x=>x.id==='resa-'+step.scene.ride?.kind);
      if(step.scene.hill){
        out.unshift({id:step.id,key:true,label:'Liften',x:.36,y:.68,act:()=>{
          const exit=exitsOf(id).find(e=>e.to===climb.end);
          if(!busy&&exit&&S.node===id&&!step.done(S))travel(exit);
        }});
      }else out.unshift(sceneSpot(step,idx<0?null:transport.splice(idx,1)[0]));
    }
    out.push(...transport);
  }
  if(INNER&&!trial&&(S.night>=2||S.done)){
    const letter=sideSpot(S,id);
    if(letter)out.push(letter);
  }
  for(const p of POSTS)if(p.node===id&&!S.posts[p.id])out.push({id:'post-'+p.id,x:p.x,y:p.y,cls:'post',label:INDOOR(z)?'En telefon på golvet':'En telefon i snön',act:()=>readPost(p)});
  for(const p of PAGES)if(p.node===id&&!S.pages[p.id])out.push({id:'page-'+p.id,x:p.x,y:p.y,cls:'page',label:'En efterlysning',act:()=>readPage(p)});
  if(S.pend!=null&&RINGERS[id]){const r=RINGERS[id];out.push({id:'ring',x:r.x,y:r.y,cls:'ring',label:r.label+' sprakar',act:()=>answerCall()});}
  return out;
}
const nPosts=()=>Object.keys(S.posts).length,nPages=()=>Object.keys(S.pages).length;
function postHtml(p){return `<span class="feed${p.me?' me':''}"><b>${p.who}</b> · ${p.t}</span>\n${p.txt}`;}
function readPost(p){S.posts[p.id]=1;save();AUDIO.play('buzz');
  const av=(p.who.replace(/^@/,'')[0]||'?').toUpperCase();
  showCard('',{beats:[{kind:'nar',html:'Skärmen är sprucken men lyser fortfarande. Det sista som skrevs:'},{kind:'post',html:`<span class="ph${p.me?' me':''}"><span class="sb"><i>00:13</i><i>Inget nätverk</i><i>3 %</i></span><span class="hd"><i class="av">${av}</i><b>${p.who}</b><small>${p.t}</small></span><span class="tx">${p.txt}</span>${p.me?'<span class="lk">♥ 13</span>':''}</span>`},...(p.me?[{kind:'nar',html:'Kontot är <em>ditt</em>. Du har inte skrivit det. Inlägget har tretton gilla-markeringar.'}]:[])]});
  toast(`Flödet ${nPosts()}/${POSTS.length}`);phoneBadge();}
function readPage(p){S.pages[p.id]=1;save();AUDIO.play('page');
  showCard('',{beats:[{kind:'nar',html:`En efterlysning som har blåst ner från en lyktstolpe. Ansiktet på fotot är bortskrapat${p.d==='I natt'?', nästan':''}.`},{kind:'page',html:`<span class="pg"><b>Efterlyst</b><small>${p.d}</small><span class="pt">${p.txt.replace(/\n/g,'<br>')}</span></span>`}]});toast(`Efterlysningar ${nPages()}/${PAGES.length}`);phoneBadge();}
// VMA: en radio eller högtalare i bilden sprakar till om platsen har en, annars tjuter telefonen i fickan. Man måste själv lyssna.
let ringT=0;
// Meddelanden som hör till ett steg kommer när det steget börjar (aldrig före, aldrig efter). Har steget redan passerats kommer det inte alls.
function stepGate(x){if(!x.step)return 0;const i=STEPS.findIndex(s=>s.id===x.step);if(i<0)return 0;const c=stage(S);return c<i?-1:c>i?2:1;}
function dueCall(){if(S.done)return null;for(const [id,c] of Object.entries(CALLS)){if(c.night!==S.night||S.calls[id]||(c.when&&!c.when(S)))continue;const g=stepGate(c);
  if(g===-1)continue;if(g===2){S.calls[id]=1;try{c.fx?.(S);}catch{}continue;}
  if(g===1?(!c.atNode||S.node===c.atNode||S.t>=c.at):(S.t>=c.at||(c.atNode&&S.node===c.atNode)))return id;}return null;}
function checkCall(){if((STEG2&&!INNER)||!W0||busy||!$('card').hidden||S.pend!=null)return;const c=dueCall();if(c==null)return;S.pend=c;save();startRing();}
function startRing(){clearInterval(ringT);let first=true;
  const tick=()=>{if(S.pend==null){clearInterval(ringT);$('btnPhone').classList.remove('ringing');return;}if(busy)return;
    const r=RINGERS[S.node];AUDIO.play(r?'static':'vma');if(first){toast(r?r.label+' sprakar till':'Telefonen tjuter: VIKTIGT MEDDELANDE');first=false;}};
  $('btnPhone').classList.add('ringing');if(!busy)hud();tick();ringT=setInterval(tick,4200);}
function answerCall(){const c=S.pend;if(c==null)return;S.pend=null;S.calls[c]=1;S.log.push(c);CALLS[c]?.fx?.(S);note('VMA: '+plainOf(CALLS[c]?.txt||'').slice(0,60)+' …');save();clearInterval(ringT);$('btnPhone').classList.remove('ringing');AUDIO.play('tick');
  const r=RINGERS[S.node];if(!busy)hud();AUDIO.play('siren');showCard('',{beats:[{kind:'nar',html:r?'Du vrider upp ljudet. Först tjuter Hesa Fredrik, långt bort. Sedan en röst.':'Skärmen lyser rött: <em>VMA</em>. Ingen avsändare.'},...beatsOf(CALLS[c].txt,'vma').filter(b=>!/^VIKTIGT MEDDELANDE TILL ALLMÄNHETEN\.?$/.test(plainOf(b.html)))]});}
function phoneBadge(){const b=$('btnPhone');
  const fresh=INNER&&!trial&&available(S,ELLEN).some(f=>!solved(S.k,f));
  b.classList.toggle('fresh',!!fresh);
  b.setAttribute('aria-label',fresh?'Telefonen, nya bildspår':'Telefonen');
  b.title=fresh?'Telefonen · nya bildspår':'Telefonen (T)';if(b)b.querySelector('small').textContent=POSTS.length?`${nPosts()}/${POSTS.length}`:'';}
// Telefonen: mål, samtal, flödet och bladen
function openPhone(){
  $('phone').classList.remove('lightbox');
  $('phone').scrollTop=0;
  const page=INNER&&!S.done?chapter(S,ELLEN):null;
  const journal=page?'<p class="question"><b>'+page.title+'</b><br>'+page.question+'</p>':'';
  const st=stage(S),calls=S.log.filter(c=>CALLS[c]).map((c,i)=>`<details><summary>VMA · natt ${CALLS[c].night}, ${clock(CALLS[c].at)}</summary><p>${CALLS[c].txt.replace(/\n/g,'<br>')}</p></details>`).join('')||'<p class="none">Inga meddelanden än.</p>';
  const posts=POSTS.filter(p=>S.posts[p.id]).map(p=>`<p>${postHtml(p).replace(/\n/g,'<br>')}</p>`).join('')||'<p class="none">Telefonerna ligger kvar där folk tappade dem. Leta i snön.</p>';
  const pages=PAGES.filter(p=>S.pages[p.id]).map(p=>`<details><summary>${p.d}</summary><p><em>${p.txt.replace(/\n/g,'<br>')}</em></p></details>`).join('')||'<p class="none">Inga efterlysningar än. De sitter på lyktstolparna, eller ligger i snön.</p>';
  let rad='';try{if(ROLE.id!=='ellen'){const r=localStorage.getItem(storageKey('rad'));if(r)rad='<p class="note"><small>Inte din handstil</small><em>'+r.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</em></p>';}}catch{}
  const notes=rad+(S.notes||[]).slice().reverse().map(n=>`<p class="note"><small>Natt ${n.n} · ${clock(n.t)}</small>${n.txt}</p>`).join('')||'<p class="none">Det du ser i natt skrivs upp här, med klockslag.</p>';
  const photos=(S.k.fraga||S.k.krypta)?`<h3>Bilder · gamla foton</h3><p class="phBtns photos"><button type="button" data-act="photo" data-i="1"><img src="img/foto1_m.jpg" alt=""></button><button type="button" data-act="photo" data-i="2"><img src="img/foto2_m.jpg" alt=""></button>${S.k.krypta?'<button type="button" data-act="photo" data-i="3"><img src="img/foto3_m.jpg" alt=""></button>':''}</p>`:'';
  const sms=Object.keys(S.sms||{}).map(k=>`<p class="sms"><small>${S.sms[k].from}</small>${S.sms[k].t}</p>`).join('');
  const when=S.at?new Date(S.at).toLocaleTimeString('sv-SE',{hour:'2-digit',minute:'2-digit'}):'';
  const saveBox=`<h3>Sparat spel</h3><p class="none">Sparas automatiskt i den här webbläsaren${when?', senast kl. '+when:''}. En sparkod flyttar spelet till en annan telefon eller webbläsare, eller räddar det om webbläsaren rensar.</p><p class="phBtns"><button type="button" data-act="copy">Kopiera sparkod</button><button type="button" data-act="use">Använd sparkod</button>${S.done?'<button type="button" data-act="end">Se slutet igen</button>':''}<button type="button" data-act="again">Börja om</button></p>`;
  $('phoneBody').innerHTML=`<h3>${S.done?ACT.name:'Natt '+S.night+' av '+NIGHTS+' · '+clock(S.t)}</h3><p>${S.done?'Natten är slut.':GAS_GOAL(S)?.txt||GOALS[st]||''}</p>${INNER&&!trial?album(S,ELLEN):''}${journal}${INNER&&!trial&&(S.night>=2||S.done)?sidePhone(S.k):''}${INNER&&trace(S.k)?'<p class="note"><small>Utan avsändare · natt 12</small>'+trace(S.k)+'</p>':''}${ELLEN?busPages(S.k):''}${INNER?archive(S):''}${photos}${sms?'<h3>Meddelanden</h3>'+sms:''}<h3>Anteckningar</h3>${notes}${Object.keys(CALLS).length?'<h3>'+(ROLE.callsTitle||'VMA')+'</h3>'+calls:''}${POSTS.length?'<h3>Flödet · '+nPosts()+'/'+POSTS.length+'</h3>'+posts:''}<h3>Efterlysningar · ${nPages()}/${PAGES.length}</h3>${pages}${saveBox}`;
  $('phone').hidden=false;
}
$('btnPhone').addEventListener('click',()=>{if(S.pend!=null&&!busy)answerCall();else openPhone();});
$('phoneClose').addEventListener('click',()=>{$('phone').hidden=true;});
$('phoneBody').addEventListener('click',e=>{const a=e.target.closest('button[data-act]')?.dataset.act;if(!a)return;
  if(a==='bild'&&INNER&&!trial){
    inspect({phone:$('phone'),body:$('phoneBody'),state:()=>S,ellen:ELLEN,
      id:e.target.closest('button').dataset.frame,other:otherChoices,
      commit(){save();phoneBadge();AUDIO.play('page');},
      back(id){
        openPhone();
        const entry=$('phoneBody').querySelector('[data-frame="'+id+'"]');
        if(entry){entry.closest('details').open=true;entry.focus();}
      }});
    return;
  }
  if(a==='brev'){
    const next=nextLetter(S.k,Number(e.target.closest('button').dataset.i));
    if(!next||busy||crossing||routeGoal||gasOn(S)){toast('Avsluta den pågående resan eller uppgiften först.');return}
    $('phone').hidden=true;
    if(next[0]===S.node){hud();toast('Välj Brevet här.')}else startRoute(next[0]);
    return;
  }
  if(a==='copy')copyCode();else if(a==='use')useCode();else if(a==='end'){roam=false;showEnd();}else if(a==='again')$('btnAgain').click();else if(a==='photo')showPhoto(+e.target.closest('button').dataset.i);});
function showPhoto(i){$('phone').hidden=true;
  if(i===1&&!S.k.sang){S.k.sang=1;note('Gammalt foto: källarväggen 1999. En klocka med tretton streck, XIII');save();}
  showCard('',{beats:[{kind:'page',html:`<span class="pg photo"><img src="img/foto${i}_m.jpg" alt=""></span>`},{kind:'nar',html:i===3?'Fotot från rocken i kryptan. Blixt, nattsvart bakgrund. Du, sex år, på bänken på Stora Torget, bakifrån. En pappmugg som ångar. Vid kanten en vuxens rockfåll.<br><br>På baksidan, med blyerts: <em>Räkna inte. Jag räknar.</em>':i===1?'Ett inskannat foto med gulnade kanter. Källarväggen hemma på Älvgatan, 1999.<br><br>En klocka ritad med krita av en barnhand. Tretton streck. Bredvid den en lång, smal figur med för långa armar och inget ansikte. Längst ner, darrigt: <em>XIII</em>.<br><br>Du minns inte att du ritade den. Du minns bara att du var tvungen.'+(S.k.fraga?'<br><br><span class="help">Det här är svaret på Ellens fråga. Skriv det i köksfönstrets imma: XIII.</span>':''):'Ett suddigt foto från samma vinter. Ett barn i pyjamas står längst bort i den mörka hallen, med ansiktet mot väggen. Det är du.<br><br>På baksidan, med en vuxens handstil, blyerts, nästan bortsuddad: <em>Robin säger att någon står där och räknar.</em>'}]});hud();}
// Ekon: den riktiga staden som läcker igenom
// Ljud beskrivs aldrig i text: ljudet får tala för sig självt. say() visar ingenting.
let echoT=0;function say(txt){return;if(!$('end').hidden)return;const e=$('echo');e.textContent=txt;e.classList.add('in');clearTimeout(echoT);echoT=setTimeout(()=>e.classList.remove('in'),5200);}
AUDIO.onSay=t=>{if(!busy)say(t);};
function echo(){const z=W0.nodes[S.node].zone,list=ECHOES[z];if(!list)return false;const [snd]=list[Math.floor(Math.random()*list.length)];AUDIO.play(snd);return true;}

// iPhonens säkra marginaler (skåran och de rundade hörnen i liggande läge): pilarna får aldrig hamna där under
const SAFE={l:0,r:0,t:0,b:0};
function readSafe(){const p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);const c=getComputedStyle(p);
  SAFE.t=parseFloat(c.paddingTop)||0;SAFE.r=parseFloat(c.paddingRight)||0;SAFE.b=parseFloat(c.paddingBottom)||0;SAFE.l=parseFloat(c.paddingLeft)||0;p.remove();}
readSafe();addEventListener('resize',()=>setTimeout(()=>{readSafe();if(!busy){placeSpots();declutter();}},250));addEventListener('orientationchange',()=>setTimeout(()=>{readSafe();if(!busy)placeSpots();},400));
// Inget får ligga på varandra: pilar, deras namn, de gyllene punkterna och deras namn, kartan och texten uppe till vänster.
// Punkterna sitter fast i bilden (de pekar på något). Pilarna flyttas till närmaste lediga ställe; en punkts namn flyttas upp eller göms.
let miniBounds=null;
function declutter(){if(busy)return;
  // stående telefon: kartan ligger under texten och knappen uppe till vänster, aldrig ovanpå
  {const mb=$('mapBox');if(mb){if(W<=640&&H>W){const pr=$('place').getBoundingClientRect();mb.style.top=Math.round(pr.bottom+10)+'px';}else mb.style.top='';}}
  for(const [b] of exitEls){b._dx=0;b._dy=0;}for(const [b] of spotEls){b.classList.remove('lblUp','noLbl');b._dx=0;b._dy=0;}placeSpots();
  const R=e=>{if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).display!=='none'?{l:r.left,t:r.top,r:r.right,b:r.bottom}:null;};
  const uni=(a,b)=>!a?b:!b?a:{l:Math.min(a.l,b.l),t:Math.min(a.t,b.t),r:Math.max(a.r,b.r),b:Math.max(a.b,b.b)};
  const hit=(a,b,m=4)=>a&&b&&a.l<b.r+m&&b.l<a.r+m&&a.t<b.b+m&&b.t<a.b+m;
  const shift=(a,dx,dy)=>({l:a.l+dx,r:a.r+dx,t:a.t+dy,b:a.b+dy});
  const x0=SAFE.l+8,x1=W-SAFE.r-8,y0=SAFE.t+8,y1=H-SAFE.b-8,inScr=a=>a.l>=x0&&a.r<=x1&&a.t>=y0&&a.b<=y1;
  miniBounds=R($('mapBox'));
  const fixed=[R($('place')),R($('hudBtns')),miniBounds,R($('nextPad')),R($('nextOpen')),R($('routeBar'))].filter(Boolean);
  const vis=e=>{const s=e&&getComputedStyle(e);return !!s&&s.display!=='none';};
  const spotBox=b=>{const d=b.getBoundingClientRect(),c={l:d.left+8,t:d.top+8,r:d.right-8,b:d.bottom-8};const sp=b.querySelector('span');return {dot:c,lbl:sp&&vis(sp)?R(sp):null};};
  // en punkt under texten uppe till vänster eller under kartan flyttas precis så mycket att den syns
  for(const [sb] of spotEls){if(sb.hidden)continue;const d=spotBox(sb).dot;for(const f of fixed){if(!hit(d,f,6))continue;
    const mv=[[0,f.b+8-d.t],[0,f.t-8-d.b],[f.r+8-d.l,0],[f.l-8-d.r,0]].sort((p,q)=>Math.hypot(...p)-Math.hypot(...q));
    const m=mv.find(([dx,dy])=>inScr(shift(d,dx,dy))&&!fixed.some(g=>hit(shift(d,dx,dy),g,6)))||mv[0];sb._dx=m[0];sb._dy=m[1];break;}}
  placeSpots();
  const spots=spotEls.filter(([b])=>!b.hidden).map(([b])=>({b,...spotBox(b)}));
  const exBox=b=>uni(R(b.querySelector('i')),vis(b.querySelector('span'))?R(b.querySelector('span')):null);
  const placed=[];
  // först pilarna, i ordning: den blå (vägen mot målet) får stå kvar där den är
  const order=exitEls.slice().sort((a,b)=>(b[0].classList.contains('guide')?1:0)-(a[0].classList.contains('guide')?1:0));
  for(const [b] of order){let a=exBox(b);if(!a)continue;
    const others=()=>[...fixed,...placed,...spots.map(s=>s.dot),...spots.map(s=>s.lbl).filter(Boolean)];
    if(others().some(o=>hit(a,o))){const w=a.r-a.l,h=a.b-a.t,cands=[];
      for(let s=1;s<=6;s++)for(const [dx,dy] of [[0,s*(h*.5+6)],[0,-s*(h*.5+6)],[s*(w*.35+8),0],[-s*(w*.35+8),0],[s*(w*.3+6),s*(h*.4+6)],[-s*(w*.3+6),s*(h*.4+6)],[s*(w*.3+6),-s*(h*.4+6)],[-s*(w*.3+6),-s*(h*.4+6)]])cands.push([dx,dy]);
      const ok=cands.find(([dx,dy])=>{const a2=shift(a,dx,dy);return inScr(a2)&&!others().some(o=>hit(a2,o));});
      if(ok){b._dx=ok[0];b._dy=ok[1];a=shift(a,ok[0],ok[1]);}}
    placed.push(a);}
  placeSpots();
  // sedan punkternas namn: krockar namnet med en pil, kartan eller ett annat namn läggs det ovanför punkten, annars göms det tills du trycker
  const taken=[...fixed,...placed,...spots.map(s=>s.dot)];
  for(const s of spots){if(!s.lbl)continue;if(!taken.some(o=>hit(s.lbl,o))){taken.push(s.lbl);continue;}
    s.b.classList.add('lblUp');const up=R(s.b.querySelector('span'));if(up&&!taken.some(o=>hit(up,o))){taken.push(up);continue;}
    s.b.classList.remove('lblUp');s.b.classList.add('noLbl');}
  declSig=layoutSig;
}
function placeSpots(){
  // datorläget: knapparna och texterna är större (UI), så den säkra ytan krymper lika mycket; överst aldrig under rubriken och målet
  const short=H<500,x0=SAFE.l+38*UI,x1=W-SAFE.r-38*UI,y1=H-SAFE.b-(short?110:140)*UI;
  let y0=SAFE.t+(short?70:90)*UI;if(UI>1){const pr=$('place').getBoundingClientRect();if(pr.height)y0=Math.max(y0,pr.bottom+34*UI);}
  // 1) läge i bilden, inom skärmens säkra yta  2) på skärmen: pilar som hamnar på varandra flyttas isär (sidopilar i höjdled, fram/bak i sidled)
  const P=exitEls.map(([b,ex])=>{let [x,y]=toScreen(ex.u,ex.v);return {b,ex,x:Math.min(x1,Math.max(x0,x)),y:Math.min(y1,Math.max(y0,y))};});
  for(let i=0;i<P.length;i++)for(let k=0;k<6;k++){const p=P[i],hit=P.slice(0,i).find(q=>Math.abs(q.x-p.x)<(p.ex.rel==='left'||p.ex.rel==='right'?70:150)&&Math.abs(q.y-p.y)<62);if(!hit)break;
    if(p.ex.rel==='left'||p.ex.rel==='right'){p.y=p.y-hit.y>=0?hit.y+66:hit.y-66;if(p.y>y1)p.y=hit.y-66;if(p.y<y0)p.y=hit.y+66;}
    else{const nR=P.filter(q=>q.ex.rel==='right').length,nL=P.filter(q=>q.ex.rel==='left').length;let dir=nR>nL?-1:nL>nR?1:(p.x>=hit.x?1:-1);p.x=Math.min(x1,Math.max(x0,hit.x+dir*160));if(Math.abs(p.x-hit.x)<150){dir=-dir;p.x=Math.min(x1,Math.max(x0,hit.x+dir*160));}p.side=dir;}}
  if(layer.A.img==='torget'&&gestOn()){const n=Math.min(3,S.f.gst||0),gx=toScreen(.504,.6)[0],hw=Math.max(60*UI,(toScreen(.504+(GFEET[n]-.5)*.07,.6)[0]-gx)+46*UI),gy=toScreen(.504,.47)[1];
    for(const p of P)if(Math.abs(p.x-gx)<hw&&p.y>gy){p.x=Math.max(x0,gx-hw-34*UI);const hit=P.find(q=>q!==p&&Math.abs(q.x-p.x)<70&&Math.abs(q.y-p.y)<62);if(hit)p.y=Math.min(y1,hit.y+66);}}
  for(const {b,x,y,side} of P){b.classList.toggle('edgeL',x<x0+100||side===1);b.classList.toggle('edgeR',x>x1-100||side===-1);b.style.transform=`translate(${(x+(b._dx||0)).toFixed(1)}px,${(y+(b._dy||0)).toFixed(1)}px)${SCL()}`;}
  let sig=W+'x'+H+':'+$('place').offsetHeight;for(const {x,y} of P)sig+=','+Math.round(x/3)+':'+Math.round(y/3);
  // det du kan röra vid: ligger det strax utanför skärmkanten (bilden är beskuren) flyttas punkten in, så att den alltid går att trycka på
  const sx0=SAFE.l+30*UI,sx1=W-SAFE.r-30*UI,sy1=H-SAFE.b-70*UI;
  for(const [b,sp] of spotEls){const [rx,ry]=toScreen(sp.x,sp.y),far=rx<-W*.3||rx>W*1.3||ry<-H*.3||ry>H*1.3;
    const x=far?rx:Math.min(sx1,Math.max(sx0,rx)),y=far?ry:Math.min(sy1,Math.max(SAFE.t+30*UI,ry));
    // Vid kamerarörelse kan punkten glida under kartan mellan två layoutberäkningar.
    // Skydda hela tryckytan utan DOM-läsning per bildruta.
    let px=x+(b._dx||0);
    const py=y+(b._dy||0),r=24*UI;
    if(sp.key&&miniBounds&&px>miniBounds.l-r&&px<miniBounds.r+r&&py>miniBounds.t-r&&py<miniBounds.b+r){
      px=Math.min(sx1,miniBounds.r+r+2);
    }
    sig+=';'+Math.round(x/3)+':'+Math.round(y/3)+(b.hidden?'h':'');b.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px)${SCL()}`;b.hidden=far;}
  if(sig!==layoutSig){layoutSig=sig;layoutT=performance.now();}
}
// Bilden glider, zoomar eller byter storlek efter att pilarna sorterats isär: när den stått still en stund sorteras de om, så att inget hamnar på varandra.
let layoutSig='',layoutT=0,declSig='';
function redeclutter(){if(busy||declSig===layoutSig||performance.now()-layoutT<280)return;declutter();}
// Raka gator: ett steg framåt hoppar över en mellanpunkt där inget finns (ingen korsning, inget att röra vid), så att ett steg blir ungefär 50 meter i stället för 25.
const rawFwd=(id,to)=>{const n=W0.nodes[id];return n&&n.exits.find(e=>e.to===to&&!e.rel&&!e.paths&&!e.turn);};
function plainStreet(id){const n=W0.nodes[id];if(!INNER||!n||!/^v\d/.test(id)||n.zone!=='gata'||id===HOME)return null;
  const fw=n.exits.filter(e=>!e.rel&&!e.paths&&!e.turn&&W0.nodes[e.to]);if(fw.length!==1)return null;
  if(spotsAt(id).length)return null;
  if(GOAL_NODE.includes(id)||STORY_NODES.some(d=>d.from===id)||id===routeGoal)return null;return fw[0].to;}
// Den blå pilen: följer du den går du förbi korsningar som inte leder mot målet och stannar där vägen svänger,
// vid en plats, något att röra vid eller efter högst åtta bilder (som Street View: ett tryck längre bort på gatan).
function guideHop(ex){if(!INNER||route.length||routeGoal||ex.rel!=='ahead'||!rawFwd(S.node,ex.to))return null;
  const gid=S.done?null:goalNode();if(!gid||gid===S.node)return null;const p=routeTo(gid);if(!p||p[0]!==ex.to)return null;
  const N=W0.nodes,ang=(p,q)=>{const A=N[p].cam,B=N[q].cam;return Math.atan2(B.z-A.z,B.x-A.x);},df=(x,y)=>{let d=Math.abs(x-y);return d>Math.PI?2*Math.PI-d:d;};
  const open=id=>{const n=N[id];return n&&/^v\d/.test(id)&&n.zone==='gata'&&id!==HOME&&!spotsAt(id).length&&!GOAL_NODE.includes(id)&&!STORY_NODES.some(d=>d.from===id);};
  const d0=ang(S.node,ex.to);let prev=S.node,cur=ex.to;
  for(let i=1;i<p.length&&i<=8;i++){const nx=p[i];if(!open(cur)||!N[nx]||!/^v\d/.test(nx)||!rawFwd(cur,nx))break;
    if(df(ang(prev,cur),ang(cur,nx))>.45||df(d0,ang(cur,nx))>.7)break;prev=cur;cur=nx;}
  if(cur===ex.to)return null;const e2=exitsOf(S.node).find(x=>x.to===ex.to);return {...(e2||ex),to:cur};}
function skipAhead(ex){if(!INNER||ex.rel!=='ahead'||!rawFwd(S.node,ex.to))return ex;
  if(!motion.classic&&(trailAt()?.end===ex.to||middleView(S.node,ex.to)||flagged(S.node,ex.to)))return ex;
  {const g=guideHop(ex);if(g)return g;}
  // upp till två tomma mellanpunkter i rad, så länge gatan går rakt (ett steg blir högst ungefär 75 meter)
  let prev=S.node,cur=ex.to;const ang=(p,q)=>{const A=W0.nodes[p].cam,B=W0.nodes[q].cam;return Math.atan2(B.z-A.z,B.x-A.x);};const d0=ang(prev,cur);
  // sidovägar från punkten som hoppas över måste gå att nå från där man står eller där man landar
  const side=(id,a,b)=>W0.nodes[id].exits.filter(e=>e.rel&&e.rel!=='back').every(e=>[a,b].some(x=>x===e.to||W0.nodes[x].exits.some(f=>f.to===e.to)));
  for(let k=0;k<2;k++){const nx=plainStreet(cur);if(!nx||!rawFwd(cur,nx)||!side(cur,S.node,nx))break;let dd=Math.abs(d0-ang(cur,nx));if(dd>Math.PI)dd=2*Math.PI-dd;if(dd>.5)break;
    if(route.length){if(route[0]!==nx)break;route.shift();}prev=cur;cur=nx;}
  if(cur===ex.to)return ex;const e2=exitsOf(S.node).find(x=>x.to===ex.to);return {...(e2||ex),to:cur};}
// Standard för resor (natt 2 och framåt): den blå pilen är en resa, inte ett steg. Ett tryck tar dig längs vägen till nästa mål i ett svep
// med glimtar av gatorna du passerar. Högst två tryck mellan två mål, aldrig fem till åtta korta hopp med svängar fram och tillbaka.
const JOUR_MAX=14;let jourHalf=null;
function guideJourney(ex){if(!INNER||S.done||nightEnding||route.length||routeGoal||S.night<2)return false;
  const gid=goalNode();if(!gid||gid===S.node||!W0.nodes[gid])return false;const p=routeTo(gid);if(!p||p.length<3||p[0]!==ex.to)return false;
  // högst ett stopp halvvägs per mål: andra trycket går ända fram, hur lång vägen än är
  let tgt=gid;if(p.length>JOUR_MAX&&jourHalf!==gid){jourHalf=gid;const half=p.slice(0,Math.ceil(p.length/2)+1).filter(id=>/^v\d/.test(id)&&W0.nodes[id].zone==='gata');if(half.length)tgt=half[half.length-1];}
  return startRoute(tgt);}
function go(ex,shortStep=false,one=false){if(ex.needs&&!ex.needs(S)){showCard(ex.locked||'Det går inte. Inte än.');return;}if(one){
    // Välj samma målresa som den blå pilen endast vid ett aktivt vägval.
    // Provgator, fri gång och automatiska försteg ska alltid ta en bild.
    if(!trial&&!roam&&motion.followGoal&&!routeGoal&&guideJourney(ex))return;
    travel(ex);return;
  }if(shortStep){travel(ex,true);return;}if(guideJourney(ex))return;travel(skipAhead(ex));}
let queued=null,route=[],routeGoal=null,pendingPick=null,preSky=null;
// Bästa vägen till target längs gatorna (Dijkstra). Ett steg kostar 1. Att gå igenom en av berättelsens platser på vägen
// kostar mycket, så vägen går förbi dem på gatan i stället (de spelas bara upp när du går dit). null om target inte går att nå.
function routeTo(target,from=S.node){const N=W0.nodes,dist={[from]:0},prev={},done=new Set(),open=[from];
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(dist[open[i]]<dist[open[bi]])bi=i;const id=open.splice(bi,1)[0];if(done.has(id))continue;done.add(id);if(id===target)break;
    const pass=id!==from&&!/^v\d/.test(id)?40:0;
    for(const e of N[id].exits){if((e.needs&&!e.needs(S))||done.has(e.to)||!N[e.to])continue;const c=dist[id]+1+pass+(e.rev||e.flip?.4:0)+(e.turn?.2:0);
      if(!(e.to in dist)||c<dist[e.to]){dist[e.to]=c;prev[e.to]=id;open.push(e.to);}}}
  if(!(target in dist))return null;const p=[];for(let id=target;id!==from;id=prev[id])p.unshift(id);p.cost=dist[target];return p;}
function startRoute(target,o={}){if(crossing)return false;resetWalk();preSky=null;const p=routeTo(target);if(!p){toast('Dit hittar du ingen väg härifrån');return false;}if(!p.length){toast('Du är redan här');return false;}
  route=p;routeGoal=target;toast('Går till '+W0.nodes[target].title);p.slice(0,4).forEach(id=>preload(nodeImg(id)));routeBar();
  const e=exitsOf(S.node).find(x=>x.to===route[0])||W0.nodes[S.node].exits.find(x=>x.fly&&x.to===route[0]);if(!e){route=[];routeGoal=null;routeBar();toast('Dit hittar du ingen väg härifrån');return false;}
  // längre vägar blir en resa i ett svep (som i Sutherland i regn); ett eller två steg går du som vanligt
  // riktigt långa vägar: kameran lyfter och flyger över staden i stället (skyFly)
  // långa resor: först ett par riktiga steg ut på gatan (två på dator, ett på mobilen), sedan lyfter kameran. Inga fler tryck.
  const skyOK=!/[?&]nosky\b/.test(location.search),pre=DESK?2:1;
  // områden utanför gatunätet (Mariebergsskogen, Inre hamn, Skutberget): går vägen genom en flyglänk flyger man alltid
  const flyP=p.some((id,i)=>W0.nodes[i?p[i-1]:S.node].exits.some(x=>x.fly&&x.to===id));
  if(INNER&&flyP&&!INDOOR(W0.nodes[S.node].zone)){route=[];go({u:.5,v:.55,...e,to:target,rel:'ahead',jour:{path:p,gl:[],sky:true},door:0,enter:0,turn:0,rev:0,flip:0,paths:null,path:null,needs:null});return true;}
  if(INNER&&!o.sky&&skyOK&&p.length>=SKY_MIN&&!INDOOR(W0.nodes[S.node].zone)&&p.slice(0,pre).every(id=>/^v\d/.test(id)&&/^(inner|kedja)\//.test(nodeImg(id)))){preSky={g:target,n:pre};route.shift();go(e,false,true);return true;}
  if(INNER&&p.length>=3&&!INDOOR(W0.nodes[S.node].zone)){const grov=matchMedia('(pointer:coarse)').matches,gl=glimpses(p,p.length>=9?(grov?4:5):(grov?2:3));route=[];
    go({...e,to:target,rel:'ahead',jour:{path:p,gl,sky:(o.sky||p.length>=SKY_MIN)&&skyOK},door:0,enter:0,turn:0,rev:0,flip:0,paths:null,path:null,needs:null});return true;}
  route.shift();go(e);return true;}
// glimtarna på en resa: första bilden på varje ny gata du svänger in på (med gatans namn), högst max stycken jämnt fördelade
function glimpses(p,max){const N=W0.nodes,mid=p.slice(0,-1).filter(id=>/^v\d/.test(id)&&/^(inner|kedja)\//.test(nodeImg(id)));if(!mid.length)return [];
  let pick=[],t=N[S.node].title;for(const id of mid){if(N[id].title!==t){pick.push(id);t=N[id].title;}}
  if(N[p[p.length-1]].title===t&&pick.length&&pick[pick.length-1]===mid[mid.length-1]&&pick.length>1)pick.pop();
  if(!pick.length)pick=[mid[Math.floor(mid.length/2)]];
  if(pick.length>max){const k=[];for(let i=0;i<max;i++)k.push(pick[Math.round(i*(pick.length-1)/(max-1||1))]);pick=[...new Set(k)];}
  return pick;}

// ---------- resan över staden (som när GTA byter person) ----------
// Kameran tittar upp och lyfter ur gatan, rycker uppåt i två steg tills hela vägen syns i natten under dig (gatorna glöder, lyktorna lyser),
// glider längs vägen medan en blå linje ritas fram, och dyker ner i två ryck på målet, där bilden tar över. Inläsningen av målet döljs av flygningen.
// Stanna: kameran dyker ner där linjen är just då.
const SKY_MIN=20;
let skyC=null,skyG=null,lamps=null;
function skyInit(){if(skyC)return;skyC=document.createElement('canvas');skyC.id='sky';skyC.hidden=true;fx.before(skyC);skyG=skyC.getContext('2d');
  const st=document.createElement('style');st.textContent='#sky{left:-35vw!important;top:-60vh!important;width:170vw!important;height:220vh!important;right:auto!important;bottom:auto!important;pointer-events:none;transform-origin:50% 50%;will-change:transform,opacity}body.sky #mapBox,body.sky #spots,body.sky #goal{visibility:hidden}';document.head.append(st);}
// lyktorna längs gatorna: på samma ställen varje gång
function lampsOf(){if(lamps)return lamps;lamps=[];for(const st of W0.map.streets){if(st[5])continue;const dx=st[2]-st[0],dz=st[3]-st[1],len=Math.hypot(dx,dz)||1,n=Math.floor(len/18),nx=-dz/len,nz=dx/len;
  for(let i=0;i<=n;i++){const k=n?i/n:.5,h=Math.abs(Math.sin(st[0]*12.9898+st[1]*78.233+i*37.7)),side=(i%2?1:-1)*(5+h*6);lamps.push([st[0]+dx*k+nx*side,st[1]+dz*k+nz*side,h]);}}return lamps;}
function along(pts,cum,d){const L=cum[cum.length-1];d=clamp(d,0,L);let i=1;while(i<cum.length-1&&cum[i]<d)i++;const a=pts[i-1],b=pts[i],k=(d-cum[i-1])/((cum[i]-cum[i-1])||1);return [lerp(a[0],b[0],k),lerp(a[1],b[1],k),k<.5?i-1:i];}
function drawSky(cx,cz,R,rt,t){
  const g=skyG,w=skyC.width,h=skyC.height,s=w/(2*R),P=(x,z)=>[w/2+(x-cx)*s,h/2+(z-cz)*s],M=W0.map,u=w/900;
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  const bg=g.createRadialGradient(w/2,h*.55,0,w/2,h*.55,Math.max(w,h)*.75);bg.addColorStop(0,'#101b26');bg.addColorStop(.6,'#070c12');bg.addColorStop(1,'#020405');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.lineCap='round';g.globalCompositeOperation='lighter';
  const lines=(water,wd,col)=>{g.lineWidth=Math.max(.8*u,wd*s);g.strokeStyle=col;g.beginPath();for(const st of M.streets){if(!!st[5]!==water)continue;const [ax,ay]=P(st[0],st[1]),[bx,by]=P(st[2],st[3]);g.moveTo(ax,ay);g.lineTo(bx,by);}g.stroke();};
  // älven och kanalerna kallt blå, gatorna varmt glödande (bred svag glöd, smal klar kärna)
  lines(true,34,'rgba(70,120,170,.10)');lines(true,10,'rgba(110,160,210,.22)');
  lines(false,20,'rgba(255,190,120,.045)');lines(false,8,'rgba(255,205,150,.09)');lines(false,2.4,'rgba(255,226,190,.42)');
  // gatlyktorna, några fladdrar
  g.fillStyle='rgba(255,205,140,.85)';const ls=Math.max(1.1*u,1.6*s);g.beginPath();
  // lyktorna slocknar där du har flugit förbi: ett spår av mörker efter dig
  const hd0=along(rt.pts,rt.cum,rt.d),dead=rt.dead||(rt.dead=new Set());let li=0;
  for(const [x,z,hh] of lampsOf()){li++;if(rt.d>20&&!dead.has(li)&&Math.hypot(x-hd0[0],z-hd0[1])<34&&hh>.25)dead.add(li);if(dead.has(li))continue;const [px,py]=P(x,z);if(px<-9||py<-9||px>w+9||py>h+9)continue;if(hh>.93&&Math.sin(t*9+hh*90)>.3)continue;g.rect(px-ls/2,py-ls/2,ls,ls);}g.fill();
  g.globalCompositeOperation='source-over';
  // berättelsens platser
  for(const m of Object.values(W0.nodes)){if(!isStory(m))continue;const [x,y]=P(m.cam.x,m.cam.z);if(x<0||y<0||x>w||y>h)continue;g.strokeStyle='rgba(232,182,106,.75)';g.lineWidth=1.6*u;g.beginPath();g.arc(x,y,4*u,0,7);g.stroke();}
  // vägen: hela sträckan svagt streckad, det du flugit klart blå med glöd, och en pulserande punkt längst fram
  const pp=rt.pts.map(([x,z])=>P(x,z)),hd=along(rt.pts,rt.cum,rt.d),[hx,hy]=P(hd[0],hd[1]);
  g.setLineDash([6*u,6*u]);g.lineWidth=2*u;g.strokeStyle='rgba(169,216,255,.35)';g.beginPath();pp.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.setLineDash([]);
  const drawn=()=>{g.beginPath();g.moveTo(...pp[0]);for(let i=1;i<pp.length&&rt.cum[i]<=rt.d;i++)g.lineTo(...pp[i]);g.lineTo(hx,hy);g.stroke();};
  g.lineWidth=11*u;g.strokeStyle='rgba(124,196,255,.18)';drawn();g.lineWidth=3.2*u;g.strokeStyle='#8fd0ff';drawn();
  // målet: en guldring som andas, med namnet
  const [gx,gy]=P(...rt.pts[rt.pts.length-1]),pulse=.5+.5*Math.sin(t*4);
  g.strokeStyle=`rgba(232,182,106,${.5+.4*pulse})`;g.lineWidth=2.4*u;g.beginPath();g.arc(gx,gy,(9+5*pulse)*u,0,7);g.stroke();g.fillStyle='#e8b66a';g.beginPath();g.arc(gx,gy,4.5*u,0,7);g.fill();
  if(rt.goal){g.font=`italic ${16*u}px Georgia,serif`;g.textAlign='left';g.textBaseline='middle';g.lineWidth=4*u;g.strokeStyle='rgba(2,4,6,.9)';g.strokeText(rt.goal,gx+16*u,gy);g.fillStyle='rgba(240,205,150,.95)';g.fillText(rt.goal,gx+16*u,gy);}
  g.fillStyle='#fff';g.beginPath();g.arc(hx,hy,(4+1.5*pulse)*u,0,7);g.fill();g.strokeStyle='rgba(143,208,255,.6)';g.lineWidth=2*u;g.beginPath();g.arc(hx,hy,(10+8*(t*1.4%1))*u,0,7);g.stroke();
  // vinjett
  const vg=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.25,w/2,h/2,Math.max(w,h)*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=vg;g.fillRect(0,0,w,h);
}
async function skyFly(J,fromId,target,loadDest){
  skyInit();const d=Math.min(devicePixelRatio||1,1.25),sw=Math.round(W*1.7*d),sh=Math.round(H*2.2*d);if(skyC.width!==sw||skyC.height!==sh){skyC.width=sw;skyC.height=sh;}
  const N=W0.nodes,ids=[fromId,...J.path],pts=ids.map(id=>[N[id].cam.x,N[id].cam.z]),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const L=cum[cum.length-1],st={cx:pts[0][0],cz:pts[0][1],R:30,tilt:50,d:0},rt={pts,cum,d:0,goal:N[target].title};
  const draw=()=>{rt.d=st.d;skyC.style.transform=`perspective(${Math.round(H*1.7)}px) rotateX(${st.tilt.toFixed(2)}deg)`;drawSky(st.cx,st.cz,st.R,rt,performance.now()/1000);};
  const A=layer.A,R0=A.V.slice(),P0=A.P.slice();document.body.classList.add('sky');skyC.style.opacity=0;skyC.hidden=false;draw();hideSub();
  // 1. blicken upp och ut ur gatan
  AUDIO.play('rise');walkV=0;
  await anim(.7,k=>{const e=ease.in(k);A.V=lerpA(R0,zoomAt(R0,.5,.28,1.3),e);A.P=[P0[0]*(1-e),P0[1]*(1-e),0,.3*e];cam.mot=[motion.classic?.06*e:0,0,0];
    skyC.style.opacity=sstep(.45,1,k);st.R=lerp(28,60,sstep(.45,1,k));draw();});
  cam.mot=[0,0,0];cam.fadeT=1;cam.fade=1;
  // 2. två ryck uppåt tills vägen syns
  const Rp=clamp(L*.55,200,520);
  for(const [r,tl] of [[Rp*.45,44],[Rp,36]]){AUDIO.play('rise');const r0=st.R,t0=st.tilt;await anim(.36,k=>{const e=1-Math.pow(1-k,3);st.R=lerp(r0,r,e);st.tilt=lerp(t0,tl,e);draw();});await anim(.12,()=>{draw();});}
  // 3. längs vägen. Kameran ligger lite före punkten så att man ser vart den är på väg.
  let stopI=-1;const c0=[st.cx,st.cz];skyCruise=true;
  await anim(clamp(L/420,1.1,2.4),k=>{const e=ease.io(k);st.d=e*L;const [x,z,i]=along(pts,cum,st.d),[lx,lz]=along(pts,cum,st.d+Rp*.3),m=sstep(0,.25,k);
    st.cx=lerp(c0[0],x*.55+lx*.45,m);st.cz=lerp(c0[1],z*.55+lz*.45,m);const id=ids[i];if(S.node!==id&&N[id].cam.x<1000){S.node=id;$('placeName').textContent=N[id].title;routeBar();}
    draw();if(!routeGoal){stopI=i;return true;}});skyCruise=false;
  // var du landar: målet, eller (Stanna) närmaste gatubild framåt längs vägen
  let land=target;if(stopI>=0){for(let j=Math.max(1,stopI);j<ids.length;j++)if(/^v\d/.test(ids[j])&&/^inner\//.test(nodeImg(ids[j]))){land=ids[j];break;}}
  const li=ids.indexOf(land),Dp=land===target?loadDest:plate(nodeImg(land));S.node=land;$('placeName').textContent=N[land].title;sceneTo(land);
  const tx=pts[li][0],tz=pts[li][1],d0=st.d,d1=cum[li];
  // 4. två ryck nedåt mot platsen
  for(const [r,tl] of [[Rp*.42,44],[95,52]]){AUDIO.play('dive');const r0=st.R,t0=st.tilt,x0=st.cx,z0=st.cz,dd=st.d;
    await anim(.38,k=>{const e=1-Math.pow(1-k,3);st.R=lerp(r0,r,e);st.tilt=lerp(t0,tl,e);st.cx=lerp(x0,tx,e);st.cz=lerp(z0,tz,e);st.d=lerp(dd,d1,e);draw();});await anim(.1,()=>{draw();});}
  // 5. ner i gatan: bilden tar över och kameran åker in den sista biten
  const D=await Dp,R1=homeRect(),Rb=zoomAt(R1,.5,.5,.88);put(layer.A,D);cam.pan=cam.panT=0;const A2=layer.A;A2.V=Rb;layer.B.img=null;layer.B.tex=null;layer.B.dep=null;cam.mix=0;
  cam.fadeT=0;cam.fade=0;walkV=.6;
  await anim(1.05,k=>{const e=ease.out(k),q=sstep(.0,.45,k);st.R=lerp(95,22,ease.in(Math.min(1,k/.45)));st.tilt=lerp(52,56,q);skyC.style.opacity=1-q;if(q<1)draw();
    A2.V=lerpA(Rb,R1,e);A2.P=[0,0,0,lerp(-.32,0,e)];A2.X[1]=motion.classic?.6*(1-sstep(.15,.9,k)):0;A2.X[2]=lerp(.85,.5,k);cam.mot=[motion.classic?.05*(1-e):0,0,0];});
  skyC.hidden=true;document.body.classList.remove('sky');cam.mot=[0,0,0];walkV=0;
  return land;}
// flera gatupunkter på samma ställe (en åt varje håll): välj den som går snabbast att nå
function pickRoute(ids){let best=null;for(const id of ids){const p=routeTo(id);if(p&&(!best||p.cost<best.p.cost))best={id,p};}if(!best){toast('Dit hittar du ingen väg härifrån');return false;}return startRoute(best.id);}
function launchAfterSteps(delay){
  const plan=preSky;
  setTimeout(()=>{
    // B eller ett nytt kartmål ska också gälla under pausen före lyft.
    if(preSky!==plan||routeGoal!==plan.g||busy||!$('card').hidden)return;
    startRoute(plan.g,{sky:1});
  },delay);
}
function stopRoute(){preSky=null;if(!routeGoal&&!pendingPick)return false;route=[];routeGoal=null;pendingPick=null;routeBar();toast('Du stannar');return true;}
// rutan längst ner medan du går en väg: vart, hur långt kvar, och Stanna
function routeBar(){const b=$('routeBar');if(!b)return;if(!routeGoal){b.hidden=true;return;}const G=W0.nodes[routeGoal],n=W0.nodes[S.node],m=Math.round(Math.hypot(G.cam.x-n.cam.x,G.cam.z-n.cam.z)/10)*10;
  b.querySelector('b').textContent=G.title;b.querySelector('em').textContent=m>=10?`${m} m kvar`:'strax framme';b.querySelector('#routeCyc').hidden=INDOOR(n.zone)||S.night<2;b.hidden=false;}
function loading(on){const l=$('loadDot');if(l)l.hidden=!on;}
function goRel(rel,shortStep=false,one=false){if(filmOn)return;if(!$('card').hidden){if(rel==='ahead'&&!(cardAsk&&DLG.i===DLG.beats.length-1))dlgTap();return;}if(routeGoal||pendingPick){stopRoute();return;}if(busy){if(rel==='ahead'&&INNER){
    if(motion.classic)queued='ahead';
    else if(walking)motion.pending={dir:rel,until:performance.now()+350};
  }return;}if(!$('card').hidden&&cardAsk)return;const off=e=>Math.abs(Math.abs(e.ang)-(rel==='ahead'?0:rel==='back'?180:90))+(e.turn?60:0);const xs=exitsOf(S.node).filter(e=>e.rel===rel).sort((a,b)=>off(a)-off(b));if(xs[0])go(xs[0],shortStep,one);else{toast(rel==='back'?'Ingen väg tillbaka åt det hållet.':'Ingen väg åt det hållet.');if(!one)cam.shake=.3;}}

// ---------- karta ----------
function drawMap(){
  const c=$('map');if(!c)return;const g=c.getContext('2d'),n=W0.nodes[S.node],outdoor=!(n.zone==='ol'||n.zone==='mall');
  const list=Object.values(W0.nodes).filter(m=>(m.zone==='ol')===(n.zone==='ol'));
  const xs=list.map(m=>m.cam.x),zs=list.map(m=>m.cam.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  let s=Math.min((c.width-24)/(x1-x0||1),(c.height-24)/(z1-z0||1)),P=m=>[12+(m.cam.x-x0)*s+((c.width-24)-(x1-x0)*s)/2,12+(m.cam.z-z0)*s+((c.height-24)-(z1-z0)*s)/2];
  // innerstaden: riktig gatukarta runt där du står (vägvisaren)
  if(INNER&&outdoor&&W0.map){if(c.width!==240){c.width=c.height=240;}drawCity(c,300,false);if(!$('bigMap').hidden)drawBig();return;}
  g.clearRect(0,0,c.width,c.height);g.lineWidth=1.5;
  for(const [a,b] of W0.edges){const A=W0.nodes[a],B=W0.nodes[b];if(!list.includes(A)||!list.includes(B))continue;if(!S.visited[a]&&!S.visited[b])continue;
    g.strokeStyle=S.visited[a]&&S.visited[b]?'rgba(233,228,216,.45)':'rgba(233,228,216,.15)';const [ax,ay]=P(A),[bx,by]=P(B);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();}
  for(const m of list){if(!S.visited[m.id]&&!W0.nodes[S.node].exits.some(e=>e.to===m.id))continue;const [x,y]=P(m);g.fillStyle=m.id===S.node?'#e8b66a':S.visited[m.id]?'rgba(233,228,216,.8)':'rgba(233,228,216,.3)';g.beginPath();g.arc(x,y,m.id===S.node?4:2.4,0,7);g.fill();}
  const [x,y]=P(n),a=n.cam.yaw*Math.PI/180;g.strokeStyle='#e8b66a';g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.sin(a)*12,y-Math.cos(a)*12);g.stroke();
}

// Vägvisaren i innerstaden: gatorna ur gångnätet (norr uppåt), berättelsens platser, var du har gått, och målet.
// Ligger målet utanför kartan pekar en pil mot det vid kanten, med avståndet. Tryck på kartan för den stora kartan med gatunamn.
const isStory=m=>!/^v\d/.test(m.id)&&m.cam.x<1000&&m.zone!=='mall';
// Viktiga platser: alltid utmärkta på kartan, med namn, och som knappar under den stora kartan (tryck för att gå dit)
const MP_NODE='v148_149';   // Kungsgatan 6D: bilden där kontorets skylt syns
const LANDMARKS=[['orr_farjelaget','Gamla färjeläget'],['kungsgatan','Busskuren på Kungsgatan'],['orr_badbrygga','Badbryggan på Orrholmen'],['mb_entren','Mariebergsskogen'],['mb_karusellen','Nöjesfältet i Mariebergsskogen'],['mb_naturum','Naturum vid älven'],['ih_lofbergs','Inre hamn · Rosteritornet'],['ih_pramkanalen','Pråmkanalen'],['ih_glasbruksbron','Glasbruksbron'],['sk_hallplatsen','Skutberget'],['sk_stranden','Skutbergets strand'],['sk_utsikten','Utsikten över Vänern'],['bibl','Stadsbiblioteket'],[MP_NODE,'MusicPartner'],['torget','Stora torget'],['domkyrkan','Domkyrkan'],['stadshotellet','Stadshotellet']];
const isLmk=id=>LANDMARKS.some(l=>l[0]===id);
function drawCity(c,R,big){
  const g=c.getContext('2d'),n=W0.nodes[S.node],w=c.width,h=c.height,s=w/R,k=w/240,cx=n.cam.x,cz=n.cam.z;
  const P=(x,z)=>[w/2+(x-cx)*s,h/2+(z-cz)*s],inside=(x,y,m=0)=>x>=m&&y>=m&&x<=w-m&&y<=h-m;if(big)bigT={cx,cz,s,w,h};
  g.clearRect(0,0,w,h);g.fillStyle='rgba(8,12,16,.62)';g.fillRect(0,0,w,h);g.lineCap='round';
  const M=W0.map;
  for(const st of M.streets){const [ax,ay]=P(st[0],st[1]),[bx,by]=P(st[2],st[3]);if(!inside(ax,ay,-40)&&!inside(bx,by,-40))continue;
    g.strokeStyle=st[5]?'rgba(120,160,185,.55)':'rgba(233,228,216,.26)';g.lineWidth=(big?5:4)*k*(big?.6:1);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();}
  // där du har gått
  g.fillStyle='rgba(233,228,216,.75)';for(const id in S.visited){const m=W0.nodes[id];if(!m||m.cam.x>1000)continue;const [x,y]=P(m.cam.x,m.cam.z);if(inside(x,y))g.fillRect(x-1.3*k,y-1.3*k,2.6*k,2.6*k);}
  // gatunamn (stora kartan): ett per gata, på den bit som ligger närmast dig
  if(big){const best={};for(const st of M.streets){if(st[4]<0)continue;const mx=(st[0]+st[2])/2,mz=(st[1]+st[3])/2,d=Math.hypot(mx-cx,mz-cz);if(!best[st[4]]||d<best[st[4]].d)best[st[4]]={d,st};}
    g.font=`600 ${11*k*.6}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';
    for(const i in best){const st=best[i].st,[ax,ay]=P(st[0],st[1]),[bx,by]=P(st[2],st[3]),x=(ax+bx)/2,y=(ay+by)/2;if(!inside(x,y,20))continue;let a=Math.atan2(by-ay,bx-ax);if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;
      g.save();g.translate(x,y);g.rotate(a);g.lineWidth=3*k*.6;g.strokeStyle='rgba(8,12,16,.9)';g.strokeText(M.names[i],0,0);g.fillStyle='rgba(233,228,216,.85)';g.fillText(M.names[i],0,0);g.restore();}}
  // berättelsens platser (namnen bara där de får plats)
  const placed=[],lab=[];
  for(const [id,name] of LANDMARKS){const m=W0.nodes[id];if(!m)continue;const [x,y]=P(m.cam.x,m.cam.z);if(!inside(x,y,4))continue;const r=(big?4.2:3.6)*k*(big?.75:1);
    g.fillStyle='#e8b66a';g.strokeStyle='rgba(8,12,16,.95)';g.lineWidth=1.6*k*(big?.6:1);g.beginPath();g.moveTo(x,y-r*1.5);g.lineTo(x+r,y);g.lineTo(x,y+r*1.5);g.lineTo(x-r,y);g.closePath();g.fill();g.stroke();
    if(big){placed.push([x,y]);g.font=`700 ${11*k*.62}px system-ui,sans-serif`;const tw=g.measureText(name).width,d=7*k*.6,bh=13*k*.62;
      // namnen får inte hamna på varandra: prova höger, vänster, ovanför och under. Får det ändå inte plats står platsen bara som en romb (och finns i knapparna)
      const opts=[[x+d,y,'left'],[x-d,y,'right'],[x,y-bh*1.1,'center'],[x,y+bh*1.1,'center']];
      for(const [tx,ty,al] of opts){const x0=al==='left'?tx:al==='right'?tx-tw:tx-tw/2,box=[x0-2,ty-bh/2,x0+tw+2,ty+bh/2];
        if(box[0]<2||box[2]>w-2||lab.some(r=>box[0]<r[2]&&box[2]>r[0]&&box[1]<r[3]&&box[3]>r[1]))continue;
        lab.push(box);g.textAlign=al;g.textBaseline='middle';g.lineWidth=3.4*k*.6;g.strokeStyle='rgba(8,12,16,.95)';g.strokeText(name,tx,ty);g.fillStyle='#f3d9a8';g.fillText(name,tx,ty);break;}}}
  for(const m of Object.values(W0.nodes)){if(!isStory(m)||isLmk(m.id))continue;const [x,y]=P(m.cam.x,m.cam.z);if(!inside(x,y,4))continue;
    g.strokeStyle='rgba(232,182,106,.8)';g.lineWidth=1.6*k*(big?.6:1);g.beginPath();g.arc(x,y,(big?3.4:3.2)*k,0,7);g.stroke();
    if(big&&!placed.some(([px,py])=>Math.abs(px-x)<70*k*.6&&Math.abs(py-y)<14*k*.6)){placed.push([x,y]);g.font=`italic ${10*k*.6}px Georgia,serif`;g.textAlign='left';g.textBaseline='middle';
      g.lineWidth=3*k*.6;g.strokeStyle='rgba(8,12,16,.9)';g.strokeText(m.title,x+6*k*.6,y-6*k*.6);g.fillStyle='rgba(232,182,106,.95)';g.fillText(m.title,x+6*k*.6,y-6*k*.6);}}
  // målet
  const gid=routeGoal||(S.done?null:goalNode()),G=gid&&W0.nodes[gid];
  if(G){let [x,y]=P(G.cam.x,G.cam.z);const dist=Math.round(Math.hypot(G.cam.x-cx,G.cam.z-cz)/10)*10;g.fillStyle='#e8b66a';
    if(inside(x,y,8*k)){g.beginPath();g.arc(x,y,5*k*(big?.6:1),0,7);g.fill();}
    else{const a=Math.atan2(y-h/2,x-w/2),r=Math.min((w/2-9*k)/Math.abs(Math.cos(a)||1e-6),(h/2-9*k)/Math.abs(Math.sin(a)||1e-6));x=w/2+Math.cos(a)*r;y=h/2+Math.sin(a)*r;
      g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(8*k,0);g.lineTo(-5*k,-6*k);g.lineTo(-5*k,6*k);g.closePath();g.fill();g.restore();}
    if(dist>0){g.font=`700 ${(big?9:13)*k*(big?.8:1)}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';const tx=Math.min(w-24*k,Math.max(24*k,x)),ty=Math.min(h-10*k,Math.max(10*k,y+(y>h/2?-14:14)*k));
      g.lineWidth=3*k;g.strokeStyle='rgba(8,12,16,.9)';g.strokeText(dist+' m',tx,ty);g.fillText(dist+' m',tx,ty);}}
  // vägen du har valt på kartan
  if(routeGoal){const pts=[S.node,...route].map(id=>W0.nodes[id]).filter(m=>m&&m.cam.x<1000).map(m=>P(m.cam.x,m.cam.z));
    g.strokeStyle='rgba(232,182,106,.9)';g.lineWidth=(big?2.4:3)*k;g.setLineDash([5*k,4*k]);g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.setLineDash([]);
    const T=W0.nodes[routeGoal],[tx,ty]=P(T.cam.x,T.cam.z);g.fillStyle='#e8b66a';g.beginPath();g.arc(tx,ty,4*k*(big?.7:1),0,7);g.fill();}
  // du: en pil åt det håll du tittar
  // norr är alltid uppåt
  g.font=`700 ${(big?9:11)*k*(big?.8:1)}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='top';g.lineWidth=3*k*(big?.6:1);g.strokeStyle='rgba(8,12,16,.9)';g.strokeText('N',w/2,4*k);g.fillStyle='rgba(233,228,216,.8)';g.fillText('N',w/2,4*k);
  const [x,y]=P(cx,cz),a=n.cam.yaw*Math.PI/180,fx=-Math.sin(a),fz=-Math.cos(a),L=(big?7:9)*k;
  g.fillStyle='#fff';g.strokeStyle='rgba(8,12,16,.9)';g.lineWidth=1.5*k;g.beginPath();g.moveTo(x+fx*L,y+fz*L);g.lineTo(x-fx*L*.6-fz*L*.6,y-fz*L*.6+fx*L*.6);g.lineTo(x-fx*L*.25,y-fz*L*.25);g.lineTo(x-fx*L*.6+fz*L*.6,y-fz*L*.6-fx*L*.6);g.closePath();g.stroke();g.fill();
}
// Öva på riktigt utan att anropa berättelsens resa(), show(), land() eller tick().
let practising=false;
async function practise(kind){
  if(!exercises.has(kind)||practising||busy||ride||routeGoal||pendingPick||filmOn){
    toast('Stanna först för att öva.');return;
  }
  practising=true;busy=true;resetWalk();loading(true);AUDIO.duck(900,.02);
  const hidden=['hud','mapBox','spots','inv'].map($).filter(e=>e&&!e.hidden);
  for(const el of hidden)el.hidden=true;
  let repeat=false;
  const opts={practice:true,restart:()=>{repeat=true},muted:AUDIO.muted,touch:!DESK,debug:navigator.webdriver};
  const run={
    nattbussen:async()=> (await import('./buss.js?v=220')).startBuss({...opts,mode:'linje'}),
    isflaken:async()=> (await import('./isflak.js?v=220')).startIsflak(opts),
    farjan:async()=> (await import('./styr.js?v=220')).startStyr({...opts,fran:'orr_farjelaget',till:'ih_lofbergs',langd:FARJA_RIDE['orr_farjelaget>ih_lofbergs'].langd}),
    bowling:async()=> (await import('./bowl.js?v=220')).startBowl({...opts,mode:'natt'}),
    kulverten:async()=> (await import('./kulvert.js?v=220')).startKulvert({...opts,task:'ventil',known:true,order:[1,2,3],p0:0}),
    radiohuset:async()=> (await import('./rost.js?v=220')).startRost(opts)
  };
  let message='Övningen kunde inte starta. Kontrollera anslutningen och prova igen.';
  try{
    let result;
    do{
      repeat=false;
      result=await run[kind]();
    }while(repeat&&result.result==='klev');
    const r=result.result;
    message=result.ingen3d||r==='ingen3d'||r==='saknas'?'Kontrollera WebGL 2 och bildanslutningen.':
      r==='klev'?'Tillbaka på samma plats':
      r==='klar'||r==='framme'?'Övningen är klar':
      r==='grund'?'Grundstötning. Styr tillbaka tidigare i nästa sväng.':
      r==='slutet'?'Du passerade hållplatsen. Bromsa när lyktorna syns.':
      kind==='bowling'&&r==='kvar'?result.left+' kvar. Justera siktet ett steg.':
      kind==='isflaken'?'Sikta framför flaket och släpp när ringen lyser.':
      kind==='nattbussen'?'Undvik stora rattutslag på isen.':'Öva igen via kartan.';
  }catch(err){console.error(err)}
  finally{
    for(const el of hidden)el.hidden=false;
    loading(false);AUDIO.duck(.1,1);practising=busy=false;resetWalk();wake();toast(message);
  }
}
// Övriga utvecklarprov visas bara med ?test.
const TESTSPEL=[['Orrholmen · Strandpromenaden (test)',()=>show('v1062_1065')],['Orrholmen · Gamla färjeläget (test)',()=>show('orr_farjelaget')],['Orrholmen · Badbryggan (test)',()=>show('orr_badbrygga')],['Orrholmen · Fiskebryggan (test)',()=>show('orr_fiskebrygga')],['Orrholmen · Magasinen (test)',()=>show('orr_magasinen')],['Orrholmen · Parkens paviljong (test)',()=>show('orr_paviljong')],['Orrholmen · Parkkiosken (test)',()=>show('orr_kiosken')],['Orrholmen · Skolan (test)',()=>show('orr_skolan')],['Orrholmen · Udden (test)',()=>show('orr_udden')],['Radiohuset · rösten under bruset (test)',a=>a.rost(TESTSVAR)],['Bana 13 · natten (test)',a=>a.bowl({mode:'natt'},TESTSVAR)],['Bana 13 · hel serie (test)',a=>a.bowl({mode:'fri'},TESTSVAR)],['Värmeverket · ventilerna (test)',a=>a.hall({task:'ventil',order:[3,1,2],known:true,p0:.15},TESTSVAR)],['Värmeverket · vattnet (test)',a=>a.hall({task:'kabel',p0:.15},TESTSVAR)],
    ['Värmeverket · tändlågan (test)',a=>a.hall({task:'laga',p0:.2,near:['','Andningen bakom pannan kommer närmare.','Den står precis bakom pannan nu.','Den är här.']},TESTSVAR)],['Värmeverket · spaken (test)',a=>a.hall({task:'spak',p0:.2,near:['','Steg bakom dig, fram och tillbaka.','Stegen stannar. Någon står och tittar på dig.','En hand läggs bredvid din på spaken.']},TESTSVAR)]];
const TESTSVAR=r=>toast('Test: '+({klar:'klarat',kvar:'käglor kvar',tagen:'det tog dig',tryck:'trycket nådde toppen',klev:'du gick ut',slut:'du håvade inte',ingen3d:'3D-läget gick inte att starta'}[r&&r.result]||'slut')+(r&&r.score!=null?' · '+r.score+' poäng':''));
function renderLmk(){const box=$('lmk');if(!box)return;const n=W0.nodes[S.node],far=n.cam.x>1000;
  const goal=!S.done&&goalNode();
  const targets=goal&&W0.nodes[goal]&&goal!==S.node?
    [[goal,'Nästa mål · '+W0.nodes[goal].title],...LANDMARKS.filter(([id])=>id!==goal)]:LANDMARKS;
  box.scrollTop=0;
  const shortcuts=[...exercises].map(([key,[name]])=>
    `<button type="button" data-practice="${key}"><b>${name}</b><i>Öva</i></button>`).join('');
  box.innerHTML=shortcuts+targets.filter(([id])=>W0.nodes[id]).map(([id,name])=>{const m=W0.nodes[id],d=far?null:Math.round(Math.hypot(m.cam.x-n.cam.x,m.cam.z-n.cam.z)/10)*10;
    return `<button type="button" data-id="${id}"${id===S.node?' class="here"':''}><b>${name}</b>${d!=null&&id!==S.node?`<i>${d} m</i>`:id===S.node?'<i>här</i>':''}</button>`;}).join('')+(new URLSearchParams(location.search).has('test')?TESTSPEL:[]).map(([name],i)=>`<button type="button" data-test="${i}"><b>${name}</b></button>`).join('');}
function drawBig(){const c=$('bigMapC'),lh=$('lmk')?$('lmk').getBoundingClientRect().height:0,cs=Math.max(110,Math.min(innerWidth*.92,(innerHeight-lh-54)*.97)),px=Math.round(cs*Math.min(2,devicePixelRatio||1));c.style.width=c.style.height=cs+'px';if(c.width!==px)c.width=c.height=px;drawCity(c,700,true);}
let bigT=null;
// tryck på den stora kartan: gå dit. Närmast en av berättelsens platser (inom 16 px) går du dit, annars till närmaste gatupunkt.
function pickOnMap(px,py){const T=bigT;if(!T)return null;const x=T.cx+(px-T.w/2)/T.s,z=T.cz+(py-T.h/2)/T.s,all=Object.values(W0.nodes).filter(m=>m.cam.x<1000&&m.zone!=='mall');
  const d=m=>Math.hypot(m.cam.x-x,m.cam.z-z),story=all.filter(isStory).sort((a,b)=>d(a)-d(b))[0];if(story&&d(story)*T.s<16*(T.w/400))return [story.id];
  const near=all.filter(m=>/^v\d/.test(m.id)).sort((a,b)=>d(a)-d(b));if(!near.length||d(near[0])>45)return null;return near.filter(m=>d(m)<d(near[0])+2).map(m=>m.id);}
if(INNER){const b=document.createElement('div');b.id='bigMap';b.hidden=true;b.innerHTML='<canvas id="bigMapC"></canvas><div id="lmk"></div><small>Tryck på en plats eller gata för att gå dit · tryck utanför för att stänga</small><small class="padHelp">LB övningar · RB resmål · höger spak markör · A välj · B stäng</small>';document.body.append(b);
  b.querySelector('#lmk').addEventListener('click',e=>{const exercise=e.target.closest('button[data-practice]');
    if(exercise){e.stopPropagation();b.hidden=true;practise(exercise.dataset.practice);return;}
    const tt=e.target.closest('button[data-test]');if(tt){e.stopPropagation();b.hidden=true;if(busy){toast('Vänta tills du står still');return;}TESTSPEL[+tt.dataset.test][1](api);return;}const t=e.target.closest('button[data-id]');e.stopPropagation();if(!t)return;b.hidden=true;const id=t.dataset.id;
    if(id===S.node){toast('Du är redan här');return;}if(crossing){toast('Gå klart eller backa innan du väljer väg');return;}if(busy){route=[];pendingPick=[id];toast('Går till '+W0.nodes[id].title);return;}pickRoute([id]);});
  b.addEventListener('click',e=>{const c=e.target,r=c.getBoundingClientRect(),k=c.width/(r.width||1);b.hidden=true;if(c.id!=='bigMapC')return;
    const ids=pickOnMap((e.clientX-r.left)*k,(e.clientY-r.top)*k);if(!ids){toast('Ingen gata där');return;}
    // går du redan: det nya målet tar över när du kommer fram till nästa bild
    if(crossing){toast('Gå klart eller backa innan du väljer väg');return;}if(busy){route=[];pendingPick=ids;const t=W0.nodes[ids[0]];toast('Går till '+t.title);return;}pickRoute(ids);});$('mapBox').style.pointerEvents='auto';$('mapBox').style.cursor='pointer';
  // kartan går alltid att öppna, också mitt i ett steg
  $('mapBox').addEventListener('click',e=>{e.stopPropagation();b.hidden=false;renderLmk();drawBig();});
  const rb=document.createElement('div');rb.id='routeBar';rb.hidden=true;rb.innerHTML='<span>Går till</span><b></b><em></em><button type="button" id="routeCyc">Cykla</button><button type="button">Stanna</button>';document.body.append(rb);
  rb.querySelector('#routeCyc').addEventListener('click',e=>{e.stopPropagation();cycle(!cyc.on);});
  rb.querySelector('button:last-child').addEventListener('click',e=>{e.stopPropagation();stopRoute();});
  const ld=document.createElement('div');ld.id='loadDot';ld.hidden=true;ld.textContent='Laddar bilden …';document.body.append(ld);
  const st=document.createElement('style');st.textContent='#bigMap{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(4,6,8,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}#bigMap[hidden]{display:none}#bigMapC{position:static;border-radius:14px;border:1px solid rgba(233,228,216,.18)}#lmk{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:min(94vw,760px);padding:0 8px}#lmk button{display:flex;align-items:baseline;gap:6px;font:600 12px/1 system-ui,sans-serif;color:#f3d9a8;background:rgba(232,182,106,.12);border:1px solid rgba(232,182,106,.45);border-radius:999px;padding:8px 11px;cursor:pointer}#lmk button i{font-style:normal;font-weight:500;font-size:10px;color:rgba(233,228,216,.6)}#lmk button.here{opacity:.5}#lmk button:before{content:"◆";font-size:8px;color:#e8b66a}#bigMap small{font:600 10px/1.4 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(233,228,216,.6)}#routeBar{position:fixed;left:50%;transform:translateX(-50%);top:calc(max(14px,env(safe-area-inset-top)) + 100px);z-index:30;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 14px;border-radius:999px;background:rgba(6,9,12,.78);border:1px solid rgba(232,182,106,.5);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 12px/1.2 system-ui,sans-serif;color:#e9e4d8;max-width:calc(100% - 32px);white-space:nowrap}#routeBar[hidden],#loadDot[hidden]{display:none}#routeBar span{font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:rgba(233,228,216,.6)}#routeBar b{color:#e8b66a;overflow:hidden;text-overflow:ellipsis}#routeBar em{font-style:normal;color:rgba(233,228,216,.75)}#routeBar button{font:700 10px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#e9e4d8;background:rgba(233,228,216,.12);border:1px solid rgba(233,228,216,.3);border-radius:999px;padding:9px 12px;cursor:pointer}#loadDot{position:fixed;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 90px);transform:translateX(-50%);z-index:30;font:600 10px/1 system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#e8b66a;text-shadow:0 1px 8px #000;animation:k13blink 1s ease-in-out infinite alternate}.exit.guide i{border-color:#7cc4ff!important;box-shadow:0 0 0 3px rgba(124,196,255,.28),0 0 22px rgba(124,196,255,.85);animation:k13guide 1.6s ease-in-out infinite}.exit.guide span{color:#a9d8ff;opacity:1!important}@keyframes k13guide{50%{box-shadow:0 0 0 7px rgba(124,196,255,.12),0 0 30px rgba(124,196,255,1)}}.tapRing{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px solid rgba(255,255,255,.85);pointer-events:none;z-index:25;animation:k13ring .6s ease-out forwards}@keyframes k13ring{from{transform:scale(.4);opacity:1}to{transform:scale(1.6);opacity:0}}@keyframes k13blink{from{opacity:.35}to{opacity:1}}@media (max-width:640px){#routeBar{left:auto;right:max(16px,env(safe-area-inset-right));transform:none;top:calc(max(14px,env(safe-area-inset-top)) + 150px);max-width:calc(100% - 150px)}#routeBar span{display:none}}@media (max-width:640px){#map{width:110px!important;height:110px!important}}';document.head.append(st);}

// ---------- dialogen (som i filmspelen) ----------
// Ingen ruta: filmband glider in, knapparna tonar bort och kameran går långsamt nära det som talar, med skärpan där (The Last of Us, GTA).
// Allt som sägs kommer i korta slag, ett i taget, och orden tonar fram (Hades, Kentucky Route Zero). Varje röst har sin egen form:
//   nar   berättaren: filmtext längst ner         voice  det som talar: texten står vid saken i bilden, med en linje dit (Alan Wake 2)
//   vma   nödsändningen: rött band, rullande text  post   telefonerna i snön: själva mobilen          page  efterlysningen: pappret
//   hint  natten viskar: kallt och långsamt
// Ett slag kan bära bildbytet (<!--rv--> i texten), så att det händer i exakt rätt ögonblick ("Du blinkar.").
const DLG={beats:[],i:0,anc:null,ancNext:null,kick:'',kickNext:'',rv:null,rvAt:-1,end:0,tAsk:0,tNext:0};
const dcam={on:0,u:.5,v:.5,z:1,zT:1,zM:1.07,bl:0,blT:0,fz:.5,blOn:0};
let cardAfter=null,cardAsk=null,wrongN=0,cardChoices=null;
const RATE={nar:55,voice:90,vma:36,post:0,page:0,hint:120};
const KICK={vma:'VMA · Viktigt meddelande till allmänheten',hint:'Natten viskar'};
const plainOf=h=>String(h).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
function wrapWords(html){
  const t=document.createElement('template');t.innerHTML=html;let i=0;
  const walkN=n=>{for(const c of [...n.childNodes]){
    if(c.nodeType===3){const f=document.createDocumentFragment();for(const p of c.textContent.split(/(\s+)/)){if(!p)continue;if(/^\s+$/.test(p)){f.append(p);continue;}const s=document.createElement('span');s.className='w';s.style.setProperty('--i',i++);s.textContent=p;f.append(s);}c.replaceWith(f);}
    else if(c.nodeType===1&&c.tagName!=='BR')walkN(c);}};
  walkN(t.content);
  // korta ord om dig själv, eller tretton, glitchar
  for(const e of t.content.querySelectorAll('em')){const s=e.textContent.replace(/[”"».,!?]/g,'').trim();if(s.length<=14&&/^(ditt|din|dig|du|xiii|13|tretton|inställd)$/i.test(s))e.classList.add('gl');}
  return {html:t.innerHTML,n:i};
}
function beatsOf(txt,kind='nar'){
  return String(txt||'').split(/\n{2,}/).map(s=>s.trim()).filter(Boolean).map(h=>{const rv=h.includes('<!--rv-->'),fx=[...h.matchAll(/<!--ljud:(\w+)-->/g)].map(m=>m[1]),vfx=(h.match(/<!--fx:(\w+)-->/)||[])[1];h=h.replace('<!--rv-->','').replace(/<!--ljud:\w+-->/g,'').replace(/<!--fx:\w+-->/,'').trim().replace(/\n/g,'<br>');
    const p=plainOf(h);return {kind:kind==='nar'&&/^<em>\s*[”"»“]/.test(h)&&/[”"«]\s*$/.test(p)?'voice':kind,html:h,rv,fx,vfx};});
}
// djupet där saken står, så att skärpan kan läggas just där
const depC=new Map();
function sampleDepth(a){const n=layer.A.img;if(!n)return;const src=depthOf(n);
  const pick=c=>{const g=c.getContext('2d'),x=Math.round(clamp(a.u,0,1)*(c.width-1)),y=Math.round(clamp(a.v,0,1)*(c.height-1)),d=g.getImageData(Math.max(0,x-1),Math.max(0,y-1),3,3).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i];dcam.fz=s/(d.length/4)/255;};
  if(depC.has(src))return pick(depC.get(src));
  loadImg(src).then(im=>{const c=document.createElement('canvas');c.width=128;c.height=Math.max(1,Math.round(128*im.height/im.width));c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);depC.set(src,c);if(DLG.anc===a)pick(c);}).catch(()=>{});}
function camIn(){const a=DLG.anc;dcam.on=1;
  if(a){dcam.u=a.u;dcam.v=a.v;dcam.zT=1.22;dcam.blT=.5;dcam.fz=.5;sampleDepth(a);}
  else{dcam.u=.5;dcam.v=.46;dcam.zT=1.07;dcam.blT=0;}
  dcam.zM=dcam.zT;}
function camOut(){dcam.on=0;dcam.zT=1;dcam.blT=0;}
function camReset(){gaze.on=0;gaze.wheel=1;dcam.on=0;dcam.z=dcam.zT=1;dcam.bl=dcam.blT=0;if(dcam.blOn){dcam.blOn=0;for(const L of [layer.A,layer.B]){L.X[1]=0;L.X[2]=.5;}}}
// varje bild i vila: hemvyn, eller (under ett samtal) en långsam åkning in mot det som talar, så att saken hamnar ovanför texten
function dlgCam(dt){
  if(dcam.on)dcam.zT+=dt*.004;
  dcam.z+=(dcam.zT-dcam.z)*Math.min(1,dt*1.25);dcam.bl+=(dcam.blT-dcam.bl)*Math.min(1,dt*1.4);
  const R=homeRect();
  if(dcam.bl>.003){dcam.blOn=1;for(const L of [layer.A,layer.B]){L.X[1]=dcam.bl;L.X[2]=dcam.fz;}}
  else if(dcam.blOn){dcam.blOn=0;for(const L of [layer.A,layer.B]){L.X[1]=0;L.X[2]=.5;}}
  if(!dcam.on&&dcam.z<1.0008){dcam.z=1;return lookRect(R);}
  const Z=dcam.z,f=clamp((Z-1)/Math.max(.001,dcam.zM-1),0,1),w=R[2]/Z,h=R[3]/Z;
  return fitRect([lerp(R[0],dcam.u,f*.7),lerp(R[1],dcam.v+h*.13,f*.7),w,h]);
}
// rösten står vid saken: lådan ovanför (eller under) punkten, linjen dit, punkten som pulserar
function placeDlg(){
  const box=$('dlgBox'),dot=$('dlgDot'),ln=$('dlgLine');
  if(!(DLG.anc&&box.classList.contains('voice'))){dot.style.opacity=0;ln.style.opacity=0;return;}
  const [x,y]=toScreen(DLG.anc.u,DLG.anc.v),bw=box.offsetWidth,bh=box.offsetHeight,m=16,top0=Math.max(SAFE.t+12,H*.09+8),bot=H-H*.09-12;
  const bx=clamp(x-bw*.35,m,W-m-bw);let by=y-bh-54;if(by<top0)by=y+54;by=clamp(by,top0,bot-bh);
  box.style.transform=`translate(${bx}px,${by}px)`;
  const inside=y>by-6&&y<by+bh+6&&x>bx-6&&x<bx+bw+6;
  dot.style.opacity=inside?0:1;dot.style.transform=`translate(${x}px,${y}px)${UI>1?` scale(${UI})`:""}`;
  const lx=clamp(x,bx+14,bx+bw-14),ly=by+bh<y?by+bh:by,dx=x-lx,dy=y-ly,L=Math.hypot(dx,dy)-10;
  ln.style.opacity=!inside&&L>8?1:0;ln.style.width=Math.max(0,L)+'px';ln.style.transform=`translate(${lx}px,${ly}px) rotate(${Math.atan2(dy,dx)}rad)`;
}
function showCard(txt,{after=null,motif=null,answers=null,ok=null,wrong=null,kind='nar',kick='',beats=null,choices=null}={}){
  AUDIO.clearMotif();
  cardChoices=choices;
  const card=$('card');$('phone').hidden=true;talkQ=[];clearTimeout(talkT);hideSub();
  cardAfter=after;cardAsk=answers?{answers,ok,wrong}:null;wrongN=0;
  DLG.beats=beats||beatsOf(txt,kind);if(!DLG.beats.length)DLG.beats=[{kind,html:''}];
  // Lägg motivet på sista valet, efter klockslaget. Inte på minnesvalet före det.
  if(cardChoices&&INNER&&!motion.classic&&motion.director&&S.night===13&&
     (ELLEN?S.node==='torget'&&S.k.e_rad:S.node==='torn_urverk'&&S.k.f_verk)&&
     DLG.beats.some(b=>b.vfx==='strike')){
    DLG.beats.at(-1).motif=finalSound(S.k,ELLEN);
  }
  if(motif&&INNER&&!motion.classic&&motion.director){
    const cue=DLG.beats[0].html.startsWith('<b>')||!S.f.vakna?1:0;
    if(DLG.beats[cue])DLG.beats[cue].motif=motif;
  }
  DLG.anc=DLG.ancNext;DLG.kick=kick||DLG.kickNext||'';DLG.ancNext=null;DLG.kickNext='';
  DLG.rvAt=-1;if(DLG.rv!=null){const m=DLG.beats.findIndex(b=>b.rv);DLG.rvAt=m>=0?m:0;}
  $('cardOk').textContent=answers?'Inte nu':'Hoppa över';$('cardOk').hidden=!answers&&DLG.beats.length<2;$('answerIn').value='';
  card.hidden=false;document.body.classList.add('talk');camIn();showBeat(0);
}
function showBeat(i){
  if(i===0&&DLG.beats.length>3)(window.__long=window.__long||[]).push(DLG.beats.length+': '+plainOf(DLG.beats[0].html).slice(0,70));
  DLG.i=i;const b=DLG.beats[i],box=$('dlgBox'),p=$('cardText'),last=i===DLG.beats.length-1,k=b.kind,pl=plainOf(b.html);
  if(b.motif&&!b.sounded){
    b.sounded=true;
    AUDIO.motif({kind:b.motif,room:roomAt(S.node,W0.nodes[S.node]?.zone),
      distance:S.f.vakna?1:6,pan:(ELLEN?-1:1)*(S.f.vakna?-.24:.43)});
  }
  const short=pl.length<=16&&k!=='post'&&k!=='page'&&!(cardAsk&&last);
  box.className=k+(k==='voice'&&!DLG.anc?' free':'')+(short?' short':'');box.style.transform='';
  document.body.className=document.body.className.replace(/\bk-\w+/g,'').trim()+' k-'+k;
  const prev=DLG.beats[i-1],kk=b.kick||(i===0?(KICK[k]||DLG.kick):(prev&&prev.kind!==k?(KICK[k]||(k==='voice'?DLG.kick:'')):''));
  $('dlgKick').innerHTML=k==='vma'&&kk?`<span>${kk} · ${kk} · ${kk}</span>`:kk;
  const w=wrapWords(b.html),rate=RATE[k]??55;p.innerHTML=w.html;p.style.setProperty('--r',rate+'ms');p.classList.toggle('all',!rate);
  box.style.removeProperty('--tr');box.classList.remove('beat');void box.offsetWidth;box.classList.add('beat');
  DLG.end=performance.now()+(rate?w.n*rate+500:250);
  const nx=$('dlgNext');nx.classList.remove('ready');nx.textContent=cardAsk&&last?'':'›';clearTimeout(DLG.tNext);DLG.tNext=setTimeout(()=>nx.classList.add('ready'),DLG.end-performance.now());
  $('dlgDots').innerHTML=DLG.beats.length>1?DLG.beats.map((_,j)=>`<i${j===i?' class="on"':''}></i>`).join(''):'';
  const ch=$('choices');if(cardChoices&&last){ch.innerHTML=cardChoices.map((c,j)=>`<button type="button" data-c="${j}">${c[0]}</button>`).join('');ch.hidden=true;nx.textContent='';clearTimeout(DLG.tCh);DLG.tCh=setTimeout(()=>{if(cardChoices&&DLG.i===i){ch.hidden=false;placeDlg();}},Math.max(0,DLG.end-performance.now()-200));}else{ch.hidden=true;ch.innerHTML='';}
  const ask=!!(cardAsk&&last);$('answer').hidden=!ask;$('ansTime').hidden=!ask;stopAskTimer();
  if(ask){startAskTimer();setTimeout(()=>{if(!$('answer').hidden&&!$('svarPad')?.open)$('answerIn').focus({preventScroll:true});},Math.max(0,DLG.end-performance.now()));}
  if(i===DLG.rvAt&&DLG.rv!=null){const ms=DLG.rv;DLG.rv=null;doReveal(ms);if(i>0&&!b.held){b.held=1;DLG.holdUntil=Math.max(DLG.holdUntil||0,performance.now()+Math.min(2200,ms*.75));AUDIO.duck(Math.min(2.2,ms*.00075),.14);}}
  // flera ljud i samma slag spelas efter varandra, ungefär i takt med texten
  if(b.fx&&b.fx.length&&!b.fxDone){b.fxDone=1;b.fx.forEach((f,j)=>setTimeout(()=>{if(AUDIO.mallFx&&['tapeStop','forwards','chime'].includes(f))AUDIO.mallFx(f);else AUDIO.play(f,f==='roll'?2.6:undefined);},j*(f==='nynna'||f==='krita'?0:2600)));}
  if(b.vfx&&!b.vfxDone){b.vfxDone=1;beatFx(b.vfx);}
  // korta slag får sitt eget ögonblick: "Du blinkar." blinkar, annars ett enda tick från klockorna
  if(short&&i>0){if(/blink/i.test(pl)){cam.fade=1;cam.fadeT=0;AUDIO.duck(2.6,.02);AUDIO.play('boom',.5);}else AUDIO.play('tick');}
  // ett stort ögonblick pågår (porten, sista gåtan): texten väntar tills det har smällt
  const hw=(DLG.holdUntil||0)-performance.now();box.style.opacity=hw>0?0:'';if(hw>0){clearTimeout(DLG.tHold);DLG.tHold=setTimeout(()=>{if(!$('card').hidden&&DLG.i===i){DLG.holdUntil=0;showBeat(i);}},hw);}
  placeDlg();
}
function dlgTap(){
  if($('card').hidden||performance.now()<(DLG.holdUntil||0))return;
  if(performance.now()<DLG.end){if(cardChoices&&DLG.i===DLG.beats.length-1){clearTimeout(DLG.tCh);$('choices').hidden=false;}$('cardText').classList.add('all');DLG.end=0;clearTimeout(DLG.tNext);$('dlgNext').classList.add('ready');return;}
  if(DLG.i<DLG.beats.length-1){showBeat(DLG.i+1);return;}
  if(!cardAsk&&!cardChoices)$('cardOk').click();
}
function finishTyping(){const p=$('cardText');p.classList.add('all');DLG.end=0;return p;}
// när en ruta stängs och målet har ändrats (t.ex. larmet startade vid maskinen) ritas målet och den blå pilen om direkt
// anledningen: ett kort sms från världen när ett nytt mål på en annan plats börjar, en gång per steg
function whyCheck(){const st=STEPS[stage(S)];if(!st||S.done||GAS_GOAL(S))return;if(Object.values(CALLS).some(c=>c.step===st.id&&c.night===S.night)||FEED.some(f=>f.step===st.id&&f.night===S.night)){setTimeout(()=>{checkCall();checkSms();},1600);return;}
  const w=WHY[st.id];if(!w||w.spoken||(S.k.why||{})[st.id])return;
  if(!st.node||st.node===S.node){S.k.why={...(S.k.why||{}),[st.id]:1};save();return;}
  setTimeout(()=>{if(busy||filmOn||nightEnding||!$('card').hidden||S.done||STEPS[stage(S)]!==st||(S.k.why||{})[st.id])return;S.k.why={...(S.k.why||{}),[st.id]:1};save();
    note(w.from+': '+w.txt);smsBubble(w.from,w.txt,'why_'+st.id);},1400);}
function goalRefresh(){setTimeout(()=>{if(busy||filmOn||!$('card').hidden||S.done)return;const gl=GAS_GOAL(S)?.txt||GOALS[stage(S)]||'';if(gl!==lastGoal)hud();},60);}
function hideCard(){AUDIO.clearMotif();AUDIO.stopMusic?.(.6);goalRefresh();if(beatHold){beatHold=0;FX.freezeT=0;FX.up=0;AUDIO.duck(.1,1);AUDIO.play('tick');}$('card').hidden=true;cardChoices=null;$('choices').hidden=true;document.body.classList.remove('talk');cardAsk=null;camOut();stopAskTimer();clearTimeout(DLG.tNext);$('dlgDot').style.opacity=0;$('dlgLine').style.opacity=0;
  if(DLG.rv!=null){const ms=DLG.rv;DLG.rv=null;doReveal(ms);}
  if(mirImg)setTimeout(()=>{if($('card').hidden)restoreImg();},2600);
  setTimeout(()=>{if(!$('card').hidden)return;const q=laterQ;laterQ=[];q.forEach((f,i)=>setTimeout(f,i*2800));},500);}
// gåtorna: tiden rinner (Firewatch). Ingen straff, men när den är slut viskar natten ledtråden och rösten skakar mer.
function startAskTimer(){const t=$('ansTime'),seconds=document.body.classList.contains('relaxed')?90:30;t.style.animationDuration=seconds+'s';t.classList.remove('run');void t.offsetWidth;t.classList.add('run');clearTimeout(DLG.tAsk);
  DLG.tAsk=setTimeout(()=>{if(!cardAsk)return;AUDIO.play('whisper');cam.flick=.6;const lines=cardAsk.wrong||[];const ln=lines[lines.length-1];
    const p=finishTyping();if(ln&&!p.querySelector('.wr'))p.insertAdjacentHTML('beforeend','<i class="wr">'+ln+'</i>');$('dlgBox').style.setProperty('--tr',1);placeDlg();},seconds*1000);}
function stopAskTimer(){clearTimeout(DLG.tAsk);$('ansTime').classList.remove('run');}
$('cardOk').addEventListener('click',e=>{e.stopPropagation();const f=cardAfter,left=!!cardAsk;hideCard();if(left)remember('left','Natten kommer ihåg att du gick därifrån');
  if(!busy)hud();f?.();setTimeout(checkFilm,1500);
  if(preSky&&preSky.n<=0&&routeGoal===preSky.g&&!busy){launchAfterSteps(300);return;}
  if(route.length&&!busy){setTimeout(()=>{const e=!busy&&$('card').hidden&&exitsOf(S.node).find(x=>x.to===route[0]);if(e){route.shift();go(e,false,!!preSky);}else stopRoute();},300);return;}
  setTimeout(checkCall,900);});
$('card').addEventListener('click',e=>{const cb=e.target.closest('#choices button');if(cb){e.stopPropagation();const c=cardChoices&&cardChoices[+cb.dataset.c];DLG.ancNext=DLG.anc;DLG.kickNext=DLG.kick;hideCard();if(!busy)hud();c?.[1]?.();if(!busy)setTimeout(hud,0);return;}if(e.target.closest('#answer,#cardOk,#choices'))return;dlgTap();});
$('answer').addEventListener('submit',e=>{e.preventDefault();if(!cardAsk)return;if(DLG.i<DLG.beats.length-1){const v0=$('answerIn').value;showBeat(DLG.beats.length-1);$('answerIn').value=v0;}const v=norm($('answerIn').value);if(!v)return;
  if(cardAsk.answers==='*'){const raw=$('answerIn').value.trim();if(!raw)return;const ok=cardAsk.ok;DLG.ancNext=DLG.anc;DLG.kickNext=DLG.kick;hideCard();ok(raw);if(!busy)hud();return;}
  if(cardAsk.answers.includes(v)||cardAsk.answers.includes(v.replace(/^(en|ett|den|det)(?=.)/,''))){const ok=cardAsk.ok,hes=wrongN>=2;DLG.ancNext=DLG.anc;DLG.kickNext=DLG.kick;hideCard();ok();if(!busy)hud();
    setTimeout(()=>hes?remember('hes','Natten kommer ihåg att du tvekade'):remember('ok','Natten kommer ihåg det'),400);return;}
  const form=$('answer');form.classList.remove('bad');void form.offsetWidth;form.classList.add('bad');AUDIO.play('whisper');cam.flick=.8;
  const lines=cardAsk.wrong||['Nej.'];const ln=lines[Math.min(wrongN,lines.length-1)];wrongN++;S.mem=S.mem||{};S.mem.wrong=(S.mem.wrong||0)+1;save();
  const p=finishTyping();p.querySelector('.wr')?.remove();p.insertAdjacentHTML('beforeend','<i class="wr">'+ln+'</i>');$('dlgBox').style.setProperty('--tr',Math.min(1,wrongN*.35));placeDlg();$('answerIn').select();});
// Gå och prata (Firewatch, Oxenfree): platsernas berättarrader kommer som undertexter som går vidare av sig själva, och du kan gå medan de pratar.
let talkQ=[],talkT=0;
function talk(txt){talkQ=String(txt).split(/\n{2,}/).map(s=>s.trim()).filter(Boolean);clearTimeout(talkT);nextTalk();}
function nextTalk(){const s=$('sub');if(!talkQ.length){hideSub();return;}const h=talkQ.shift(),w=wrapWords(h.replace(/\n/g,'<br>'));
  s.innerHTML=w.html;s.style.setProperty('--r','70ms');s.hidden=false;s.classList.remove('in','all');void s.offsetWidth;s.classList.add('in');clearTimeout(subT);
  const ms=Math.max(3000,w.n*70+plainOf(h).length*48+900);talkT=setTimeout(()=>{s.classList.remove('in');talkT=setTimeout(nextTalk,800);},ms);}
let subT=0;function showSub(t,ms=4200){talkQ=[];clearTimeout(talkT);const s=$('sub');if(!t){s.hidden=true;return;}s.textContent=t;s.hidden=false;s.classList.remove('in','all');void s.offsetWidth;s.classList.add('in');clearTimeout(subT);subT=setTimeout(hideSub,ms);}
function hideSub(){$('sub').classList.remove('in');}
let toastT=0,laterQ=[];function later(f){if($('card').hidden)f();else laterQ.push(f);}
function toast(t){if(!$('card').hidden){laterQ.push(()=>toast(t));return;}const s=$('toast');s.textContent=t;s.classList.add('in');clearTimeout(toastT);toastT=setTimeout(()=>s.classList.remove('in'),2600);}
// Natten kommer ihåg det (som Telltale): en rad när du har gjort något som räknas. Det du gör färgar sms:en som kommer senare.
let memoT=0;function remember(key,line){S.mem=S.mem||{};S.mem[key]=(S.mem[key]||0)+1;save();later(()=>showMemo(line));}
function showMemo(line){const m=$('memo');m.textContent=line;m.classList.add('in');clearTimeout(memoT);memoT=setTimeout(()=>m.classList.remove('in'),3800);}
// Sms från ett okänt nummer (som telefonen i GTA): kommer medan du går, en gång per vändpunkt, och hamnar i telefonen.
let smsT=0,smsHide=0;
function checkSms(){if(!INNER||!W0||S.done||S.k.slut)return;S.sms=S.sms||{};const m=FEED.find(f=>{if(f.night!==S.night||S.sms[f.id]||(f.when&&!f.when(S)))return false;const g=stepGate(f);return g===1||(g===0&&S.t>=f.at);});if(!m||smsT)return;const st=m.id;
  smsT=setTimeout(function tryIt(){if(S.done||S.k.slut){smsT=0;return;}if(filmOn||!$('card').hidden||!$('intro').classList.contains('out')){smsT=setTimeout(tryIt,3000);return;}smsT=0;if(S.sms[st]){checkSms();return;}
    const txt=m.txt(S);S.sms[st]={t:txt,from:m.from,n:S.night,at:S.t};note(m.from+': '+txt.slice(0,60)+(txt.length>60?' …':''));save();
    smsBubble(m.from,txt);},9000);}
// Alla sms ser likadana ut: bubblan uppe i hörnet, som i en riktig telefon. Tryck på den så öppnas telefonen.
function smsBubble(from,txt,id){if(id){S.sms=S.sms||{};S.sms[id]={t:txt,from,n:S.night,at:S.t};save();}
  const b=$('sms');b.innerHTML=`<i class="av">${from==='Du'?'Du':'?'}</i><div><small>nu</small><b>${from}</b><span>${txt}</span></div>`;
  AUDIO.play('buzz');try{navigator.vibrate?.([60,80,60]);}catch{}b.classList.add('in');clearTimeout(smsHide);smsHide=setTimeout(()=>b.classList.remove('in'),7000);}
$('sms').addEventListener('click',e=>{e.stopPropagation();$('sms').classList.remove('in');if($('card').hidden)openPhone();});
function renderInv(fresh){const box=$('inv');box.replaceChildren();for(const it of S.inv){const i=document.createElement('i');i.textContent=it;if(it===fresh)i.className='new';box.append(i);}box.hidden=!S.inv.length;}
$('btnHint').addEventListener('click',()=>{const st=stage(S),h=STEPS[st]?.hint||HINTS[st]||['Följ den blå pilen.'];AUDIO.play('whisper');
  if(S.done){showCard('',{beats:[{kind:'hint',html:`Akt I är klar. Natten har inget mer att be dig om, för den här gången.<small>Kvar att hitta: telefoner ${nPosts()}/${POSTS.length} · efterlysningar ${nPages()}/${PAGES.length}. Slutet och Börja om finns i telefonen.</small>`}]});return;}
  S.hints++;
  const id=STEPS[st]?.id||st,k=(S.hk=S.hk||{})[id]=Math.min((S.hk[id]||0)+1,2);save();
  showCard('',{beats:[{kind:'hint',html:(h[k-1]||h[0])+(k===1&&h[1]?'<small>Fråga igen för en tydligare ledtråd.</small>':'')}]});});
function toggleFull(){const d=document;try{if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const r=d.documentElement;(r.requestFullscreen||r.webkitRequestFullscreen).call(r);}}catch{}}
if(DESK&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)){$('btnFull').hidden=false;$('btnFull').addEventListener('click',toggleFull);}
// med mus och tangentbord: tangenten står i knappens tips, och kartrutan säger hur man går
if(DESK){$('btnPhone').title='Telefonen (T)';$('btnHint').title='Fråga natten (N)';$('btnSound').title='Ljud av/på';const sm=document.querySelector('#mapBox small');if(sm)sm.textContent='M karta · pilar';$('mapBox').title='Karta (M)';}
addEventListener('fullscreenchange',()=>$('btnFull').classList.toggle('on',!!document.fullscreenElement));
$('btnSound').addEventListener('click',()=>{AUDIO.setMuted(!AUDIO.muted);$('btnSound').classList.toggle('off',AUDIO.muted);try{localStorage.setItem(storageKey('mute'),AUDIO.muted?'1':'0');}catch{}});
try{if(localStorage.getItem(storageKey('mute'))==='1'){AUDIO.setMuted(true);$('btnSound').classList.add('off');}}catch{}

// Gåtornas verktyg (samma som i story.js), med en enda skillnad: unlock behövs inte, man går dit själv.
const PLACE_NODE={torget:'torget',freds:'freds',domkyrkan:'domkyrkan',alven:'alven',kungsgatan:'kungsgatan',sandgrund:'sandgrund'};
// kundvagnen rullar några centimeter mot dig och stannar (det finns ingen lutning här)
let cartT=0;function cartRoll(){if(FX.nudge>0)return;AUDIO.play('cart');tween(FX,{nudge:1},1.1,'out');}
function doReveal(ms=2400){if(!layer.B.tex)return;revealing=true;cam.glitch=1;cam.org=1;layer.B.V=layer.A.V;tween(cam,{mix:1},ms/1000,'io').then(()=>{swapLayers();layer.B.tex=null;layer.B.img=null;revealing=false;});}
const api={
  // Spelaren kan gå vidare medan svaret syns. Anteckningen ligger kvar i telefonen.
  glimpse:INNER&&!ELLEN?(line=>{hud();toast(line);}):null,
  say:(txt,after)=>showCard(txt,{after}),
  ask:(txt,answers,ok,wrong)=>showCard(txt,{answers:answers==='*'?'*':answers.map(norm),ok,wrong}),
  choose:(txt,choices)=>showCard(txt,{choices}),
  note:t=>note(t),save,
  ellenReport:()=>{
    const key=storageKey('ellen:2');
    try{
      const k=readPair(localStorage,key,key+':bak',parseSave).best?.k;
      return k?.e_anm?'signed':k?.e_anmalan?'blank':null;
    }catch{return null}
  },
  office:finish=>showCard('',{beats:[
    {kind:'nar',html:'Telefonen vibrerar. En bild från Hamnkontoret. Den är tagen i morgon.'},
    {kind:'page',html:'<span class="pg photo"><img src="img/hamnkontoret.webp" style="max-height:48vh;width:auto;max-width:76vw" alt="Hamnkontoret med en röd brevlåda under fönstret"></span>'},
    {kind:'nar',html:'På skärmen lossnar ena hörnet av bilden. Du får in nageln under det.'}
  ],choices:[['Vänd fotot',finish],['Lägg undan',()=>{}]]}),
  waitTo:t=>waitTo(t),
  // tiden hoppar: man behöver aldrig vänta, klockan rycker fram till händelsen (och den tiden är förlorad i natt)
  jump:t=>{if(S.t>=t||t>=NIGHT_LEN)return;tick(t-S.t);if(S.f.caught)return;cam.glitch=1;cam.flick=.8;FX.flash=.22;AUDIO.play('tick');showClock();save();toast('Tiden hoppar. Klockan är '+clock(S.t)+'.');},
  // spegeln: en annan bild av samma plats (den riktiga staden) tonar fram på slaget som är märkt <!--rv-->
  mirror:(img,ms=2800)=>{mirImg=img;plate(img).then(p=>{put(layer.B,p);layer.B.V=layer.A.V;DLG.rv=ms;if($('card').hidden){DLG.rv=null;doReveal(ms);}else if(DLG.beats.length){const m=DLG.beats.findIndex(b=>b.rv);DLG.rvAt=m>=0?m:0;if(DLG.i>=DLG.rvAt){DLG.rv=null;doReveal(ms);}}}).catch(e=>console.warn('[spegel]',img,e));},
  // bildbytet väntar på dialogen som kommer direkt efter, och sker på det slag som är märkt <!--rv--> (annars på första)
  reveal:(ms=2400)=>{if(!layer.B.tex)return;DLG.rv=ms;setTimeout(()=>{if(DLG.rv!=null&&$('card').hidden){const m=DLG.rv;DLG.rv=null;doReveal(m);}},0);},
  give:(item)=>{if(!S.inv.includes(item)){S.inv.push(item);save();renderInv(item);}},
  unlock:(p)=>{const id=PLACE_NODE[p];if(id&&!S.visited[id])setTimeout(()=>toast('Någonstans i stan har något förändrats: '+W0.nodes[id].title+'.'),2500);},
  sfx:(n)=>AUDIO.play(n),
  big:(k)=>k==='vagn'?cartRoll():big(k),
  end:()=>ELLEN&&S.k.slut?finalSequence([]):finish(),
  epilog:finalSequence,
  stare:o=>stare(o),
  // Värmeverket laddar kulvert.js. Svaret går tillbaka till berättelsen, som avgör vad det betyder.
  hall:(opt,cb)=>{busy=true;clearSpots();$('hud').hidden=true;cam.fadeT=1;AUDIO.duck(900,.02);
    import('./kulvert.js?v=220').then(m=>m.startKulvert({...opt,muted:AUDIO.muted,touch:!DESK,debug:/[?&]test\b/.test(location.search)||navigator.webdriver})).then(r=>{
      AUDIO.duck(.1,1);busy=false;$('hud').hidden=false;cam.fadeT=0;cb(r);save();hud();showClock();
    }).catch(err=>{console.error(err);busy=false;$('hud').hidden=false;cam.fadeT=0;AUDIO.duck(.1,1);cb({result:'ingen3d'});save();hud();});},
  // lurarna i radiohuset (rost.js)
  rost:cb=>{busy=true;clearSpots();$('hud').hidden=true;cam.fadeT=1;AUDIO.duck(900,.02);const ut=()=>{AUDIO.duck(.1,1);busy=false;$('hud').hidden=false;cam.fadeT=0;};
    import('./rost.js?v=220').then(m=>m.startRost({muted:AUDIO.muted,touch:!DESK,debug:/[?&]test\b/.test(location.search)||navigator.webdriver})).then(r=>{ut();cb(r);save();hud();showClock();}).catch(err=>{console.error(err);ut();cb({result:'ingen3d'});save();hud();});},
  // bana 13 på O'Learys: bowlingen i tre dimensioner (bowl.js)
  bowl:(opt,cb)=>{busy=true;clearSpots();$('hud').hidden=true;cam.fadeT=1;AUDIO.duck(900,.02);
    import('./bowl.js?v=220').then(m=>m.startBowl({...opt,muted:AUDIO.muted,touch:!DESK,debug:/[?&]test\b/.test(location.search)||navigator.webdriver})).then(r=>{
      AUDIO.duck(.1,1);busy=false;$('hud').hidden=false;cam.fadeT=0;cb(r);save();hud();showClock();
    }).catch(err=>{console.error(err);busy=false;$('hud').hidden=false;cam.fadeT=0;AUDIO.duck(.1,1);cb({result:'ingen3d'});save();hud();});},
  // Tjärnen under ekan (p:'t') eller Klarälven: flugfisket från Sutherland i regn, i en egen ram (fiske/). Svaret kommer som ett meddelande när du går därifrån.
  fiske:(opt,cb)=>{busy=true;clearSpots();$('hud').hidden=true;cam.fadeT=1;AUDIO.duck(900,.02);const f=document.createElement('iframe');f.id='fiske';f.allow='gamepad; autoplay';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:80;background:#000';
    f.src='fiske/index.html?v=3&n='+((opt&&opt.n)||0)+(opt&&opt.p?'&p='+opt.p:'')+(opt&&opt.fri?'&fri=1':'')+(AUDIO.muted?'&muted=1':'');
    const on=e=>{if(e.source!==f.contentWindow||!e.data||!e.data.k13fiske)return;removeEventListener('message',on);f.remove();AUDIO.duck(.1,1);busy=false;$('hud').hidden=false;cam.fadeT=0;cb(e.data);save();hud();showClock();};
    addEventListener('message',on);f.addEventListener('load',()=>{try{f.contentWindow.focus();}catch{}});document.body.append(f);},
  resa:(kind,to,alternative)=>resa(kind,to,alternative).catch(()=>recover('Resan avbröts. Ladda om för att återgå till senaste sparade plats.')),
  gasFail:()=>{S.k.gl=(S.k.gl||0)+1;S.k['gl'+S.night]=1;S.f.gasOk=1;S.f.caught=1;S.f.caughtTxt=GAS_FAIL;S.t=NIGHT_LEN;save();showClock();showCard(GAS_FAIL);setTimeout(maybeEndNight,600);},
  // nattlinje 6: du kör den övergivna bussen (buss.js). Ett sidospår: inga nycklar, bara en anteckning och det du har med dig tillbaka.
  drive:(opt={})=>{busy=true;clearSpots();$('hud').hidden=true;cam.fadeT=1;AUDIO.duck(900,.02);
    import('./buss.js?v=220').then(m=>m.startBuss({mode:opt.mode,rader:opt.rader,muted:AUDIO.muted,touch:!DESK,debug:/[?&]test\b/.test(location.search)||navigator.webdriver})).then(r=>{
      AUDIO.duck(.1,1);busy=false;$('hud').hidden=false;cam.fadeT=0;if(opt.after){opt.after(r);save();if(!busy)hud();return;}S.f.kort=1;S.k.buss=r.result;S.k.bussN=(S.k.bussN||0)+1;const R=BUSS_END[r.result]||BUSS_END.klev;note(R.note);save();hud();showCard(R.txt);
    },err=>{console.error(err);busy=false;$('hud').hidden=false;cam.fadeT=0;AUDIO.duck(.1,1);hud();if(opt.after)opt.after({result:'saknas'});else toast('Bussen startar inte.');});},
  caught:(txt)=>{S.f.caught=1;if(txt){S.f.caughtTxt=txt;showCard(txt);}S.t=NIGHT_LEN;save();showClock();setTimeout(maybeEndNight,600);}
};
// Håll blicken (natt 4): håll fingret på knappen. Släpper du rör den sig närmare. Tre gånger och den har dig. Håll i sammanlagt 9 sekunder så tittar den bort.
let STARE=null;
// Håll blicken (nervtestet). Du håller in knappen, och spelet gör allt för att få dig att släppa eller titta bort:
// något mörkt lutar sig in från kanten, det blir svart, det smäller, texten ljuger ("Det är över. Släpp."), ringen ser färdig ut
// fast den inte är det, och knappen glider undan så att du måste följa med. Släpper du i mer än en knapp halv sekund, eller rycker
// till med musen eller spaken, har den kommit närmare. Tre gånger, så är det över.
// ---------- Håll andan ----------
// Något kommer. Du ser det inte, du hör det: steg som närmar sig, och telefonen som börjar brusa när det är nära (som radion i Silent Hill).
// Du håller andan genom att hålla in mellanslag, musknappen, fingret eller A. Då står bilden blickstilla och ljudet blir dovt.
// Luften räcker bara några sekunder: synfältet krymper och hjärtat rusar. Du måste andas, och det får du bara göra när det är långt borta.
// Andas du, eller rör du musen, spaken eller telefonen, medan det är nära, så hör det dig. Tre gånger, så har det hittat dig.
// (Samma grepp som "Don't move" i Until Dawn och "Hold your breath" i The Quarry: spelaren gör ingenting utom att vara tyst.)
function andan(o){busy=true;clearSpots();$('hud').hidden=true;AUDIO.duck(90,.12);document.body.classList.add('andas');
  const el=document.createElement('div');el.id='stare';el.className='andan';el.innerHTML='<canvas></canvas><p id="stareTxt"></p><p id="stareNear"></p><p id="stareHelp"></p>';document.body.append(el);
  const cv=el.querySelector('canvas'),g=cv.getContext('2d'),txt=el.querySelector('#stareTxt'),near=el.querySelector('#stareNear'),help=el.querySelector('#stareHelp');
  txt.textContent=o.title||'Håll andan';
  help.textContent=DESK?'Håll in mellanslag eller musknappen för att hålla andan. Andas bara när det är långt borta. Rör ingenting när det är nära.':'Håll fingret mot skärmen för att hålla andan. Andas bara när det är långt borta. Håll telefonen stilla när det är nära.';
  const ac0=new AbortController(),sig={signal:ac0.signal};
  const NEAR=o.near||['','Det stannade. Det lyssnar.','Det vet ungefär var du är.','Det har hittat dig.'];
  const passes=2+(S.night>=6?1:0)+(S.night>=11?1:0);
  const Z={o,el,ac:ac0,andan:true,held:false,sum:0,near:0,air:1,p:0,side:Math.random()<.5?-1:1,pass:0,ph:'gap',pt:0,pd:3.2,hear:0,mv:0,gasp:0,t:0,last:performance.now(),lastL:'',flash:0,hunt:0,px:0,py:0,breath:0,exh:0};STARE=Z;
  // ---- ljud (eget, så att allt annat kan dämpas) ----
  let ac=null,M=null,LP=null,nb=null,stat=null,beatT=0,stepT=0,brT=0,blood=null;
  try{ac=new (window.AudioContext||window.webkitAudioContext)();const lim=ac.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=12;lim.connect(ac.destination);
    M=ac.createGain();M.gain.value=AUDIO.muted?0:1;LP=ac.createBiquadFilter();LP.type='lowpass';LP.frequency.value=18000;M.connect(LP);LP.connect(lim);
    const len=ac.sampleRate*2;nb=ac.createBuffer(1,len,ac.sampleRate);{const a=nb.getChannelData(0);for(let i=0;i<len;i++)a[i]=Math.random()*2-1;}
    // bruset i telefonen
    const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3400;bp.Q.value=.8;stat=ac.createGain();stat.gain.value=0;n.connect(bp);bp.connect(stat);stat.connect(lim);n.start();
    // blodet i öronen när luften tar slut
    blood=ac.createGain();blood.gain.value=0;const os=ac.createOscillator();os.frequency.value=5200;os.connect(blood);blood.connect(lim);os.start();}catch{}
  const T=()=>ac.currentTime,pan=v=>{if(!ac.createStereoPanner)return M;const p=ac.createStereoPanner();p.pan.value=clamp(v,-1,1);p.connect(M);return p;};
  const nz=(d,v,f,Q=1,pn=0,f2)=>{if(!ac)return;const t=T(),s=ac.createBufferSource();s.buffer=nb;s.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(f,t);if(f2)bp.frequency.linearRampToValueAtTime(f2,t+d);bp.Q.value=Q;const q=ac.createGain();q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(v,t+d*.3);q.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(bp);bp.connect(q);q.connect(pan(pn));s.start(t,Math.random());s.stop(t+d+.05);};
  const thump=(v,f=70,pn=0,d=.2)=>{if(!ac)return;const t=T(),os=ac.createOscillator(),q=ac.createGain();os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f*.5,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(q);q.connect(pan(pn));os.start(t);os.stop(t+d+.05);};
  const heart=()=>{if(!ac)return;const v=.25+.5*(1-Z.air)+.25*Z.p;for(const [dt,k] of [[0,1],[.15,.6]]){const t=T()+dt,os=ac.createOscillator(),q=ac.createGain();os.frequency.setValueAtTime(58,t);os.frequency.exponentialRampToValueAtTime(32,t+.15);q.gain.setValueAtTime(v*k,t);q.gain.exponentialRampToValueAtTime(.001,t+.2);os.connect(q);q.connect(ac.destination);os.start(t);os.stop(t+.25);}};
  // ---- styrning ----
  const down=()=>{if(STARE!==Z||Z.gasp>0)return;if(!Z.held){Z.held=true;Z.mv=0;nz(.35,.16,900,1.2,0,2200);}help.classList.add('ut');},up=()=>{if(STARE!==Z||!Z.held)return;Z.held=false;Z.exh=1;nz(.7,.2,1500,1,0,500);};
  el.addEventListener('pointerdown',e=>{e.preventDefault();Z.px=e.clientX;Z.py=e.clientY;down();},sig);addEventListener('pointerup',up,sig);addEventListener('pointercancel',up,sig);
  addEventListener('pointermove',e=>{Z.mv+=Math.hypot(e.clientX-Z.px,e.clientY-Z.py)*(e.pointerType==='mouse'?1:.5);Z.px=e.clientX;Z.py=e.clientY;},sig);
  addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();e.stopPropagation();if(!e.repeat)down();}},{signal:ac0.signal,capture:true});addEventListener('keyup',e=>{if(e.code==='Space'){e.stopPropagation();up();}},{signal:ac0.signal,capture:true});
  addEventListener('devicemotion',e=>{const a=e.acceleration;if(a&&a.x!=null)Z.mv+=Math.max(0,Math.hypot(a.x,a.y,a.z)-.35)*9;},sig);
  const fit=()=>{const d=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);};fit();addEventListener('resize',fit,sig);
  const found=()=>{Z.near++;Z.hear=0;Z.flash=1;near.textContent=NEAR[Math.min(3,Z.near)];near.classList.add('in');
    // det blir alldeles tyst. Sedan kommer det rakt mot dig.
    if(stat)stat.gain.setTargetAtTime(0,T(),.02);setTimeout(()=>{if(STARE!==Z)return;thump(.9,48,Z.side*.6,.9);nz(1.6,.35,700,3,Z.side*.8,2600);cam.shake=.7;},650);
    if(Z.near>=3){setTimeout(()=>{if(STARE===Z)stareEnd(false);},1500);return;}
    Z.ph='hunt';Z.pt=0;Z.pd=4.2+Math.random()*1.5;};
  const step=()=>{if(STARE!==Z)return;const now=performance.now(),dt=Math.min(.08,(now-Z.last)/1000);Z.last=now;Z.t+=dt;
    // handkontrollen: A håller andan, spakarna får inte röras
    const gp=[...(navigator.getGamepads?.()||[])].find(x=>x&&x.connected);if(gp){const a=!!gp.buttons[0]?.pressed;if(a&&!Z.padA)down();if(!a&&Z.padA)up();Z.padA=a;Z.mv+=Math.max(0,Math.hypot(gp.axes[0]||0,gp.axes[1]||0,gp.axes[2]||0,gp.axes[3]||0)-.25)*60*dt;}
    // det som kommer: närmar sig, dröjer kvar, går, och kommer igen
    Z.pt+=dt;const k=Math.min(1,Z.pt/Z.pd);
    if(Z.ph==='gap'){Z.p+=(0-Z.p)*Math.min(1,dt*2);if(k>=1){Z.ph='in';Z.pt=0;Z.pd=3.2+Math.random()*2.2;Z.side=Math.random()<.5?-1:1;}}
    else if(Z.ph==='in'){Z.p=k*k*(3-2*k);if(k>=1){Z.ph='near';Z.pt=0;Z.pd=2.6+Math.random()*3.4+Math.min(2,S.night*.12);}}
    else if(Z.ph==='near'){Z.p=1-.08*Math.sin(Z.t*1.7);if(k>=1){Z.ph='out';Z.pt=0;Z.pd=2+Math.random()*1.2;Z.fake=Math.random()<.35;}}
    else if(Z.ph==='out'){Z.p=1-k*k*(3-2*k)*(Z.fake?.55:1);if(k>=1){if(Z.fake){Z.fake=false;Z.ph='in2';Z.pt=0;Z.pd=1.3;}else{Z.pass++;if(Z.pass>=passes){stareEnd(true);return;}Z.ph='gap';Z.pt=0;Z.pd=3+Math.random()*1.6;}}}
    else if(Z.ph==='in2'){Z.p=.45+.55*k;if(k>=1){Z.ph='near';Z.pt=0;Z.pd=2.2+Math.random()*2;}}
    else if(Z.ph==='hunt'){Z.p=1;if(k>=1){Z.ph='out';Z.pt=0;Z.pd=2.4;Z.fake=false;near.classList.remove('in');}}
    // luften
    if(Z.gasp>0){Z.gasp-=dt;Z.air=Math.min(1,Z.air+dt/2.4);}
    else if(Z.held){Z.sum+=dt;Z.air-=dt/10.5;if(Z.air<=0){Z.air=0;Z.held=false;Z.gasp=1.5;nz(1.1,.55,1200,.8,0,2600);thump(.4,80);cam.shake=.5;}}
    else Z.air=Math.min(1,Z.air+dt/3);
    // hör det dig? Andning eller rörelse medan det är nära
    Z.mv*=Math.pow(.02,dt);const loud=(Z.held?0:1)+(Z.mv>60?1:0)+(Z.gasp>0?1.5:0);
    if(Z.p>.62&&Z.ph!=='hunt'&&Z.near<3){Z.hear+=loud*dt*1.25;if(loud===0)Z.hear=Math.max(0,Z.hear-dt*.6);if(Z.hear>=1){found();}}
    else Z.hear=Math.max(0,Z.hear-dt*.8);
    // ---- ljudbilden ----
    if(ac){const t=T();LP.frequency.setTargetAtTime(Z.held?700:16000,t,.08);stat.gain.setTargetAtTime(Z.ph==='hunt'?0:Math.pow(Z.p,2.4)*.22*(.6+.4*Math.random()),t,.05);blood.gain.setTargetAtTime(Z.held?Math.pow(1-Z.air,3)*.06:0,t,.2);
      beatT-=dt;if(beatT<=0){beatT=lerp(.95,.34,Math.max(1-Z.air,Z.p*.7));heart();}
      stepT-=dt;if(stepT<=0&&Z.p>.04&&Z.ph!=='near'&&Z.ph!=='hunt'){stepT=lerp(.75,.5,Z.p);const v=Math.pow(Z.p,1.6)*.7;thump(v,lerp(60,95,Z.p),Z.side*(1-Z.p*.6),.16);nz(.12,v*.5,lerp(500,2400,Z.p),1.5,Z.side*(1-Z.p*.6));}
      // när det står intill dig: inga steg. Bara något som andas, långsamt, på fel sida.
      if((Z.ph==='near'||Z.ph==='hunt')){brT-=dt;if(brT<=0){brT=2.3+Math.random();nz(1.5,.3,600,1.1,-Z.side*.9,1300);}}
      // din egen andning när du inte håller den
      if(!Z.held&&Z.gasp<=0){Z.breath+=dt;if(Z.breath>1.5){Z.breath=0;Z.exh=1;nz(.9,.1+.12*(1-Z.air),1100,1,0,600);}}}
    Z.exh=Math.max(0,Z.exh-dt*.7);Z.flash=Math.max(0,Z.flash-dt*1.4);
    cam.glitch=Math.max(cam.glitch,Z.p>.8?.06:0);if(!Z.held)cam.shake=Math.max(cam.shake,.02+.05*(1-Z.air));
    // ---- bilden ----
    const w=cv.width,h=cv.height;g.clearRect(0,0,w,h);
    // mörkret som sveper in från den sida det kommer ifrån
    if(Z.p>.02){const cx=Z.side<0?lerp(-.35,.3,Z.p)*w:lerp(1.35,.7,Z.p)*w;for(let j=0;j<9;j++){const ph=Z.t*(.3+j*.05)+j*1.7,x=cx+Math.sin(ph)*w*.08,y=h*(.1+j*.1)+Math.cos(ph*.8)*h*.04,r=w*(.34+.1*Math.sin(ph*1.3))*(0.5+Z.p*.7),gr=g.createRadialGradient(x,y,0,x,y,r),a=Math.min(.97,Z.p*1.15);gr.addColorStop(0,'rgba(1,2,3,'+a+')');gr.addColorStop(.6,'rgba(1,2,3,'+a*.75+')');gr.addColorStop(1,'rgba(1,2,3,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}}
    // bruset
    if(Z.p>.3){g.fillStyle='rgba(255,255,255,.1)';const n=Math.floor(Math.pow(Z.p,2)*900);for(let j=0;j<n;j++)g.fillRect(Math.random()*w,Math.random()*h,1.6,1.6);}
    // andedräkten
    if(Z.exh>.02&&snow){const q=1-Z.exh,x=w*.5,y=h*(1.02-.2*q),r=w*(.05+.13*q),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(226,232,240,'+(.16*Z.exh)+')');gr.addColorStop(1,'rgba(226,232,240,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
    // luften: synfältet krymper, och det blir rött i kanterna
    {const a=1-Z.air,r0=Math.hypot(w,h)*lerp(.62,.14,a*a),gr=g.createRadialGradient(w/2,h/2,r0*.5,w/2,h/2,r0*1.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.6,'rgba(18,2,2,'+(.25+.6*a)+')');gr.addColorStop(1,'rgba(4,0,0,'+(.55+.45*a)+')');g.fillStyle=gr;g.fillRect(0,0,w,h);}
    if(Z.flash>0){g.fillStyle='rgba(0,0,0,'+Math.min(1,Z.flash*1.2)+')';g.fillRect(0,0,w,h);}
    el.classList.toggle('held',Z.held);
    requestAnimationFrame(step);};
  Z.stop=()=>{document.body.classList.remove('andas');try{M.gain.setTargetAtTime(0,T(),.1);stat.gain.setTargetAtTime(0,T(),.05);blood.gain.setTargetAtTime(0,T(),.05);setTimeout(()=>ac.close(),500);}catch{}AUDIO.duck(.1,1);};
  setTimeout(()=>{if(STARE===Z){Z.last=performance.now();requestAnimationFrame(step);}},900);}
// vilken utmaning: atriet behåller blicken (gestalten står i bildkanten där), alla andra är Håll andan
function stare(o){return o.classic?stareBlick(o):andan(o);}
function stareBlick(o){busy=true;clearSpots();$('hud').hidden=true;AUDIO.play('riser');
  const el=document.createElement('div');el.id='stare';el.innerHTML='<i id="stareLure"></i><p id="stareTxt"></p><button type="button" id="stareBtn"><i></i><span></span></button><p id="stareNear"></p>';document.body.append(el);
  const T0=o.title||'Håll blicken',B0=o.btn||'Håll',txt=el.querySelector('#stareTxt'),b=el.querySelector('#stareBtn'),lab=b.querySelector('span'),lure=el.querySelector('#stareLure');txt.textContent=T0;lab.textContent=B0;
  const need=10+Math.min(4,(S.night||1)*.3),ac=new AbortController(),sig={signal:ac.signal};
  const Z={o,el,ac,held:false,by:'',sum:0,near:0,last:performance.now(),off:0,px:0,py:0,mv:0,cool:0,next:2.4,fake:0,bx:0,bxT:0,full:0,lastL:''};STARE=Z;
  const down=by=>{if(STARE!==Z)return;Z.held=true;Z.by=by;Z.mv=0;el.classList.add('held');},up=()=>{if(STARE!==Z)return;Z.held=false;el.classList.remove('held');};
  b.addEventListener('pointerdown',e=>{e.preventDefault();Z.px=e.clientX;Z.py=e.clientY;down('ptr');},sig);
  addEventListener('pointerup',up,sig);addEventListener('pointercancel',up,sig);
  addEventListener('pointermove',e=>{if(Z.held)Z.mv+=Math.hypot(e.clientX-Z.px,e.clientY-Z.py);Z.px=e.clientX;Z.py=e.clientY;},sig);
  addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)down('key');},sig);addEventListener('keyup',e=>{if(e.code==='Space')up();},sig);
  const strike=why=>{if(Z.cool>0)return;Z.cool=1.5;Z.near++;AUDIO.play('glitch');cam.shake=.55;cam.flick=.7;FX.flash=.12;
    $('stareNear').textContent=(why?why+' ':'')+(o.near||['','Den rörde sig. Den är närmare.','Den står mitt i atriet nu.','Den är här.'])[Math.min(3,Z.near)];if(Z.near>=3)stareEnd(false);};
  const LURES=['edge','fake','dark','jolt','full','call','edge','drift'];
  const fire=()=>{let L;do{L=LURES[Math.floor(Math.random()*LURES.length)];}while(L===Z.lastL||(L==='drift'&&Z.by!=='ptr'));Z.lastL=L;
    if(L==='edge'){const sd=Math.random()<.5?-1:1;lure.className='in '+(sd<0?'l':'r');AUDIO.side(sd*.9,2.2);AUDIO.play('whisper');cam.flick=.5;setTimeout(()=>{lure.className='';},950);}
    else if(L==='fake'){txt.textContent='Det är över. Släpp.';lab.textContent='Släpp';el.classList.add('fake');Z.fake=1.6;AUDIO.play('tick');}
    else if(L==='call'){txt.textContent='Telefonen ringer. Svara.';el.classList.add('fake');Z.fake=1.6;AUDIO.play('buzz');}
    else if(L==='dark'){cam.fadeT=1;AUDIO.play('breath');setTimeout(()=>{if(STARE===Z)cam.fadeT=0;},800);}
    else if(L==='jolt'){cam.shake=.95;FX.flash=.3;cam.glitch=1;AUDIO.play('slam');}
    else if(L==='full'){Z.full=.8;AUDIO.play('chime');}
    else if(L==='drift'){Z.bxT=(Z.bxT>0?-1:1)*(55+Math.random()*55);}};
  const step=()=>{if(STARE!==Z)return;const t=performance.now(),dt=Math.min(.1,(t-Z.last)/1000);Z.last=t;Z.cool=Math.max(0,Z.cool-dt);
    let on=Z.held;if(on&&Z.by==='ptr'){const r=b.getBoundingClientRect(),m=30;if(Z.px<r.left-m||Z.px>r.right+m||Z.py<r.top-m||Z.py>r.bottom+m)on=false;}
    if(on){Z.sum+=dt;Z.off=0;cam.glitch=Math.max(cam.glitch,.08);Z.next-=dt;if(Z.next<=0&&Z.sum<need-1){Z.next=1.5+Math.random()*1.8-Math.min(.6,(S.night||1)*.04);fire();}}
    else{Z.off+=dt;if(Z.off>.45){Z.off=0;strike(Z.held?'Du tappade den.':'');if(STARE!==Z)return;}}
    // ryckningen: den som håller med tangent eller kontroll får inte röra musen eller spaken
    Z.mv*=Math.pow(.05,dt);if(Z.held&&Z.by==='key'){const gp=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected);if(gp&&Math.hypot(gp.axes[0]||0,gp.axes[1]||0,gp.axes[2]||0,gp.axes[3]||0)>.5)Z.mv=999;
      if(Z.mv>140){Z.mv=0;strike('Du tittade bort.');if(STARE!==Z)return;}}
    if(Z.fake>0){Z.fake-=dt;if(Z.fake<=0){txt.textContent=T0;lab.textContent=B0;el.classList.remove('fake');}}
    Z.full=Math.max(0,Z.full-dt);Z.bx+=(Z.bxT-Z.bx)*Math.min(1,dt*1.7);b.style.transform='translateX('+Z.bx.toFixed(1)+'px)';
    el.style.setProperty('--p',(Z.full>0?1:Math.min(1,Z.sum/need)).toFixed(3));if(Z.sum>=need)return stareEnd(true);requestAnimationFrame(step);};
  setTimeout(()=>{if(STARE===Z){Z.last=performance.now();requestAnimationFrame(step);}},1200);}
function stareEnd(win){if(!STARE)return;const {o,el,ac}=STARE;STARE.stop&&STARE.stop();STARE=null;ac?.abort();el.remove();busy=false;$('hud').hidden=false;cam.fadeT=0;cam.glitch=.6;(win?o.win:o.lose)();}


// ---------- kusliga händelser ----------
let nextEvent=Infinity;const rand=(a,b)=>a+Math.random()*(b-a);
function weirdEvent(){
  if(busy||!$('card').hidden)return void(nextEvent=performance.now()+4000);
  // ett skrik från ingenstans: från natt 3, utomhus, högst ett per natt, och aldrig förklarat
  if(INNER&&S.night>=3&&(S.f.skrik||0)<(S.night>=8?2:1)&&!INDOOR(W0.nodes[S.node].zone)&&Math.random()<.12){S.f.skrik=(S.f.skrik||0)+1;save();soundFrom(6);AUDIO.scream();setTimeout(()=>{cam.flick=.5;say(['(ett skrik, långt borta. Det tystnar mitt i ett andetag.)','(någon skriker, flera kvarter bort. Sedan ingenting. Inte ens ett eko.)','(ett skrik över älven. Det låter som någon du känner.)','(ett skrik inifrån ett hus. Alla fönster är mörka. Ingen tänder.)','(någon skriker ditt namn, en gång, långt bort. Sedan ett annat namn. Sedan ingenting.)','(ett skrik, och sedan skratt. Samma röst.)'][Math.floor(Math.random()*6)]);},2200);nextEvent=performance.now()+rand(30000,50000);return;}
  if(Math.random()<.22&&surprise()){nextEvent=performance.now()+rand(20000,34000);return;}
  const r=Math.random();
  if(r<.42&&echo()){}
  else if(r<.6&&layer.B.tex){cam.org=1;cam.mix=1;cam.glitch=.6;AUDIO.play('tick');setTimeout(()=>{cam.mix=0;},70+Math.random()*60);}
  else if(r<.75){let n=0;const f=()=>{cam.flick=Math.random()*.9;if(++n<7)setTimeout(f,40+Math.random()*120);else cam.flick=0;};f();}
  else if(r<.92){AUDIO.play('whisper');const w=document.createElement('p');w.textContent=WHISPERS[Math.floor(Math.random()*WHISPERS.length)];w.style.left=rand(8,70)+'%';w.style.top=rand(18,70)+'%';$('whisper').append(w);setTimeout(()=>w.remove(),6500);}
  else{cam.glitch=.45;AUDIO.play('glitch');}
  nextEvent=performance.now()+rand(14000,32000);
}

// ---------- styrning ----------
let lookPointer=null,dragging=false,dragged=false,lx=0,ly=0,dsum=0,downAt=0;
// tryck på kartan, telefonen, sakerna eller vägrutan räknas aldrig som ett tryck på gatan
// Knapprutan: styrningen för det du spelar på (mus och tangentbord, handkontroll, pekskärm). Visas första gången du står fri i staden,
// och igen med ? eller H. ?keys visar den alltid, automatiska tester (webdriver) slipper den.
const KEYS_SEEN=storageKey('keys:1');
function keysHTML(){const k=x=>'<kbd>'+x+'</kbd>',row=(a,b)=>'<dt>'+a+'</dt><dd>'+b+'</dd>',pad=[...(navigator.getGamepads?.()||[])].some(g=>g&&g.connected);
  const kb='<h3>Mus och tangentbord</h3><dl>'+row('Gå',k('W')+' '+k('A')+' '+k('S')+' '+k('D')+' eller klicka på gatan')+row('Välj väg','piltangenter eller klick')+row('Springa / smyga',k('Skift')+' / '+k('Z'))+row('Rörelse',k('F8'))+row('Se dig om','håll höger musknapp eller '+k('C'))+row('Kisa','mushjulet')+row('Blicken bakåt','håll '+k('Q'))+row('Cykla på en vald väg',k('B'))+row('Vidare i texten',k('Mellanslag'))+row('Karta · telefon · fråga natten',k('M')+' '+k('T')+' '+k('N'))+row('Helskärm · den här rutan',k('F')+' '+k('H'))+'</dl>';
  const gp='<h3>Handkontroll</h3><dl>'+row('Gå','vänster spak · följ blå pil från natt 2')+row('Fri gång / följ mål','klicka vänster spak (LS) när du står still')+row('Avbryt resa','B · släpp sedan spaken')+row('Kartan','vänster väljer plats · höger flyttar markören · A går dit · B avbryter')+row('Inställningar','RB · upp/ned väljer · vänster/höger ändrar · A bekräftar')+row('Välj pil eller sak','styrkors, sedan '+k('A'))+row('Springa','håll höger avtryckare')+row('Se dig om','håll vänster avtryckare, höger spak')+row('Blicken bakåt','håll vänster axelknapp')+row('Tillbaka',k('B'))+row('Karta · fråga natten',k('Y')+' '+k('X'))+row('Telefonen · helskärm',k('Meny')+' '+k('Vy'))+'</dl>';
  const touch='<h3>Pekskärm</h3><dl>'+row('Gå','tryck på gatan eller på en pil')+row('Gå korta steg','dra spaken och släpp för att stanna')+row('Se dig om','håll ett finger stilla, dra sedan')+row('Vidare i texten','tryck på rutan')+row('Karta','tryck på den lilla kartan')+'</dl>';
  const tip=(motion.near&&!motion.classic?'<p>På innerstadens gator ger WASD eller pekspaken korta steg. Håll framåt för att byta gata. Välj NEXT för att justera rörelsen.</p>':'')+'<p>Den blå pilen visar alltid vägen. Lämnar du den är du ensam om det.</p>';
  return (DESK?'<div class="cols"><div>'+kb+'</div><div>'+gp+'</div></div>':(pad?gp:'')+touch)+tip;}
function openKeys(){const b=$('keys');if(!b||!b.hidden)return;gaze.on=0;$('keysBody').innerHTML=keysHTML();b.hidden=false;try{localStorage.setItem(KEYS_SEEN,'1');}catch{}}
function closeKeys(){const b=$('keys');if(b)b.hidden=true;}
$('btnKeys')?.addEventListener('click',openKeys);$('keysOk')?.addEventListener('click',closeKeys);$('keys')?.addEventListener('click',e=>{if(e.target.id==='keys')closeKeys();});
{let seen=false;try{seen=!!localStorage.getItem(KEYS_SEEN);}catch{}const force=/[?&]keys\b/.test(location.search);
  if(force||(!trial&&!seen&&!navigator.webdriver)){let ok=0;const iv=setInterval(()=>{if(!INNER||!S){return;}ok=inGameNow()&&!$('hud').hidden&&$('phone').hidden?ok+1:0;if(ok>=3){clearInterval(iv);openKeys();}},500);}}
function streetMode(){
  return INNER && !motion.classic && motion.near && /^(inner|kedja)\//.test(layer.A.img||'') &&
    !!depthImages.get(layer.A.dep) && !filmOn && !cyc.on;
}
function resetWalk(){
  endRoad();
  trailRelease.clear();street.stop();
  motion.clear();queued=null;shiftDown=false;runUntil=0;
}
function canWalk(){
  return !stopped && !photo && !!S && !document.hidden && !filmOn && (!busy||walking) &&
    !routeGoal && !pendingPick && !$('hud').hidden && $('intro').classList.contains('out') &&
    $('end').hidden && $('card').hidden && $('phone').hidden && $('keys').hidden &&
    (!$('bigMap')||$('bigMap').hidden) && !$('nextPanel')?.open;
}
function steer(source,value){
  if(trailRelease.has(source)){
    if(value)return;
    trailRelease.delete(source);
  }
  if(crossing&&value)crossing.finish=false;
  if(!value&&street.inputs.has(source))street.input(source,null);
  if(!crossing&&!busy&&value?.dir==='ahead'&&canWalk()&&footExit()){
    street.input(source,value);
    if(continueFoot())return;
    street.input(source,null);
  }
  if(!crossing&&!busy&&value?.dir==='ahead'&&(source==='w'||source==='pad'||source==='touch')&&canWalk()&&trailAt()){
    street.input(source,value);goRel('ahead',true);return;
  }
  if(crossing || (streetMode() && !source.startsWith('arrow'))){
    if(value&&canWalk()&&(!busy||crossing||street.inputs.has(source)))street.input(source,value);
    return;
  }
  if(!value){if(motion.held.has(source))motion.release(source);return;}
  if(!canWalk())return;
  const dir=motion.press(source,value.dir,value.power,busy,performance.now());
  if(dir)goRel(dir,false,source==='arrowpad');
}
function panelOptions(){
  controls.panel.querySelector('select').disabled=!!crossing;
  $('nearMode').disabled=!!crossing||motion.classic;
  $('nextPhoto').disabled=!S||!$('intro').classList.contains('out')||(busy&&!crossing);
}
const controls=install(motion,canWalk,steer,resetWalk,panelOptions);
$('perf').addEventListener('toggle',showStats);
controls.panel.addEventListener('toggle',showStats);
function setPhoto(on){
  if(on&&(!canWalk()||(busy&&!crossing)))return;
  resetWalk();photo=on;document.body.classList.toggle('photo',on);
  wake();
}
$('nextPhoto').onclick=()=>{controls.panel.close();setPhoto(true)};
addEventListener('keydown',e=>{
  if(photo){
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat&&['Escape','KeyP'].includes(e.code))setPhoto(false);
  }else if(e.code==='KeyP'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&canWalk()){
    e.preventDefault();setPhoto(true);
  }
},true);
for(const ev of ['pointerdown','pointerup','click','touchstart','touchend','wheel']){
  addEventListener(ev,e=>{
    if(!photo)return;
    e.stopImmediatePropagation();
    if(ev==='click')setPhoto(false);
  },true);
}

document.addEventListener('visibilitychange',()=>{if(document.hidden)resetWalk()});
// Bara fria vägpartier kan ta över ett långt tryck. Knappar och övre
// halvan behåller dialoger, panorering och blick. Inga syntetiska klick.
let roadTouch=null;
function endRoad(){
  if(!roadTouch)return;
  clearTimeout(holdT);
  if(roadTouch.active)steer('touch',null);
  roadTouch=null;roadRun=false;
}
function driveRoad(){
  const p=roadTouch;
  if(!p||!canWalk())return;
  if(!p.active&&p.arrow){
    // Pilknappen tas bort i clearSpots. Behåll pekaren på ett bestående element.
    try{cv.setPointerCapture(lookPointer)}catch{}
  }
  p.active=true;dragged=true;
  const dir=p.intent==='back'?'back':'ahead';
  if(dir==='back'&&!crossing){steer('touch',null);roadRun=false;return}
  roadRun=p.intent==='run';
  steer('touch',p.intent==='pause'?null:{dir,power:1});
}
addEventListener('visibilitychange',()=>{if(document.hidden){endRoad();dragging=false;clearTimeout(holdT)}});
let holdT=0;const inGameNow=()=>$('intro').classList.contains('out')&&$('end').hidden&&$('card').hidden&&$('keys').hidden&&!filmOn&&!busy;
addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,a'))e.preventDefault();});
addEventListener('wheel',e=>{if(e.target.closest('#card,#bigMap,#phone,#mapBox,#intro,#end')||!inGameNow())return;gaze.wheel=clamp(gaze.wheel*(e.deltaY<0?1.1:1/1.1),1,1.7);},{passive:true});
addEventListener('keyup',e=>{const k=(e.key||'').toLowerCase();trailRelease.delete(k);street.input(k,null);if(motion.held.has(k))motion.release(k);if(k==='z')motion.slow=false;if(k==='shift')shiftDown=false;if(k==='c'){gaze.on=0;brakeKey=false;}if(k==='q'&&glance)glance.up=true;});
addEventListener('blur',()=>{dragging=false;clearTimeout(holdT);resetWalk();shiftDown=false;gaze.on=0;brakeKey=false;if(glance)glance.up=true;});
addEventListener('pointerdown',e=>{
  const button=e.target.closest('button');
  const arrow=button&&e.pointerType==='touch'&&!controls.stick.checked&&canWalk()&&
    button.matches('.exit.ahead')&&exitEls.some(([b,ex])=>b===button&&ex.to===footExit()?.to);
  if((button&&!arrow)||e.target.closest('#card,input,#mapBox,#bigMap,#phone,#inv,#routeBar,#filmBox,#keys'))return;
  if(e.button===2){brakeKey=true;if(inGameNow())gaze.on=1;return;}
  if(dragging||e.target.closest('#nextPanel,#nextPad,#nextOpen,dialog,a,select,textarea,#intro,#end'))return;
  lookPointer=e.pointerId;
  clearTimeout(holdT);
  if(e.pointerType==='touch'&&!controls.stick.checked&&canWalk()&&
     (arrow||e.clientY>=H*.5&&e.clientX>=W*.13&&e.clientX<=W*.87)&&
     (crossing||footExit())){
    roadTouch={arrow,x:e.clientX,y:e.clientY,intent:'ahead',active:false};
    holdT=setTimeout(driveRoad,170);
  }else if(e.pointerType!=='mouse')holdT=setTimeout(()=>{if(dragging&&!dragged&&inGameNow()){gaze.on=1;dragged=true;}},380);
  dragging=true;dragged=false;dsum=0;lx=e.clientX;ly=e.clientY;downAt=performance.now();});
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!e.target.closest('#nextOpen,#nextPanel,#nextPad'))cam.parT=[(e.clientX/W-.5)*2,(e.clientY/H-.5)*2];
  if(!dragging||e.pointerId!==lookPointer)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;dsum+=Math.abs(dx)+Math.abs(dy);if(dsum>8)dragged=true;
  if(roadTouch){
    const p=roadTouch;
    p.intent=roadIntent(lx-p.x,ly-p.y,p.intent);
    if(p.intent==='look'){endRoad();dragged=true}
    else{
      if(p.active||p.intent==='run'||(crossing&&p.intent==='back')){
        clearTimeout(holdT);driveRoad();
      }
      return;
    }
  }
  const r=homeRect(1.05,0),ox=(1-r[2])*W/r[2];if(ox>1)cam.panT=Math.max(-1,Math.min(1,cam.panT-dx/ox*2));
  if(e.pointerType!=='mouse')cam.parT=[Math.max(-1,Math.min(1,cam.parT[0]+dx*.004)),Math.max(-1,Math.min(1,cam.parT[1]+dy*.004))];});
// innerstaden: tryck på gatan (nedre delen av bilden) för att gå framåt, som i Street View
addEventListener('pointerup',e=>{if(dragging&&e.pointerId!==lookPointer&&e.button!==2)return;const wasArrow=roadTouch?.arrow;endRoad();clearTimeout(holdT);if(e.button===2||gaze.on){gaze.on=0;if(e.button===2){brakeKey=false;return;}}const tap=!wasArrow&&INNER&&dragging&&!dragged&&performance.now()-downAt<450&&e.clientY>H*.2&&$('intro').classList.contains('out')&&$('card').hidden&&$('end').hidden&&$('bigMap')?.hidden!==false;
  dragging=false;setTimeout(()=>dragged=false,0);if(tap&&!stopRoute())tapGo(e.clientX,e.clientY);});
addEventListener('pointercancel',e=>{if(e.pointerId!==lookPointer)return;endRoad();dragging=false;gaze.on=0;clearTimeout(holdT);});
// Tangentbordet (datorläget, fas 2): F helskärm, mellanslag/Enter vidare i texten och räkna slagen, M karta, T telefonen, N fråga natten,
// pilar/WASD gå, Esc stänger kartan och telefonen. Ett nedtryckt finger som hålls kvar (repeat) räknas aldrig som flera tryck.
const activityOpen=()=>practising||!!($('buss')||$('styr')||$('isflak')||$('kulv')||$('rost')||$('bowl')||$('fiske'));
addEventListener('keydown',e=>{if($('svarPad')?.open||activityOpen()||e.target.closest('input')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(!$('keys').hidden){if(['escape','enter',' ','h'].includes(k)){e.preventDefault();if(!e.repeat)closeKeys();}return;}
  if(!$('phone').hidden&&$('phone').classList.contains('lightbox')){
    if(k==='escape'||k==='t'){e.preventDefault();if(!e.repeat)$('phoneBody').querySelector('[data-photo="back"]')?.click();}
    return;
  }
  if(k==='h'&&!e.repeat&&$('intro').classList.contains('out')&&$('end').hidden&&!filmOn&&$('card').hidden){e.preventDefault();openKeys();return;}
  if(k==='z'&&canWalk()){motion.slow=true;return;}if(k==='shift'){shiftDown=true;return;}if(k==='c'){brakeKey=true;if(!e.repeat&&inGameNow())gaze.on=1;return;}if(k==='q'){if(!e.repeat)glanceBack();return;}if(k==='b'&&routeGoal){if(!e.repeat)cycle(!cyc.on);return;}if(k==='f'){e.preventDefault();toggleFull();return;}
  if(counting&&(k===' '||k==='enter')){e.preventDefault();if(!e.repeat)countTap();return;}
  const bm=$('bigMap'),mapOpen=bm&&!bm.hidden,inGame=$('intro').classList.contains('out')&&$('end').hidden&&!filmOn;
  if(k==='escape'){if(mapOpen){bm.hidden=true;e.preventDefault();return;}if(!$('phone').hidden){$('phone').hidden=true;e.preventDefault();return;}return;}
  if(k==='m'&&inGame&&$('card').hidden){e.preventDefault();if(mapOpen)bm.hidden=true;else $('mapBox').click();return;}
  if((k==='t'||k==='n')&&inGame&&$('card').hidden&&!mapOpen&&!e.repeat){e.preventDefault();$(k==='t'?'btnPhone':'btnHint').click();return;}
  const rel={arrowup:'ahead',w:'ahead',arrowdown:'back',s:'back',arrowleft:'left',a:'left',arrowright:'right',d:'right'}[k];if(rel&&inGame&&!mapOpen){e.preventDefault();
    if(motion.classic)goRel(rel);
    else if(!e.repeat){
      if(canWalk())steer(k,{dir:rel,power:1});
      else if(routeGoal||pendingPick||!$('card').hidden)goRel(rel);
    }
  }
  if((k==='enter'||k===' ')&&!e.repeat&&!$('card').hidden&&!(cardAsk&&DLG.i===DLG.beats.length-1)){e.preventDefault();dlgTap();}});
let tiltOK=false;function onTilt(e){if(e.gamma==null)return;tiltOK=true;cam.parT=[Math.max(-1,Math.min(1,e.gamma/25)),Math.max(-1,Math.min(1,(e.beta-45)/25))];}

// ---------- bowlingklotet som rullar av sig självt ----------
// Klotet som ligger på bana 13 i bilden börjar rulla, utan att någon har kastat det. Det blir mindre mot käglorna (banans perspektiv),
// slår in med ett brak, och en stund senare ligger det där igen, som om inget hade hänt.
const ballS={img:null,H:null,I:null,u0:.5,v0:.8,next:0,t0:-1,back:0};
function mapH(c,u,v){const w=c[2]*u+c[5]*v+c[8];return [(c[0]*u+c[3]*v+c[6])/w,(c[1]*u+c[4]*v+c[7])/w];}
function ballTick(now){
  const L=layer.A.img&&BALLS[layer.A.img]?0:(layer.B.tex&&layer.B.img&&BALLS[layer.B.img]?1:-1);
  if(L<0||filmOn){ballS.img=null;return null;}
  const img=(L?layer.B:layer.A).img,cfg=BALLS[img],ar=IMG_AR,st=cfg.still;
  // banans fyrhörning ger perspektivet: var klotet står (u0, v0) och hur stort det är på varje ställe (kr gör att storleken stämmer med bilden)
  if(ballS.img!==img){ballS.img=img;[ballS.H,ballS.I]=homog(cfg.q);const w=mapH(ballS.I,st[0],st[1]);ballS.u0=w[0];ballS.v0=w[1];
    const l=mapH(ballS.H,0,ballS.v0),r=mapH(ballS.H,1,ballS.v0);ballS.kr=st[2]/((r[0]-l[0])*ar);ballS.t0=-1;ballS.back=0;ballS.next=now+5000+Math.random()*5000;}
  const at=(u,v)=>{const c=mapH(ballS.H,u,v),l=mapH(ballS.H,0,v),r=mapH(ballS.H,1,v);return [c[0],c[1],(r[0]-l[0])*ballS.kr*ar];};
  // bilden har inget klot (det är bortretuscherat), så klotet ritas alltid: still på sin plats, rullande, borta en stund, och sedan tillbaka
  let BL=[...at(ballS.u0,ballS.v0),1],rot=0;
  if(ballS.t0<0&&now>ballS.next&&$('card').hidden){ballS.t0=now;AUDIO.play('roll',cfg.dur);}
  if(ballS.t0>=0){const k=(now-ballS.t0)/1000/cfg.dur;
    if(k>=1){ballS.t0=-1;ballS.back=now+3500+Math.random()*3000;ballS.next=ballS.back+(cfg.every[0]+Math.random()*(cfg.every[1]-cfg.every[0]))*1000;cam.shake=Math.max(cam.shake,.12);BL[3]=0;}
    else{const p=Math.pow(k,1.35),v=ballS.v0*(1-p),u=lerp(ballS.u0,.5,Math.pow(p,2));BL=[...at(u,v),1-sstep(.9,1,k)];rot=p*26;}}
  else if(now<ballS.back)BL[3]=0;
  else if(now<ballS.back+900)BL[3]=(now-ballS.back)/900;
  // BD.x: fingerhålen syns bara när klotet rullar (i bilden ligger det med hålen bortvända)
  return {L,BL,BS:[0,0,0,0],BD:[ballS.t0>=0?Math.min(1,(now-ballS.t0)/400):0,0,rot,ar]};
}

// ---------- de stora ögonblicken ----------
// När en gåta löses ska det kännas i hela kroppen (som när porten öppnas i ett filmspel): musiken slår upp, ljus strålar ut, marken skakar.
// Varje gåta har sitt eget ögonblick, och natten har sina egna överraskningar som kommer när man minst anar det.
function rayTo(u,v,str,sec,col,fall=2.4){FX.ray=[u,v];FX.rf=fall;if(col)FX.rc=col;return tween(FX,{rs:str},sec,'io');}
function shakeFor(sec,amp){const e=performance.now()+sec*1000;const f=()=>{if(performance.now()>e)return;cam.shake=Math.max(cam.shake,amp*(.6+.4*Math.random()));setTimeout(f,60);};f();}
const WATER={orr_fiskebrygga:[.71,.66],orr_badbrygga:[.42,.62]};
function big(kind){
  const W1=(ms,f)=>setTimeout(f,ms);
  if(kind==='dom'){
    // Domkyrkans port: allt växer i fem sekunder (mullret, kören, ljuset i porten), sedan smäller det och ljuset väller ut
    DLG.holdUntil=performance.now()+5600;AUDIO.duck(14,.25);AUDIO.play('swell','dom');
    let n=0;const rumble=()=>{if(++n>50)return;cam.shake=Math.max(cam.shake,.05+n*.008);setTimeout(rumble,100);};rumble();
    rayTo(.462,.66,.32,5,[1,.8,.52],2.2);FX.freezeT=1;
    W1(5200,()=>{FX.flash=.9;cam.glitch=.5;FX.boost=2.2;FX.up=1;shakeFor(1.2,.9);rayTo(.462,.66,1.0,.25,null,1.7).then(()=>tween(FX,{rs:.4},6,'io'));FX.freezeT=0;});
    W1(11000,()=>tween(FX,{boost:0},5,'io'));W1(16000,()=>{FX.up=0;rayTo(.462,.66,0,6);});
  }
  else if(kind==='staty'){
    // statyn kliver ner: fem tunga steg som skakar bilden, ljuset slocknar vid det sista
    for(let i=0;i<5;i++)W1(200+i*620,()=>{cam.shake=.55+i*.12;FX.flash=.05;});
    W1(200+4*620,()=>{cam.flick=1;AUDIO.play('boom',.8);});
  }
  else if(kind==='alven'||WATER[kind]){
    // speglingen: staden tystnar, hjärtat slår, och ett kallt ljus strålar upp ur vattnet (vid älven eller vid bryggorna på Orrholmen)
    const [wx,wy]=WATER[kind]||[.55,.78];
    AUDIO.duck(6,.05);AUDIO.play('heart',5);rayTo(wx,wy,.7,3,[.6,.8,1],2.8).then(()=>W1(4000,()=>rayTo(wx,wy,0,4)));FX.freezeT=1;W1(6000,()=>{FX.freezeT=0;});
  }
  else if(kind==='kung'){
    // lyktan mot glaset: glaset spricker, ett vitt sken, gestalten flyr ur speglingen
    AUDIO.play('crack');FX.flash=.55;cam.glitch=1;rayTo(.885,.57,.8,.15,[.85,.92,1],3).then(()=>rayTo(.885,.57,0,3.5));shakeFor(.4,.5);
  }
  else if(kind==='sand'){
    // sista gåtan: tretton snabba slag, ljuset pulserar med vartenda ett, och vid det trettonde blir allt vitt
    DLG.holdUntil=performance.now()+6200;AUDIO.duck(12,.1);AUDIO.toll(12,.38,i=>{FX.flash=.12+i*.02;cam.shake=.2+i*.03;});
    rayTo(.5,.7,.5,4.6,[1,.85,.6],2);W1(4900,()=>{AUDIO.play('bell13');FX.flash=1;cam.glitch=1;FX.boost=2;rayTo(.5,.7,1.2,.2).then(()=>tween(FX,{rs:.4},5,'io'));});
    W1(12000,()=>{tween(FX,{boost:0},4,'io');rayTo(.5,.7,0,5);});
  }
}
// Natten överraskar: sällsynta, stora händelser mitt i allt (aldrig två i rad, högst en åt gången)
let lastBig=-1e9,bigN=0;const BIG_EV=['blackout','freeze','upsnow','strike','flashface','breath'];
// snön som stannar eller faller uppåt håller i sig så länge texten säger det, tills rutan stängs
let beatHold=0;
function beatFx(e){
  if(e==='freeze'){FX.freezeT=1;AUDIO.duck(30,.05);beatHold=1;return;}
  if(e==='upsnow'){FX.up=1;AUDIO.play('whisper');beatHold=1;return;}
  if(e==='blink'){cam.fade=1;cam.fadeT=0;AUDIO.duck(2.6,.02);AUDIO.play('boom',.5);return;}
  if(e==='zoom'){dcam.zT=Math.max(dcam.zT,2.1);dcam.zM=dcam.zT;AUDIO.play('breath');return;}
  if(e==='face2'){const f=$('faceFlash');f.classList.add('in');AUDIO.play('glitch');cam.glitch=1;setTimeout(()=>f.classList.remove('in'),1000);return;}
  if(e==='face'){const f=$('faceFlash');f.classList.add('in');AUDIO.play('glitch');cam.glitch=1;setTimeout(()=>f.classList.remove('in'),240);return;}
  surprise(e,true);}
function surprise(force,anyway){
  const now=performance.now();if(!anyway&&(now-lastBig<70000||busy||filmOn||!$('card').hidden||!INNER))return false;
  const out=!INDOOR(W0.nodes[S.node].zone),pool=BIG_EV.filter(e=>(out||(e!=='freeze'&&e!=='upsnow'))&&(e!=='flashface'||stage(S)>=1));
  const e=pool.includes(force)?force:pool[(bigN+Math.floor(Math.random()*pool.length))%pool.length];bigN++;lastBig=now;
  if(e==='blackout'){
    // alla ljus dör. Två sekunder mörker och en viskning alldeles nära. Sedan tänds staden igen, ojämnt.
    AUDIO.duck(3.2,.02);cam.fadeT=.92;setTimeout(()=>AUDIO.play('breath'),700);
    setTimeout(()=>{let n=0;const f=()=>{cam.fadeT=n%2?.7:.15;cam.fade=cam.fadeT;if(++n<7)setTimeout(f,60+Math.random()*140);else cam.fadeT=0;};f();},2600);}
  else if(e==='freeze'){
    // snön stannar i luften. Allt ljud försvinner. Sedan ett enda tick, och den faller igen.
    FX.freezeT=1;AUDIO.duck(4,.01);setTimeout(()=>{FX.freezeT=0;AUDIO.play('tick');say('(blinka inte)');},4000);}
  else if(e==='upsnow'){FX.up=1;AUDIO.play('whisper');setTimeout(()=>{FX.up=0;},7500);}
  else if(e==='strike'){
    // klockorna slår igen, tre slag, och bilden pulserar med varje
    AUDIO.toll(3,1.1,i=>{FX.flash=.1;cam.shake=.35;if(i===3)say('(tretton, igen)');});}
  else if(e==='flashface'){
    // en enda bildruta: ansiktet. Sedan är allt som vanligt.
    const f=$('faceFlash');f.classList.add('in');AUDIO.play('glitch');cam.glitch=.9;setTimeout(()=>f.classList.remove('in'),90);}
  else if(e==='breath'){AUDIO.duck(2.4,.05);AUDIO.play('breath');setTimeout(()=>{cam.shake=.25;},600);}
  return true;
}

// ---------- prologen: skräck, inga svep ----------
import {Slag} from './slag.mjs?v=17b';
let counting=false,slag=null;
function countTap(){
  if(!counting||filmSkip||document.hidden||!slag?.tryck(performance.now()))return;
  const b=$('countN');
  b.textContent=slag.antal;b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');
  AUDIO.play('tick');
}
// Samma skarpa gatubild före och efter midnatt. Inget bildbyte för varje slag.
async function midnight(){
  if(filmOn)return 0;
  const fb=$('filmBox'),box=$('countBox'),label=box.querySelector('small');
  const round=slag=new Slag();
  counting=filmOn=busy=true;filmSkip=false;
  hideCard();clearSpots();hideSub();document.body.classList.add('filming');
  fb.hidden=box.hidden=false;$('countN').textContent='0';
  label.textContent=ELLEN?'Räkna inte':'Räkna slagen';
  fb.classList.add('in');
  // Vänta bara i synlig flik. Schemalägg aldrig nästa ljud innan det ska höras.
  async function pause(ms){
    let last=performance.now();
    while(!filmSkip&&(ms>0||document.hidden)){
      await wait(Math.min(40,Math.max(8,ms)));
      const now=performance.now();
      if(!document.hidden)ms-=Math.min(100,now-last);
      last=now;
    }
  }
  try{
    await pause(450);
    while(!filmSkip&&round.ring()){
      const final=round.nummer===13;
      AUDIO.play(final?'bell13':'midnight');
      label.classList.remove('strike');void label.offsetWidth;label.classList.add('strike');
      await pause(final?1050:round.nummer===12?1420:780);
    }
    return round.antal;
  }finally{
    round.slut();slag=null;counting=filmOn=busy=false;
    box.hidden=fb.hidden=true;fb.classList.remove('in');label.classList.remove('strike');
    document.body.classList.remove('filming');
  }
}

// ---------- stillhet ----------
// Står du stilla en stund drar sig gränssnittet undan, vinden sjunker och kameran åker mycket långsamt in. Minsta rörelse tar tillbaka allt.
let lastIn=performance.now(),stilla=false,sizeT=0;
function wake(){lastIn=performance.now();if(!stilla)return;stilla=false;document.body.classList.remove('still');AUDIO.still(false);est.zT=1;est.k=.9;gestStep(true);}
function stillTick(now,dt){
  // en text, telefonen eller kartan har legat över bilden en stund: när den försvinner har Gestalten flyttat sig
  {const ov=!$('card').hidden||!$('phone').hidden||!!document.querySelector('#bigMap:not([hidden])');if(ov){if(!gst.ov)gst.ov=now;}else if(gst.ov){const d=now-gst.ov;gst.ov=0;if(d>2500)setTimeout(()=>gestStep(true),450);}}
  if(!busy)est.z+=(est.zT-est.z)*Math.min(1,dt*est.k);
  if(!stilla&&now-lastIn<8000)return;
  const hinder=busy||filmOn||nightEnding||revealing||$('hud').hidden||!$('card').hidden||!$('phone').hidden||document.querySelector('#bigMap:not([hidden]),#keys:not([hidden]),#intro:not(.out)')||document.body.classList.contains('est');
  if(hinder){if(stilla)wake();lastIn=Math.max(lastIn,now-5000);return;}
  if(stilla)return;
  stilla=true;document.body.classList.add('still');AUDIO.still(true);if(FINE){est.zT=1.05;est.k=.045;}}
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
for(const ev of ['pointermove','pointerdown','keydown','wheel','touchstart'])addEventListener(ev,wake,{passive:true,capture:true});
// ---------- huvudloop ----------
let last=performance.now(),T0=last;
function resumeImages(){
  if(!stopped&&!busy&&started&&S&&streetMode()&&!document.hidden)prepareStreet(S.node,W0.nodes[S.node]);
}
addEventListener('online',resumeImages);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){preloadGeneration++;imgCache.trim(keepImages());texCache.trim(keepImages())}
  else resumeImages();
});
function frame(now){
  if(stopped)return;
  if(idleFrame(now-last,stilla,busy||filmOn||dragging||street.inputs.size||motion.held.size||motion.speed>.001,document.hidden)){
    requestAnimationFrame(frame);return;
  }
  if(started&&layer.A.tex&&!document.hidden&&!photo&&!controls.panel.open&&!filmOn&&$('card').hidden){
    frameTimes.record(now-last);
  }
  if(photo){last=now;requestAnimationFrame(frame);return}
  const elapsed=Math.max(0,(now-last)/1000);
  const cityDt=Math.min(.25,elapsed);
  const dt=Math.min(.05,cityDt);last=now;const t=(now-T0)/1000;cycTick(dt);
  if(roadTouch&&!canWalk()){endRoad();dragging=false}
  controls.frame(now);
  if((motion.held.size||motion.pending||motion.slow)&&!canWalk())motion.clear();
  const nearby=streetMode();
  if(streetImage!==layer.A.img||!nearby){
    if((!nearby||!walking)&&!crossing?.trail&&!crossing?.foot)street.reset();
    else {street.x=street.z=0;street.blocked=false}
    streetWeight=0;streetImage=layer.A.img;
  }
  if(!canWalk())street.stop();
  const free=nearby&&!busy&&canWalk();
  const axis=free||(crossing&&canWalk())?street.axis():[0,0,0];
  if(crossing){
    if(crossing.finish&&canWalk()){axis[1]=crossing.finish===-1?-1:1;axis[2]=1}
    axis[0]=0;
    if(Math.abs(axis[1])<.15)axis[1]=axis[2]=0;
  }
  const stride=axis[2]?(axis[1]<-.5?-.8:1):0;
  if(stride)motion.power=axis[2];
  const place=W0?.nodes[S?.node];
  const outside=!!(place&&INNER&&snow&&!INDOOR(place.zone)&&!motion.classic&&!filmOn&&!document.hidden);
  weather.tick(dt,outside,place?.cam,place?.zone,!!(stride||walkV),running()&&!motion.slow,
    free&&motion.ice&&!deepSnow(S.node),street,motion.slow,climate);
  AUDIO.setWind(outside?weather.wind:0);
  const active=walking&&busy&&!filmOn&&walkV!==0;
  const ground=streetView?.progress>.5?streetView.destination:S.node;
  strideModel.update(dt,W0?.nodes[ground],weather.grip);
  const pace=motion.tick(dt,filmOn||cyc.on?0:crossing?stride:walkV||stride,running(),INNER&&snow&&S&&deepSnow(ground),
    cam.lean*.32,walking&&motion.held.size>0&&motion.speed>.1,remaining,weather.grip,free||crossing?axis:null,walking||free?strideModel.pace:1);
  travelSpeed=crossing?0:null;
  if(crossing?.render){
    const from=crossing.k;
    crossing.render(dt,axis[1]);
    travelSpeed=(crossing.seconds||1.65)*Math.abs(crossing.k-from)/Math.max(.0001,crossing.video?elapsed:dt);
  }
  localWalk=0;
  if(free){
    const step=street.advance(dt,axis,motion.meanSpeed,motion.params[3],weather.grip);
    travelSpeed=step.distance/Math.max(.0001,dt);
    if(step.moving){localWalk=street.vz<0?-.8:1;wake()}
    if(step.exit){
      goRel('ahead',true);
      if(!busy){street.vx=street.vz=0;}
    }
  }
  if(!busy)streetWeight=nearby?1:0;
  else if(!streetView&&(walkV||!walking))streetWeight=Math.max(0,streetWeight-dt*3.5);
  streetView?.buffer?.(dt*pace);
  stepAnims(filmOn&&!counting?cityDt:dt*(crossing?1:active&&!motion.classic?pace:skyC&&!skyC.hidden?(brakeKey&&skyCruise?.28:1):busy&&walkV>0&&!filmOn?(cyc.k>.4?1.9:(running()?1.5:1)*(gait.deep>.5?.72:1)):1));lookTick(dt);
  stillTick(now,dt);
  if((innerWidth!==W||innerHeight!==H)&&now-sizeT>250){sizeT=now;readSafe();resize();if(!busy){placeSpots();declutter();}}
  if(!busy){cam.pan+=(cam.panT-cam.pan)*Math.min(1,dt*6);cam.tilt=(cam.tilt||0)+((DESK&&!STILL?cam.parT[1]*.85:0)-(cam.tilt||0))*Math.min(1,dt*2.5);layer.A.V=dlgCam(dt);if(layer.B.tex)layer.B.V=layer.A.V;}
  if(STILL)cam.parT=[0,0];else if(!tiltOK&&!dragging&&gaze.z<1.01){const br=[Math.sin(t*.13)*.25,Math.sin(t*.09+1)*.15];cam.parT[0]+=(br[0]-cam.parT[0])*dt*.15;cam.parT[1]+=(br[1]-cam.parT[1])*dt*.15;}
  cam.par[0]+=(cam.parT[0]-cam.par[0])*Math.min(1,dt*3.5);cam.par[1]+=(cam.parT[1]-cam.par[1])*Math.min(1,dt*3.5);
  if(!busy){const pk=1+5*(gaze.z-1);layer.A.P=[cam.par[0]*.012*pk,cam.par[1]*.008*pk,.35,0];if(layer.B.tex)layer.B.P=layer.A.P;}
  cam.glitch=Math.max(0,cam.glitch-dt*1.6);cam.flick=Math.max(0,cam.flick-dt*2.5);
  cam.fade+=(cam.fadeT-cam.fade)*Math.min(1,dt*(cam.fadeT>cam.fade?5:1.6));
  const enabled=INNER&&!motion.classic&&motion.director&&!S.done;
  if(echoNight!==(enabled?S.night:0)){
    echoes=new FootfallEcho();director=new Director();checks=0;roadChecked=false;
    echoNight=enabled?S.night:0;
    towerAt=0;towerUntil=0;AUDIO.aim(null);
  }
  const directed=enabled&&outside&&!cyc.on&&!wk.on&&!nightEnding&&S.pend==null&&!revealing;
  const listen=directed&&canWalk()&&(!busy||!!crossing?.render)&&/^(inner|kedja)\//.test(place.img||'')&&cam.fade<.1;
  if(now>=nextAcoustic){
    nextAcoustic=now+100;
    const ear=listener(place?.cam,W0?.nodes[streetView?.destination]?.cam,streetView?.progress);
    localPoint=outside?localSound(ear,cam.pan):null;
    const audible=outside&&!cyc.on&&!wk.on&&!nightEnding&&!revealing&&(!busy||!!crossing?.render)&&canWalk();
    AUDIO.landscape(audible?localPoint:null,outside&&(talkQ.length||$('sub').classList.contains('in')||echoes.active||now<echoQuietUntil||towerUntil>now));
  }
  const rehearsal=echoDemo&&!!trial;
  const paceNow=travelSpeed??motion.speed;
  const cityActive=outside&&!busy&&!glance&&!wk.on&&!S.done&&canWalk()&&
    !nightEnding&&!revealing&&S.pend==null&&cam.fade<.1&&layer.A.img===place.img&&place.img?.startsWith('inner/');
  // Bara ett par sekunder efter ett ljud från urverket behöver vi följa blicken.
  if(towerUntil){
    if(!listen||!cityActive||now>=towerUntil){
      towerUntil=0;AUDIO.aim(null);
    }else if(now>=towerAim){
      towerAim=now+50;AUDIO.aim(bearing(place.cam,W0.nodes.domkyrkan?.cam,cam.pan));
    }
  }
  if(cityActive){
    if(directed&&city.watch(S,layer.A.V,cityDt)){save();hushCity()}
    const change=city.tick(S,cityDt,true,!!trial,rehearsal||echoes.active);
    ambientDelay-=cityDt;
    if(change){
      save();
      AUDIO.street(streetSound(place,cam.pan,change.level));
      ambientDelay=24;
      nextEvent=Math.max(nextEvent,now+6500);
    }else if(listen&&!roadChecked&&city.elapsed>2.6&&!echoes.active&&director.pressure<.46){
      roadChecked=true;
      const sound=avoidedSound(S,exitsOf(S.node),cam.pan);
      if(sound){AUDIO.street(sound);save();director.last='road';director.pressure=.52;hushCity()}
    }else if(!rehearsal&&!echoes.active&&ambientDelay<=0&&city.elapsed>3&&director.pressure<.46){
      const tower=listen&&!trial&&!AUDIO.muted&&S.night>=7&&S.night<13&&towerAt!==S.night&&
        bearing(place.cam,W0.nodes.domkyrkan?.cam,cam.pan);
      if(tower){
        AUDIO.motif({...tower,kind:'chain',tower:true,room:roomAt(S.node,place.zone)});
        towerAt=S.night;towerUntil=now+4100;hushCity();
      }else{
        const cue=placeCue(localPoint)??streetSound(place,cam.pan);
        if(listen&&!AUDIO.muted&&!towerUntil&&now>=echoQuietUntil&&S.night!==13&&
           !talkQ.length&&!gasOn(S)&&!$('sub').classList.contains('in')&&hushWindow.allow(cue.kind,t)){
          AUDIO.street(cue);
          director.wait=Math.max(director.wait,4);
        }
      }
      ambientDelay=32+Math.random()*26;
      nextEvent=Math.max(nextEvent,now+4500);
    }
  }
  if(listen)director.tick(cityDt,paceNow,street.vz<-.08||walkV<0);
  if(listen&&!busy&&!glance&&!rehearsal&&!echoes.active&&city.fade>=1){
    const personal=!trial&&!AUDIO.muted&&!towerUntil&&director.wait<=0&&ambientDelay>5&&
      !gasOn(S)&&!talkQ.length&&!$('sub').classList.contains('in')&&response(S,ELLEN,director,checks);
    if(personal){
      AUDIO.motif({kind:personal.kind,room:roomAt(S.node,place.zone),distance:personal.returning?2:8,pan:cam.pan>0?-.44:.44});
      record(S,personal);save();checks=0;
      director.last=personal.kind;director.wait=38;director.pressure=.82;
      ambientDelay=32;nextEvent=Math.max(nextEvent,now+18000);
    }
    const cue=personal||towerUntil||gasOn(S)||S.night===13||talkQ.length||$('sub').classList.contains('in')?null:director.choose();
    if(cue&&cue!=='quiet'){
      nextEvent=Math.max(nextEvent,now+12000);
      if(checks>=2||cue==='behind'){
        // Ingen skärmblixt. En ensam regel hörs från andra sidan gatan.
        AUDIO.street({kind:'latch',pan:cam.pan>0?-.75:.75,distance:23,blocked:true});
        checks=0;
      }else if(cue==='step')AUDIO.play('step',{kind:surface(S.node),side:1,vol:.36});
      else if(cue==='whisper')AUDIO.play('whisper');
      else if(cue==='chain'){
        const source=streetSound(place,cam.pan);
        if(hushWindow.allow(source.kind,t))AUDIO.street(source);
      }
    }
  }
  if(!enabled||filmOn||!snow||INDOOR(place?.zone)||cyc.on||routeGoal){
    if(echoes.recorded||echoes.history.time)echoes=new FootfallEcho();
  }
  if(trial!=='v22_87'&&now>nextEvent&&(!directed||canWalk()&&director.pressure<.46&&director.wait>5&&S.night<13))weirdEvent();
  FX.flash=Math.max(0,FX.flash-dt*1.6);FX.freeze+=(FX.freezeT-FX.freeze)*Math.min(1,dt*4);const bl=ballTick(now);
  const showGear=INNER&&canWalk()&&!cyc.on&&!glance&&!document.body.classList.contains('sky');

  gear.place(S.node,t,weather.wind);
  gear.direction(street,axis[1]);
  gear.update(dt,t,showGear,gait,cam.parT,STILL?0:motion.params[4]);
  echoStep=null;
  const pose=body(dt,t,walkV||localWalk);
  if(listen){
    const quiet=rehearsal||echoes.active||director.pressure<.46&&city.fade>=1&&ambientDelay>3;
    echoes.advance(elapsed<1?elapsed:cityDt,
      {node:crossing?.k>.5?crossing.destination:S.node,x:street.x,z:street.z+(crossing?.k||0),yaw:cam.pan,pitch:cam.par[1],phase:gait.ph,step:echoStep},
      {demo:rehearsal,rest:director.rest,flight:director.flight,retreat:director.retreat,quiet},
      (foot,delay,source)=>{
        const ear=listener(place.cam,W0.nodes[streetView?.destination]?.cam,streetView?.progress);
        AUDIO.play('step',echoSpace(foot,W0.nodes[source]?.cam,ear,cam.pan));
        echoQuietUntil=now+1150;
        if(director.last!=='echo')director.pressure=Math.max(.56,director.pressure);
        director.last='echo';hushCity();
      });
  }
  echoStep=null;
  const look=STILL||(STARE&&STARE.andan&&STARE.held)?[0,0,0]:pose;
  if(gl&&layer.A.tex){gl.uniform3f(U.look,...look);
    const blur=motion.classic||filmOn ? 1 : motion.comfort||motion.name==='Stabil'||walking||glance ? 0 : 1;
    gl.uniform3f(U.mot,cam.mot[0]*blur,cam.mot[1]*blur,cam.mot[2]*blur);gl.uniform1f(U.life,LIFE*(1+FX.boost));if(FX.rs>.01||amb.s<.003){gl.uniform4f(U.ray,FX.ray[0],FX.ray[1],FX.rs,FX.rf);gl.uniform3f(U.rayc,...FX.rc);}else{gl.uniform4f(U.ray,amb.u,amb.v,amb.s*(1+.12*Math.sin(now*.0007)),4.6);gl.uniform3f(U.rayc,...amb.c);}gl.uniform1f(U.flash,FX.flash);gl.uniform1f(U.nudge,FX.nudge);gl.uniform1f(U.natt,nattFront);
    gl.uniform1i(U.BLI,bl?bl.L:-1);if(bl){gl.uniform4fv(U.BL,bl.BL);gl.uniform4fv(U.BS,bl.BS);gl.uniform4fv(U.BD,bl.BD);}let A=streetView?.a||layer.A,B=streetView?.b||(layer.B.tex?layer.B:layer.A);
    let mixValue=layer.B.tex?cam.mix:0;
    if(streetView&&mixValue>.999&&!streetView.trail){A=B;mixValue=0}
    upFlows(A,0);upFlows(B,1);
    gl.uniform2f(U.field,streetView?.field??-1,streetView?.phase??0);
    const planes=streetView?.planes;
    gl.uniform1i(U.landmarkCount,planes?.count||0);
    if(planes?.count){
      gl.uniform4fv(U.sourceA,planes.a);gl.uniform4fv(U.sourceB,planes.b);
      gl.uniform4fv(U.landmarks,planes.dest);
    }
    const grading=streetView?.trail&&(streetView.count>2||streetView.streetPair);
    gl.uniform1f(U.balanced,grading?1:0);
    if(grading&&streetView.track){
      const [distance,x,h]=streetView.track,k=streetView.progress;
      gl.uniform4f(U.tread,distance*k,x,h,(motion.comfort?.28:.52)*sstep(0,.055,k)*(1-sstep(.945,1,k)));
    }else gl.uniform4f(U.tread,0,0,0,0);
    if(grading){
      gl.uniformMatrix3fv(U.gradeA,false,streetView.gradeA||neutral);
      gl.uniformMatrix3fv(U.gradeB,false,streetView.gradeB||neutral);
    }
    gl.uniform2f(U.res,cv.width,cv.height);gl.uniform4fv(U.V0,A.V);gl.uniform4fv(U.P0,A.P);gl.uniform4fv(U.X0,A.X);gl.uniform4f(U.F0,...A.F,0);
    gl.uniform4fv(U.V1,B.V);gl.uniform4fv(U.P1,B.P);gl.uniform4fv(U.X1,B.X);gl.uniform4f(U.F1,...B.F,0);
    gl.uniform1f(U.mixv,mixValue);gl.uniform1f(U.org,cam.org);gl.uniform1f(U.t,t);gl.uniform1f(U.glitch,cam.glitch);gl.uniform1f(U.fog,cam.fog);gl.uniform1f(U.flick,cam.flick);
    gl.uniform4fv(U.roomsA,city.uniforms(S,motion.classic||filmOn?null:A.img,roomA));
    gl.uniform4fv(U.roomsB,city.uniforms(S,motion.classic||filmOn?null:B.img,roomB));
    gl.uniform1f(U.detailShift,mixValue>.001?(streetView?.detail||0):0);
    gl.uniform4fv(U.passageTone,streetView?.tone||[0,0,0,0]);
    const meter=meters.get(srcOf(A.img)),u=clamp(Math.floor((A.V[0]+cam.par[0]*.23)*16),0,15);
    const v=clamp(Math.floor((A.V[1]+cam.par[1]*.22)*9),0,8);
    const phoneLight=Number(!$('phone').hidden&&!motion.classic);
    const current=meter?.[u+v*16]??74;
    const incoming=streetView&&(mixValue>0||streetView.trail)?meters.get(srcOf(B.img)):null;
    const bx=clamp(Math.floor((B.V[0]+cam.par[0]*.23)*16),0,15);
    const by=clamp(Math.floor((B.V[1]+cam.par[1]*.22)*9),0,8);
    // Låt inte varje passerande lykta ändra hela bildens exponering.
    // Samma mätning vid samma position, även vid stopp och backning.
    const measured=lerp(current,incoming?.[bx+by*16]??current,streetView?.light??mixValue)/255;
    const k=grading?streetView.progress:0;
    const luma=lerp(measured,.29,.88*sstep(0,.14,k)*(1-sstep(.86,1,k)))+phoneLight*.38;
    const strength=motion.classic||filmOn?0:motion.exposure;
    gl.uniform2f(U.adaptation,exposure.update(dt,luma,strength),phoneLight);
    gl.uniform1f(U.grain,FX.grain);gl.uniform1f(U.fade,cam.fade);gl.uniform1f(U.shake,cam.shake*(STILL||(!motion.classic&&motion.comfort)?0:motion.params[4]));bind(A,B);
    mesh.draw(U,nearby&&A===layer.A?depthImages.get(A.dep):null,street.x*streetWeight,street.z*streetWeight);
  }
  drawSnow(dt,t,walkV||localWalk);if(!busy){placeSpots();redeclutter();}if(!$('card').hidden)placeDlg();
  requestAnimationFrame(frame);
}

// ---------- filmer (som i Sutherland i regn) ----------
// En film är några av spelets egna bilder där kameran åker med äkta djup (djupkartan), med svarta filmband, textrader och en titel.
// Bilderna går över i varandra. Tryck var som helst (eller "Hoppa över") för att hoppa över. Efteråt står du där du stod.
// skott: {img, dur, a:[u,v,zoom], b:[u,v,zoom], d:[in från, in till], x:[sidled från, till], fog, sub, title:{k,h,p,at,len}}
let filmOn=false,filmSkip=false,filmGen=0,revealing=false;
const sleepA=s=>anim(s,()=>filmOn&&filmSkip);
async function playFilm(F){
  if(filmOn)return;filmOn=true;filmSkip=false;const g=++filmGen;busy=true;hideCard();clearSpots();hideSub();loading(false);
  document.body.classList.add('filming');const fb=$('filmBox');fb.hidden=false;void fb.offsetWidth;fb.classList.add('in');
  const prepare=i=>i<F.shots.length?plate(F.shots[i].img).catch(()=>null):null;
  let upcoming=prepare(0);
  cam.fadeT=1;await sleepA(.6);
  let first=true;const n=F.shots.length;
  for(let i=0;i<n&&!filmSkip;i++){
    const s=F.shots[i],P=await Promise.race([upcoming,wait(4000).then(()=>null)]);
    if(filmSkip)break;
    upcoming=prepare(i+1);
    if(!P)continue;
    const L=first?layer.A:layer.B;put(L,P);cam.pan=cam.panT=0;const H=homeRect(),ra=zoomAt(H,...s.a),rb=zoomAt(H,...s.b),d=s.d||[0,.12],x=s.x||[0,0];
    L.V=ra;L.P=[x[0],0,.35,d[0]];L.X[0]=s.fog||0;setSnow(s.snow===0?null:SNOW.gata);
    anim(s.dur,k=>{if(g!==filmGen||filmSkip)return true;const e=ease.sin(k);L.V=lerpA(ra,rb,e);L.P=[lerp(x[0],x[1],e),0,.35,lerp(d[0],d[1],e)];cam.shake=F.finale?0:.03;});
    if(F.finale&&motion.director&&!motion.classic&&i===0)AUDIO.motif({kind:'still',room:roomAt(S.node,W0.nodes[S.node]?.zone),distance:2,pan:0});
    if(s.sub)setTimeout(()=>{if(g===filmGen&&!filmSkip)showSub(s.sub,(s.dur-.6)*1000);},(s.subAt||.5)*1000);
    if(s.title)setTimeout(()=>{if(g===filmGen&&!filmSkip)filmTitle(s.title);},(s.title.at||1)*1000);
    if(first){cam.mix=0;cam.fadeT=0;first=false;await sleepA(s.dur-(i<n-1?.9:0));}
    else{await anim(.9,k=>{cam.mix=ease.io(k);});swapLayers();await sleepA(Math.max(.2,s.dur-.9-(i<n-1?.9:0)));}
  }
  cam.fadeT=1;await sleepA(filmSkip?.35:.9);hideSub();filmTitle(null);
  filmGen++;fb.classList.remove('in');setTimeout(()=>{if(!filmOn)fb.hidden=true;},700);document.body.classList.remove('filming');
  cam.shake=0;layer.B.img=null;layer.B.tex=null;layer.B.dep=null;
  await show(S.node);filmOn=false;busy=false;cam.fadeT=0;
  F.after?.();
}
function filmTitle(t){const e=$('filmTitle');if(!t){e.classList.remove('in');return;}
  e.innerHTML=(t.k?`<small>${t.k}</small>`:'')+`<b>${t.h}</b>`+(t.p?`<em>${t.p}</em>`:'');e.classList.remove('in');void e.offsetWidth;e.classList.add('in');
  setTimeout(()=>e.classList.remove('in'),(t.len||4)*1000);}
// Prologen: Karlstad i natt medan alla klockor slår, tretton gånger. Sedan vaknar du på torget.
const PROLOG={shots:[
  {img:'bro_mitt',dur:6.2,a:[.5,.5,1.0],b:[.5,.52,1.1],d:[0,.14],fog:.15,sub:'Karlstad. Snön har fallit sedan i eftermiddags.',subAt:.8},
  {img:'domkyrkan',dur:6,a:[.5,.42,1.12],b:[.5,.5,1.0],d:[.1,-.04],sub:'Vid midnatt börjar alla klockor i stan slå. Samtidigt.',subAt:.6},
  {img:'kungsgatan',dur:5.4,a:[.46,.5,1.0],b:[.54,.5,1.08],x:[-.012,.012],d:[0,.1],sub:'Du räknar slagen. Du kan inte låta bli.',subAt:.5},
  {img:'torget',dur:7.4,a:[.5,.55,1.18],b:[.5,.5,1.0],d:[.16,0],title:{h:'Klockan 13',p:'Karlstad',at:3.2,len:3.8}}]};
// När en del av natten är klar: en kort film om vart du ska. Gatan du ska ta dit (med namnet) och sedan platsen, med uppgiften.
const filmSteps=new Set(ELLEN?['e_fonster','e_telefon','e_imma']:['glas','hem','spegling','kiosk','jakt','g1','nyckel','sangimma','tror']);
function chapterFilm(st){const gid=GOAL_NODE[st],G=gid&&W0.nodes[gid];if(!G||gid===S.node)return null;
  const p=routeTo(gid),shots=[];
  if(p&&p.length>2){const gl=glimpses(p,2),id=gl[Math.floor((gl.length-1)/2)];
    if(id){const T=W0.nodes[id];shots.push({img:nodeImg(id),dur:4.6,a:[.5,.5,1.0],b:[.5,.52,1.12],d:[-.04,.2],sub:'Vägen går via '+T.title+'.',subAt:.4});}}
  shots.push({img:nodeImg(gid),dur:6.4,a:[.5,.5,1.14],b:[.5,.5,1.0],d:[.14,0],title:{k:'Natt '+S.night+' · '+clock(S.t),h:G.title,p:GOALS[st],at:.9,len:5}});
  return {shots};}
// en ny del av natten börjar: visa filmen en gång, när inget annat pågår
function checkFilm(){if(!INNER||!W0)return;const st=stage(S);if(S.fs==null){S.fs=st;save();return;}if(st<=S.fs)return;
  if(filmOn||busy||nightEnding||revealing||!$('card').hidden||S.pend!=null&&$('btnPhone')?.classList.contains('ringing')){setTimeout(checkFilm,1500);return;}
  S.fs=st;save();const F=filmSteps.has(STEPS[st]?.id)&&chapterFilm(st);if(F)setTimeout(()=>{if(!busy&&!filmOn&&!nightEnding&&$('card').hidden)playFilm(F);else{S.fs=st-1;save();setTimeout(checkFilm,1500);};},700);}
if(INNER){const fb=document.createElement('div');fb.id='filmBox';fb.hidden=true;fb.innerHTML='<i class="barT"></i><i class="barB"></i><div id="filmTitle"></div><button type="button" id="filmSkip">Hoppa över</button><div id="countBox" hidden><small>'+(ROLE.countLabel||'Räkna slagen')+'</small><b id="countN">0</b></div>';document.body.append(fb);
  fb.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('#filmSkip')){filmSkip=true;return;}if(counting){countTap();return;}if(filmOn)filmSkip=true;});
  const st=document.createElement('style');st.textContent='#filmBox{position:fixed;inset:0;z-index:45;pointer-events:auto}#filmBox[hidden]{display:none}#filmBox i{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .7s ease}#filmBox .barT{top:0;transform:translateY(-100%)}#filmBox .barB{bottom:0;transform:translateY(100%)}#filmBox.in .barT,#filmBox.in .barB{transform:none}#filmTitle{position:absolute;left:0;right:0;top:40%;text-align:center;opacity:0;transition:opacity 1.2s;text-shadow:0 2px 20px #000,0 0 4px #000}#filmTitle.in{opacity:1}#filmTitle small{display:block;font:600 10px/1 system-ui,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#e8b66a;margin-bottom:12px}#filmTitle b{display:block;font:400 clamp(34px,8vw,64px)/1.05 Georgia,serif;letter-spacing:.02em;color:#f1ece2}#filmTitle em{display:block;margin:12px auto 0;max-width:min(520px,84vw);font:italic 400 clamp(15px,2.2vw,20px)/1.35 Georgia,serif;color:rgba(233,228,216,.85)}#filmSkip{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:calc(11vh + 12px);font:600 10px/1 system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:rgba(233,228,216,.7);background:rgba(0,0,0,.35);border:1px solid rgba(233,228,216,.25);border-radius:999px;padding:9px 13px}body.filming #hud,body.filming #mapBox,body.filming #spots,body.filming #routeBar,body.filming #inv,body.filming #toast{visibility:hidden}body.filming #sub{z-index:46;bottom:calc(11vh + 54px)}';document.head.append(st);}

// ---------- nätterna: klockan, schemat och loopen ----------
// Klockan går bara när du går (tick vid varje ankomst). Kvartsslagen hörs. VMA och meddelanden kommer på sina klockslag.
// När klockan når ett tar natten slut: ett djupt slag, staden slocknar, och du vaknar på bänken igen. Det du vet (S.k) följer med.
function showClock(){const e=$('placeTime');if(!e)return;e.textContent=S.done?'01:00':(S.night>1?'Natt '+S.night+' · ':'')+clock(S.t);
  const on=!S.done&&gasOn(S);e.classList.toggle('gas',on);if(on)e.insertAdjacentHTML('beforeend','<i class="gasP"> · Tryck '+Math.round(gasP(S)*100)+' %</i>');}
function note(txt){S.notes=S.notes||[];if(S.notes.some(n=>n.n===S.night&&n.txt===txt))return;S.notes.push({n:S.night,t:S.t,txt});save();}
function tick(sec){if(S.done||!INNER)return;const t0=S.t;S.t=Math.min(NIGHT_LEN,S.t+sec);
  for(const q of [900,1800,2700])if(t0<q&&S.t>=q){AUDIO.play('tick');setTimeout(()=>toast('Klockan slår '+(q===900?'kvart över tolv':q===1800?'halv ett':'kvart i ett')),900);}
  showClock();gasTick(t0);if(S.t>=NIGHT_LEN)setTimeout(maybeEndNight,1200);}
// Gasen: trycket stiger med klockan efter larmet. Halvvägs och nästan uppe säger staden till. Når det toppen tar natten slut.
function gasTick(t0){if(!gasOn(S))return;const p0=Math.min(1,Math.max(0,(t0-S.f.gas)/GAS_RISE)),p=gasP(S);
  for(const q of [.5,.8])if(p0<q&&p>=q){AUDIO.play('buzz');cam.flick=.6;setTimeout(()=>toast(q===.5?'Trycket är halvvägs. Luften smakar sött.':'Trycket är nästan uppe. Gatlyktorna surrar.'),700);}
  if(p>=1){S.k.gl=(S.k.gl||0)+1;S.k['gl'+S.night]=1;S.f.gasOk=1;S.f.caught=1;S.f.caughtTxt=GAS_FAIL;S.t=NIGHT_LEN;save();showClock();setTimeout(()=>{if(!busy&&$('card').hidden)showCard(GAS_FAIL);setTimeout(maybeEndNight,600);},900);}}
// Vänta: hoppa fram till nästa sak som händer i natt (ett meddelande, ett utrop) eller till klockan ett
function nextEventAt(){return scheduledEvent(S,CALLS,FEED,stepGate,NIGHT_LEN)}
function waitTo(t){
  if(busy||S.done||nightEnding)return;
  if(S.pend!=null){toast('Telefonen ringer. Svara innan du väntar.');return}
  if(gasOn(S)){toast('Trycket stiger. Följ larmet till Värmeverket först.');return}
  const to=Math.min(t,nextEventAt());
  cam.fade=1;cam.fadeT=0;AUDIO.play('tick');
  tick(Math.max(0,to-S.t));save();
  toast(S.t>=NIGHT_LEN?'Du väntar. Klockan börjar slå ett.':'Du väntar. Klockan är '+clock(S.t)+'.');
  if(S.t<NIGHT_LEN)setTimeout(()=>{checkCall();checkSms();hud();},1400);
}

// ---------- uppvaknandet ----------
// Varje natt börjar i svart. Du ligger på bänken och ser rakt upp i snön. Ögonlocken går isär, du blinkar, bilden klarnar och ljudet
// med den, och så sätter du dig upp: blicken tippar ned mot torget. Första gången tar det nio sekunder, sedan ungefär hälften, och ett
// tryck hoppar över. Det ändrar sig: från natt 8 andas någon som inte är du, natt 11 lutar sig något över dig mellan två blinkningar,
// och den sista natten sitter du redan upp.
const wk={on:false,skip:false,sky:0};
function lidsEl(){let e=$('lids');if(!e){e=document.createElement('div');e.id='lids';e.innerHTML='<b></b><i></i><i></i><u></u>';document.body.append(e);}return e;}
function lidSet(o){const e=lidsEl();e.children[1].style.transform='translate3d(0,'+(-o*112).toFixed(2)+'%,0)';e.children[2].style.transform='translate3d(0,'+(o*112).toFixed(2)+'%,0)';}
// mörkret som kryper in från kanterna: tre färdiga lägen som bara byts när ögonen är slutna
function duskSet(k){const e=lidsEl();e.dataset.d=k;}
// Drömmen: lösryckta fragment med svart emellan. Bänken under lyktan där någon sitter med ryggen mot dig, himlen över den, någon som
// kryper i snön i dimman, samma himmel när lyktan har slocknat och snön står still i luften. Varje fragment driver långsamt och bryts
// tvärt. Sist kommer torget fram ur oskärpan: du är vaken. Första gången visas alla, sedan två eller tre i en ordning som beror på natten.
async function wakeUp(n,o={}){
  if(ELLEN||!INNER||!layer.A.tex||S.node!==START)return;
  const full=!S.k.vaknat,sit=n>=13;S.k.vaknat=1;
  // svart direkt, innan något annat händer, så att ingen annan bild hinner synas
  wk.on=true;wk.skip=false;busy=true;cam.fade=1;cam.fadeT=1;{const fbx=$('filmBox');if(fbx&&!filmOn){fbx.classList.remove('in');fbx.hidden=true;}}
  document.body.classList.add('est');const e=lidsEl();e.classList.remove('over');duskSet('x');lidSet(0);e.lastChild.style.opacity='';e.hidden=false;
  // Drömmen hoppas över med knappen eller Esc, inte med vilket tryck som helst: under filmen före trycker man en gång per klockslag,
  // och ett sent tryck hoppade annars över hela drömmen. Knappen kommer fram efter en stund.
  const stop=ev=>{if(ev&&ev.type==='keydown'&&ev.key!=='Escape')return;wk.skip=true;};let sb=$('wkSkip');if(!sb){sb=document.createElement('button');sb.id='wkSkip';sb.type='button';sb.textContent='Hoppa över';document.body.append(sb);}
  sb.hidden=true;sb.onclick=ev=>{ev.stopPropagation();stop();};const sbT=setTimeout(()=>{if(wk.on&&!wk.skip)sb.hidden=false;},full?3500:1800);addEventListener('keydown',stop,true);
  const T=ms=>new Promise(r=>{const t0=performance.now();(function f(){if(wk.skip||performance.now()-t0>=ms)r();else setTimeout(f,30);})();});
  const A=(sec,fn)=>wk.skip?(fn(1),Promise.resolve()):anim(sec,k=>{if(wk.skip){fn(1);return true;}fn(k);});
  est.z=est.zT=1;const home=homeRect(),full0=homeRect(1,0),Z=(cx,cy,z)=>fitRect([cx,cy,full0[2]/z,full0[3]/z]);
  // bilderna läggs som vanliga bilder i motorns andra lager (det som annars håller platsens "efter"-bild, som sparas undan och läggs tillbaka)
  const keepB={img:layer.B.img,tex:layer.B.tex,dep:layer.B.dep,F:layer.B.F,fl:layer.B.fl,V:layer.B.V,P:layer.B.P,X:layer.B.X};
  const NAMES=['bank','himmel','himmel_s','syn'];let PL={};
  if(!sit){try{const r=await Promise.race([Promise.all(NAMES.map(x=>plate(x).catch(()=>null))),wait(7000).then(()=>[])]);NAMES.forEach((x,i)=>PL[x]=r[i]||null);}catch{}}
  const OK=NAMES.some(x=>PL[x]);if(OK&&keepB.img)pinned.add(keepB.img);
  // ett fragment: bild, var blicken börjar och slutar (u, v, zoom), hur länge, oskärpa, mörker i kanterna, och vad som hörs
  const FR={
    bank:{p:'bank',a:[.5,.7,1],b:[.36,.3,1.5],s:full?4.6:2.4,bl:.04,d:'x'},
    himmel:{p:'himmel',a:[.42,.4,1.1],b:[.46,.45,1.28],s:full?2.6:1.7,bl:.32,d:0,snow:1,sfx:'breath'},
    syn:{p:'syn',a:[.5,.6,1.08],b:[.53,.72,1.5],s:full?2.2:1.5,bl:.12,d:1,sfx:'heart'},
    morker:{p:'himmel_s',a:[.44,.42,1.2],b:[.47,.45,1.32],s:full?2.4:1.6,bl:.2,d:1,snow:1,frys:1,sfx:'whisper'}};
  const ORD=sit?[]:full?['bank','himmel','syn','morker']:[['bank','syn'],['himmel','morker'],['bank','morker'],['syn','himmel','morker']][n%4];
  const cut=async ms=>{lidSet(0);await T(ms);};
  layer.A.P=[0,0,.35,0];cam.lean=0;wk.sky=0;AUDIO.muffle(1);cam.fade=0;cam.fadeT=0;
  if(o.toll!==false)AUDIO.toll(13,.45,i=>{cam.flick=.25;if(i===13)cam.glitch=.6;});
  await T(o.toll===false?800:full?1400:700);
  // tystnaden: stadens grund tas bort helt. Kvar är din andning, hjärtat, och det som viskar.
  if(!sit)AUDIO.bedLevel(0);
  let i=0;for(const k of ORD){const f=FR[k],p=PL[f.p];if(!p||wk.skip)continue;
    put(layer.B,p);layer.B.P=[0,0,.35,0];layer.B.X=[0,f.bl*1.9,1,0];cam.org=0;cam.mix=1;const a=Z(...f.a),b=Z(...f.b);layer.B.V=a;
    duskSet(f.d);wk.sky=f.snow?1:0;FX.freezeT=f.frys?1:0;if(!f.frys)FX.freeze=0;else FX.freeze=1;e.classList.toggle('over',n===11&&k==='himmel');
    AUDIO.muffle(1-.12*i);lidSet(1);
    if(f.sfx&&!wk.skip){if(f.sfx!=='heart')AUDIO.side?.(i%2?-1:1,3);setTimeout(()=>{if(wk.on&&!wk.skip)AUDIO.play(f.sfx,f.sfx==='heart'?2:undefined);},350);}
    if(n>=8&&i===1&&!wk.skip){AUDIO.side?.(-1,3);AUDIO.play('breath');}
    await A(f.s,q=>{layer.B.V=a.map((v,j)=>v+(b[j]-v)*q);});
    await cut(i===ORD.length-1?(full?1100:700):(full?420:300)+(i%2)*160);i++;}
  // du vaknar: torget kommer fram ur oskärpan, och ljudet klarnar
  e.classList.remove('over');cam.mix=0;duskSet('x');FX.freezeT=0;FX.freeze=0;wk.sky=0;layer.A.V=zoomAt(home,.5,.5,1.08);layer.A.X[1]=.7;layer.A.X[2]=1;
  if(n>=4&&n<8&&!wk.skip)cam.flick=.5;AUDIO.bedLevel(1);lidSet(1);cam.fade=1;cam.fadeT=0;
  {const v0=layer.A.V;await A(sit?1.6:full?3:2.1,k=>{const q=ease.out(k);layer.A.V=v0.map((v,j)=>v+(home[j]-v)*q);layer.A.X[1]=.7*(1-q);AUDIO.muffle(.5*(1-q));});}
  AUDIO.bedLevel(1);AUDIO.muffle(0);cam.mix=0;cam.org=0;FX.freezeT=0;
  // det andra lagret får tillbaka det det hade
  if(OK){Object.assign(layer.B,keepB);pinned.delete(keepB.img);texCache.trim(keepImages());}
  for(const L of [layer.A,layer.B])if(L.X){L.X[1]=0;L.X[2]=.5;}
  cam.lean=0;wk.sky=0;layer.A.V=homeRect();if(layer.B.tex)layer.B.V=layer.A.V;e.classList.remove('over');duskSet('x');e.hidden=true;
  clearTimeout(sbT);sb.hidden=true;removeEventListener('keydown',stop,true);document.body.classList.remove('est');busy=false;wk.on=false;placeSpots();wake();}

// När nattens sista uppgift är klar slår klockan ett av sig själv (ingen väntan på bänken). Det som skulle ha kommit senare i natt hamnar i telefonen.
let ndT=0;function checkNightDone(){if(!INNER||!W0||S.done||nightEnding||ndT)return;const st=STEPS[stage(S)];if(!st||!/^ett/.test(st.id)||gasOn(S))return;
  {const gp=Object.entries(CALLS).find(([id,c])=>c.gas&&c.night===S.night&&!S.calls[id]&&(!c.when||c.when(S)));if(gp){if(S.t<gp[1].at){S.t=gp[1].at;save();showClock();}setTimeout(checkCall,1500);return;}}
  ndT=setTimeout(()=>{ndT=0;const s2=STEPS[stage(S)];if(S.done||nightEnding||!s2||!/^ett/.test(s2.id)||gasOn(S))return;
    if(busy||filmOn||revealing||ending||!$('card').hidden||!$('phone').hidden||S.pend!=null){checkNightDone();return;}
    for(const [id,c] of Object.entries(CALLS))if(c.night===S.night&&!S.calls[id]&&!c.gas){S.calls[id]=1;S.log.push(id);c.fx?.(S);}
    S.sms=S.sms||{};for(const f of FEED)if(f.night===S.night&&!S.sms[f.id]&&(!f.when||f.when(S)))S.sms[f.id]={from:f.from,t:f.txt(S),n:S.night,at:f.at};
    S.t=NIGHT_LEN;save();showClock();toast('Klockan börjar slå ett');endNight();},3500);}
function maybeEndNight(){if(S.done||nightEnding||S.t<NIGHT_LEN)return;if(busy||filmOn||!$('card').hidden||ending){setTimeout(maybeEndNight,1500);return;}endNight();}
async function endNight(){nightEnding=true;busy=true;route=[];routeGoal=null;routeBar();clearInterval(ringT);S.pend=null;$('btnPhone').classList.remove('ringing');clearSpots();
  AUDIO.toll(1,2,()=>{cam.glitch=1;cam.shake=.8;FX.flash=.35;});await wait(900);cam.fadeT=1;
  const n=S.night;await wait(1600);busy=false;
  const gas=gasOn(S),normal=!gas&&!S.f.caught;
  const endTxt=gas?GAS_FAIL:S.f.caught?(S.f.caughtTxt?'Klockan slår ett.':(ROLE.caught||CAUGHT_END))
    :closeNight(S,ELLEN,(ELLEN?ROLE.minns:MINNS)?.[n]?.(S)||chapter(S,ELLEN).answer);
  if(gas){S.k.gl=(S.k.gl||0)+1;S.k['gl'+n]=1;S.f.gasOk=1;S.f.caught=1;S.f.caughtTxt=GAS_FAIL;save();}
  showCard(endTxt,{motif:normal?nightSound(S,ELLEN):null,after:async()=>{
    if(n>=13){if(!S.k.slut){S.k.slut='tid';S.k.timeout=1;}save();nightEnding=false;finish();return;}
    S.night=n+1;S.t=ELLEN?13*60:0;S.pend=null;S.node=START;
    if(n===8)S.k.akt2=1;
    S.f={vakna:1,spar:normal?n:0};
    save();busy=true;await show(START);busy=false;showClock();bedFor(START);if(!ELLEN){S.f.gst=S.night>=10?2:S.night>=6?1:0;}
    if(!ELLEN&&INNER)await wakeUp(S.night);else{cam.fadeT=0;AUDIO.toll(13,.45,i=>{cam.flick=.25;if(i===13){cam.glitch=.8;}});await wait(13*450+600);}
    nightEnding=false;showWake();}});}
function otherChoices(){
  try{
    const key=storageKey(ELLEN?'inner:3':'ellen:2');
    return readPair(localStorage,key,key+':bak',raw=>{
      const o=parseSave(raw);
      return o?.k&&typeof o.k==='object'&&!Array.isArray(o.k)?o:null;
    }).best?.k;
  }catch{return null}
}
function showWake(){
  const k=S.k,link=INNER&&!trial&&S.f.vakna&&!S.done;
  if(link&&S.night===12&&!Object.hasOwn(k,'slinga')){
    capture(k,otherChoices(),ELLEN);save();
  }
  if(link&&S.night===13&&!Object.hasOwn(k,'svarFranAndra')){
    const other=otherChoices();
    sealPhoto(S,ELLEN,other);
    k.svarFranAndra=returned(k,other,ELLEN)?{slinga:other.slinga,slingval:other.slingval}:null;
    save();
  }
  const done=()=>{
    delete S.f.vakna;delete S.f.spar;delete S.resume;save();hud();setTimeout(checkCall,2500);
  };
  DLG.ancNext=ROLE.anc||{u:.273,v:.69};DLG.kickNext=chapter(S,ELLEN).title;
  const wake=wakeNight(S,ELLEN,NIGHT_INTRO[S.night]||ROLE.wakeDefault||'Du vaknar på bänken.');
  const picture=link&&photoWake(S,ELLEN);
  showCard(picture?wake+'\n\n'+picture:wake,{motif:nightSound(S,ELLEN,true),after:()=>{
    const scene=link&&S.night===12&&question(k);
    if(!scene){done();return}
    showCard(scene.text,{kick:'Ett meddelande utan avsändare',choices:scene.choices.map((label,i)=>[label,()=>{
      if(k!==S.k||!reply(k,i+1))return;
      if(k.slinga==='dubbel'&&!i)AUDIO.street({kind:'answer',distance:1,pan:.15});
      done();
    }])});
    if(k.slinga==='dubbel')AUDIO.street({kind:'answer',distance:3,pan:-.36});
  }});
}
// det som spelet har lagt till i världen: hotellets reception (prologen) och köksfönstret hemma på Älvgatan
function addStoryNodes(){for(const [id,v] of Object.entries(NODE_KIMG))if(W0.nodes[id])W0.nodes[id].kImg=v;const H=W0.nodes[HOME];if(!H)return;
  const yd=(a,b)=>Math.abs(((a.cam.yaw-b.cam.yaw)%360+540)%360-180);
  const raw={};for(const [id,n] of Object.entries(W0.nodes))raw[id]=n.exits.slice();
  for(const [id,n] of Object.entries(W0.nodes)){if(!/^v\d/.test(id))continue;n.exits=n.exits.filter(e=>e.rel||e.paths||e.turn||!W0.nodes[e.to]||yd(n,W0.nodes[e.to])<=135);n.exits=n.exits.filter(e=>!(e.rel==='ahead'&&W0.nodes[e.to]&&W0.nodes[e.to].exits.some(f=>f.rel==='ahead'&&f.to===id)));}
  // ett mål i berättelsen får aldrig bli avskuret: har filtret tagit bort alla vägar in, läggs de tillbaka som en vändning
  for(const g of new Set(GOAL_NODE)){if(!g||!/^v\d/.test(g)||!W0.nodes[g])continue;if(Object.values(W0.nodes).some(n=>n.exits.some(e=>e.to===g)))continue;
    for(const [id,ex] of Object.entries(raw))for(const e of ex){if(e.to!==g)continue;const F=W0.nodes[id];const rel=['right','left','ahead'].find(r=>!F.exits.some(x=>x.rel===r));if(rel)F.exits.push({to:g,rel,turn:1,label:W0.nodes[g].title});}}
  for(const d of STORY_NODES){const F=W0.nodes[d.from];if(!F)continue;
    W0.nodes[d.id]={id:d.id,title:d.title,zone:d.zone,img:d.img,kImg:d.kImg,cam:{...F.cam},exits:[{to:d.from,rel:'back',turn:1,label:d.back}]};}
  for(const d of STORY_NODES){const F=W0.nodes[d.from];if(F&&!F.exits.some(e=>e.to===d.id))F.exits.push({to:d.id,rel:['right','left','ahead','back'].find(r=>!F.exits.some(e=>e.rel===r))||'right',turn:1,enter:1,label:d.label,needs:d.needs,locked:d.locked});}
  W0.nodes[WINDOW]={id:WINDOW,title:'Älvgatan, köksfönstret',zone:H.zone,img:ROLE.windowImg||'hem_fonster',cam:{...H.cam},exits:[{to:HOME,rel:'back',turn:1,label:'Tillbaka till gatan'}]};
  if(!H.exits.some(e=>e.to===WINDOW))H.exits.push({to:WINDOW,rel:'left',turn:1,enter:1,label:'Köksfönstret'});}

const cardP=(txt,o={})=>new Promise(res=>showCard(txt,{...o,after:res}));
const choiceP=(txt,ch)=>new Promise(res=>showCard(txt,{choices:ch.map(([k,t])=>[t,()=>res(k)])}));
// Direkt till sms-valet. Ett svar, sedan är spelaren själv med vid midnatt.
async function prologue(){
  const R=ROLE.pro,first=ELLEN?WINDOW:'reception',field=ELLEN?'e_sms':'svar';
  busy=true;S.t=0;S.f={};S.fs=0;
  const replies=ELLEN?R.replies:PROLOGUE.replies;
  const saved=replies.find(([code])=>code===S.k[field]);
  await show(first);shown=true;cam.fadeT=0;
  $('hud').hidden=true;$('mapBox').hidden=true;clearSpots();
  preload(nodeImg(START),'high');
  let k=saved?.[0];
  if(!k){
    DLG.kickNext=ELLEN?'Älvgatan · 23.41':'Stadshotellet · 23.58';
    const prompt=ELLEN?'Huset har tystnat. Till och med kylskåpet. Du skriver till honom på hotellet.':
      'I din handstil i gästboken står det <em>Rum 13. Ingen gäst.</em><br><span class="smsb"><small>Ellen</small>'+PROLOGUE.sms+'</span>';
    AUDIO.play('buzz');
    const chosen=choiceP(prompt,replies);
    finishTyping();clearTimeout(DLG.tCh);$('choices').hidden=false;placeDlg();
    k=await chosen;S.k[field]=k;save();
  }
  DLG.kickNext=ELLEN?'Från honom · 23.58':'Ellen · 23.58';
  const reply=ELLEN?R.reply(k):PROLOGUE.after[k];
  const lead=ELLEN?'I hallen vrids nyckeln om. Han har två minuter kvar till midnatt. Du hör honom börja räkna.':
    'Du tar kaffet till bänken på torget. Här hittade polisen dig 1999. Du var sex år. ”Någon räknade i stället”, sa du.';
  const hint=ELLEN?'Låt klockan slå utan att trycka.':'Tryck en gång per slag med A, mellanslag eller på bilden.';
  await cardP(reply+'<br>'+lead+'<br><span class="help">'+hint+'</span>');
  clearSpots();await show(START);cam.fadeT=0;
  const n=await midnight();
  S.k.prolog=1;S.k[ELLEN?'e_raknade':'counted']=n;S.t=ELLEN?780:0;save();showClock();
  $('hud').hidden=false;$('mapBox').hidden=false;renderInv();
  DLG.ancNext=ROLE.anc||{u:.273,v:.69};DLG.kickNext=chapter(S,ELLEN).title;
  const answer=ELLEN?(n===0?'Du räknade inte. Någon i hallen gjorde det åt dig.':n===13?'Du räknade till tretton. Det sista slaget kom inifrån hallen.':'Du räknade '+n+' slag. Hans röst fyllde i resten.'):
    (n===13?'Tretton. Den här gången räknade du själv.':n?'Du räknade '+n+' slag. Någon viskade resten. Tretton.':'Du höll tyst. Ändå hörde du dig själv säga tretton.');
  const location=ELLEN?'Hans blöta stövlar står på mattan. Du vet vem han är. Varför minns du inte namnet?':
    'Torget är tomt. En enda person står kvar. Den har din jacka.';
  showCard(answer+'<br>'+location,{after:()=>{
    hud();setTimeout(()=>{
      if(S.done||S.night!==1)return;
      smsBubble(ELLEN?String(ROLE.firstSmsFrom||'').replace(/^Sms · /,''):'Ditt eget nummer',ELLEN?ROLE.firstSms:'Räknade du också?','first');
      setTimeout(()=>toast(ELLEN?ROLE.firstToast:'Klockan går bara när du går.'),3200);setTimeout(checkCall,6000);
    },700);
  }});
}

// ---------- start och slut ----------
async function begin(){
  started=true;
  const intro=$('intro');$('btnStart').disabled=true;AUDIO.start();
  if(storageBlocked)toast('Automatisk sparning är pausad. Kopiera en sparkod i telefonen.');
  try{navigator.storage?.persist?.().catch(()=>{});}catch{}
  // kapitlet är redan klart: visa slutet, inte en stad där inget händer (Gå runt fritt tar dig ut i natten)
  if(INNER&&S.k.slut&&!S.done){S.done=true;S.endAt=Date.now();save()}
  if(S.done&&!roam){intro.classList.add('out');intro.hidden=true;showEnd();return;}
  try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r==='granted')addEventListener('deviceorientation',onTilt);}else addEventListener('deviceorientation',onTilt);}catch{}
  intro.classList.add('out');const fresh=INNER?!S.k.prolog:!Object.keys(S.visited).length;
  if(fresh&&INNER){intro.style.transitionDuration='.32s';setTimeout(()=>intro.hidden=true,380);await prologue();return;}
  await show(S.node);shown=true;showClock();cam.fadeT=fresh?.25:0;$('hud').hidden=false;$('mapBox').hidden=false;renderInv();
  if(exercises.has(practiceName)){intro.hidden=true;await practise(practiceName);return;}
  if(fresh){$('placeTime').textContent='00:00';
    const ms=AUDIO.toll(13,1.75,i=>{$('placeTime').textContent=i<13?'00:00':'00:13';cam.flick=.25;if(i===13){cam.glitch=.8;cam.fadeT=0;}});
    await wait(Math.max(ms,800)+400);
    DLG.ancNext=ROLE.anc||{u:.273,v:.69};DLG.kickNext=ROLE.kick||'Bänken';showCard('Du vaknar på en bänk på Stora Torget. Kinden är kall mot träet.\n\nAlla klockor i stan har just slagit, och du räknade. <em>Tretton.</em>\n\nTorget är tomt. Men på bänken bredvid dig ångar en kaffekopp, och någonstans spelar en bilradio. Det låter som om det var fullt av folk för en sekund sedan.\n\nMitt på torget står någon. Helt stilla.\n\n<span class="help">Gå med pilarna i bilden eller W A S D. Rör vid det som lyser.</span>');
  }else if(S.resume||S.f.vakna){showClock();showWake();
  }else{showClock();setTimeout(()=>{if(S.pend!=null)startRing();else checkCall();if(S.t>=NIGHT_LEN)maybeEndNight();},2500);}
  setTimeout(()=>intro.hidden=true,2300);
}
// Slutet. Kapitlet räknas som klart i samma ögonblick som telefonen börjar ringa (och sparas direkt),
// så att den som stänger sidan mitt i slutet ändå får slutskärmen nästa gång, aldrig en stad där inget händer.
function finalSequence(shots){
  if(ending)return;
  // Säkra valet innan någon bild hämtas, även om fliken stängs mitt i filmen.
  S.done=true;S.endAt=Date.now();S.pend=null;clearInterval(ringT);save();
  const reel=epilogue(S,ELLEN,shots);
  if(!reel.length||filmOn){finish();return}
  busy=true;ending=true;clearSpots();$('hud').hidden=true;$('mapBox').hidden=true;
  const done=()=>{ending=false;finish()};
  setTimeout(()=>playFilm({shots:reel,finale:true,after:done}).catch(()=>{
    filmGen++;filmOn=busy=false;$('filmBox').hidden=true;document.body.classList.remove('filming');done();
  }),400);
}
function endHTML(){const mins=Math.max(1,Math.round(((S.endAt||Date.now())-S.t0)/60000));
  const message=INNER?lastLine(S.k,ELLEN):'';
  const narrative=actEnd(S);
  const pivot=narrative.indexOf('<br><br><b>Midsommardagen');
  const answer=INNER&&!S.k.timeout&&returned(S.k,S.k.svarFranAndra,ELLEN);
  const own=INNER&&!S.k.timeout&&trace(S.k);
  const echo=answer?'På andra sidan finns ett svar. '+answer:own||'';
  const imageLine=INNER&&!trial&&photoEnding(S,ELLEN);
  const letter=(imageLine?'<span class="lastLetter">'+imageLine+'</span>':'')+(echo?'<span class="lastLetter">'+echo+'</span>':'')+(message?'<span class="lastLetter">'+message+'</span>':'');
  return (pivot<0?narrative+letter:narrative.slice(0,pivot)+letter+narrative.slice(pivot))+
  `<span class="endStats">${mins} min i natten · ${Object.keys(S.visited).length} platser ${POSTS.length?'· flödet '+nPosts()+'/'+POSTS.length:''} · efterlysningar ${nPages()}/${PAGES.length} · ${S.hints} ledtrådar</span>`+
  (INNER?'':`<span class="endNext">${ACT.next}</span>`)+
  `<span class="endHelp">Ditt spel är sparat. ${INNER&&!trial?(ELLEN?'Vad såg han från bänken när du stod bakom den?':'Vem stod bakom bänken den åttonde natten?')+' Den andra rollen har en egen sparplats.':''}</span>`;}
function showEnd(){
  $('btnSide').hidden=!INNER||!!trial;
  $('btnSide').textContent=ELLEN?'Spela som Robin':'Spela som Ellen';
  if($('endKick'))$('endKick').textContent=INNER?'Karlstad · '+(ELLEN?'Ellen':'Robin Ek')+' · '+chapter(S,ELLEN).title:ACT.kick;
  $('end').scrollTop=0;clearInterval(ringT);$('echo').classList.remove('in');S.pend=null;$('btnPhone').classList.remove('ringing');$('endText').innerHTML=endHTML();$('end').hidden=false;$('end').classList.remove('out');
  $('hud').hidden=true;$('inv').hidden=true;$('mapBox').hidden=true;$('phone').hidden=true;clearSpots();}
let ending=false;
function finish(){if(ending)return;ending=true;if(!S.done){S.done=true;S.endAt=Date.now();save();}
  clearInterval(ringT);S.pend=null;$('hud').hidden=true;$('mapBox').hidden=true;clearSpots();
  cam.fadeT=1;setTimeout(()=>{showEnd();ending=false;},1600);
}
// Börja om: frågar först, och det gamla spelet sparas undan (kan tas tillbaka med sparkoden i telefonen tills nästa omstart)
$('btnSide').addEventListener('click',()=>{
  if(!INNER||trial||!S.done)return;
  save();
  const next=new URL(location.href);
  next.searchParams.delete('prov');
  if(ELLEN)next.searchParams.delete('ellen');else next.searchParams.set('ellen','1');
  location.assign(next.href);
});
$('btnAgain').addEventListener('click',()=>{if(!confirm('Börja om från början? Allt du har hittat i natten försvinner.'))return;try{localStorage.setItem(SAVE+':fore',JSON.stringify(S));}catch{}S=blank();wipeSave();location.reload();});
// Gå runt fritt efter slutet: allt finns kvar, kapitlet är klart
let roam=false,shown=false;
$('btnRoam').addEventListener('click',()=>{roam=true;$('end').classList.add('out');setTimeout(()=>{$('end').hidden=true;},900);
  if(shown){cam.fadeT=0;$('hud').hidden=false;$('mapBox').hidden=false;renderInv();hud();}else begin();});
// sparkod: kopiera (telefonen) och använd (telefonen och startsidan)
async function copyCode(){const c=await saveCode();try{await navigator.clipboard.writeText(c);toast('Sparkoden är kopierad. Spara den i en anteckning.');}catch{prompt('Kopiera sparkoden och spara den i en anteckning:',c);}}
async function useCode(){const c=prompt('Klistra in din sparkod:');if(!c)return;const o=await readCode(c);if(!o){alert('Det där ser inte ut som en sparkod från Klockan 13.');return;}
  if(INNER&&!accepts(o,ROLE.id)){alert('Sparkoden hör till den andra berättelsen. Byt roll på startskärmen och klistra in koden där.');return;}
  if(Object.keys(S.visited).length&&!confirm('Byta ut spelet i den här webbläsaren mot sparkoden?'))return;try{localStorage.setItem(SAVE+':fore',JSON.stringify(S));}catch{}
  const prev=S,blocked=storageBlocked;
  S=fixSave(o);storageBlocked=false;
  if(save())location.reload();
  else{S=prev;storageBlocked=blocked;alert('Koden kunde inte sparas. Ditt pågående spel finns kvar.');}}
$('btnCode').addEventListener('click',useCode);
$('btnStart').addEventListener('click',()=>begin().catch(()=>recover('Natten kunde inte starta. Kontrollera anslutningen och försök igen.')));
function recover(message){
  if(stopped)return;
  if(started&&!trial)save();
  stopped=true;resetWalk();photo=false;document.body.classList.remove('photo');
  AUDIO.background(true);
  if(controls.panel.open)controls.panel.close();
  $('recoveryText').textContent=message;
  $('recoverCode').hidden=trial||!started||!loaded;
  $('recovery').showModal();
}
$('recovery').oncancel=e=>e.preventDefault();
$('resumeGame').onclick=()=>location.reload();
$('recoverCode').onclick=copyCode;
cv.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  recover('Grafiken avbröts. Ladda om för att återgå till senaste sparade plats. Ett prov börjar om.');
});

// ---------- uppstart ----------
(async()=>{
  if(!gl){recover('Spelet kräver WebGL 2. Kontrollera att grafikacceleration är på i webbläsaren.');return;}
  try{initGL();}catch(e){console.error(e);recover('Grafiken kunde inte starta.');return;}
  resize();addEventListener('resize',()=>{resize();if(!busy)placeSpots();});requestAnimationFrame(frame);
  const request=new AbortController(),timeout=setTimeout(()=>request.abort(),15000);
  try{
    const response=await fetch(INNER?'world-inner.json?v=12':STEG2?'world-steg2.json?v=2':'world.json?v=6',{signal:request.signal});
    if(!response.ok)throw Error('Stadskartan saknas');
    W0=await response.json();
  }finally{clearTimeout(timeout)}
  if(STEG2){const st=W0.start;blankStart=st;}
  for(const [id,n] of Object.entries(W0.nodes))for(const e of n.exits){const pt=PATH_TEXT[id+'>'+e.to];if(pt)e.text=pt;}
  // Behåll inner/ som logisk adress i kartan, berättelsen och sparfilerna.
  // Endast fotouppslaget ändras, aldrig en händelsebild.
  if(INNER&&!ELLEN&&!navigator.connection?.saveData)for(const id of streetIds){
    if(W0.nodes[id]?.img==='inner/'+id)streetPhotos.add(id);
  }
  addStoryNodes();addResaNodes();if(INNER&&!ELLEN)addHill(W0.nodes);S=load();loaded=true;$('btnCode').disabled=!!trial;if(/^farja_/.test(S.node||''))S.node='orr_farjelaget';
  if(trailAt()?.film)reels.warm(S.node,BIG,limitedVideo());
  try{if(trailDemo&&trailAt()===trailDemo){
      try{
        const photos=await loadTrail(trailDemo);
        for(const p of photos){
          tex(srcOf(p.img),p.color);tex(depthOf(p.img),p.depth,true);
          await new Promise(resolve=>requestAnimationFrame(resolve));
        }
      }catch{ /* Vanlig laddning och reservläge finns i travel0. */ }
    }
    const entry=INNER&&!S.k.prolog&&!S.done?(ELLEN?WINDOW:'reception'):S.node;await Promise.all([loadImg(srcOf(nodeImg(entry))),loadImg(depthOf(nodeImg(entry)))]);$('btnStart').disabled=false;
    const st0=stage(S),began=Object.keys(S.visited).length&&(!INNER||S.k.prolog);
    $('btnStart').textContent=S.done?'Se hur natten slutade':began?'Fortsätt · natt '+S.night+' av '+NIGHTS+', '+clock(S.t):'Gå ut i natten';
    if(ROLE.intro){$('introKick').textContent=ROLE.intro.kick;$('introLead').textContent=ROLE.intro.lead;$('introSmall').textContent=ROLE.intro.small;}
    $('roleA')?.classList.toggle('on',!ELLEN);$('roleB')?.classList.toggle('on',ELLEN);
    if(echoDemo&&trial){
      $('introSmall').textContent=motion.classic||!motion.director||!motion.near?'Välj Realistisk i NEXT och slå på Gång i gatubilden och Adaptiv skräck.':'Hörlurar rekommenderas.';
      $('introKick').textContent='DEN TRETTONDE RÖRELSEN';$('introLead').textContent='Gå några steg med spaken eller W. Stanna och lyssna i tretton sekunder. Prova sedan att titta bakåt med Q eller dra bilden åt sidan på mobilen. Provet sparas inte.';$('btnStart').textContent='Prova ekot';}
    else if(trial==='v22_87'){$('introKick').textContent='EN LEVANDE STAD · KUNGSGATAN';$('introLead').textContent='Stå still en stund. Se på översta våningen i huset till vänster. Provet sparas inte.';$('btnStart').textContent='Prova staden';}
    else if(exercises.has(practiceName)){
      $('introKick').textContent='ÖVNING · '+W0.nodes[S.node].title;
      $('introLead').textContent='Öva utan att ändra berättelsen. Pausa med Ⅱ, P eller Xbox Menu för styrhjälp och omstart. B eller Esc avslutar.';
      $('btnStart').textContent=exercises.get(practiceName)[0];
    }
    else if(trial&&trailAt()?.chain){
      $('introKick').textContent=trailAt().film?'ORRHOLMSRUNDAN · SEX FILMER':'DROTTNINGGATAN · 24 FOTON';
      $('introLead').textContent='Håll vänster spak framåt eller håll W. Släpp för att stanna. Backa inom steget eller fortsätt genom korsningen.';
      $('introSmall').textContent='Gångprov · Utan sparning';
      $('btnStart').textContent='Börja gå';
    }
    else if(trailDemo===climb){
      $('introKick').textContent='SLALOMBACKEN · SKUTBERGET';
      $('introLead').textContent='Ellens telefon får täckning på två ställen i backen. Håll spaken framåt eller håll W. Släpp när du ser Signal och stå kvar tills texten går att läsa. Du kan backa.';
      $('introSmall').textContent='Den sista bygeln · Prov utan sparning';
      $('btnStart').textContent='Gå uppför backen';
    }
    else if(trailDemo===shore){
      $('introKick').textContent='SKUTBERGET · 25 METER';
      $('introLead').textContent='Följ lyktorna längs Vänern. Håll spaken framåt eller håll W. Släpp för att stanna och dra bakåt för att backa.';
      $('introSmall').textContent='Gångprov · Utan sparning';
      $('btnStart').textContent='Gå längs stranden';
    }
    else if(trailDemo===cityWalk){
      $('introKick').textContent='KUNGSGATAN · 36 METER';
      $('introLead').textContent='Håll vänster spak framåt eller håll W. Släpp för att stanna. Dra bakåt eller håll S för att backa.';
      $('introSmall').textContent='Gångprov · Utan sparning';
      $('btnStart').textContent='Gå ut på Kungsgatan';
    }
    else if(trial){$('introKick').textContent='PROVSTRÄCKA · '+W0.nodes[S.node].title;$('introLead').textContent='Gå rakt fram med spaken eller W. Släpp för att stanna. Din position sparas inte.';$('btnStart').textContent='Prova gång';}
    else if(S.done){$('introSmall').textContent='';$('introKick').textContent=ACT.kick;$('introLead').textContent='Du har redan gått igenom natten. Ditt spel är sparat.';}
    else if(began){$('introSmall').textContent='Ditt spel är sparat.';$('introKick').textContent=chapter(S,ELLEN).title;$('introLead').textContent='Natt '+S.night+' av '+NIGHTS+', klockan '+clock(S.t)+'. Du står vid '+W0.nodes[S.node].title+'. '+(GAS_GOAL(S)?.txt||GOALS[st0]||'');}
  if(trial&&controls.touch&&!controls.stick.checked&&footExit()){
    $('introLead').textContent='Håll på vägen i nedre halvan för att gå. Släpp för att stanna. Dra nedåt för att backa eller uppåt för att springa.'+(trailDemo===climb?' Släpp när du ser Signal.':'');
  }}
  catch{recover('Bilden kunde inte laddas. Kontrollera anslutningen och försök igen.');return}
  readyMs=performance.now();
  if(storageBlocked)$('introSmall').textContent='Sparningen kunde inte läsas. Automatisk sparning är pausad för att skydda tidigare spel. Du kan använda en sparkod.';
})().catch(()=>recover('Stadskartan kunde inte laddas. Kontrollera anslutningen och försök igen.'));
window.K13={returnStreetStep(){
    if(!crossing||!canWalk()||crossing.uphill||street.inputs.size||crossing.trail&&!crossing.streetPair)return false;
    crossing.finish=-1;return true;
  },finishStreetStep(){
    if(crossing&&canWalk()&&street.inputs.has('arrowpad')&&!crossing.uphill&&
       (!crossing.trail||crossing.streetPair))crossing.finish=true;
  },get roadTouch(){return !!(crossing||(!busy&&S&&footExit()))},toggleFollow(){
    if(!canWalk()||busy)return;
    controls.follow.click();
    toast(motion.followGoal?'Följ blå pil från natt 2':'Fri gång · ett gatusteg i taget');
  },get promenade(){return {video:!!streetView?.video,field:streetView?.field,position:streetView?.progress,clips:reels.clips.size,shown:reels.shown,failed:reels.failed}},get activity(){return activityOpen()},get performance(){return stats()},get city(){return {level:S.city?.[S.node]||0,fade:city.fade,elapsed:city.elapsed,snow:weather.snowfall}},get direction(){return {district:localPoint?.name,played:echoes.played,recorded:echoes.recorded,time:echoes.history.time,cue:director.last,gain:exposure.gain}},get weather(){return {wind:weather.wind,coat:weather.coat,grip:weather.grip,patch:weather.patch,effort:weather.effort}},get winter(){return {visible:gear.show,tracks:gear.tracks.length,back:gear.lookingBack,model:false}},get street(){return {profiles:streetView?.profiles,phase:gait.ph,material:strideModel.kind,pan:cam.pan,matches:streetView?.matches,passage:crossing?.k??null,bridge:streetView?.bridge??null,enabled:streetMode(),x:street.x,z:street.z,inputs:street.inputs.size}},get movement(){return {speed:motion.speed,profile:motion.name,comfort:motion.comfort,held:motion.held.size,walking}},npc:{get s(){return {vg:S.f.vg,g:vg.g,os:osNode(),n:S.f.vgN||0,route:vg.route};},put:id=>{S.f.vg=id;vg.next=performance.now()+1e9;},go:()=>{vg.next=0;},os:()=>osRun(),ahead:id=>aheadOf(id)},wake,wakeUp:n=>wakeUp(n),get wk(){return {on:wk.on,sky:wk.sky};},gestStep:s=>gestStep(s),get gst(){return {n:S.f.gst||0,creep:gst.creep,on:gestOn()};},get still(){return stilla;},get est(){return est;},get bed(){return AUDIO.bed;},get state(){return S;},get dcam(){return dcam;},keys:()=>spotsAt(S.node).filter(s=>s.key&&(!s.when||s.when(S))).map(s=>s.id),goalNode:()=>goalNode(),stage:()=>stage(S),exitsAt:id=>exitsOf(id).map(e=>e.to),nodes:()=>Object.keys(W0.nodes),wait:t=>waitTo(t),get clock(){return {n:S.night,t:S.t};},saveCode:()=>saveCode(),readCode:c=>readCode(c),get node(){return S.node;},get route(){return route;},get goal(){return routeGoal;},get filming(){return filmOn;},big:k=>big(k),surprise:e=>{lastBig=-1e9;return surprise(e);},fx:FX,ball:ballS,film:n=>n==='prolog'?midnight():n==='prolog0'?playFilm(PROLOG):playFilm(chapterFilm(+n)),skip:()=>{filmSkip=true;document.querySelector('#cold button')?.click();},routeTo:(id,f)=>routeTo(id,f),ids:()=>Object.keys(W0.nodes),goTo:id=>startRoute(id),lookAt:(x,y)=>{cam.parT=[clamp(x,-1,1),clamp(y,-1,1)];},get stareState(){return STARE?{held:STARE.held,sum:STARE.sum,near:STARE.near,last:STARE.lastL,andan:!!STARE.andan,air:STARE.air,p:STARE.p,ph:STARE.ph,pass:STARE.pass}:null;},get ambState(){return {s:amb.s,u:amb.u,v:amb.v,img:amb.img,kicks:kicks.length};},get shadeState(){return {a:shade.a,L:shade.L,img:shade.img,two:shade.two,deep:gait.deep,cyc:cyc.on,cycK:cyc.k,gestK};},drive:()=>api.drive(),cycle:on=>cycle(on),stare:o=>stare(o),zoneOf:id=>W0.nodes[id]?.zone,titleOf:id=>W0.nodes[id]?.title,spotCount:id=>spotsAt(id).length,get gaitState(){return {wob:gait.wob||0,wobT:gait.wobT||0,gruT:gait.gruT||0,jit:gait.jit||1};},get lookState(){return {...gaze,glance:!!glance,tilt:cam.tilt,ranN:S.f.ranN||0,run:gait.run,ranT,settle,puffs:puffs.length};},step:to=>{const e=exitsOf(S.node).find(x=>x.to===to);if(e)travel(e);return !!e;},
  mapPoint:id=>{const c=$('bigMapC'),T=bigT,m=W0.nodes[id];if(!c||!T||!m)return null;const r=c.getBoundingClientRect(),k=r.width/c.width;return {x:r.left+(T.w/2+(m.cam.x-T.cx)*T.s)*k,y:r.top+(T.h/2+(m.cam.z-T.cz)*T.s)*k};},exits:()=>exitsOf(S.node).map(e=>({to:e.to,rel:e.rel,u:+e.u.toFixed(3),v:+e.v.toFixed(3),ang:Math.round(e.ang)})),
  stareWin:()=>stareEnd(true),stareLose:()=>stareEnd(false),photo:i=>showPhoto(i),
  walk:to=>{const e=exitsOf(S.node).find(x=>x.to===to);if(e)go(e);return !!e;},get busy(){return busy;},get prints(){return null;},roadFx:k=>runRoadFx(k),mirrorSay:(img,txt)=>{api.mirror(img);api.say(txt);},get mir(){return mirImg;},teleport:id=>show(id),
  answerCall:()=>answerCall(),echo:()=>echo(),mallEvent:ev=>AUDIO.mallEvent(ev),get pend(){return S.pend;},phone:()=>{openPhone();return $('phoneBody').textContent;},stories:()=>spotsAt(S.node).filter(s=>s.cls).map(s=>s.id),
  use:id=>{const sp=spotsAt(S.node).find(s=>s.id===id&&(!s.when||s.when(S)));if(sp){S.seen[S.node+':'+id]=1;useSpot(sp);}return !!sp;},
  answer:v=>{$('answerIn').value=v;$('answer').requestSubmit();},ok:()=>$('cardOk').click(),card:()=>$('card').hidden?null:DLG.beats.map(b=>plainOf(b.html)).join('\n\n'),next:()=>dlgTap(),dlg:()=>({i:DLG.i,n:DLG.beats.length,kind:DLG.beats[DLG.i]?.kind,anc:DLG.anc,z:dcam.z}),reset:()=>{S=blank();save();},cam,big:BIG};
