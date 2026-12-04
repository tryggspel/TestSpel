// KLOCKAN 13 · kapitel 1: platser, kusliga detaljer och gåtkedjan.
// Koordinater (x, y) är andelar av bilden: 0,0 uppe till vänster, 1,1 nere till höger.
// Varje plats har en vanlig bild (NAME) och en händelsebild (NAME_b) där något har förändrats.

export const PLACES = {
  torget:     {name:'Stora Torget',  img:'torget',     snow:{n:170,dir:1,speed:.55,size:1}},
  freds:      {name:'Rådhuset',      img:'freds',      snow:{n:120,dir:1,speed:.4,size:.9}},
  domkyrkan:  {name:'Domkyrkan',     img:'domkyrkan',  snow:{n:110,dir:1,speed:.45,size:.9}},
  alven:      {name:'Klarälven',     img:'alven',      snow:{n:90,dir:1,speed:.3,size:.8}},
  kungsgatan: {name:'Kungsgatan',    img:'kungsgatan', snow:{n:260,dir:-1,speed:.8,size:1.1}},
  sandgrund:  {name:'Sandgrund',     img:'sandgrund',  snow:{n:150,dir:1,speed:.5,size:1}}
};
export const ORDER = ['torget','freds','domkyrkan','alven','kungsgatan','sandgrund'];

// Svar jämförs efter att gemener, mellanslag och skiljetecken tagits bort.
export const norm = s => String(s||'').toLowerCase().normalize('NFC').replace(/[^a-zåäö0-9]/g,'');

