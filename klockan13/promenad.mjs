export const streetIds='v172_173 v173_174 v174_175 v175_176 v176_177 v177_178 v178_179 v179_53 v53_54 v54_55 v55_56 v56_57 v57_58 v58_226 v226_227 v227_228 v228_229 v229_181 v181_230 v230_231 v231_232 v232_233 v233_234 v234_235'.split(' ');
export const shoreIds=Array.from({length:7},(_,i)=>'v'+(1067+i)+'_'+(1068+i));
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
export const photoSeconds=3.6;
export function segment(id,film){
  const list=film?shoreIds:streetIds,index=list.indexOf(id);
  if(index<0||index>=list.length-1)return null;
  const end=list[index+1],dir=film?'inner/':'kedja/';
  return {source:id,end,index,film,chain:true,frames:[dir+id,dir+end],seconds:film?14.35:photoSeconds,
    pace:(iphone,inputs)=>iphone&&inputs.has('touch')?1.12:1,
    pose(x){
      const view=k=>[.115*k,.115*k,-2,.19*k];
      const blend=smooth((x-.19)/.62);
      return {i:0,x,from:view(x),to:view(x-1),blend,detail:smooth((x-.39)/.22)-blend};
    }};
}

// Behåll bara aktuell film och en framför. Ingen textur innan vi faktiskt går.
export class Reels {
  clips=new Map();
  failed=0;
  shown=0;
  warm(id,big,limited=false){
    const i=shoreIds.indexOf(id);
    const wanted=i<0?[]:shoreIds.slice(i,Math.min(i+(limited?1:2),shoreIds.length-1));
    for(const [key,f] of this.clips)if(!wanted.includes(key)){
      f.abort.abort();f.v.pause();f.v.removeAttribute('src');f.v.load();
      if(f.url)URL.revokeObjectURL(f.url);
      this.clips.delete(key);
    }
    for(const key of wanted)if(!this.clips.has(key)){
      const v=document.createElement('video');
      v.muted=true;v.playsInline=true;v.preload='auto';
      const mp4=v.canPlayType('video/mp4; codecs="avc1.640028"');
      const src='img/gang/'+key+(mp4?(big?'':'_m')+'.mp4':'_m.webm');
      const f={v,abort:new AbortController()};
      this.clips.set(key,f);
      // Lokal blob för både MP4 och WebM ger sökbar tid även
      // när webbläsaren inte får stöd för HTTP Range från servern.
      fetch(src,{signal:f.abort.signal}).then(r=>{
        if(!r.ok)throw Error('Ingen film');
        return r.blob();
      }).then(blob=>{
        if(f.abort.signal.aborted)return;
        f.url=URL.createObjectURL(blob);v.src=f.url;v.load();
      }).catch(()=>{f.missing=true;v.dispatchEvent(new Event('error'))});
    }
  }
  async open(id,gl){
    const v=this.clips.get(id)?.v;
    if(!v||this.clips.get(id).missing){this.failed++;return null;}
    v.pause();
    if(v.currentTime>0)v.currentTime=0;
    if(!v.error&&(v.readyState<2||v.seeking))await new Promise(resolve=>{
      const done=()=>{clearTimeout(timer);for(const e of events)v.removeEventListener(e,done);resolve()};
      const events=['loadeddata','seeked','error'],timer=setTimeout(done,250);
      for(const e of events)v.addEventListener(e,done);
    });
    if(v.error||v.readyState<2||v.seeking||!Number.isFinite(v.duration)||v.duration<=0){
      this.failed++;return null;
    }
    const tex=gl.createTexture();
    if(!tex){this.failed++;return null}
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const [p,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,value);
    let frame=-1,stalled=0,rejected=false,starting=false,seen=-1,reverse=null;
    const stop=()=>{v.pause();gl.deleteTexture(tex)};
    this.shown++;
    return {tex,stop,pause:()=>v.pause(),advance:(dt,z,speed,path)=>{
      const previous=path.k;
      if(rejected||v.error)throw Error('Film saknas');
      // Avkodaren kan behöva flera bildrutor per sökning. Ackumulera
      // rörelsen medan den arbetar och sök högst en gång per färdig ruta.
      if(z<0){
        const origin=previous*v.duration;
        reverse=Math.max(0,origin-.20,(reverse??origin)-dt*speed*.70*Math.abs(z));
      }else reverse=null;
      if(z<=0){
        v.pause();
      }else if(!v.seeking&&!v.ended){
        const rate=Math.max(.25,Math.min(1.6,Math.round(speed*z*70)/100));
        if(v.playbackRate!==rate)v.playbackRate=rate;
        if(v.paused&&!starting){
          starting=true;
          v.play().catch(e=>{if(e.name!=='AbortError')rejected=true}).finally(()=>{starting=false});
        }
      }
      if(!v.seeking&&v.readyState>=2){
        const n=Math.floor(v.currentTime*24);
        if(n!==frame){
          gl.bindTexture(gl.TEXTURE_2D,tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
          if(frame<0)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);
          else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGB,gl.UNSIGNED_BYTE,v);
          frame=n;
        }
        seen=v.currentTime/v.duration;
        if(z<0&&previous-seen>.04)throw Error('Felaktig sökning');
      }
      if(z&&seen>=0)path.k=z>0?Math.max(previous,seen):Math.min(previous,seen);
      if(z>0&&(v.ended||path.k>=1-.035/v.duration)){path.k=1;return true}
      if(z<0&&path.k<=0&&!v.seeking)return false;
      if(z<0&&!v.seeking&&v.readyState>=2&&(v.currentTime-reverse>=1/24||reverse===0)){
        if(!v.seekable.length||v.seekable.end(0)<v.currentTime-.05)throw Error('Sökning saknas');
        v.currentTime=reverse;
      }
      stalled=z&&previous===path.k?stalled+dt:0;
      if(stalled>1.3)throw Error('Film stannade');
      return null;
    }};
  }
}
