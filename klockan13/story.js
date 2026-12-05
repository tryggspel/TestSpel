// KLOCKAN 13 · berättelsen. Akt I (prolog, natt 1–2) och akt II (natt 3–8).
// Ton: stadsskräck. Folk som har försvunnit. Ingen förklarar något. Ingen säger sitt namn. Det spelaren förstår är det enda som följer med.
// Robin Ek, nattportier på Stadshotellet. Ellen Ek väntar hemma på Älvgatan. Klockan slog tretton, och nu står något i hallen.
//
// Mellantimmen: varje natt är samma timme, 00.00 till 01.00. Klockan går bara när du går (ett gatusteg = 15 sekunder).
// När klockan slår ett vaknar du på bänken igen. Det du har flyttat är tillbaka (s.f, per natt). Det du vet följer med (s.k).
// Varje natt är något på torget lite värre än natten innan.
// Koordinater (x, y) är andelar av bilden: 0,0 uppe till vänster, 1,1 nere till höger.

export const norm = s => String(s||'').toLowerCase().normalize('NFC').replace(/[^a-zåäö0-9]/g,'');
export const NIGHTS = 13, NIGHT_LEN = 3600, STEP_S = 15, ACT_NIGHTS = 8;
export const ACT = {name:'Akt II', kick:'AKT II ÄR KLAR', next:'AKT III · TORNET · KOMMER', done:s=>!!s.k.akt2};
export const HOME = 'v142_276';               // Älvgatan, huset där Robin och Ellen bor
export const WINDOW = 'hem';                  // köksfönstret (egen bild, läggs in i världen av walk.js)
// Platser som spelet lägger till i världen (walk.js addStoryNodes). from = noden man går in från, needs = när dörren är öppen.
export const KIOSK = 'kiosk', TELEGRAF = 'telegraf', FALL = 'fallvagg', RUM = 'rum313', RADIO = 'radio';
export const STORY_NODES = [
  {id:KIOSK, title:'Tingvallagatan, telefonkiosken', img:'kiosk', zone:'gata', from:'v242_241', label:'Telefonkiosken', back:'Tillbaka till gatan'},
  {id:TELEGRAF, title:'Telegrafen, växelsalen', img:'telegraf', kImg:['telegraf_tom','marta'], zone:'hotel', from:KIOSK, label:'Telegrafen', back:'Ut på gatan', needs:s=>s.k.kiosk, locked:'Dörren till Telegrafen är låst. Bakom den surrar något, som en växel där alla linjer är upptagna.'},
  {id:FALL, title:'Stadsbiblioteket, källaren', img:'fallvagg', zone:'hotel', from:'bibl', label:'Källaren', back:'Upp till gatan', needs:s=>s.k.fallvagg, locked:'En järndörr vid sidan av biblioteket. Låst. Under dörren sipprar kall luft, som från ett rum som har stått stängt i hundra år.'},
  {id:'reception', title:'Stadshotellet, receptionen', img:'reception', zone:'hotel', from:'stadshotellet', label:'Receptionen', back:'Ut på gatan', needs:s=>s.night>=6, locked:'Glasdörrarna är låsta. Bakom disken står någon med ryggen mot dig. När du blinkar är det ingen där.'},
  {id:RUM, title:'Stadshotellet, rum 313', img:'rum313', zone:'hotel', from:'reception', label:'Trappan till 313', back:'Ner till receptionen', needs:s=>s.k.nyckel, locked:'Trappan går upp i mörker. Utan nyckel kommer du inte in.'},
  {id:RADIO, title:'Drottninggatan, radiohuset', img:'radio', zone:'hotel', from:'v55_54', label:'Radiohuset', back:'Ut på gatan', needs:s=>s.k.idakom||s.k.sangskriven, locked:'Radiohusets dörr är låst. Över den lyser en röd lampa. Inifrån hörs brus.'}
];
// Väggen i källaren: de som försvann. Inga namn. Bara det som stod i efterlysningarna.
export const WALL = [
  ['1913','urmakare, 41 år'],['1926','telefonist, 19 år'],['1937','tidningsbud, 15 år'],['1944','pojke, 8 år'],
  ['1958','ingenjör vid Statens Järnvägar'],['1971','kvinna, 23 år'],['1979','taxichaufför'],['1987','lärare, 34 år'],
  ['1995','sjuksköterska, nattskift'],['2003','pappa till två'],['2011','student'],['2019','kvinna, radiopratare']];
export const clock = t => { const m = Math.min(59, Math.floor(t/60)); return (t>=NIGHT_LEN?'01':'00')+':'+(t>=NIGHT_LEN?'00':String(m).padStart(2,'0')); };

