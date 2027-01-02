// Äldre sparningar saknar roll. Båda prologerna har egna nycklar även vid noll slag.
export function roleOf(o){
  if(o.role)return o.role;
  const k=o.k||{};
  if(Object.hasOwn(k,'e_raknade')||k.e_stovlar)return 'ellen';
  if(Object.hasOwn(k,'counted')||k.figur)return 'portier';
  return null;
}
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function parseSave(raw){
  try{
    const o=typeof raw==='string'?JSON.parse(raw):raw;
    if(!record(o)||o.v!==2||!record(o.f)||!Array.isArray(o.inv))return null;
    if(o.k!==undefined&&!record(o.k))return null;
    if(o.night!==undefined&&(!Number.isInteger(o.night)||o.night<1||o.night>13))return null;
    if(o.t!==undefined&&(!Number.isFinite(o.t)||o.t<0))return null;
    if(o.at!==undefined&&!Number.isFinite(o.at))return null;
    return o;
  }catch{return null}
}
export function accepts(o,role){
  const who=o&&roleOf(o);
  return !!o&&(!who||who===role);
}
export function nextEvent(s,calls,feed,gate,end){
  let next=end;
  for(const [id,c] of Object.entries(calls)){
    if(c.night!==s.night||s.calls[id]||c.at<=s.t||c.when&&!c.when(s)||gate(c)<0||gate(c)>1)continue;
    next=Math.min(next,c.at);
  }
  for(const f of feed){
    if(f.night!==s.night||s.sms?.[f.id]||f.at<=s.t||f.when&&!f.when(s)||gate(f)!==0)continue;
    next=Math.min(next,f.at);
  }
  return next;
}
