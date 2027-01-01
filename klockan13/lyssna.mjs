import {audition} from './narvaro.mjs?v=21';
import {createAudio} from './audio.js?v=21';
import {placeCue} from './platsljud.mjs?v=2019';
import {capture,question,reply,trace} from './andra-sidan.mjs?v=21';
const $=id=>document.getElementById(id);
const places=[['Orrholmen','v1187_1185'],['Mariebergsskogen','v9111_3'],['Skutberget','v9301_3'],
 ['Stora torget','v242_241'],['Älvgatan','v280_279'],['Inre hamn','v9206_3']];
for(const [name] of places)$('where').add(new Option(name,name));
const sound=createAudio();
let ctx,playing=false,point;
function aim(){
 const angle=Number($('look').value);
 $('angle').textContent=angle+'°';
 point=audition($('where').value,angle);
 if(playing)sound.landscape(point,false);
}
function change(){
 const [name,img]=places[$('where').selectedIndex];
 $('photo').src='img/inner/'+img+'_m.jpg';$('place').textContent=name;
 $('look').value=0;aim();
}
function pause(){
 playing=false;sound.background(true);$('listen').textContent='Starta ljud';$('detail').disabled=true;
}
$('listen').onclick=async()=>{
 if(playing)return pause();
 try{
   sound.start(({context})=>ctx=context);
   await ctx.resume();if(document.hidden)return pause();
   playing=true;$('listen').textContent='Pausa ljud';$('detail').disabled=false;aim();
 }catch{$('note').textContent='Kunde inte starta ljudet i den här webbläsaren.'}
};
$('detail').onclick=()=>sound.street(placeCue(point));
$('look').oninput=aim;$('where').onchange=change;change();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
function story(){
 const code=$('memory').value,ellen=['dubbel','tyst'].includes(code),k={};
 const key=ellen?'tecken':['lopp','tyg'].includes(code)?'strand':'kvarn';
 capture(k,{[key]:code},ellen);
 const scene=question(k);
 $('text').textContent=scene.text;$('options').replaceChildren();$('result').textContent='';
 scene.choices.forEach((label,i)=>{
   const b=document.createElement('button');b.textContent=label;
   b.onclick=()=>{
     const answer={...k};reply(answer,i+1);
     $('result').textContent=trace(answer);
     if(playing&&code==='dubbel'&&!i)sound.street({kind:'answer',distance:1,pan:.15});
   };
   $('options').append(b);
 });
}
$('memory').onchange=story;story();
