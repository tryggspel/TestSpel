// Handkontroll (datorläget, fas 3): Xbox, PlayStation, Steam Deck, allt som webbläsaren läser som standardkontroll.
// Styrspaken eller korset flyttar en markering mellan det klickbara i bilden (pilar, punkter, knappar), A väljer.
// Ingen markering behövs i texterna: där är A detsamma som mellanslag (vidare, räkna slagen, håll kvar).
// B går tillbaka (eller stänger kartan/telefonen), Y kartan, X fråga natten, Meny telefonen, Vy helskärm.
// Allt annat sköts av tangentbordet i walk.js: kontrollen skickar samma tangenter, så reglerna är desamma.
const $=id=>document.getElementById(id);
import {keyboard} from './svar.mjs?v=230';
const typing=keyboard($('answer'),$('answerIn'));
const vis=el=>{if(!el||el.disabled||el.hidden||el.closest('[hidden]'))return false;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;
  if(!el.closest("#lmk,#nextPanel,#phone,#svarPad,#intro,#end")&&(r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight))return false;const s=getComputedStyle(el);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>.05;};
const key=(k,code,type='keydown')=>document.body.dispatchEvent(new KeyboardEvent(type,{key:k,code,bubbles:true}));
const open=id=>{const e=$(id);return e&&!e.hidden;};

// det som går att välja just nu, lager för lager (det översta som syns vinner)
function layer(){
  if($('recovery')?.open)return [$('resumeGame'),$('recoverCode')];
  if(typing.box.open)return [...typing.box.querySelectorAll('button')];
  if($('nextPanel')?.open)return [...$('nextPanel').querySelectorAll('input,select,button,summary')];
  if(open('keys'))return [$('keysOk')];
  if(open('filmBox'))return null;                                    // filmen: A räknar slagen (mellanslag)
  if(!$('intro').classList.contains('out'))return [...$('intro').querySelectorAll('button,a')];
  if(open('end'))return [...$('end').querySelectorAll('button,a')];
  if(open('stare'))return null;                                      // håll kvar: A hålls nere
  if(open('card')){const ch=$('choices');if(ch&&!ch.hidden)return [...ch.querySelectorAll('button')];
    if(open('answer'))return [$('answerIn'),...$('answer').querySelectorAll('button'),$('cardOk')];return null;}
  if(open('bigMap'))return [...$('bigMap').querySelectorAll('#lmk button')];
  if(open('phone'))return [...$('phone').querySelectorAll('button,summary,a')];
  // i staden: pilar och punkter, men också knapparna överst (telefonen, fråga natten, ljud, helskärm), så att spaken når dem
  return [...document.querySelectorAll('#spots .exit,#spots .spot,#goThere,#routeBar button,#hudBtns button')];
}
let cur=null;
let auto=false;function setFocus(el,a=false){auto=a;if(cur&&cur!==el)cur.classList.remove('padf');cur=el;if(el){el.classList.add('padf');if(el.closest('#lmk,#phone,#nextPanel,#svarPad,#intro,#end'))el.scrollIntoView({block:'nearest'});}}
// standard: den blå pilen (eller det blå föremålet), annars pilen rakt fram, annars det första
// en telefon som ringer går före allt annat
function pick(list){return list.find(e=>e.classList.contains('ringing'))||list.find(e=>e.classList.contains('guide'))||list.find(e=>/^(btnStart|btnRoam|btnAgain)$/.test(e.id))||list.find(e=>e.classList.contains('ahead'))||list.find(e=>!e.closest('#hudBtns'))||list[0]||null;}
let cursor=null,lastTime=0;
function clearCursor(){cursor?.remove();cursor=null}
function aim(rx,ry,dt){
  if(!cursor){
    cursor=document.createElement('i');cursor.id='padCursor';
    cursor.x=cursor.y=.5;$('bigMap').append(cursor);setFocus(null);
  }
  const r=$('bigMapC').getBoundingClientRect();
  const shift=(v,d)=>Math.min(.999,Math.max(.001,v+d*Math.abs(d)*dt*.64));
  cursor.x=shift(cursor.x,rx);cursor.y=shift(cursor.y,ry);
  cursor.style.left=r.left+cursor.x*r.width+'px';
  cursor.style.top=r.top+cursor.y*r.height+'px';
}
function move(dx,dy){
  clearCursor();
  const list=(layer()||[]).filter(vis);if(!list.length)return;
  if(!cur||!list.includes(cur)){setFocus(pick(list));return;}auto=false;
  if(cur.closest('#lmk,#phone,#nextPanel')){
    if(dx&&cur.closest('#nextPanel')&&(cur.tagName==='SELECT'||cur.type==='range')){
      if(cur.type==='range'){if(dx>0)cur.stepUp();else cur.stepDown()}
      else cur.selectedIndex=Math.max(0,Math.min(cur.length-1,cur.selectedIndex+dx));
      for(const type of ['input','change'])cur.dispatchEvent(new Event(type,{bubbles:true}));
    }else setFocus(list[(list.indexOf(cur)+(dy||dx)+list.length)%list.length]);
    return;
  }
  const a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
  for(const e of list){if(e===cur)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2-ax,y=r.top+r.height/2-ay,along=x*dx+y*dy;if(along<=4)continue;
    const side=Math.abs(x*dy-y*dx),s=along+side*2.2;if(s<bs){bs=s;best=e;}}
  if(best)setFocus(best);}

