// KLOCKAN 13 · berättelsen. Akt I: prologen, natt 1 och natt 2. Hela manuset: dokumentet "Klockan 13 · Manus och berättelseanalys".
// Du är Robin Ek, nattportier på Stadshotellet. Mamma, Ellen Ek, väntar hemma på Älvgatan. Klockan slog tretton, och nu står någon annan i hallen.
//
// Mellantimmen: varje natt är samma timme, 00.00 till 01.00. Klockan går bara när du går (ett gatusteg = 15 sekunder).
// När klockan slår ett vaknar du på bänken igen. Allt du har flyttat är tillbaka (s.f, per natt), men det du vet följer med (s.k).
// Koordinater (x, y) är andelar av bilden: 0,0 uppe till vänster, 1,1 nere till höger.

export const norm = s => String(s||'').toLowerCase().normalize('NFC').replace(/[^a-zåäö0-9]/g,'');
export const NIGHTS = 13, NIGHT_LEN = 3600, STEP_S = 15, ACT_NIGHTS = 2;
export const HOME = 'v142_276';               // Älvgatan, huset där Robin och mamma bor
export const WINDOW = 'hem';                  // köksfönstret (egen bild, läggs in i världen av walk.js)
export const clock = t => { const m = Math.min(59, Math.floor(t/60)); return (t>=NIGHT_LEN?'01':'00')+':'+(t>=NIGHT_LEN?'00':String(m).padStart(2,'0')); };

// Målen i ordning. stage(s) = första som inte är klart. node = vart den blå guiden pekar.
export const STEPS = [
  {id:'figur', goal:'Gå fram till den som står stilla mitt på torget', node:'torget', done:s=>s.k.figur,
   hint:['Någon står alldeles för stilla mitt på torget.','Rör vid gestalten mitt på Stora Torget.']},
  {id:'glas', goal:'Följ den med ditt ansikte in på Kungsgatan', node:'kungsgatan', done:s=>s.k.glas,
   hint:['Den gick mot Kungsgatan. Titta i busskuren.','Rör vid glaset i busskuren på Kungsgatan.']},
  {id:'staty', goal:'Fråga statyn vid Rådhuset', node:'freds', done:s=>s.k.staty,
   hint:['Den som aldrig vänder sig om har stått vid Rådhuset sedan 1913.','Rör vid statyn vid Rådhuset och välj en fråga.']},
  {id:'hem', goal:'Gå hem till Älvgatan', node:HOME, done:s=>s.k.fonster,
   hint:['Mamma är hemma på Älvgatan. Huset med den gröna skylten.','Gå till Älvgatan och fram till köksfönstret.']},
  {id:'ett', goal:'Klockan slår ett. Du kan vänta på bänken på torget', node:'torget', done:s=>s.night>=2,
   hint:['Timmen tar slut när klockan slår ett.','Sätt dig på bänken på Stora Torget och vänta, eller gå runt i staden.']},
  {id:'ida', goal:'Lyssna när radion sprakar', node:null, done:s=>s.k.imma,
   hint:['Någon sänder i natt också. Vänta på meddelandet.','Svara när telefonen tjuter, eller vänta en stund.']},
  {id:'imma', goal:'Skriv något till mamma i köksfönstrets imma', node:WINDOW, done:s=>s.k.skrev,
   hint:['Det du skriver i imma ser de på morgonen.','Gå till köksfönstret på Älvgatan och rör vid imman.']},
  {id:'spegling', goal:'Gå till Klarälven och titta i vattnet efter kvart i ett', node:'alven', done:s=>s.k.spegling,
   hint:['Ida sa: titta i älven när timmen tar slut.','Stå vid Klarälven efter 00:45 och rör vid speglingen.']},
  {id:'ett2', goal:'Klockan slår ett', node:'torget', done:s=>s.night>ACT_NIGHTS,
   hint:['Natten tar slut när klockan slår ett.','Sätt dig på bänken på torget och vänta.']}
];
export function stage(s){ const i = STEPS.findIndex(x=>!x.done(s)); return i<0 ? STEPS.length : i; }

