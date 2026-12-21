// Första repliken hörs vid ett, den andra när spelaren vaknar.
// Bara avklarade scener får lämna spår. Sparfilen innehåller aldrig replikerna.
const portier = [
  null,
  k=>k.fonster && [
    'Du hör Ellen sparka av sig skorna i hallen. Sedan hör du hur hon knyter upp dina.',
    'Du vaknar på bänken. Snörena har gått upp på båda skorna. Den dubbla knuten på vänster sko tog hon sist.'],
  k=>k.st2 && [
    'Pappret knäpper till i fickan. Biljetten har fått en stämpel till. Samma datum, samma minut. Nu står det två resenärer.',
    'Du vaknar på bänken. Någon river en biljett mitt itu alldeles intill ditt öra. Din egen är hel.'],
  k=>k.logg && [
    'Telefonen ringer. På skärmen står adressen ur loggboken. Älvgatan. ”Sitt kvar”, säger ett barn. ”Han ser dig när du reser dig.”',
    'Du vaknar på bänken. Du sitter redan med händerna under låren. Så brukade du göra för att orka sitta still.'],
  k=>k.handen==='tryck' ? [
    'Du stoppar handen i fickan. Två små tryck mot handflatan. Du vågar inte dra upp handen.',
    'Du vaknar på bänken. I fickan ligger en barnvante. När du drar ut handen följer vanten med, finger för finger.']
    : k.handen==='ropa' && [
    'Över vattnet bär din röst långt. När den kommer tillbaka låter du som en liten pojke.',
    'Du vaknar på bänken. ”Jag är här”, viskar du. Under bänken drar någon hastigt in fötterna.'],
  k=>k.sang && [
    'Du förstorar fotot av källarväggen. Strecken runt klockan är olika långa. Någon höll om din hand när du ritade det sista.',
    'Du vaknar på bänken med pekfingret i snön. Du har ritat Stadshotellet. Ett av fönstren har du tryckt ut ända ner till gatstenen.'],
  k=>k.scen==='vinka' ? [
    'Från salongen hörs en ensam applåd. Du försöker sänka armen. Först när det tystnar går det.',
    'Du vaknar på bänken. Högerhanden vinkar färdigt. Du sätter dig på den.']
    : k.scen==='stilla' && [
    'Du hör en kvinna viska en scenanvisning. ”Nu får han röra sig igen.”',
    'Du vaknar på bänken. Du har väntat på nästa replik så länge att kaffet kallnat.'],
  k=>k.krypta && [
    'På fotot från kryptan syns bara en flik av rocken. Ändå vet du precis hur det kändes att hålla i den.',
    'Du vaknar på bänken. Din arm hänger över kanten. Någon släpper taget när du öppnar ögonen.'],
  k=>k.annika_val==='lyssna' ? [
    'Du försöker minnas hur långt hon hann räkna. Vid elva tar Ellen vid. Du har hört henne räkna så när hon inte kan somna.',
    'Du vaknar på bänken. Tolv. Du hinner lägga handen för munnen. Vem skulle ha sagt nästa tal?']
    : k.annika_val==='ga' && [
    'Du gick innan hon hann räkna färdigt. Nu hör du ett tal för varje steg du tar.',
    'Du vaknar på bänken. Det fattas ett steg. Du låter båda fötterna hänga en stund.'],
  k=>k.tecken==='dubbel' ? [
    'Två slag. Du känner igen ditt tecken. Sedan hör du någon öva på det, allt fortare, tills det låter precis rätt.',
    'Du vaknar på bänken. Två slag mot träet. Du väntar. Ett tredje, nästan ohörbart.']
    : k.tecken==='tyst' && [
    'Du håller andan för att höra henne bättre. Någon på andra sidan gör likadant.',
    'Du vaknar på bänken. I pausen mellan två andetag hör du de första tonerna av ett positiv.'],
  k=>k.ma1 && [
    'Positivet stannar mitt i en takt. Du gnolar fortsättningen. En man tar understämman, lågt för att du ska få höras.',
    'Du vaknar på bänken. Du kommer ihåg hur det kändes att sitta på hans axlar när han sjöng. Du kunde känna varje ton i knäna.'],
  k=>k.pappa && [
    '”Jag skulle bara gå efter kaffe”, säger pappa. ”Hur länge satt du kvar?” För första gången är det han som väntar på ett svar.',
    'Du vaknar på bänken. Du vet vad du skulle ha svarat. ”Jag sitter kvar än.”'],
  k=>k.akt==='tagen' ? [
    'Du zoomar ut från sista sidan i filen. Längs kanten har någon övat på din namnteckning. Den sista skulle du själv ha godkänt.',
    'Du vaknar på bänken. Sista natten. Du försöker skriva ditt namn i snön. Det ser ut som den första övningen.']
    : k.akt==='kvar' && [
    'Akten är raderad. När du säger ditt namn högt svarar någon ”ledig”.',
    'Du vaknar på bänken. Sista natten. Från Älvgatan hörs din röst svara på ett upprop.']
];