// Målen i ordning. stage(s) = första som inte är klart. node = vart den blå guiden pekar.
export const STEPS = [
  {id:'figur', goal:'Gå fram till den som står kvar mitt på torget', node:'torget', done:s=>s.k.figur,
   hint:['Alla andra är borta. En står kvar.','Rör vid gestalten mitt på Stora Torget.']},
  {id:'glas', goal:'Följ spåren in på Kungsgatan', node:'kungsgatan', done:s=>s.k.glas,
   hint:['Spåren gick mot Kungsgatan. Busskuren har glas.','Rör vid glaset i busskuren på Kungsgatan.']},
  {id:'staty', goal:'Gå till statyn vid Rådhuset', node:'freds', done:s=>s.k.staty,
   hint:['Statyn vid Rådhuset har vänt på huvudet.','Rör vid statyn vid Rådhuset och välj en fråga.']},
  {id:'hem', goal:'Gå hem till Älvgatan', node:HOME, done:s=>s.k.fonster,
   hint:['Ellen är hemma på Älvgatan. Huset med den gröna skylten.','Gå till Älvgatan och fram till köksfönstret.']},
  {id:'ett', goal:'Klockan börjar slå ett', node:'torget', done:s=>s.night>=2,
   hint:['Timmen tar slut när klockan slår ett.','Vänta, eller gå runt i staden.']},
  {id:'ida', goal:'Lyssna när radion sprakar', node:null, done:s=>s.k.imma,
   hint:['Radion sprakar på samma klockslag varje natt.','Svara när telefonen tjuter, eller vänta en stund.']},
  {id:'imma', goal:'Skriv något i köksfönstrets imma', node:WINDOW, done:s=>s.k.skrev,
   hint:['Rösten sa: det man skriver i imma står kvar när de vaknar.','Gå till köksfönstret på Älvgatan och rör vid imman.']},
  {id:'spegling', goal:'Gå till Klarälven och titta i vattnet', node:'alven', done:s=>s.k.spegling,
   hint:['Rösten sa: älven, efter kvart i ett. Tiden hoppar när du kommer dit.','Gå till Klarälven och rör vid speglingen.']},
  {id:'ett2', goal:'Klockan slår ett', node:'torget', done:s=>s.night>2,
   hint:['Natten tar slut när klockan slår ett.','Vänta, eller gå runt i staden.']},
  // AKT II · De försvunna. Natt 3: kiosken
  {id:'kiosk', goal:'Telefonkiosken på Tingvallagatan ringer 00:42', node:KIOSK, done:s=>s.k.kiosk,
   hint:['Radion sa: kiosken på Tingvallagatan, tjugo i ett.','Gå till telefonkiosken på Tingvallagatan, vid torget, och rör vid telefonen. Tiden hoppar till 00:42.']},
  {id:'marta', goal:'Gå in i Telegrafen', node:TELEGRAF, done:s=>s.k.marta,
   hint:['Samtalet kopplades härifrån.','Gå in i Telegrafen bredvid kiosken och rör vid stolen vid växeln.']},
  {id:'logg', goal:'Läs loggboken', node:TELEGRAF, done:s=>s.k.logg,
   hint:['Någon har skrivit upp varje samtal.','Rör vid loggboken på bordet i Telegrafen.']},
  {id:'fall', goal:'Gå ner i källaren under Stadsbiblioteket', node:FALL, done:s=>s.k.vagg,
   hint:['Den sista raden i loggboken pekade dit.','Gå till Stadsbiblioteket och in genom järndörren. Rör vid väggen.']},
  {id:'ett3', goal:'Klockan börjar slå ett', node:'torget', done:s=>s.night>=4,
   hint:['Det är allt för i natt.','Vänta, eller gå runt i staden.']},
  // Natt 4: det som letar
  {id:'jakt', goal:'Gå till Mitt i City', node:'mall_atrium', done:s=>s.k.jakt,
   hint:['Radion sa: titta inte bort.','Gå in i atriet i Mitt i City och rör vid rulltrapporna. Håll fingret på knappen så länge den syns.']},
  {id:'ett4', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=5,
   hint:['Du såg den. Det räcker för i natt.','Vänta, eller gå runt i staden.']},
  // Natt 5: spåren i snön, och frågan på spegeln
  {id:'g1', goal:'Västra Torggatan, 00:20', node:'vt1', done:s=>s.k.g1,
   hint:['Radion sa: spår i snön, tjugo över tolv.','Gå till Västra Torggatan och rör vid fotspåren.']},
  {id:'g2', goal:'Följ spåren till Biskopsgården, 00:33', node:'biskop', done:s=>s.k.g2,
   hint:['Spåren gick mot Biskopsgården.','Gå till Biskopsgården och rör vid snögubben.']},
  {id:'g3', goal:'Följ spåren till Dalgrensgatan, 00:41', node:'v99_107', done:s=>s.k.g3,
   hint:['Spåren fortsatte söderut.','Gå till Dalgrensgatan, söder om Biskopsgården, och rör vid kälken.']},
  {id:'fraga', goal:'Någon har skrivit på en spegel. Titta i Klarälven', node:'alven', done:s=>s.k.fraga,
   hint:['Ellen skrev att hon har lämnat en fråga på badrumsspegeln. Speglar syns i älven.','Gå till Klarälven och rör vid speglingen.']},
  {id:'sang', goal:'Vad ritade du på källarväggen? Leta bland bilderna i telefonen', node:null, done:s=>s.k.sang,
   hint:['Svaret ligger i telefonen, bland de gamla bilderna.','Öppna telefonen, gå till Bilder och tryck på bilden av väggen.']},
  {id:'ett5', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=6,
   hint:['Skriv svaret i imman i morgon natt.','Vänta, eller gå runt i staden.']},
  // Natt 6: rum 313
  {id:'nyckel', goal:'Gå in på Stadshotellet och ta nyckeln till 313', node:'reception', done:s=>s.k.nyckel,
   hint:['Ett enda fönster på tredje våningen lyser.','Gå in på Stadshotellet och rör vid nyckelfacken bakom disken.']},
  {id:'bertil', goal:'Gå in i rum 313', node:RUM, done:s=>s.k.bertil,
   hint:['Nyckeln går till tredje våningen.','Gå trappan till 313 och rör vid skrivbordet.']},
  {id:'tal', goal:'Vad räknade han fram till? Tidtabellen, stationen 00:44, väggklockan', node:RUM, done:s=>s.k.tal,
   hint:['Tre saker säger samma klockslag: en tidtabell i bibliotekets källare, högtalaren på Järnvägsgatan 00:44 och väggklockan i rummet.','Alla tre säger 00:13. Rör vid skrivbordet och skriv 00.13.']},
  {id:'ett6', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=7,
   hint:['Klockan slår snart ett.','Vänta, eller gå runt i staden.']},
  // Natt 7: spegeln
  {id:'sangimma', goal:'Svara på hennes fråga i köksfönstrets imma', node:WINDOW, done:s=>s.k.sangskriven,
   hint:['Hon frågade vad du ritade på källarväggen. Bilden finns i telefonen.','Gå till köksfönstret och skriv XIII.']},
  {id:'radio', goal:'Rösten sänder från Drottninggatan. Gå dit', node:RADIO, done:s=>s.k.radio,
   hint:['Radion sa: dörren är öppen.','Gå till radiohuset på Drottninggatan och rör vid hörlurarna.']},
  {id:'ansikten', goal:'Fråga statyn hur många den har tagit', node:'freds', done:s=>s.k.q_ansikten,
   hint:['Statyn har räknat.','Gå till statyn vid Rådhuset och fråga hur många.']},
  {id:'ett7', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=8,
   hint:['Klockan slår snart ett.','Vänta, eller gå runt i staden.']},
  // Natt 8: kvinnan på torget
  {id:'tror', goal:'Läste hon det? Titta i Klarälven', node:'alven', done:s=>s.k.tror,
   hint:['Det som händer i den riktiga staden syns i älven.','Gå till Klarälven och rör vid speglingen.']},
  {id:'annika', goal:'Någon står och väntar på torget', node:'torget', done:s=>s.k.annika,
   hint:['Radion varnade för en kvinna på torget.','Gå till Stora Torget och rör vid kvinnan bakom bänken.']},
  {id:'ett8', goal:'Klockan slår ett', node:'torget', done:s=>!!s.k.akt2,
   hint:['Akt II tar slut när klockan slår ett.','Vänta, eller gå runt i staden.']}
];
export function stage(s){ const i = STEPS.findIndex(x=>!x.done(s)); return i<0 ? STEPS.length : i; }

// Statyn svarar på en fråga per natt, med så få ord som möjligt.
export const STATUE = [
  {id:'var', q:'Var är jag?', ask:s=>true, k:'var',
   a:'<em>”Där de andra är.”</em>\n\nSnön runt sockeln har smält i en ring. I ringen ligger saker. En nyckelknippa. Ett par glasögon. En barnvante. Ett armbandsur som har stannat på tolv.\n\nSaker folk hade på sig.'},
  {id:'vem', q:'Vem bar min jacka?', ask:s=>s.k.figur, k:'vem',
   a:'Statyn svarar inte på länge.\n\n<em>”Den som behövde den mer.”</em>'},
  {id:'hem', q:'Hur kommer jag hem?', ask:s=>true, k:'kallas',
   a:'<em>”Ingen har kommit hem.”</em>\n\nEn paus, så lång att snön hinner lägga sig på dina axlar.\n\n<em>”Något har kommit hem.”</em>'},
  {id:'mamma', q:'Ser hon mig?', ask:s=>s.k.fonster, k:'imma',
   a:'<em>”Hon ser det du lämnar efter dig.”</em>\n\nDu andas ut. Andedräkten lägger sig som imma på sockeln. I imman står redan något, skrivet med ett finger för länge sedan. Ett namn du inte kan läsa.'},
  {id:'hur', q:'Hur länge har du stått här?', ask:s=>s.night>=2, k:'1913',
   a:'<em>”Räkna snön.”</em>\n\nNär du tittar ner har du snö upp till anklarna. Det hade du inte nyss.'},
  {id:'ansikten', q:'Hur många har den tagit?', ask:s=>s.k.radio, k:'ansikten', first:true,
   a:'Snön slutar falla runt statyn, flinga för flinga, tills luften står helt still.\n\n<em>”Tolv.”</em>\n\nDu väntar. Den rör inte läpparna.\n\n<em>”Tretton.”</em>'},
  {id:'torn', q:'Vad finns i Domkyrkans torn?', ask:s=>s.k.g3, k:'torn',
   a:'<em>”Gå inte upp innan den sover.”</em>'}
];

