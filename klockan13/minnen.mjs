// Bara korta valkoder sparas. Samma scen kan avbrytas innan spelaren har valt.
const decisions={
  sk_utsikten:['handen',
    ['Låt handen ligga kvar','tryck','Två lätta tryck mot handflatan. Så gjorde han när ni gick över gatan.\n\nDu trycker tillbaka. På andra sidan vägen släpper han alltid. Nu håller han kvar.','Vid Utsikten svarade jag med handen. Två tryck.'],
    ['Ropa ”Jag är här”','ropa','”Jag är här!”\n\n”Det vet jag väl”, svarar han. Han låter nästan förnärmad. ”Det är ju jag som letar.”','Vid Utsikten ropade jag. Han sa att det var han som letade.']],
  mb_teatern:['tecken',
    ['Knacka två gånger i stället','dubbel','Två snabba slag. Du väntar.\n\nNågon börjar om från början. Tre. Paus. Tre. Den har redan lärt sig fel.','Vid Friluftsteatern bytte jag vår signal till två slag.'],
    ['Låt den knacka ensam','tyst','Du sänker handen. Den knackar igen. Sedan igen. Till slut tappar den takten.\n\nI pausen hör du Ellen andas.','Vid Friluftsteatern blev jag tyst. Då hörde jag henne.']],
  sk_bryggan:['strand',
    ['Minns handduken','tyg','Du sluter handen om den våta fållen. En tråd har gått upp i en vit rand. Du lindar den om fingret.\n\nHur fort sprang du längs stranden? Du minns bara tråden.','Vid Hopptornet valde jag handduken. En lös vit tråd.'],
    ['Minns hur ni tävlade','lopp','Du springer den sista biten igen, barfota. ”Du tjuvstartade!” ropar han från vattnet.\n\nDu har en handduk i famnen. Vilken färg hade den?','Vid Hopptornet valde jag loppet. Han ropade att jag tjuvstartade.']],
  mb_skvaltkvarnen:['kvarn',
    ['Vik ihop kartan','karta','Du viker servetten så att huset du ritade hamnar precis över kvarnen. Här skulle vi bo, skrev du.\n\nDu vet att han skrattade. Du får inte fram ljudet.','Jag sparade kartan. När jag viker den ligger vårt hus över kvarnen.'],
    ['Lyssna tills han skrattat färdigt','skratt','Han drar efter andan två gånger. Just när du tror att det är över börjar han igen.\n\nDu kan inte längre rita vägen hem.','Jag sparade skrattet. Två andetag och så börjar han om.']]
};
export function decide(step,s,a,complete){
  const pair=decisions[step.node];
  if(!pair)return complete();
  const [field,...options]=pair;
  const prompt=step.scene.text+(field==='strand'||field==='kvarn'?'\n\nDu hinner hålla kvar en enda detalj.':'');
  a.choose(prompt,options.map(([label,code,line,note])=>[label,()=>{
    if(s.node!==step.node||s.night!==step.night||step.done(s))return;
    s.k[field]=code;
    complete(line,note);
  }]));
}