const ellen = [
  null,
  k=>k.e_telefon && [
    'Hans telefon blir varm i din hand. Stegräknaren har fortsatt gå hela tiden telefonen låg i snön.',
    'Du vaknar i hallen. 00.13. Du lägger telefonen på golvet. Stegräknaren stannar först när du ställer hans stövlar på den.'],
  k=>k.e_kur && [
    'Du torkar bort imman från glaset med ärmen. Det mörka i busskuren blir kvar när du blundar.',
    'Du vaknar i hallen. 00.13. I spegeln finns din spegelbild igen. Den håller fortfarande upp ärmen.'],
  k=>k.strand==='tyg' ? [
    'Du drar i den vita tråden tills den stramar. Långt ute på vattnet drar någon försiktigt tillbaka.',
    'Du vaknar i hallen. 00.13. Tråden löper under dörren. När du låser upp blir den slak.']
    : k.strand==='lopp' && [
    'Du minns vem som tjuvstartade. Men när du försöker se målet ligger det längre ut i vattnet för varje gång.',
    'Du vaknar i hallen. 00.13. Du har skorna på. Det ligger sand mellan tårna.'],
  k=>k.utrop==='svara' ? [
    'Högtalaren spelar upp ditt ”ja”. För varje gång låter det lite gladare.',
    'Du vaknar i hallen. 00.13. Någon frågar genom brevinkastet om han får komma in. Du hör ditt glada ”ja” från köket.']
    : k.utrop==='tiga' && [
    'Efter ditt namn kommer en lång paus. Du hör hur rösten sväljer. Den måste också andas.',
    'Du vaknar i hallen. 00.13. Någon drar efter andan vid brevinkastet. Du sätter ett finger mot läpparna.'],
  k=>k.e_ryde && [
    'Resan på skärmen pågår än. Sträckan ökar med en meter varje gång du backar.',
    'Du vaknar i hallen. 00.13. Telefonen ber dig betygsätta resan. Den enda frågan är om han kom fram.'],
  k=>k.kvarn==='karta' ? [
    'Du viker upp kartan. Någon har ritat en väg i vecket. Den går rakt genom ert kök.',
    'Du vaknar i hallen. 00.13. Det knastrar från radion. När du viker ihop kartan blir mottagningen klar.']
    : k.kvarn==='skratt' && [
    'Först de två korta andetagen. Sedan hans skratt. Du skrattar också. Då börjar han om på exakt samma ställe.',
    'Du vaknar i hallen. 00.13. Radion spelar upp ditt skratt. I bakgrunden hörs någon spola tillbaka bandet.'],
  k=>k.e_lada && [
    'Du läser efterlysningen igen. Du vet nu vem barnet var. Du försöker föreställa dig vem som gick hem med honom.',
    'Du vaknar i hallen. 00.13. Ur radion hörs ett barn fråga om det är långt kvar. Du svarar innan du hinner tänka.'],
  k=>k.e_kor && (k.e_hand ? [
    'Du känner värmen från bänken i handen igen. Under huden börjar det ticka.',
    'Du vaknar i hallen. 00.13. Du tar pulsen. Mellan två slag hör du hur en tung kedja sträcks.'] : [
    'Du har släppt ratten. Ändå känner du en svag vibration i händerna. Som när en tung motor går på tomgång.',
    'Du vaknar i hallen. 00.13. Vibrationen kommer genom golvet. När du lägger örat mot det hör du klockorna i tornet.']),
  k=>k.e_staty && [
    'Du försöker svara på frågan från statyn. Det går bra ända tills du ska säga vem som ställde den.',
    'Du vaknar i hallen. 00.13. Du har skrivit frågan på handflatan. Under den står ett svar i hans handstil.'],
  k=>k.e_lykta && [
    'Du går ifrån lyktan. Tickandet följer med. När du trycker fingrarna mot öronen hör du att det är dina tänder som slår.',
    'Du vaknar i hallen. 00.13. Du har bitit dig i kinden. På bordet ligger en påbörjad anmälan. Du står som försvunnen.'],
  k=>k.e_buss && [
    'Du stänger av filmen innan du hinner säga ”vänd dig om”. Nu ska du låta bli att säga det, vad som än händer.',
    'Du vaknar i hallen. 00.13. Tretton sekunder går. Du håller munnen stängd. Bakom dig säger du det ändå.'],
  k=>k.e_panna && [
    'Rösten inifrån pannan bad dig vänta. Du känner hur det blir kallt där din hand låg. Någon på andra sidan har tagit bort sin.',
    'Du vaknar i hallen. 00.13. Sista natten. Hans telefon ligger i din hand. På den tomma raden blinkar markören i takt med din puls.']
];

