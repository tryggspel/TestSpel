// Återanvänd spelets formulär så att validering och följder förblir identiska.
export function keyboard(form,input){
  const box=document.createElement('dialog');
  box.id='svarPad';
  box.setAttribute('aria-label','Skriv ditt svar');
  box.innerHTML='<small>A välj · X radera · Y mellanslag · B tillbaka</small><output aria-live="polite"></output><div></div><footer></footer>';
  const display=box.querySelector('output');
  function show(){display.textContent=input.value||'Ditt svar';display.scrollLeft=display.scrollWidth}
  function edit(v){
    input.value=v;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    show();
  }
  const erase=()=>edit([...input.value].slice(0,-1).join(''));
  const space=()=>edit(input.value+' ');
  function submit(){
    if(!input.value.trim()){display.textContent='Skriv ett svar först';return}
    box.close();form.requestSubmit();
  }
  function add(where,label,fn){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.onclick=fn;
    box.querySelector(where).append(b);
  }
  for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ-'+'0123456789')add('div',c,()=>edit(input.value+c.toLowerCase()));
  add('footer','Tillbaka',()=>box.close());
  add('footer','Radera',erase);
  add('footer','Mellanslag',space);
  add('footer','Svara',submit);
  document.body.append(box);
  box.addEventListener('keydown',e=>e.stopPropagation());
  const hidden=()=>form.closest('[hidden]');
  const check=()=>{if(box.open&&hidden())box.close()};
  const observer=new MutationObserver(check);
  for(const el of [form,form.closest('#card')])observer.observe(el,{attributeFilter:['hidden']});
  return {box,open(){
    if(hidden()||box.open)return;
    show();box.showModal();box.scrollTop=0;
  },press(i){
    if(i===1)box.close();
    if(i===2)erase();
    if(i===3)space();
    if(i===9)submit();
  }};
}