// Statyn svarar på en fråga per natt. ask(s) = om frågan går att ställa, a = svaret, k = det spelaren får veta.
export const STATUE = [
  {id:'var', q:'Var är jag?', ask:s=>true, k:'var',
   a:'<em>”I timmen mellan tolv och ett. Den som räknar till tretton kommer inte ut igen.”</em>\n\nSnön runt sockeln smälter i en perfekt cirkel.'},
  {id:'vem', q:'Vem hade mitt ansikte?', ask:s=>s.k.figur, k:'vem',
   a:'<em>”Den som kom ut ur klockan. Den har burit många ansikten. Nu bär den ditt.”</em>'},
  {id:'hem', q:'Hur kommer jag hem?', ask:s=>true, k:'kallas',
   a:'<em>”Man kommer inte hem härifrån. Man kan bara bli kallad hem.”</em>'},
  {id:'mamma', q:'Ser mamma mig?', ask:s=>s.k.fonster, k:'imma',
   a:'<em>”Hon ser det du lämnar efter dig. Det du skriver i imma står kvar på morgonen.”</em>'},
  {id:'hur', q:'Hur länge har du stått här?', ask:s=>s.night>=2, k:'1913',
   a:'<em>”Sedan klockan slog tretton första gången. Vintern 1913. Jag har räknat varje slag sedan dess.”</em>\n\n<em>”Du är inte den första. Du är den trettonde.”</em>'}
];

