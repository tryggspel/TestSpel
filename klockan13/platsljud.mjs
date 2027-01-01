// Ersätt en schemalagd gatuhändelse. Inga nya klockor eller loopar.
const places=new Map([
 ['Stora torget',['awning','street']],['Älvgatan',['ice','water']],
 ['Mariebergsskogen',['branch','snow']],['Orrholmen',['jetty','water']],
 ['Inre hamn',['mooring','water']],['Skutberget',['reeds','snow']]
]);
export function placeCue(point){
 const place=places.get(point?.name);
 if(!place||!(point.gain>=.06))return null;
 const [kind,room]=place;
 return {kind,room,pan:point.pan,distance:9+42*(1-Math.sqrt(point.gain)),blocked:!!point.behind};
}
// Kort, oregelbundet anslag följt av ett svagare svar. Syntetisk skiss.
export function texture(kind,t,out,nz,tone){
 const brush=(dt,duration,hz,end,vol,q=1)=>{
   const f=nz(t+dt,duration,hz,q,vol,out);
   f.frequency.setValueAtTime(hz,t+dt);
   f.frequency.exponentialRampToValueAtTime(end,t+dt+duration);
 };
 switch(kind){
 case 'awning': // vind tar i ett löst markistyg
   brush(0,.35,340,185,.086);brush(.28,.18,510,260,.055);break;
 case 'ice':
   brush(0,.48,380,103,.087,5);brush(.44,.16,980,510,.042,3);break;
 case 'branch':
   brush(0,.54,480,810,.064,6);brush(.39,.09,1510,960,.094);
   brush(.5,.8,1700,680,.039);break;
 case 'jetty':
   brush(0,.37,235,152,.11,3);tone(t+.04,138,.25,.016,out);
   brush(.62,.44,650,245,.054);break;
 case 'reeds':
   brush(0,.75,1340,2310,.046);brush(.52,.56,2070,950,.037);break;
 default:return false;
 }
 return true;
}
