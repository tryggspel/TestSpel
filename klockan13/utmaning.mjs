// Samma fart och tidsgränser i övning och berättelse. Bara övning får starta om direkt.
export const guides={
 buss:['Nattbussen','Håll höger. Börja bromsa tidigare om du kör fort eller vägen är isig.','Vänster spak styr. RT ger gas, LT bromsar.','Dra i sidled för att styra. Bromsa med två fingrar.','A och D styr. W ger gas, S bromsar.'],
 styr:['Färjan','Följ öppningarna i isen. Styr tillbaka innan fören passerar mitten. Den tredje smällen ger grundstötning.','Styr med vänster spak. Släpp när du är på rätt kurs.','Dra åt sidan för att lägga om rodret.','Styr med piltangenterna eller musen.'],
 isflak:['Isflaken','Sikta framför ett flak som rör sig. Dröj inte på sprucken is. Om du faller i, tryck upprepade gånger.','Håll A, sikta med vänster spak och släpp A.','Håll kvar, dra för att sikta och släpp för att hoppa.','Håll mellanslag, sikta med pilarna och släpp.'],
 bowl:['Bana 13','Sök fickan strax vid sidan av främsta käglan. Vänta tills klotet kommit tillbaka.','Vänster spak flyttar fötterna. LB och RB siktar. Dra höger spak bakåt och för den framåt.','Välj plats med fingret. Dra bakåt och svep framåt.','A och D flyttar fötterna. Q och E siktar. Håll mellanslag och släpp.'],
 kulvert:['Kulverten','Sänk farten före reglagen. Följ ljudet och kontrollera ordningen i loggen.','RT kör och vrider. LT bromsar och backar. LB visar vägen bakom dig.','För spaken uppåt för att köra och nedåt för att backa. Dra för att se dig om.','W kör, S backar och C visar vägen bakom dig.'],
 rost:['Radiohuset','Sök långsamt tills rösten träder fram ur bruset. Lyssna på rytmen innan du svarar.','Vänster spak söker. Höger spak ändrar volym. A svarar.','Dra i sidled för att söka och uppåt för att höja volymen.','Flytta musen i sidled för att söka. Klicka för att tala.']
};
export function busStop(left,speed,ice=0){
 const brake=Math.min(210,Math.max(72,speed*1.1+speed**2/(2*(3.6-2.25*ice))));
 if(left< -35)return 'miss';
 if(left<=35)return speed<.9?'arrive':'hold';
 return left<=brake?'slow':'drive';
}
export function attachChallenge(kind,o,ac,reset,exit,read,finished){
 const [title,tip,xbox,touch,keys]=guides[kind];
 const el=document.createElement('div');
 el.id='challenge22';
 el.innerHTML=`<style>
 #challenge22{position:fixed;inset:0;pointer-events:none;z-index:2147483600;color:#f6f1e7;font:15px/1.45 system-ui;text-align:left}
 #challenge22 button{pointer-events:auto;font:600 14px system-ui;cursor:pointer;background:#0d161eee;border:1px solid #fff4;color:inherit;border-radius:22px;min-height:44px;padding:8px 16px}
 #challenge22 button:focus-visible,#challenge22 button:hover{border-color:#f0c682;color:#ffdda2}
 #challenge22 .break22{position:absolute;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);padding:0;width:44px;background:#08121bbd}
 #challenge22 section{position:absolute;inset:0;pointer-events:auto;display:grid;place-items:center;overflow:auto;background:#040910d9;touch-action:pan-y}
 #challenge22 [hidden]{display:none!important}
 #challenge22 article{max-width:470px;padding:16px 24px}
 #challenge22 h2{font:30px/1.1 Georgia,serif;margin:4px 0 8px}
 #challenge22 p{color:inherit;font:inherit;margin:8px 0}
 #challenge22 small{color:#f0c682;text-transform:uppercase;letter-spacing:2px}
 #challenge22 article button{margin:4px 4px 0 0}
 #challenge22 article button:first-of-type{background:#f0c682;color:#151921}
 @media(max-height:350px){#challenge22 article{max-width:680px;font-size:13px;padding:9px 16px}#challenge22 h2{font-size:21px}}
 </style><button class="break22" aria-label="Pausa och visa styrning" title="Paus · P / Xbox Menu">Ⅱ</button>
 <section role="dialog" aria-modal="true" aria-label="Paus" hidden><article>
 <small>${o.practice?'Övning':'Paus'} · ${title}</small><h2></h2><p>${tip}</p><p></p>
 <button data-go>Fortsätt</button><button data-retry>Börja om</button><button data-out>Avsluta</button>
 </article></section>`;
 document.body.append(el);
 const get=q=>el.querySelector(q),btn=get('.break22'),panel=get('section'),go=get('[data-go]'),again=get('[data-retry]'),out=get('[data-out]');
 const retry=!!(o.practice&&o.restart);
 again.hidden=!retry;
 const abort=new AbortController(),listen=(obj,type,fn)=>obj.addEventListener(type,fn,{capture:true,signal:abort.signal});
 const pad=()=>[...(navigator.getGamepads?.()||[])].find(p=>p?.connected);
 let paused=false,closed=false,waiting=false,sound=false,prev=[],start=0;
 function down(g){return [9,0,1,3].map(i=>!!g?.buttons[i]?.pressed)}
 function toggle(value){
   if(closed||finished()||value===paused)return;
   paused=value;btn.hidden=value;panel.hidden=!value;
   if(value){
     start=performance.now();reset();
     sound=ac?.state==='running';
     if(sound)ac.suspend().catch(()=>{});
     const gp=pad();
     get('h2').textContent=read()||title;
     get('p:last-of-type').textContent=gp?xbox:o.touch?touch:keys;
     go.textContent=gp?'A · Fortsätt':'Fortsätt';
     out.textContent=gp?'B · Avsluta':'Avsluta';
     again.textContent=gp?'Y · Börja om':'Börja om';
     prev=down(gp);go.focus({preventScroll:true});
   }else{
     waiting=true;reset(performance.now()-start);
     if(sound&&ac.state!=='closed')ac.resume().catch(()=>{});
     go.blur();
   }
 }
 function close(){
   if(closed)return;
   closed=true;paused=waiting=false;abort.abort();el.remove();
 }
 function quit(restart){
   if(closed||finished())return;
   if(restart&&retry)o.restart();
   close();exit();
 }
 btn.onclick=()=>toggle(true);go.onclick=()=>toggle(false);again.onclick=()=>quit(true);out.onclick=()=>quit(false);
 listen(document,'visibilitychange',()=>{if(document.hidden)toggle(true)});
 listen(window,'blur',e=>{if(e.target===window)toggle(true)});
 listen(window,'keydown',e=>{
   if(e.code==='KeyP'||paused&&e.key==='Escape'){
     e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)toggle(!paused);return;
   }
   if(!paused)return;
   e.stopImmediatePropagation();
   if(e.key==='Tab'){
     const list=retry?[go,again,out]:[go,out];
     list[(list.indexOf(document.activeElement)+(e.shiftKey?-1:1)+list.length)%list.length].focus();
     e.preventDefault();
   }else if(!['Enter',' '].includes(e.key)||e.repeat)e.preventDefault();
 });
 const hush=()=>{if(paused&&ac.state==='running')ac.suspend().catch(()=>{})};
 if(ac)listen(ac,'statechange',hush);
 if(document.hidden)toggle(true);
 return {close,get paused(){return paused||waiting},block(){
   if(closed)return false;
   if(finished()){close();return false}
   const g=pad(),now=down(g),edge=now.map((x,i)=>x&&!prev[i]);prev=now;
   if(edge[0])toggle(!paused);
   else if(paused){
     if(edge[1])toggle(false);
     else if(edge[2])quit(false);
     else if(edge[3]&&retry)quit(true);
   }else if(waiting)waiting=!!g&&[0,1,3,9].some(i=>g.buttons[i]?.pressed);
   return !closed&&(waiting||paused);
 }};
}