const held={};let rsOn=false,stickT=0,stickDir='',aKey=false,backKey=false,raf=0,active=false,tick=0,wasRing=false;
function press(i,on){
  if(on&&$('recovery')?.open){
    const choices=layer().filter(vis);
    const current=choices.includes(cur)?cur:choices[0];
    if(i===0)current?.click();
    else if(i>=12&&i<=15)setFocus(choices[(choices.indexOf(current)+1)%choices.length]);
    return;
  }
  if(i===1&&!on&&backKey){backKey=false;key('ArrowDown','ArrowDown','keyup');return;}
  if(on){
    if(typing.box.open){
      if(i!==0&&i<12){typing.press(i);if(!typing.box.open)setFocus(open('answer')?$('answerIn'):null);return}
    }else if(open('keys')){
      if(i===12||i===13){const box=$('keysBox');box.scrollBy(0,(i===13?1:-1)*box.clientHeight*.65);return}
      if(i===0||i===1)$('keysOk').click();
      return;
    }else if(document.body.classList.contains('photo')){if(i===1||i===0)key('Escape','Escape');return}
    else if($('nextPanel')?.open){
      if(i===1||i===5){$('nextPanel').close();setFocus(pick((layer()||[]).filter(vis)));return}
      if(i===2){$('nextSave').click();return}
      if(i!==0&&i<12)return;
    }else if(open('bigMap')){
      if(i===4||i===5){
        const group=$('lmk').querySelector(i===5?'button[data-id]:not(.here)':'button[data-practice]');
        if(group){clearCursor();setFocus(group)}
        return;
      }
      if(i===0&&cursor){
        const {left,top}=cursor.style;clearCursor();
        $('bigMapC').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:parseFloat(left),clientY:parseFloat(top)}));return;
      }
      if(i===1||i===3){clearCursor();key('Escape','Escape');return}
      if(i!==0&&i<12)return;
    }else if(open('phone')){
      if($('phone').classList.contains('lightbox')){
        if(i===2){$('phone').querySelector('[data-photo="flip"]')?.click();return}
        if(i===3){
          $('phone').querySelector('[data-photo="choices"]')?.click();
          const answer=$('phone').querySelector('[data-photo="answer0"]');
          if(answer)setFocus(answer);
          return;
        }
      }
      if(i===1||i===9){key('Escape','Escape');return}
      if(i!==0&&i<12)return;
    }else if(i===5&&vis($('nextOpen'))){$('nextOpen').click();setFocus(pick(layer().filter(vis)));return}
    else if(i===1&&open('routeBar')&&!open('card')&&!open('keys')){$('routeBar').lastElementChild.click();return}
  }
  if(on&&!$('nextPanel')?.open&&i===1&&open('filmBox')&&vis($('filmSkip'))){$('filmSkip').click();return;}
  if(on&&!$('nextPanel')?.open&&(i===12||i===13)&&open('end')){
    const box=$('end'),down=i===13;
    if(down?box.scrollTop+box.clientHeight<box.scrollHeight-2:box.scrollTop>1){
      box.scrollBy(0,(down?1:-1)*box.clientHeight*.65);return;
    }
  }
  if(i===0){                                                             // A
    if(on){const list=(layer()||[]).filter(vis);
      if(list.length){if(!cur||!list.includes(cur))setFocus(pick(list));if(cur){if(cur===$('answerIn')){typing.open();setFocus(typing.box.querySelector('button'));}else if(cur.tagName==='SELECT'){move(1,0)}else cur.click();}return;}
      aKey=true;key(' ','Space');}
    else if(aKey){aKey=false;key(' ','Space','keyup');}
    return;}
  // vänster avtryckare: luta dig in och se dig om (blicken). Höger avtryckare: spring.
  if(i===6){key('c','KeyC',on?'keydown':'keyup');return;}
  if(i===4){key('q','KeyQ',on?'keydown':'keyup');return;}                 // vänster axelknapp: blicken bakåt
  if(i===7){key('Shift','ShiftRight',on?'keydown':'keyup');return;}
  if(!on)return;

  if(i===1){if(open('keys')||open('bigMap')||open('phone'))key('Escape','Escape');else if(!open('card')&&!window.K13?.returnStreetStep?.()){backKey=true;key('ArrowDown','ArrowDown');}}   // B
  else if(i===10)window.K13?.toggleFollow?.();
  else if(i===3){key('m','KeyM');if(open('bigMap'))setFocus(pick(layer().filter(vis)))}                                         // Y
  else if(i===2)key('n','KeyN');                                         // X
  else if(i===9){key('t','KeyT');if(open('phone'))setFocus(pick(layer().filter(vis)))}                                         // Meny
  else if(i===8)key('f','KeyF');                                         // Vy
  else if(i===12)move(0,-1);else if(i===13)move(0,1);else if(i===14)move(-1,0);else if(i===15)move(1,0);
}
function connected(){
  try{return [...(navigator.getGamepads?.()||[])].find(g=>g?.connected);}
  catch{return null;}
}
function stopPad(){
  cancelAnimationFrame(raf);raf=0;
  for(const i of Object.keys(held))if(held[i]){held[i]=false;press(+i,false);}
  if(rsOn)window.K13?.lookAt?.(0,0);
  privateInput=rsOn=active=wasRing=false;stickDir='';stickT=0;
  clearCursor();window.nextStick?.(0,0,true);setFocus(null);document.body.classList.remove('pad');
}
function startPad(){
  if(raf||document.hidden||!document.hasFocus()||!connected())return;
  document.body.classList.add('pad');raf=requestAnimationFrame(poll);
}
let privateInput=false;
function poll(){
  const gp=connected();
  if(!gp||document.hidden||!document.hasFocus()){stopPad();return;}
  raf=requestAnimationFrame(poll);
  if($('recovery')?.open){
    if(!cur?.closest('#recovery')){
      setFocus($('resumeGame'));
      gp.buttons.forEach((b,i)=>held[i]=b.pressed||b.value>.5);
      return;
    }
    gp.buttons.forEach((b,i)=>{
      const on=b.pressed||b.value>.5;
      if(on!==!!held[i]){held[i]=on;if(on)press(i,true)}
    });
    return;
  }
  // Dessa aktiviteter läser kontrollen själva. Låt inga menytryck följa med ut.
  if(window.K13?.activity){
    if(!privateInput){
      privateInput=true;
      for(const i of Object.keys(held))if(held[i]){held[i]=false;press(+i,false)}
      if(rsOn)window.K13.lookAt(0,0);
      clearCursor();window.nextStick?.(0,0,true);setFocus(null);rsOn=active=false;stickDir='';
    }
    return;
  }
  if(privateInput){
    if(gp.buttons.some(b=>b.pressed||b.value>.5)||gp.axes.some(v=>Math.abs(v)>.3))return;
    privateInput=false;
  }
  if(!open('bigMap'))clearCursor();
  gp.buttons.forEach((b,i)=>{const on=b.pressed||b.value>.5;if(on!==!!held[i]){held[i]=on;if(on){active=true;window.K13?.wake?.();}press(i,on);}});
  if(Math.hypot(gp.axes[0]||0,gp.axes[1]||0)>.3||Math.hypot(gp.axes[2]||0,gp.axes[3]||0)>.3)window.K13?.wake?.();
  // styrspaken: ett steg när den förs ut, sedan upprepning medan den hålls
  // höger spak: blickens riktning
  const rx=gp.axes[2]||0,ry=gp.axes[3]||0,look=Math.hypot(rx,ry)>.2;
  const x=gp.axes[0]||0,y=gp.axes[1]||0,m=Math.hypot(x,y),now=performance.now();
  const dt=Math.min(.08,(now-lastTime)/1000);lastTime=now;
  const walking=window.nextStick?.(x,y,true,true);
  if(open('keys')&&look)$('keysBox').scrollBy(0,ry*dt*510);
  if(!walking&&rsOn){window.K13?.lookAt?.(0,0);rsOn=false}
  if(open('bigMap')&&look)aim(rx,ry,dt);
  else if(open('phone')&&look)($('phone').querySelector('.negative .caption')||$('phone')).scrollBy(0,ry*dt*510);
  else if(walking&&(look||rsOn)){rsOn=look;window.K13?.lookAt?.(look?rx:0,look?ry:0)}
  const travelling=open('routeBar')&&!open('bigMap')&&!open('phone')&&!open('card')&&!open('keys');
  const dir=walking||travelling||m<.5?'':Math.abs(x)>Math.abs(y)?(x>0?'r':'l'):(y>0?'d':'u');
  if(dir&&(dir!==stickDir||now-stickT>320)){active=true;stickT=now;move(dir==='r'?1:dir==='l'?-1:0,dir==='d'?1:dir==='u'?-1:0);}
  if(!dir)stickT=0;stickDir=dir;
  // markeringen följer med när bilden byts (nya pilar efter ett steg)
  // och när ett nytt lager öppnas (kartan, telefonen, valen) hoppar den dit; i texterna och filmen finns ingen markering
  if(cur&&!document.contains(cur))cur=null;
  // börjar telefonen ringa hoppar markeringen dit, så att A svarar direkt
  const ring=!!document.querySelector('#btnPhone.ringing');if(ring&&!wasRing&&active){const bp=$('btnPhone'),L=layer();if(L&&L.includes(bp)&&vis(bp))setFocus(bp);}wasRing=ring;
  if(active&&!cursor&&(++tick%6===0||!cur)){const L=layer(),list=(L||[]).filter(vis);if(!L||!list.length){if(cur)setFocus(null);}else if(!cur||!list.includes(cur)||(auto&&pick(list)!==cur))setFocus(pick(list),true);}
}
addEventListener('gamepadconnected',startPad);
addEventListener('gamepaddisconnected',()=>{stopPad();startPad();});
addEventListener('blur',stopPad);
addEventListener('focus',startPad);
document.addEventListener('visibilitychange',()=>document.hidden?stopPad():startPad());
// En redan ansluten kontroll kan ha skickat sin händelse före modulstart.
startPad();
// musen eller fingret tar över: markeringen försvinner tills kontrollen används igen
addEventListener('pointermove',()=>{active=false;clearCursor();if(cur)setFocus(null);},{passive:true});
// skak: de tunga ljuden känns i handen (bara när en kontroll är ansluten och kan skaka)
function rumble(strong=.5,weak=.3,ms=200){try{const gp=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected),va=gp&&gp.vibrationActuator;if(!va||!va.playEffect)return false;
  va.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:Math.min(1,strong),weakMagnitude:Math.min(1,weak)}).catch(()=>{});return true;}catch{return false;}}
window.K13PAD={press,move,rumble,get cur(){return cur;}};