export function father(k){
  if(k.offer==='handerna')return 'Du ser hans händer om kedjan. Du skulle aldrig ha känt igen dem.';

  if(k.handen==='tryck')return 'Du känner två tryck genom kedjan. ”Nu kan du släppa”, säger pappa. ”Vi är över.”';
  if(k.handen==='ropa')return '”Jag är här”, viskar du. ”Det vet jag väl”, säger pappa. ”Det var jag som letade.”';
  return '';
}
export function glass(k){
  if(k.tecken==='dubbel')return 'Du knackar två gånger på glaset. Från hallen bakom dig kommer tre slag. Från andra sidan glaset kommer två.';
  if(k.tecken==='tyst')return 'Du väntar utan att röra glaset. Någon knackar bakom dig. I pausen hör du henne andas igen.';
  return '';
}
export function portierEnd(k){
  const words=[];
  if(k.timeout)return '';
  if(k.scen==='vinka')words.push('På operan sänker en man handen. För en gångs skull väntar han på dig.');
  if(k.scen==='stilla')words.push('På scenen rinner kaffet ännu över kanten. Ingen har ropat ”bryt”.');
  if(k.offer==='kaffet')words.push('Du minns natten på bänken. Kaffet ångar, men det doftar ingenting.');
  if(k.offer==='rosten')words.push('När du försöker minnas Ellens röst hör du bara din egen.');
  if(k.offer==='handerna')words.push('Du försöker minnas pappas händer. Du ser bara länkarna i kedjan.');
  else if(k.handen==='tryck')words.push(k.slut==='tillsammans'?'Pappa trycker din hand två gånger. Den här gången går ni över tillsammans.':'När hans hand försvinner ligger de två trycken kvar i din.');
  if(k.handen==='ropa')words.push(k.slut==='over'?'På väg ner genom tornet ropar pappa att han ska leta efter dig. Innan han når gatan har han glömt efter vem.':'”Jag är här”, ropar du. Pappa svarar innan ekot hinner tillbaka.');
  if(k.tecken==='dubbel')words.push(k.slut==='tillsammans'?'Du knackar två gånger. Ellen öppnar efter det första slaget.':k.slut==='over'?'Ellen vaknar med två fingrar mot väggen. Hon vet inte vem hon svarar.':'I hallen knackar han tre gånger. Ellen låter säkerhetskedjan sitta kvar.');
  if(k.tecken==='tyst')words.push(k.slut==='tillsammans'?'Du väntar vid dörren. ”Jag hör dig andas”, säger Ellen och öppnar.':k.slut==='over'?'Ellen lyssnar i pauserna mellan slagen. Hon har glömt varför.':'Någon knackar med din gamla rytm. Ellen håller andan tills det tystnar.');
  return words.length?'<br><br>'+words.join(' '):'';
}

const memories=new Map([
  ['tyg',['Den vita tråden','Du lindar en vit tråd runt fingret. Den stramar när du knyter handen.','En vit tråd sitter kvar runt ditt finger.']],
  ['lopp',['Loppet längs stranden','”Du tjuvstartade!” Du minns precis var du var när han ropade det.','Dina fötter minns var på stranden du började springa.']],
  ['karta',['Den vikta kartan','Du viker kartan en gång till. Huset hamnar över kvarnen.','Du kan fortfarande vika ett papper så att ni bor vid kvarnen.']],
  ['skratt',['Hans skratt','Två korta andetag. Du väntar på att han ska börja skratta igen.','Du kan fortfarande höra hur han hämtar andan mitt i skrattet.']]
]);
export function bench(k,other){
  const own=memories.get(k.strand)?.[1];
  const echo=other?.handen==='tryck'?'Någon trycker två gånger mot din handflata.':other?.handen==='ropa'?'”Jag är här”, ropar någon. Du känner igen rösten från vattnet.':'';
  return [own,echo].filter(Boolean).join(' ');
}
export function mirror(k,other){
  const own=memories.get(k.kvarn)?.[1];
  const echo=other?.tecken==='dubbel'?'Tre slag i hallen. Två i spegeln. Du svarar med två.':other?.tecken==='tyst'?'Du hör andetag genom glaset. Du väntar tills ni andas i takt.':'';
  return [own,echo].filter(Boolean).join(' ');
}
function kept(k){
  return [k.strand,k.kvarn].filter(x=>memories.has(x));
}
export function lastMemory(s,a,next){
  const k=s.k,options=kept(k);
  if(options.length<2||k.raddat||(k.gl||0)<3)return next();
  a.choose('När du försöker minnas stranden försvinner kvarnen. När du tänker på kvarnen blir vattnet alldeles blankt.\n\nVilket minne vill du rädda?',options.map(code=>[memories.get(code)[0],()=>{
    if(k.raddat||k.slut)return;
    k.raddat=code;
    a.save();next();
  }]));
}
export function retained(k){
  const all=kept(k);
  return all.includes(k.raddat)?[k.raddat]:all;
}
export function ellenEnd(k){
  const details=retained(k).map(code=>memories.get(code)[2]);
  if(!details.length)return '';
  const lead=k.slut==='namn'&&k.gl>=3?'Namnet är borta. ':k.slut==='sova'?'I kön till kaffet händer det igen. ':'';
  return '<br><br>'+lead+details.join(' ');
}
export function remembered(k){
  const keep=retained(k);
  return keep.length?' '+keep.map(code=>memories.get(code)[1]).join(' '):'';
}
