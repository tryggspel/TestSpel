import {profiles,sliders,stick} from './movement.mjs?v=1011';

export function install(m,allowed,send,reset,onOpen){
  const key='k13next:settings:1';
  const panel=document.createElement('dialog');
  panel.id='nextPanel';panel.setAttribute('aria-labelledby','settingsTitle');
  panel.innerHTML=`<form method="dialog">
  <button style="float:right">Stäng</button><small>KLOCKAN 13</small>
  <h2 id="settingsTitle">Bild, text och styrning</h2>
  <div class="padInfo">↕ välj · ↔ justera · A växla · X spara · B stäng</div>
  <label>Filmisk vy<input type="checkbox" id="cinema" checked></label>
  <p>Visa fler knappar med •••. Kartan tonas ned när du går och kommer tillbaka när du stannar.</p>
  <h3>Rörelse</h3><select aria-label="Rörelseprofil">${Object.keys(profiles).map(p=>'<option>'+p+'</option>').join('')}</select>
  <h3>Läsbarhet</h3>
  <label>Större berättelsetext<input type="checkbox" id="largeType"></label>
  <label>Hög kontrast<input type="checkbox" id="darkText"></label>
  <label>Mer lästid för svar<input type="checkbox" id="relaxed"></label>
  <p>Mer lästid ger dig 90 sekunder före den första påminnelsen. Du kan alltid svara efteråt.</p>
  <h3>Styrning och komfort</h3>
  <label>Följ mål med Xbox<input type="checkbox" id="padFollow" checked></label>
  <p>Från natt 2 startar blå pil en målresa med spaken. Klicka vänster spak (LS) för fri gång. B avbryter resan.</p>
  <label id="nearLabel">Gång i gatubilden<input type="checkbox" id="nearMode" checked></label>
  <label>Visa pekspak på mobilen<input type="checkbox" id="touchStick"></label>
  <p>Med pekspaken avstängd kan du hålla på vägen för att gå eller trycka på en pil för att välja väg. Dra uppåt för att springa eller nedåt för att backa. Svep åt sidan för att se dig omkring.</p>
  <label>Stadig horisont<input type="checkbox" id="comfort"></label>
  <label>Halka på gator<input type="checkbox" id="iceMode" checked></label>
  <label>Ögats ljusanpassning<input type="range" min="0" max="1" step=".05" id="eye"></label>
  <label>Adaptiv skräck<input type="checkbox" id="director"></label>
  <div id="nextSliders"></div>
  <p id="nextHelp">Håll W för att gå, Shift för att springa eller Z för att smyga. A och D väljer väg vid nästa korsning. Xbox · vänster spak tar ett gatusteg. Håll upp för att fortsätta.</p>
  <button type="button" id="nextSave" aria-live="polite">Spara profil</button>
  <button type="button" id="nextPhoto">Fotoläge · P</button>

  <output id="nextStats"></output>
  <details id="perf"><summary>Prestanda och sparning</summary>
  <p id="perfData" style="white-space:pre-line;font-variant-numeric:tabular-nums"></p>
  <small>De senaste 240 bildrutorna i spelet. Minnesvärdena uppskattas från bildstorlekarna.</small></details></form>`;
  const pad=document.createElement('button');
  pad.id='nextPad';
  pad.ariaLabel='Dra för att gå';
  pad.innerHTML='<i></i>';
  const open=document.createElement('button');
  open.id='nextOpen';
  open.textContent='☰';open.setAttribute('aria-label','Bild och styrning');
  open.title='Bild och styrning · F8';
  const css=document.createElement('style');
  css.textContent=`
  body.photo > :not(#gl):not(#fx){display:none!important}
  #nextPanel,#nextOpen,#nextPad{position:fixed;color:#efeada;background:#0b141aeb;border:1px solid #b9d1da66;font:14px system-ui;z-index:500;pointer-events:auto}
  #nextPanel{margin:auto;inset:0;width:min(340px,88vw);padding:22px;max-height:85dvh;overflow:auto;touch-action:pan-y;border-radius:16px;text-align:left}
  #nextPanel::backdrop{background:#01071088}
  #nextPanel button,#nextPanel select{color:#f5ebd7;background:#24353d;border:1px solid #52666e;border-radius:6px;padding:8px;font:inherit}
  #nextPanel label{display:grid;grid-template-columns:1fr 40% 40px;gap:6px;align-items:center;margin:15px 0}
  #nextPanel input{width:100%;accent-color:#edd49c} #nextPanel p{color:#bfd2d7;line-height:1.55}
  #nextStats{display:block;margin-top:12px;font-variant-numeric:tabular-nums}
  #nextOpen{bottom:max(12px,env(safe-area-inset-bottom));right:max(14px,env(safe-area-inset-right));min-height:44px;padding:9px;letter-spacing:2px;font-size:10px;border-radius:6px}
  #nextPad{left:max(20px,env(safe-area-inset-left));bottom:max(36px,env(safe-area-inset-bottom));width:106px;height:106px;border-radius:50%;touch-action:none;background:#07111955}
  #nextPad i{display:block;position:absolute;inset:33px;border-radius:50%;background:#dfefef70}
  body:has(#nextPad:not([hidden])) #mapBox{top:auto!important;bottom:calc(158px + env(safe-area-inset-bottom));width:fit-content;height:fit-content}
  body:has(#nextPad:not([hidden])) #map{width:84px!important;height:84px!important}
  @media(max-height:440px){
    body:has(#nextPad:not([hidden])) #mapBox{bottom:calc(124px + env(safe-area-inset-bottom));padding:2px}
    body:has(#nextPad:not([hidden])) #map{width:58px!important;height:58px!important}
    body:has(#nextPad:not([hidden])) #mapBox small{display:none}
    #nextPad{bottom:max(8px,env(safe-area-inset-bottom))}
  }
  #nextPanel{box-sizing:border-box;overscroll-behavior:contain}
  #nextPanel input[type=checkbox]{min-height:21px}
  @media(max-width:500px){
    #nextPanel{width:94vw;padding:16px}
    #nextPanel label{grid-template-columns:1fr 36% 34px;gap:4px}
    #nextPad{left:max(12px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom))}
  }
  #nextPad[hidden],#nextOpen[hidden],#nextPanel:not([open]){display:none!important}`;
  document.head.append(css);
  document.body.append(open,pad,panel);
  pad.hidden=true;
  const select=panel.querySelector('select'),save=panel.querySelector('#nextSave');
  const near=panel.querySelector('#nearMode'),help=panel.querySelector('#nextHelp');
  const cinema=panel.querySelector('#cinema'),more=document.getElementById('hudMore');
  const body=document.body;
  function expand(on){
    body.classList.toggle('moreControls',on);
    more.setAttribute('aria-expanded',String(on));
    more.setAttribute('aria-label',on?'Dölj fler kontroller':'Visa fler kontroller');
    more.textContent=on?'×':'•••';
  }
  function display(){
    body.classList.toggle('cinema',cinema.checked);expand(false);
  }
  more.onclick=()=>expand(!body.classList.contains('moreControls'));
  document.addEventListener('pointerdown',e=>{
    if(body.classList.contains('moreControls')&&!e.target.closest('#hudBtns'))expand(false);
  },true);
  document.getElementById('hudBtns').addEventListener('click',e=>{
    if(!e.target.closest('#hudMore'))expand(false);
  });
  cinema.onchange=()=>{display();save.textContent='Spara profil'};
  const standard=help.textContent;
  const ice=panel.querySelector('#iceMode');
  m.near=true;m.ice=true;
  ice.onchange=()=>{m.ice=ice.checked;save.textContent='Spara profil'};
  function instructions(){
    ice.checked=m.ice;ice.disabled=m.classic||!m.near;near.checked=m.near;
    near.disabled=m.classic;
    help.textContent=m.near&&!m.classic?
      'Gå med vänster spak, pekspaken, W eller pil upp. Släpp för att stanna. Backa inom steget med S eller spaken. RT eller Shift springer. Håll Z för säkert grepp på is. P döljer gränssnittet.':standard;
  }
  near.onchange=()=>{reset();m.near=near.checked;instructions();save.textContent='Spara profil'};
  try{
    const s=JSON.parse(localStorage.getItem(key));
    if(s&&Object.hasOwn(profiles,s.name)){
      m.select(s.name);m.near=s.near!==false;m.ice=s.ice!==false;
      if(sliders.every(([,lo,hi],i)=>Number.isFinite(s.p?.[i])&&s.p[i]>=lo&&s.p[i]<=hi))m.params=s.p.slice(0,7);
    }
  }catch{}
  const eye=panel.querySelector('#eye'),director=panel.querySelector('#director');
  const follow=panel.querySelector('#padFollow');
  m.followGoal=true;
  follow.onchange=()=>{m.followGoal=follow.checked;save.textContent='Spara profil'};
  const comfort=panel.querySelector('#comfort');
  m.comfort=matchMedia('(prefers-reduced-motion: reduce)').matches;
  m.exposure=.65;m.director=true;
  try{
    const stored=JSON.parse(localStorage.getItem(key));
    if(stored?.eye>=0&&stored.eye<=1)m.exposure=+stored.eye;
    m.followGoal=follow.checked=stored?.followGoal!==false;
    cinema.checked=stored?.cinema!==false;
    m.director=stored?.director!==false;
    if(typeof stored?.comfort==='boolean')m.comfort=stored.comfort;
  }catch{}
  const reading={};
  for(const name of ['largeType','darkText','relaxed']){
    const el=panel.querySelector('#'+name);
    try{el.checked=JSON.parse(localStorage.getItem(key))?.[name]===true}catch{}
    const apply=()=>body.classList.toggle(name,reading[name]=el.checked);
    apply();el.onchange=()=>{apply();save.textContent='Spara profil'};
  }
  display();
  comfort.checked=m.comfort;
  comfort.onchange=()=>{m.comfort=comfort.checked;save.textContent='Spara profil'};
  eye.value=m.exposure;director.checked=m.director;
  eye.oninput=()=>{m.exposure=+eye.value;save.textContent='Spara profil'};
  director.onchange=()=>{m.director=director.checked;save.textContent='Spara profil'};
  function render(){
    instructions();comfort.disabled=m.classic;select.value=m.name;
    const box=panel.querySelector('#nextSliders');
    box.replaceChildren();
    if(m.classic)return;
    sliders.forEach(([label,min,max,step],i)=>{
      const row=document.createElement('label');
      row.innerHTML=label+'<input type="range"><span></span>';
      const input=row.querySelector('input');
      Object.assign(input,{min,max,step,value:m.params[i]});
      input.oninput=()=>{
        m.params[i]=+input.value;
        row.lastChild.textContent=m.params[i].toFixed(2);
        save.textContent='Spara profil';
      };
      input.oninput();
      box.append(row);
    });
  }
  render();
  select.onchange=()=>{reset();m.select(select.value);render()};
  save.onclick=()=>{
    try{localStorage.setItem(key,JSON.stringify({...reading,followGoal:m.followGoal,name:m.name,p:m.params,near:m.near,ice:m.ice,eye:m.exposure,director:m.director,cinema:cinema.checked,comfort:m.comfort}));save.textContent='Sparad'}
    catch{save.textContent='Kunde inte spara'}
  };
  const options=document.getElementById('introOptions');
  options.onclick=open.onclick=()=>{reset();onOpen();panel.showModal();panel.scrollTop=0};
  panel.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()});
  addEventListener('keydown',e=>{
    if(e.key==='F8'&&!window.K13?.activity&&!document.getElementById('svarPad')?.open){
      e.preventDefault();
      if(!e.repeat)panel.open?panel.close():open.click();
      e.stopImmediatePropagation();
    }else if(panel.open)e.stopImmediatePropagation();
  },true);
  let pointer=null;
  function release(){
    pointer=null;
    send('touch',null);
    pad.firstChild.style.transform='';
  }
  function axes(x,y){
    const v=stick(x,y);
    if(!v)return null;
    const k=v.power/Math.hypot(x,y);
    return {...v,x:x*k,z:-y*k};
  }
  function drag(e){
    if(pointer!==e.pointerId)return;
    e.stopPropagation();
    const b=pad.getBoundingClientRect(),x=(e.clientX-b.left-53)/42,y=(e.clientY-b.top-53)/42;
    const k=32/Math.max(1,Math.hypot(x,y));
    pad.firstChild.style.transform='translate('+x*k+'px,'+y*k+'px)';
    send('touch',axes(x,y));
  }
  pad.onpointerdown=e=>{
    e.stopPropagation();
    if(pointer!==null)return;
    pointer=e.pointerId;pad.setPointerCapture(pointer);drag(e);
  };
  pad.onpointermove=drag;
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===pointer){e.stopPropagation();release()}
  };
  let count=0,start=performance.now(),blocked=false;
  let engaged=false;
  let flick=null;
  window.nextStick=(x,y,physical=false,live=false)=>{
    const source=physical?'arrowpad':'pad';
    let value=axes(x,y);
    if(physical){
      engaged=Math.hypot(x,y)>(engaged?.30:.46);
      if(!engaged)value=null;
    }
    if(physical){
      // Bara en verklig återgång till neutralläget får slutföra ett kort steg.
      if(!live||blocked||!allowed()||panel.open||!document.hasFocus())flick=null;
      else if(!value){
        if(flick&&flick.strong&&(flick.frames===1||performance.now()-flick.start<180))
          window.K13?.finishStreetStep?.();
        flick=null;
      }else if(value.dir!=='ahead')flick=null;
      else {
        flick??={start:performance.now(),frames:0,strong:false};
        flick.frames++;flick.strong ||= y<=-.75;
      }
    }
    if(!value)blocked=false;
    if(!document.hasFocus())return true;
    if((m.classic&&!physical)||panel.open||!allowed()){
      if(value)blocked=true;
      send(source,null);
      return false;
    }
    if(!blocked)send(source,value);
    return true;
  };
  addEventListener('blur',()=>{blocked=true;release()});
  const touch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
  const touchStick=panel.querySelector("#touchStick");
  try{touchStick.checked=localStorage.getItem("k13:touchStick")==="1"}catch{}
  touchStick.onchange=()=>{if(!touchStick.checked){pad.hidden=true;release()}reset();try{localStorage.setItem("k13:touchStick",touchStick.checked?"1":"0")}catch{}};
  return {panel,follow,stick:touchStick,touch,frame(now){
    const show=!panel.open&&allowed();
    const moving=show&&cinema.checked&&m.speed>.12;
    if(moving!==body.classList.contains('travelling'))body.classList.toggle('travelling',moving);
    pad.hidden=!touchStick.checked||!touch||!show||m.classic;
    if(pad.hidden&&pointer!==null)release();
    open.hidden=panel.open||(!show&&document.getElementById('intro').classList.contains('out'));
    count++;
    if(now-start>=500){
      const ms=(now-start)/count;
      panel.querySelector('output').textContent=Math.round(1000/ms)+' FPS · '+ms.toFixed(1)+' ms · Fart ×'+m.speed.toFixed(2);
      open.title='Bild och styrning · F8';
      count=0;start=now;
    }
  }};
}
