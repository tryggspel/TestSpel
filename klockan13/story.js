// KLOCKAN 13 · berättelsen. Akt I (prolog, natt 1–2), akt II (natt 3–8), akt III Tornet (natt 9–11), akt IV Tretton (natt 12–13).
// Ton: stadsskräck. Folk som har försvunnit. Ingen förklarar något. Ingen säger sitt namn. Det spelaren förstår är det enda som följer med.
// Robin Ek, nattportier på Stadshotellet. Ellen, Robins flickvän, väntar hemma på Älvgatan. Klockan slog tretton, och nu står något i hallen.
//
// Mellantimmen: varje natt är samma timme, 00.00 till 01.00. Klockan går bara när du går (ett gatusteg = 15 sekunder).
// När klockan slår ett vaknar du på bänken igen. Det du har flyttat är tillbaka (s.f, per natt). Det du vet följer med (s.k).
// Varje natt är något på torget lite värre än natten innan.
// Koordinater (x, y) är andelar av bilden: 0,0 uppe till vänster, 1,1 nere till höger.

export const norm = s => String(s||'').toLowerCase().normalize('NFC').replace(/[^a-zåäö0-9]/g,'');
export const NIGHTS = 13, NIGHT_LEN = 3600, STEP_S = 15, ACT_NIGHTS = 13;
export const ACT = {name:'Klockan 13', kick:'SLUT', next:'KLOCKAN 13 · SLUT', done:s=>!!s.k.slut};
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
  {id:'hem', goal:'Gå hem till Älvgatan', node:WINDOW, done:s=>s.k.fonster,
   hint:['Ellen är hemma på Älvgatan. Huset med den gröna skylten.','Gå till Älvgatan och fram till köksfönstret.']},
  {id:'ett', goal:'Klockan börjar slå ett', node:'torget', done:s=>s.night>=2,
   hint:['Timmen tar slut när klockan slår ett.','Vänta, eller gå runt i staden.']},
  {id:'ida', goal:'Gå genom staden tills radion sprakar', node:null, done:s=>s.k.imma,
   hint:['Radion sprakar på samma klockslag varje natt.','Klockan går bara när du går. Gå några gator, och svara när telefonen tjuter.']},
  {id:'imma', goal:'Skriv något i köksfönstrets imma', node:WINDOW, done:s=>s.k.skrev,
   hint:['Meddelandet sa: det man skriver i imma står kvar när de vaknar.','Gå till köksfönstret på Älvgatan och rör vid imman.']},
  {id:'spegling', goal:'Gå till Klarälven och titta i vattnet', node:'alven', done:s=>s.k.spegling,
   hint:['Meddelandet sa: älven, efter kvart i ett. Tiden hoppar när du kommer dit.','Gå till Klarälven och rör vid speglingen.']},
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
  n1a:{night:1, at:420, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser personer som har försvunnit från Stora Torget i natt. Antal: <em>uppgift saknas</em>.\n\nAllmänheten uppmanas att inte gå hem i natt.\n\nDen står redan i'},
  n1b:{night:1, at:2700, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nKlockan är kvart i ett.\n\nDet ni har sett i natt är det enda ni får behålla.'},
  n2a:{night:2, at:240, fx:s=>{s.k.imma=1;s.k.ida=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPersoner som har försvunnit från Stora Torget kan ha lämnat meddelanden i imma på fönster. Allmänheten ombeds att inte torka bort dem.\n\n<em>Robin.</em> Det står kvar när de vaknar. Skriv till henne.'},
  n2b:{night:2, at:2400, fx:s=>{s.k.alvtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nSpeglingar i Klarälven efter klockan 00.45 ska inte betraktas.\n\nTitta ändå. Den tittar upp.'},
  n3a:{night:3, at:300, fx:s=>{s.k.kiosktips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nTelefonkiosken på Tingvallagatan har varit avstängd sedan december 1926. Den som hör den ringa ombeds att inte svara.\n\nTjugo i ett. Svara.'},
  n4a:{night:4, at:120, fx:s=>{s.k.blick=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPersoner som befinner sig i gallerian Mitt i City uppmanas att stå stilla och inte vända bort blicken från det de ser.\n\nDet rör sig bara när ingen tittar. Inte en sekund.'},
  n5a:{night:5, at:300, fx:s=>{s.k.gtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser en pojke, 8 år, försvunnen från Västra Torggatan den 13 december 1944. Pojken sågs senast i natt, klockan 00.20.\n\nAllmänheten uppmanas att inte följa spår i snön.'},
  n6a:{night:6, at:240, fx:s=>{s.k.rumtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nStatens Järnvägar meddelar att nattåg 313 är försenat sedan den 13 december 1958. Resenärer ombeds att stå stilla.\n\nTåg 313. Ert hotell. Han räknar fortfarande.'},
  n7a:{night:7, at:180, fx:s=>{s.k.idakom=1;},
   txt:'Drottninggatan. Radiohuset. Dörren är öppen.\n\nKom innan jag ändrar mig.'},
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
  {id:'m8a', night:8, at:180, from:'Ellen', txt:s=>s.k.sangskriven?'XIII. Det stod på fönstret i morse. Du har berättat om den. Du ritade den på källarväggen när du var sex, varje kväll i ett år, tills någon målade över den. Du sa att den slutade titta på dig då. Jag tror dig nu. Jag är rädd.':'Fönstret var tomt i morse. Jag står där ändå varje morgon.'},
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
  start:'Stadshotellet, 23.58. Sista timmen av nattpasset.\n\nI gästboken står kvällens sista rad. Handstilen är din. Du minns inte att du skrev den:\n\n<em>Rum 13. Ingen gäst.</em>\n\nTelefonen surrar i fickan.',
  sms:'Kommer du hem efter passet? Jag kan inte sova. Huset låter konstigt i natt.',
  replies:[['ett','Jag kommer vid ett. Sov nu.'],['nyckel','Lägg dig. Jag har nyckel.'],['konstigt','Vad låter konstigt?']],
  after:{ett:'Hon svarar direkt: ”Okej. Väck mig när du kommer.”',nyckel:'Hon svarar direkt: ”Okej. Jag låter lampan i hallen vara tänd.”',konstigt:'Hon svarar efter en lång stund: ”Som om någon står i hallen och väntar. Det är säkert ingenting.”'},
  out:'Du tar kaffet och går ut. Stora Torget är fullt av folk. Skratt, en bilradio, en barnvagn som skumpar över snön.\n\nDu sätter dig på samma bänk som för tjugosju år sedan. Du har aldrig tänkt på det förut.\n\nKlockan blir tolv. Alla klockor i stan slår på en gång. Någon räknar högt.\n\n<span class="help">Räkna slagen: tryck en gång för varje slag.</span>'
};
// Vem du spelar (ellen.js byter innehållet när ?ellen används). Standard: nattportieren.
export const ROLE = {id:'portier'};
export const wakeText = n => ROLE.wake ? ROLE.wake(n) : 'Du vaknar på bänken. Kinden är kall mot träet.\n\n'+
  (n>=13?'Du räknade varje slag. <em>Tretton.</em>':n>0?'Du tappade räkningen vid '+n+'. Något räknade vidare åt dig. <em>Tretton.</em>':'Du försökte låta bli. Men du räknade i huvudet. Alla gör det. <em>Tretton.</em>')+
  '\n\nTorget är tomt. Inte övergivet. Tomt mitt i en rörelse: barnvagnen gungar fortfarande, en cigarett glöder i snön, under en bänk ringer en mobil som ingen svarar i.\n\nAlla som var här är borta.\n\nMitt på torget står någon kvar. Helt stilla. Den har din jacka.\n\n<span class="help">Gå med pilarna i bilden eller W A S D. Rör vid det som lyser. Klockan går bara när du går.</span>';

// Slutet på akt II.
export const actEnd = s => {
  if(ROLE.actEnd) return ROLE.actEnd(s);
  if(s.k.slut) return FINAL_END(s);
  if(!s.k.akt2) return actEnd1(s);
  const tror = s.k.sangskriven
    ? 'Morgonen efter står en enda rad i Ellens flöde:<br><br><em>”Det som står i min hall är inte han.”</em><br><br>En timme senare är inlägget borttaget. Ingen vet vem som tog bort det.'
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
        a.say('Rulltrapporna går. Steg efter steg, upp och ner, fast huset har varit stängt i timmar och ingen finns här att bära. Det är det som är fel. Att de aldrig stannar.\n\n<!--ljud:tapeStop-->Musiken i högtalarna saktar in, som ett band som tar slut, och tystnar.\n\n<!--rv-->Längst ner i atriet, bakom en pelare, står något. För lång. För smal. Där ansiktet borde vara är det blekt och suddigt, som om det inte hade bestämt sig.\n\nDet har inte rört sig. Du har inte tittat bort.\n\n<span class="help">Håll fingret på knappen. Släpp inte.</span>',
          ()=>a.stare({win:()=>{s.k.jakt=1;a.note('Mitt i City: något stod bakom pelaren. Jag tittade inte bort');a.mirror('mall_atrium',1800);
              a.say('Ögonen svider. Tårarna rinner. Du blinkar inte.\n\nTill slut är det den som vänder bort ansiktet.\n\n<!--rv-->Den är borta. Rulltrapporna går som förut, tomma, steg efter steg.\n\n<!--ljud:forwards-->Musiken i högtalarna spelar framlänges. Bara några takter, långsamt, som om den har hittat rätt håll. Sedan vänder den tillbaka.\n\nDär den stod hör du steg. Bara fötter mot stengolvet, blöta, med alldeles för långt mellan varje steg. De går mot hissen. Hissen plingar och åker uppåt, fast huset bara har två våningar.\n\nDisplayen stannar på <em>13</em>.');},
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

// ---------- Värmeverket (från natt 4) ----------
// Något läcker ur marken under Karlstad. Varje gång trycket når toppen blir någon i den riktiga staden lite mer glömd,
// och den som glöms helt försvinner. En regulator från 1913 bränner gasen till fjärrvärme: ångan ur brunnarna i den riktiga staden.
// Nattskiftet som skötte den gick aldrig hem. Skiftschemat i kontrollrummet: de försvunna, rad för rad. Sist: Skift 13, R. Ek.
export const VERK = 'verk', VERK_K = 'verk_kontroll', VERK_C = 'verk_kabel';
STORY_NODES.push(
  {id:VERK, title:'Värmeverket, pannhallen', img:'verk', kImg:['verk_slackt','lagaut'], zone:'hotel', from:'bro_start', label:'Värmeverket', back:'Ut till bron', needs:s=>s.night>=4, locked:'En hög plåtport vid älven, igenfrusen. Bakom den andas något stort, långsamt, som en sovande.'},
  {id:VERK_K, title:'Värmeverket, kontrollrummet', img:'verk_kontroll', zone:'hotel', from:VERK, label:'Kontrollrummet', back:'Till pannhallen'},
  {id:VERK_C, title:'Värmeverket, kabelrummet', img:'verk_kabel', kImg:['verk_kabel_av','strom_av'], zone:'hotel', from:VERK, label:'Kabelrummet', back:'Upp till pannhallen'});
// en natt: när larmet går, vilken uppgift maskinen kräver och (för ventilerna) i vilken ordning
export const GAS = {4:{at:420,task:'ventil',order:[3,1,2]},5:{at:300,task:'kabel'},6:{at:840,task:'laga'},7:{at:540,task:'ventil',order:[2,3,1]},8:{at:240,task:'kabel'}};
export const GAS_RISE = 1500; // sekunder (gatusteg à 15 s) från larmet tills trycket når toppen
export const gasOn = s => s.f.gas!=null && !s.f.gasOk;
export const gasP = s => gasOn(s) ? Math.min(1,Math.max(0,(s.t-s.f.gas)/GAS_RISE)) : 0;
const ROM = ['','I','II','III'];
export const GAS_GOAL = s => { const g=gasTask(s); if(!g||!gasOn(s)) return null;
  if(g.task==='ventil') return {node:s.f.vlog?VERK:VERK_K, txt:s.f.vlog?'Öppna ventilerna i pannhallen i rätt ordning':'Trycket stiger. Ordningen för ventilerna står i loggboken'};
  if(g.task==='kabel') return {node:VERK_C, txt:'Trycket stiger. Pumpen i kabelrummet har stannat'};
  return {node:VERK, txt:'Trycket stiger. Tändlågan under pannan har slocknat'}; };
export const GAS_FAIL = 'Luften blir söt. Som kanel, som något från när du var liten.\n\nDu vill bara sitta ner en stund. Bara blunda.\n\nNågonstans i den riktiga staden står Ellen i köket och letar efter något. Hon vet inte vad. Hon har glömt vad hon letade efter.';
Object.assign(CALLS, {
  g4:{night:4, at:GAS[4].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;s.k.gaskand=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp i centrala Karlstad. Gå inomhus. Stäng dörrar, fönster och ventilation.\n\nKarlstads stads värmeverk, den 13 december 1913: Maskinisten ombeds infinna sig omedelbart.\n\nDet är ditt skift.'},
  g5:{night:5, at:GAS[5].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp vid Klarälven. Personer i området ombeds att inte somna.\n\nVärmeverket: Strömmen i kabelrummet ska brytas innan pumpen vidrörs. Upprepar: innan.'},
  g6:{night:6, at:GAS[6].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;s.f.lagaut=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp. Tändlågan i värmeverket har slocknat.\n\nDen som har tänt den förut vet hur. Håll lågan stilla. Titta inte bakom pannan.'},
  g7:{night:7, at:GAS[7].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp i centrala Karlstad. Loggboken har förts in.\n\nSiffrorna i den ska läsas en i taget, i ordning.'},
  g8:{night:8, at:GAS[8].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp. Sista varningen.\n\nSkift tretton har inte infunnit sig. Skift tretton ombeds infinna sig omedelbart.\n\nAvsändare: ditt eget nummer.'}
});
// Följderna: varje gång trycket nådde toppen minns Ellen lite mindre
FEED.push(
  {id:'gl4', night:5, at:200, from:'Ellen', when:s=>s.k.gl4, txt:()=>'Jag dukade fram två tallrikar i morse. Jag kom inte ihåg varför. Sedan såg jag dig i hallen och då visste jag. Det tog en stund.'},
  {id:'gl5', night:6, at:200, from:'Ellen', when:s=>s.k.gl5, txt:()=>'Det står ett namn på dörren till ditt rum. Jag vet att det är ditt. Jag måste bara läsa det två gånger.'},
  {id:'gl6', night:7, at:200, from:'Ellen', when:s=>s.k.gl6, txt:()=>'Det finns en bild på kylskåpet. Ett barn på en kälke. Jag har stått och tittat på den i en timme. Vem är det?'},
  {id:'gl7', night:8, at:200, from:'Ellen', when:s=>s.k.gl7, txt:()=>'Vem är det här? Du står i min hall.'},
  {id:'gl8', night:9, at:200, from:'Okänt nummer', when:s=>s.k.gl8, txt:()=>'Hon har slutat fråga.'});
STEPS.splice(STEPS.findIndex(x=>x.id==='ett4'),0,
  {id:'verk1', goal:'Gasen stiger. Gå till Värmeverket vid bron', node:VERK, done:s=>s.k.verk1||s.night>4,
   hint:['VMA:n sa: värmeverket. Maskinisten ombeds infinna sig.','Gå till Värmeverket vid början av bron. Gör det maskinen kräver.']});
// klar: trycket faller, ångan stiger ur brunnarna i den riktiga staden
const GAS_OK = (s,a,txt) => { s.f.gasOk=1; s.k.verk1=1; s.k.skott=(s.k.skott||0)+1; a.sfx('swell');
  a.note('Värmeverket, natt '+s.night+': trycket föll. Någon i stan fick behålla det den höll på att glömma');
  a.say(txt+'\n\nNålen på mätaren sjunker. Maskinen drar ett långt andetag, som en sovande som vänder sig.\n\nI den riktiga staden, på Västra Torggatan, börjar det ånga ur en brunn. Någon som går förbi stannar och känner värmen mot ansiktet. Hen vet inte varför hen blir så lättad.'); };
const VALVE = n => ({id:'v'+n, x:[0,.075,.145,.235][n], y:[0,.45,.48,.52][n], label:'Ventil '+ROM[n], key:true,
  when:s=>gasOn(s)&&gasTask(s)?.task==='ventil',
  act:(s,a)=>{ const ord=gasTask(s).order; s.f.vseq=s.f.vseq||[];
    if(ord[s.f.vseq.length]===n){ s.f.vseq.push(n); a.sfx('tick');
      if(s.f.vseq.length===ord.length) return GAS_OK(s,a,'Du vrider det sista hjulet. Det tar emot, sedan släpper det med ett ljud som en suck genom alla rör samtidigt.');
      return a.say(['','Hjulet är så kallt att det bränns. Det vrider sig ett halvt varv, och någonstans i taket börjar ett rör att tickande värmas.','Det andra hjulet går lättare. Som om någon på andra sidan väggen vrider med dig.'][s.f.vseq.length]); }
    s.f.vseq=[]; s.f.gas=Math.max(0,s.f.gas-120); a.sfx('whisper');
    a.say('Rören skriker. Ett skrik som går genom hela hallen, högt upp i taket, och sedan tystnar det tvärt.\n\nAlla tre hjulen har vridit sig tillbaka. Du rörde inte de andra.\n\n'+(s.f.vlog?'Ordningen står i loggboken.':'Någon måste ha skrivit ner ordningen. Kontrollrummet.')); }});
const VERK_SPOTS = {
  [VERK]: [
    {id:'maskin', x:.58, y:.36, label:'Maskinen', key:true,
      act:(s,a)=>{ if(s.f.gas==null&&s.night>=4&&GAS[s.night]){ s.f.gas=s.t; s.calls=s.calls||{}; s.calls['g'+s.night]=1; if(GAS[s.night].task==='laga') s.f.lagaut=1; }
        if(!s.k.verk_intro){ s.k.verk_intro=1; a.sfx('swell'); a.note('Värmeverket: en maskin från 1913 bränner gasen. Ångan ur brunnarna i stan är den, gjord ofarlig');
          return a.say('Den är större än du trodde. Nitat järn, rör åt alla håll, mätare med glas som har spruckit av kylan.\n\nPå en mässingsskylt: <em>Regulator. Karlstads stads värmeverk. 1913.</em>\n\nDen andas. Långsamt in, långsamt ut, med ett djupt ljud inne i järnet.\n\nNålen på den största mätaren står och darrar. Ovanför den, i rött: <em>13</em>.\n\nLuften här inne smakar sött. Du förstår utan att någon säger det: det som läcker ur marken under stan går genom den här maskinen. Den bränner det. Det enda som kommer ut är värme.\n\nDet som inte går genom den, det går någon annanstans.'); }
        if(!gasOn(s)) return a.say(s.f.gasOk?'Maskinen andas jämnt. Nålen vilar. Det droppar från taket, ett ljud som ett ur.':'Maskinen andas jämnt. Nålen vilar.\n\nI natt. Än så länge.');
        const g=gasTask(s),p=Math.round(gasP(s)*100);
        a.say('Nålen står på '+p+' %. Den darrar uppåt medan du tittar.\n\n'+(g.task==='ventil'?'Tre ventiler längs väggen till vänster. Ordningen spelar roll, det står ett varningsmärke vid varje: <em>Se loggen.</em>':g.task==='kabel'?'Pumpen har stannat. Det hörs inte längre något från kabelrummet under golvet. Bara vatten som stiger.':'Lågan i det runda fönstret under pannan har slocknat. Fönstret är svart.')); }},
    VALVE(1), VALVE(2), VALVE(3),
    {id:'laga', x:.64, y:.62, label:'Tändlågan', key:true, when:s=>gasOn(s)&&gasTask(s)?.task==='laga',
      act:(s,a)=>a.say('Luckan till eldstaden är iskall. Bakom den: mörker, och ett väsande, som en kran som inte är stängd.\n\nDu tar fram tändaren. Du måste hålla lågan stilla tills gasen tar.\n\nBakom pannan andas något. Det har slutat när du har tänt.',
        ()=>a.stare({title:'Håll lågan stilla',btn:'Håll',near:['','Andningen bakom pannan kommer närmare.','Den står precis bakom pannan nu.','Den är här.'],
          win:()=>{s.f.lagaut=0;a.mirror('verk',1800);GAS_OK(s,a,'<!--rv-->Det smäller dovt. Blått ljus fyller det runda fönstret och lågan står stilla.\n\nAndningen bakom pannan har slutat. Ett tag hör du bara elden.');},
          lose:()=>{s.k.gl=(s.k.gl||0)+1;s.k['gl'+s.night]=1;s.f.gasOk=1;a.caught('Tändaren slocknar. Andningen är alldeles bakom dig nu, i nacken, varm och söt.\n\nDu vänder dig inte om.\n\nNågonstans i den riktiga staden glömmer någon vad du heter, mitt i en mening.');}}))}
  ],
  [VERK_K]: [
    {id:'loggbok', x:.4, y:.75, label:'Loggboken', key:true,
      act:(s,a)=>{ const g=gasOn(s)?gasTask(s):GAS[s.night]; if(g&&g.task==='ventil') s.f.vlog=1;
        a.say('Loggboken är tjock och fuktig. Samma handstil hela vägen, år efter år, fast det borde vara många olika händer.\n\n<em>Tryck normalt. Inget att anmäla.</em>\n<em>Tryck normalt. Inget att anmäla.</em>\n\n'
          +(g&&g.task==='ventil'?'Sista raden är skriven i natt. Bläcket är fortfarande blankt:\n\n<em>Ventilerna i ordning: '+g.order.map(n=>ROM[n]).join(', ')+'. Fel ordning och rören minns det.</em>':'Sista raden är skriven i natt:\n\n<em>Skift tretton har inte infunnit sig.</em>')); }},
    {id:'skift', x:.55, y:.38, label:'Skiftschemat', key:true, when:s=>!s.k.skift,
      act:(s,a)=>{ s.k.skift=1; a.sfx('whisper'); a.note('Skiftschemat i värmeverket: de försvunna var nattskiftet. Sista raden: Skift 13, R. Ek. Jag');
        a.say('Skiftschemat. Små gulnade kort i rader, ett för varje natt.\n\n<em>Skift 1. Maskinist, 41 år. 1913.</em>\n<em>Skift 2. Eldare, 19 år. 1926.</em>\n<em>Skift 3. Telefonist, 19 år. 1926.</em>\n\nDu känner igen dem. Varenda en står på väggen i källaren under biblioteket. De försvann inte. De gick på sitt skift och kom aldrig hem.\n\nDu följer raderna nedåt. Tolv kort.\n\nDet trettonde är nytt. Vitt papper. Din handstil.\n\n<em>Skift 13. Nattportier. R. Ek.</em>'); }}
  ],
  [VERK_C]: [
    {id:'brytare', x:.86, y:.56, label:'Huvudbrytaren', key:true, when:s=>gasOn(s)&&gasTask(s)?.task==='kabel'&&!s.f.strom_av,
      act:(s,a)=>{ s.f.strom_av=1; a.sfx('crack'); a.mirror('verk_kabel_av',1600);
        a.say('Spaken är tung och iskall. Du drar den nedåt med båda händerna.\n\n<!--rv-->Ett torrt klick. Den röda lampan slocknar. Gnistan över vattnet dör.\n\nNu är det bara mörkt. Och i mörkret hörs att vattnet fortsätter att stiga.'); }},
    {id:'pump', x:.525, y:.65, label:'Pumpen', when:s=>gasOn(s)&&gasTask(s)?.task==='kabel',
      act:(s,a)=>{ if(!s.f.strom_av){ s.k.gl=(s.k.gl||0)+1; s.k['gl'+s.night]=1; s.f.gasOk=1;
          return a.caught('Vattnet är svart och går dig till knäna. Du är halvvägs fram till pumpen när kabeln bakom dig glider ner i vattnet.\n\nDet blir vitt. Sedan tyst.\n\nNågonstans i den riktiga staden står en kvinna i en hall och undrar varför det ligger ett par skor där som hon inte känner igen.'); }
        GAS_OK(s,a,'Vattnet är så kallt att du slutar känna fötterna efter tre steg. Vevens handtag är halt.\n\nDu vevar. Ett varv, två. Pumpen hostar, och sedan går den.\n\nBakom dig, i mörkret, slår någon på strömmen igen. Lampan lyser rött. Spaken står uppe. Du hörde inga steg.'); s.f.strom_av=0; }}
  ]
};
// ---------- Akt III · Tornet (natt 9–11) och Akt IV · Tretton (natt 12–13) ----------
// Det som hände 1999: Robin, sex år, satt på bänken på Stora Torget när klockan slog tretton. Någon räknade i stället.
// Raden som är bortskrapad på väggen är hans. Han har räknat sedan dess, i tornet, i maskinen, i hallen. Inget namn. Bara "mannen från 1999".
// Natt 13 väljer Robin var han står när klockan slår för sista gången: i tornet (stoppa det trettonde slaget) eller i värmeverket (ta skift 13).
// Ingen annan får betala. Hur mycket Ellen har glömt (s.k.gl) avgör vad som väntar hemma.
export const TORN_T = 'torn_trappa', TORN_U = 'torn_urverk', TORN_V = 'torn_tavla', KRYPTA = 'krypta', HALL = 'hem_hall';
STORY_NODES.push(
  {id:TORN_T, title:'Domkyrkan, tornets trappa', img:'torn_trappa', zone:'hotel', from:'dom_port', label:'Tornet', back:'Ut ur tornet', needs:s=>s.night>=9, locked:'Tornets dörr är låst. Någon har ristat i träet, nyss, med något vasst: <em>INTE ÄN</em>.'},
  {id:TORN_U, title:'Domkyrkan, urverket', img:'torn_urverk', zone:'hotel', from:TORN_T, label:'Upp till urverket', back:'Ner i trappan'},
  {id:TORN_V, title:'Domkyrkan, bakom urtavlan', img:'torn_tavla', zone:'hotel', from:TORN_U, label:'Bakom urtavlan', back:'Tillbaka till urverket', needs:s=>s.night>=11, locked:'En smal lucka bakom kugghjulen. Den sitter fast av isen. Inte än.'},
  {id:KRYPTA, title:'Domkyrkan, kryptan', img:'krypta', zone:'hotel', from:'domkyrkan', label:'Kryptan', back:'Upp i kyrkan', needs:s=>s.night>=10, locked:'En järngrind ner mot kryptan. Låst. Därnere brinner ljus.'},
  {id:HALL, title:'Älvgatan, hallen', img:'hem_hall', zone:'hotel', from:HOME, label:'In i trapphuset', back:'Ut på gatan', needs:s=>s.night>=12, locked:'Porten är låst. Bakom den, uppför trapporna, hör du någon som går fram och tillbaka i en hall. Dina steg.'});
Object.assign(GAS, {9:{at:360,task:'kabel'},10:{at:300,task:'ventil',order:[1,3,2]},11:{at:600,task:'laga'},12:{at:240,task:'ventil',order:[3,2,1]}});
Object.assign(CALLS, {
  g9:{night:9, at:GAS[9].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp. Kabelrummet i värmeverket står under vatten.\n\nNågon har slagit på strömmen igen. Det är inte vi.'},
  g10:{night:10, at:GAS[10].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp i centrala Karlstad. Ventilerna i värmeverket har vridits tillbaka.\n\nLoggboken är förd. Läs den. Han har skrivit den åt dig.'},
  g11:{night:11, at:GAS[11].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;s.f.lagaut=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nTändlågan i värmeverket har slocknat. Någon blåste ut den.\n\nDen som blåste står kvar vid pannan.'},
  g12:{night:12, at:GAS[12].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp. Det här är det sista larmet.\n\nSkift tretton. I morgon står du där för gott. Eller någon annan gör det.'},
  n9a:{night:9, at:120, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nDomkyrkans tornur går fel. Allmänheten uppmanas att inte räkna slagen.\n\nOm ni hör ett barn räkna, räkna inte med för att hjälpa det.'},
  n10a:{night:10, at:180, fx:s=>{s.k.efterlyst=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser en man, 34 år, försvunnen från Stora Torget natten till den 13 december 1999. Han lämnade sitt barn, sex år, på en bänk med en kopp kaffe och sa att han strax skulle komma tillbaka.\n\nBarnet satt kvar till morgonen. Barnet mådde bra. Barnet räknade till tretton och sedan sa det ingenting mer på en vecka.\n\n<em>Mannen sågs senast gå in i Domkyrkan.</em>'},
  n12a:{night:12, at:150, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser tretton personer. Tolv av dem är kända sedan tidigare.\n\nDen trettonde: <em>Robbin Ek</em>, nattportier.'},
  n13a:{night:13, at:60, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nI natt slår klockan tretton för sista gången.\n\nDen som står i tornet när det sker kan hålla det trettonde slaget. Den som står vid maskinen kan ta det sista skiftet.\n\nDen som står någon annanstans blir kvar där.'}
});
FEED.push(
  {id:'m9a', night:9, at:900, from:'Ellen', txt:()=>'Jag har hittat en låda i källaren. Dina teckningar från när du var sex. På alla är det tretton streck på klockan. På alla står det en man bredvid dig. Jag hade glömt honom. Hur kunde jag glömma honom?'},
  {id:'m10a', night:10, at:1300, from:'Okänt nummer', txt:()=>'Kaffet var varmt när jag gick. Jag sa att jag strax skulle komma tillbaka.'},
  {id:'m11a', night:11, at:700, from:'Ellen', txt:s=>(s.k.gl||0)>=3?'Det står någon i hallen igen. Jag vet att jag borde veta vem.':'Han i hallen har slutat låtsas. Han står bara där nu. Han har ditt ansikte, men han blinkar fel.'},
  {id:'m12a', night:12, at:500, from:'Robin', txt:()=>'kom hem'},
  {id:'m12b', night:12, at:2400, from:'Ellen', txt:s=>s.k.hallord?'Det stod något i imman på hallspegeln i morse. Jag har inte torkat bort det. Jag har suttit på golvet och läst det i två timmar.':'Hallspegeln är immig fast ingen har duschat. Det ser ut som om någon andats på den inifrån.'},
  {id:'m13a', night:13, at:120, from:'Ellen', txt:s=>(s.k.gl||0)>=3?'Vem är du?':'Jag står vid fönstret. Jag går inte och lägger mig förrän du kommer. Den i hallen får stå där.'});
Object.assign(NIGHT_INTRO, {
  9:'<b>AKT III · TORNET</b>\n\nDu vaknar på bänken. Tretton slag.\n\nKlockan i Domkyrkans torn har stannat på tretton. Visarna pekar på en siffra som inte finns. Från tornet faller snö uppåt.\n\n<span class="help">Natt 9 av 13.</span>',
  10:'Du vaknar på bänken.\n\nKaffekoppen bredvid dig är inte din. Det är en pappmugg av en sort som inte har sålts sedan nittiotalet. Den är varm.\n\n<span class="help">Natt 10 av 13.</span>',
  11:'Du vaknar på bänken.\n\nNågon sitter på andra änden av bänken. Du ser den bara i ögonvrån. När du vänder dig är den borta, men snön där är nedtryckt och varm.\n\n<span class="help">Natt 11 av 13.</span>',
  12:'<b>AKT IV · TRETTON</b>\n\nDu vaknar på bänken.\n\nTorget är inte tomt i natt. Tolv personer står i snön, utspridda, med ryggen mot dig, helt stilla. Deras kläder är från olika årtionden. Ingen av dem har fotspår.\n\n<span class="help">Natt 12 av 13.</span>',
  13:'Du vaknar på bänken.\n\nDen sista natten. Det står tretton koppar på bänken. Tolv av dem är kalla.\n\n<span class="help">Natt 13 av 13. Den sista.</span>'
});
Object.assign(NIGHT_END, {
  9:'Klockan slår ett.\n\nUppe i tornet slår en hammare som inte borde finnas. Kedjan runt den skramlar efteråt, länge.',
  10:'Klockan slår ett.\n\nI kryptan slocknar ett ljus. Ett annat tänds av sig självt.',
  11:'Klockan slår ett.\n\nFrån tornet ser någon dig gå. Han lyfter handen. Du lyfter din. Ni gör det på samma gång.',
  12:'Klockan slår ett.\n\nEn natt kvar.'
});
const ACT34_STEPS = [
  {id:'torn1', goal:'Tornet har stannat på tretton. Gå upp i Domkyrkans torn', node:TORN_T, done:s=>s.k.torn1, hint:['VMA:n sa: Domkyrkans tornur går fel.','Gå till Domkyrkans port och in i tornet. Rör vid trappan.']},
  {id:'hammare', goal:'Hitta det som slår det trettonde slaget', node:TORN_U, done:s=>s.k.hammare, hint:['Överst i tornet sitter urverket.','Gå upp till urverket och rör vid den fastkedjade hammaren.']},
  {id:'ett9', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=10, hint:['Natten är slut.','Klockan slår ett av sig själv.']},
  {id:'krypta', goal:'Mannen från 1999 sågs gå in i Domkyrkan. Gå ner i kryptan', node:KRYPTA, done:s=>s.k.krypta, hint:['Efterlysningen sa: han sågs senast gå in i Domkyrkan.','Gå in i Domkyrkan och ner i kryptan. Rör vid rocken.']},
  {id:'ljuset', goal:'Ett ljus är inte tänt. Tänd det', node:KRYPTA, done:s=>s.k.ljuset, hint:['Tolv ljus brinner. Det trettonde är nytt.','Rör vid det trettonde ljuset i kryptan.']},
  {id:'ett10', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=11, hint:['Natten är slut.','Klockan slår ett av sig själv.']},
  {id:'tavla', goal:'Gå bakom urtavlan och ställ visarna', node:TORN_V, done:s=>s.k.tavla, hint:['Luckan bakom urverket har tinat.','Gå upp i tornet, bakom urtavlan, och ställ visarna på klockslaget som inte finns: 00.13.']},
  {id:'ett11', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=12, hint:['Natten är slut.','Klockan slår ett av sig själv.']},
  {id:'hall', goal:'Porten på Älvgatan står öppen. Gå upp till hallen', node:HALL, done:s=>s.k.hallord, hint:['Sms:et från ditt eget nummer: kom hem.','Gå hem till Älvgatan, in i trapphuset och skriv något i imman på hallspegeln.']},
  {id:'kedjan', goal:'Lär dig hur hammaren går att hålla', node:TORN_U, done:s=>s.k.kedjan, hint:['Det trettonde slaget kommer från tornet.','Gå upp till urverket och rör vid kedjan.']},
  {id:'ett12', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=13, hint:['Natten är slut.','Klockan slår ett av sig själv.']},
  {id:'sista', goal:'Sista natten. Stå i tornet eller vid maskinen när klockan slår', node:TORN_U, done:s=>!!s.k.slut, hint:['VMA:n sa: tornet håller slaget, maskinen tar skiftet.','Gå upp till urverket i tornet och håll hammaren, eller gå till Värmeverket och ta skift 13 vid maskinen.']}
];
{ const i=STEPS.findIndex(x=>x.id==='ett8'); STEPS[i].done=s=>s.night>=9||!!s.k.slut; STEPS.push(...ACT34_STEPS); }
// den sista natten: två ställen, inget av dem kostar någon annan än dig
const FINAL = (s,a,kind) => a.choose(kind==='klocka'
    ? 'Urverket står stilla och väntar. Hammaren med kedjan hänger högst upp, lyft, beredd.\n\nNär klockan slår tretton kan du ta tag i den. Den är tung. Den kommer att slita i armarna. Men den slår inte om du inte släpper.\n\nOch om den inte slår, finns det ingen mellantimme.'
    : 'Maskinen andas. Skiftschemat på väggen i kontrollrummet: tolv kort, och ditt.\n\nOm du sätter dig här och sköter den, natt efter natt, behöver ingen annan göra det. Mannen från 1999 kan gå hem.\n\nDu kan inte det.',
  [[kind==='klocka'?'Håll hammaren':'Ta skift 13',()=>{s.k.slut=kind;a.note(kind==='klocka'?'Den sista natten: jag höll det trettonde slaget':'Den sista natten: jag tog skift 13');a.sfx('swell');a.end();}],['Inte än',()=>{}]]);
const ACT34_SPOTS = {
  [TORN_T]: [
    {id:'trappa', x:.5, y:.62, label:'Trappan', key:true, when:s=>!s.k.torn1,
      act:(s,a)=>{ s.k.torn1=1; a.sfx('steps'); a.note('Domkyrkans torn: tretton varv i trappan, och någon gick framför mig');
        a.say('Trappan är så smal att axlarna snuddar vid stenen. Du räknar varven utan att vilja.\n\nEtt. Två. Tre.\n\nOvanför dig går någon. Du hör stegen, alltid ett varv före. När du stannar stannar de. När du går går de, i din takt.\n\nVid det trettonde varvet tar trappan slut. Det finns inget fjortonde.\n\nPå det översta steget ligger snö som inte har smält. I snön, ett avtryck av en vuxen sko. Bredvid det ett mindre. Ett barns.'); }}
  ],
  [TORN_U]: [
    {id:'hammaren', x:.58, y:.68, label:'Hammaren', key:true, when:s=>!s.k.hammare,
      act:(s,a)=>{ s.k.hammare=1; a.sfx('crack'); a.note('Urverket: en trettonde hammare, fastkedjad. Ristat i skaftet: 1913. Under det, bortskrapat, 1999');
        a.say('Tolv hammare i rad över klockorna. Den trettonde sitter längst ut, och den är inte som de andra. Den är fastkedjad. Kedjan är gammal och rostig, men länkarna närmast hammaren är blanka, som om någon har hållit i dem.\n\nI skaftet är något ristat: <em>1913</em>.\n\nUnder det har någon skrapat bort ett annat årtal. Du ser ändå vad det var. <em>1999</em>.\n\nKedjan rör sig. Ingen rör vid den.'); }},
    {id:'kedjan', x:.74, y:.78, label:'Kedjan', key:true, when:s=>s.night>=12&&!s.k.kedjan,
      act:(s,a)=>{ s.k.kedjan=1; a.sfx('whisper'); a.note('Kedjan: någon har hållit hammaren varje natt sedan 1999. Den som håller den blir kvar. Eller så går det sönder');
        a.say('Länkarna närmast hammaren är nötta blanka. Inte av rost. Av händer.\n\nI träbjälken bredvid är det ristat streck, i grupper om fem. Du slutar räkna efter tusen.\n\nNågon har hållit den här hammaren varje natt i tjugosju år, så att den inte slår. Så att det trettonde slaget aldrig blir helt. Så att ett barn på en bänk fick gå hem.\n\nI natt är det första natten som ingen håller i den.\n\nI morgon är det den sista.'); }},
    {id:'final_u', x:.58, y:.68, label:'Hammaren', key:true, when:s=>s.night>=13&&!s.k.slut, act:(s,a)=>FINAL(s,a,'klocka')}
  ],
  [TORN_V]: [
    {id:'visarna', x:.5, y:.45, label:'Visarna', key:true, when:s=>!s.k.tavla,
      act:(s,a)=>a.ask('Bakom urtavlan är allt spegelvänt. Siffrorna är enorma, och visarna är svarta skuggor mot ljuset.\n\nDe står inte på något. Någon har lossat dem från verket.\n\nDu kan vrida dem. Vilken tid ska tornet visa?',
        ['00.13','0013','00:13','0.13','tretton över tolv','tolv och tretton','klockan 00.13'],
        ()=>{ s.k.tavla=1; a.sfx('swell'); a.note('Bakom urtavlan: jag ställde visarna på 00.13. Någon på torget tittade upp. Han lyfte handen');
          a.say('Visarna går tungt. Det knäpper i verket när de låser sig.\n\nGenom springan i urtavlan ser du ner på torget. Någon står där. Långt nere, liten, mörk mot snön. Han tittar upp mot tornet.\n\nDu ser inget ansikte. Bara att han lyfter ena handen.\n\nBakom dig, i mörkret bland kugghjulen, säger någon med din röst, fast äldre:\n\n<em>”Jag sa att jag strax skulle komma tillbaka.”</em>'); },
        ['Visarna glider tillbaka av sig själva.','Inte den tiden. Den som inte finns.','Tretton minuter över tolv.'])}
  ],
  [KRYPTA]: [
    {id:'rocken', x:.78, y:.45, label:'Rocken', key:true, when:s=>!s.k.krypta,
      act:(s,a)=>{ s.k.krypta=1; a.sfx('page'); a.note('Kryptan: en vuxen mans rock från nittiotalet, blöt av snö. I fickan ett foto: jag på bänken 1999');
        a.say('Rocken är blöt, som om den hängdes upp för en minut sedan. Den luktar kaffe och snö och något du känner igen utan att kunna säga vad.\n\nI innerfickan ligger ett foto. Blixt, nattsvart bakgrund. Ett barn på en bänk på Stora Torget, bakifrån, med en pappmugg bredvid sig. Vid kanten av bilden en vuxens ben och rockfåll.\n\nDu var sex. Det är du.\n\nPå baksidan, med blyerts: <em>Räkna inte. Jag räknar.</em>\n\n<span class="help">Fotot finns nu i telefonen, under Bilder.</span>'); }},
    {id:'ljuset', x:.44, y:.5, label:'Det trettonde ljuset', key:true, when:s=>s.k.krypta&&!s.k.ljuset,
      act:(s,a)=>{ s.k.ljuset=1; a.sfx('swell'); a.note('Kryptan: tolv ljus för de tolv. Jag tände det trettonde. Det brann för honom, inte för mig');
        a.say('Tolv ljus brinner utan att fladdra. Lågorna står så stilla att de ser målade ut.\n\nDet trettonde är nytt. Veken är vit.\n\nDu tänder det. Det tar direkt.\n\nI samma ögonblick slocknar inget av de andra. Men längst bort, vid trappan upp, hör du någon andas ut. Länge. Som efter tjugosju år.'); }}
  ],
  [HALL]: [
    {id:'spegeln', x:.54, y:.33, label:'Hallspegeln', key:true, when:s=>!s.k.hallord,
      act:(s,a)=>a.ask('Hallen är din. Dina stövlar, fortfarande blöta. Din jacka. Din halsduk med hålet.\n\nMen ingen bor här i mellantimmen. Lampan i taket lyser ändå, gult och svagt, som den gör när Ellen har glömt att släcka.\n\nSpegeln är immig. Inifrån. Du kan skriva i den. Hon kommer att se det i morgon bitti.',
        '*', txt=>{ s.k.hallord=txt; a.sfx('whisper'); a.note('Hallspegeln: jag skrev '+txt);
          a.say('Du skriver: <em>'+txt+'</em>\n\nBokstäverna rinner lite. Sedan står de kvar.\n\nNär du vänder dig mot dörren står stövlarna inte längre där du ställde dem. De står vända mot spegeln, som om någon har stått och läst.')}) }
  ],
  [VERK]: [
    {id:'final_v', x:.58, y:.36, label:'Skift 13', key:true, when:s=>s.night>=13&&!s.k.slut, act:(s,a)=>FINAL(s,a,'skift')}
  ]
};
// slutet: vad som väntar beror på vad du valde och på hur mycket Ellen har glömt
export const FINAL_END = s => {
  const glomd=(s.k.gl||0)>=3, ord=s.k.hallord?String(s.k.hallord):'';
  if(s.k.slut==='klocka'&&!glomd) return 'Du håller hammaren.<br><br>Klockan slår tolv. Hammaren drar i dina armar, sliter, vill. Du släpper inte.<br><br>Det trettonde slaget kommer aldrig.<br><br>Torget är fullt av folk. Skratt, en bilradio, någon som springer efter en buss. Kaffet bredvid dig ångar. Ingen tittar upp.<br><br>Du går hem. Porten på Älvgatan. Trapporna. Hallen är tom: inga stövlar som inte är dina, ingen som väntar.<br><br>Ellen öppnar innan du hinner ringa på. Hon säger ditt namn. Hon säger det två gånger, som för att vara säker.'+(ord?'<br><br>På hallspegeln står det fortfarande, i torkad imma: <em>'+ord+'</em>':'')+'<br><br>Morgonen efter står tolv personer på Stora Torget i kläder från olika årtionden. Ingen av dem vet vilket år det är. En av dem är en man i sextioårsåldern i en rock från nittiotalet. Han frågar efter en bänk. Han frågar om kaffet fortfarande är varmt.<br><br>Domkyrkans klocka går rätt sedan dess. Nästan. Ibland, strax efter midnatt, tickar den ett slag för mycket.';
  if(s.k.slut==='klocka') return 'Du håller hammaren.<br><br>Det trettonde slaget kommer aldrig. Torget fylls av folk. Du går hem.<br><br>Ellen öppnar dörren. Hon ser på dig länge. Hon är vänlig, som man är mot främlingar.<br><br>– Kan jag hjälpa dig?<br><br>Bakom henne, i hallen, står någon i din jacka och ler med fel sorts ögon.<br><br>Dagen efter sitter en ny efterlysning på lyktstolpen vid Västra Torggatan. Fotot är taget bakifrån. Någon sitter på en bänk med en kopp kaffe.<br><br>Ingen ringer.';
  if(s.k.slut==='skift') return 'Du sätter dig vid maskinen.<br><br>Skiftschemat på väggen har tretton kort nu, och det sista är inte nytt längre. Det har alltid suttit där.<br><br>Maskinen andas. Du andas i samma takt.<br><br>I den riktiga staden går en man i sextioårsåldern över Stora Torget i en rock från nittiotalet. Han går till Älvgatan. Han ringer på. Ellen öppnar, och sedan står de bara där, länge, i dörren.<br><br>Varje natt efter det ångar det ur brunnen på Västra Torggatan.'+(glomd?' Ellen går förbi den ibland. Hon stannar och känner värmen mot ansiktet. Hon vet inte varför hon blir så ledsen.':' Ellen går dit ibland, sent, och står och känner värmen mot ansiktet. Hon säger något. Det är ditt namn.');
  return 'Klockan slår tretton.<br><br>Du står varken i tornet eller vid maskinen. Du står på torget, mitt i snön, och räknar. Alla gör det.<br><br>När du kommer till tretton finns det ingen fjortonde natt.<br><br>Det finns bara en bänk, en kopp kaffe som aldrig kallnar, och en klocka som slår tretton varje natt för någon annan.';
};

// Gestalten på torget, natt för natt. Den står alltid på samma ställe i bilden: det som förändras är det du hör, det kameran gör och det som händer på exakt rätt textslag.
const GEST = {2:'Den står där igen. På exakt samma ställe, med samma paraply.\n\nDu går mot den. Elva steg. Tolv. När du stannar hör du ett trettonde, alldeles framför dig, i snön.\n\nDen har inte rört sig.\n\n<!--rv-->Du blinkar.\n\nParaplyet ligger kvar i snön. Uppochner, som i går.',3:'Den står kvar. Du står kvar.\n\n<!--fx:zoom-->Du har inte tagit ett steg. Ändå är den närmare nu. Du ser snön på axlarna. Lagningen vid fickan, med grått garn, som hon sydde.\n\n<!--rv-->Du blinkar.\n\nParaplyet ligger kvar. Snön under det är torr.',4:'Den står med ryggen mot dig, som alltid.\n\n<!--fx:face-->En enda bildruta står den vänd mot dig.\n\nSedan står den med ryggen mot dig igen. Du vet vad du såg. Du vill inte veta det.\n\n<!--rv-->Du blinkar.',5:'Gatlyktorna runt torget surrar, alla på en gång.\n\n<!--fx:blackout-->Mörkt. Du hör snön knarra. Under skor som inte är dina. Alldeles intill dig, och sedan tillbaka, steg för steg, till där den stod.\n\nLjuset kommer tillbaka. Den står där den stod.\n\n<!--rv-->Du blinkar.',6:'Det är så tyst att du hör den andas. I takt med dig.\n\nDu håller andan. Den håller andan.\n\n<!--ljud:breath-->Du andas ut. Den andas ut, en halv sekund efter. Som någon som härmar och nästan har lärt sig.\n\n<!--rv-->Du blinkar.',7:'<!--fx:freeze-->Snön stannar i luften. Varje flinga hänger stilla, över hela torget.\n\nDet enda som rör sig är den. Den lutar huvudet åt sidan, långsamt, som när någon lyssnar efter ett namn.\n\n<!--rv-->Du blinkar.',8:'<!--fx:strike-->Domkyrkan slår. Tre slag, mitt i natten, på fel tid.\n\nVid varje slag sänker den huvudet, lite, som när man räknar tyst för sig själv.\n\nVid det tredje lyfter den inte huvudet igen.\n\n<!--rv-->Du blinkar.',9:'Du går inte fram. Du har bestämt dig för det.\n\n<!--fx:zoom-->Den är närmare ändå. Nu ser du halsduken. Den är knuten med hennes dubbla knut. Den har haft tid att lära sig.\n\n<!--rv-->Du blinkar.',10:'<!--fx:upsnow-->Snön runt den börjar falla uppåt. Från marken, långsamt, upp i mörkret.\n\nUnder paraplyet är den alldeles torr. Den har inte varit ute i snön i natt. Den har bara stått här och väntat på att du skulle komma.\n\n<!--rv-->Du blinkar.',11:'Någon lägger en hand på din axel. Du ser den inte. Du känner tyngden, och kylan genom jackan.\n\nFramför dig står den kvar, med båda händerna om paraplyet.\n\n<!--ljud:breath-->Du räknar händerna. Det blir tre.\n\n<!--rv-->Du blinkar.',12:'Den står kvar. Det är tolfte natten. Du vet att den vet det.\n\n<!--fx:face-->Den har vänt sig. En bildruta. Sedan inte.\n\nI den bildrutan hann du se att den inte har något ansikte än. Den väntar på ditt.\n\n<!--rv-->Du blinkar.',13:'Den står där, som första natten. Med ryggen mot dig, vänd mot Rådhuset. Som du.\n\nNi tittar på samma klocka.\n\n<!--ljud:breath-->Ni andas i samma takt nu. Du vet inte längre vem som började.\n\n<!--rv-->Du blinkar.'};
const GEST_NOTE = {2:'Den stod där igen. Jag hörde ett trettonde steg',3:'Den kom närmare utan att röra sig. Lagningen på jackan var hennes',4:'Den vände sig mot mig. En enda bildruta',5:'Lyktorna slocknade. Något gick fram till mig i mörkret och tillbaka',6:'Den andas i takt med mig. Nästan',7:'Snön stannade i luften. Den lyssnade efter ett namn',8:'Klockan slog tre slag. Den räknade',9:'Den kom närmare igen. Halsduken var knuten med hennes knut',10:'Snön föll uppåt. Den har bara stått och väntat',11:'En hand på min axel. Den hade båda sina på paraplyet',12:'Den har inget ansikte än. Den väntar på mitt',13:'Vi tittade på samma klocka. Vi andades i samma takt'};
// Lappen på bänken (gul, hopvikt, syns i bilden när gestalten är borta)
const LAPP = {1:'Vänta här. Jag kommer strax tillbaka.',2:'Du gick hem utan mig.',3:'Jag har din nyckel nu. Den passar.',4:'Hon sa godnatt till mig i går. Hon märkte ingenting.',5:'Jag har lärt mig hur du går.',6:'Någon ringde till dig. Jag svarade. De märkte ingen skillnad.',7:'Jag skriver med din hand nu. Ser du?',8:'Jag har slutat behöva sova. Du har inte.',9:'Snart är det jag som sitter på bänken och du som står.',10:'Du har glömt hur hennes röst låter. Jag minns den.',11:'Det finns bara plats för en av oss på fotot.',12:'Gå inte hem i natt. Jag är redan där.',13:'Nu.'};
export const SPOTS = {
  torget: [
    {id:'figur', x:.504, y:.565, label:'Gestalten', key:true, when:s=>!s.f.torgetB,
      act:(s,a)=>{a.sfx('glitch');a.reveal();s.f.torgetB=1;const first=!s.k.figur;s.k.figur=1;a.note(first?'Den bar min jacka. Spåren var mina. De gick mot Kungsgatan':'Gestalten: '+(GEST_NOTE[Math.min(13,s.night)]||GEST_NOTE[2]));
        a.say(first?'Den står med ryggen mot dig, under ett svart paraply. Din jacka. Din halsduk, med hålet som aldrig blev lagat. Den står som du står, med vikten på vänster fot.\n\nDu säger något. Den vänder sig inte om.\n\n<!--rv-->Du blinkar.\n\nDen är borta. Paraplyet ligger kvar i snön, uppochner, där den stod.\n\nBortom det börjar spår mot Kungsgatan. Du ställer din fot bredvid ett av dem. Samma storlek. Samma slitna klack.':(GEST[Math.min(13,s.night)]||GEST[2]));}},
    {id:'bank', x:.30, y:.69, label:'Bänken',
      act:(s,a)=>{
        if(s.f.torgetB&&LAPP[s.night]&&!s.f.lapp){s.f.lapp=1;a.sfx('page');a.note('Lappen på bänken: '+LAPP[s.night]);
          return a.say('På bänken ligger en gul lapp, hopvikt två gånger. Den är torr, fast det snöar.\n\nDu viker upp den. Handstilen är din.\n\n<em>'+LAPP[s.night]+'</em>');}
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

for(const [node,list] of Object.entries(VERK_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);
for(const [node,list] of Object.entries(ACT34_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);

// ---------- O'Learys (natt 9–11): sportbaren där alla tittar på samma sak ----------
// Från natt 9 ser O'Learys inte ut som förut (NODE_KIMG). Skärmarna visar torget uppifrån. Tolv öl står och väntar.
// I bowlinghallen står barnkängor i stället för käglor.
export const NODE_KIMG = { ol_in:['ol_in_x',9], ol_bar:['ol_bar_x',9], ol_bowl:['ol_bowl_x',9] };
STEPS.splice(STEPS.findIndex(x=>x.id==='ett9'),0,
  {id:'ol1', goal:'Alla skärmar på O\'Learys visar samma sak. Gå dit', node:'ol_in', done:s=>s.k.ol1, hint:['Det lyser blått ur O\'Learys fönster, fast allt annat är släckt.','Gå in på O\'Learys och titta på skärmarna.']});
STEPS.splice(STEPS.findIndex(x=>x.id==='ett10'),0,
  {id:'ol2', goal:'Någon har beställt tolv öl på O\'Learys. Gå till baren', node:'ol_bar', done:s=>s.k.ol2, hint:['Telefonen surrade: ett kvitto från O\'Learys.','Gå in på O\'Learys, till baren, och rör vid glasen.']});
STEPS.splice(STEPS.findIndex(x=>x.id==='ett11'),0,
  {id:'ol3', goal:'Någon spelar på bana tretton. Bowlinghallen på O\'Learys', node:'ol_bowl', done:s=>s.k.ol3, hint:['Klotet rullar tillbaka av sig självt.','Gå till bowlinghallen på O\'Learys och rör vid banan.']});
FEED.push(
  {id:'ol10', night:10, at:240, from:'O\'Learys', txt:()=>'Kvitto. Bord 13. 12 st stor stark, 1 kaffe. Betalt kontant 13 december 1999. Välkommen åter.'},
  {id:'ol11', night:11, at:300, from:'Okänt nummer', txt:()=>'Din tur att slå.'});
const OL_SPOTS = {
  ol_in: [
    {id:'skarmarna', x:.8, y:.3, label:'Skärmarna', key:true, when:s=>s.night>=9&&!s.k.ol1,
      act:(s,a)=>{ s.k.ol1=1; a.sfx('static'); a.note('O\'Learys: alla skärmar visade torget uppifrån. Den på bänken var jag. En sekund visade de mig, här, bakifrån');
        a.say('Alla skärmar visar samma bild. Stora Torget, uppifrån, som från en kamera högt uppe i Domkyrkans torn. Snö. En bänk. Någon sitter på bänken.\n\nDet är du. Din jacka. Din halsduk. Du sitter alldeles stilla med en kopp i handen.\n\nSom du tittar vänder den på bänken huvudet och ser rakt upp i kameran.\n\nBilden hoppar. En enda sekund, på alla skärmar på en gång, visar de den här lokalen. Entrén. Stolen i mitten. Dig, bakifrån. Och någon alldeles bakom dig.\n\nSedan är det torget igen, som om ingenting har hänt.\n\nDu vänder dig inte om. Det står ingen där. Du känner ändå någons andedräkt i nacken.'); }},
  ],
  ol_bar: [
    {id:'glasen', x:.4, y:.56, label:'Glasen', key:true, when:s=>s.night>=10&&!s.k.ol2,
      act:(s,a)=>a.choose('Tolv glas i rad längs bardisken. Fulla, med skum som just har slagit sig till ro. Ingen har druckit.\n\nVid varje glas står en barstol utdragen, och vriden, som om tolv personer reste sig samtidigt mitt i en mening.\n\nVid den trettonde platsen finns inget glas. Bara en blöt ring på disken, och en kaffekopp.\n\nSkummet i glasen rör sig inte. Inte ens när du andas på det.',
        [['Lyft ett glas',()=>{ s.k.ol2=1; s.k.olglas=1; a.sfx('glitch'); a.note('O\'Learys: under ett av ölglasen låg en efterlysning. Fotot var på mig');
            a.say('Glaset är iskallt och tyngre än det ska vara.\n\nUnder det ligger ett ihopvikt papper, torrt fast det borde vara blött. En efterlysning.\n\n<em>FÖRSVUNNEN. Nattportier, 33 år. Sågs senast på Stora Torget natten till den 13 december.</em>\n\nÅrtalet saknas. Fotot är på dig.\n\nNär du ställer ner glaset står alla de andra elva lyfta. Svävande, en centimeter över disken. Och sedan, mycket långsamt, ner igen.'); }],
         ['Rör inget',()=>{ s.k.ol2=1; a.sfx('whisper'); a.note('O\'Learys: tolv orörda glas och en kaffekopp på den trettonde platsen. Jag rörde inget');
            a.say('Du rör inget.\n\nNär du backar ut från baren hör du det bakom dig: tolv glas som ställs ner mot disken, på exakt samma gång.\n\nOch en kaffekopp som någon sätter ner, lite efter de andra, försiktigt, som för att inte väcka någon.'); }]]) }
  ],
  ol_bowl: [
    {id:'banan', x:.5, y:.62, label:'Bana 13', key:true, when:s=>s.night>=11&&!s.k.ol3,
      act:(s,a)=>a.say('Bara en bana är tänd. Längst bort, där käglorna borde stå, står kängor. Tretton par barnkängor, uppställda i triangel. Blöta av smält snö.\n\nKlotet ligger mitt på banan, täckt av rimfrost. Det rullar sakta tillbaka till dig av sig självt och stannar vid dina fötter.\n\nAlla skärmar ovanför banorna lyser rött. <em>13</em>.\n\nDu måste slå. Du vet det utan att någon säger det.',
        ()=>a.stare({title:'Sikta. Släpp inte',btn:'Sikta',near:['','Något sitter på huk bakom käglorna.','Det har rest sig.','Det står på banan.'],
          win:()=>{ s.k.ol3=1; a.sfx('crack'); a.note('O\'Learys: jag slog ut tretton par kängor. Tavlan skrev mina initialer i den trettonde rutan');
            a.say('Klotet rullar tyst, alldeles för tyst, hela vägen.\n\nAlla kängorna faller. Det låter inte som käglor. Det låter som barn som sätter sig ner i snön.\n\nMaskinen ställer upp dem igen. Tretton par. Ett av paren är större nu. Vuxna kängor, blöta, med snöre som har frusit.\n\nSiffran på skärmarna står kvar. Men i den lilla rutan under den, där spelarens namn ska stå, står två bokstäver.\n\n<em>R. E.</em>'); },
          lose:()=>{ s.k.ol3=1; s.k.ol3miss=1; a.sfx('glitch'); a.note('O\'Learys: jag släppte för tidigt. Ett par kängor blev stående. Sedan gick de');
            a.say('Klotet går snett. Alla kängor faller, utom ett par, längst bak.\n\nDe står kvar. Sedan hör du dem. Små steg, blöta, över banan, mot dig.\n\nStegen stannar en meter framför dig. Där finns ingenting.\n\nSedan går de förbi dig, så nära att det drar kallt om benen, och ut genom dörren.'); }})) }
  ]
};
for(const [node,list] of Object.entries(OL_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);
// fler saker på långa gator
ROAD.push(
  {id:'kor', sfx:'whisper', txt:'Ur en dagvattenbrunn hörs barn som sjunger. Det är ingen sång. Det är räkning, i kör, långsamt, med en melodi som en psalm.\n\nDe kommer till tolv. De väntar.\n\nDu inser att de väntar på dig.'},
  {id:'vagn', sfx:'roll', txt:'Bakom dig, på andra sidan gatan, rullar något. Små hjul i snön, sakta, utan steg bredvid.\n\nLjudet stannar. Sedan ringer en mobil, dovt, som genom ett täcke.\n\nDu vet utan att titta vems nummer det är. Det är ditt.'},
  {id:'dockor', sfx:'breath', txt:'Alla skyltdockor i skyltfönstren längs gatan står vända ut mot gatan nu. Mot dig.\n\nDen närmaste har din halsduk. Med hålet.\n\nDu går förbi. I ögonvrån ser du att deras huvuden följer med.'},
  {id:'tv', sfx:'static', txt:'I ett mörkt fönster på första våningen står en tv på. Den visar gatan. Den visar dig, just nu, bakifrån.\n\nPå tv:n står någon alldeles bakom dig.\n\nDu vänder dig om. Gatan är tom.\n\nNär du tittar på tv:n igen står den närmare.'});

// ---------- Sex nya avsnitt (dubbel speltid), på bilder som redan finns ----------
// Nattbussen på Järnvägsgatan, Värmlands museum, Operan, Kungsgatan mot sjukhuset, Vikenpassagen mot Mariebergsskogen, Hamngatan.
// Varje avsnitt är två delar på två nätter, i delar av stan där spelet inte har varit förut.
// Stegen räknas som klara om natten redan har gått förbi (gamla sparningar fastnar inte).
const BUSS = 'v197_224', MUSEUM = 'museum', OPERAN = 'operan', OSTER = 'v125_214', VIKEN = 'v130_131', HAMN = 'v69_73';
const ADD = (night, ...st) => STEPS.splice(STEPS.findIndex(x=>x.id==='ett'+night),0,...st.map(x=>({...x,done:s=>x.ok(s)||s.night>night})));
ADD(2,
  {id:'st1', goal:'En nattbuss står på Järnvägsgatan. Den har väntat länge', node:BUSS, ok:s=>s.k.st1,
   hint:['Linje 6 går inte på natten. Ändå står den där.','Gå till Järnvägsgatan, längst ner mot stationen, och rör vid bussen.']},
  {id:'st2', goal:'Läs tidtabellen vid hållplatsen', node:BUSS, ok:s=>s.k.st2,
   hint:['Någon har satt upp en ny tidtabell.','Rör vid hållplatsskylten bredvid bussen på Järnvägsgatan.']});
ADD(3,
  {id:'st3', goal:'Nattbussen har öppnat dörrarna. Kliv fram', node:BUSS, ok:s=>s.k.st3,
   hint:['Biljetten i din ficka saknar mål.','Gå till bussen på Järnvägsgatan, rör vid dörren och skriv: hem.']});
ADD(4,
  {id:'mu1', goal:'Värmlands museum har öppet mitt i natten. Gå dit', node:MUSEUM, ok:s=>s.k.mu1,
   hint:['En ficklampa går sin runda bakom glaset. Ingen håller i den.','Gå till Värmlands museum vid Sandgrund och rör vid glasfasaden.']});
ADD(5,
  {id:'mu2', goal:'Tre föremål ligger i snön utanför museet. Bär in dem i den ordning de försvann', node:MUSEUM, ok:s=>s.k.mu2,
   hint:['Väggen i källaren under biblioteket. Åren står där.','Rör vid fickuret (1913), sedan hörlurarna (1926), sist tidningsväskan (1937).']});
ADD(6,
  {id:'op1', goal:'Operan repeterar mitt i natten. Gå dit', node:OPERAN, ok:s=>s.k.op1,
   hint:['Ett fönster är tänt. Någon står i det.','Gå till Värmlandsoperan vid bron och rör vid affischen vid dörren.']},
  {id:'op2', goal:'Titta in genom det tända fönstret', node:OPERAN, ok:s=>s.k.op2,
   hint:['På scenen spelas något du känner igen.','Rör vid det tända fönstret på Operan.']});
ADD(7,
  {id:'op3', goal:'Sista akten. Stå kvar vid dörren tills ridån går ner', node:OPERAN, ok:s=>s.k.op3,
   hint:['Applådera inte. Gå inte.','Rör vid dörrarna på Operan och håll fingret kvar så länge knappen syns.']});
ADD(8,
  {id:'sj1', goal:'Sjukhuset ringde. Gå österut på Kungsgatan, mot sjukhuset', node:OSTER, ok:s=>s.k.sj1,
   hint:['Där Kungsgatan tar slut i öster pekar en skylt mot sjukhuset.','Gå till slutet av Kungsgatan i öster och rör vid skylten.']});
ADD(9,
  {id:'sj2', goal:'Porttelefonen på Kungsgatan ringer. Det är BB', node:OSTER, ok:s=>s.k.sj2,
   hint:['Sköterskan har din journal framför sig.','Gå till slutet av Kungsgatan i öster och rör vid porttelefonen.']});
ADD(10,
  {id:'ma1', goal:'Ett positiv spelar bortom Vikenpassagen. Gå dit', node:VIKEN, ok:s=>s.k.ma1,
   hint:['Mariebergsskogen ligger åt det hållet. Karusellen är stängd för vintern.','Gå till Vikenpassagen och rör vid lyktstolpen.']});
ADD(11,
  {id:'ma2', goal:'Det sitter en lapp på varje lyktstolpe vid Vikenpassagen. Läs dem i ordning', node:VIKEN, ok:s=>s.k.ma2,
   hint:['Lapparna har romerska siffror. Läs från I till XIII.','Rör vid lapparna och skriv: stanna kvar här.']},
  {id:'po1', goal:'En arkivkartong från polisen ligger i snön på Hamngatan', node:HAMN, ok:s=>s.k.po1,
   hint:['Barnet på bänken 1999 sa bara en sak.','Gå till Hamngatan, rör vid kartongen och skriv: någon räknade i stället.']});
ADD(12,
  {id:'po2', goal:'Det finns en akt till i kartongen. Den är daterad i morgon', node:HAMN, ok:s=>s.k.po2,
   hint:['Pärmen ligger överst nu.','Gå till Hamngatan och rör vid akten i kartongen.']});

// meddelanden i telefonen som drar dig mot de nya platserna
FEED.push(
  {id:'st_sms', night:2, at:150, from:'Värmlandstrafik', txt:()=>'Linje 6 avgår 00:44 från Järnvägsgatan. Bussen väntar på en resenär. Välkommen ombord.'},
  {id:'mu_sms', night:4, at:120, from:'Värmlands museum', txt:()=>'Ny utställning i natt: DE SOM GICK. Fri entré. Vi har sparat en plats åt dig.'},
  {id:'op_sms', night:6, at:140, from:'Värmlandsoperan', txt:()=>'Påminnelse: din föreställning börjar 00.13. Rad 13, plats 13. Insläpp sker inte efter att ridån gått upp.'},
  {id:'sj_sms', night:8, at:120, from:'Sjukhuset', txt:()=>'Hej. Vi saknar en uppgift i din journal. Kom förbi när du har tid. Vi har öppet hela natten.'},
  {id:'ma_sms', night:10, at:160, from:'Okänt nummer', txt:()=>'åker du med mig? bara ett varv'},
  {id:'po_sms', night:11, at:140, from:'Polisen', txt:()=>'Ärende K-13/1999 har återupptagits. Du ombeds inte lämna orten.'});

const NEW_SPOTS = {
  [BUSS]: [
    {id:'bussen', x:.54, y:.56, label:'Bussen', key:true, when:s=>s.night>=2&&!s.k.st1,
      act:(s,a)=>{ s.k.st1=1; a.sfx('static'); a.note('Järnvägsgatan: en nattbuss full av kläder på sätena. Tomma, som om de som bar dem bara hade upphört');
        a.say('Bussen står med motorn igång. Avgaserna hänger i luften och rör sig inte.\n\nFörarplatsen är tom. Skylten där destinationen ska stå bläddrar, bokstav för bokstav, och stannar aldrig.\n\nInne i bussen är det tänt. Varje säte är upptaget. Av kläder. En rock, sittande, med armarna i knät. En klänning med handväskan i famnen. En liten jacka med vantarna kvar i ärmarna.\n\nDe sitter som människor sitter. Det finns ingen i dem.\n\nEn plats är tom, längst bak, vid fönstret. Där ligger bara en halsduk.\n\nMed ett hål i.'); }},
    {id:'tidtabellen', x:.68, y:.46, label:'Hållplatsen', key:true, when:s=>s.night>=2&&s.k.st1&&!s.k.st2,
      act:(s,a)=>{ s.k.st2=1; a.sfx('page'); a.note('Hållplatsen: en biljett stämplad 13 december 1913, 00:44. Till: tomt');
        a.say('Tidtabellen bakom plexiglaset är ny. Alla rader är tomma utom en.\n\n<em>Linje 6 · 00:44 · Mot: </em>\n\nDestinationen saknas.\n\nI springan under skylten sitter en biljett instucken. Gammal kartong, gulnad, med en stämpel som ännu inte har torkat:\n\n<em>13 DEC 1913 · 00:44 · Från: Karlstad · Till:</em>\n\nRaden efter <em>Till</em> är tom.\n\nDu stoppar den i fickan. Den är varm, som en hand.'); }},
    {id:'dorren', x:.47, y:.56, label:'Dörren', key:true, when:s=>s.night>=3&&(s.k.st2||s.night>2)&&!s.k.st3,
      act:(s,a)=>a.ask('Bussdörrarna öppnas med en suck. Ljuset därinne är gult och varmt.\n\nPå förarplatsen ligger en biljettång. Den väntar på din biljett, och på raden efter <em>Till</em>.\n\nI fickorna på kläderna på sätena sitter biljetter. Alla har samma mål, i olika handstilar.',
        ['hem','hemåt','älvgatan','hemtillälvgatan','tillälvgatan','hemtillellen','ellen','tillellen','hemma'],
        ()=>{ s.k.st3=1; s.k.biljett=1; a.sfx('crack'); a.note('Järnvägsgatan: jag skrev hem på biljetten. Dörrarna stängdes framför mig. Hålet i biljetten sitter där Älvgatan ska stå');
          a.say('Du skriver: <em>hem</em>.\n\nTången klipper av sig själv. Ett torrt klick, som en gren som går av i kylan.\n\nDörrarna stängs framför dig, med samma suck.\n\nBussen åker inte. Den står kvar med motorn igång, som den har stått hela natten. Den väntar inte på dig. Den väntar på någon annan.\n\nI fönstren vänder sig kläderna mot dig, alla på samma gång, och tittar ut på dig med ingenting.\n\nDu tittar på biljetten. Hålet sitter mitt i ordet. Nu när du läser det igen står det inte hem. Det står <em>Älvgatan</em>.'); },
        ['Tången rör sig inte.','Kläderna på sätena skulle alla till samma ställe. Dit man bor.','Skriv: hem.'])},
    {id:'portarna', x:.88, y:.52, label:'Portarna', when:s=>s.night>=2&&!s.f.stport,
      act:(s,a)=>{ s.f.stport=1; a.sfx('breath'); a.say('Stora plåtportar, gamla, mot det som en gång var godsmagasinet vid stationen.\n\nInifrån hörs ett tåg. Långt borta, som genom många väggar. Det kommer närmare men aldrig fram.\n\nPå portarna har någon skrivit med krita, högt upp, högre än någon når: <em>VÄNTSAL</em>.'); }}
  ],
  [MUSEUM]: [
    {id:'glaset', x:.86, y:.52, label:'Glasfasaden', key:true, when:s=>s.night>=4&&!s.k.mu1,
      act:(s,a)=>{ s.k.mu1=1; a.sfx('swell'); a.note('Värmlands museum: genom glaset en ny monter, DE SOM GICK. Den var tom. En ficklampa gick sin runda utan vakt');
        a.say('Glaset är immigt, inifrån, som om någon har stått och andats mot det länge.\n\nInnanför står en monter som inte fanns förut. På skylten: <em>DE SOM GICK. Ur samlingarna.</em>\n\nMontern är tom. Tre skyltar på mörkt sammet, utan föremål, utan årtal.\n\nLängst in i salen går en ficklampa sin runda, sakta, längs väggarna. Den lyser på varje monter i tur och ordning. Ingen håller i den.\n\nNär den kommer fram till den tomma montern stannar den. Länge.\n\nSedan vänder den sig mot glaset. Mot dig.'); }},
    {id:'fonstren', x:.2, y:.53, label:'Fönstren', when:s=>s.night>=4&&!s.f.muentre,
      act:(s,a)=>{ s.f.muentre=1; a.sfx('breath'); a.say('Fönstren är svagt upplysta. Där inne är det tomt.\n\nPå en stol precis innanför glaset hänger en vaktuniform, prydligt, med mössan på sitsen. I bröstfickan en lapp med rundan uppskriven: tretton montrar, i tur och ordning.\n\nDen sista raden är överstruken och skriven igen, med en annan handstil:\n\n<em>14. Den nya.</em>'); }},
    ...[['uret','Fickuret',.22,.7,1,'Urmakarens fickur. Visarna står på tretton över tolv. Det tickar en gång när du lyfter det, sedan aldrig mer.'],
        ['lurarna','Hörlurarna',.36,.77,2,'Telefonistens hörlurar. Sladden är avklippt, men när du håller dem nära örat hör du en växel. Någon säger: <em>Ett ögonblick, jag kopplar.</em>'],
        ['vaskan','Tidningsväskan',.64,.74,3,'Tidningsbudets väska. Den är full av tidningar, alla från samma dag, alla med samma förstasida: ett tomt torg i snö.']]
      .map(([id,label,x,y,n,txt])=>({id, x, y, label, key:true, when:s=>s.night>=5&&(s.k.mu1||s.night>4)&&!s.k.mu2,
        act:(s,a)=>{ s.f.museq=s.f.museq||[];
          if(s.f.museq.length+1===n){ s.f.museq.push(n); a.sfx('tick');
            if(n<3) return a.say(txt+'\n\nDu bär det till glaset. När du ser upp ligger det redan i montern därinne, främst. Skylten under det fylls i av sig själv: <em>'+['','1913','1926'][n]+'</em>.');
            s.k.mu2=1; a.note('Museet: jag bar in föremålen i den ordning de försvann. En fjärde skylt fylldes i: nattportier, 2026');
            return a.say(txt+'\n\nSkylten fylls i: <em>1937</em>.\n\nFicklampan därinne släcks.\n\nI montern, längst bak, där det var tomt, ligger nu en fjärde sak. En namnskylt i mässing, den sortens som sitter på kavajen i en hotellreception.\n\n<em>R. Ek · Nattportier</em>\n\nSkylten under den fylls i långsamt, siffra för siffra, som om någon tvekade:\n\n<em>2026</em>'); }
          s.f.museq=[]; a.sfx('whisper');
          return a.say('Du lyfter det. När du ser ner ligger alla tre föremålen tillbaka i snön, där de låg, som om du aldrig hade rört dem.\n\nFicklampan bakom glaset lyser rakt på dig nu.\n\nNågon har lagt ut dem i en viss ordning. Den som först försvann ska bäras in först.'); }}))
  ],
  [OPERAN]: [
    {id:'affischen', x:.47, y:.66, label:'Affischen', key:true, when:s=>s.night>=6&&!s.k.op1,
      act:(s,a)=>{ s.k.op1=1; a.sfx('page'); a.note('Operan: affischen för i natt. Klockan 13, en natt i tretton akter. Alla roller spelas av Ingen');
        a.say('En affisch, nyuppsatt. Klistret är fortfarande blött.\n\n<em>KLOCKAN 13. En natt i tretton akter. Premiär i natt 00.13.</em>\n\nRollistan: Nattportieren. Ellen. Gestalten. Statyn. Rösten i radion. Mannen från 1999.\n\nVid varje roll står samma sak där skådespelarens namn borde stå:\n\n<em>Ingen.</em>\n\nLängst ner, med mindre stil: <em>Föreställningen spelas tills publiken har gått. Publiken går inte.</em>'); }},
    {id:'fonstret', x:.506, y:.47, label:'Det tända fönstret', key:true, when:s=>s.night>=6&&s.k.op1&&!s.k.op2,
      act:(s,a)=>{ s.k.op2=1; a.sfx('swell'); a.note('Operan: genom fönstret såg jag min natt spelas. Stadshotellets reception, 23.58. Den som spelade mig vände ryggen mot salongen hela tiden');
        a.say('I fönstret står någon, svart mot ljuset. Du ser bara konturen.\n\nBakom den, längre in, syns scenen. Stadshotellets reception. Disken, nyckelfacken, gästboken. Klockan på väggen visar 23.58.\n\nNågon står bakom disken i din jacka och skriver i gästboken. Skådespelaren vänder hela tiden ryggen mot salongen. Även när han går, även när han tar telefonen ur fickan.\n\nGestalten i fönstret har inte rört sig. Den har inte tittat på scenen en enda gång.\n\nDen tittar ut. Ner. På dig.'); }},
    {id:'dorrarna', x:.57, y:.67, label:'Dörrarna', key:true, when:s=>s.night>=7&&(s.k.op2||s.night>6)&&!s.k.op3,
      act:(s,a)=>a.say('Dörrarna står på glänt. Därinne är sista akten. Du hör den genom springan: snö som faller, en bänk som knarrar, någon som andas långsamt.\n\nDu vet hur det här slutar. Du vet att du inte ska applådera, och att du inte ska gå.',
        ()=>a.stare({title:'Stå kvar. Applådera inte',btn:'Stå kvar',near:['','Därinne fälls stolar ner, en i taget.','Det sitter någon i varje rad nu.','Någon andas genom springan, mot ditt ansikte.'],
          win:()=>{ s.k.op3=1; a.sfx('crack'); a.note('Operan: jag stod kvar tills ridån gick ner. Dörrarna var varma');
            a.say('Du står kvar.\n\nDärinne reser sig någon från bänken på scenen. Du hör det, stegen, och sedan tystnaden när någon vänder sig om mot salongen.\n\nIngen applåderar.\n\nRidån går ner. Det låter som snö som glider av ett tak.\n\nNär du lägger handen på dörren är den varm, som om någon har stått och lutat sig mot den från andra sidan. Hela föreställningen.'); },
          lose:()=>{ s.k.op3=1; s.k.op3miss=1; a.sfx('glitch'); a.note('Operan: jag applåderade. Hela den tomma salongen applåderade tillbaka');
            a.say('Händerna slår ihop sig av sig själva. En gång.\n\nHela salongen svarar. Hundratals händer, därinne i mörkret, i samma takt.\n\nApplåderna håller på länge. De slutar inte för att de är klara. De slutar mitt i, alla på samma gång, som när någon vrider av en kran.\n\nI det tända fönstret ovanför dig står gestalten kvar. Nu står den närmare glaset.'); }})) }
  ],
  [OSTER]: [
    {id:'skylten', x:.81, y:.57, label:'Skylten', key:true, when:s=>s.night>=8&&!s.k.sj1,
      act:(s,a)=>{ s.k.sj1=1; a.sfx('tick'); a.note('Kungsgatan i öster: skylten mot sjukhuset. Under den en ny skylt: BB. Där låg ett id-band, mitt, 13/12 1993 00.13');
        a.say('En blå skylt pekar österut, ut ur stan. <em>Sjukhus</em>.\n\nUnder den sitter en mindre, som inte fanns förut. Vit, med röda bokstäver: <em>BB. Öppet hela natten.</em>\n\nRunt stolpen, fastknutet som en snodd, sitter ett id-band. Ett sånt som nyfödda får runt handleden. Plasten har gulnat.\n\n<em>13/12 1993 · 00.13 · Barn</em>\n\nDet är så litet att det inte går runt ett finger.\n\nLångt bort längs gatan, där lyktorna tar slut, hörs en ambulans. Den kommer inte närmare. Den åker åt andra hållet, hela tiden, och låter ändå lika nära.'); }},
    {id:'soporna', x:.26, y:.72, label:'Soptunnorna', when:s=>s.night>=8&&!s.f.sjsop,
      act:(s,a)=>{ s.f.sjsop=1; a.sfx('breath'); a.say('Soptunnorna står i rad, fulla av snö. Ur locket på den sista sticker ett hörn av en sjukhusfilt, gul och blå, den sortens som de lindar barn i.\n\nDu drar i den. Den sitter fast, som om något håller i den från andra hållet.\n\nSedan släpper den. Filten är tom och varm.'); }},
    {id:'porttelefonen', x:.86, y:.7, label:'Porttelefonen', key:true, when:s=>s.night>=9&&(s.k.sj1||s.night>8)&&!s.k.sj2,
      act:(s,a)=>a.choose('Porttelefonen surrar. Du lyfter på luren.\n\n– BB, nattskiftet, säger en kvinna. Hon låter trött, och mycket långt borta, som genom snö. – Jag har din journal här. Det är en rad jag inte förstår.\n\nHon läser:\n\n– <em>Kl. 00.13: Barnet fött. Andas inte. Kl. 00.13: Barnet andas.</em> Samma minut två gånger. Någon har skrivit i marginalen: <em>tretton sekunder emellan. Vem räknade?</em>\n\nHon tystnar.\n\n– Och sedan en rad till. Med kulspetspenna. Den står inte här när jag tittar direkt på den. <em>13 december 2026, kl. 00.13.</em> Resten är tomt.\n\nPå väggen i källaren under biblioteket stod det: <em>1995. Sjuksköterska, nattskift.</em>\n\n– Vad vill du att jag ska göra med den?',
        [['Be henne stryka den',()=>{ s.k.sj2=1; s.k.journal='struken'; a.sfx('crack'); a.note('Porttelefonen: BB-sköterskan strök den sista raden i min journal. Den kom tillbaka');
            a.say('– Stryk den, säger du.\n\nDu hör pennan i luren. Hårt, fram och tillbaka.\n\nSedan blir hon tyst. Länge.\n\n– Den kom tillbaka, säger hon. – Den står där igen. Nu står det mer.\n\n<em>13 december 2026, kl. 00.13: Barnet slutade räkna.</em>\n\nLinjen bryts. Det surrar i luren, som en växel där alla linjer är upptagna.'); }],
         ['Be henne låta den stå',()=>{ s.k.sj2=1; s.k.journal='kvar'; a.sfx('whisper'); a.note('Porttelefonen: jag lät den sista raden i min journal stå. Sköterskan sa att den skrev färdigt sig själv');
            a.say('– Låt den stå, säger du.\n\n– Okej, säger hon. Hon låter lättad.\n\nDu hör en penna i luren, ett kort klotter, fast hon säger att hon inte skriver.\n\n– Nu står det något, säger hon. <em>Väntar.</em>\n\nSedan, mycket tyst, som om hon har vänt sig bort från luren:\n\n– Är det du som står bakom mig?\n\nLinjen bryts.'); }]]) }
  ],
  [VIKEN]: [
    {id:'lyktan', x:.43, y:.52, label:'Lyktstolpen', key:true, when:s=>s.night>=10&&!s.k.ma1,
      act:(s,a)=>{ s.k.ma1=1; a.sfx('swell'); a.note('Vikenpassagen: ett positiv spelade från Mariebergsskogen. Barnskratt utan barn. En lapp på lyktstolpen, en bokstav');
        a.say('Från andra sidan husen, där Mariebergsskogen ligger igenbommad för vintern, spelar ett positiv. Tre toner, om och om igen.\n\nDet hörs skratt. Barnskratt, högt uppifrån, som när ett barn rider på en karusellhäst och tittar på någon vid staketet och vill att den ska se.\n\nDet finns ingen ström där borta. Inte en lampa är tänd.\n\nPå lyktstolpen sitter en lapp, fastknuten med ett snöre. En enda bokstav, skriven med kritor, och en romersk siffra.\n\n<em>VII · K</em>\n\nDu ser dig om. Det sitter en lapp på varje lyktstolpe runt det öppna torget. Tretton stycken.\n\nLyktorna surrar i kylan. Alla lyser. Ingen av dem lyser på dig.'); }},
    {id:'lapparna', x:.5, y:.74, label:'Lapparna', key:true, when:s=>s.night>=11&&(s.k.ma1||s.night>10)&&!s.k.ma2,
      act:(s,a)=>a.ask('I natt är alla lyktor tända. Du går runt det öppna torget och läser lapparna, i den ordning du kommer till dem:\n\n<em>VII K · II T · XII Ä · IV N · IX A · I S · XI H · V N · XIII R · III A · X R · VI A · VIII V</em>\n\nNågon har skrivit något till dig, en bokstav i taget, och satt upp det runt torget.\n\nVad står det?',
        ['stannakvarhär','stannakvarhar','stannakvarhärmedmig'],
        ()=>{ s.k.ma2=1; a.sfx('whisper'); a.note('Vikenpassagen: lapparna sa STANNA KVAR HÄR. På den sista satt en barnvante. Pojken från 1944');
          a.say('<em>STANNA KVAR HÄR.</em>\n\nPositivet börjar spela igen. Nu spelar det hela melodin, inte bara tre toner. Den är vacker. Du har hört den förut.\n\nPå den sista lyktstolpen, under lappen, sitter en barnvante. Stickad, liten, kvar på snöret som om den hade blivit glömd när någon klev av för länge sedan.\n\nPå väggen i källaren under biblioteket stod det: <em>1944. Pojke, 8 år.</em>\n\nDu stannar inte kvar. Men du går inte förrän melodin har tagit slut, och skrattet har tystnat.\n\nDet tar mycket lång tid.'); },
        ['Lapparna fladdrar.','Läs från I till XIII. Tre ord.','Det står: stanna kvar här.'])}
  ],
  [HAMN]: [
    {id:'kartongen', x:.68, y:.8, label:'Kartongen', key:true, when:s=>s.night>=11&&!s.k.po1,
      act:(s,a)=>a.ask('En arkivkartong ligger i snön mitt i korsningen. Polisens stämpel på locket: <em>Arkiv. Gallras ej.</em>\n\nDen är torr, fast den måste ha legat här länge.\n\nÖverst ligger en rapport. <em>K-13/1999. Barn påträffat, Stora Torget. Barnets uppgift:</em>\n\nResten av raden är tom. Utredaren har aldrig skrivit in det. Pennan ligger kvar i kartongen.\n\nDu vet vad barnet sa. Du var där.',
        ['någonräknadeistället','nagonraknadeistallet','räknadeistället','någonräknade','nånräknadeistället','någonannanräknade','någonräknadeiställetförmig'],
        ()=>{ s.k.po1=1; a.sfx('static'); a.note('Hamngatan: jag skrev in vad barnet sa 1999. Under rapporten låg tolv ärenden till med samma ord');
          a.say('Du skriver: <em>Någon räknade i stället.</em>\n\nNär du lägger ner pennan prasslar det i kartongen. Papper som rättar till sig.\n\nUnder rapporten ligger tolv pärmar till. Tolv försvunna, från 1913 och framåt. I varje pärm har någon strukit under en rad, i ett vittnesmål, i en anteckning:\n\n<em>…sa att någon räknade i stället.</em>\n\nDen trettonde pärmen är tom. På ryggen: <em>Ej avslutat.</em>'); },
        ['Pennan rör sig inte.','Natten 1999. Barnet på bänken. Det sa en enda sak, om och om igen.','Skriv: någon räknade i stället.'])},
    {id:'akten', x:.6, y:.78, label:'Akten', key:true, when:s=>s.night>=12&&(s.k.po1||s.night>11)&&!s.k.po2,
      act:(s,a)=>a.choose('Den trettonde pärmen ligger överst i kartongen nu. Den är inte tom längre. Etikett i maskinskrift:\n\n<em>Anmälan om försvunnen person. 14 december 2026.</em>\n\nI morgon.\n\nEtt foto av bänken på Stora Torget, tomt, i snö. En kopp kaffe som har slutat ånga. Signalementet: <em>Nattportier, 33 år. Jacka. Halsduk med hål.</em>\n\nAnmälare: fältet är tomt. Ingen har anmält det.\n\nLängst bak i pärmen en lapp i Ellens handstil, fast hon aldrig har varit här: <em>Jag vet att det var någon. Jag kommer inte ihåg vem.</em>',
        [['Ta med akten',()=>{ s.k.po2=1; s.k.akt='tagen'; a.sfx('page'); a.note('Hamngatan: jag tog med min egen akt, daterad i morgon. Den väger ingenting');
            a.say('Du tar pärmen under armen. Den väger ingenting.\n\nNär du vänder dig om är kartongen borta. Där den stod är snön orörd.\n\nVid nästa lyktstolpe öppnar du pärmen igen. Alla sidor är tomma utom den sista, där lappen sitter.\n\n<em>Jag vet att det var någon.</em>'); }],
         ['Lägg tillbaka den',()=>{ s.k.po2=1; s.k.akt='kvar'; a.sfx('whisper'); a.note('Hamngatan: jag lade tillbaka min akt. Någon sa tack');
            a.say('Du lägger tillbaka pärmen, försiktigt, med etiketten uppåt, och sätter på locket.\n\nNågonstans längs Hamngatan, där lyktorna slutar och dimman börjar, säger någon tyst:\n\n<em>Tack.</em>\n\nNär du tittar ner har det kommit en stämpel på locket, ny, röd, fortfarande blöt:\n\n<em>Avslutas 13 december 2026, 00.13.</em>'); }]]) }
  ]
};
for(const [node,list] of Object.entries(NEW_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);

// Värmeverket på slutet: två larm per natt (natt 10–12). Det andra kommer bara om det första klarades.
export const GAS2 = {10:{at:1500,task:'kabel'},11:{at:1700,task:'ventil',order:[2,1,3]},12:{at:1400,task:'laga'}};
for(const [n,g] of Object.entries(GAS2)) CALLS['g'+n+'b'] = {night:+n, at:g.at, gas:true, when:s=>!!s.f.gasOk&&!s.f.caught&&!s.f.gasN,
  fx:s=>{ s.f.gasN=2; s.f.gas=s.t; s.f.gasOk=0; s.f.vseq=[]; s.f.vlog=0; s.f.strom_av=0; if(g.task==='laga') s.f.lagaut=1; },
  txt:{kabel:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nNytt gasutsläpp. Det första larmet är upphävt. Det här är inte det första larmet.\n\nPumpen igen. Strömmen först. Du vet.',
       ventil:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nTrycket stiger igen i centrala Karlstad. Gå inte ut. Gå inte till fönstren.\n\nOrdningen för ventilerna är ändrad. Den står i loggboken.',
       laga:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nTändlågan har slocknat för andra gången i natt.\n\nDen som andas bakom pannan har lärt sig vägen ut. Var snabb.'}[g.task]};
export const gasTask = s => (s.f.gasN===2&&GAS2[s.night])||GAS[s.night];

// fler kusliga saker på långa gator
ROAD.push(
  {id:'snoplog', sfx:'roll', txt:'I en tvärgata står en snöplog med motorn igång och strålkastarna tända. Hytten är tom. Dörren står öppen.\n\nPlogbladet har skjutit upp en vall av snö. I vallen sitter saker, hopskrapade längs gatan: en mössa, en handske, en nyckelknippa, en barnsko.\n\nNyckelknippan är din. Du känner efter i fickan. Den är kvar i fickan.'},
  {id:'hiss', sfx:'buzz', txt:'Genom glasdörren in till ett kontorshus ser du hissen. Siffrorna ovanför den räknar uppåt. Elva. Tolv. Tretton.\n\nHuset har fem våningar.\n\nHissen plingar. Dörrarna öppnas mot ingenting, ett mörkt schakt, och en kall vind drar ut genom glasdörren och in i din jacka.'},
  {id:'fagel', sfx:'whisper', txt:'Längs takfoten sitter fåglar. Kajor, hundratals, alldeles tysta, i rad.\n\nAlla har huvudet vänt åt samma håll. Mot dig.\n\nNär du går vidare vänder de inte på huvudet. De vänder hela kroppen, allihop, ett litet ryck i taget, i takt med dina steg.'},
  {id:'kassa', sfx:'tick', txt:'En kassaapparat står och skriver ut ett kvitto i en mörk butik. Remsan har blivit så lång att den ligger i en hög på golvet och fortsätter ut under dörren.\n\nDu lyfter upp slutet av den. Alla rader är samma vara.\n\n<em>1 kaffe. 1 kaffe. 1 kaffe. 1 kaffe.</em>'},
  {id:'buss', sfx:'siren', txt:'Bakom dig hör du en buss. Motorn på tomgång, alldeles nära. Dörrarna som öppnas med en suck.\n\nDen väntar. Du hör hur någon därinne vänder blad i en tidning, och hur alla andra är tysta.\n\nNär du vänder dig om är gatan tom. Ljudet av motorn är kvar en stund, sedan tystnar det, som om någon har vridit av det.'},
  {id:'snoang', sfx:'breath', txt:'I snön på en gård ligger en snöängel. Fin och tydlig, med alla fjädrar.\n\nDet finns inga spår fram till den. Inga spår därifrån.\n\nDen är stor. Större än en vuxen. Precis där munnen skulle ha varit finns ett andetag av frost, och frosten växer.'},
  {id:'tvatt', sfx:'whisper', txt:'Mellan två hus hänger tvätt på en lina, stelfrusen i kylan. Skjortor, byxor, en klänning.\n\nAlla plaggen hänger som om någon fortfarande hade dem på sig. Armarna lite ute från kroppen. Knäna lite böjda.\n\nNär vinden tar i rör de sig inte som tyg. De rör sig som människor som försöker hålla balansen.'},
  {id:'skylt', sfx:'static', txt:'En gatuskylt på en husvägg har bytt namn. Det står inte längre vad gatan heter. Det står ditt namn, med vita bokstäver på blått.\n\nUnder det sitter en mindre skylt, den sorten som berättar vem en gata är uppkallad efter:\n\n<em>Nattportier. Försvann 13 december 2026.</em>'});