// Varje punkt: id, x, y, label, when(st) (syns bara om sann), act(st, api) ⇒ vad som händer.
// api: say(text), ask(text, answers, onRight, wrongLines), reveal(), give(item), unlock(place), sfx(name), end()
export const SPOTS = {
  torget: [
    {id:'figur', x:.504, y:.565, label:'Gestalten', key:true, when:s=>!s.f.torgetB,
      act:(s,a)=>{a.sfx('glitch');a.reveal();a.say('Du går närmare. Den har din jacka. Din hållning. Den vänder sig långsamt om, och ansiktet är <em>ditt</em>, fast ögonen är för stilla.\n\n<!--rv-->Du blinkar.\n\nNär du tittar igen är den borta. Paraplyet ligger kvar i snön, uppochner. Det finns <em>inga spår</em>, varken dit eller därifrån.');s.f.torgetB=1;}},
    {id:'bank', x:.30, y:.69, label:'Bänken', when:s=>!s.f.torgetB,
      act:(s,a)=>a.say('Bänken är helt fri från snö. Träet är varmt, som om någon just har rest sig.')},
    {id:'paraply', x:.505, y:.595, label:'Paraplyet', when:s=>s.f.torgetB,
      act:(s,a)=>a.say('Paraplyet är torrt på insidan, trots snön.\nPå handtaget har någon ristat in ett tal: <em>XIII</em>.')},
    {id:'lapp', x:.30, y:.665, label:'Lappen', key:true, when:s=>s.f.torgetB&&!s.inv.includes('Lappen'),
      act:(s,a)=>{a.give('Lappen');a.unlock('freds');a.say('En gulnad lapp, skriven med blyerts:\n\n<em>”Den som aldrig vänder sig om har räknat varje slag i natt. Fråga honom.”</em>');}},
    {id:'radhus', x:.50, y:.47, label:'Rådhuset',
      act:(s,a)=>a.say('Långt bort ligger Rådhuset. Tornuret har en siffra för mycket.')}
  ],
  freds: [
    {id:'staty', x:.66, y:.27, label:'Statyn', key:true, when:s=>!s.f.fredsB,
      act:(s,a)=>a.ask('Statyn har vänt på huvudet och ser rakt på dig. Läpparna rör sig inte, men du hör den ändå:\n\n<em>”Hur många slag slog klockan i natt?”</em>',
        ['13','tretton','xiii'],
        ()=>{a.sfx('steps');a.big?.('staty');a.reveal(2600);s.f.fredsB=1;a.give('Bronsnyckeln');a.unlock('domkyrkan');
          a.say('<em>”Tretton.”</em>\n\n<!--rv-->Sockeln är tom. Tunga fotspår leder genom snön, rakt mot dig, och slutar precis där du står.\n\nI snön ligger en nyckel av brons. Den är varm.');},
        ['Statyn blinkar inte. Du har inte räknat.','”Fel.” Snön runt sockeln smälter lite till.','Lyssna på klockan när natten börjar. Räkna slagen.'])},
    {id:'klocka', x:.325, y:.225, label:'Tornuret',
      act:(s,a)=>a.say('Urtavlan har tretton streck. Visarna står still på det sista.')},
    {id:'fonster', x:.32, y:.34, label:'Det gröna fönstret',
      act:(s,a)=>a.say('Ett blekt grönt sken. Någon där inne skriver på glaset, baklänges.\n\nDu hinner läsa: <em>”…ÄLVEN SPEGLAR FEL…”</em>')},
    {id:'cirkel', x:.685, y:.70, label:'Cirkeln', when:s=>!s.f.fredsB,
      act:(s,a)=>a.say('En perfekt cirkel utan snö runt statyn. Stenarna är varma, som en panna med feber.')},
    {id:'spar', x:.56, y:.86, label:'Fotspåren', when:s=>s.f.fredsB,
      act:(s,a)=>a.say('Spåren är djupa. Det som gick här vägde mycket mer än en människa.\n\nDu vänder dig inte om.')},
    {id:'sockel', x:.67, y:.52, label:'Sockeln', when:s=>s.f.fredsB,
      act:(s,a)=>a.say('På den tomma sockeln står det, nyristat: <em>KYRKAN ÄR ÖPPEN FÖR DEN SOM HAR NYCKELN.</em>')}
  ],
  domkyrkan: [
    {id:'dorr', x:.462, y:.665, label:'Porten', key:true, when:s=>!s.f.domB,
      act:(s,a)=>{
        if(!s.inv.includes('Bronsnyckeln'))return a.say('Porten är låst. Nyckelhålet är gammalt och grönt av ärg.\n\nNågon har nyss andats på det.');
        a.ask('Nyckeln passar. Men porten frågar först, med en röst som låter som trä:\n\n<em>”Jag har ett ansikte men inga ögon, visare men inga händer. Vad är jag?”</em>',
          ['klocka','klockan','ur','uret','urtavla','urtavlan','tornur','tornuret','klockor','väggklocka','armbandsur'],
          ()=>{a.big?.('dom');a.sfx('door');a.reveal(3000);s.f.domB=1;a.unlock('alven');
            a.say('Porten glider upp av sig själv. Varmt ljus väller ut i snön.\n\nAlla bänkar där inne är vända mot dörren, mot dig. På altaret ligger en psalmbok, uppslagen på nummer 13:\n\n<em>”Den som speglar fel visar rätt.”</em>');},
          ['Porten knarrar, som ett skratt.','”Nej.” Nyckeln blir kall i handen.','Tänk på det som har tretton streck i natt.']);}},
    {id:'fotspar', x:.51, y:.86, label:'Barfotaspåren',
      act:(s,a)=>a.say(s.f.domB?'Nu går spåren hela vägen fram till porten. Det gjorde de inte nyss.':'Spåren är barfota. De går mot kyrkan och slutar mitt på torget, som om någon lyftes upp.\n\nInga spår går tillbaka.')},
    {id:'torn', x:.535, y:.42, label:'Tornfönstret',
      act:(s,a)=>a.say('Ett varmt ljus högt upp i tornet. Där uppe finns inget rum, bara klockor.\n\nLjuset släcks när du ser på det. Det tänds när du tittar bort.')},
    {id:'urtavla', x:.52, y:.335, label:'Kyrkuret',
      act:(s,a)=>a.say('Domkyrkans ur visar också tretton. Sekundvisaren går baklänges.')}
  ],
  alven: [
    {id:'spegling', x:.55, y:.77, label:'Speglingen', key:true, when:s=>!s.f.alvenB,
      act:(s,a)=>{a.sfx('glitch');a.big?.('alven');a.reveal(3200);s.f.alvenB=1;
        a.say('I vattnet är alla fönster tända, fast huset ovanför är mörkt. I ett av fönstren står någon och vinkar.\n\nDu vinkar tillbaka.\n\nLjusen i vattnet flyttar sig tills de bildar ett tal. Och båten driver närmare. Ingen ror den.');}},
    {id:'bat', x:.505, y:.60, label:'Roddbåten', when:s=>!s.f.alvenB,
      act:(s,a)=>a.say('En tom roddbåt med en tänd lykta. Den driver mot strömmen.')},
    {id:'lykta', x:.42, y:.84, label:'Lyktan', key:true, when:s=>s.f.alvenB&&!s.inv.includes('Lyktan'),
      act:(s,a)=>{a.give('Lyktan');a.unlock('kungsgatan');a.sfx('lantern');
        a.say('Du lyfter lyktan ur båten. Den är varm.\n\nLågan lutar åt ett håll, mot <em>Kungsgatan</em>, fast ingen vind blåser.');}},
    {id:'tretton', x:.57, y:.70, label:'Talet i vattnet', when:s=>s.f.alvenB,
      act:(s,a)=>a.say('13. I vattnet. Bara i vattnet.')},
    {id:'hotell', x:.48, y:.30, label:'Stadshotellet',
      act:(s,a)=>a.say('Stadshotellet. Nästan alla fönster är mörka. Bakom ett av dem rör sig en gardin, i takt med dina andetag.')}
  ],
  kungsgatan: [
    {id:'glas', x:.885, y:.57, label:'Glaset', key:true, when:s=>!s.f.kungB,
      act:(s,a)=>{
        if(!s.inv.includes('Lyktan'))return a.say('I busskurens glas står någon, lång och smal. Bara i glaset. På gatan finns ingen.\n\nDet är för mörkt för att se mer.');
        a.sfx('glitch');a.big?.('kung');a.reveal(2600);s.f.kungB=1;a.unlock('sandgrund');
        a.say('Du håller upp lyktan mot glaset. Gestalten är borta ur speglingen.\n\nI imman står det, skrivet med ett finger från <em>insidan</em>:\n\n<em>SANDGRUND. SVARA NÄR DET RINGER.</em>\n\nLängre ner på gatan står den nu, under lampan.');}},
    {id:'sno', x:.42, y:.13, label:'Snön',
      act:(s,a)=>a.say('Snön faller uppåt. Du känner hur den lämnar dina axlar, flinga för flinga.')},
    {id:'ljus', x:.925, y:.23, label:'Ljuset', when:s=>!s.f.kungB,
      act:(s,a)=>a.say('Ett enda tänt ljus i ett fönster. Gardinen rör sig, fast fönstret är stängt.')},
    {id:'gestalt', x:.505, y:.53, label:'Gestalten', when:s=>s.f.kungB,
      act:(s,a)=>a.say('Den står under lampan, med ryggen mot dig. Samma jacka som din.\n\nNär du rör dig, rör den sig. När du stannar, stannar den. Den övar.')},
    {id:'ljusen', x:.86, y:.30, label:'Ljusen', when:s=>s.f.kungB,
      act:(s,a)=>a.say('Ett ljus i varje fönster nu. Alla lågor fladdrar i samma takt som ditt hjärta.')}
  ],
  sandgrund: [
    {id:'telefon', x:.50, y:.70, label:'Telefonen', key:true, when:s=>!s.f.sandB,
      act:(s,a)=>a.ask('Luren ligger av. Någon andas i den.\n\nEn viskning: <em>”Något har fallit här i natt. Vilken bokstav saknas?”</em>',
        ['d','ett d','bokstavend','dd'],
        ()=>{a.big?.('sand');a.sfx('glitch');a.reveal(3400);s.f.sandB=1;a.say('Luren ligger på plats igen.\n\nStolarna står ute i snön, i raka rader, vända mot telefonen. Som en publik. Det finns inga spår.\n\nOch nu ringer det.',()=>a.end());},
        ['Det klickar i luren. Andningen fortsätter.','”Nej.” Någonstans välter en stol.','Titta på skylten. Vad har ramlat ner i snön?'])},
    {id:'skylt', x:.655, y:.43, label:'Skylten',
      act:(s,a)=>a.say('SANDGRU…\nDen sista bokstaven har fallit.')},
    {id:'bokstav', x:.70, y:.585, label:'I snön',
      act:(s,a)=>a.say('En bokstav ligger i snön och lyser fortfarande. Ett litet <em>d</em>.')},
    {id:'stolar', x:.40, y:.535, label:'Stolarna', when:s=>!s.f.sandB,
      act:(s,a)=>a.say('Därinne står hundratals stolar staplade ända upp i taket. Alla likadana.')},
    {id:'publik', x:.28, y:.80, label:'Publiken', when:s=>s.f.sandB,
      act:(s,a)=>a.say('Fyrtio stolar. Du räknar dem två gånger och får olika svar.')}
  ]
};