// VMA, viktigt meddelande till allmänheten. Sänds på klockslag (at = sekunder efter midnatt) en natt. fx körs när du har lyssnat.
// Rösten är Ida, som byttes ut 2019 och som Timmen aldrig fick. Hon har tagit över högtalarna för att varna nästa.
export const CALLS = {
  n1a:{night:1, at:420, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nKlockan är noll noll sju. Alla i Karlstads centrum uppmanas att stanna där de är och <em>inte räkna klockslagen</em>.\n\nEn paus. Sedan en annan röst, en ung kvinna, alldeles intill mikrofonen:\n\n<em>Till personen på bänken. Gå inte hem. Inte i natt. Det står redan någon i din hall.</em>'},
  n1b:{night:1, at:2700, txt:'Inget utrop den här gången. Bara samma kvinnoröst, trött nu:\n\n<em>Klockan är kvart i ett. När den slår ett börjar allt om. Kom ihåg vad du har sett. Det är det enda du får behålla.</em>'},
  n2a:{night:2, at:240, fx:s=>{s.k.imma=1;s.k.ida=1;},
   txt:'Det sprakar. Sedan, utan något utrop:\n\n<em>Robin. Jag vet att du heter Robin, för din mamma skrev det i morse. Hon letar efter dig, fast du står i hennes hall.</em>\n\n<em>Jag heter Ida. Jag har varit här sedan vintern 2019.</em>\n\n<em>Lyssna. Det du skriver i imma eller frost står kvar i den riktiga staden när de vaknar. Mer har jag aldrig hittat. Skriv till henne.</em>'},
  n2b:{night:2, at:2400, fx:s=>{s.k.alvtips=1;},
   txt:'<em>Robin. Gå till älven innan timmen tar slut. Efter kvart i ett syns den riktiga staden i vattnet.</em>\n\n<em>Där syns den också. Den med ditt ansikte. Den brukar stå och titta.</em>'}
};

// Meddelanden från den riktiga staden, på klockslag. Mamma skriver till Robins telefon, som den andra har i fickan.
export const FEED = [
  {id:'m1a', night:1, at:720, from:'Mamma', txt:s=>s.k.svar==='nyckel'
    ?'Du sa att du hade nyckel. Du hade det. Nu står du i hallen med skorna på och tittar på mig. Robin? Säg något.'
    :'Du kom hem nyss. Du står i hallen med skorna på och tittar på mig. Robin? Varför säger du ingenting?'},
  {id:'m1b', night:1, at:1800, from:'Mamma', txt:()=>'Du har stått i hallen i en halvtimme. Jag lade en filt över dina axlar. Du blinkar inte.'},
  {id:'m1c', night:1, at:3000, from:'Okänt nummer', txt:()=>'Skorna står i hallen nu. Godnatt.'},
  {id:'m2a', night:2, at:900, from:'Mamma', txt:()=>'Du åt frukost i dag. Du sa ingenting. Du log när jag log, exakt samtidigt, som i en spegel.'},
  {id:'m2b', night:2, at:2100, from:'Mamma', txt:()=>'Jag vet inte vem jag ska skriva till. Du står bakom mig. Om du är Robin, varför skriver du inte tillbaka?'}
];

// Kortet när en natt tar slut, och kortet när nästa börjar.
export const NIGHT_END = {
  1:'Klockan slår ett.\n\nEtt enda slag, så djupt att snön skakar av taken.\n\nGatorna drar sig undan, som vatten ur ett handfat. Ljuset slocknar, fönster för fönster.\n\nDet sista du hör är mammas röst, långt borta: <em>Robin? Ska du inte ta av dig skorna?</em>',
  2:'Klockan slår ett.\n\nDen här gången är du beredd. Det hjälper inte.\n\nStaden slocknar runt dig, och någonstans i den riktiga staden är det morgon.'
};
export const NIGHT_INTRO = {
  2:'Du vaknar på en bänk på Stora Torget. Kinden är kall mot träet.\n\nKaffet bredvid dig ångar. Samma kopp. Samma snö.\n\nAlla klockor slår, och du räknar fast du inte vill. <em>Tretton.</em>\n\nI den riktiga staden har det gått en hel dag.\n\n<span class="help">Natt 2 av 13. Allt har börjat om, men det du vet finns kvar. Natten i telefonen visar vad du har sett.</span>'
};

// Prologen: Stadshotellet 23.58.
export const PROLOGUE = {
  start:'Stadshotellet, klockan 23.58.\n\nDin sista timme av passet. Lobbyn är tom, ljuskronorna surrar, och kaffet på disken är fortfarande varmt.\n\nTelefonen surrar i fickan.',
  sms:'Kommer du hem efter passet? Jag kan inte sova. Huset låter konstigt i natt.',
  replies:[['ett','Jag kommer vid ett. Sov nu.'],['nyckel','Lägg dig, mamma. Jag har nyckel.'],['konstigt','Vad låter konstigt?']],
  after:{ett:'Hon svarar direkt: ”Okej. Väck mig när du kommer.”',nyckel:'Hon svarar direkt: ”Okej. Jag låter lampan i hallen vara tänd.”',konstigt:'Hon svarar efter en lång stund: ”Som om någon står i hallen. Det är säkert ingenting.”'},
  out:'Du tar kaffet och jackan och går ut en sväng. Det är fortfarande fullt av folk på Stora Torget: skratt, en bilradio, någon som springer efter en buss.\n\nDu sätter dig på en bänk. Kaffet ångar.\n\nKlockan är tolv. Alla klockor i stan börjar slå på en gång.\n\n<span class="help">Räkna slagen: tryck en gång för varje slag.</span>'
};
export const wakeText = n => 'Du vaknar på bänken. Kinden är kall mot träet.\n\n'+
  (n>=13?'Du räknade varje slag. <em>Tretton.</em>':n>0?'Du tappade räkningen vid '+n+'. Men något räknade åt dig. <em>Tretton.</em>':'Du försökte låta bli. Men du räknade i huvudet. Alla gör det. <em>Tretton.</em>')+
  '\n\nTorget är tomt. Kaffet ångar fortfarande, men folket är borta, mitt i ett skratt.\n\nMitt på torget står någon. Helt stilla. Den har din jacka.\n\n<span class="help">Gå med pilarna i bilden eller W A S D. Rör vid det som lyser. Klockan går bara när du går.</span>';

// Slutet på akt I, med det du skrev i imman.
export const actEnd = s => {
  const w = (s.imma&&s.imma[2])||'';
  const morgon = w
    ? `Morgonen efter skriver mamma i sitt flöde:<br><br><em>”Det stod ${w.toUpperCase()} på köksfönstret i morse. I imman, på utsidan. Robin stod bakom mig när jag läste det. Hen log inte.”</em>`
    : 'Morgonen efter är köksfönstret tomt. Mamma står länge och tittar på det ändå, som om hon väntade på något.';
  return morgon+'<br><br>Någonstans i mellantimmen sitter du på en bänk och väntar på att klockan ska slå tretton igen.';
};

// Platserna. when(s) = om punkten syns. s.f gäller bara den här natten, s.k följer med.
// api: say(text, efter), ask(text, svar, rätt, fel), choose(text, val), reveal(ms), mirror(bild, ms), give(sak), note(text), sfx(ljud), big(slag), flag(namn)
const STAT = (s,a) => {
  if(s.f.frågat) return a.say('Statyn står stilla, med ansiktet mot dig. Den har svarat för i natt.\n\n<em>”Fråga i morgon.”</em>');
  const opts = STATUE.filter(o=>o.ask(s)&&!s.k['q_'+o.id]);
  if(!opts.length) return a.say('Statyn ser på dig. Den har inget mer att säga, inte än.');
  a.choose('Statyn har vänt på huvudet och ser rakt på dig. Läpparna rör sig inte, men du hör den ändå:\n\n<em>”En fråga. En i natt.”</em>',
    opts.map(o=>[o.q,()=>{s.f.frågat=1;s.k['q_'+o.id]=1;s.k[o.k]=1;s.k.staty=1;a.sfx('steps');a.note('Statyn: '+o.q);a.say(o.a);}]));
};
export const SPOTS = {
  torget: [
    {id:'figur', x:.504, y:.565, label:'Gestalten', key:true, when:s=>!s.f.torgetB,
      act:(s,a)=>{a.sfx('glitch');a.reveal();s.f.torgetB=1;const first=!s.k.figur;s.k.figur=1;a.note('Den med ditt ansikte gick mot Kungsgatan');
        a.say(first
          ?'Du går närmare. Den har din jacka. Din halsduk, den med hålet som mamma lagade.\n\nDen vänder sig om, och ansiktet är <em>ditt</em>. Fast ögonen är för stilla.\n\n<!--rv-->Du blinkar.\n\nDen är borta. Spåren i snön leder åt ett enda håll: mot Kungsgatan.'
          :'Den står där igen. Samma ställe, samma jacka. Den har väntat på att du ska vakna.\n\n<!--rv-->Du blinkar, och den går. Mot Kungsgatan, som i går.');}},
    {id:'bank', x:.30, y:.69, label:'Bänken',
      act:(s,a)=>{
        if(s.k.fonster&&s.t<NIGHT_LEN) return a.choose('Bänken. Kaffet ångar fortfarande. Härifrån ser du alla klockor i stan.',
          [['Sätt dig och vänta tills klockan slår ett',()=>a.waitTo(NIGHT_LEN)],['Stå kvar',()=>{}]]);
        a.say(s.night>=2?'Kaffet ångar. Samma kopp. Du har druckit ur den förut, i natt. Eller i går natt.':'Bänken är helt fri från snö. Träet är varmt, som om du just har rest dig. Det har du.');}},
    {id:'paraply', x:.505, y:.595, label:'Paraplyet', when:s=>s.f.torgetB,
      act:(s,a)=>a.say('Ett paraply ligger uppochner i snön. Ditt. Du lämnade det i receptionen.\n\nPå handtaget har någon ristat: <em>XIII</em>.')},
    {id:'radhus', x:.50, y:.47, label:'Rådhuset',
      act:(s,a)=>a.say('Långt bort ligger Rådhuset. Tornuret har en siffra för mycket.')}
  ],
  kungsgatan: [
    {id:'glas', x:.885, y:.57, label:'Glaset', key:true, when:s=>!s.f.kungB,
      act:(s,a)=>{
        if(!s.k.figur) return a.say('I busskurens glas står någon, lång och smal. Bara i glaset. På gatan finns ingen.');
        a.sfx('glitch');a.big('kung');a.reveal(2600);s.f.kungB=1;s.k.glas=1;a.note('Busskuren på Kungsgatan: GÅ INTE HEM');
        a.say('I busskurens glas står den. Med ditt ansikte, på andra sidan glaset, som om glaset var en dörr.\n\nDen lägger handen mot rutan. Du lägger din mot samma ställe.\n\n<!--rv-->Den är borta. I imman står det, skrivet från <em>insidan</em>:\n\n<em>GÅ INTE HEM.</em>');}},
    {id:'sno', x:.42, y:.13, label:'Snön',
      act:(s,a)=>a.say('Snön faller uppåt. Du känner hur den lämnar dina axlar, flinga för flinga.')}
  ],
  freds: [
    {id:'staty', x:.66, y:.27, label:'Statyn', key:true, act:STAT},
    {id:'klocka', x:.325, y:.225, label:'Tornuret',
      act:(s,a)=>a.say('Urtavlan har tretton streck. Visarna står still på det sista.')},
    {id:'cirkel', x:.685, y:.70, label:'Cirkeln',
      act:(s,a)=>a.say('En perfekt cirkel utan snö runt statyn. Stenarna är varma, som en panna med feber.')}
  ],
  domkyrkan: [
    {id:'dorr', x:.462, y:.665, label:'Porten',
      act:(s,a)=>a.say('Porten är låst. Nyckelhålet är gammalt och grönt av ärg.\n\nHögt uppe i tornet tickar något, långsamt, som ett hjärta som inte är ditt.\n\n<em>Inte än.</em>')},
    {id:'urtavla', x:.52, y:.335, label:'Kyrkuret',
      act:(s,a)=>a.say('Domkyrkans ur visar tretton. Sekundvisaren går baklänges.')}
  ],
  alven: [
    {id:'spegling', x:.55, y:.77, label:'Speglingen', key:true, when:s=>!s.f.alvenB,
      act:(s,a)=>{
        if(s.night>=2&&s.t>=2700){a.sfx('glitch');a.big('alven');s.f.alvenB=1;s.k.spegling=1;a.note('Klarälven 00:45: den andra står vid hotellet i den riktiga staden');
          a.mirror('alven_k',3200);
          return a.say('Du sätter dig på huk vid kanten och tittar ner i det svarta vattnet.\n\n<!--rv-->I speglingen är det inte natt längre. Det är kväll i den riktiga staden, och framför hotellet står någon i din jacka.\n\nDen tittar inte på hotellet. Den tittar ner, i vattnet, rakt upp på dig.\n\nDen lyfter handen. Långsamt. Som om den övade.');}
        if(s.night>=2) return a.say('Bara stadens ljus i vattnet, och båten som driver mot strömmen.\n\nIda sa: efter kvart i ett.');
        a.sfx('glitch');a.big('alven');a.reveal(3200);s.f.alvenB=1;
        a.say('I vattnet är alla fönster tända, fast huset ovanför är mörkt.\n\n<!--rv-->I ett av fönstren står någon och vinkar.\n\nDu vinkar inte tillbaka.');}},
    {id:'bat', x:.505, y:.60, label:'Roddbåten',
      act:(s,a)=>a.say('En tom roddbåt med en tänd lykta. Den driver mot strömmen, och kommer aldrig närmare.')}
  ],
  sandgrund: [
    {id:'telefon', x:.50, y:.70, label:'Telefonen',
      act:(s,a)=>a.say('Luren ligger av. Någon andas i den, långsamt.\n\nNär du lyfter den lägger någon på i andra änden.')}
  ],
  [HOME]: [
    {id:'porten', x:.425, y:.555, label:'Porten', key:true,
      act:(s,a)=>{s.k.porten=1;a.say('Porten. Er port. Du har gått in genom den tusen gånger.\n\nNyckeln går in i låset men vrids inte. Det är inte låset som har bytts. Det är dörren som inte känner igen dig.\n\nInnanför, i köket, lyser det.');}}
  ],
  [WINDOW]: [
    {id:'fonster', x:.5, y:.47, label:'Köksfönstret', key:true,
      act:(s,a)=>{
        if(s.k.imma&&!s.f.skrev) return a.ask('Imman på rutan är tjock och kall.\n\nDu lyfter fingret. Det får plats tretton bokstäver, inte fler.',
          '*',v=>{const w=String(v).toUpperCase().replace(/[^A-ZÅÄÖ0-9 !?]/g,'').slice(0,13).trim();s.imma=s.imma||{};s.imma[s.night]=w;s.f.skrev=1;s.k.skrev=1;a.note('Skrev i köksfönstrets imma: '+w);a.sfx('whisper');
            a.say('Du skriver, bokstav för bokstav: <em>'+w+'</em>\n\nBokstäverna rinner lite i kanterna. Där inne vänder sig mamma om, som om hon hörde något.\n\nHon ser inte hit. Inte än. Men i morgon står det kvar.');},
          ['Imman fryser igen.','Skriv något hon förstår.']);
        if(s.f.sett) return a.say('Imman har lagt sig igen. Bakom den rör sig två skuggor. En av dem står alldeles stilla.');
        s.f.sett=1;s.k.fonster=1;a.note('Köksfönstret: den andra står bakom mamma');a.sfx('glitch');a.mirror('hem_fonster_b',2800);
        a.say('Du torkar bort imman med handen.\n\n<!--rv-->Där inne, i den riktiga staden: mamma vid köksbordet, med telefonen i handen. Hon skriver till dig.\n\nBakom henne, i dörren till hallen, står du. I din jacka. Med skorna på.\n\nDu bankar på rutan. Mamma hör ingenting.\n\nDen andra vrider sakta på huvudet mot fönstret.');}}
  ]
};

// Ledtrådarna (Fråga natten), en lista per steg.
export const HINTS = STEPS.map(x=>x.hint).concat([['Akt I är klar. Natten har inget mer att be dig om, för den här gången.','']]);
export const WHISPERS = ['vänd dig inte om','tretton','den har ditt ansikte','den ser dig','det är inte din skugga','lyssna','varför är du vaken','klockan går baklänges','det är min tur nu','blinka inte','vi är alldeles här','den står i din hall','räkna baklänges','ingen kommer att sakna dig','mamma väntar','ta av dig skorna'];
