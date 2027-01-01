import {father,glass,portierEnd} from './minnen.mjs?v=84';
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
  {id:'ida', goal:'Gå till busskuren på Kungsgatan och lyssna på högtalaren', node:'kungsgatan', done:s=>s.k.imma,
   hint:['Högtalaren i busskuren på Kungsgatan har börjat spraka.','Följ den blå pilen till busskuren på Kungsgatan och tryck på högtalaren när den sprakar.']},
  {id:'imma', goal:'Skriv något i köksfönstrets imma', node:WINDOW, done:s=>s.k.skrev,
   hint:['Meddelandet sa: det man skriver i imma står kvar när de vaknar.','Gå till köksfönstret på Älvgatan och rör vid imman.']},
  {id:'spegling', goal:'Gå till Klarälven och titta i vattnet', node:'alven', done:s=>s.k.spegling,
   hint:['Meddelandet sa: älven, efter kvart i ett. Tiden hoppar när du kommer dit.','Gå till Klarälven och rör vid speglingen.']},
  {id:'ett2', goal:'Klockan slår ett', node:'torget', done:s=>s.night>2,
   hint:['Natten tar slut när klockan slår ett.','Vänta, eller gå runt i staden.']},
  // AKT II · De försvunna. Natt 3: kiosken
  {id:'kiosk', goal:'Telefonkiosken på Tingvallagatan ringer 00:42', node:KIOSK, done:s=>s.k.kiosk,
   hint:['Radion sa: kiosken på Tingvallagatan, arton minuter i ett.','Gå till telefonkiosken på Tingvallagatan, vid torget, och rör vid telefonen. Tiden hoppar till 00:42.']},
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
  {id:'udden', goal:'Lyktan längst ut på Udden är tänd', node:'orr_udden', done:s=>!!s.k.udden||s.night>=5,
   hint:['Radion sa att lyktan inte har någon ström.','Gå ut till Udden på Orrholmen och rör vid lyktan.']},
  {id:'ett4', goal:'Klockan slår ett', node:'torget', done:s=>s.night>=5,
   hint:['Du såg den. Det räcker för i natt.','Vänta, eller gå runt i staden.']},
  // Natt 5: spåren i snön, och frågan på spegeln
  {id:'g1', goal:'Västra Torggatan, 00:20', node:'vt1', done:s=>s.k.g1,
   hint:['Meddelandet sa: spår i snön, tjugo över tolv.','Gå till Västra Torggatan och rör vid fotspåren.']},
  {id:'g2', goal:'Följ spåren till Biskopsgården, 00:33', node:'biskop', done:s=>s.k.g2,
   hint:['Medarna hördes bort mot Biskopsgården.','Gå till Biskopsgården och rör vid snögubben.']},
  {id:'g3', goal:'Följ spåren ut till Magasinen på Tullholmen, 00:41', node:'orr_magasinen', done:s=>s.k.g3,
   hint:['Spåren fortsatte ner mot älven, ut mot Tullholmen.','Gå till Magasinen på Tullholmen och rör vid lastdörren.']},
  {id:'fraga', goal:'Någon har skrivit på en spegel. Titta i vaken vid Fiskebryggan', node:'orr_fiskebrygga', done:s=>s.k.fraga,
   hint:['Ellen skrev att hon har lämnat en fråga på badrumsspegeln. Speglar syns i älven.','Gå till Fiskebryggan på Orrholmen och rör vid vaken.']},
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
  {id:'tror', goal:'Läste hon det? Titta i vattnet vid Badbryggan', node:'orr_badbrygga', done:s=>s.k.tror,
   hint:['Det som händer i den riktiga staden syns i älven. Badbryggan går rakt ut i den.','Gå till Badbryggan på Orrholmen och rör vid vattnet.']},
  {id:'annika', goal:'Någon står och väntar på torget', node:'torget', done:s=>s.k.annika,
   hint:['Radion varnade för en kvinna på torget.','Gå till Stora Torget och rör vid kvinnan bakom bänken.']},
  {id:'ett8', goal:'Klockan slår ett', node:'torget', done:s=>!!s.k.akt2,
   hint:['Akt II tar slut när klockan slår ett.','Vänta, eller gå runt i staden.']}
];
export function stage(s){ const i = STEPS.findIndex(x=>!x.done(s)); return i<0 ? STEPS.length : i; }

// Statyn svarar på en fråga per natt, med så få ord som möjligt.
export const STATUE = [
  {id:'var', q:'Var är jag?', ask:s=>true, k:'var',
   a:'<em>”Där de andra är.”</em>\n\nSnön runt sockeln har smält i en ring. Du sätter dig på huk vid kanten. Under den sista snön ligger saker. En nyckelknippa. Ett par glasögon. En barnvante. Ett armbandsur som har stannat på tolv.\n\nSaker folk hade på sig.'},
  {id:'vem', q:'Vem bar min jacka?', ask:s=>s.k.figur, k:'vem',
   a:'Statyn svarar inte på länge.\n\n<em>”Den som behövde den mer.”</em>'},
  {id:'hem', q:'Hur kommer jag hem?', ask:s=>true, k:'kallas',
   a:'<em>”Ingen har kommit hem.”</em>\n\nEn paus, så lång att snön hinner lägga sig på dina axlar.\n\n<em>”Något har kommit hem.”</em>'},
  {id:'mamma', q:'Ser hon mig?', ask:s=>s.k.fonster, k:'imma',
   a:'<em>”Hon ser det du lämnar efter dig.”</em>\n\nDu andas ut. Andedräkten lägger sig som imma på sockeln. I imman står redan något, skrivet med ett finger för länge sedan. Ett namn du inte kan läsa.'},
  {id:'hur', q:'Hur länge har du stått här?', ask:s=>s.night>=2, k:'1913',
   a:'<em>”Räkna snön.”</em>\n\nNär du tittar ner har du snö upp till anklarna. Det hade du inte nyss.'},
  {id:'ansikten', q:'Hur många har den tagit?', ask:s=>s.k.radio, k:'ansikten', first:true,
   a:'<!--fx:freeze-->Snön slutar falla runt statyn, flinga för flinga, tills luften står helt still.\n\n<em>”Tolv.”</em> Du väntar. Den rör inte läpparna.\n\n<em>”Tretton. Fjorton, om ingen håller.”</em>'},
  {id:'torn', q:'Vad finns i Domkyrkans torn?', ask:s=>s.k.g3, k:'torn',
   a:'<em>”Gå inte upp innan den sover.”</em>'}
];

