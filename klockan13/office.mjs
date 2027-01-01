import {booth,line,glow} from './harbour.mjs?v=2';
import {clamp} from './quay.mjs';
export class Office{
  open=false;action=null;phone=false;photo=false;
  constructor(state,sound){
    this.state=state;this.sound=sound;
    this.bar=document.querySelector('#actions');
    this.bar.onclick=e=>{if(e.target.value)this.act(e.target.value)};
  }
  menus(near){
    const s=this.state;
    const actions=this.open?[
      [s.door>=.99?'Stäng dörren':s.door?'Öppna helt':'Öppna på glänt','door'],['Knacka','knock'],
      !s.clear&&['Torka rutan','clear'],!s.sign&&['Borsta skylten','sign'],
      [s.mail?'Stäng lådan':'Öppna lådan','mail'],s.mail&&!s.key&&['Ta nyckeln','key'],
      s.mail&&['Vänd fotot','photo'],['Backa','back']
    ]:[near&&['Hamnkontoret · E','enter']];
    const html=actions.filter(Boolean).map(([label,id])=>'<button value="'+id+'">'+label+'</button>').join('');
    if(html!==this.html){this.html=html;this.bar.innerHTML=html}
    for(const button of this.bar.children)button.disabled=!!this.action&&button.value!=="back";
  }
  act(id){
    if(id==='back'){this.action=null;this.open=false;this.photo=false;this.state.save();return}
    if(id==='enter'){this.open=true;return}
    if(this.action||!this.open)return;
    const s=this.state;
    this.action={id,start:s.door,target:s.door>=.99?0:s.door?.99:.31,t:0};
  }
  render(g,dt,t){
    const s=this.state,a=this.action;
    const w=g.canvas.width,h=g.canvas.height,u=Math.min(w/2.6,h/3.35);
    g.save();g.fillStyle='#061017ef';g.fillRect(0,0,w,h);
    g.translate(w*.5,h*.89);g.scale(u,u);
    if(a){
      a.t+=dt;
      if(a.t>=.58&&!a.did){
        a.did=true;
        if(a.id==='door')this.sound('door');
        else if(a.id==='photo')this.photo=!this.photo;
        else if(a.id==='mail'){s.mail=!s.mail;this.sound('chain')}
        else if(a.id==='knock')this.sound('tick');
        else s[a.id]=true;
        s.save();
      }
      if(a.id==='door')s.door=a.start+(a.target-a.start)*clamp((a.t-.64)/.56,0,1);
      if(a.t>1.65){this.action=null;s.save()}
    }
    booth(g,s,t,a?.id==='door'?clamp((a.t-.46)*6,0,1)*clamp((1.1-a.t)*5,0,1):0);

    if(s.mail){
      g.fillStyle='#1f1b1a';g.fillRect(.397,-.86,.28,.31);
      g.fillStyle='#bf5642';g.fillRect(.397,-.56,.28,.07);
      if(!s.key){line(g,.44,-.62,.59,-.62,.02,'#e9c569');glow(g,.44,-.62,.06,'#f9d775')}
      if(this.photo){
        g.fillStyle='#e7d8bd';g.fillRect(-.44,-1.6,.89,.73);
        g.fillStyle='#343342';g.font='.09px Georgia';g.fillText('Du kom tillbaka.',-.34,-1.29);
      }else g.drawImage(document.querySelector('canvas'),.44,-.824,.189,.124);
    }
    g.restore();
  }
}