// Radion. En röst under bruset, på klockslag (at = sekunder efter midnatt). Den säger aldrig vem den är. fx körs när du har lyssnat.
export const CALLS = {
  n1a:{night:1, at:420, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser personer som har försvunnit från Stora Torget i natt. Antal: <em>[brus]</em>. Allmänheten uppmanas att inte <em>[brus]</em>.\n\nMeddelandet börjar om. Under det, alldeles nära mikrofonen, någon som viskar:\n\n<em>…gå inte hem… inte i natt… den står redan i…</em>\n\nBrus.'},
  n1b:{night:1, at:2700, txt:'Bara brus. Sedan samma viskning, trött nu:\n\n<em>…kvart i ett… det du har sett… det är det enda du får behålla…</em>'},
  n2a:{night:2, at:240, fx:s=>{s.k.imma=1;s.k.ida=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPersoner som har försvunnit från Stora Torget kan ha lämnat meddelanden i imma på fönster. Allmänheten ombeds att inte torka bort dem.\n\nMeddelandet upprepas. Under det, rösten, alldeles nära:\n\n<em>…Robin…</em>\n\nDu har aldrig sagt ditt namn här.\n\n<em>…det står kvar… när de vaknar… skriv till henne…</em>'},
  n2b:{night:2, at:2400, fx:s=>{s.k.alvtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nSpeglingar i Klarälven efter klockan 00.45 ska inte betraktas.\n\nUnder bruset: <em>…titta ändå… den tittar upp…</em>'},
  n3a:{night:3, at:300, fx:s=>{s.k.kiosktips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nTelefonkiosken på Tingvallagatan har varit avstängd sedan december 1926. Den som hör den ringa ombeds att inte svara.\n\nUnder bruset, viskat: <em>…tjugo i ett… svara…</em>'},
  n4a:{night:4, at:120, fx:s=>{s.k.blick=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPersoner som befinner sig i gallerian Mitt i City uppmanas att stå stilla och inte vända bort blicken från det de ser.\n\nUnder bruset, andfått: <em>…den rör sig bara när ingen tittar… inte en sekund…</em>'},
  n5a:{night:5, at:300, fx:s=>{s.k.gtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser en pojke, 8 år, försvunnen från Västra Torggatan den 13 december 1944. Pojken sågs senast i natt, klockan 00.20.\n\nAllmänheten uppmanas att inte följa spår i snön.'},
  n6a:{night:6, at:240, fx:s=>{s.k.rumtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nStatens Järnvägar meddelar att nattåg 313 är försenat sedan den 13 december 1958. Resenärer ombeds att stå stilla.\n\nUnder bruset: <em>…313… ditt hotell… han räknar fortfarande…</em>'},
  n7a:{night:7, at:180, fx:s=>{s.k.idakom=1;},
   txt:'Inget utrop i natt. Inget brus. Bara rösten, klar och nära, som om den stod bakom dig:\n\n<em>Drottninggatan. Radiohuset. Dörren är öppen.</em>\n\n<em>Kom innan jag ändrar mig.</em>'},
  n8a:{night:8, at:300,
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nEn kvinna, 23 år, efterlyst sedan december 1971, har setts på Stora Torget i natt. Allmänheten uppmanas att inte tala med henne.\n\nHon kommer att be er räkna.'}
};

// Meddelanden från den riktiga staden. Ellen skriver till Robins telefon, som den andra har i fickan.
export const FEED = [
  {id:'m1a', night:1, at:720, from:'Ellen', txt:s=>s.k.svar==='nyckel'
    ?'Du sa att du hade nyckel. Du kom in utan att låsa upp. Nu står du i hallen med skorna på och tittar på mig. Robin?'
    :'Du kom hem nyss. Du står i hallen med skorna på. Du har inte tänt lampan. Robin? Säg något.'},
  {id:'m1b', night:1, at:1800, from:'Ellen', txt:()=>'Det har gått en halvtimme. Du står kvar. Jag lade en filt över dina axlar. Den är kall nu, fast den har legat på dig hela tiden.'},
  {id:'m1c', night:1, at:3000, from:'Okänt nummer', txt:()=>'Skorna står i hallen nu. Godnatt.'},
  {id:'m2a', night:2, at:900, from:'Ellen', txt:()=>'Du åt frukost. Du tuggade länge och noga, som någon som har läst om hur man gör.'},
  {id:'m2b', night:2, at:2100, from:'Ellen', txt:()=>'Du står bakom mig medan jag skriver det här. Jag vågar inte vända mig om. Om det är du som läser: vem står i min hall?'},
  {id:'m2c', night:2, at:3100, from:'Robin', txt:()=>'Jag har tagit av mig skorna nu.'},
  {id:'m3c', night:3, at:3200, from:'Robin', txt:()=>'Hon sover. Jag står vid sängen. Ska jag väcka henne?'},
  {id:'m5b', night:5, at:1500, from:'Okänt nummer', txt:()=>'Han har hittat dig. Nu är det du som gömmer dig.'},
  {id:'m7b', night:7, at:3100, from:'Robin', txt:()=>'Jag har lärt mig hennes röst nu.'},
  {id:'m3a', night:3, at:600, from:'Ellen', txt:s=>(s.imma&&s.imma[2]?'Det stod '+s.imma[2]+' på fönstret. Jag torkade bort det. I morse stod det där igen. ':'')+'Hotellet ringde. Du har varit på jobbet hela dagen. Ingen där tycker att något är fel. Det är det som skrämmer mig.'},
  {id:'m3b', night:3, at:2400, from:'Ellen', txt:()=>'Jag tog fram de gamla fotoalbumen. Du bläddrade i dem i en timme. Sedan lade du tillbaka dem i en annan ordning. Efter årtal. Det första albumet börjar 1913. Vi har aldrig haft något album från 1913.'},
  {id:'m4a', night:4, at:1500, from:'Ellen', txt:()=>'Du har slutat blinka när du tror att jag inte ser.'},
  {id:'m4b', night:4, at:3300, from:'Ellen', txt:()=>'Du har lärt dig le. Det är värre.'},
  {id:'m5a', night:5, at:420, from:'Ellen', txt:()=>'Jag har skrivit en fråga på badrumsspegeln. Bara den riktiga Robin vet svaret. Den andra har stått och läst den i en timme utan att röra sig.'},
  {id:'m6a', night:6, at:900, from:'Ellen', txt:()=>'Jag hittade en efterlysning bland min fars papper. 1958. Han kom hem samma natt, står det. Han sov aldrig igen. Jag minns att han aldrig blundade.'},
  {id:'m6b', night:6, at:2700, from:'Okänt nummer', txt:()=>'Hon letar i lådor nu. Det är onödigt.'},
  {id:'m7a', night:7, at:2000, from:'Ellen', txt:()=>'Grannen frågade vem som står i vårt fönster om nätterna. Jag sa att det är du. Hon sa att det inte är ditt fönster den står i. Det är hennes.'},
  {id:'m8a', night:8, at:180, from:'Ellen', txt:s=>s.k.sangskriven?'XIII. Det stod på fönstret i morse. Du ritade den på källarväggen när du var sex, varje kväll i ett år. Jag målade över den. Du sa att den hade slutat titta på dig. Jag tror dig nu. Jag är rädd.':'Fönstret var tomt i morse. Jag står där ändå varje morgon.'},
  {id:'m8b', night:8, at:2400, from:'Ellen', txt:s=>s.k.sangskriven?'Den vet att jag vet. Den står utanför sovrummet på nätterna nu. Den andas inte. Skynda dig.':'Den har börjat säga mitt namn när jag sover.'}
];

// Kortet när en natt tar slut, och kortet när nästa börjar. Varje natt är något på torget värre.
export const NIGHT_END = {
  1:'Klockan slår ett.\n\nEtt enda slag. Staden släcks, fönster för fönster, som om någon gick genom gatorna och vred om strömbrytarna.\n\nDet sista du hör är en dörr som stängs, långt bort. Hemma.',
  2:'Klockan slår ett.\n\nDen här gången ser du det. Staden slocknar inte. Den vänds bort, som ett ansikte.',
  3:'Klockan slår ett.\n\nI mörkret ringer en telefon. Den ringer kvar länge efter att allt annat har tystnat.',
  4:'Klockan slår ett.\n\nDu blundar inte förrän allt är svart. Och inte då heller.',
  5:'Klockan slår ett.\n\nNågonstans räknar en barnröst. Den kommer till tretton. Sedan börjar den om.',
  6:'Klockan slår ett.\n\nPå tredje våningen släcks en lampa för första gången på mycket länge.',
  7:'Klockan slår ett.\n\nI den riktiga staden är det snart morgon. Någon går fram till ett köksfönster. Någon annan står kvar i hallen och väntar.',
  8:'Klockan slår ett.\n\nKvinnan på torget räknar fortfarande när allt slocknar. Du hör henne komma till tretton.'
};
export const CAUGHT_END = 'Du blinkar.\n\nDet är allt som behövs.\n\nDen står alldeles framför dig. Där ansiktet borde vara finns bara en yta, och i ytan ser du dig själv, på bänken, med slutna ögon.\n\nDen lutar sig fram och viskar med din röst: <em>Inte än.</em>\n\nAllt blir svart. Klockan slår ett, fast det är för tidigt.';
export const NIGHT_INTRO = {
  2:'Du vaknar på bänken. Kinden är kall mot träet.\n\nKaffet ångar. Samma kopp. Samma snö. Tretton slag.\n\nMen barnvagnen står närmare bänken än i går. Och i snön framför dina fötter har någon skrivit med ett finger: <em>2</em>.\n\n<span class="help">Natt 2 av 13. Allt har börjat om, men det du har förstått finns kvar. Anteckningarna i telefonen är dina.</span>',
  3:'<b>AKT II · DE FÖRSVUNNA</b>\n\nDu vaknar på bänken. Tretton slag.\n\nI natt står det två kaffekoppar på bänken. Båda ångar. Du har bara köpt en.\n\nLångt bort ringer en telefon. Inte en mobil. En gammal klocka av metall.\n\n<span class="help">Natt 3 av 13.</span>',
  4:'Du vaknar på bänken.\n\nBänken står inte där den brukar. Den har flyttats en meter, med dig på. Runt den går fotspår i snön, i en tät ring, varv på varv, som om någon har gått runt dig hela natten och tittat.\n\n<span class="help">Natt 4 av 13.</span>',
  5:'Du vaknar på bänken.\n\nPå bänken bredvid dig ligger en barnvante. Den är stel av is. Mönstret har frusit bort.\n\nNågonstans räknar en barnröst. Den har kommit till tio. Den börjar om.\n\n<span class="help">Natt 5 av 13.</span>',
  6:'Du vaknar på bänken.\n\nPå andra sidan torget ligger Stadshotellet. Ditt hotell. Alla fönster är mörka utom ett, på tredje våningen.\n\nDet har lyst där varje natt. Du har bara inte sett det förut.\n\n<span class="help">Natt 6 av 13.</span>',
  7:'Du vaknar på bänken.\n\nI snön framför dig har någon skrivit, med ett finger: <em>7</em>. Det är din handstil.\n\n<span class="help">Natt 7 av 13. Halva vägen.</span>',
  8:'Du vaknar på bänken.\n\nDu är inte ensam. Någon står i snön bakom bänken och tittar på dig. Hon har stått där länge. Snön ligger tjock på hennes axlar.\n\n<span class="help">Natt 8 av 13.</span>'
};

// Prologen: Stadshotellet 23.58.
export const PROLOGUE = {
  start:'Stadshotellet, klockan 23.58.\n\nDen sista timmen av passet. Lobbyn är tom. Hälften av lamporna är släckta, och kaffet på disken är fortfarande varmt.\n\nI gästboken har någon skrivit på kvällens sista rad. Handstilen är din. Du minns inte att du skrev den.\n\nTelefonen surrar i fickan.',
  sms:'Kommer du hem efter passet? Jag kan inte sova. Huset låter konstigt i natt.',
  replies:[['ett','Jag kommer vid ett. Sov nu.'],['nyckel','Lägg dig. Jag har nyckel.'],['konstigt','Vad låter konstigt?']],
  after:{ett:'Hon svarar direkt: ”Okej. Väck mig när du kommer.”',nyckel:'Hon svarar direkt: ”Okej. Jag låter lampan i hallen vara tänd.”',konstigt:'Hon svarar efter en lång stund: ”Som om någon står i hallen och väntar. Det är säkert ingenting.”'},
  out:'Du tar kaffet och jackan och går ut. Stora Torget är fullt av folk: skratt, en bilradio, någon som springer efter en buss, en barnvagn som skumpar över snön.\n\nDu sätter dig på en bänk. Kaffet ångar.\n\nKlockan blir tolv. Alla klockor i stan börjar slå på en gång. Folk stannar. Någon räknar högt.\n\n<span class="help">Räkna slagen: tryck en gång för varje slag.</span>'
};
export const wakeText = n => 'Du vaknar på bänken. Kinden är kall mot träet.\n\n'+
  (n>=13?'Du räknade varje slag. <em>Tretton.</em>':n>0?'Du tappade räkningen vid '+n+'. Något räknade vidare åt dig. <em>Tretton.</em>':'Du försökte låta bli. Men du räknade i huvudet. Alla gör det. <em>Tretton.</em>')+
  '\n\nTorget är tomt. Inte övergivet. Tomt mitt i en rörelse: barnvagnen gungar fortfarande, en cigarett glöder i snön, under en bänk ringer en mobil som ingen svarar i.\n\nAlla som var här är borta.\n\nMitt på torget står någon kvar. Helt stilla. Den har din jacka.\n\n<span class="help">Gå med pilarna i bilden eller W A S D. Rör vid det som lyser. Klockan går bara när du går.</span>';

// Slutet på akt II.
export const actEnd = s => {
  if(!s.k.akt2) return actEnd1(s);
  const tror = s.k.sangskriven
    ? 'Morgonen efter står en enda rad i Ellens flöde:<br><br><em>”Det som står i min hall är inte mitt barn.”</em><br><br>En timme senare är inlägget borttaget. Ingen vet vem som tog bort det.'
    : 'Morgonen efter står Ellen vid köksfönstret igen. Det är tomt. Bakom henne, i hallen, står någon och ler.';
  const annika = s.k.annika_val==='lyssna'
    ? 'Du lyssnade på kvinnan på torget till slutet. Nu vet du vad vägen hem kostar, och vem den skulle kosta.'
    : 'Du gick från kvinnan på torget innan hon var klar. Hon började räkna bakom dig.';
  return tror+'<br><br>'+annika+'<br><br>I Domkyrkans torn tickar något, för långsamt för att vara ett ur.<br><br>Fem nätter kvar.';
};
const actEnd1 = s => {
  const w = (s.imma&&s.imma[2])||'';
  const morgon = w
    ? `Morgonen efter skriver Ellen i sitt flöde:<br><br><em>”Det stod ${w.toUpperCase()} på köksfönstret i morse. I imman, på utsidan. Robin stod bakom mig när jag läste det. Hen log inte.”</em>`
    : 'Morgonen efter är köksfönstret tomt. Ellen står länge och tittar på det ändå.';
  return morgon+'<br><br>Någonstans i mellantimmen sitter du på en bänk och väntar på att klockan ska slå tretton igen.';
};

// Platserna. when(s) = om punkten syns. s.f gäller bara den här natten, s.k följer med.
// api: say(text, efter), ask(text, svar, rätt, fel), choose(text, val), reveal(ms), mirror(bild, ms), note(text), sfx(ljud), big(slag), waitTo(t), stare({win,lose}), caught()
// Anteckningarna (a.note) är Robins egna, i jagform.
const STAT = (s,a) => {
  // en fråga per natt, men frågan som berättelsen behöver (first) går alltid att ställa
  let opts = STATUE.filter(o=>o.ask(s)&&!s.k['q_'+o.id]);
  if(s.f.frågat){opts=opts.filter(o=>o.first);if(!opts.length) return a.say('Statyn står stilla, med ansiktet mot dig. Den har svarat för i natt.');}
  if(opts.some(o=>o.first)) opts = opts.filter(o=>o.first).concat(opts.filter(o=>!o.first));
  if(!opts.length) return a.say('Statyn ser på dig. Den har inget mer att säga. Inte än.');
  a.choose('Statyn har vänt på huvudet. Det gjorde den inte nyss.\n\nLäpparna rör sig inte, men du hör den ändå, inifrån stenen:\n\n<em>”En.”</em>',
    opts.map(o=>[o.q,()=>{s.f.frågat=1;s.k['q_'+o.id]=1;s.k[o.k]=1;s.k.staty=1;a.sfx('steps');a.note('Jag frågade statyn: '+o.q);a.say(o.a);}]));
};
// Ingen väntan: kommer du för tidigt hoppar tiden fram till händelsen. Den tiden är förlorad i natt.
const EARLY = (s,a,t) => { if(s.t<t) a.jump(t); return false; };
const ANNIKA = (s,a) => {
  a.sfx('glitch');a.mirror('annika',3000);
  a.say('Snön på hennes axlar har frusit till is. Hon har stått här i många nätter.\n\n<!--rv-->När du kommer närmare ser du inte hennes ansikte. Gatlyktan står bakom henne. Men du hör att hon ler.\n\n<em>”Du är den trettonde.”</em>',
    ()=>a.choose('<em>”Det finns en väg tillbaka. Någon annan räknar i stället.”</em>\n\nHon nickar mot Älvgatan.',
      [['Lyssna klart',()=>{s.k.annika=1;s.k.annika_val='lyssna';a.note('Kvinnan på torget: någon annan kan räkna i mitt ställe. Hon nickade mot Älvgatan');
          a.say('<em>”Skriv till henne i imman. Be henne sitta på bänken vid midnatt. Hon kommer. De kommer alltid.”</em>\n\n<em>”Hon räknar. Du vaknar i din säng.”</em>\n\nHon vänder sig mot Rådhuset och börjar räkna, högt och långsamt.\n\n<em>Ett. Två. Tre.</em>\n\nDu går. Hon räknar fortfarande när du svänger runt hörnet. Rösten låter som Ellens.');}],
       ['Gå därifrån',()=>{s.k.annika=1;s.k.annika_val='ga';a.note('Kvinnan på torget ville att någon annan skulle räkna i mitt ställe. Jag gick.');
          a.say('Du vänder dig om och går.\n\nHon ropar inte efter dig. Hon börjar räkna, högt och långsamt, bakom din rygg.\n\n<em>Ett. Två. Tre.</em>\n\nVid varje siffra låter rösten lite mer som din.');}]]));
};
const ACT2_SPOTS = {
  // Natt 3 · Kiosken
  [KIOSK]: [
    {id:'telefon', x:0.26, y:0.48, label:'Telefonen', key:true, when:s=>s.night>=3&&!s.k.kiosk,
      act:(s,a)=>{ if(EARLY(s,a,2520,'Telefonkiosken är tyst. Luren hänger och dinglar i sladden. Den svänger lite, fast det är vindstilla.\n\nIn mot kioskdörren går färska fotspår. Inga går därifrån.')) return;
        a.sfx('vma');s.k.kiosk=1;a.note('Kiosken ringde 00:42. Ett barn räknade i luren. Det var min röst');
        a.say('Klockan i kiosken ringer. Ett hårt, gammalt metallljud som skär genom snön.\n\nDu lyfter luren. Den är iskall.\n\nFörst brus. Sedan ett barn som räknar, långsamt och noga, som när man leker kurragömma.\n\n<em>…elva… tolv… tretton.</em>\n\nRösten är din. Från när du var liten.\n\nDet klickar. En annan röst, vuxen och sliten, läser från ett papper: <em>”Försvunnen. Försvunnen. Försvunnen.”</em> Den gör en paus. <em>”Nästa.”</em>\n\nLinjen dör. Genom kioskens glas ser du att det har tänts ljus i Telegrafen bredvid.');}},
    {id:'lapp', x:0.3, y:0.62, label:'Lappen', when:s=>s.night>=3,
      act:(s,a)=>{s.k.lapp=1;a.note('Lapp på kiosken: telefonist, 19 år, försvann härifrån 1926');
        a.say('En efterlysning, tejpad på kioskens glas. Pappret är gult men tejpen är ny.\n\n<em>FÖRSVUNNEN. Telefonist vid Telegrafen, 19 år. Sågs senast i denna kiosk natten till den 13 december 1926. Hon hade just ringt hem.</em>\n\nFotot är bortskrapat. Någon har skrapat länge.');}}
  ],
  [TELEGRAF]: [
    {id:'marta', x:0.49, y:0.52, label:'Stolen', key:true, when:s=>!s.k.marta,
      act:(s,a)=>{s.k.marta=1;a.sfx('static');a.note('Telegrafen: någon satt vid växeln. Stolen var varm');
        a.say('Någon sitter vid växeln längst bort i salen, med ryggen mot dig. Rak i ryggen. Huvudet lite på sned, som när man lyssnar i en lur.\n\nDu går närmare. Golvet knarrar inte.\n\n<!--rv-->När du är framme är stolen tom. Sitsen är varm. Hörlurarna gungar fortfarande på sin krok.\n\nEn enda lampa på växeln lyser. Under den sitter en propp i ett hål. Linjen är öppen. Någon lyssnar fortfarande.');a.mirror('telegraf_tom',1800);}},
    {id:'loggbok', x:0.41, y:0.62, label:'Loggboken', key:true, when:s=>s.k.marta&&!s.k.logg,
      act:(s,a)=>{s.k.logg=1;s.k.fallvagg=1;a.sfx('tick');a.note('Loggboken: samtal från Älvgatan till kiosken, varje natt 00:42 sedan 1999. Sista raden: Källaren under biblioteket');
        a.say('Loggboken ligger uppslagen. Prydlig, lutande handstil. Ett samtal per rad.\n\n<em>00.42 · Älvgatan → kiosken Tingvallagatan</em>\n<em>00.42 · Älvgatan → kiosken Tingvallagatan</em>\n<em>00.42 · Älvgatan → kiosken Tingvallagatan</em>\n\nDu bläddrar bakåt. Samma rad, natt efter natt. Den första är från december 1999.\n\nDu bodde på Älvgatan 1999. Du var sex år.\n\nLängst ner på sidan är bläcket fortfarande blankt:\n\n<em>00.42 · nästa · Källaren under biblioteket</em>');}}
  ],
  [FALL]: [
    {id:'vaggen', x:0.5, y:0.44, label:'Väggen', key:true,
      act:(s,a)=>{const first=!s.k.vagg;s.k.vagg=1;if(first)a.note('Källaren: tolv försvunna, 1913 till 2019. En rad är bortskrapad, 1999. Längst ut satt ett foto av mig');a.sfx('glitch');
        a.say('Efterlysningar. Tidningsurklipp. Från gulnat papper till en utskrift från i fjol. Inga namn går att läsa. Bara det som stod under bilderna:\n\n'+WALL.map(([y,n])=>'<em>'+y+'</em> · '+n).join('\n')+'\n\nMellan 1995 och 2003 har någon skrapat bort en rad. Bara årtalet syns: <em>1999</em>.\n\nLängst ut sitter en nål med ett foto, vänt mot väggen. Du vänder på det.\n\nDet är du. På bänken på torget. Med slutna ögon. Taget bakifrån, alldeles nära, i natt.');}},
    {id:'tidtabell', x:0.78, y:0.46, label:'Tidtabellen', when:s=>s.k.bertil,
      act:(s,a)=>{s.k.tidtabell=1;a.note('Tidtabell 1958: nattåg 313 avgår 00.13. Ankomst saknas');
        a.say('En gammal tidtabell från Statens Järnvägar, vintern 1958, nålad längst ut på väggen. Någon har ringat in en enda rad.\n\n<em>Nattåg 313 · Karlstad C · avgår 00.13 · ankomst —</em>\n\nAnkomsttiden är tom.');}},
    {id:'stol', x:0.64, y:0.74, label:'Stolen',
      act:(s,a)=>a.say('En pinnstol framför väggen. Sitsen är blankt nött.\n\nNågon har suttit här och läst. Länge. Varje natt.')}
  ],
  // Natt 4 · Det som letar
  mall_atrium: [
    {id:'rulltrappa', x:0.42, y:0.52, label:'Rulltrapporna', key:true, when:s=>s.night>=4&&s.k.vagg&&!s.k.jakt,
      act:(s,a)=>{a.sfx('glitch');a.mirror('mall_timmen',2600);
        a.say('Rulltrapporna stannar. Ljudet tar slut så plötsligt att det gör ont i öronen.\n\nMusiken i högtalarna börjar spela baklänges.\n\n<!--rv-->Längst ner i atriet, bakom en pelare, står något. För lång. För smal. Där ansiktet borde vara är det blekt och suddigt, som om det inte hade bestämt sig.\n\nDet har inte rört sig. Du har inte tittat bort.\n\n<span class="help">Håll fingret på knappen. Släpp inte.</span>',
          ()=>a.stare({win:()=>{s.k.jakt=1;a.note('Mitt i City: något stod bakom pelaren. Jag tittade inte bort');a.mirror('mall_atrium',1800);
              a.say('Ögonen svider. Tårarna rinner. Du blinkar inte.\n\nTill slut är det den som vänder bort ansiktet.\n\n<!--rv-->Den är borta. Rulltrapporna går igen. Musiken spelar framlänges.\n\nDär den stod går våta fotspår över golvet. Bara fötter. Alldeles för långa. De går till hissen. Hissen åker uppåt, fast huset bara har två våningar.\n\nDisplayen stannar på <em>13</em>.');},
            lose:()=>a.caught()}));}}
  ],
  // Natt 5 · Spåren i snön
  vt1: [
    {id:'spar', x:.55, y:.70, label:'Fotspåren', key:true, when:s=>s.night>=5&&!s.k.g1,
      act:(s,a)=>{ if(EARLY(s,a,1200,'Gatan är tom. Snön är orörd.\n\nRadion sa: tjugo över tolv.')) return;
        s.k.g1=1;a.note('Västra Torggatan 00:20: små spår och en kälke. En röst sa: snögubben');
        if(s.t>=1980) return a.say('Små fotspår går tvärs över gatan, och två smala spår efter en kälke. De är redan på väg att snöa igen.\n\nLångt bort, mellan husen, en barnröst: <em>”Snögubben.”</em>');
        a.sfx('glitch');a.mirror('gosta',2200);
        a.say('Först ljudet. Medar mot is, och ett barn som räknar högt, utan att andas mellan siffrorna.\n\n<!--rv-->Långt bort i dimman korsar något litet gatan med en kälke efter sig. Det springer, men det rör inte armarna.\n\nRäkningen tystnar. En barnröst alldeles bakom dig, fast där finns ingen:\n\n<em>”Nu är det du.”</em>\n\nSpåren i snön framför dig är färska. De går mot Biskopsgården.');}}
  ],
  biskop: [
    {id:'snogubbe', x:0.445, y:0.62, label:'Snögubben', key:true, when:s=>s.k.g1&&!s.k.g2,
      act:(s,a)=>{ if(EARLY(s,a,1980,'Snögubben står vid staketet med ansiktet mot huset. Spåren slutar här.\n\nInte än.')) return;
        s.k.g2=1;a.sfx('whisper');a.note('Biskopsgården 00:33: snögubben hade vänt sig. Spåren fortsatte söderut, mot Dalgrensgatan');
        a.say('Snögubben har vänt sig. Den stod med ansiktet mot huset nyss. Nu står den mot dig.\n\nBakom den andas någon, kort och snabbt. Ingen skrattar.\n\nEn vante ligger i snön, stel av is, så gammal att mönstret har frusit bort.\n\nNär du tittar upp går spåren vidare, söderut, mot Dalgrensgatan. Stegen är längre nu. Som om den som gick växte under tiden.');}}
  ],
  v99_107: [
    {id:'pulka', x:0.28, y:0.82, label:'Kälken', key:true, when:s=>s.k.g2&&!s.k.g3,
      act:(s,a)=>{ if(EARLY(s,a,2460,'Gatan är tom. Inga spår. Du är först.\n\nOm du väntar här kommer det.')) return;
        s.k.g3=1;s.k.gosta=1;a.sfx('glitch');a.mirror('pulka',2400);a.note('Dalgrensgatan 00:41: kälken. Under den min teckning, klockan med tretton streck. Spåren vände mot Domkyrkan');
        a.say('Ingenting. Bara gatan och snön som faller.\n\n<!--rv-->Sedan står kälken där, mitt på trottoaren, som om den alltid hade stått där. Små fotspår går ut på gatan och slutar mitt i.\n\nUnder kälken har snön smält i en ring. På asfalten, ritat med krita: en klocka med tretton streck. Bredvid den, en lång figur utan ansikte.\n\nDu har sett den teckningen förut. Du ritade den.\n\nNär du tittar upp har spåren på gatan vänt. Nu går de mot Domkyrkan.');}}
  ],
  // Natt 6 · Rum 313
  reception: [
    {id:'nyckel', x:.08, y:.36, label:'Nyckelfacken', key:true, when:s=>s.night>=6&&!s.k.nyckel,
      act:(s,a)=>{s.k.nyckel=1;a.sfx('tick');a.note('Receptionen: nyckeln till 313 var varm. Gästboken: Ek, inget väckningssamtal');
        a.say('Din egen reception. Din kaffekopp på disken, din penna, ditt namn på skiftschemat.\n\nNyckeln till 313 hänger ensam på sin krok. Brickan är varm, som om någon nyss hade hållit i den.\n\nI gästboken, på dagens datum, med din handstil: <em>313 · Ek · inget väckningssamtal.</em>');}},
    {id:'klocka', x:0.37, y:0.75, label:'Ringklockan',
      act:(s,a)=>a.say('Du trycker på ringklockan på disken. Den ringer inte.\n\nEn sekund senare ringer den någonstans ovanför dig, på tredje våningen.')}
  ],
  [RUM]: [
    {id:'bertil', x:0.52, y:0.55, label:'Skrivbordet', key:true, when:s=>!s.k.tal,
      act:(s,a)=>{
        if(!s.k.bertil){s.k.bertil=1;a.note('Rum 313: någon satt vid skrivbordet. När jag kom in var stolen tom och glasögonen immiga');
          return a.say('Genom dörrspringan såg du någon vid skrivbordet. Grå kostym. Ryggen mot dig.\n\nNär du kliver in är stolen tom. Kavajen hänger kvar över ryggstödet. Glasögonen ligger på papperen, och glasen är immiga, som av andedräkt.\n\nSkrivbordet är täckt av uträkningar, tidtabeller, tal på tal. Alla kolumner slutar i samma tomma ruta längst ner, som om svaret fattas.\n\nPennan ligger bredvid.');}
        a.ask('Glasögonen har immat igen. Den tomma rutan väntar.\n\nTidtabellen i källaren. Högtalaren vid stationen. Klockan på väggen.',
          ['0013','013','13','tretton','trettonövertolv','nollnolltretton','tolvochtretton','001300'],
          ()=>{s.k.tal=1;s.k.kopior=1;a.sfx('tick');a.note('Jag skrev 00.13 i rutan. Väggklockan började gå. Någon andades ut bakom mig');
            a.say('Du skriver: <em>00.13</em>.\n\nVäggklockan börjar gå. Sekundvisaren hoppar fram, en gång, två.\n\nBakom dig, i dörröppningen, hörs ett andetag. Långt och darrigt. Som någon som har hållit andan i sextio år och äntligen släpper ut den.\n\nDu vänder dig om. Korridoren är tom.\n\nNär du tittar tillbaka mot skrivbordet är dammet på det tjockt och orört, som om ingen har suttit här på sextio år.');},
          ['Ingenting händer. Glasögonen immar igen.','Tre saker säger samma klockslag. Väggklockan har stått still länge.','Tretton minuter över tolv.']);}},
    {id:'vaggklocka', x:0.47, y:0.2, label:'Väggklockan',
      act:(s,a)=>{s.k.klocka=1;a.note('Väggklockan i 313 har stannat på 00.13');a.say('En stor rund klocka på väggen. Visarna står still. Tretton minuter över tolv.\n\nSekundvisaren darrar, som om den försökte gå vidare men inte fick.');}}
  ],
  v87_154: [
    {id:'hogtalare', x:.50, y:.35, label:'Högtalaren', when:s=>s.k.bertil&&!s.k.utrop,
      act:(s,a)=>{ if(EARLY(s,a,2640,'En gammal högtalare på en stolpe, vänd mot stationen. Den är tyst. Snön på den är orörd.')) return;
        s.k.utrop=1;a.sfx('vma');a.note('Järnvägsgatan 00:44: ”Nattåg 313 avgår klockan noll noll tretton”');
        a.say('Högtalaren knastrar. En mansröst, lugn och sliten, som från en gammal skiva:\n\n<em>”Nattåg trehundratretton avgår från spår ett klockan noll noll tretton. Resenärerna ombeds stå stilla.”</em>\n\n<em>”Stå stilla.”</em>\n\nDu märker att du står helt stilla. Du har inte bestämt det själv.');}}
  ],
  // Natt 7 · Rösten
  [RADIO]: [
    {id:'ida', x:0.45, y:0.76, label:'Hörlurarna', key:true, when:s=>!s.k.radio,
      act:(s,a)=>{s.k.radio=1;a.sfx('static');a.note('Radiohuset: tomt. Rösten kom ur hörlurarna. ”Det är inte en person. Det har varit alla.”');
        a.say('Studion är tom. Röd lampa. Stolen framför mikrofonen är vänd mot dörren, som om någon just har rest sig för att se vem som kom.\n\nHörlurarna ligger på bordet. Ur dem hörs rösten från radion, lågt och oavbrutet, fast ingen sitter här.\n\nBredvid ligger en lista. Årtal, ett under ett annat. Det sista är <em>2019</em>. Under det har någon redan skrivit nästa rad. Det är ditt efternamn.\n\nDu lyfter hörlurarna mot örat. Rösten slutar mitt i en mening. Sedan, alldeles tydligt, som om den vände sig mot dig:\n\n<em>”Det är inte en person. Det har varit alla.”</em>');}}
  ]
};

// Kusliga händelser i staden som aldrig förklaras. De dyker upp från en viss natt och ändras lite varje natt.
const STRANGE = [
  {id:'baklanges', node:'kung_ost', from:1, label:'Mannen', x:.5, y:.6,
   txt:s=>'En man i hatt går baklänges längs Kungsgatan. Fotspåren uppstår framför honom, inte bakom. När han passerar lyfter han på hatten utan att se på dig.'+(s.night>1?'\n\nHan är närmare torget än i går natt. '+(s.night-1)+' kvarter närmare.':'')},
  {id:'bilen', node:'bro_mitt', from:1, label:'Bilen', x:.5, y:.62,
   txt:s=>'En bil står mitt på bron med motorn igång. Snö på taket, men inga spår runt den. Ingen inuti. Förarsätet är varmt.\n\nRadion står på. Det är ett utrop om natt '+(s.night+1)+'. Det har inte hänt än.'},
  {id:'repet', node:'dom_port', from:2, label:'Dörren', x:.5, y:.6,
   txt:()=>'Genom springan i porten ser du klockrepet inne i tornet. Det gungar, fast ingen drar i det.\n\nNågot tungt går uppför trappan där inne. Tretton steg. Sedan tystnad.'},
  {id:'snoanglar', node:'park1', from:2, label:'Snöänglarna', x:.5, y:.68,
   txt:s=>'Snöänglar i en rak rad över gräsmattan. Du räknar dem. '+Math.max(1,15-s.night)+'.\n\nDen sista är färsk. Den är precis lika lång som du.'},
  {id:'fonstret', node:'residenset', from:3, label:'Fönstret', x:.5, y:.4,
   txt:s=>'I ett fönster på övervåningen står någon och håller upp ett papper mot glaset. En siffra, skriven med stora streck: <em>'+(13-s.night)+'</em>.\n\nNär du blinkar är fönstret mörkt.'},
  {id:'visslingen', node:'torg_ost', from:3, label:'Visslingen', x:.5, y:.6,
   txt:()=>'Någon visslar fyra toner bakom dig. Samma fyra, om och om igen.\n\nDu vänder dig om. Nu kommer visslingen framifrån.'},
  {id:'monter', node:'museum', from:3, label:'Montern', x:.5, y:.6,
   txt:s=>'Genom museets fönster syns en ny monter. <em>Föremål återfunna efter natten 1913.</em> Ett fickur med tretton timmar. En nyckelknippa. Ett par barnvantar.\n\n'+(s.night>=5?'I natt ligger det en sak till i montern. Din kaffekopp från Stadshotellet.':'Det finns plats för en sak till.')},
  {id:'kören', node:'operan', from:4, label:'Kören', x:.5, y:.6,
   txt:()=>'Genom operans dörrar hörs en kör som håller samma ton, utan att andas.\n\nAlla sångare står vända mot väggen. En av dem står vänd mot dig.'},
  {id:'isen', node:'udden', from:4, label:'Isen', x:.5, y:.7,
   txt:()=>'Under isen, alldeles under ytan, ansikten. Slutna ögon. Tryckta mot isen underifrån, som mot en ruta.\n\nNär du sätter dig på huk öppnar ett av dem ögonen. Du nästan känner igen det.'},
  {id:'hunden', node:'strand', from:5, label:'Hunden', x:.5, y:.66,
   txt:()=>'En hund står på promenaden och tittar på dig. Den har ingen skugga, fast gatlyktan står alldeles bakom den.\n\nDen följer efter dig några steg. Sedan sätter den sig och stirrar ut över älven, mot något du inte ser.'},
  {id:'vagnen', node:'mall_ute', from:5, label:'Barnvagnen', x:.5, y:.66,
   txt:s=>'Barnvagnen står kvar vid dörren. Filten är vikt på ett nytt sätt i natt.\n\nI kudden finns en grop, som efter ett litet huvud. Den är fortfarande varm.'},
  {id:'samtalet', node:'kung_vast', from:6, label:'Skyltfönstret', x:.5, y:.62,
   txt:()=>'I ett skyltfönster ligger en rad telefoner. Alla skärmar tänds samtidigt.\n\n<em>Inkommande samtal.</em> Numret är ditt.'}
];
const STRANGE_SPOTS = {};
for(const e of STRANGE){
  (STRANGE_SPOTS[e.node] = STRANGE_SPOTS[e.node] || []).push({id:'x_'+e.id, x:e.x, y:e.y, label:e.label, when:s=>s.night>=e.from&&!s.f['x_'+e.id],
    act:(s,a)=>{s.f['x_'+e.id]=1;s.k['x_'+e.id]=(s.k['x_'+e.id]||0)+1;a.sfx('whisper');const t=e.txt(s);a.note(t.replace(/<[^>]+>/g,'').split('\n')[0]);a.say(t);}});
}

export const SPOTS = {
  torget: [
    {id:'figur', x:.504, y:.565, label:'Gestalten', key:true, when:s=>!s.f.torgetB,
      act:(s,a)=>{a.sfx('glitch');a.reveal();s.f.torgetB=1;const first=!s.k.figur;s.k.figur=1;a.note(first?'Den bar min jacka. Spåren var mina. De gick mot Kungsgatan':'Den stod där igen, närmare bänken än i går');
        a.say(first
          ?'Den står med ryggen mot dig. Din jacka. Din halsduk, med hålet som aldrig blev lagat. Den står som du står, med vikten på vänster fot.\n\nDu säger något. Den vänder sig inte om.\n\n<!--rv-->Du blinkar.\n\nDen är borta. Fotspåren i snön går mot Kungsgatan. Du ställer din fot bredvid ett av dem.\n\nSamma storlek. Samma slitna klack.'
          :'Den står där igen. Lite närmare bänken än i går natt.\n\n<!--rv-->Du blinkar. Den är borta. Spåren går mot Kungsgatan, som förra natten. Men i natt går ett av dem baklänges.');}},
    {id:'bank', x:.30, y:.69, label:'Bänken',
      act:(s,a)=>{
        if(s.k.fonster&&s.t<NIGHT_LEN) return a.choose('Bänken. Kaffet ångar fortfarande. Härifrån ser du alla klockor i stan. Alla visar olika tid.',
          [['Sätt dig och vänta tills klockan slår ett',()=>a.waitTo(NIGHT_LEN)],['Stå kvar',()=>{}]]);
        a.say(s.night>=2?'Kaffet ångar. Samma kopp. Du har druckit ur den förut, i natt. Eller förra natten. Det finns läppavtryck på kanten som inte är dina.':'Bänken är helt fri från snö. Träet är varmt, som om du just har rest dig. Det har du.');}},
    {id:'annika', x:0.37, y:0.57, label:'Kvinnan', key:true, when:s=>s.night>=8&&s.k.tror&&!s.k.annika, act:ANNIKA},
    {id:'paraply', x:.505, y:.595, label:'Paraplyet', when:s=>s.f.torgetB,
      act:(s,a)=>a.say('Ett paraply ligger uppochner i snön. Ditt. Du lämnade det i receptionen.\n\nDet är fullt av snö, som om det har legat här i flera timmar. Det har bara gått några minuter.')},
    {id:'radhus', x:.50, y:.47, label:'Rådhuset',
      act:(s,a)=>a.say('Rådhusets tornur har en siffra för mycket. Du räknar dem två gånger. Det blir tretton båda gångerna.')}
  ],
  kungsgatan: [
    {id:'glas', x:.885, y:.57, label:'Glaset', key:true, when:s=>!s.f.kungB,
      act:(s,a)=>{
        if(!s.k.figur) return a.say('I busskurens glas står någon, lång och smal. Bara i glaset. På gatan finns ingen.');
        a.sfx('glitch');a.big('kung');a.reveal(2600);s.f.kungB=1;s.k.glas=1;a.note('Busskuren: GÅ INTE HEM. Skrivet från insidan av glaset');
        a.say('Busskuren. I glaset står din spegelbild. Den rör sig en halv sekund efter dig.\n\nDu lyfter handen. Spegelbilden lyfter sin. Sedan lägger den handen mot glaset. Det gör inte du.\n\n<!--rv-->Spegelbilden är borta. Glaset visar bara gatan bakom dig, tom.\n\nI imman står det, skrivet från <em>insidan</em>:\n\n<em>GÅ INTE HEM.</em>');}},
    {id:'sno', x:.42, y:.13, label:'Snön',
      act:(s,a)=>a.say('Snön faller uppåt. Du känner hur den lämnar dina axlar, flinga för flinga.')}
  ],
  freds: [
    {id:'staty', x:.66, y:.27, label:'Statyn', key:true, act:STAT},
    {id:'klocka', x:.325, y:.225, label:'Tornuret',
      act:(s,a)=>a.say('Urtavlan har tretton streck. Visarna står still på det sista.')},
    {id:'cirkel', x:.685, y:.70, label:'Cirkeln',
      act:(s,a)=>a.say('En ring utan snö runt statyn. Stenarna är varma, som en panna med feber.')}
  ],
  domkyrkan: [
    {id:'dorr', x:.462, y:.665, label:'Porten',
      act:(s,a)=>a.say('Porten är låst. Nyckelhålet är grönt av ärg.\n\nHögt uppe i tornet tickar något. För långsamt för att vara ett ur.')},
    {id:'urtavla', x:.52, y:.335, label:'Kyrkuret',
      act:(s,a)=>a.say('Domkyrkans ur visar tretton. Sekundvisaren går baklänges.')}
  ],
  alven: [
    {id:'spegling', x:.55, y:.77, label:'Speglingen', key:true, when:s=>!s.f.alvenB,
      act:(s,a)=>{
        if(s.k.sangskriven&&s.night>s.k.sangnatt&&!s.k.tror){a.sfx('glitch');a.big('alven');s.f.alvenB=1;s.k.tror=1;a.note('Älven: Ellen såg XIII på fönstret. Hon backade. Något stod bakom henne');
          a.mirror('hem_tror',3600);
          return a.say('Vattnet är stilla i natt, som glas.\n\n<!--rv-->I speglingen är det morgon. Köksfönstret på Älvgatan. I frosten på rutan står klockan du ritade, tretton streck, och under den <em>XIII</em>.\n\nEllen står en bit in i köket och tittar på den. Hon går inte närmare. Hon backar.\n\nBakom henne, längre in i mörkret, står något alldeles stilla och tittar också. Inte på fönstret. På henne.');}
        if(s.night>=5&&!s.k.fraga){a.sfx('glitch');a.big('alven');s.f.alvenB=1;s.k.fraga=1;a.note('Älven: på badrumsspegeln stod OM DU ÄR ROBIN: VAD RITADE DU PÅ KÄLLARVÄGGEN?');
          a.mirror('alven_ellen',3400);
          return a.say('Du böjer dig över vattnet.\n\n<!--rv-->Speglingen ändrar sig. Det är inte staden längre. Det är ett badrum. Ert badrum, med den spruckna kakelplattan.\n\nPå spegeln står det i imman, med stora bokstäver:\n\n<em>OM DU ÄR ROBIN: VAD RITADE DU PÅ KÄLLARVÄGGEN?</em>\n\nNågon står framför spegeln med ryggen mot dig. Det är inte Ellen. Den läser frågan, om och om igen, och huvudet lutar lite mer för varje gång.');}
        if(s.night>=2&&!s.k.spegling){a.jump(2700);a.sfx('glitch');a.big('alven');s.f.alvenB=1;s.k.spegling=1;a.note('Älven 00:45: någon i min jacka stod vid hotellet och tittade ner i vattnet. På mig');
          a.mirror('alven_k',3200);
          return a.say('Du sätter dig på huk vid kanten och tittar ner i det svarta vattnet.\n\n<!--rv-->I speglingen är det kväll i den riktiga staden. Framför hotellet, på andra sidan älven, står någon i din jacka.\n\nDen tittar inte på hotellet. Den tittar ner i vattnet. Rakt upp på dig.\n\nDen lyfter handen. Långsamt. Som om den övade.');}
        if(s.night>=2) return a.say('Bara mörkt vatten, och båten som driver mot strömmen.');
        a.sfx('glitch');a.big('alven');a.reveal(3200);s.f.alvenB=1;
        a.say('I vattnet är fler fönster tända än i husen ovanför.\n\n<!--rv-->I ett av dem står någon och vinkar.\n\nDet finns ingen här som vinkar tillbaka.');}},
    {id:'bat', x:.505, y:.60, label:'Roddbåten',
      act:(s,a)=>a.say('En tom roddbåt med en tänd lykta. Den driver mot strömmen och kommer aldrig närmare.')}
  ],
  sandgrund: [
    {id:'telefon', x:.50, y:.70, label:'Telefonen',
      act:(s,a)=>a.say('Luren ligger av. Någon andas i den.\n\nSedan en röst som läser upp namn, långsamt, ett i taget, som vid ett upprop. Du känner inte igen något av dem.\n\nDet sista är ditt.')}
  ],
  [HOME]: [
    {id:'porten', x:.425, y:.555, label:'Porten', key:true,
      act:(s,a)=>{s.k.porten=1;a.say('Er port. Du har gått in genom den tusen gånger.\n\nNyckeln går in i låset men vrids inte. Låset är inte bytt. Det är dörren som inte känner igen dig.\n\nInnanför glaset, i trapphuset, står en rad skor längs väggen. Vinterskor, barnskor, ett par klackskor. Fler par än det bor folk i huset. Alla vända mot dörren.');}}
  ],
  ...ACT2_SPOTS,
  [WINDOW]: [
    {id:'fonster', x:.5, y:.47, label:'Köksfönstret', key:true,
      act:(s,a)=>{
        if(s.k.imma&&(!s.f.skrev||(s.k.sang&&!s.k.sangskriven))) return a.ask('Imman på rutan är tjock och kall.\n\nDu lyfter fingret. Det får plats tretton tecken, inte fler.',
          '*',v=>{const w=String(v).toUpperCase().replace(/[^A-ZÅÄÖ0-9 !?]/g,'').slice(0,13).trim();s.imma=s.imma||{};s.imma[s.night]=w;s.f.skrev=1;s.k.skrev=1;a.note('Jag skrev i köksfönstrets imma: '+w);a.sfx('whisper');
            if(s.k.sang&&/XIII|13|TRETTON|KLOCKA/.test(w)){s.k.sangskriven=1;s.k.sangnatt=s.night;return a.say('Du skriver <em>'+w+'</em>. Sedan ritar fingret av sig självt: en ring, och tretton streck runt den. Det går fort. Handen har gjort det förut, varje kväll, för länge sedan.\n\nDär inne stelnar Ellen mitt i en rörelse.\n\nI hallen bakom henne knarrar golvet. En gång. Som när någon flyttar tyngden från ena foten till den andra.\n\nDet har sett vad du ritade.');}
            a.say('Du skriver, bokstav för bokstav: <em>'+w+'</em>\n\nBokstäverna rinner i kanterna. Ellen tittar inte upp.\n\nMen skorna i hallen har vänt sig. Nu pekar tårna mot fönstret.');},
          ['Imman fryser igen.','Skriv något hon förstår.']);
        if(s.f.sett) return a.say('Imman har lagt sig igen. Skorna i hallen har flyttat sig. De står närmare köksbordet nu.');
        s.f.sett=1;s.k.fonster=1;a.note('Mina skor står i vår hall. Snön på dem smälter inte');a.sfx('glitch');a.mirror('hem_fonster_b',2800);
        a.say('Du torkar bort lite av imman med handen.\n\n<!--rv-->Där inne, i den riktiga staden: Ellen vid köksbordet, med ryggen mot dig. Hon skriver i telefonen.\n\nBakom henne, där hallen börjar, är det mörkt. På golvet i mörkret står ett par vinterskor. Dina. Tårna pekar in mot köket.\n\nSnön på dem har inte smält.\n\nDu bankar på rutan. Ellen hör ingenting.');}}
  ]
};
// kusliga händelser läggs till på sina platser
for(const [node,list] of Object.entries(STRANGE_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);

// Ledtrådarna (Fråga natten), en lista per steg.
export const HINTS = STEPS.map(x=>x.hint).concat([['Akten är klar. Natten har inget mer att be dig om, för den här gången.','']]);
export const WHISPERS = ['vänd dig inte om','tretton','den har din jacka','den ser dig','det är inte din skugga','lyssna','varför är du vaken','klockan går baklänges','nästa','blinka inte','vi är alldeles här','den står i din hall','räkna baklänges','ingen letar efter dig','hon väntar i hallen','ta av dig skorna','försvunnen','försvunnen','försvunnen'];

// På långa gator händer saker som ingen förklarar (högst två per natt, aldrig samma två gånger förrän alla har hänt).
export const ROAD = [
  {id:'tfn', sfx:'buzz', txt:'Inne i ett mörkt skyltfönster ringer en telefon. En gammal, svart, med snöre.\n\nDu stannar. Den slutar ringa.\n\nI glaset syns din egen spegelbild. Den står kvar en sekund efter att du har gått vidare.'},
  {id:'lyktor', sfx:'crack', txt:'Alla lyktor lyser igen, som om ingenting hade hänt.\n\nMen en sak är annorlunda. Din skugga på snön faller åt fel håll.'},
  {id:'steg', sfx:'breath', txt:'Steg bakom dig. Snön knarrar i samma takt som din.\n\nDu stannar. Stegen tar ett till. Sedan tystnad.\n\nNär du vänder dig är gatan tom hela vägen bort till lyktorna. Ändå andas någon ut, alldeles vid ditt öra.'},
  {id:'imma', sfx:'whisper', txt:'I ett fönster på andra våningen har någon skrivit i imman, inifrån:\n\n<em>00.13</em>\n\nLägenheten bakom är mörk och tom. Inga möbler. Bara ett fönster som någon andas på.'},
  {id:'bil', sfx:'siren', txt:'En bil står parkerad, helt insnöad. Radion är på därinne fast ingen sitter i den.\n\n<em>”…sågs senast på den här gatan, iklädd mörk jacka. Den som har sett…”</em>\n\nRösten läser upp din jacka. Den läser upp din mössa.'},
  {id:'lapp', sfx:'page', txt:'En efterlysning på en lyktstolpe. Pappret är blött men texten är torr.\n\n<em>FÖRSVUNNEN. Sågs senast här. Datum: i morgon.</em>\n\nFotot är taget bakifrån. Någon står i snön med kaffe i handen.'},
  {id:'port', sfx:'breath', txt:'En port står på glänt. Inifrån trapphuset hörs någon andas, långsamt och tungt, alldeles innanför.\n\nDu går förbi.\n\nBakom dig stängs porten. Mycket försiktigt, som när man inte vill väcka någon.'},
  {id:'kalke', sfx:'roll', txt:'Kälken är borta. Kvar i snön är spåret efter medarna, och bredvid det spår efter någon som drog.\n\nSpåren går in under porten. Porten är igenmurad.'}
];