// Radion. En röst under bruset, på klockslag (at = sekunder efter midnatt). Den säger aldrig vem den är. fx körs när du har lyssnat.
export const CALLS = {
  n1a:{night:1, at:420, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser personer som har försvunnit från Stora Torget i natt. Antal: <em>uppgift saknas</em>.\n\nAllmänheten uppmanas att inte gå hem i natt. Den står redan i'},
  n1b:{night:1, at:2700, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nKlockan är kvart i ett.\n\nDet ni har sett i natt är det enda ni får behålla.'},
  n2a:{step:'ida', night:2, at:600, atNode:'kungsgatan', fx:s=>{s.k.imma=1;s.k.ida=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPersoner som har försvunnit från Stora Torget kan ha lämnat meddelanden i imma på fönster. Allmänheten ombeds att inte torka bort dem.\n\n<em>Robin.</em> Det står kvar när de vaknar. Skriv till henne.'},
  n2b:{step:'spegling', night:2, at:2400, fx:s=>{s.k.alvtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nSpeglingar i Klarälven efter klockan 00.45 ska inte betraktas.\n\nTitta ändå. Den tittar upp.'},
  n3a:{step:'kiosk', night:3, at:300, fx:s=>{s.k.kiosktips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nTelefonkiosken på Tingvallagatan har varit avstängd sedan december 1926. Den som hör den ringa ombeds att inte svara.\n\nTjugo i ett. Svara.'},
  n4a:{step:'jakt', night:4, at:1e9, atNode:'mall_atrium', fx:s=>{s.k.blick=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPersoner som befinner sig i gallerian Mitt i City uppmanas att stå stilla och inte vända bort blicken från det de ser.\n\nDet rör sig bara när ingen tittar. Inte en sekund.'},
  n4b:{step:'udden', night:4, at:0, fx:s=>{s.k.uddtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGatubelysningen längst ut på Orrholmsudden har tänts. Den är inte ansluten till elnätet.\n\nGå inte ut till den. Gå.'},
  n5a:{step:'g1', night:5, at:300, fx:s=>{s.k.gtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser en pojke, 8 år, försvunnen från Västra Torggatan den 13 december 1944. Pojken sågs senast i natt, klockan 00.20.\n\nAllmänheten uppmanas att inte följa spår i snön.'},
  n6a:{step:'nyckel', night:6, at:240, fx:s=>{s.k.rumtips=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nStatens Järnvägar meddelar att nattåg 313 är försenat sedan den 13 december 1958. Resenärer ombeds att stå stilla.\n\nTåg 313. Ert hotell. Han räknar fortfarande.'},
  n7a:{step:'radio', night:7, at:180, fx:s=>{s.k.idakom=1;},
   txt:'Drottninggatan. Radiohuset. Dörren är öppen.\n\nKom innan jag ändrar mig.'},
  n8a:{step:'annika', night:8, at:300,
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
export const CAUGHT_END = 'Du blinkar.\n\n<!--fx:face-->Den står alldeles framför dig. Där ansiktet borde vara ser du dig själv, på bänken, med slutna ögon.\n\n<!--ljud:whisper-->Den viskar med din röst: <em>Inte än.</em> Klockan slår ett, för tidigt.';
export const NIGHT_INTRO = {
  2:'Du vaknar på bänken. Kinden är kall mot träet. Kaffet ångar. Samma kopp. Samma snö. Tretton slag.\n\nI snön framför dina fötter har någon skrivit med ett finger: <em>2</em>.\n<span class="help">Natt 2 av 13. Allt har börjat om, men det du har förstått finns kvar. Anteckningarna i telefonen är dina.</span>',
  3:'<b>AKT II · DE FÖRSVUNNA</b>\n\nDu vaknar på bänken. Tretton slag. Kaffet ångar bredvid dig. Bredvid det har snön smält i en ring till, som efter en kopp som inte står där.\n\n<!--ljud:tfn-->Långt bort ringer en gammal telefon av metall.\n<span class="help">Natt 3 av 13.</span>',
  4:'Du vaknar på bänken.\n\nBänken står inte där den brukar. Den har flyttats en meter, med dig på. Runt den går fotspår i snön, i en tät ring, varv på varv, som om någon har gått runt dig hela natten och tittat.\n\n<span class="help">Natt 4 av 13.</span>',
  5:'Du vaknar på bänken. I din jackficka ligger en barnvante, stel av is. Du har aldrig sett den förut.\n\n<!--ljud:whisper-->Någonstans räknar en barnröst. Den har kommit till tio. Den börjar om.\n<span class="help">Natt 5 av 13.</span>',
  6:'Du vaknar på bänken.\n\nI ett fönster på Stadshotellets tredje våning har det lyst varje natt. Du har bara inte tänkt på det förut.\n<span class="help">Natt 6 av 13.</span>',
  7:'Du vaknar på bänken.\n\nI snön framför dig har någon skrivit, med ett finger: <em>7</em>. Det är din handstil.\n\n<span class="help">Natt 7 av 13. Halva vägen.</span>',
  8:'Du vaknar på bänken.\n\nDu är inte ensam. Någon står i snön bakom bänken och tittar på dig. Hon har stått där länge. Snön ligger tjock på hennes axlar.\n\n<span class="help">Natt 8 av 13.</span>'
};

// Prologen: Stadshotellet 23.58.
export const PROLOGUE = {
  start:'Stadshotellet, 23.58. Sista timmen av nattpasset.\n\nI gästboken står kvällens sista rad, i din handstil. Du minns inte att du skrev den: <em>Rum 13. Ingen gäst.</em>\n\n<!--ljud:buzz-->Telefonen surrar i fickan.',
  sms:'Kommer du hem efter passet? Jag kan inte sova. Huset låter konstigt i natt.',
  replies:[['ett','Jag kommer vid ett. Sov nu.'],['nyckel','Lägg dig. Jag har nyckel.'],['konstigt','Vad låter konstigt?']],
  after:{ett:'Hon svarar direkt: <span class="smsb"><small>Ellen</small>Okej. Väck mig när du kommer.</span>',nyckel:'Hon svarar direkt: <span class="smsb"><small>Ellen</small>Okej. Jag låter lampan i hallen vara tänd.</span>',konstigt:'Hon svarar efter en lång stund: <span class="smsb"><small>Ellen</small>Som om någon står i hallen och väntar. Det är säkert ingenting.</span>'},
  out:'Du tar kaffet och går ut. Stora Torget är fullt av folk. Du sätter dig på samma bänk som för tjugosju år sedan. Du har aldrig tänkt på det förut.\n\nKlockan blir tolv. Alla klockor i stan slår på en gång. Någon räknar högt.\n<span class="help">Tryck vidare. När klockorna börjar slå: tryck en gång för varje slag.</span>'
};
// Vem du spelar (ellen.js byter innehållet när ?ellen används). Standard: nattportieren.
export const ROLE = {id:'portier'};
export const wakeText = n => ROLE.wake ? ROLE.wake(n) : 'Du vaknar på bänken. Kinden är kall mot träet.\n\n'+
  (n>=13?'Du räknade varje slag. <em>Tretton.</em>':n>0?'Du tappade räkningen vid '+n+'. Något räknade vidare åt dig. <em>Tretton.</em>':'Du försökte låta bli. Men du räknade i huvudet. Alla gör det. <em>Tretton.</em>')+
  '\n\nTorget är tomt. Alla som var här är borta. Mitt på torget står någon kvar, helt stilla. Den har din jacka.\n<span class="help">Gå med pilarna i bilden eller W A S D. Rör vid det som lyser. Klockan går bara när du går.</span>';

// Slutet på akt II.
export const actEnd = s => {
  if(ROLE.actEnd) return ROLE.actEnd(s);
  if(s.k.slut) return FINAL_END2(s);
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
    ? `Morgonen efter skriver Ellen i sitt flöde:<br><br><em>”Det stod ${w.toUpperCase()} på köksfönstret i morse. I imman, på utsidan. Robin stod bakom mig när jag läste det. Han log inte.”</em>`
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
  a.choose('Statyn står som den alltid har stått, med armarna lyfta. Snön har lagt sig på axlarna.\n\nLäpparna rör sig inte, men du hör den ändå, inifrån stenen:\n\n<em>”En.”</em>',
    opts.map(o=>[o.q,()=>{s.f.frågat=1;s.k['q_'+o.id]=1;s.k[o.k]=1;s.k.staty=1;a.sfx('steps');a.note('Jag frågade statyn: '+o.q);a.say(o.a);}]));
};
// Ingen väntan: kommer du för tidigt hoppar tiden fram till händelsen. Den tiden är förlorad i natt.
const EARLY = (s,a,t) => { if(s.t<t) a.jump(t); return false; };
const ANNIKA = (s,a) => {
  a.sfx('glitch');a.mirror('annika',3000);
  a.say('Snön på hennes axlar har frusit till is. Hon har stått här i många nätter.\n\n<!--rv-->När du kommer närmare ser du inte hennes ansikte. Gatlyktan står bakom henne. Men du hör att hon ler.\n\n<em>”Du är den trettonde.”</em>',
    ()=>a.choose('<em>”Det finns en väg tillbaka. Någon annan räknar i stället.”</em>\n\nHon nickar mot Älvgatan.',
      [['Lyssna klart',()=>{s.k.annika=1;s.k.annika_val='lyssna';a.note('Kvinnan på torget: någon annan kan räkna i mitt ställe. Hon nickade mot Älvgatan');
          a.say('<em>”Skriv till henne i imman. Be henne sitta på bänken vid midnatt. Hon kommer. De kommer alltid. Hon räknar, och du vaknar i din säng.”</em>\n\n<!--ljud:whisper-->Hon vänder sig mot Rådhuset och börjar räkna, högt och långsamt. <em>Ett. Två. Tre.</em>\n\nHon räknar fortfarande när du svänger runt hörnet. Rösten låter som Ellens.');}],
       ['Gå därifrån',()=>{s.k.annika=1;s.k.annika_val='ga';a.note('Kvinnan på torget ville att någon annan skulle räkna i mitt ställe. Jag gick.');
          a.say('Du vänder dig om och går. Hon ropar inte efter dig.\n\nHon börjar räkna, högt och långsamt, bakom din rygg. <em>Ett. Två. Tre.</em>\n\nVid varje siffra låter rösten lite mer som din.');}]]));
};
const ACT2_SPOTS = {
  // Natt 3 · Kiosken
  [KIOSK]: [
    {id:'telefon', x:0.26, y:0.48, label:'Telefonen', key:true, when:s=>s.night>=3&&!s.k.kiosk,
      act:(s,a)=>{ if(EARLY(s,a,2520,'Telefonkiosken är tyst. Luren hänger i sladden, alldeles stilla. Ingen har lagt på.\n\nIn mot kioskdörren går färska fotspår. Inga går därifrån.')) return;
        a.sfx('vma');s.k.kiosk=1;a.note('Kiosken ringde 00:42. Ett barn räknade i luren. Det var min röst');
        a.say('Kiosken ringer, ett hårt gammalt metallljud. Du lyfter luren. Den är iskall.\n\nEtt barn räknar, långsamt och noga, som i kurragömma. <em>…elva… tolv… tretton.</em> Rösten är din, från när du var liten. Bredvid den räknar en vuxen röst med, lite efter, som för att hjälpa.\n\n<!--ljud:static-->En vuxen röst läser från ett papper: <em>”Försvunnen. Försvunnen. Nästa.”</em> Linjen dör. I Telegrafen bredvid har någon börjat skriva.');}},
    {id:'lapp', x:0.3, y:0.62, label:'Lappen', when:s=>s.night>=3,
      act:(s,a)=>{s.k.lapp=1;a.note('Lapp på kiosken: telefonist, 19 år, försvann härifrån 1926');
        a.say('En efterlysning, tejpad på kioskens glas. Pappret är gult men tejpen är ny.\n\n<em>FÖRSVUNNEN. Telefonist vid Telegrafen, 19 år. Sågs senast i denna kiosk natten till den 13 december 1926. Hon hade just ringt hem.</em>\n\nFotot är bortskrapat. Någon har skrapat länge.');}}
  ],
  [TELEGRAF]: [
    {id:'marta', x:0.49, y:0.52, label:'Stolen', key:true, when:s=>!s.k.marta,
      act:(s,a)=>{s.k.marta=1;a.sfx('static');a.note('Telegrafen: någon satt vid växeln. Stolen var varm');
        a.say('Någon sitter vid växeln, suddig i kanterna, som om den inte riktigt står still i tiden. Du går närmare. Golvet knarrar inte.\n\n<!--rv-->När du är framme är stolen tom. Sitsen är varm. Hörlurarna hänger på sin krok.\n\nLamporna på växeln lyser. Linjerna är öppna. Någon lyssnar fortfarande.');a.mirror('telegraf_tom',1800);}},
    {id:'loggbok', x:0.41, y:0.62, label:'Loggboken', key:true, when:s=>s.k.marta&&!s.k.logg,
      act:(s,a)=>{s.k.logg=1;s.k.fallvagg=1;a.sfx('tick');a.note('Loggboken: samtal från Älvgatan till kiosken, varje natt 00:42 sedan 1999. Sista raden: Källaren under biblioteket');
        a.say('Loggboken. Prydlig, lutande handstil. Samma rad, natt efter natt, ända sedan december 1999:\n<em>00.42 · Älvgatan → kiosken Tingvallagatan</em>\n\nDu bodde på Älvgatan 1999. Du var sex år.\n\nLängst ner är bläcket fortfarande blankt:\n<em>00.42 · nästa · Källaren under biblioteket</em>');}}
  ],
  [FALL]: [
    {id:'vaggen', x:0.5, y:0.44, label:'Väggen', key:true,
      act:(s,a)=>{const first=!s.k.vagg;s.k.vagg=1;if(first)a.note('Källaren: tolv försvunna, 1913 till 2019. En rad är bortskrapad, 1999. Längst ut satt ett foto av mig');a.sfx('glitch');
        a.say('Efterlysningar. Tidningsurklipp. Från gulnat papper till en utskrift från i fjol. Inga namn går att läsa. Bara det som stod under bilderna:\n\n'+WALL.map(([y,n])=>'<em>'+y+'</em> · '+n).join('\n')+'\n\nMellan 1995 och 2003 har någon skrapat bort en rad. Bara årtalet syns: <em>1999</em>. Längst ut sitter ett foto, vänt mot väggen. Du vänder på det: du, på bänken på torget, med slutna ögon. Taget bakifrån, alldeles nära, i natt.');}},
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
        a.say('Rulltrapporna går, steg efter steg, fast huset har varit stängt i timmar. Det är det som är fel. Att de aldrig stannar.\n\n<!--ljud:tapeStop-->Musiken i högtalarna saktar in, som ett band som tar slut, och tystnar.\n\n<!--rv-->Längst ner i atriet, bakom en pelare, står något. För lång. För smal. Det har inte rört sig. Du har inte tittat bort.\n<span class="help">Tryck vidare. Sedan kommer en knapp: håll fingret på den och släpp inte.</span>',
          ()=>a.stare({classic:true,win:()=>{s.k.jakt=1;a.note('Mitt i City: något stod bakom pelaren. Jag tittade inte bort');a.mirror('mall_atrium',1800);
              a.say('Ögonen svider. Du blinkar inte. Till slut är det den som vänder bort ansiktet.\n\n<!--rv--><!--ljud:forwards-->Den är borta. Musiken i högtalarna börjar spela igen. Framlänges nu, för första gången i natt, som om den har hittat rätt håll.\n\nDär den stod hör du blöta, bara fötter mot stengolvet, med alldeles för långt mellan stegen. Hissen plingar och åker uppåt, fast huset bara har två våningar. Displayen stannar på <em>13</em>.');},
            lose:()=>a.caught()}));}}
  ],
  // Natt 5 · Spåren i snön
  vt1: [
    {id:'spar', x:.55, y:.70, label:'Fotspåren', key:true, when:s=>s.night>=5&&!s.k.g1,
      act:(s,a)=>{ if(EARLY(s,a,1200,'Gatan är tom, så när som på en svart katt mitt i körbanan. Den sitter vänd bort från dig.\n\nRadion sa: tjugo över tolv.')) return;
        s.k.g1=1;a.note('Västra Torggatan 00:20: en katt i snön, spår efter medar. En röst sa: snögubben');
        if(s.t>=1980) return a.say('Mitt på gatan sitter en svart katt och stirrar bort mot Biskopsgården. Runt den, i modden, går smala parallella spår, som efter medar.\n\nLångt bort, mellan husen, en barnröst: <em>”Snögubben.”</em>');
        a.sfx('glitch');a.mirror('gosta',2200);
        a.say('Först ljudet. Medar mot is, och ett barn som räknar högt, utan att andas mellan siffrorna.\n\n<!--rv-->Långt bort i dimman står ett barn mitt på gatan, fastfruset mitt i ett steg. Kälken ligger kvar i snön bakom det. Det rör sig inte alls.\n\n<!--ljud:whisper-->En barnröst alldeles bakom dig: <em>”Nu är det du.”</em> Medarna hörs bort mot Biskopsgården.');}}
  ],
  biskop: [
    {id:'snogubbe', x:0.445, y:0.62, label:'Snögubben', key:true, when:s=>s.k.g1&&!s.k.g2,
      act:(s,a)=>{ if(EARLY(s,a,1980,'Snögubben står innanför staketet. Den har inga ögon, ingen mun. Ändå ser den ut att titta på huset.\n\nInte än.')) return;
        s.k.g2=1;a.sfx('whisper');a.note('Biskopsgården 00:33: snögubben tittade på mig. Spåren fortsatte ner mot älven, ut mot Tullholmen');
        a.say('Nu ser snögubben ut att titta på dig. Ingenting i den har flyttat sig.\n\n<!--ljud:breath-->Bakom den andas någon, kort och snabbt. I snön ligger en vante, stel av is, så gammal att mönstret har frusit bort.\n\nSpåren fortsätter mot Tullholmen. Stegen blir längre, som om den som gick växte under tiden.'+(a.glimpse&&!s.k.r_skylt?' På vantens insida står ett gatunamn. <em>Museigatan.</em>':''));}}
  ],
  orr_magasinen: [
    {id:'pulka', x:0.135, y:0.56, label:'Lastdörren', key:true, when:s=>s.k.g2&&!s.k.g3,
      act:(s,a)=>{ if(EARLY(s,a,2460,'Lastdörren står öppen en handsbredd. Inga spår i snön. Du är först.\n\nOm du väntar här kommer det.')) return;
        s.k.g3=1;s.k.gosta=1;a.sfx('glitch');a.mirror('orr_magasinen_pulka',350);a.note('Magasinen 00:41: kälken stod i snön. Små fotspår gick mot lastdörren. Inga kom tillbaka');
        a.say('Lastdörren står öppen en handsbredd. Därinne är det kolsvart, och kallare än ute.\n\n<!--rv-->Sedan står kälken där, mitt i snön, som om den alltid hade stått där. Snöret ligger i en slarvig ögla bredvid den.\n\nSmå fotspår går från kälken bort mot lastdörren. Inga spår kommer tillbaka.');}},
    {id:'ramp', x:0.08, y:0.66, label:'Lastkajen',
      act:(s,a)=>a.say('Lastkajen är full av snö. Ingen har lastat här sedan magasinen stängdes.\n\n<!--ljud:step-->Därinne, långt in, flyttar någon något tungt. Ett steg. Sedan inget mer.')}
  ],
  // Natt 6 · Rum 313
  reception: [
    {id:'nyckel', x:.08, y:.36, label:'Nyckelfacken', key:true, when:s=>s.night>=6&&!s.k.nyckel,
      act:(s,a)=>{s.k.nyckel=1;a.sfx('tick');a.note('Receptionen: nyckeln till 313 var varm. Gästboken: Ek, inget väckningssamtal');
        a.say('Din egen reception. Din kaffekopp på disken, din penna, ditt namn på skiftschemat.\n\nBland nycklarna på väggen hänger 313 lite snett, som om någon nyss har hängt tillbaka den. Brickan är varm, som om någon nyss hade hållit i den.\n\nI gästboken, på dagens datum, med din handstil: <em>313 · Ek · inget väckningssamtal.</em>');}},
    {id:'klocka', x:0.37, y:0.75, label:'Ringklockan',
      act:(s,a)=>a.say('Du trycker på ringklockan på disken. Den ringer inte.\n\n<!--ljud:pingla-->En sekund senare ringer den någonstans ovanför dig, på tredje våningen.')}
  ],
  [RUM]: [
    {id:'bertil', x:0.52, y:0.55, label:'Skrivbordet', key:true, when:s=>!s.k.tal,
      act:(s,a)=>{
        if(!s.k.bertil){s.k.bertil=1;a.note('Rum 313: någon satt vid skrivbordet. När jag kom in var stolen tom och glasögonen immiga');
          return a.say('Genom dörrspringan såg du någon vid skrivbordet. Grå kostym. Ryggen mot dig.\n\nNär du kliver in är stolen tom. Kavajen hänger kvar över ryggstödet. Glasögonen på bordet är immiga, som av andedräkt.\n\nSkrivbordet är täckt av delar ur urverk, kugghjul och fjädrar. Papper med uträkningar har glidit ner på golvet. Alla slutar i samma tomma ruta, som om svaret fattas.');}
        a.ask('Glasögonen har immat igen. Den tomma rutan väntar.\n\nTidtabellen i källaren. Högtalaren vid stationen. Klockan på väggen.',
          ['0013','013','13','tretton','trettonövertolv','nollnolltretton','tolvochtretton','001300'],
          ()=>{s.k.tal=1;s.k.kopior=1;a.sfx('tick');a.note('Jag skrev 00.13 i rutan. Väggklockan började gå. Någon andades ut bakom mig');
            a.say('<!--ljud:tick-->Du skriver: <em>00.13</em>. Någonstans i rummet börjar en klocka ticka.\n\n<!--ljud:breath-->Bakom dig, i dörröppningen, ett långt och darrigt andetag. Som någon som har hållit andan i sextio år.\n\nKorridoren är tom. Dammet på skrivbordet ligger orört, som om ingen har suttit här på sextio år.');},
          ['Ingenting händer. Glasögonen immar igen.','Tre saker säger samma klockslag. Väggklockan har stått still länge.','Tretton minuter över tolv.']);}},
    {id:'vaggklocka', x:0.47, y:0.2, label:'Väggklockan',
      act:(s,a)=>{s.k.klocka=1;a.note('Väggklockan i 313 har stannat. På glaset: 00.13');a.say('En stor rund klocka på väggen. Den har stannat, och visarna står på fel tid.\n\nI dammet på glaset har någon skrivit med fingret, små siffror rakt över urtavlan: <em>00.13</em>.');}}
  ],
  v87_154: [
    {id:'hogtalare', x:.50, y:.35, label:'Högtalaren', when:s=>s.k.bertil&&!s.k.utrop,
      act:(s,a)=>{ if(EARLY(s,a,2640,'Någonstans högt uppe på en stolpe sitter en gammal högtalare. Du ser den inte i mörkret. Den är tyst.')) return;
        s.k.utrop=1;a.sfx('vma');a.note('Järnvägsgatan 00:44: ”Nattåg 313 avgår klockan noll noll tretton”');
        a.say('<!--ljud:static-->Högtalaren knastrar. En mansröst, lugn och sliten: <em>”Nattåg trehundratretton avgår från spår ett klockan noll noll tretton. Resenärerna ombeds stå stilla.”</em>\n\n<em>”Stå stilla.”</em>\n\nDu märker att du står helt stilla. Du har inte bestämt det själv.');}}
  ],
  // Natt 7 · Rösten
  [RADIO]: [
    {id:'ida', x:0.45, y:0.76, label:'Hörlurarna', key:true, when:s=>!s.k.radio,
      act:(s,a)=>{s.k.radio=1;a.sfx('static');a.note('Radiohuset: tomt. Rösten kom ur hörlurarna. ”Det är inte en person. Det har varit alla.”');
        a.say('Studion är tom. Röd lampa. Ur hörlurarna på bordet hörs rösten från radion, lågt och oavbrutet.\n\nBredvid ligger en lista med årtal. Det sista är <em>2019</em>. Under det har någon redan skrivit ditt efternamn.\n\n<!--ljud:static-->Du lyfter hörlurarna mot örat. Rösten slutar mitt i en mening: <em>”Det är inte en person. Det har varit alla. Den som håller hammaren glöms bort. Du har också glömt någon.”</em>');}}
  ]
};

// Kusliga händelser i staden som aldrig förklaras. De dyker upp från en viss natt och ändras lite varje natt.
const STRANGE = [
  {id:'baklanges', node:'kung_ost', from:1, label:'Skyltdockorna', x:.12, y:.72,
   txt:s=>'Skyltdockorna står tätt i fönstren, axel mot axel. Ingen av dem har något ansikte. Alla står vända ut mot gatan.'+(s.night>1?'\n\nDu går förbi dem. Ingen av dem vrider sig. Ändå känns det som om de har stått och väntat på att du skulle komma, en natt till.':'')},
  {id:'bilen', node:'bro_mitt', from:1, label:'Lyktan', x:.23, y:.55,
   txt:s=>'En lykta står tänd på brofästet. Ingen har gått hit. Snön runt den är orörd.\n\n<!--ljud:static-->Någonstans i dimman på bron står en bilradio på, fast det inte finns någon bil. Det är ett utrop om natt '+(s.night+1)+'. Det har inte hänt än.'},
  {id:'repet', node:'dom_port', from:2, label:'Dörren', x:.5, y:.6,
   txt:()=>'Genom springan i porten ser du klockrepet inne i tornet. Det gungar, fast ingen drar i det.\n\nNågot tungt går uppför trappan där inne. Tretton steg. Sedan tystnad.'},
  {id:'snoanglar', node:'park1', from:2, label:'Spåren', x:.76, y:.72,
   txt:s=>'Två smala spår går längs promenaden, raka som efter medar. Inga fotspår bredvid. Som om något har dragit sig fram av sig självt.\n\nSpåren går ända bort mot lyktorna. Där tar de slut.'},
  {id:'fonstret', node:'residenset', from:3, label:'Fönstret', x:.5, y:.4,
   txt:s=>'I ett fönster på övervåningen står någon och håller upp ett papper mot glaset. En siffra, skriven med stora streck: <em>'+(13-s.night)+'</em>.\n\nNär du blinkar är fönstret mörkt.'},
  {id:'visslingen', node:'torg_ost', from:3, label:'Visslingen', x:.5, y:.6,
   txt:()=>'<!--ljud:vissla-->Någon visslar fyra toner bakom dig. Samma fyra, om och om igen.\n\n<!--ljud:vissla2-->Du vänder dig om. Nu kommer visslingen framifrån.'},
  {id:'monter', node:'museum', from:3, label:'Montern', x:.5, y:.6,
   txt:s=>'Genom museets fönster syns en ny monter. <em>Föremål återfunna efter natten 1913.</em> Ett fickur med tretton timmar. En nyckelknippa. Ett par barnvantar.\n\n'+(s.night>=5?'I natt ligger det en sak till i montern. Din kaffekopp från Stadshotellet.':'Det finns plats för en sak till.')},
  {id:'kören', node:'operan', from:4, label:'Kören', x:.5, y:.6,
   txt:()=>'<!--ljud:korton-->Genom operans dörrar hörs en kör som håller samma ton, utan att andas.\n\nAlla sångare står vända mot väggen. En av dem står vänd mot dig.'},
  {id:'isen', node:'udden', from:4, label:'Stolen', x:.63, y:.5,
   txt:()=>'En vit trädgårdsstol står ute på udden, vänd mot isen. Sitsen är fri från snö.\n\n<!--ljud:issang-->Isen sjunger under dig. Långa toner, och sedan knackningar, underifrån, som mot en ruta. De kommer från där stolen tittar.'},
  {id:'hunden', node:'strand', from:5, label:'Båten', x:.2, y:.6,
   txt:()=>'En båt ligger uppochner på stranden. Under kanten lyser en lykta, som om någon har krupit in där för natten.\n\nDu böjer dig ner och tittar in. Där finns ingen. Bara en grop i snön, liten som efter ett barn, och den är varm.'},
  {id:'vagnen', node:'mall_ute', from:5, label:'Drivan', x:.5, y:.62,
   txt:s=>'Glasdörrarna är stängda. Ändå ligger det en driva snö på insidan, på stengolvet, som om de har stått öppna hela natten.\n\nFram till dörrarna finns inga spår. Ingen har gått in. Snön har gått in själv.'},
  {id:'samtalet', node:'kung_vast', from:6, label:'Spåren', x:.76, y:.8,
   txt:()=>'Ett enda spår av fotsteg går mitt på gatan, rakt mot dig. Det tar slut ett steg framför dina fötter.\n\n<!--ljud:buzz-->Telefonen vibrerar i fickan. <em>Inkommande samtal.</em> Numret är ditt.'}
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
  if(g.task==='ventil') return {node:s.f.vlog?VERK:VERK_K, txt:s.f.vlog?'Gå ner i kulverten och stäng av ångan':'Trycket stiger. Ordningen för ventilerna står i loggboken'};
  if(g.task==='kabel') return {node:VERK_C, txt:s.f.hittat?'Strömmen är bruten. Gå fram till pumpen och veva igång den':'Pumpen i kabelrummet har stannat. Lyssna i mörkret och gå mot rätt ljud'};
  if(g.task==='stampel') return {node:VERK_K, txt:'Trycket stiger. Stämpla nattskiftets kort i rätt ordning'};
  if(g.task==='spak') return {node:VERK, txt:'Trycket stiger. Maskinen behöver någon vid spaken'};
  return {node:VERK, txt:'Trycket stiger. Tändlågan under pannan har slocknat'}; };
export const GAS_FAIL = 'Luften blir söt. Som kanel, som något från när du var liten.\n\nDu vill bara sitta ner en stund. Bara blunda.\n\nNågonstans i den riktiga staden står Ellen i köket och letar efter något. Hon vet inte vad. Hon har glömt vad hon letade efter.';
Object.assign(CALLS, {
  g4:{night:4, at:GAS[4].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;s.k.gaskand=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp i centrala Karlstad. Gå inomhus. Stäng dörrar, fönster och ventilation.\n\nKarlstads stads värmeverk, den 13 december 1913: Maskinisten ombeds infinna sig omedelbart. Det är ditt skift.'},
  g5:{night:5, at:GAS[5].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp vid Klarälven. Personer i området ombeds att inte somna.\n\nVärmeverket: Strömmen i kabelrummet ska brytas innan pumpen vidrörs. Upprepar: innan.'},
  g6:{night:6, at:GAS[6].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;s.f.lagaut=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp. Tändlågan i värmeverket har slocknat.\n\nDen som har tänt den förut vet hur. Håll lågan stilla. Titta inte bakom pannan.'},
  g7:{night:7, at:GAS[7].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp i centrala Karlstad. Loggboken har förts in.\n\nSiffrorna i den ska läsas en i taget, i ordning.'},
  g8:{night:8, at:GAS[8].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nGasutsläpp. Sista varningen. Skift tretton har inte infunnit sig. Skift tretton ombeds infinna sig omedelbart.\n\nAvsändare: ditt eget nummer.'}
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
  a.say(txt+'\n\nNålen på mätaren sjunker. Maskinen drar ett långt andetag. I den riktiga staden, på Västra Torggatan, börjar det ånga ur en brunn. Någon som går förbi känner värmen mot ansiktet och blir lättad, utan att veta varför.'); };
const VALVE = n => ({id:'v'+n, x:[0,.075,.145,.235][n], y:[0,.45,.48,.52][n], label:'Ventil '+ROM[n], key:true,
  when:s=>gasOn(s)&&gasTask(s)?.task==='ventil',
  act:(s,a)=>{ const ord=gasTask(s).order; s.f.vseq=s.f.vseq||[];
    if(ord[s.f.vseq.length]===n){ s.f.vseq.push(n); a.sfx('tick');
      if(s.f.vseq.length===ord.length) return GAS_OK(s,a,'Du vrider det sista hjulet. Det tar emot, sedan släpper det med ett ljud som en suck genom alla rör samtidigt.');
      return a.say(['','Hjulet är så kallt att det bränns. Det vrider sig ett halvt varv, och någonstans i taket börjar ett rör att tickande värmas.','Det andra hjulet går lättare. Som om någon på andra sidan väggen vrider med dig.'][s.f.vseq.length]); }
    s.f.vseq=[]; s.f.gas=Math.max(0,s.f.gas-120); a.sfx('whisper');
    a.say('<!--ljud:ror-->Rören skriker. Ett skrik som går genom hela hallen, högt upp i taket, och sedan tystnar det tvärt.\n\nAlla tre hjulen har vridit sig tillbaka. Du rörde inte de andra.\n\n'+(s.f.vlog?'Ordningen står i loggboken.':'Någon måste ha skrivit ner ordningen. Kontrollrummet.')); }});
const VERK_SPOTS = {
  [VERK]: [
    {id:'maskin', x:.58, y:.36, label:'Maskinen', key:true,
      act:(s,a)=>{ if(s.f.gas==null&&s.night>=4&&GAS[s.night]){ s.f.gas=s.t; s.calls=s.calls||{}; s.calls['g'+s.night]=1; if(GAS[s.night].task==='laga') s.f.lagaut=1; }
        if(!s.k.verk_intro){ s.k.verk_intro=1; a.sfx('swell'); a.note('Värmeverket: en maskin från 1913 bränner gasen. Ångan ur brunnarna i stan är den, gjord ofarlig');
          return a.say('Den är större än du trodde. Nitat järn, rör åt alla håll. På en mässingsskylt: <em>Regulator. Karlstads stads värmeverk. 1913.</em>\n\n<!--ljud:breath-->Den andas. Långsamt in, långsamt ut. Nålen på den största mätaren darrar mot rött: <em>13</em>.\n\nDet som läcker ur marken under stan går genom den här maskinen och blir värme. Det som inte går genom den går någon annanstans.'); }
        if(!gasOn(s)) return a.say(s.f.gasOk?'Maskinen andas jämnt. Nålen vilar. Det droppar från taket, ett ljud som ett ur.':'Maskinen andas jämnt. Nålen vilar.\n\nI natt. Än så länge.');
        const g=gasTask(s),p=Math.round(gasP(s)*100);
        a.say('Nålen står på '+p+' %. Den darrar uppåt medan du tittar.\n\n'+(g.task==='ventil'?'Ångan har brutit ut nere i kulverten under älven och stänger tunneln på tre ställen. Vid varje ställe sitter tre hjul, och bara ett är rätt. Det står ett varningsmärke vid nedgången: <em>Se loggen.</em>':g.task==='kabel'?'Pumpen har stannat. Den står längst in i kulverten, och strömmen dit är bruten. Nedgången går genom kabelrummet under golvet.':g.task==='stampel'?'Från kontrollrummet hörs en stämpelklocka slå, gång på gång, som om ingen hade stämplat in.':g.task==='spak'?'Regulatorn klarar sig inte själv i natt. Pumpen längst in i kulverten måste vevas igång för hand, och maskinen hostar.':'Lågan i det runda fönstret under pannan har slocknat. De tre tändlågorna sitter nere i kulverten, och där är det mörkt i natt.')); }},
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
          +(g&&g.task==='ventil'?'Sista raden är skriven i natt. Bläcket är fortfarande blankt: <em>Ventilerna i ordning: '+g.order.map(n=>ROM[n]).join(', ')+'. Fel ordning och rören minns det.</em>':'Sista raden är skriven i natt: <em>Skift tretton har inte infunnit sig.</em>')); }},
    {id:'skift', x:.55, y:.38, label:'Skiftschemat', key:true, when:s=>!s.k.skift,
      act:(s,a)=>{ s.k.skift=1; a.sfx('whisper'); a.note('Skiftschemat i värmeverket: de försvunna var nattskiftet. Sista raden: Skift 13, R. Ek. Jag');
        a.say('Skiftschemat. Gulnade kort i rader, ett för varje natt.\n<em>Skift 1. Maskinist, 41 år. 1913.</em>\n<em>Skift 2. Eldare, 19 år. 1926.</em>\n<em>Skift 3. Telefonist, 19 år. 1926.</em>\n\nDu känner igen dem från väggen i källaren under biblioteket. De försvann inte. De gick på sitt skift och kom aldrig hem.\n\nDet trettonde kortet är nytt. Din handstil.\n<em>Skift 13. Nattportier. R. Ek.</em>'); }}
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
  {id:KRYPTA, title:'Domkyrkan, kryptan', img:'krypta', kImg:['krypta_ljus','ljus13'], zone:'hotel', from:'domkyrkan', label:'Kryptan', back:'Upp i kyrkan', needs:s=>s.night>=10, locked:'En järngrind ner mot kryptan. Låst. Därnere brinner ljus.'},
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
  n9a:{step:'torn1', night:9, at:120, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nDomkyrkans tornur går fel. Allmänheten uppmanas att inte räkna slagen.\n\nOm ni hör ett barn räkna, räkna inte med för att hjälpa det.'},
  n10a:{step:'krypta', night:10, at:180, fx:s=>{s.k.efterlyst=1;},
   txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser en man, 34 år, försvunnen från Stora Torget natten till den 13 december 1999. Han lämnade sitt barn, sex år, på en bänk med en kopp kaffe och sa att han strax skulle komma tillbaka. Barnet satt kvar till morgonen. Barnet räknade till tretton och sa sedan ingenting på en vecka.\n\n<em>Mannen sågs senast gå in i Domkyrkan.</em>'},
  n12a:{night:12, at:150, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nPolisen efterlyser tretton personer. Tolv av dem är kända sedan tidigare.\n\nDen trettonde: <em>Robbin Ek</em>, nattportier.'},
  n13a:{night:13, at:60, txt:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nI natt slår klockan tretton för sista gången. Den som står i tornet när det sker kan hålla det trettonde slaget. Den som står vid maskinen kan ta det sista skiftet.\n\nDen som står någon annanstans blir kvar där.'}
});
FEED.push(
  {id:'m9a', night:9, at:900, from:'Ellen', txt:()=>'Jag har hittat en låda i källaren. Dina teckningar från när du var sex. På alla är det tretton streck på klockan. På alla står det en man bredvid dig. Jag hade glömt honom. Hur kunde jag glömma honom?'},
  {id:'m10a', night:10, at:1300, from:'Okänt nummer', txt:()=>'Kaffet var varmt när jag gick. Jag sa att jag strax skulle komma tillbaka.'},
  {id:'m11a', night:11, at:700, from:'Ellen', txt:s=>(s.k.gl||0)>=3?'Det står någon i hallen igen. Jag vet att jag borde veta vem.':'Han i hallen har slutat låtsas. Han står bara där nu. Han har ditt ansikte, men han blinkar fel.'},
  {id:'m12a', night:12, at:500, from:'Robin', txt:()=>'kom hem'},
  {id:'m12b', night:12, at:2400, from:'Ellen', txt:s=>s.k.hallord?'Det stod något i imman på hallspegeln i morse. Jag har inte torkat bort det. Jag har suttit på golvet och läst det i två timmar.':'Hallspegeln är immig fast ingen har duschat. Det ser ut som om någon andats på den inifrån.'},
  {id:'m13a', night:13, at:120, from:'Ellen', txt:s=>(s.k.gl||0)>=3?'Vem är du?':'Jag står vid fönstret. Jag går inte och lägger mig förrän du kommer. Den i hallen får stå där.'});
Object.assign(NIGHT_INTRO, {
  9:'<b>AKT III · TORNET</b>\n\nDu vaknar på bänken. Tretton slag. Klockan i Domkyrkans torn har stannat på tretton. Visarna pekar på en siffra som inte finns.\n<span class="help">Natt 9 av 13.</span>',
  10:'Du vaknar på bänken.\n\nKaffekoppen bredvid dig är inte din. Det är en pappmugg av en sort som inte har sålts sedan nittiotalet. Den är varm.\n\n<span class="help">Natt 10 av 13.</span>',
  11:'Du vaknar på bänken.\n\nNågon sitter på andra änden av bänken. Du ser den bara i ögonvrån. När du vänder dig är den borta, men snön där är nedtryckt och varm.\n\n<span class="help">Natt 11 av 13.</span>',
  12:'<b>AKT IV · TRETTON</b>\n\nDu vaknar på bänken. Torget är inte tomt i natt. Du ser dem inte. Men snön knarrar på tolv ställen runt dig, varje gång du andas.\n<span class="help">Natt 12 av 13.</span>',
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
  {id:'ljuset', goal:'Ett ljus är inte tänt. Tänd det', node:KRYPTA, done:s=>s.k.ljuset, hint:['En rad ljus brinner i kryptan. Det sista är inte tänt.','Rör vid det trettonde ljuset, längst in på muren.']},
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
    ? 'Urverket står stilla och väntar. Hammaren med kedjan ligger längst ut i raden.\n\nNär klockan slår tretton kan du ta tag i den. Den är tung. Den kommer att slita i armarna. Men den slår inte om du inte släpper.\n\nOch om den inte slår, finns det ingen mellantimme.'
    : 'Maskinen andas. Skiftschemat på väggen i kontrollrummet: tolv kort, och ditt.\n\nOm du sätter dig här och sköter den, natt efter natt, behöver ingen annan göra det. Mannen från 1999 kan gå hem.\n\nDu kan inte det.',
  [[kind==='klocka'?'Håll hammaren':'Ta skift 13',()=>{s.k.slut=kind;a.note(kind==='klocka'?'Den sista natten: jag höll det trettonde slaget':'Den sista natten: jag tog skift 13');a.sfx('swell');a.end();}],['Inte än',()=>{}]]);
const ACT34_SPOTS = {
  [TORN_T]: [
    {id:'trappa', x:.5, y:.62, label:'Trappan', key:true, when:s=>!s.k.torn1,
      act:(s,a)=>{ s.k.torn1=1; a.sfx('steps'); a.note('Domkyrkans torn: tretton varv i trappan, och någon gick framför mig');
        a.say('Trappan är så smal att axlarna snuddar vid stenen. Du räknar varven utan att vilja.\n\n<!--ljud:steps-->Ovanför dig går någon, alltid ett varv före. När du stannar stannar stegen.\n\nVid det trettonde varvet tar trappan slut. I snön på översta steget: avtrycket av en vuxen sko, och bredvid det ett barns.'); }}
  ],
  [TORN_U]: [
    {id:'hammaren', x:.58, y:.68, label:'Hammaren', key:true, when:s=>!s.k.hammare,
      act:(s,a)=>{ s.k.hammare=1; a.sfx('crack'); a.note('Urverket: en trettonde hammare, fastkedjad. Ristat i skaftet: 1913. Under det, bortskrapat, 1999');
        a.say((s.k.vinter_ih_pramkanalen?'Det är samma ljud som under isen i Pråmkanalen. ':'')+'En rad hammare under urverket. Den sista, längst ut, är lindad i en rostig kedja, varv på varv, som om någon har bundit fast den.\n\nI skaftet är något ristat: <em>1913</em>. Under det har någon skrapat bort ett annat årtal. Du ser ändå vad det var: <em>1999</em>.\n\n<!--ljud:hum-->Kedjan ligger alldeles stilla. Ändå surrar det svagt i metallen, som en ton som aldrig fick klinga ut.'); }},
    {id:'kedjan', x:.74, y:.78, label:'Kedjan', key:true, when:s=>s.night>=12&&!s.k.kedjan,
      act:(s,a)=>{ s.k.kedjan=1; a.sfx('whisper'); a.note('Kedjan: någon har hållit hammaren varje natt sedan 1999. Den som håller den blir kvar. Eller så går det sönder');
        a.say('Kedjan är lindad hårdare än den behöver. Under den känner du med fingrarna streck i bjälken, i grupper om fem. Du slutar räkna efter tusen.\n\nNågon har hållit hammaren varje natt i tjugosju år, så att det trettonde slaget aldrig blir helt. Så att ett barn på en bänk fick gå hem.\n\nI natt håller ingen i den. I morgon är det den sista natten.'); }},
    {id:'final_u', x:.58, y:.68, label:'Hammaren', key:true, when:s=>s.night>=13&&!s.k.slut, act:(s,a)=>FINAL(s,a,'klocka')}
  ],
  [TORN_V]: [
    {id:'visarna', x:.5, y:.45, label:'Visarna', key:true, when:s=>s.night>=11&&!s.k.tavla,
      act:(s,a)=>a.ask('Bakom urtavlan är allt spegelvänt. Siffrorna är enorma, och visarna är svarta skuggor mot ljuset.\n\nDe står inte på något. Någon har lossat dem från verket.\n\nDu kan vrida dem. Vilken tid ska tornet visa?',
        ['00.13','0013','00:13','0.13','tretton över tolv','tolv och tretton','klockan 00.13'],
        ()=>{ s.k.tavla=1; a.sfx('swell'); a.note('Bakom urtavlan: jag ställde visarna på 00.13. Någon på torget tittade upp. Han lyfte handen');
          a.say('Visarna går tungt. Det knäpper i verket när de låser sig.\n\nGenom springan i urtavlan ser du ner på torget. Någon står där, liten och mörk mot snön, och lyfter ena handen mot tornet.\n\n<!--ljud:whisper-->Bakom dig bland kugghjulen säger någon med din röst, fast äldre: <em>”Jag sa att jag strax skulle komma tillbaka.”</em>'); },
        ['Visarna glider tillbaka av sig själva.','Inte den tiden. Den som inte finns.','Tretton minuter över tolv.'])}
  ],
  [KRYPTA]: [
    {id:'rocken', x:.78, y:.45, label:'Rocken', key:true, when:s=>!s.k.krypta,
      act:(s,a)=>{ s.k.krypta=1; a.sfx('page'); a.note('Kryptan: en vuxen mans rock från nittiotalet, blöt av snö. I fickan ett foto: jag på bänken 1999');
        a.say((s.k.vinter_sk_utsikten?'Du känner igen lukten av våt ull från vindskyddet på Skutberget. ':'')+'Rocken är blöt, som om den hängdes upp för en minut sedan. I bröstfickan en namnskylt i mässing: <em>R. Ek · Nattportier</em>. Inte din. Den är äldre.\n\nI innerfickan ett foto. Ett barn på en bänk på Stora Torget, bakifrån, med en pappmugg bredvid sig. Vid kanten en vuxens rockfåll. Det är du, sex år.\n\nPå baksidan, med blyerts: <em>Räkna inte. Jag räknar.</em>\n<span class="help">Fotot finns nu i telefonen, under Bilder.</span>'); }},
    {id:'ljuset', x:.44, y:.5, label:'Det trettonde ljuset', key:true, when:s=>s.k.krypta&&!s.k.ljuset,
      act:(s,a)=>{ s.k.ljuset=1; s.k.ljus13=1; a.sfx('swell'); a.mirror('krypta_ljus',1400); a.note('Kryptan: ett ljus för var och en av dem. Jag tände det sista. Det brann för honom, inte för mig');
        a.say('Ljusen längs muren brinner utan att fladdra. Lågorna står så stilla att de ser målade ut. Längst in står ett som ingen har tänt. Veken är vit.\n\n<!--rv-->Du tänder det. Det tar direkt.\n\n<!--ljud:breath-->Längst bort, vid trappan upp, hör du någon andas ut. Länge. Som efter tjugosju år.'); }}
  ],
  [HALL]: [
    {id:'spegeln', x:.54, y:.33, label:'Hallspegeln', key:true, when:s=>!s.k.hallord,
      act:(s,a)=>a.ask('Hallen är din. Dina stövlar, fortfarande blöta. Din jacka. Din halsduk med hålet.\n\nMen ingen bor här i mellantimmen. Lampan i taket lyser ändå, gult och svagt, som den gör när Ellen har glömt att släcka.\n\nSpegeln är immig. Inifrån. Du kan skriva i den. Hon kommer att se det i morgon bitti.',
        '*', txt=>{ s.k.hallord=txt; a.sfx('whisper'); a.note('Hallspegeln: jag skrev '+txt);
          a.say('Du skriver: <em>'+txt+'</em>\n\n'+(glass(s.k)||'Bokstäverna rinner lite. Sedan står de kvar.')+'\n\nNär du vänder dig mot dörren står stövlarna inte längre där du ställde dem. De står vända mot spegeln, som om någon har stått och läst.')}) }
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
const GEST = {2:'Den står där igen, på exakt samma ställe.\n\n<!--ljud:step-->Du går mot den. Elva steg. Tolv. När du stannar hör du ett trettonde, alldeles framför dig. Den har inte rört sig.\n\n<!--rv--><!--fx:blink-->Du blinkar. Paraplyet ligger kvar i snön, uppochner, som i går.',3:'Den står kvar. Du står kvar.\n\n<!--fx:zoom-->Du har inte tagit ett steg. Ändå är den närmare nu. Mörkret är tätare där axlarna skulle sitta. Du vet var lagningen vid fickan är, med grått garn, som hon sydde. Du behöver inte se den.\n\n<!--rv--><!--fx:blink-->Du blinkar. Paraplyet ligger kvar. Snön under det är torr.',4:'Den har ingen framsida och ingen rygg. Den är bara mörk, åt alla håll.\n\n<!--fx:face-->En enda bildruta har den ett ansikte. Sedan är den bara mörker igen. Du vet vad du såg. Du vill inte veta det.\n\n<!--rv--><!--fx:blink-->Du blinkar.',5:'Gatlyktorna runt torget surrar, alla på en gång.\n\n<!--fx:blackout-->Mörkt. Du hör snön knarra under skor som inte är dina. Alldeles intill dig, och sedan tillbaka, steg för steg, till där den stod.\n\n<!--rv--><!--fx:blink-->Ljuset kommer tillbaka. Du blinkar.',6:'Det är så tyst att du hör den andas. I takt med dig. Du håller andan. Den håller andan.\n\n<!--ljud:breath-->Du andas ut. Den andas ut, en halv sekund efter. Som någon som härmar och nästan har lärt sig.\n\n<!--rv--><!--fx:blink-->Du blinkar.',7:'<!--fx:freeze-->Snön stannar i luften. Varje flinga hänger stilla, över hela torget.\n\nDet enda som inte stannar är ljudet från den. Ett andetag, långt och lyssnande, som när någon väntar på ett namn.\n\n<!--rv-->Du blinkar.',8:'<!--fx:strike-->Domkyrkan slår. Tre slag, mitt i natten, på fel tid.\n\nVid varje slag hör du den räkna, tyst, med din röst. Efter det tredje slutar den. Du räknar vidare själv, utan att vilja.\n\n<!--rv--><!--fx:blink-->Du blinkar.',9:'Du går inte fram. Du har bestämt dig för det.\n\n<!--fx:zoom-->Den är närmare ändå. Någonstans i mörkret sitter en halsduk, knuten med hennes dubbla knut. Du ser den inte. Du vet det, som man vet var ens egna händer är.\n\n<!--rv-->Du blinkar.',10:'<!--fx:upsnow-->Snön runt den börjar falla uppåt. Från marken, långsamt, upp i mörkret.\n\nIngen snö fastnar på den. Den har inte varit ute i snön i natt. Den har bara stått här och väntat på att du skulle komma.\n\n<!--rv-->Du blinkar.',11:'Någon lägger en hand på din axel. Du ser den inte. Du känner tyngden, och kylan genom jackan. Framför dig står den kvar, lika långt bort som förut.\n\n<!--ljud:breath-->Handen ligger kvar. Den som står därborta har inte rört sig. Det är en för mycket.\n\n<!--rv--><!--fx:blink-->Du blinkar.',12:'Den står kvar. Det är tolfte natten. Du vet att den vet det.\n\n<!--fx:face-->Den har vänt sig. En bildruta. Sedan inte. I den bildrutan hann du se att den inte har något eget ansikte än. Den väntar på ditt.\n\n<!--rv--><!--fx:blink-->Du blinkar.',13:'Den står där, som första natten. Mellan dig och Rådhuset. Du vet åt vilket håll den tittar. Samma som du. Ni tittar på samma klocka.\n\n<!--ljud:breath-->Ni andas i samma takt nu. Du vet inte längre vem som började.\n\n<!--rv--><!--fx:blink-->Du blinkar.'};
const GEST_NOTE = {2:'Den stod där igen. Jag hörde ett trettonde steg',3:'Den kom närmare utan att röra sig. Lagningen på jackan var hennes',4:'Den vände sig mot mig. En enda bildruta',5:'Lyktorna slocknade. Något gick fram till mig i mörkret och tillbaka',6:'Den andas i takt med mig. Nästan',7:'Snön stannade i luften. Den väntade på ett namn',8:'Klockan slog tre slag. Den räknade',9:'Den kom närmare igen. Halsduken var knuten med hennes knut',10:'Snön föll uppåt. Den har bara stått och väntat',11:'En hand på min axel. Den som stod därborta hade inte rört sig',12:'Den har inget ansikte än. Den väntar på mitt',13:'Vi tittade på samma klocka. Vi andades i samma takt'};
// Lappen på bänken (gul, hopvikt, syns i bilden när gestalten är borta)
const LAPP = {1:'Vänta här. Jag kommer strax tillbaka.',2:'Du gick hem utan mig.',3:'Jag har din nyckel nu. Den passar.',4:'Hon sa godnatt till mig i går. Hon märkte ingenting.',5:'Jag har lärt mig hur du går.',6:'Någon ringde till dig. Jag svarade. De märkte ingen skillnad.',7:'Jag skriver med din hand nu. Ser du?',8:'Jag har slutat behöva sova. Du har inte.',9:'Snart är det jag som sitter på bänken och du som står.',10:'Du har glömt hur hennes röst låter. Jag minns den.',11:'Det finns bara plats för en av oss på fotot.',12:'Gå inte hem i natt. Jag är redan där.',13:'Nu.'};
export const SPOTS = {
  torget: [
    {id:'figur', x:.504, y:.565, label:'Gestalten', key:true, cls:'veil', when:s=>!s.f.torgetB,
      act:(s,a)=>{a.sfx('glitch');a.reveal();s.f.torgetB=1;const first=!s.k.figur;s.k.figur=1;a.note(first?'Den bar min jacka. Spåren var mina. De gick mot Kungsgatan':'Gestalten: '+(GEST_NOTE[Math.min(13,s.night)]||GEST_NOTE[2]));
        a.say(first?'Mitt på torget står ett mörker. Högt som en människa, utan kanter, som en skugga som har rest sig ur snön. Du ser ingen jacka, ingen halsduk, inget ansikte. Ändå vet du vad den har på sig. Det är dina kläder.\n\n<!--rv--><!--fx:blink-->Du blinkar. Den är borta. Där den stod ligger ett paraply i snön, uppochner.\n\nBortom det börjar spår mot Kungsgatan. Samma storlek som dina. Samma slitna klack.':(GEST[Math.min(13,s.night)]||GEST[2]));}},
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
        if(!s.k.figur) return a.say('I busskurens glas står något mörkt, högt och smalt. Bara i glaset. På gatan finns ingen.');
        a.sfx('glitch');a.big('kung');a.reveal(2600);s.f.kungB=1;s.k.glas=1;a.note('Busskuren: GÅ INTE HEM. Skrivet från insidan av glaset');
        a.say('Busskuren. I glaset står något mörkt, högt och smalt, där din spegelbild borde stå. Den står stilla när du rör dig.\n\n<!--rv-->Glaset är tomt. Längre bort på gatan, mitt i snöfallet, står den i stället.\n\nI imman på glaset står det, skrivet från <em>insidan</em>: <em>GÅ INTE HEM.</em>');}},
    {id:'sno', x:.42, y:.13, label:'Snön',
      act:(s,a)=>a.say('<!--fx:upsnow-->Snön faller uppåt. Du känner hur den lämnar dina axlar, flinga för flinga.')}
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
      act:(s,a)=>a.say('Porten är låst. Nyckelhålet är grönt av ärg.\n\n<!--ljud:torntick-->Högt uppe i tornet tickar något. För långsamt för att vara ett ur.')},
    {id:'urtavla', x:.52, y:.335, label:'Kyrkuret',
      act:(s,a)=>a.say('<!--ljud:torntick-->Domkyrkans ur visar tretton. Du hör det ticka ända hit ner. Varje tick kommer lite för tidigt, som om det räknade baklänges.')}
  ],
  alven: [
    {id:'spegling', x:.55, y:.77, label:'Speglingen', key:true, when:s=>!s.f.alvenB,
      act:(s,a)=>{
        if(false&&s.k.sangskriven&&s.night>s.k.sangnatt&&!s.k.tror){a.sfx('glitch');a.big('alven');s.f.alvenB=1;s.k.tror=1;a.note('Älven: Ellen såg XIII på fönstret. Hon lade handen mot glaset. Något stod bakom henne');
          a.mirror('hem_tror',3600);
          return a.say('Vattnet är stilla i natt, som glas.\n\n<!--rv-->I speglingen är det morgon. Köksfönstret på Älvgatan. I frosten på rutan står klockan du ritade, tretton streck, och under den <em>XIII</em>. Ellen står alldeles innanför och har lagt handen mot glaset.\n\nBakom henne, längre in i mörkret, står något alldeles stilla och tittar också. Inte på fönstret. På henne.');}
        if(false&&s.night>=5&&!s.k.fraga){a.sfx('glitch');a.big('alven');s.f.alvenB=1;s.k.fraga=1;a.note('Älven: på badrumsspegeln stod OM DU ÄR ROBIN: VAD RITADE DU PÅ KÄLLARVÄGGEN?');
          a.mirror('alven_ellen',3400);
          return a.say('Du böjer dig över vattnet.\n\n<!--rv-->Speglingen är inte staden längre. Det är ert badrum, med den spruckna kakelplattan. På spegeln, i imman: <em>OM DU ÄR ROBIN: VAD RITADE DU PÅ KÄLLARVÄGGEN?</em>\n\nNågon står framför spegeln med ryggen mot dig. Det är inte Ellen. Den läser frågan om och om igen, och huvudet lutar lite mer för varje gång.');}
        if(s.night>=2&&!s.k.spegling){a.jump(2700);a.sfx('glitch');a.big('alven');s.f.alvenB=1;s.k.spegling=1;a.note('Älven 00:45: mörkret från torget stod vid hotellet och tittade ner i vattnet. På mig');
          a.mirror('alven_k',3200);
          return a.say('Du sätter dig på huk vid kanten och tittar ner i det svarta vattnet.\n\n<!--rv-->I speglingen är det kväll i den riktiga staden. Framför hotellet, på andra sidan älven, står ett mörker, högt som en människa. Du ser inga ögon. Du känner ändå var de sitter. Rakt upp på dig.\n\nDen står alldeles stilla. Sedan märker du att du också har stått alldeles stilla, exakt lika länge.');}
        if(s.night>=2) return a.say('Bara mörkt vatten, och båten med lyktan som ligger stilla mitt i strömmen.');
        a.sfx('glitch');a.big('alven');a.reveal(3200);s.f.alvenB=1;
        a.say('I vattnet är fler fönster tända än i husen ovanför.\n\n<!--rv-->De tända fönstren i speglingen bildar en siffra. Tretton.\n\nDu tittar upp på huset. Där är fönstren som vanligt.');}},
    {id:'bat', x:.505, y:.60, label:'Roddbåten',
      act:(s,a)=>a.say('En tom roddbåt med en tänd lykta. Strömmen går förbi den, men den ligger stilla. Den kommer aldrig närmare.')}
  ],
  // Orrholmen: speglingarna natt 5 och 8, och lyktan på udden natt 4
  orr_fiskebrygga: [
    {id:'vak', x:.71, y:.66, label:'Vaken', key:true, when:s=>s.night>=5,
      act:(s,a)=>{
        if(!s.k.fraga){a.sfx('glitch');a.big('orr_fiskebrygga');s.k.fraga=1;a.note('Fiskebryggan: i vaken syntes vårt badrum. På spegeln stod OM DU ÄR ROBIN: VAD RITADE DU PÅ KÄLLARVÄGGEN?');
          a.mirror('orr_fiskebrygga_ellen',3400);
          return a.say('Fiskelinan går spänd ner i vaken. Du lägger dig på knä på bryggan och tittar ner längs den.\n\n<!--rv-->Vattnet i vaken är inte svart längre. Det är ert badrum. På spegeln, i imman: <em>OM DU ÄR ROBIN: VAD RITADE DU PÅ KÄLLARVÄGGEN?</em>\n\nNågon står framför spegeln med ryggen mot dig. Det är inte Ellen. Den läser frågan om och om igen.');}
        a.say('Bara svart vatten i vaken, och linan som går rakt ner i det. Den är fortfarande spänd.');}},
    {id:'linan', x:.575, y:.58, label:'Spöet',
      act:(s,a)=>a.say('Spöet sitter fastkilat i räcket. Ingen har stått här i natt. Snön på bryggan är orörd.\n\n<!--ljud:tick-->Linan rycker till. En gång. Sedan är den stilla igen.')}
  ],
  orr_badbrygga: [
    {id:'vatten', x:.42, y:.62, label:'Vattnet', key:true, when:s=>s.night>=8,
      act:(s,a)=>{
        if(s.k.sangskriven&&s.night>s.k.sangnatt&&!s.k.tror){a.sfx('glitch');a.big('orr_badbrygga');s.k.tror=1;a.note('Badbryggan: Ellen såg XIII på fönstret. Hon lade handen mot glaset. Något stod bakom henne');
          a.mirror('hem_tror',3600);
          return a.say('Vattnet runt bryggan är stilla i natt, som glas.\n\n<!--rv-->I speglingen är det morgon. Köksfönstret på Älvgatan. I frosten på rutan står klockan du ritade, tretton streck, och under den <em>XIII</em>. Ellen står alldeles innanför och har lagt handen mot glaset.\n\nBakom henne, längre in i mörkret, står något alldeles stilla och tittar också. Inte på fönstret. På henne.');}
        a.say('Svart vatten och isflak. Flaken ligger stilla, fast strömmen borde ta dem.');}},
    {id:'handduk', x:.655, y:.57, label:'Handduken',
      act:(s,a)=>a.say('En handduk hänger på räcket vid stegen, stelfrusen. Ingen har badat här sedan augusti.\n\nDen är fortfarande blöt innerst, när du rör vid den. Som om någon just har gått upp ur vattnet.')}
  ],
  orr_udden: [
    {id:'lyktan', x:.535, y:.45, label:'Lyktan', key:true, when:s=>s.night>=4,
      act:(s,a)=>{
        if(!s.k.udden){s.k.udden=1;a.sfx('glitch');a.mirror('orr_udden_b',2600);a.note('Udden: spår av bara fötter från där jag stod, fram till lyktan. Där tog de slut');
          return a.say('Lyktan lyser längst ut, där stigen tar slut. Ingen annan lykta på udden är tänd.\n\n<!--rv-->Sedan ser du spåren. De börjar där du står. Bara fötter, utan skor, och de går längs stigen fram till lyktan.\n\nVid stolpen tar de slut. Du har inte gått därifrån.');}
        a.say('Lyktan surrar svagt, som om den hade ström.');}}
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
            if(s.k.sang&&/XIII|13|TRETTON|KLOCKA/.test(w)){s.k.sangskriven=1;s.k.sangnatt=s.night;return a.say('Du skriver <em>'+w+'</em>. Sedan ritar fingret av sig självt: en ring, och tretton streck runt den. Handen har gjort det förut, varje kväll, för länge sedan.\n\nDär inne stelnar Ellen mitt i en rörelse. <!--ljud:step-->I hallen bakom henne knarrar golvet. En gång.\n\nDet har sett vad du ritade.');}
            a.say('Du skriver, bokstav för bokstav: <em>'+w+'</em>\n\nBokstäverna rinner i kanterna. Ellen tittar inte upp.\n\nMen skorna i hallen har vänt sig. Nu pekar tårna mot fönstret.');},
          ['Imman fryser igen.','Skriv något hon förstår.']);
        if(s.f.sett) return a.say('Imman har lagt sig igen. Skorna i hallen har flyttat sig. De står närmare köksbordet nu.');
        s.f.sett=1;s.k.fonster=1;a.note('Mina skor står i vår hall. Snön på dem smälter inte');a.sfx('glitch');a.mirror('hem_fonster_b',2800);
        a.say('Du torkar bort lite av imman med handen.\n\n<!--rv-->Där inne, i den riktiga staden: Ellen vid köksbordet, böjd över något, utan att se upp. I mörkret där hallen börjar står dina vinterskor, tårna mot köket. Snön på dem har inte smält.\n\n<!--ljud:slam-->Du bankar på rutan. Ellen hör ingenting. I din ficka vibrerar telefonen. På kartan är du redan på Orrholmen.');}}
  ]
};
// kusliga händelser läggs till på sina platser
for(const [node,list] of Object.entries(STRANGE_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);

// Ledtrådarna (Fråga natten), en lista per steg.
export const HINTS = STEPS.map(x=>x.hint).concat([['Akten är klar. Natten har inget mer att be dig om, för den här gången.','']]);
export const WHISPERS = ['vänd dig inte om','tretton','den har din jacka','den ser dig','det är inte din skugga','lyssna','varför är du vaken','klockan går baklänges','nästa','blinka inte','vi är alldeles här','den står i din hall','räkna baklänges','ingen letar efter dig','hon väntar i hallen','ta av dig skorna','försvunnen','försvunnen','försvunnen'];

// På långa gator händer saker som ingen förklarar (högst två per natt, aldrig samma två gånger förrän alla har hänt).
export const ROAD = [
  {id:'tfn', sfx:'tfn', txt:'Inne i ett mörkt skyltfönster ringer en telefon. En gammal, svart, med snöre.\n\n<!--ljud:tyst-->Du stannar. Den slutar ringa.\n\nI glaset syns din egen spegelbild. Den står kvar en sekund efter att du har gått vidare.'},
  {id:'lyktor', sfx:'crack', txt:'Alla lyktor lyser igen, som om ingenting hade hänt.\n\nMen en sak är annorlunda. Din skugga på snön faller åt fel håll.'},
  {id:'steg', sfx:'breath', txt:'Steg bakom dig. Snön knarrar i samma takt som din.\n\nDu stannar. Stegen tar ett till. Sedan tystnad.\n\nNär du vänder dig är gatan tom hela vägen bort till lyktorna. Ändå andas någon ut, alldeles vid ditt öra.'},
  {id:'imma', sfx:'whisper', txt:'I ett fönster på andra våningen har någon skrivit i imman, inifrån:\n\n<em>00.13</em>\n\nLägenheten bakom är mörk och tom. Inga möbler. Bara ett fönster som någon andas på.'},
  {id:'bil', sfx:'siren', txt:'En bil står parkerad, helt insnöad. Radion är på därinne fast ingen sitter i den.\n\n<em>”…sågs senast på den här gatan, iklädd mörk jacka. Den som har sett…”</em>\n\nRösten läser upp din jacka. Den läser upp din mössa.'},
  {id:'lapp', sfx:'page', txt:'En efterlysning på en lyktstolpe. Pappret är blött men texten är torr.\n\n<em>FÖRSVUNNEN. Sågs senast här. Datum: i morgon.</em>\n\nFotot är taget bakifrån. Någon står i snön med kaffe i handen.'},
  {id:'port', sfx:'breath', txt:'En port står på glänt. Inifrån trapphuset hörs någon andas, långsamt och tungt, alldeles innanför.\n\nDu går förbi.\n\nBakom dig stängs porten. Mycket försiktigt, som när man inte vill väcka någon.'},
  {id:'kalke', sfx:'roll', txt:'Medar mot is, bakom dig. Någon drar en kälke över gatan, långsamt, och stannar när du stannar.\n\nDu vänder dig om. Gatan är tom.\n\nSedan dras den vidare, in under en port. Porten är igenmurad.'}
];

// Avvägar: den som lämnar den blå färdriktningen och går vilse i staden möter ekon av de tolv som försvann, ett i taget.
// De hör inte till händelsekedjan (inga nycklar), men varje eko blir en anteckning. Allt hörs, känns eller syns som effekt,
// aldrig som något som borde stå i gatubilden. from = tidigaste natt. gata = gatan där just det ekot hör hemma: där kommer det så fort
// du lämnar färdriktningen. De två utan gata (snön som stannar, den som går bredvid) kan komma var som helst.
export const AVVAG = [
  {id:'fickur', gata:'Våxnäsgatan', from:2, sfx:'tick', note:'Utanför vägen tickade ett fickur i min ficka. Tretton slag, sedan ingenting',
   txt:'Under snön, alldeles vid dina fötter, tickar något. Ett fickur. Du borstar undan snön med handen. Där finns ingenting.\n\n<!--ljud:tick-->Tickandet flyttar sig. Det sitter i din ficka nu. Du känner det mot höften, tunt och jämnt, som ett litet hjärta som inte är ditt.\n\nDet slår tretton gånger. Sedan är fickan tom och kall, som om ingenting någonsin har legat där.'},
  {id:'vaxeln', gata:'Tingvallagatan', from:2, sfx:'buzz', note:'Utanför vägen ringde en telefonist. Hon kopplade mig hem. Någon satt där och andades',
   txt:'Telefonen ringer i fickan. Okänt nummer, bara nollor.\n\nEn ung kvinnoröst, lite metallisk, som genom en gammal växel: <em>”Nummer, tack.”</em> Du säger ingenting. Hon väntar. <em>”Jag kopplar er hem.”</em>\n\n<!--ljud:static-->Det klickar. I luren hörs köket hemma. Kylskåpet som surrar. Någon som drar ut en stol, sätter sig alldeles intill telefonen och börjar andas.'},
  {id:'snostopp', from:3, sfx:'whisper', note:'Utanför vägen stannade snön. Något i väggarna slog tolv. Det trettonde kom aldrig',
   txt:'<!--fx:freeze-->Snön stannar i luften. Varje flinga hänger stilla, hela vägen bort längs gatan.\n\nI tystnaden slår en klocka. Inte Domkyrkan. Något mycket närmare, inne i väggarna runt dig. Tolv slag.\n\nDu väntar på det trettonde. Det kommer inte. Någon annanstans i staden håller någon emot.'},
  {id:'tidningen', gata:'Sandbäcksgatan', from:3, sfx:'page', note:'Utanför vägen delade någon ut tidningar. Jag fick en. En dödsruna utan namn',
   txt:'<!--ljud:page-->Längs hela gatan slår brevinkasten igen, port efter port. Klapp. Klapp. Någon delar ut tidningar, fort, som ett bud som är sent.\n\nLjudet kommer närmare. Snön knarrar inte. Brevinkasten slår ändå, ett i taget, ända fram till dig.\n\nSedan känner du det: något tunt och kallt i din ficka. En tidning, vikt i fyra. Alla sidor är tomma utom en dödsruna utan namn. <em>Saknad. Sågs senast här.</em>'},
  {id:'kurragomma', gata:'Dalgrensgatan', from:3, sfx:'laugh', note:'Utanför vägen lekte ett barn kurragömma med mig. Nu är det jag som letar',
   txt:'En barnröst, alldeles nära, räknar med händerna för ögonen: <em>”…elva, tolv, tretton. Nu kommer jag!”</em>\n\n<!--ljud:laugh-->Små steg springer runt dig, fnissande. En snöboll träffar dig i ryggen. Den är hård som is, och den är varm.\n\n<em>”Du gömmer dig ju inte”</em>, viskar rösten, någonstans nere vid dina knän. <em>”Då är det du som får leta. Alltid.”</em>'},
  {id:'taget', gata:'Västra Kanalgatan', from:4, sfx:'hum', note:'Utanför vägen gick ett tåg under gatan. Nästa station: ingen',
   txt:'Marken börjar skaka under dina fötter, svagt, sedan starkare. Ett tåg. Ett långt, tungt tåg, alldeles under dig.\n\n<!--fx:zoom-->Det finns ingen räls här. Det har aldrig funnits. Ändå hör du hjulen slå i skarvarna, och en konduktör som ropar genom snön: <em>”Nästa: ingen station.”</em>\n\n<!--fx:blink-->Det tystnar mitt i ett ord. Gatan ligger kvar som förut. Bara dina skor har sjunkit en bit ner i snön.'},
  {id:'klackarna', gata:'Herrgårdsgatan', from:5, sfx:'walk', note:'Utanför vägen sprang någon förbi i klackar. Hon sa: Han står i porten',
   txt:'<!--ljud:walk-->Klackar bakom dig. Höga, snabba, på is. De går i din takt.\n\nDu stannar. Klackarna stannar. Du går. De går. Sedan börjar de springa, rakt förbi dig, och en flicka viskar andfådd: <em>”Spring. Han står i porten.”</em>\n\n<!--fx:blackout-->Lyktorna slocknar. När de tänds igen är klackarna borta. Det står ingen i någon port. Det är därför du ska springa.'},
  {id:'taxin', gata:'Karlbergsgatan', from:5, sfx:'hum', note:'Utanför vägen väntade en taxi på mig. Den har kört runt sedan 1979',
   txt:'<!--ljud:hum-->En motor går på tomgång alldeles bakom dig. En gammal diesel. Du hör en ruta vevas ner.\n\n<em>”Vart ska vi?”</em> Rösten är trött och vänlig. <em>”Hem, va? Alla ska hem. Jag har kört runt sedan sjuttionio och letat efter adressen.”</em>\n\nDu vänder dig om. Gatan är tom åt båda hållen. Motorljudet ligger kvar i luften, på tomgång, och väntar på att du ska kliva in.'},
  {id:'kritan', gata:'Södra Kyrkogatan', from:6, sfx:'bell', note:'Jag ska inte gå ut efter midnatt. '.repeat(13).trim(),
   txt:'<!--ljud:skolklocka-->En skolklocka ringer, någonstans mellan husen. Mitt i natten.\n\n<!--ljud:krita-->En lugn röst, som framme vid en tavla: <em>”Skriv av. Jag ska inte gå ut efter midnatt. Tretton gånger.”</em> Krita gnisslar mot svart tavla.\n\n<!--ljud:buzz-->Telefonen surrar i fickan. I anteckningarna står det redan, tretton gånger, med din stavning.'},
  {id:'monitorn', gata:'Norra Strandgatan', from:7, sfx:'monitor', note:'Utanför vägen stannade mitt hjärta en stund. En sköterska fick igång det',
   txt:'Ett pip, någonstans alldeles nära. Sedan ett till. En hjärtmonitor, i takt med din puls. Du märker det först när du blir rädd och den blir snabbare.\n\n<!--fx:blackout--><!--ljud:flatline-->Pipet blir en enda lång ton. Allt blir mörkt.\n\nEn kvinnoröst, lugn, som på ett nattskift: <em>”Andas. Bra. Andas igen.”</em> Du andas. Du vet inte vem som bestämde det.'},
  {id:'pappa', gata:'Sandgrundsgatan', from:8, sfx:'steps', note:'Utanför vägen trodde två barn att jag var deras pappa. Det var jag inte',
   txt:'Två barnröster ropar, från två håll på en gång: <em>”Pappa?”</em>\n\n<!--ljud:steps-->Små steg kommer springande ur dimman och stannar en meter ifrån dig. Det blir tyst. Sedan säger den ena, mycket lågt: <em>”Det är inte han.”</em>\n\nStegen springer därifrån, åt varsitt håll. Du hör dem ropa långt efter att du har gått, och de låter inte längre som om de letar. De låter som om de har hittat.'},
  {id:'rostmemo', gata:'Museigatan', from:9, sfx:'lurar', note:'Utanför vägen spelades ett röstmemo in i min telefon. Gatan tog inte slut',
   txt:'Musik läcker ur någons hörlurar, tunt och plåtigt, alldeles bakom ditt öra. Någon går tätt bakom dig.\n\n<!--ljud:tyst-->Låten tar slut. En ung röst, för sig själv, som i ett röstmemo: <em>”Om någon hittar det här. Jag gick hem från Sandgrund. Gatan tog aldrig slut.”</em>\n\n<!--ljud:buzz-->Din telefon surrar. <em>Nytt röstmemo, 00.13.</em> Du har inte spelat in något. Du spelar inte upp det.'},
  {id:'sandningen', gata:'Västra Torggatan', from:10, sfx:'radio', note:'Utanför vägen sa radion att en lyssnare gått vilse. Jag vände mig inte om',
   txt:'<!--ljud:radio-->Bakom fönstren längs gatan slås radioapparater på, en i taget, tills hela gatan sänder samma sak.\n\nEn kvinnoröst, varm, van vid natten: <em>”Ni lyssnar på Mellantimmen. En lyssnare har gått vilse. Lyssnaren står på din gata nu. Vänd dig inte om.”</em>\n\n<!--ljud:static-->Alla radioapparater tystnar på exakt samma gång. I tystnaden andas någon, alldeles bakom dig.'},
  {id:'brevid', from:11, sfx:'breath', note:'Utanför vägen gick någon bredvid mig en bit. Han sa: Jag räknar',
   txt:'Någon går bredvid dig. Du ser ingen, men snön knarrar i takt med dina steg, ett steg till vänster om dig, och en rockärm stryker mot din.\n\n<!--ljud:breath-->Det luktar kaffe och våt ull. En lukt från när du var liten, som du inte vet varifrån du känner.\n\nEn röst, låg, som till ett barn: <em>”Du har gått fel. Det gör inget. Jag räknar.”</em>'}
];

// Nattlinje 6: hur resan slutade (buss.js), och vad du har med dig tillbaka. Ingår inte i händelsekedjan.
export const BUSS_END = {
  stannade:{note:'Nattlinje 6: gasen satt fast hela vägen. Jag fick stopp på den före ändhållplatsen, och alla klev av',
    txt:'Du står på trottoaren på Järnvägsgatan igen, med händerna kvar i luften som om du höll i en ratt.\n\n<!--ljud:hum-->Motorn går. Det är tystare därinne nu, och lättare, som i ett hus där gästerna just har gått.\n\nI fickan ligger en biljett du inte hade förut. <em>Ändhållplatsen. Tur och retur.</em>'},
  korde:{note:'Nattlinje 6: jag körde förbi ändhållplatsen. Årtalet på skylten var i år',
    txt:'Du står på trottoaren på Järnvägsgatan igen. Du vet inte hur du kom tillbaka. Skorna är torra.\n\n<!--ljud:hum-->Motorn går. Därinne sätter sig någon till rätta, och någon till.\n\nI fickan ligger en biljett du inte hade förut. <em>Ändhållplatsen. Enkel.</em> Den är klippt.'},
  krock:{note:'Nattlinje 6: något kom emot mig i mörkret och jag hann inte undan. Jag vaknade utanför bussen, där jag klev på',
    txt:'<!--fx:blackout-->Du vaknar i snön på Järnvägsgatan, på rygg, utanför bussen. Där du klev på.\n\nDet ringer i öronen. Du minns ljuset, och att ingen satt bakom det.\n\n<!--ljud:hum-->Motorn går. Dina händer är krampaktigt knutna, som om de fortfarande höll i en ratt.'},
  diket:{note:'Nattlinje 6: gasen satt fast. Bussen gick av vägen i mörkret. Jag vaknade utanför den, där jag klev på',
    txt:'<!--fx:blackout-->Du vaknar i snön på Järnvägsgatan, på rygg, utanför bussen. Där du klev på.\n\n<!--ljud:hum-->Motorn går. Det hörs någon därinne som sätter sig till rätta.\n\nDina händer är krampaktigt knutna, som om de fortfarande höll i en ratt. Det tar en stund att få upp dem.'},
  slutet:{note:'Nattlinje 6: vägen tog slut. Jag bromsade. Det räckte inte. Jag vaknade utanför bussen, där jag klev på',
    txt:'<!--fx:blackout-->Du vaknar i snön på Järnvägsgatan, på rygg, utanför bussen. Där du klev på.\n\nDu minns smällen. Du minns inte vad bussen slog i. Det fanns ingenting där att slå i.\n\n<!--ljud:hum-->Motorn går. I fickan ligger en biljett du inte hade förut. <em>Ändhållplatsen. Enkel.</em> Den är klippt.'},
  klev:{note:'Nattlinje 6: jag satte mig vid ratten och klev av igen',
    txt:'Du kliver av. Snön knarrar under skorna, som den ska.\n\n<!--ljud:hum-->Bussen står kvar med motorn igång. Den har tid.'}
};

for(const [node,list] of Object.entries(VERK_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);
for(const [node,list] of Object.entries(ACT34_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);

// ---------- O'Learys (natt 9–11): sportbaren där alla tittar på samma sak ----------
// Från natt 9 ser O'Learys inte ut som förut (NODE_KIMG). Skärmarna visar torget uppifrån. Tolv öl står och väntar.
// I bowlinghallen står barnkängor i stället för käglor.
// Entrén behåller sin vanliga, skarpa bild alla nätter. Baren (tolv öl) och bowlinghallen (kängorna) byter bild, eftersom det berättelsen talar om står i dem.
export const NODE_KIMG = { ol_bar:['ol_bar_x',9], ol_bowl:['ol_bowl_x',9] };
STEPS.splice(STEPS.findIndex(x=>x.id==='ett9'),0,
  {id:'ol1', goal:'Alla skärmar på O\'Learys visar samma sak. Gå dit', node:'ol_in', done:s=>s.k.ol1, hint:['Det lyser blått ur O\'Learys fönster, fast allt annat är släckt.','Gå in på O\'Learys och titta på skärmarna.']});
STEPS.splice(STEPS.findIndex(x=>x.id==='ett10'),0,
  {id:'ol2', goal:'Någon har beställt tolv öl på O\'Learys. Gå till baren', node:'ol_bar', done:s=>s.k.ol2, hint:['Telefonen surrade: ett kvitto från O\'Learys.','Gå in på O\'Learys, till baren, och rör vid glasen.']});
STEPS.splice(STEPS.findIndex(x=>x.id==='ett11'),0,
  {id:'ol3', goal:'Någon spelar på bana tretton. Bowlinghallen på O\'Learys', node:'ol_bowl', done:s=>s.k.ol3, hint:['Klotet rullar tillbaka av sig självt.','Gå till bowlinghallen på O\'Learys och rör vid banan.']});
FEED.push(
  {id:'ol10', step:'ol1', night:10, at:240, from:'O\'Learys', txt:()=>'Kvitto. Bord 13. 12 st stor stark, 1 kaffe. Betalt kontant 13 december 1999. Välkommen åter.'},
  {id:'ol11', step:'ol3', night:11, at:300, from:'Okänt nummer', txt:()=>'Din tur att slå.'});
const OL_SPOTS = {
  ol_in: [
    {id:'skarmarna', x:.8, y:.3, label:'Skärmarna', key:true, when:s=>s.night>=9&&!s.k.ol1,
      act:(s,a)=>{ s.k.ol1=1; a.sfx('static'); a.note('O\'Learys: alla skärmar visade torget uppifrån. Den på bänken var jag. Någon andades bakom mig');
        a.say('Alla skärmar visar samma bild. Stora Torget, uppifrån. En bänk i snön. Någon sitter på den.\n\n<!--fx:zoom-->Det är du. Din jacka. Den på skärmen sitter alldeles stilla, precis som du står alldeles stilla.\n\n<!--ljud:breath-->Bakom dig andas någon. Du vänder dig inte om.'); }},
  ],
  ol_bar: [
    {id:'glasen', x:.4, y:.56, label:'Glasen', key:true, when:s=>s.night>=10&&!s.k.ol2,
      act:(s,a)=>a.choose('En lång rad glas längs bardisken. Fulla, med skum som just har slagit sig till ro. Barstolarna står prydligt inskjutna, som om ingen har suttit här i kväll.\n\nLängst bort i raden är det en lucka. Inget glas. Bara en blöt ring på disken.\n\nSkummet i glasen rör sig inte. Inte ens när du andas på det.',
        [['Lyft ett glas',()=>{ s.k.ol2=1; s.k.olglas=1; a.sfx('glitch'); a.note('O\'Learys: under ett av ölglasen låg en efterlysning. Fotot var på mig');
            a.say('Glaset är iskallt. Under det ligger en ihopvikt efterlysning, torr fast den borde vara blöt.\n\n<em>FÖRSVUNNEN. Nattportier, 33 år. Sågs senast på Stora Torget natten till den 13 december.</em> Årtalet saknas. Fotot är på dig.\n\n<!--ljud:glass-->När du ställer ner glaset hör du elva glas till lyftas från disken, och ställas ner igen, mycket långsamt.'); }],
         ['Rör inget',()=>{ s.k.ol2=1; a.sfx('whisper'); a.note('O\'Learys: en rad orörda glas och en tom plats längst bort. Jag rörde inget');
            a.say('Du rör inget.\n\nNär du backar ut från baren hör du det bakom dig: tolv glas som ställs ner mot disken, på exakt samma gång.\n\nOch en kaffekopp som någon sätter ner, lite efter de andra, försiktigt, som för att inte väcka någon.'); }]]) }
  ],
  ol_bowl: [
    {id:'banan', x:.5, y:.62, label:'Bana 13', key:true, when:s=>s.night>=11&&!s.k.ol3,
      act:(s,a)=>a.say('Bara en bana är tänd. Längst bort, där käglorna borde stå, står tretton par barnkängor, uppställda i triangel. Blöta av smält snö.\n\nKlotet ligger mitt på banan, täckt av rimfrost. Alla skärmar ovanför banorna lyser rött. <em>13</em>.\n\nDu måste slå. Du vet det utan att någon säger det.',
        ()=>a.stare({title:'Sikta. Släpp inte',btn:'Sikta',near:['','Något sitter på huk bakom käglorna.','Det har rest sig.','Det står på banan.'],
          win:()=>{ s.k.ol3=1; a.sfx('crack'); a.note('O\'Learys: jag släppte aldrig klotet. Ändå hörde jag det slå ut tretton par kängor. Tavlan skrev mina initialer');
            a.say('Du släpper taget. Klotet ligger kvar där det låg, i rimfrosten.\n\n<!--ljud:roll-->Ändå hör du det rulla, tyst, hela vägen fram. <!--ljud:pins-->När det slår in låter det som barn som sätter sig ner i snön. Kängorna står kvar.\n\nI den lilla rutan under siffran på skärmarna, där spelarens namn ska stå: <em>R. E.</em>'); },
          lose:()=>{ s.k.ol3=1; s.k.ol3miss=1; a.sfx('glitch'); a.note('O\'Learys: jag släppte för tidigt. Ett par kängor blev stående. Sedan gick de');
            a.say('Du släpper för tidigt. Klotet ligger kvar. Ändå hör du det rulla, snett, och slå in i sidan.\n\n<!--ljud:steps-->Sedan hör du kängorna. Små steg, blöta, över banan, mot dig. De stannar en meter framför dig. Där finns ingenting.\n\nSedan går de förbi dig, så nära att det drar kallt om benen, och ut genom dörren.'); }})) }
  ]
};
for(const [node,list] of Object.entries(OL_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);
// Bana 13 i tre dimensioner (bowl.js): tretton käglor, tre slag, och det som står bakom käglorna. Det gamla sättet finns kvar som reserv.
{ const b=OL_SPOTS.ol_bowl[0], old=b.act;
  b.act=(s,a)=>{ if(!a.bowl) return old(s,a);
    a.say('Bara en bana är tänd. Längst bort, där käglorna borde stå, står tretton par barnkängor, uppställda i triangel. Blöta av smält snö.\n\nKlotet ligger mitt på banan, täckt av rimfrost. Alla skärmar ovanför banorna lyser rött. <em>13</em>.\n\nDu tar upp klotet. Det är så kallt att det bränner i handen.',
      ()=>a.bowl({mode:'natt'},r=>{ if(!r||r.result==='ingen3d') return old(s,a);
        if(r.result==='klar'){ s.k.ol3=1; a.sfx('crack'); a.note('O\'Learys: tretton käglor på bana 13. Jag slog ner alla. Tavlan skrev mina initialer');
          return a.say('Tretton käglor ligger. Svepet tar dem, en efter en, och ställer inte upp några nya.\n\nKlotet kommer inte tillbaka. Returen står tom.\n\nPå skärmarna, i den lilla rutan där spelarens namn ska stå: <em>R. E.</em>'); }
        if(r.result==='kvar'){ s.k.ol3=1; s.k.ol3miss=1; a.sfx('glitch'); a.note('O\'Learys: det stod kvar på bana 13 när ljuset kom tillbaka. Sedan hörde jag kängorna gå');
          return a.say((r.left===1?'En kägla står kvar när ljuset kommer tillbaka.':'Det står käglor kvar när ljuset kommer tillbaka.')+' Svepet rör sig inte.\n\n<!--ljud:steps-->Sedan hör du kängorna. Små steg, blöta, över banan, mot dig. De stannar en meter framför dig. Där finns ingenting.\n\nSedan går de förbi dig, så nära att det drar kallt om benen, och ut genom dörren.'); }
        if(r.result==='tagen'){ s.k.ol3=1; s.k.ol3miss=1; a.sfx('glitch'); a.note('O\'Learys: jag väntade för länge. Det som stod på banan kom ända fram');
          return a.say('Ljuset över banan slocknar. Det står alldeles intill dig, och det är kallare än klotet.\n\n<!--ljud:steps-->När lamporna tänds igen är banan tom. Små blöta steg går förbi dig i mörkret, så nära att det drar kallt om benen, och ut genom dörren.'); }
        a.say('Du lägger tillbaka klotet och backar från banan. Skärmarna lyser kvar. <em>13</em>.'); })); }; }
// ---------- Stranden: vattnet under ekan ----------
// Flugfisket (fiske/, samma fiske som i Sutherland i regn) vid en tjärn som inte finns på kartan. Vägen dit går under den upp- och nervända ekan på stranden, natt 2 till 4 (natt 5 ligger där bara en grop i snön).
// Ett sidospår: inga nycklar, bara det du drar upp.
// De två första gångerna är det fisk. Sedan drar det nedåt, och i håven ligger sådant någon har tappat. Den sista gången håvar du inte.
const FISKE_NOTE={fisk:'Tjärnen under ekan: en öring ur det svarta vattnet, kall som sten. Jag släppte tillbaka den',vante:'Tjärnen under ekan: det jag drog upp var en barnvante. Den var torr på insidan. En gran på andra sidan var borta',
  nyckel:'Tjärnen under ekan: en hotellnyckel på mässingsbricka. 313. Den var varm',slut:'Tjärnen under ekan: den sista gången håvade jag inte. Granarna gick in i dimman. Linan gick uppåt. Det knackade ovanifrån'};
// Fisket är vilande (2026-12-18): koden finns kvar men ekan syns inte i spelet. Sätt FISKE_PA = true för att ta tillbaka det.
const FISKE_PA = false;
SPOTS.strand=(SPOTS.strand||[]).concat([{id:'spo', x:.23, y:.66, label:'Ekan', when:s=>FISKE_PA&&s.night>=2&&s.night<=4&&!s.k.fiskeSlut,
  act:(s,a)=>{ if(!a.fiske) return a.say('Under ekan lyser en lykta. Du låter den vara.');
    const go=()=>a.fiske({n:s.k.fiske||0,p:'t'},r=>{ const got=(r&&r.got)||[]; for(const g of got) if(FISKE_NOTE[g]) a.note(FISKE_NOTE[g]); if(r&&r.n!=null) s.k.fiske=r.n;
      if(r&&r.result==='slut'){ s.k.fiskeSlut=1; a.sfx('crack'); return a.say('Du ligger på rygg i snön bredvid ekan. Du minns inte att du kröp ut.\n\nDu lyfter på relingen. Där under finns bara snö nu, hårt packad, som om den har legat där hela vintern.\n\nDu har flugan i handen. Linan går från den rakt ner i snön. Den är spänd.'); }
      a.say(got.length?'Du kryper ut under ekan igen. Snön är som den var. Dina ärmar är våta.':'Du kryper ut under ekan igen. Snön är som den var.'); });
    if(!s.k.fiskeSett){ s.k.fiskeSett=1; return a.say('En eka ligger uppochner i snön, med en tänd lykta vid kanten. Du lyfter på relingen.\n\nDär under finns ingen snö. Där finns gräs, och en slänt som går nedåt, längre än en båt är djup. Längst ner ligger ett vatten, svart och stilla.\n\nI gräset ligger ett flugspö, riggat. Flugan är blöt. Du tar det och kryper in.', go); }
    go(); }}]);
// fler saker på långa gator
ROAD.push(
  {id:'kor', sfx:'psalm', txt:'Ur en dagvattenbrunn hörs barn som sjunger. Det är ingen sång. Det är räkning, i kör, långsamt, med en melodi som en psalm.\n\nDe kommer till tolv. De väntar.\n\nDu inser att de väntar på dig.'},
  {id:'vagn', sfx:'roll', txt:'Bakom dig, på andra sidan gatan, rullar något. Små hjul i snön, sakta, utan steg bredvid.\n\n<!--ljud:mobil-->Ljudet stannar. Sedan ringer en mobil, dovt, som genom ett täcke.\n\nDu vet utan att titta vems nummer det är. Det är ditt.'},
  {id:'dockor', sfx:'breath', txt:'Alla skyltdockor i skyltfönstren längs gatan står vända ut mot gatan nu. Mot dig.\n\nDen närmaste har din halsduk. Med hålet.\n\nDu går förbi. I ögonvrån ser du att deras huvuden följer med.'},
  {id:'tv', sfx:'static', txt:'I ett fönster på första våningen står en tv på. Den visar gatan. Den visar dig, just nu, bakifrån. På tv:n står någon alldeles bakom dig.\n\nDu vänder dig om. Gatan är tom.\n\nNär du tittar på tv:n igen står den närmare.'});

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
  {id:'op3', goal:'Lyssna till Operans sista akt från Älvstranden', node:'strand', ok:s=>s.k.op3,
   hint:['Applådera inte. Gå inte.','Välj Sista akten vid Älvstranden. Håll kvar tills applåderna uteblir.']});
ADD(8,
  {id:'sj1', goal:'Sjukhuset ringde. Gå österut på Kungsgatan, mot sjukhuset', node:OSTER, ok:s=>s.k.sj1,
   hint:['Där Kungsgatan tar slut i öster pekar en skylt mot sjukhuset.','Gå till slutet av Kungsgatan i öster och rör vid skylten.']});
ADD(9,
  {id:'sj2', goal:'Mitt på Västra bron får du täckning. Svara när BB ringer', node:'bro_mitt', ok:s=>s.k.sj2,
   hint:['Sköterskan har din journal framför sig.','Gå till mitten av Västra bron och välj Samtalet.']});
ADD(10,
  {id:'ma1', goal:'Ett positiv spelar bortom Vikenpassagen. Gå dit', node:VIKEN, ok:s=>s.k.ma1,
   hint:['Mariebergsskogen ligger åt det hållet. Karusellen är stängd för vintern.','Gå till Vikenpassagen och rör vid lyktstolpen.']});
ADD(11,
  {id:'ma2', goal:'Öppna pojkens bilder i Sandgrundsparken', node:'park1', ok:s=>s.k.ma2,
   hint:['Lapparna har romerska siffror. Läs från I till XIII.','Välj Bilderna i Sandgrundsparken. Skriv stanna kvar här.']},
  {id:'po1', goal:'En arkivkartong från polisen ligger i snön på Hamngatan', node:HAMN, ok:s=>s.k.po1,
   hint:['Barnet på bänken 1999 sa bara en sak.','Gå till Hamngatan, rör vid kartongen och skriv: någon räknade i stället.']});
ADD(12,
  {id:'po2', goal:'Öppna din egen akt vid Residenset', node:'residenset', ok:s=>s.k.po2,
   hint:['Någon har skickat dig en kopia.','Gå till Residenset och välj Akten.']});

// meddelanden i telefonen som drar dig mot de nya platserna
FEED.push(
  {id:'st_sms', step:'st1', night:2, at:150, from:'Värmlandstrafik', txt:()=>'Linje 6 · Järnvägsgatan · avgång 00:44. En resenär saknas. Bussen väntar.'},
  {id:'mu_sms', step:'mu1', night:4, at:120, from:'Värmlands museum', txt:()=>'Ny utställning i natt: DE SOM GICK. Fri entré. Vi har sparat en plats åt dig.'},
  {id:'op_sms', step:'op1', night:6, at:140, from:'Värmlandsoperan', txt:()=>'Påminnelse: din föreställning börjar 00.13. Rad 13, plats 13. Insläpp sker inte efter att ridån gått upp.'},
  {id:'sj_sms', step:'sj1', night:8, at:120, from:'Sjukhuset', txt:()=>'Hej. Vi saknar en uppgift i din journal. Kom förbi när du har tid. Vi har öppet hela natten.'},
  {id:'ma_sms', step:'ma1', night:10, at:160, from:'Okänt nummer', txt:()=>'åker du med mig? bara ett varv'},
  {id:'po_sms', step:'po1', night:11, at:140, from:'Polisen', txt:()=>'Ärende K-13/1999 har återupptagits. Du ombeds inte lämna orten.'});

const NEW_SPOTS = {
  [BUSS]: [
    {id:'bussen', x:.54, y:.56, label:'Bussen', key:true, when:s=>s.night>=2&&!s.k.st1,
      act:(s,a)=>{ s.k.st1=1; a.sfx('static');
        if(a.glimpse&&s.night===2&&!s.k.st2){
          s.k.st2=1;
          a.note('Järnvägsgatan. Bara kläder på sätena. Biljetten är stämplad 13 december 1913, 00:44. Målet saknas.');
          return a.say('På varje säte sitter en tom rock. I barnjackan längst fram sitter vantarna kvar i ärmarna.\n\nEn biljett sticker ut ur tidtabellen. <em>13 DEC 1913 · 00:44 · Till …</em>\n\nDu stoppar den i fickan. Den är varm, som en hand.');
        }
        a.note('Järnvägsgatan: en nattbuss full av kläder på sätena. Tomma, som om de som bar dem bara hade upphört');
        a.say('Bussen står med motorn igång. Förarplatsen är tom. Skylten där destinationen ska stå är tom.\n\nVarje säte är upptaget. Av kläder. En rock med armarna i knät. En liten jacka med vantarna kvar i ärmarna. De sitter som människor sitter. Det finns ingen i dem.\n\nLängst bak, vid fönstret, ligger bara en halsduk. Med ett hål i.'); }},
    {id:'tidtabellen', x:.68, y:.46, label:'Hållplatsen', key:true, when:s=>s.night>=2&&s.k.st1&&!s.k.st2,
      act:(s,a)=>{ s.k.st2=1; a.sfx('page'); a.note('Hållplatsen: en biljett stämplad 13 december 1913, 00:44. Till: tomt');
        a.say('Tidtabellen bakom plexiglaset är ny. Alla rader är tomma utom en: <em>Linje 6 · 00:44 · Mot: </em>\n\nI springan under skylten sitter en gulnad biljett med en stämpel som ännu inte har torkat: <em>13 DEC 1913 · 00:44 · Från: Karlstad · Till:</em>\n\nRaden efter <em>Till</em> är tom. Du stoppar biljetten i fickan. Den är varm, som en hand.'); }},
    {id:'dorren', x:.47, y:.56, label:'Dörren', key:true, when:s=>s.night>=3&&(s.k.st2||s.night>2)&&!s.k.st3,
      act:(s,a)=>a.ask('Bussdörrarna öppnas med en suck. Ljuset därinne är gult och varmt.\n\nPå förarplatsen ligger en biljettång. Den väntar på din biljett, och på raden efter <em>Till</em>.\n\nI fickorna på kläderna på sätena sitter biljetter. Alla har samma mål, i olika handstilar.',
        ['hem','hemåt','älvgatan','hemtillälvgatan','tillälvgatan','hemtillellen','ellen','tillellen','hemma'],
        ()=>{ s.k.st3=1; s.k.biljett=1; a.sfx('crack'); a.note('Järnvägsgatan: jag skrev hem på biljetten. Dörrarna stängdes framför mig. Hålet i biljetten sitter där Älvgatan ska stå');
          a.say('Du skriver: <em>hem</em>. Tången klipper av sig själv, ett torrt klick, som en gren som går av i kylan.\n\nDörrarna stängs framför dig. Bussen står kvar med motorn igång. Den väntar inte på dig. Den väntar på någon annan.\n\nDu tittar på biljetten. Hålet sitter mitt i ordet. Det står <em>Älvgatan</em>. Genom de stängda dörrarna hör du sorlet från en marknad.'); },
        ['Tången rör sig inte.','Kläderna på sätena skulle alla till samma ställe. Dit man bor.','Skriv: hem.'])},
    {id:'ratten', x:.64, y:.5, label:'Förarplatsen', when:s=>!s.f.kort,
      act:(s,a)=>a.choose('<!--ljud:hum-->Bussdörrarna suckar upp när du kommer nära. Motorn går. Det sitter ingen vid ratten.\n\nLinje 6 hade en chaufför en gång. Han körde ut den sista turen 1979 och kom aldrig in igen.',[
        ['Sätt dig vid ratten',()=>a.drive()],
        ['Låt den stå',()=>a.say('Du låter den stå. Dörrarna stängs inte. Den har tid.')]])},
    {id:'portarna', x:.88, y:.52, label:'Portarna', when:s=>s.night>=2&&!s.f.stport,
      act:(s,a)=>{ s.f.stport=1; a.sfx('breath'); a.say('Stora plåtportar, gamla, mot det som en gång var godsmagasinet vid stationen.\n\nInifrån hörs ett tåg. Långt borta, som genom många väggar. Det kommer närmare men aldrig fram.\n\nPå portarna har någon skrivit med krita, högt upp, högre än någon når: <em>VÄNTSAL</em>.'); }}
  ],
  [MUSEUM]: [
    {id:'glaset', x:.86, y:.52, label:'Glasfasaden', key:true, when:s=>s.night>=4&&!s.k.mu1,
      act:(s,a)=>{ s.k.mu1=1; a.sfx('swell'); a.note('Värmlands museum: genom glaset en ny monter, DE SOM GICK. Den var tom. En ficklampa gick sin runda utan vakt');
        a.say('Glaset är immigt inifrån, som om någon har andats mot det länge. Innanför står en monter som inte fanns förut: <em>DE SOM GICK. Ur samlingarna.</em> Den är tom.\n\nLängst in i salen går en ficklampa sin runda längs väggarna. Ingen håller i den.\n\n<!--fx:zoom-->Vid den tomma montern stannar den. Sedan vänder den sig mot glaset. Mot dig.'); }},
    {id:'fonstren', x:.2, y:.53, label:'Fönstren', when:s=>s.night>=4&&!s.f.muentre,
      act:(s,a)=>{ s.f.muentre=1; a.sfx('breath'); a.say('Fönstren är svagt upplysta. Där inne är det tomt. På en stol precis innanför glaset hänger en vaktuniform, med mössan på sitsen.\n\nI bröstfickan en lapp med rundan uppskriven: tretton montrar, i tur och ordning. Den sista raden är överstruken och skriven igen, med en annan handstil:\n\n<em>14. Den nya.</em>'); }},
    ...[['uret','Fickuret',.22,.7,1,'Urmakarens fickur. Visarna står på tretton över tolv. Det tickar en gång när du lyfter det, sedan aldrig mer.'],
        ['lurarna','Hörlurarna',.36,.77,2,'Telefonistens hörlurar. Sladden är avklippt, men när du håller dem nära örat hör du en växel. Någon säger: <em>Ett ögonblick, jag kopplar.</em>'],
        ['vaskan','Tidningsväskan',.64,.74,3,'Tidningsbudets väska. Den är full av tidningar, alla från samma dag, alla med samma förstasida: ett tomt torg i snö.']]
      .map(([id,label,x,y,n,txt])=>({id, x, y, label, key:true, when:s=>s.night>=5&&(s.k.mu1||s.night>4)&&!s.k.mu2,
        act:(s,a)=>{ s.f.museq=s.f.museq||[];
          if(s.f.museq.length+1===n){ s.f.museq.push(n); a.sfx('tick');
            if(n<3&&a.glimpse){
              const year=n===1?'1913':'1926';
              a.note('Montern · '+year+'. '+txt.replace(/<[^>]+>/g,''));
              a.save();
              return a.glimpse(label+' · '+year+'. Föremålet ligger redan bakom glaset.');
            }
            if(n<3) return a.say(txt+'\n\nDu bär det till glaset. När du ser upp ligger det redan i montern därinne, främst. Skylten under det fylls i av sig själv: <em>'+['','1913','1926'][n]+'</em>.');
            s.k.mu2=1; a.note('Museet: jag bar in föremålen i den ordning de försvann. En fjärde skylt fylldes i: nattportier, 2026');
            return a.say(txt+'\n\nSkylten fylls i: <em>1937</em>. Ficklampan därinne släcks.\n\nI montern, där det var tomt, ligger nu en fjärde sak. En namnskylt i mässing: <em>R. Ek · Nattportier</em>. Skylten under den fylls i långsamt, siffra för siffra: <em>2026</em>'+(a.glimpse&&s.k.g2&&!s.k.g3?' I glaset ser du pojkens spår igen. De leder ut mot Magasinen på Tullholmen.':'')); }
          s.f.museq=[]; a.sfx('whisper');
          return a.say('Du lyfter det. När du ser ner ligger alla tre föremålen tillbaka i snön, där de låg, som om du aldrig hade rört dem.\n\nFicklampan bakom glaset lyser rakt på dig nu.\n\nNågon har lagt ut dem i en viss ordning. Den som först försvann ska bäras in först.'); }}))
  ],
  [OPERAN]: [
    {id:'affischen', x:.47, y:.66, label:'Affischen', key:true, when:s=>s.night>=6&&!s.k.op1,
      act:(s,a)=>{ s.k.op1=1; a.sfx('page'); a.note('Operan: affischen för i natt. Klockan 13, en natt i tretton akter. Alla roller spelas av Ingen');
        a.say('En affisch, nyuppsatt. Klistret är fortfarande blött. <em>KLOCKAN 13. En natt i tretton akter. Premiär i natt 00.13.</em>\n\nRollistan: Nattportieren. Ellen. Gestalten. Statyn. Rösten i radion. Mannen från 1999. Vid varje roll, där skådespelarens namn borde stå: <em>Ingen.</em>\n\nLängst ner, med mindre stil: <em>Föreställningen spelas tills publiken har gått. Publiken går inte.</em>'); }},
    {id:'fonstret', x:.506, y:.47, label:'Det tända fönstret', key:true, when:s=>s.night>=6&&s.k.op1&&!s.k.op2,
      act:(s,a)=>{
        const play=(code,line,note)=>{
          if(s.k.op2)return;
          s.k.op2=1;s.k.scen=code;a.sfx('swell');a.note('Operan. Min natt spelas på scenen. '+note);a.say(line);
        };
        a.choose((s.k.r_gaveln?'Tre slag mot kulissen. Paus. Tre till. Samma knackning som i gaveln på Västra Kanalgatan. ':'')+'På scenen står receptionen på Stadshotellet. Klockan visar 23.58. Mannen bakom disken har din jacka. Han står med ryggen mot salongen.\n\nI fönstret står en kvinna. Hon tittar ner på dig och höjer långsamt handen.',
          [['Vinka tillbaka',()=>play('vinka','Du höjer höger hand. Mannen på scenen vinkar med vänster.\n\nDu byter hand. Den här gången hinner han först.','Jag vinkade. Andra gången hann han före.')],
           ['Stå alldeles still',()=>play('stilla','Mannen stelnar mitt i en rörelse. Kaffet fortsätter rinna över kanten på muggen.\n\n”Han brukar gå nu”, viskar någon bakom ridån.','Jag stod still. De fick avbryta föreställningen.')]]);
      }},
  ],
  strand: [
    {id:'dorrarna', x:.5, y:.57, label:'Sista akten', key:true, when:s=>s.night>=7&&(s.k.op2||s.night>6)&&!s.k.op3,
      act:(s,a)=>a.say('Ljudet från Operan bär över vattnet. Du känner igen scenen på ljuden. Snö som faller, en bänk som knarrar, någon som andas långsamt.\n\nDu vet hur det här slutar. Du vet att du inte ska applådera, och att du inte ska gå.',
        ()=>a.stare({title:'Stå kvar. Applådera inte',btn:'Stå kvar',near:['','Stolar fälls ner bakom dig, en i taget.','Det sitter någon i varje rad nu.','Någon lutar sig fram från raden bakom dig.'],
          win:()=>{ s.k.op3=1; a.sfx('crack'); a.note('Älvstranden. Jag hörde Operans sista akt. Jag lät bli att applådera');
            a.say('Du står kvar. Därinne reser sig någon från bänken på scenen. Du hör stegen, och sedan tystnaden när den vänder sig mot salongen.\n\nIngen applåderar. Ridån går ner. Det låter som snö som glider av ett tak.\n\n”Tack”, säger en kvinna alldeles bakom dig. ”Nu får jag gå av scenen.”'); },
          lose:()=>{ s.k.op3=1; s.k.op3miss=1; a.sfx('glitch'); a.note('Älvstranden. Jag applåderade. Hela den tomma salongen applåderade tillbaka');
            a.say('Händerna slår ihop sig av sig själva. En gång.\n\n<!--ljud:cheer-->Hela salongen svarar. Hundratals händer, därinne i mörkret, i samma takt. De slutar inte för att de är klara. De slutar mitt i, alla på samma gång, som när någon vrider av en kran.\n\n”En gång till”, viskar kvinnan bakom dig. Bänken knarrar igen.'); }})) }
  ],
  [OSTER]: [
    {id:'skylten', x:.81, y:.57, label:'Skylten', key:true, when:s=>s.night>=8&&!s.k.sj1,
      act:(s,a)=>{ s.k.sj1=1; a.sfx('tick'); a.note('Kungsgatan i öster: skylten mot sjukhuset. Under den en ny skylt: BB. Där låg ett id-band, mitt, 13/12 1993 00.13');
        a.say('En blå skylt pekar österut: <em>Sjukhus</em>. Under den en ny, vit med röda bokstäver: <em>BB. Öppet hela natten.</em>\n\nRunt stolpen sitter ett id-band, ett sånt som nyfödda får. Plasten har gulnat. <em>13/12 1993 · 00.13 · Barn</em>\n\n<!--ljud:siren-->Långt bort hörs en ambulans. Den åker åt andra hållet, hela tiden, och låter ändå lika nära.'); }},
    {id:'soporna', x:.26, y:.72, label:'Soptunnorna', when:s=>s.night>=8&&!s.f.sjsop,
      act:(s,a)=>{ s.f.sjsop=1; a.sfx('breath'); a.say('Soptunnorna står i rad, fulla av snö. Ur locket på den sista sticker ett hörn av en sjukhusfilt, gul och blå, den sortens som de lindar barn i.\n\nDu drar i den. Den sitter fast, som om något håller i den från andra hållet.\n\nSedan släpper den. Filten är tom och varm.'); }},
  ],
  bro_mitt: [
    {id:'porttelefonen', x:.5, y:.57, label:'Samtalet', key:true, when:s=>s.night>=9&&(s.k.sj1||s.night>8)&&!s.k.sj2,
      act:(s,a)=>a.choose('Telefonen ringer så fort du når mitten av bron. – BB, nattskiftet, säger en kvinna, mycket långt borta, som genom snö. – Jag har din journal här. Det är en rad jag inte förstår.\n\n– <em>Kl. 00.13: Barnet fött. Andas inte. Kl. 00.13: Barnet andas.</em> I marginalen: <em>tretton sekunder emellan. Vem räknade?</em> Och en rad till, som inte står där när jag tittar direkt på den: <em>13 december 2026, kl. 00.13.</em>\n\nPå väggen i källaren under biblioteket stod det: <em>1995. Sjuksköterska, nattskift.</em> – Vad vill du att jag ska göra med den?',
        [['Be henne stryka den',()=>{ s.k.sj2=1; s.k.journal='struken'; a.sfx('crack'); a.note('Västra bron. BB-sköterskan strök den sista raden i min journal. Den kom tillbaka');
            a.say('– Stryk den, säger du. Du hör pennan i luren, hårt, fram och tillbaka.\n\n– Den kom tillbaka, säger hon. – Nu står det mer. <em>13 december 2026, kl. 00.13: Barnet slutade räkna.</em>\n\n<!--ljud:static-->Linjen bryts.'); }],
         ['Be henne låta den stå',()=>{ s.k.sj2=1; s.k.journal='kvar'; a.sfx('whisper'); a.note('Västra bron. Jag lät den sista raden i min journal stå. Sköterskan sa att den skrev färdigt sig själv');
            a.say('– Låt den stå, säger du. – Okej, säger hon. Du hör en penna i luren, fast hon säger att hon inte skriver.\n\n– Nu står det något, säger hon. <em>Väntar.</em>\n\nSedan, mycket tyst, bort från luren: – Är det du som står bakom mig? Linjen bryts.'); }]]) }
  ],
  [VIKEN]: [
    {id:'lyktan', x:.43, y:.52, label:'Lyktstolpen', key:true, when:s=>s.night>=10&&!s.k.ma1,
      act:(s,a)=>{ s.k.ma1=1; a.note('Vikenpassagen: ett positiv spelade från Mariebergsskogen. Barnskratt utan barn. En lapp på lyktstolpen, en bokstav');
        a.say('<!--ljud:positiv3-->Från Mariebergsskogen, igenbommad för vintern, spelar ett positiv. Tre toner, om och om igen. Barnskratt, högt uppifrån, som från en karusellhäst. Där borta är inte en lampa tänd.\n\nPå lyktstolpen sitter en lapp, fastknuten med ett snöre. En bokstav i krita och en romersk siffra: <em>VII · K</em>\n\nDet sitter en lapp på varje lyktstolpe runt det öppna torget. Tretton stycken.'); }},
  ],
  park1: [
    {id:'lapparna', x:.5, y:.57, label:'Bilderna', key:true, when:s=>s.night>=11&&(s.k.ma1||s.night>10)&&!s.k.ma2,
      act:(s,a)=>a.ask((s.k.vinter_mb_pariserhjulet?'Du hör pojkens tre ord från Pariserhjulet igen. Ett ord för varje ton. ':'')+'Telefonen vibrerar. Tretton bilder från Vikenpassagen, tagna från ett barns höjd. En lapp i varje bild.\n<em>VII K · II T · XII Ä · IV N · IX A · I S · XI H · V N · XIII R · III A · X R · VI A · VIII V</em>\n\nNågon har skrivit något till dig, en bokstav i taget. Vad står det?',
        ['stannakvarhär','stannakvarhar','stannakvarhärmedmig'],
        ()=>{ s.k.ma2=1; a.note('Sandgrundsparken. På bilderna från Vikenpassagen stod det STANNA KVAR HÄR. På den sista satt en barnvante. Pojken från 1944');
          a.say('<!--ljud:positiv--><em>STANNA KVAR HÄR.</em> Positivet spelar hela melodin nu. Den är vacker. Du har hört den förut.\n\nPå den sista bilden syns en stickad barnvante under lappen. På väggen i källaren under biblioteket stod det: <em>1944. Pojke, 8 år.</em>\n\nDu stannar inte kvar. Men du går inte förrän melodin har tagit slut. Det tar mycket lång tid.'); },
        ['Bilderna ligger i fel ordning.','Läs från I till XIII. Tre ord.','Det står: stanna kvar här.'])}
  ],
  [HAMN]: [
    {id:'kartongen', x:.68, y:.8, label:'Kartongen', key:true, when:s=>s.night>=11&&!s.k.po1,
      act:(s,a)=>a.ask('Under snön mitt i korsningen ligger något kantigt. Du borstar fram det: en arkivkartong. Polisens stämpel: <em>Arkiv. Gallras ej.</em>\n\nÖverst en rapport: <em>K-13/1999. Barn påträffat, Stora Torget. Barnets uppgift:</em> Resten av raden är tom. Pennan ligger kvar i kartongen.\n\nDu vet vad barnet sa. Du var där.',
        ['någonräknadeistället','nagonraknadeistallet','räknadeistället','någonräknade','nånräknadeistället','någonannanräknade','någonräknadeiställetförmig'],
        ()=>{ s.k.po1=1; a.sfx('static'); a.note('Hamngatan: jag skrev in vad barnet sa 1999. Under rapporten låg tolv ärenden till med samma ord');
          a.say('Du skriver: <em>Någon räknade i stället.</em> Det prasslar i kartongen, papper som rättar till sig.\n\nUnder rapporten ligger tolv pärmar till, från 1913 och framåt. I varje pärm har någon strukit under samma rad: <em>…sa att någon räknade i stället.</em>\n\nDen trettonde pärmen är tom. På ryggen: <em>Ej avslutat.</em>'); },
        ['Pennan rör sig inte.','Natten 1999. Barnet på bänken. Det sa en enda sak, om och om igen.','Skriv: någon räknade i stället.'])},
  ],
  residenset: [
    {id:'akten', x:.6, y:.78, label:'Akten', key:true, when:s=>s.night>=12&&(s.k.po1||s.night>11)&&!s.k.po2,
      act:(s,a)=>{
        const report=a.ellenReport?.();
        const signed=report==='signed';
        const author=signed?'Under anmälare står det <em>Ellen.</em> Hennes namn står kvar när du blinkar.':
          report==='blank'?'I fältet för ditt namn finns en enda prick av bläck.':'Raden för anmälare är tom.';
        const last=signed?'Jag vet vem jag saknar.':report==='blank'?'Han som bor hos mig.':'Jag vet att det var någon. Jag kommer inte ihåg vem.';
        a.choose('Telefonen öppnar en bifogad fil. <em>Anmälan om försvunnen person.</em> Datumet är morgondagens. Under det står det med liten stil att du själv har begärt ut handlingen.\n\nEtt foto av bänken på Stora Torget, tom, i snö. Signalementet stämmer. <em>Nattportier, 33 år. Jacka. Halsduk med hål.</em> '+author+'\n\nPå sista sidan känner du igen Ellens handstil. <em>'+last+'</em>',
          [['Spara en kopia',()=>{
            s.k.po2=1;s.k.akt='tagen';a.sfx('page');a.note('Residenset. Sista sidan i min egen akt. ”'+last+'”');
            a.say('Du trycker på spara. Filen är noll byte.\n\nÄndå går den att öppna. Bara den sista sidan finns kvar.\n\n<em>'+last+'</em>');
          }],
          ['Radera filen',()=>{
            s.k.po2=1;s.k.akt='kvar';a.sfx('whisper');a.note('Residenset. Jag raderade min akt. Någon sa tack');
            a.say('Du raderar filen.\n\n<!--ljud:whisper-->Ur telefonens högtalare hör du ett viskat <em>Tack.</em>\n\nEn bekräftelse kommer genast. <em>Ärendet avslutades innan det öppnades.</em>');
          }]]);
      }}
  ]
};
for(const [node,list] of Object.entries(NEW_SPOTS)) SPOTS[node] = (SPOTS[node]||[]).concat(list);

// Värmeverket på slutet: två larm per natt (natt 10–12). Det andra kommer bara om det första klarades.
// Anledningen att gå: kommer som ett sms när målet börjar (om du inte redan står där). Ellens egna i ellen.js.
export const WHY = {
  ida:{from:'Okänt nummer', txt:'Högtalaren i busskuren på Kungsgatan. Den har ett meddelande till dig. Gå och lyssna.'},
  staty:{from:'Okänt nummer', txt:'Fråga statyn vid Rådhuset. Den har stått där längst. Den har sett alla gå.'},
  hem:{from:'Ellen', txt:'Är du på väg? Det står någon i hallen. Jag trodde det var du.'},
  st1:{from:'Värmlandstrafik', txt:'Linje 6 väntar fortfarande på Järnvägsgatan. Ett säte är reserverat. Det står ditt namn på det.'},
  st3:{from:'Värmlandstrafik', txt:'Linje 6 har öppnat dörrarna. Avgång när biljetten är ifylld.'},
  jakt:{from:'Okänt nummer', txt:'Rulltrapporna i Mitt i City har gått hela natten. Någon står längst ner och väntar på att du ska titta.'},
  mu1:{from:'Värmlands museum', txt:'Det finns en tom monter i natt. Den är reserverad.'},
  g1:{from:'Okänt nummer', txt:'Små spår över Västra Torggatan. De är färska. De går bara åt ett håll.'},
  mu2:{from:'Värmlands museum', txt:'Utställningen saknar tre föremål. De ligger i snön utanför. Vi stänger inte förrän de är på plats.'},
  nyckel:{from:'Stadshotellet', txt:'Nattportier: rum 313 har ringt receptionen. Rummet har inte haft en gäst sedan 1958.'},
  op1:{from:'Värmlandsoperan', txt:'I natt ges KLOCKAN 13. Det finns en plats kvar på rad 13. Den är din.'},
  ansikten:{from:'Okänt nummer', txt:'Statyn har räknat. Fråga den hur många.'},
  op3:{from:'Värmlandsoperan', txt:'Dörrarna är låsta. I natt hörs sista akten bara vid Älvstranden. Vi har reserverat din plats.'},
  ol1:{from:'O\'Learys', txt:'Kvällens match visas på alla skärmar. Det är inte hockey.'},
  sj2:{from:'Sjukhuset', txt:'BB, nattskiftet. Vi tappar dig hela tiden. Gå till mitten av Västra bron så ringer jag igen.'},
  ma1:{from:'Okänt nummer', txt:'Karusellen i Mariebergsskogen går igen. Ett varv. Följ musiken bortom Vikenpassagen.'},
  ma2:{from:'Okänt nummer', txt:'Vi leker kurragömma i Sandgrundsparken. Jag visar dig vad jag skrev om du kommer hit.'},
  po2:{from:'Polisen', txt:'En ny handling har lagts till i ärende K-13/1999. Filen kan bara öppnas på plats. Gå till Residenset.'}
};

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

// ===================== Vinterns ombyggnad, december 2026 =====================
// En mytologi (STORY.md): Timmen under stan, låset i tornet, priset att bli bortglömd.
// Kärnan: mannen från 1999 är Robins pappa. Han räknade i stället för Robin och har hållit hammaren sedan dess.
{
  const take=id=>{const i=STEPS.findIndex(x=>x.id===id);return i<0?null:STEPS.splice(i,1)[0];};
  const before=(id,...st)=>{const j=STEPS.findIndex(x=>x.id===id);STEPS.splice(j,0,...st.filter(Boolean));};
  const sp=(node,id)=>(SPOTS[node]||[]).find(x=>x.id===id);

  // ---- ny ordning på nätterna ----
  // natt 7: kryptan (pappan). Natt 8: radion och statyn. O'Learys två nätter. Tornet natt 9, 11 och 13.
  before('ett7',take('krypta'),take('ljuset'));
  before('ett8',take('radio'),take('ansikten'));
  take('ol2'); before('ett10',take('ol3'));
  before('ett11',take('kedjan'));
  STORY_NODES.find(d=>d.id===KRYPTA).needs=s=>s.night>=7;
  sp('ol_bowl','banan').when=s=>s.night>=10&&!s.k.ol3;
  CALLS.n7a.night=8; CALLS.n10a.night=7; CALLS.n10a.at=90;
  for(const f of FEED){ if(f.id==='ol11') f.night=10; if(f.id==='ol10') f.night=9; }

  // ---- de tolv: väggen följer avsnitten ----
  WALL[6][1]='busschaufför, nattlinje 6'; WALL[7][1]='skådespelerska, 34 år';

  // ---- Värmeverket: fem nätter, fem olika scener ----
  for(const k of Object.keys(GAS)) delete GAS[k];
  Object.assign(GAS,{4:{at:420,task:'ventil',order:[3,1,2]},6:{at:600,task:'kabel'},8:{at:480,task:'stampel'},10:{at:540,task:'laga'},12:{at:420,task:'spak'}});
  for(const k of Object.keys(GAS2)) delete GAS2[k];
  for(const id of ['g5','g7','g9','g11','g10b','g11b','g12b']) delete CALLS[id];
  const H='VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\n';
  Object.assign(CALLS,{
    g6:{night:6, at:GAS[6].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;s.f.strom_av=1;},
      txt:H+'Strömavbrott i Värmeverket vid Västra bron. Pumpen i kabelrummet har stannat.\n\nGå inte in i mörkret. Lyssna först.'},
    g8:{night:8, at:GAS[8].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
      txt:H+'Gasutsläpp. Nattskiftet i Värmeverket har inte stämplat in.\n\nKorten ska stämplas i den ordning de gick. Åren står på väggen under biblioteket.'},
    g10:{night:10, at:GAS[10].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;s.f.lagaut=1;},
      txt:H+'Tändlågan i Värmeverket har slocknat.\n\nDen som tänder den kommer att höra en röst i elden. Svara inte. Håll lågan stilla.'},
    g12:{night:12, at:GAS[12].at, gas:true, fx:s=>{if(s.f.gas==null)s.f.gas=s.t;},
      txt:H+'Regulatorn i Värmeverket klarar sig inte själv i natt.\n\nNågon måste hålla spaken. Det är så det har gått till sedan 1913.'}
  });
  // kabelrummet i mörker: hitta rätt med hjälp av ljuden
  sp(VERK_C,'brytare').when=()=>false;
  sp(VERK_C,'pump').when=s=>gasOn(s)&&gasTask(s)?.task==='kabel'&&!!s.f.hittat;
  const glNow=s=>{s.k.gl=(s.k.gl||0)+1;s.k['gl'+s.night]=1;s.f.gasOk=1;};
  SPOTS[VERK_C].push({id:'morker', x:.6, y:.5, label:'Lyssna i mörkret', key:true, when:s=>gasOn(s)&&gasTask(s)?.task==='kabel'&&!s.f.hittat,
    act:(s,a)=>a.choose('Det är nästan helt mörkt. Vattnet står till anklarna och stiger.\n\nTre ljud. Ett surr, svagt, till höger. Ett dropp, rakt fram. Och något som andas, till vänster, nära vattenytan.',
      [['Gå mot surret',()=>{s.f.hittat=1;a.sfx('buzz');a.say('Surret är huvudbrytaren. Den står nere. Strömmen är bruten, så vattnet kan inte döda dig.\n\nLängre in hör du pumpen. Den har stannat.');}],
       ['Gå mot droppet',()=>a.say('Droppet kommer från taket. Det smakar järn. Du står stilla och lyssnar igen.')],
       ['Gå mot andningen',()=>a.say('Du tar ett steg. Andningen slutar. Något rör sig i vattnet, förbi dina ben.\n<span class="help">Tryck vidare. Sedan kommer en knapp: håll fingret på den och släpp inte.</span>',
          ()=>a.stare({title:'Stå still',btn:'Stå still',near:['','Vattnet rör sig runt dina knän.','Något stort glider förbi.','Det stannar bakom dig.'],
            win:()=>a.say('Det glider vidare, in i mörkret. Du andas igen.\n\nTill höger surrar något svagt.'),
            lose:()=>{glNow(s);a.caught('Du rör dig. Vattnet slutar röra sig.\n\nSedan är det alldeles bakom dig, och det har ditt namn i munnen.');}}))]])});
  // stämpelklockan: nattskiftets kort i den ordning de gick
  const KORT=[['Urmakaren',1913],['Telefonisten',1926],['Pojken, 8 år',1944],['Ingenjören',1958]];
  const stampla=(s,a)=>{const i=s.f.sseq||0;
    const opts=[KORT[2],KORT[0],KORT[3],KORT[1]].filter(k=>KORT.indexOf(k)>=i).map(k=>[k[0],()=>{
      if(KORT.indexOf(k)!==i){s.f.sseq=0;s.f.gas=Math.max(0,s.f.gas-120);a.sfx('whisper');return a.say('Klockan stämplar fel år. Alla korten glider tillbaka i facket.\n\nTrycket stiger. Ordningen står på väggen under biblioteket.');}
      s.f.sseq=i+1;a.sfx('tick');
      if(s.f.sseq<KORT.length) return a.say('Klockan slår. Kortet kommer ut med ett nytt datum: i natt.',()=>stampla(s,a));
      GAS_OK(s,a,'Fyra kort, fyra slag. I facket under ligger två kort till. Det första: <em>Skift 12. Nattportier, 34 år. 1999.</em> Det andra är blankt, men ditt namn står redan där, svagt, som om det har väntat länge.');}]);
    a.choose(i===0?'Stämpelklockan. Nattskiftets kort hänger i rader bredvid. Vilket ska stämplas '+['först','som andra','som tredje','sist'][i]+'?':'Vilket kort ska stämplas '+['först','som andra','som tredje','sist'][i]+'?',opts);};
  SPOTS[VERK_K].push({id:'stampel', x:.72, y:.6, label:'Stämpelklockan', key:true, when:s=>gasOn(s)&&gasTask(s)?.task==='stampel', act:(s,a)=>stampla(s,a)});
  // pannan, natt 10: rösten i elden är pappans
  const laga=sp(VERK,'laga'), laga0=laga.act;
  laga.act=(s,a)=>{ if(s.night!==10) return laga0(s,a);
    a.say('Luckan till eldstaden är iskall. Du tar fram tändaren.\n\nNär lågan tar säger någon i elden ditt namn. Ett smeknamn ingen har sagt sedan du var sex.',
      ()=>a.stare({title:'Håll lågan stilla',btn:'Håll',near:['','Rösten i elden: ”Kommer du ihåg kaffet?”','”Jag sa att jag strax skulle komma tillbaka.”','”Robban. Släpp inte.”'],
        win:()=>{s.f.lagaut=0;a.mirror('verk',1800);GAS_OK(s,a,'<!--rv-->Det smäller dovt. Blått ljus fyller det runda fönstret. Rösten i elden tystnar mitt i ett ord.');},
        lose:()=>{glNow(s);a.caught('Lågan slocknar. Rösten i elden säger något mer, men du hör inte vad.\n\nNågonstans i den riktiga staden glömmer någon vad du heter, mitt i en mening.');}})); };
  // spaken, natt 12: att hålla, och vad det kostar
  SPOTS[VERK].push({id:'spak', x:.4, y:.62, label:'Spaken', key:true, when:s=>gasOn(s)&&gasTask(s)?.task==='spak',
    act:(s,a)=>a.say('Regulatorn klarar sig inte själv i natt. Spaken vid pannan står i fel läge. Maskinen hostar, som om den försökte andas utan lungor.\n\nNågon måste hålla den. Du tar tag.',
      ()=>a.stare({title:'Håll spaken',btn:'Håll',near:['','Steg bakom dig, fram och tillbaka.','Stegen stannar. Någon står och tittar på dig.','En hand läggs bredvid din på spaken. Den är din egen, fast äldre.'],
        win:()=>GAS_OK(s,a,'Trycket faller. Stegen bakom dig går därifrån, långsamt. Nu vet du vad det betyder att hålla, och vad det kostar.'),
        lose:()=>{glNow(s);a.caught('Spaken slits ur dina händer. Stegen bakom dig kommer närmare, och stannar alldeles intill.\n\nNågonstans i den riktiga staden glömmer någon vad du heter, mitt i en mening.');}}))});
  // skiftschemat: rätt år
  sp(VERK_K,'skift').act=(s,a)=>{ s.k.skift=1; a.sfx('whisper'); a.note('Skiftschemat i värmeverket: de försvunna gick på Timmens skift. Sista raden: Skift 13, R. Ek. Jag');
    a.say('Skiftschemat. Gulnade kort i rader, ett för varje vinter då låset inte höll.\n<em>Skift 1. Urmakare och maskinist, 41 år. 1913.</em>\n<em>Skift 2. Telefonist, 19 år. 1926.</em>\n<em>Skift 3. Tidningsbud, 15 år. 1937.</em>\n\nDu känner igen dem från väggen i källaren under biblioteket. De försvann inte. De gick på Timmens skift och kom aldrig hem.\n\nDet trettonde kortet är nytt, i din handstil: <em>Skift 13. Nattportier. R. Ek.</em>'); };

  // ---- pannhallen i tre dimensioner (hall.js): du går själv genom hallen med en ficklampa. Saknas tekniken gäller det gamla sättet. ----
  const TAGEN='Lampan slocknar. Det står alldeles intill dig nu, och det har ditt namn i munnen.\n\nNågonstans i den riktiga staden glömmer någon vad du heter, mitt i en mening.';
  const hall3d=(s,a,opt,win,lose,old)=>{ if(!a.hall) return old();
    a.hall({...opt,p0:gasP(s)},r=>{ if(!r||r.result==='ingen3d') return old();
      if(r.p!=null) s.f.gas=s.t-Math.min(.98,r.p)*GAS_RISE;
      if(r.result==='klar') return win(); if(r.result==='tagen') return lose(); if(r.result==='tryck') return a.gasFail();
      a.say('Du går upp ur kulverten igen. Bakom dig stiger trycket vidare.'); }); };
  for(const n of [1,2,3]){ const v=sp(VERK,'v'+n), old=v.act;
    v.act=(s,a)=>hall3d(s,a,{task:'ventil',order:gasTask(s).order,known:!!s.f.vlog},
      ()=>GAS_OK(s,a,'Järnporten slår igen bakom dig. Trycket faller.\n\nPå andra sidan hör du något bromsa in i snabba, bara steg. Sedan en hand, som långsamt stryker över järnet.'),
      ()=>{glNow(s);a.caught(TAGEN);}, ()=>old(s,a)); }
  if(typeof WebGL2RenderingContext!=='undefined'){ const v1=sp(VERK,'v1'); v1.label='Nedgången till kulverten'; for(const n of [2,3]){ const v=sp(VERK,'v'+n), w0=v.when; v.when=s=>false; }
    sp(VERK_C,'morker').label='Vagnen på spåret'; sp(VERK,'laga').label='Nedgången till kulverten'; sp(VERK,'spak').label='Nedgången till kulverten'; }
  { const m=sp(VERK_C,'morker'), old=m.act;
    m.act=(s,a)=>hall3d(s,a,{task:'kabel'},
      ()=>{ s.f.hittat=1; s.f.strom_av=0; GAS_OK(s,a,'Pumpstationen. Vevens handtag är halt.\n\nDu vevar. Ett varv, två. Pumpen hostar, och sedan går den.\n\nBakom vagnen har det slutat rulla. Du hörde aldrig vad det var.'); },
      ()=>{glNow(s);a.caught('Vagnen står still. Det som rullade bakom dig stannar inte.\n\nSedan är det alldeles intill, och det har ditt namn i munnen.');}, ()=>old(s,a)); }
  { const l=sp(VERK,'laga'), old=l.act;
    l.act=(s,a)=>hall3d(s,a,{task:'laga',near:s.night===10?['','Rösten i elden: ”Kommer du ihåg kaffet?”','”Jag sa att jag strax skulle komma tillbaka.”','”Robban. Släpp inte.”']:['','Andningen bakom pannan kommer närmare.','Den står precis bakom pannan nu.','Den är här.']},
      ()=>{s.f.lagaut=0;a.mirror('verk',1800);GAS_OK(s,a,s.night===10?'<!--rv-->Det smäller dovt. Blått ljus fyller det runda fönstret. Rösten i elden tystnar mitt i ett ord.':'<!--rv-->Det smäller dovt. Blått ljus fyller det runda fönstret och lågan står stilla.\n\nAndningen bakom pannan har slutat. Ett tag hör du bara elden.');},
      ()=>{glNow(s);a.caught('Lågan slocknar. Rösten i elden säger något mer, men du hör inte vad.\n\nNågonstans i den riktiga staden glömmer någon vad du heter, mitt i en mening.');}, ()=>old(s,a)); }
  { const k=sp(VERK,'spak'), old=k.act;
    k.act=(s,a)=>hall3d(s,a,{task:'spak',near:['','Hjul på rälsen bakom dig.','Det skramlar inte längre. Det rullar tyst nu.','En hand läggs på vagnens räcke. Den är din egen, fast äldre.']},
      ()=>GAS_OK(s,a,'Pumpen går. Trycket faller. Det som rullade bakom dig har stannat i mörkret. Nu vet du vad det betyder att hålla undan, och vad det kostar.'),
      ()=>{glNow(s);a.caught('Vagnen står still. Det som kom efter står alldeles intill.\n\nNågonstans i den riktiga staden glömmer någon vad du heter, mitt i en mening.');}, ()=>old(s,a)); }

  // ---- tornet natt 11: kedjan, tillsammans med pappan ----
  Object.assign(STEPS.find(x=>x.id==='kedjan'),{goal:'Någon i tornet orkar inte hålla längre. Gå upp till kedjan',hint:['Det knakar i en kedja högt uppe i tornet. Någon håller emot, och orkar inte.','Gå upp till urverket i tornet och rör vid kedjan. Håll den.']});
  Object.assign(sp(TORN_U,'kedjan'),{when:s=>s.night>=11&&!s.k.kedjan,
    act:(s,a)=>a.say('Kedjan ligger lindad varv på varv runt den sista hammaren. Under den känner du med fingrarna streck i bjälken, i grupper om fem, i tjugosju år.\n\nOvanför urverket, i mörkret, hör du metall spännas mot trä. Någon håller emot där uppe, och orkar inte. Klockan börjar slå.\n<span class="help">Tryck vidare. Sedan kommer en knapp: håll fingret på den och släpp inte.</span>',
      ()=>a.stare({title:'Håll kedjan',btn:'Håll',near:['',s.k.handen==='tryck'?'Två tryck. Precis som vid Utsikten.':s.k.handen==='ropa'?'”Är du kvar där?” frågar han.':'Händerna bredvid dina är kalla och stora.','Någon andas tungt, som efter en lång trappa.','En röst, alldeles intill: ”Robban. Släpp inte.”'],
        win:()=>{s.k.grep='holl';s.k.kedjan=1;s.k.pappa=1;a.sfx('swell');a.note('Tornet: vi höll kedjan tillsammans. Pappa lämnade oss inte. Vi glömde honom');
          a.say('<!--fx:strike-->Slaget kommer, och dör innan det blir helt. Ni håller tillsammans.\n\n'+(s.k.r_skylt?'Du var sex när han tog tag i kedjan. Sju vid skylten på Museigatan. Vem var det då som bad dig vänta där?':'Du ser inte hans ansikte. Du ser hans händer och rockärmen från nittiotalet. Du minns hur det kändes att hålla i hans hand.')+'\n\n<!--ljud:breath-->Pappa lämnade oss inte. Vi glömde honom.');},
        lose:()=>{s.k.grep='slapp';s.k.kedjan=1;s.k.pappa=1;glNow(s);a.note('Tornet: jag släppte kedjan. Han höll kvar ensam. Det var pappa');
          a.say('Kedjan glider ur dina händer. Den andra handen håller kvar, ensam.\n\n– Det gör inget, säger rösten. Jag har gjort det här förut.\n\nDu vet vems röst det är. Du har inte hört den på tjugosju år. Det är pappa.');}}))});
  NIGHT_END[9]='Klockan slår ett.\n\nI tornet släpper någon kedjan, ett ögonblick. Klockan klämtar en gång för mycket, och sedan är det tyst.';

  // ---- pappan i texterna ----
  FEED.push(
    {id:'p7', night:7, at:400, from:'Ellen', txt:()=>'Du har aldrig pratat om din pappa. I natt stod du och tittade på ett foto av honom i en timme. Jag visste inte att vi hade ett.'},
    {id:'p12', night:12, at:600, from:'Ellen', txt:()=>'Jag ska sitta på bänken på torget i natt. Jag vet inte varför. Det känns som att någon har bett mig.'},
    {id:'gl10', night:11, at:200, from:'Ellen', when:s=>s.k.gl10, txt:()=>'Det hänger en jacka på kroken som ingen här använder. Jag har låtit den hänga. Jag vet inte varför.'},
    {id:'gl12', night:13, at:200, from:'Okänt nummer', when:s=>s.k.gl12, txt:()=>'Hon minns kaffet. Hon minns inte vem det var till.'});
  Object.assign(WHY,{
    krypta:{from:'Polisen', txt:'Ärende 1999: mannen sågs senast gå in i Domkyrkan. Kryptan står öppen i natt.'},
    kedjan:{from:'Okänt nummer', txt:'jag orkar inte hålla den ensam i natt'},
    f_verk:{from:'Rösten', txt:'Om du öppnar alla ventiler på en gång brinner det upp. Det tar något med sig. Gör det ändå.'},
    sista:{from:'Okänt nummer', txt:'tornet. nu.'}});
  WHY.ol3={from:"O'Learys", txt:'Bana 13 är bokad i ditt namn. Klotet ligger redan på banan.'};

  // ---- finalen, natt 13 ----
  GEST[13]='<!--fx:face2-->Den vänder sig om. Inte en bildruta den här gången. En hel sekund.\n\nDet är ditt ansikte. Det blinkar inte. Den har bestämt sig.\n\n<!--rv--><!--fx:blink-->Du blinkar. Paraplyet ligger kvar. Den är på väg mot Älvgatan.';
  GEST_NOTE[13]='Den vände sig om. Den har mitt ansikte. Den gick mot Älvgatan';
  const sista=STEPS.find(x=>x.id==='sista');
  Object.assign(sista,{goal:'Klockan slår snart för sista gången. Gå upp i tornet',hint:['Pappa håller kedjan ensam. Han orkar inte länge till.','Gå upp till urverket i tornet och rör vid hammaren.']});
  before('sista',{id:'f_verk', goal:'Sista natten. Bränn Timmens andedräkt i Värmeverket', node:VERK, done:s=>!!s.k.f_verk||!!s.k.slut,
    hint:['Om alla ventiler öppnas på en gång brinner det upp.','Gå till Värmeverket och rör vid ventilerna.']});
  Object.assign(sp(VERK,'final_v'),{label:'Alla ventiler', when:s=>s.night>=13&&!s.k.f_verk&&!s.k.slut,
    act:(s,a)=>a.choose('Nålen står i rött. Om du öppnar alla ventiler på en gång brinner Timmens andedräkt upp. Det tar något med sig.\n\n'+(s.k.hallord&&(s.k.gl||0)<3?'Du behöver känna igen Ellens röst för att veta när du och pappa ska dra samtidigt.\n\n':'')+'Vad får elden ta?',
      [['Ellens röst',()=>F_VERK(s,a,'rosten')],['Kaffets doft',()=>F_VERK(s,a,'kaffet')],['Pappas händer',()=>F_VERK(s,a,'handerna')]])});
  const F_VERK=(s,a,k)=>{s.k.f_verk=1;s.k.offer=k;a.sfx('swell');a.note('Värmeverket, sista natten: jag lät elden ta '+{rosten:'Ellens röst',kaffet:'kaffets doft',handerna:'pappas händer'}[k]);
    a.say('<!--fx:strike-->Du vrider alla tre på en gång. Elden slår upp så att hela hallen blir blå.\n\n'+{rosten:'Du minns vartenda ord Ellen sa i morse. Hur lät hon? Du får bara fram din egen röst.',kaffet:'Du minns första koppen på nattpasset. Värmen mot näsan. Sedan ingenting. Lika gärna hett vatten.',handerna:'Du minns hur pappa lärde dig knyta skorna. Snörena rör sig i luften av sig själva.'}[k]);};
  // tornet: de tolv slagen, och valet vid det trettonde
  const HJALP=[['kiosk','Telefonisten håller luckan till tornet stängd.'],['g3','Pojken från 1944 står i trappan och räknar högt, fel, med flit.'],['tal','Ingenjören håller klockan i rum 313 stilla.'],['st3','Bussen står kvar på Järnvägsgatan med motorn igång, som ett ljus.'],['op3','Skådespelerskan spelar sin sista scen en gång till, för att köpa tid.'],['sj2','Sjuksköterskan räknar tretton sekunder, som 1993.'],['ma2','Positivet spelar i Mariebergsskogen.'],['po1','Någon på Hamngatan stämplar en akt: Avslutad.']];
  const kanTillsammans=s=>(s.k.gl||0)<3&&!!s.k.hallord&&s.k.offer!=='rosten';
  const ready=s=>s.night===13&&!!s.k.f_verk&&!s.k.slut;
  Object.assign(sp(TORN_U,'final_u'),{when:ready,act:(s,a)=>{
    if(!ready(s))return;
    const answer=father(s.k);
    const grip=s.k.grep==='slapp'?'”Du får släppa”, säger pappa. ”Det fick du förra gången också.” ':s.k.grep==='holl'?'”Som förra gången”, säger pappa. ”Jag börjar. Du tar i när jag andas ut.” ':'';
    const missing=s.k.offer==='rosten'?'Du väntar på hennes röst. Du hör bara din egen. ':(s.k.gl||0)>=3?'Ni försöker minnas i vilken ordning ni ska dra. Ingen av er kommer på det. ':!s.k.hallord?'Spegeln i hallen är blank. Ni har inget ord att vänta på. ':'';
    const h=HJALP.filter(([k])=>s.k[k]).map(x=>x[1]).slice(0,3).join(' ');
    a.choose('<!--fx:strike-->Klockan börjar slå. Ett. Två. Kedjan sliter i pappas händer.\n\n'+(h||'Ute i staden står de tolv på sina platser. Ingen av dem känner dig.')+'\n\n'+grip+(answer?answer+' ':'')+missing+'Vid det tolfte slaget glider hans händer. Det trettonde kommer.',
      [['Ta över hammaren',()=>SLUT(s,a,'over')],...(kanTillsammans(s)?[['Håll kedjan tillsammans med pappa',()=>SLUT(s,a,'tillsammans')]]:[]),['Vänta',()=>SLUT(s,a,'tid')]]);}});
  const SLUT=(s,a,k)=>{s.k.slut=k;a.note({over:'Den sista natten: jag tog över hammaren. Pappa fick gå hem',tillsammans:'Den sista natten: vi höll tillsammans, och Ellen sa mitt namn',tid:'Den sista natten: jag väntade. Det trettonde slaget kom'}[k]);a.epilog(EPILOG[k]);};
  // epilogen: bilder med korta texter, sedan slutet
  const EPILOG={
    over:[{img:'domkyrkan',dur:6,a:[.5,.42,1.12],b:[.5,.5,1.0],sub:'Uppe i tornet håller någon i en kedja. Ingen i stan vet vem.',subAt:.5},
          {img:'torget_b',dur:6,a:[.5,.55,1.12],b:[.5,.5,1.0],sub:'Gestalten är borta. Bara paraplyet ligger kvar i snön. Ingen sitter på bänken.',subAt:.5},
          {img:'hem_hall',snow:0,dur:6.5,a:[.5,.5,1.1],b:[.5,.5,1.0],sub:'Det ringer på hos Ellen. En man säger att han är Robins pappa. När kyrkklockan slår blinkar han inte.',subAt:.4}],
    tillsammans:[{img:'domkyrkan',dur:6,a:[.5,.42,1.12],b:[.5,.5,1.0],sub:'Klockan slår tolv. Det trettonde slaget kommer aldrig.',subAt:.5},
          {img:'torget_b',dur:6,a:[.5,.55,1.12],b:[.5,.5,1.0],sub:'Gestalten är borta. Bara paraplyet ligger kvar. Tolv försvann. På morgonen kommer tretton hem.',subAt:.4},
          {img:'hem_hall',snow:0,dur:6.5,a:[.5,.5,1.1],b:[.5,.5,1.0],sub:'Ellen hör nyckeln i dörren. Hon säger hans namn två gånger, för att vara säker.',subAt:.4}],
    tid:[{img:'domkyrkan',dur:6,a:[.5,.42,1.12],b:[.5,.5,1.0],sub:'Klockan slår tretton. Ingen i stan hör det.',subAt:.5},
          {img:'hem_hall',snow:0,dur:6.5,a:[.5,.5,1.1],b:[.5,.5,1.0],sub:'I hallen på Älvgatan blinkar någon för första gången. Sedan aldrig mer.',subAt:.5},
          {img:'torget_b',dur:6,a:[.5,.55,1.12],b:[.5,.5,1.0],sub:'Paraplyet ligger kvar i snön. Någon kommer att hitta det i morgon, och inte veta vems det är.',subAt:.5}]};
}
// slutskärmen efter epilogen: kort, och kroken till sommaren
export const SOMMAR='<br><br><b>Midsommardagen, klockan tolv.</b><br>Fåglarna tystnar, alla på en gång. Folk på torget stannar och vänder sig mot Domkyrkan.<br>Tolv slag. Ett trettonde.<br><br><em>Klockan 13 · Sommar</em>';
const FINAL_END2 = s => ({
  over:'Du håller hammaren. Pappa är hemma efter tjugosju år. Ellen minns inte vem du var.',
  tillsammans:'Ni höll tillsammans, och Ellen sa ditt namn. Det trettonde slaget kom aldrig.',
  tid:(s.k.timeout?'Tiden tog slut.':'Du väntade.')+' Det trettonde slaget kom, och kopian i hallen blinkade.'}[s.k.slut]||'Klockan slog tretton.')+portierEnd(s.k)+SOMMAR;
// nattkorten följer den nya ordningen, och påstår inget som bilden på torget inte visar
Object.assign(NIGHT_INTRO,{
  8:'Du vaknar på bänken.\n\nDu hör någon andas bakom bänken. Hon har stått där länge. Du vänder dig inte om.\n<span class="help">Natt 8 av 13.</span>',
  11:'Du vaknar på bänken. Någon har suttit bredvid dig. Träet är varmt där.\n\nDu vänder dig om. Det är ingen där.\n<span class="help">Natt 11 av 13.</span>',
  13:'Du vaknar på bänken. Den sista natten.\n\nNågonstans ovanför torget sliter en kedja i någons händer. Han orkar inte länge till.\n<span class="help">Natt 13 av 13. Den sista.</span>'});
Object.assign(NIGHT_END,{
  7:'Klockan slår ett.\n\nFotot från kryptan ligger kvar i telefonen. Mannen i rocken. Du har sett honom förut. Du var sex.',
  10:'Klockan slår ett.\n\nUppe i tornet räknar någon tyst. Han kommer till tolv, och börjar om.'});

// ---------- Gator berättelsen annars aldrig går längs: fyra mål till för Robin ----------
// De röda bodarna på Västra Torggatan, skylten på Museigatan, garageportarna på Karlbergsgatan och den gröna lyktan på Norra Strandgatan.
{ const NY = (night, ...st) => STEPS.splice(STEPS.findIndex(x=>x.id==='ett'+night),0,...st.map(x=>({...x,done:s=>!!s.k[x.id]||s.night>night})));
  const PA = (node, sp) => { SPOTS[node]=(SPOTS[node]||[]).concat(sp); };
  NY(3, {id:'r_bodar', goal:'Följ sorlet till de röda bodarna på Västra Torggatan', node:'v81_80', hint:['Bodarna är stängda. Marknaden hörs ändå.','Gå till de röda bodarna på Västra Torggatan och rör vid dem.']});
  NY(5, {id:'r_skylt', goal:'Hitta gatskylten i snövallen på Museigatan', node:'v261_307', hint:['Du var sju. Minns vem som bad dig vänta.','Gå till Museigatan och rör vid gatskylten.']});
  NY(8, {id:'r_garage', goal:'En motor går bakom garageportarna på Karlbergsgatan', node:'v314_313', hint:['Någon gasar i takt.','Gå till Karlbergsgatan och rör vid garageportarna.']});
  NY(10, {id:'r_lykta', goal:'En lykta på Norra Strandgatan lyser grönt', node:'v45_113', hint:['Snön under den faller åt fel håll.','Gå till Norra Strandgatan och rör vid den gröna lyktan.']});
  Object.assign(WHY,{
    r_bodar:{from:'Okänt nummer', txt:'Hör du marknaden? Västra Torggatan, de röda bodarna. Den pågår just nu, på andra sidan.'},
    r_skylt:{from:'Okänt nummer', txt:'Museigatan. Skylten. Du väntade där en gång. Gå dit och minns vem du väntade på.'},
    r_garage:{from:'Okänt nummer', txt:'Karlbergsgatan. Någon räknar med en motor bakom garageportarna.'},
    r_lykta:{from:'Okänt nummer', txt:'En av lyktorna på Norra Strandgatan har fel färg. Timmen läcker där.'}});
  PA('v81_80', {id:'bodarna', x:.735, y:.527, label:'Bodarna', key:true, when:s=>s.night>=3&&!s.k.r_bodar,
    act:(s,a)=>{ s.k.r_bodar=1; a.sfx('cheer'); a.note('Västra Torggatan: julmarknaden i den riktiga staden hördes runt mig. Någon gick rakt igenom mig');
      if(a.glimpse)return a.glimpse('Luckorna är stängda. Någon går rakt igenom dig.');
      a.say('De röda bodarna står stängda, med luckorna nere. Snön framför dem är orörd.\n\n<!--ljud:cheer-->Runt dig pågår en marknad. Röster, en kassaapparat, ett barn som tjatar om något. Du står mitt i den och ser ingen.\n\nNågon går rakt igenom dig. Det känns som att kliva ur ett varmt bad, ut i ett kallt rum.'); }});
  PA('v261_307', {id:'skylten', x:.308, y:.412, label:'Gatskylten', key:true, when:s=>s.night>=5&&!s.k.r_skylt,
    act:(s,a)=>{ s.k.r_skylt=1; a.sfx('bell'); a.note('Museigatan: jag stod vid den skylten när jag var sju. Mannen i rocken sa att han strax skulle komma tillbaka');
      if(a.glimpse)return a.say('Din hand hittar ett märke långt ner på stolpen. Du var sju.\n\n”Stå kvar här. Jag kommer strax tillbaka.”\n\nDu ser mannen i rocken gå mot museet. Du minns fortfarande inte vem som hämtade dig.');
      a.say('Gatskylten står ensam i snövallen. Du lägger handen mot stolpen, och handen vet var den ska sitta. Lägre ner än du trodde.\n\nDu har stått här förut. Du var sju. En man i en lång mörk rock ställde dig vid skylten och sa: <em>”Stå kvar här. Jag kommer strax tillbaka.”</em>\n\n<!--ljud:bell-->Du stod kvar tills det blev mörkt. Någon kom och hämtade dig. Du har aldrig varit säker på vem.'); }});
  PA('v314_313', {id:'garaget', x:.72, y:.62, label:'Garageportarna', key:true, when:s=>s.night>=8&&!s.k.r_garage,
    act:(s,a)=>{ s.k.r_garage=1; a.sfx('hum'); a.note('Karlbergsgatan: bakom en garageport gasade någon tolv gånger. Sedan sa någon mitt efternamn, som från en lista');
      a.say('En rad garageportar, nedfällda, grå. Du går längs dem med handen mot plåten. En av dem är varm.\n\n<!--ljud:hum-->Därinne går en motor. Någon gasar, försiktigt, tolv gånger, som när man räknar.\n\nDen trettonde gången slår motorn av. I tystnaden säger någon ditt efternamn, som man läser det från en lista.'); }});
  PA('v45_113', {id:'lyktan', x:.89, y:.27, label:'Lyktan', key:true, when:s=>s.night>=10&&!s.k.r_lykta,
    act:(s,a)=>{ s.k.r_lykta=1; a.sfx('tick'); a.note('Norra Strandgatan: under den gröna lyktan föll snön uppåt. Flingorna var varma');
      a.say('<!--fx:upsnow-->En av lyktorna på gatan lyser grönt. Snön runt den faller uppåt.\n\nDu sträcker in handen under ljuset. Flingorna är varma.\n\n<!--ljud:tick-->Det tickar i stolpen. Du räknar inte. Det har du lärt dig nu.'); }});
}

// ---------- Staden utanför de vanliga gatorna: femton mål till för Robin ----------
// Ett eller två per natt, sist i natten, på gator berättelsen annars aldrig går längs. Varje text bygger på något som syns i gatubilden
// (räcket, porten, pyramiden, nedgången, granen …) och knyter an till de försvunna, till pappan eller till den som övar på att vara Robin.
{ const NY = (night, ...st) => STEPS.splice(STEPS.findIndex(x=>x.id==='ett'+night),0,...st.map(x=>({...x,done:s=>!!s.k[x.id]||s.night>night})));
  const replies={
    r_racket:'En handbredd av räcket är varm. Någon andas ut.',
    r_pyramid:'Stenen tickar. Din hand räknar ner, finger för finger.'
  };
  const T = (night,id,node,x,y,label,goal,hint,why,sfx,note,txt) => { NY(night,{id,goal,node,hint});
    WHY[id]={from:'Okänt nummer',txt:why};
    SPOTS[node]=(SPOTS[node]||[]).concat({id:id.slice(2),x,y,label,key:true,when:s=>s.night>=night&&!s.k[id],act:(s,a)=>{ s.k[id]=1; a.sfx(sfx); a.note(note); if(a.glimpse&&replies[id])return a.glimpse(replies[id]); a.say(txt); }}); };

  T(2,'r_racket','v7_6',.214,.663,'Räcket','Känn på vänstra räcket på Sandbäcksgatan',['Följ räcket med handen.','Gå till Sandbäcksgatan och rör vid räcket.'],
    'Sandbäcksgatan. Någon har hållit sig fast i räcket där, länge. Känn efter var.','breath','Sandbäcksgatan: räcket var varmt precis där min hand passade. Någon andades ut bredvid mig, som när man blir avlöst',
    'Räcket längs gatan är så kallt att det bränner genom vanten. Du följer det med handen.\n\nPå ett ställe är det varmt. Precis en handsbredd. Som om någon har stått här och hållit sig fast, alldeles nyss, i tretton nätter.\n\n<!--ljud:breath-->Du lägger handen där. Den passar. Någon andas ut bredvid dig, lättad, som när man äntligen blir avlöst.');
  T(2,'r_porten','v110_325',.844,.586,'Porten','Lyssna vid den upplysta porten till höger på Södra Kyrkogatan',['Hon har väntat vid knappen.','Gå till Södra Kyrkogatan och rör vid porten.'],
    'Södra Kyrkogatan. Någon vill släppa in dig. Gå inte in.','static','Södra Kyrkogatan: en kvinna i porttelefonen ville släppa in mig. Hon har sagt samma sak varje natt sedan 1971',
    'En port i ett hyreshus. Porttelefonen surrar till när du går förbi, som om någon däruppe har stått och väntat vid knappen.\n\nEn ung kvinnoröst, sprakig: <em>”Är det du? Jag släpper in dig.”</em> Låset klickar.\n\n<!--ljud:static-->Du rör inte dörren. Rösten kommer igen, exakt likadant. Och igen. Hon har släppt in någon varje natt sedan 1971.');
  T(3,'r_vita','v217_218',.525,.351,'De vita lyktorna','Två lyktor på Herrgårdsgatan lyser vitt',['De sitter tätt ihop.','Gå till Herrgårdsgatan och rör vid de vita lyktorna längst bort.'],
    'Herrgårdsgatan. Två av lyktorna har fel färg. Gå mot dem och se vad som händer.','glitch','Herrgårdsgatan: de två vita lyktorna kom aldrig närmare. När jag blinkade, blinkade de också',
    'Längst ner på gatan lyser två lyktor kallt och vitt, tätt ihop. Alla andra lyser gult.\n\nDu går mot dem. De kommer inte närmare. Gatan blir längre i samma takt som du går.\n\n<!--fx:blink-->Du blinkar. De två vita ljusen blinkar också. En halv sekund efter dig.');
  T(4,'r_sparkcykel','v117_118',.35,.6,'Elsparkcykeln','En elsparkcykel står ensam på Västra Kanalgatan',['Den plingar när du kommer nära.','Gå till Västra Kanalgatan och rör vid elsparkcykeln.'],
    'Västra Kanalgatan. Din resa pågår fortfarande, säger appen. Du har inte startat någon.','chime','Västra Kanalgatan: elsparkcykeln sa att den redan användes. Jag hörde stödet fällas upp och ner',
    'En elsparkcykel står ensam i snön, mitt på gångbanan.\n\n<!--ljud:chime-->Den plingar till när du kommer nära, och en vänlig röst säger: <em>”Det här fordonet används redan.”</em>\n\nDu står kvar. Du hör stödet fällas upp. Sedan ner igen, som när någon ångrar sig.');
  T(4,'r_nedgang','v281_129',.33,.68,'Nedgången','En nedgång i marken vid Tullhusgatan',['Det stiger varm luft ur den.','Gå till Tullhusgatan och rör vid nedgången.'],
    'Tullhusgatan. Det finns en trappa ner som inte står på någon karta. Gå inte ner. Lyssna bara.','hum','Tullhusgatan: ur nedgången steg luft som luktade som Värmeverket. Någon slog tolv slag på ett rör därnere',
    'En nedgång i marken, kantad av betong, halvfull av snö. Den leder ingenstans som finns på någon karta.\n\nDet stiger varm luft ur den. Den luktar som pannrummet i Värmeverket: olja, järn, och något sött under.\n\n<!--ljud:hum-->Långt därnere slår någon på ett rör. Tolv slag. Du går därifrån innan det trettonde.');
  T(5,'r_pyramid','v58_59',.309,.557,'Pyramiden','Rör vid stenpyramiden till vänster på Västra Torggatan',['Du har gått förbi den tusen gånger.','Gå till Västra Torggatan och rör vid pyramiden.'],
    'Västra Torggatan, skulpturen på sockeln. Lägg handen på den.','tick','Västra Torggatan: stenpyramiden tickade under handen. Inte som en klocka. Som något som räknar ner',
    'En skulptur på en sockel, en pyramid av sten. Du har gått förbi den tusen gånger utan att se den.\n\nDu lägger handen på den. Stenen tickar. Inte som en klocka. Som något som räknar ner.\n\n<!--ljud:tick-->Du räknar inte med. Men handen gör det, finger för finger, tills du drar undan den.');
  T(6,'r_granen','v239_88',.48,.55,'Granen','En speldosa spelar på Tingvallagatan',['Den kommer inifrån granen.','Gå till Tingvallagatan och rör vid den lilla granen.'],
    'Tingvallagatan. Hör du speldosan? Den går för långsamt.','','Tingvallagatan: en speldosa spelade inne i granen. Någon drog upp den igen. Tretton varv',
    'En liten gran står ensam vid vägen, mörk, utan ljus.\n\n<!--ljud:speldosa-->Inifrån grenarna spelar en speldosa. En julsång, för långsamt, som när fjädern nästan är slut.\n\n<!--ljud:veva-->Den stannar mitt i en ton. Någon inne i granen drar upp den igen. Du hör nyckeln vridas, tretton varv.');
  T(6,'r_gaveln','v123_122',.3,.42,'Gaveln','Någon knackar inifrån en husgavel på Västra Kanalgatan',['Den har inga fönster.','Gå till Västra Kanalgatan och rör vid gaveln.'],
    'Västra Kanalgatan, gaveln utan fönster. Någon har lärt sig hur du knackar.','','Västra Kanalgatan: någon knackade inifrån gaveln. Tre gånger, paus, tre gånger. Det är så jag knackar på badrumsdörren hemma',
    'En husgavel utan ett enda fönster. Bara puts, från marken och upp.\n\n<!--ljud:knack-->Någon knackar inifrån, i brösthöjd. Tre gånger, en paus, tre gånger. Det är så du knackar på badrumsdörren hemma, när du vill veta om hon är klar snart.\n\nDu knackar inte tillbaka. Den som är därinne kan det redan.');
  T(7,'r_gangbron','v11_12',.5,.55,'Gångbron','Dina steg ekar fel på Götgatsbron',['Räkna stegen. Räkna ekot.','Gå ut på Götgatsbron och rör vid gångbanan.'],
    'Götgatsbron. Gå över den och lyssna på dina egna steg.','steps','Götgatsbron: ekot gick två steg till när jag stannade. Sedan gick det lite fortare än jag',
    'Gångbron över älven. Räcke på båda sidor, och svart vatten under.\n\n<!--ljud:steps-->Dina steg ekar mot järnet. Du stannar. Ekot fortsätter två steg till, och stannar sedan, strax bakom dig.\n\nDu går. Ekot går. Det har slutat vara ett eko. Det går lite fortare än du.');
  T(8,'r_fonstren','v138_137',.78,.25,'De tända fönstren','En telefon ringer i kontorshuset på Sandgrundsgatan',['En våning lyser. Resten är mörkt.','Gå till Sandgrundsgatan och rör vid de tända fönstren.'],
    'Sandgrundsgatan. Någon svarar i telefon däruppe. Lyssna på tonfallet.','buzz','Sandgrundsgatan: någon svarade i telefon bakom de tända fönstren. Det lät som jag när jag säger att allt är bra',
    'En våning i kontorshuset lyser, fönster efter fönster. Resten av huset är mörkt.\n\n<!--ljud:kontor-->Därinne ringer en telefon. Den ringer länge. Sedan lyfter någon luren.\n\nDu hör inte vad som sägs. Du hör bara tonfallet, genom glaset och snön. Det är så du låter när du säger att allt är bra.');
  T(9,'r_sparet','v202_68',.72,.62,'Skärmtaket','Stationens högtalare ropar ut spår tretton',['Stationen har fyra spår.','Gå till skärmtaket vid stationen och rör vid kuren.'],
    'Stationen. Ett tåg är utropat. Gå dit och se om det kommer.','chime','Stationen: högtalaren ropade ut spår tretton. Det kom inget tåg. Men vinden kom, och lukten av bromsar',
    'Under skärmtaket vid stationen lyser en ensam glaskur.\n\n<!--ljud:chime-->Högtalaren knäpper till. <em>”Tåget mot Karlstad ankommer spår tretton.”</em> Stationen har fyra spår.\n\nDet kommer inget tåg. Men vinden kommer, som efter ett tåg, och med den lukten av bromsar.');
  T(9,'r_vitahuset','v289_288',.62,.5,'Det vita huset','Någon prövar ett lås från insidan på Herrgårdsgatan',['Alla fönster är mörka.','Gå till det vita huset på Herrgårdsgatan och rör vid det.'],
    'Det vita huset på Herrgårdsgatan. En urmakare bodde där 1913. Någon bor där än.','whisper','Herrgårdsgatan: någon prövade en nyckel i låset från insidan av det vita huset. En kvinna sa: det där är inte min man',
    'Ett vitt hus i gatans slut. Alla fönster är mörka.\n\nNågon står innanför dörren. Du hör en nyckel som prövas i låset, från insidan, gång på gång, av någon som har glömt åt vilket håll den går.\n\n<!--ljud:whisper-->En kvinna, längre in i huset, lågt: <em>”Släpp inte ut den. Det där är inte min man.”</em>');
  T(10,'r_faltet','v52_203',.5,.7,'Fältet','Det öppna fältet vid Våxnäsgatan är för tyst',['Gå ut på det och lyssna.','Gå till Våxnäsgatan och rör vid fältet.'],
    'Våxnäsgatan. Gå ut på fältet tills du inte hör staden längre.','breath','Våxnäsgatan: ute på fältet hörde jag en puls till, bredvid min. Den försökte komma i takt',
    'Ett öppet fält, vitt och tomt, ända bort till husen.\n\nDu går ut på det. Efter tjugo steg hörs staden inte längre. Inte Värmeverket, inte vinden. Du hör ditt eget blod.\n\n<!--fx:freeze-->Sedan hör du en puls till, alldeles bredvid din, lite långsammare. Den försöker komma i takt.');
  T(11,'r_ladorna','v104_105',.12,.72,'Sandlådorna','Det skrapar i en sandlåda på Dalgrensgatan',['Lyft inte på locket.','Gå till Dalgrensgatan och rör vid sandlådorna.'],
    'Dalgrensgatan. Någon leker kurragömma i sandlådorna. Han har lekt sedan 1944.','step','Dalgrensgatan: det skrapade inifrån en sandlåda. En barnröst sa: tretton, nu kommer jag',
    'Några sandlådor står vid trottoarkanten, med snö på locken.\n\n<!--ljud:step-->Det skrapar inifrån en av dem. Långsamt, som naglar mot plast.\n\nDu lyfter inte på locket. Skrapandet slutar. En barnröst, dämpad, därinifrån: <em>”Tretton. Nu kommer jag.”</em>');
  T(12,'r_kiosken','v265_264',.5,.62,'Den röda kiosken','Det luktar kaffe från kiosken på Museigatan',['Kaffe och våt ull.','Gå till den röda kiosken på Museigatan och rör vid luckan.'],
    'Museigatan, den röda kiosken. Någon har sparat en kopp åt dig.','breath','Museigatan: bakom luckan på den röda kiosken sa någon: sista natten i morgon, Robban. Jag har sparat en kopp åt dig',
    'En liten röd kiosk står ensam vid vägen, med luckan nere.\n\nDet luktar kaffe härifrån. Nybryggt. Och våt ull.\n\n<!--ljud:breath-->Bakom luckan säger någon, lågt, som till ett barn som inte får vakna: <em>”Sista natten i morgon, Robban. Jag har sparat en kopp åt dig.”</em>');
}

// Världen minns: det du gjorde tidigare i natt hörs en gång till när klockan slår ett (ett slag till i nattens sista ruta).
export const MINNS = {
  7: s=>s.k.op3miss?'Från älven hörs fortfarande applåderna.':'',
  9: s=>s.k.journal==='struken'?'Någonstans skriver en penna samma rad en gång till.':'',
  10: s=>s.k.ol3miss?'Nere på gatan går ett par kängor förbi bänken. De stannar inte.':'',
  12: s=>s.k.akt==='tagen'?'Telefonen frågar om du vill öppna den tomma filen igen.':''
};