function pair(n,k,isEllen){
  return (isEllen?ellen:portier)[n]?.(k);
}
export function closeNight(s,isEllen,echo){
  const scene=pair(s.night,s.k,isEllen);
  if(!scene)return 'Klockan slår ett.\n\n'+(s.night===13?'Du får ingen ny minut.':isEllen?'Du försöker hålla kvar det sista du såg. Redan på vägen hem har du glömt färgen.':'Du försöker ta ett steg till. Snön knarrar långt bakom dig.');
  return ['Klockan slår ett.',scene[0],echo].filter(Boolean).join('\n\n');
}
export function wakeNight(s,isEllen,original){
  const line=s.f.spar===s.night-1 && pair(s.f.spar,s.k,isEllen)?.[1];
  if(!line&&!s.f.vakna)return original;
  const fallback=isEllen?'Du vaknar i hallen. 00.13.':'Du vaknar på bänken. Kaffet ångar igen.';
  return [original.match(/^<b>.*?<\/b>/)?.[0],line||fallback,original.match(/<span class="help">.*?<\/span>/)?.[0]].filter(Boolean).join('\n\n');
}

// Låt repliken styra ljudet. Ingen signal om en upptäckt saknas eller om
// natten avbröts. En del övergångar får förbli helt utan extra ljud.
export function nightSound(s,isEllen,waking=false){
  const n=waking?s.f.spar:s.night,k=s.k;
  if((waking&&n!==s.night-1)||!pair(n,k,isEllen))return null;
  const motifs=isEllen?
    [null,null,'still',k.strand==='tyg'?'still':'breath',k.utrop==='svara'?'relay':'breath',null,
      k.kvarn==='karta'?'paper':'breath','relay','chain','still',null,'still','breath']:
    [null,null,'paper','relay',k.handen==='tryck'?'pair':'still',null,
      k.scen==='vinka'?'pair':'still',null,'breath',k.tecken==='dubbel'?'pair':'breath','tune','still',null];
  if(!waking)return motifs[n];
  if(isEllen)return ({1:'still',4:k.utrop==='svara'?'relay':'breath',6:'relay',8:'chain',11:'relay',12:'still'})[n]||null;
  return ({2:'paper',4:'still',6:'still',9:k.tecken==='dubbel'?'third':'tune',12:'still'})[n]||null;
}

export function finalSound(k,ellen){
  if(ellen)return k.utrop==='svara'?'relay':k.utrop==='tiga'?'still':null;
  if(k.handen==='tryck')return k.offer==='handerna'?'still':'pair';
  return k.pappa?'chain':null;
}
