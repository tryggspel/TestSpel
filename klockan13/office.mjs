import {booth,line,glow} from './harbour.mjs';
import {clamp} from './quay.mjs';
// Två länkar, med armbågen på utsidan. Alla mått i närbildens lokala koordinater.
export function elbow(x,y){
  const dx=x-1.42,dy=y-.48,d=Math.min(3.399,Math.hypot(dx,dy));
  const k=Math.sqrt(1.7**2-d*d/4)/(d||1);
  return [1.42+dx*.5-dy*k,.48+dy*.5+dx*k];
}
export function arm(g,x,y,grip){
  const [ex,ey]=elbow(x,y);
  g.save();g.lineCap='round';
  line(g,1.42,.48,ex,ey,.39,'#14212a');
  line(g,ex,ey,x,y,.285,'#243744');line(g,ex,ey,x,y,.214,'#334753');
  line(g,x+.07,y+.06,x,y,.265,'#15222d');
  g.translate(x,y);g.rotate(-.63);
  line(g,0,0,0,-.17,.23,'#17202b');
  for(let i=0;i<4;i++){
    const a=grip*(1+i*.09),fx=(i-1.5)*.056;
    const fy=-.18-(i===3?.066:.115);
    line(g,fx,-.16,fx,fy,.057,'#26313e');
    line(g,fx,fy,fx-.04*Math.sin(a),fy-.075*Math.cos(a),.052,'#394450');
    line(g,fx-.04*Math.sin(a),fy-.075*Math.cos(a),fx-.066*Math.sin(a),fy-.075*Math.cos(a)-.05*Math.cos(2*a),.046,'#202a34');
  }
  line(g,-.08,-.08,-.15,-.17,.078,'#29323c');
  line(g,-.15,-.17,-.15+.09*grip,-.25,.071,'#364452');g.restore();
}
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
    if(a){
      const k=clamp(Math.min(a.t/.52,(1.65-a.t)/.4),0,1),p=clamp((a.t-.45)*2,0,1);
      const [x,y]={door:[-.19-s.door*.56,-.96],knock:[-.47,-1.36+.07*Math.sin(a.t*19)],
        clear:[.31+p*.56,-1.49],sign:[-.31+p*.56,-2.22],key:[.45,-.65],mail:[.49,-.8],photo:[.65,-.69]}[a.id];
      arm(g,1.15*(1-k)+(x+.15)*k,.58*(1-k)+(y+.19)*k,clamp((a.t-.35)*5,0,1)*k);
    }
    g.restore();
  }
}