// Ledtrådar ("Fråga natten") efter hur långt man har kommit.
export function stage(s){
  if(!s.f.torgetB)return 0;
  if(!s.inv.includes('Lappen'))return 1;
  if(!s.f.fredsB)return 2;
  if(!s.f.domB)return 3;
  if(!s.f.alvenB)return 4;
  if(!s.inv.includes('Lyktan'))return 5;
  if(!s.f.kungB)return 6;
  if(!s.f.sandB)return 7;
  return 8;
}
export const HINTS = [
  ['Någon står alldeles för stilla mitt på torget.','Rör vid gestalten med paraplyet.'],
  ['Hen lämnade något efter sig. Titta på bänken.','Ta lappen på bänken.'],
  ['Gå till Rådhuset. Den som aldrig vänder sig om är statyn.','Räkna klockslagen när natten börjar. Svaret är en siffra.'],
  ['Pröva bronsnyckeln på domkyrkans port.','Ansikte, visare, inga händer: det som visar tiden.'],
  ['Gå till älven. Titta i vattnet, inte på huset.','Rör vid speglingen under hotellet.'],
  ['Båten har kommit närmare. Ta det som lyser.','Lyktan står i båten i förgrunden.'],
  ['Lågan pekar mot Kungsgatan. Lys på glaset i busskuren.','Rör vid busskurens glas.'],
  ['Sandgrund. Svara i telefonen.','Vilken bokstav har ramlat av skylten och ligger i snön?'],
  ['Natten är slut. För den här gången.','']
];

export const WHISPERS = ['vänd dig inte om','tretton','den har ditt ansikte','den ser dig','det är inte din skugga','lyssna','varför är du vaken','klockan går baklänges','det är min tur nu','blinka inte','vi är alldeles här','den står i din hall','räkna baklänges','ingen kommer att sakna dig'];
