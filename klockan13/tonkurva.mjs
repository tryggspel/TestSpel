// RGB för tre horisontella band, 48×27 provpunkter ur mobilbilderna.
// Medelvärde efter att ha tagit bort de 10 % mörkaste och ljusaste per kanal.
const bands={
  'inner/v9301_0':[[34,55,62],[77,74,74],[92,92,97]],
  'strand/1':[[36,53,59],[76,71,70],[104,95,97]],
  'strand/2':[[30,47,54],[69,64,64],[122,105,103]],
  'strand/3':[[46,61,68],[76,70,70],[120,105,106]],
  'strand/4':[[43,58,67],[71,69,72],[133,116,113]],
  'inner/v9301_4':[[44,61,70],[75,74,77],[106,103,109]],
  'inner/v9303_3':[[44,62,70],[62,65,69],[108,105,106]],
  'sk_slalom':[[42,57,64],[77,66,61],[73,81,86]],
  'backe/1':[[45,56,62],[91,72,63],[80,79,80]],
  'backe/3':[[47,56,62],[80,69,65],[120,101,95]],
  'backe/4':[[44,62,71],[43,48,50],[126,111,107]],
  'inner/v22_25':[[58,66,68],[103,88,78],[116,113,108]],
  'kung/16':[[52,59,60],[99,82,70],[112,108,103]],
  'kung/15':[[56,63,64],[102,85,73],[112,108,103]],
  'mid/v22_25':[[57,64,65],[102,85,74],[113,109,104]],
  'kung/8':[[55,61,63],[114,91,76],[110,99,92]],
  'inner/v25_24':[[58,64,66],[108,89,78],[111,103,100]],
};
export const neutral=new Float32Array(9);
export function balance(names){
  const first=bands[names[0]],last=bands[names.at(-1)];
  if(!first||!last||names.length<3)return names.map(()=>neutral);
  return names.map((name,i)=>{
    const sample=bands[name],t=i/(names.length-1);
    if(!sample||t===0||t===1)return neutral;
    return Float32Array.from(sample.flatMap((band,y)=>band.map((value,c)=>{
      const target=first[y][c]*(1-t)+last[y][c]*t;
      return Math.max(-.105,Math.min(.105,.78*(target-value)/255));
    })));
  });
}
