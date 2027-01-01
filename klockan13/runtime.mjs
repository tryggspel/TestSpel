export const MiB=1024**2;
// Beräkna texeldata, inte drivrutinens interna minnesanvändning.
export function textureBytes(w,h,depth){
  if(depth)return w*h;
  let bytes=0;
  while(true){
    bytes+=3*w*h;
    if(w===1&&h===1)return bytes;
    w=Math.max(1,w>>1);h=Math.max(1,h>>1);
  }
}
export class Cache{
  entries=new Map();bytes=0;evictions=0;
  constructor(limit,count,release=()=>{}){
    this.limit=limit;this.count=count;this.release=release;
  }
  get(key){
    const value=this.entries.get(key);
    if(!value)return;
    this.entries.delete(key);this.entries.set(key,value);
    return value.data;
  }
  add(key,data,bytes){
    if(this.entries.has(key))throw Error('Dubbel cachepost');
    this.entries.set(key,{data,bytes});this.bytes+=bytes;
  }
  trim(keep,releaseUnused=false){
    for(const [key,item] of this.entries){
      if(!releaseUnused&&this.bytes<=this.limit&&this.entries.size<=this.count)break;
      if(keep.has(key))continue;
      this.entries.delete(key);this.bytes-=item.bytes;this.evictions++;
      this.release(item.data);
    }
  }
}

export class Photos{
  pending=new Map();hits=0;misses=0;fallbacks=0;failed=0;
  constructor(cache,request,protectedKeys){
    this.cache=cache;this.request=request;this.protectedKeys=protectedKeys;
  }
  load(src,priority='auto'){
    const hit=this.cache.get(src);
    if(hit){this.hits++;return Promise.resolve(hit)}
    if(this.pending.has(src)){this.hits++;return this.pending.get(src)}
    this.misses++;
    const p=this.fetch(src,priority).then(img=>{
      this.cache.add(src,img,img.naturalWidth*img.naturalHeight*4);
      this.cache.trim(this.protectedKeys());
      return img;
    }).catch(error=>{this.failed++;throw error}).finally(()=>this.pending.delete(src));
    this.pending.set(src,p);return p;
  }
  async fetch(src,priority){
    try{return await this.request(src,priority)}
    catch(error){
      if(!src.endsWith('.jpg')||/_(m|d)\.jpg$/.test(src))throw error;
      const fallback=await this.request(src.slice(0,-4)+'_m.jpg',priority);
      this.fallbacks++;return fallback;
    }
  }
}
export function imageRequest(src,priority){
  return new Promise((ok,no)=>{
    const img=new Image();
    const timer=setTimeout(()=>{done(false);img.removeAttribute('src')},15000);
    function done(success){
      clearTimeout(timer);img.onload=img.onerror=null;
      if(success)ok(img);else no(new Error('Bild saknas: '+src));
    }
    img.decoding='async';img.fetchPriority=priority;
    img.onload=async()=>{
      try{await img.decode?.()}catch{if(!img.naturalWidth)return done(false)}
      done(true);
    };img.onerror=()=>done(false);img.src=src;
  });
}
export class FrameTimes{
  values=new Float32Array(240);count=0;
  record(ms){if(ms>0&&Number.isFinite(ms))this.values[this.count++%this.values.length]=ms}
  snapshot(){
    const a=this.values.slice(0,Math.min(this.count,this.values.length)).sort();
    return {frames:a.length,p50:a[Math.ceil(a.length*.50)-1]||0,p95:a[Math.ceil(a.length*.95)-1]||0,
      slow:a.filter(t=>t>50).length};
  }
}
export function savedState(s,origin,now){
  return JSON.stringify({...s,node:origin??s.node,at:now});
}
export function writePair(storage,key,backup,data){
  let count=0;
  for(const name of [key,backup]){
    try{storage.setItem(name,data);count++}catch{}
  }
  return count;
}
export function readPair(storage,key,backup,parse){
  let best=null,invalid=false;
  for(const name of [key,backup]){
    const raw=storage.getItem(name);
    if(raw===null)continue;
    const value=parse(raw);
    if(!value)invalid=true;
    else if(!best||(value.at||0)>(best.at||0))best=value;
  }
  return {best,damaged:invalid&&!best};
}

// Budget för sidovägar. Nästa fotografi och aktuell passage har alltid företräde.
export function aheadBudget(connection,memory,count){
  if(connection?.saveData||/^(slow-)?2g$/.test(connection?.effectiveType))return 0;
  if(connection?.effectiveType==='3g'||memory<=2)return 1;
  return Math.min(memory<=4?2:4,Math.max(0,Math.floor(count/2)-3));
}
export function approachQueue(ahead,back,exits,budget){
  const unique=new Set([ahead,back,...exits].filter(Boolean));
  return [...unique].slice(0,budget);
}
export function idleFrame(ms,still,active,hidden){
  return hidden||(!active&&still&&ms<32);
}
