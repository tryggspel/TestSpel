// KLOCKAN 13 · Ellens sida. Väljs på startskärmen (?ellen). Egen sparplats.
// Ellen är Robins flickvän. De bor i Robins barndomslägenhet på Älvgatan. Hon är kvar i den riktiga staden och glömmer honom, natt för natt.
// Inga namn: hans namn står aldrig i texten. Inga ansikten. Skräcken är det som saknas.
// Samma 13 nätter, samma gator. Det Robin skrev (imman, hallspegeln, svaret på sms:et) läses ur hans sparning.
// Början är byggd som Robins: kallstart, sms i köket 23.41, klockslagen i hårda klipp (räkna inte), och hallen 00.13.
// Minnesprov (håll kvar) natt 3, 5, 7, 9 och 11: släpper du glömmer Ellen (s.k.gl). Slutet beror på hur mycket som finns kvar.
import {STEPS,SPOTS,CALLS,FEED,NIGHT_INTRO,NIGHT_END,ACT,STORY_NODES,ROAD,GAS,HINTS,WHISPERS,ROLE,NODE_KIMG,HOME,WINDOW,HALL,RUM,RADIO,KIOSK,FALL,TORN_T,TORN_U,KRYPTA} from './story.js?v=30';
import {NODE_TEXT,NODE_SPOTS,PATH_TEXT} from './places.js?v=7';
import {POSTS,ECHOES} from './lore.js?v=8';
import {STREET_TEXT} from './gator.js?v=1';

export const ELLEN = typeof location!=='undefined' && /[?&]ellen\b/.test(location.search);

// det Robin har skrivit, om det finns ett sådant spel i den här webbläsaren
const OTHER = (()=>{ try{ const o=JSON.parse(localStorage.getItem('klockan13:inner:2')||'null'); return o&&o.k?o:null; }catch{ return null; } })();
const otherImma = () => { const im=OTHER&&OTHER.imma||{}; const v=Object.keys(im).sort((a,b)=>a-b).map(k=>im[k]).find(x=>x&&String(x).trim()); return v?String(v).trim():''; };
const otherHall = () => (OTHER&&OTHER.k.hallord&&String(OTHER.k.hallord).trim())||'';
const esc = t => String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// minnesprov: håll kvar det du minns medan något drar i det
const MINNE = (s,a,flag,title,near,win,lose) => a.stare({title,btn:'Håll kvar',near,
  win:()=>{ s.k[flag]=1; s.k.minne=(s.k.minne||0)+1; win(); },
  lose:()=>{ s.k[flag]=1; s.k.gl=(s.k.gl||0)+1; a.sfx('glitch'); lose(); }});

const E_STEPS = [];
const N = (night,...st) => { for(const x of st) E_STEPS.push({...x,done:x.done||(s=>!!s.k[x.id])});
  E_STEPS.push({id:night===1?'ett':'ett'+night, goal:'Klockan slår ett', node:null, done:s=>s.night>night, hint:['Natten är slut.','Klockan slår ett av sig själv.']}); };

N(1,
  {id:'e_stovlar', goal:'Det står ett par stövlar i hallen', node:HALL, hint:['Snön på dem smälter inte.','Rör vid stövlarna i hallen.']},
  {id:'e_fonster', goal:'Gå ut. Titta in genom ditt eget köksfönster', node:WINDOW, hint:['Lampan i köket lyser. Du släckte den.','Gå ut på Älvgatan och fram till köksfönstret.']},
  {id:'e_banken', goal:'Gå till Stora Torget', node:'torget', hint:['Han tar alltid med sig kaffe ut på rasten. Med lock.','Gå till Stora Torget och rör vid bänken.']});
N(2,
  {id:'e_gastbok', goal:'Stadshotellet. Läs gästboken', node:'reception', hint:['Han skriver alltid kvällens sista rad.','Gå in på Stadshotellet och rör vid gästboken på disken.']},
  {id:'e_skylten', goal:'Det står ett kaffe kvar på disken', node:'reception', hint:['Bredvid koppen ligger en namnskylt.','Rör vid koppen på disken i receptionen.']},
  {id:'e_imma', goal:'Någon har skrivit på ditt köksfönster. Utifrån', node:WINDOW, hint:['Imman sitter på utsidan av glaset.','Gå till köksfönstret på Älvgatan och rör vid imman.']});
N(3,
  {id:'e_dorr', goal:'Läs namnen på dörren', node:HALL, hint:['Två namn på skylten. Det andra måste du läsa två gånger.','Rör vid dörren i hallen. Håll kvar.']},
  {id:'e_kiosk', goal:'Telefonkiosken på Tingvallagatan ringer', node:KIOSK, hint:['Den har inte ringt på tjugo år.','Gå till telefonkiosken vid torget och svara.']});
N(4,
  {id:'e_alven', goal:'Det ångar ur älven vid bron', node:'bro_start', hint:['Vattnet ska vara fruset. Det är varmt.','Gå till början av bron vid Värmeverket och rör vid älven.']},
  {id:'e_porten', goal:'Värmeverkets port. Någon nynnar därinne', node:'bro_start', hint:['Du känner igen melodin.','Rör vid porten till Värmeverket vid bron.']});
N(5,
  {id:'e_halsduk', goal:'Halsduken i hallen. Du stickade den', node:HALL, hint:['Du minns garnet. Du minns inte vems hals.','Rör vid jackan och halsduken i hallen. Håll kvar.']},
  {id:'e_vagg', goal:'Källaren under Stadsbiblioteket. Väggen', node:FALL, hint:['Tolv rader. Den trettonde är ny.','Gå in genom järndörren vid Stadsbiblioteket och rör vid väggen.']});
N(6,
  {id:'e_nyckel', goal:'Nyckeln till 313 hänger i facket igen', node:'reception', hint:['Det har varit tomt i sex nätter.','Rör vid nyckelfacken bakom disken på Stadshotellet.']},
  {id:'e_313', goal:'Gå upp i rum 313', node:RUM, hint:['Jackan hänger på stolen.','Gå trappan upp till 313 och rör vid jackan på stolen.']});
N(7,
  {id:'e_radio', goal:'Radiohuset på Drottninggatan. Du ska vara i sändning', node:RADIO, hint:['Lampan ON AIR lyser. Mikrofonen väntar på dig.','Gå till radiohuset på Drottninggatan och rör vid mikrofonen.']},
  {id:'e_lurar', goal:'Lyssna på sändningen', node:RADIO, hint:['Under din röst finns en till.','Rör vid hörlurarna i radiohuset. Håll kvar.']});
N(8,
  {id:'e_bakom', goal:'Stå bakom bänken på torget', node:'torget', hint:['Snön ska ligga på dina axlar när det är klart.','Gå till Stora Torget och rör vid platsen bakom bänken.']});
N(9,
  {id:'e_trappa', goal:'Domkyrkans torn är öppet. Gå upp', node:TORN_T, hint:['Varje trappsteg har en siffra.','Gå in genom Domkyrkans port, in i tornet, och rör vid trappan.']},
  {id:'e_hammare', goal:'Urverket. Något är fastknutet vid hammaren', node:TORN_U, hint:['Knuten är hans. Han lärde dig den.','Gå upp till urverket och rör vid hammaren. Håll kvar.']});
N(10,
  {id:'e_ljus', goal:'Kryptan under Domkyrkan. Tretton ljus', node:KRYPTA, hint:['Tolv brinner.','Gå in i Domkyrkan, ner i kryptan, och rör vid ljusen.']},
  {id:'e_rock', goal:'Rocken i kryptan. Du har hört om den', node:KRYPTA, hint:['Natten 1999. Han berättade om den en gång.','Rör vid rocken i kryptan.']});
N(11,
  {id:'e_anmalan', goal:'Polisens arkivkartong på Hamngatan. Ett formulär väntar', node:'v69_73', hint:['Fältet för den saknade är tomt.','Gå till Hamngatan och rör vid kartongen. Håll kvar.']},
  {id:'e_buss', goal:'Nattbussen står på Järnvägsgatan', node:'v197_224', hint:['Längst bak, vid fönstret.','Gå till Järnvägsgatan och rör vid bussen.']});
N(12,
  {id:'e_spegel', goal:'Hallspegeln har immat. Inifrån', node:HALL, hint:['Någon har skrivit till dig.','Rör vid spegeln i hallen och skriv ett svar.']},
  {id:'e_vand', goal:'Stövlarna har vänt sig', node:HALL, hint:['Nu pekar de mot dörren.','Rör vid stövlarna i hallen.']});
E_STEPS.push({id:'e_sista', goal:'Den sista natten. Gå till bänken på torget innan klockan slår', node:'torget', done:s=>!!s.k.slut,
  hint:['Klockan slår tretton för sista gången.','Gå till bänken på Stora Torget och välj.']});

const say = (a,t) => a.say(t);
const E_SPOTS = {
  [HALL]: [
    {id:'stovlarna', x:.62, y:.85, label:'Stövlarna', key:true, when:s=>!s.k.e_stovlar,
      act:(s,a)=>{ s.k.e_stovlar=1; a.sfx('breath'); a.note('Hallen, 00.13: hans vinterstövlar på mattan. Blöta. Snön på dem smälter inte. Han är inte hemma');
        say(a,'Vinterstövlar. Storlek fyrtiotre. Hälarna nedslitna på insidan, för att han går med tårna utåt. Du har sagt det till honom hundra gånger.\n\nDe är blöta. Det ligger snö kvar i sulorna. Den smälter inte, fast elementet under fönstret är varmt.\n\nTårna pekar in mot lägenheten. Som när han har kommit hem och ställt av sig, och gått in.\n\nDu ropar. Lägenheten svarar inte. Sovrummet är tomt, köket är tomt. Hans jacka hänger på kroken.\n\nHan är inte hemma. Stövlarna är hemma.'); }},
    {id:'dorren', x:.11, y:.48, label:'Dörren', key:true, when:s=>s.night>=3&&!s.k.e_dorr,
      act:(s,a)=>a.say('På insidan av dörren sitter den gamla namnskylten, den ni skruvade ner när ni satte upp en ny med bara efternamnet. Han ville spara den. Han sa att den var den första saken som var er.\n\nTvå rader i mässing. Den första är ditt namn.\n\nDen andra läser du, och läser igen. Bokstäverna står stilla. Det är de som inte vill stanna i dig.',
        ()=>MINNE(s,a,'e_dorr','Håll kvar namnet',['','Bokstäverna glider isär.','Du minns rösten men inte namnet.','Det är ett annat namn nu.'],
          ()=>{ a.note('Dörren: jag läste den andra raden två gånger. Namnet satt kvar. Jag sa det högt i hallen');
            say(a,'Du säger det högt. En gång. Två gånger, för att vara säker.\n\nDet låter konstigt i den tomma hallen. Som när man säger ett ord så många gånger att det slutar betyda något.\n\nMen det sitter kvar.\n\nInne i lägenheten, längst in, knäpper golvet. En gång. Som när någon flyttar tyngden från ena foten till den andra.'); },
          ()=>{ a.note('Dörren: den andra raden. Jag läste den och den var borta innan jag hann säga den');
            say(a,'Du blinkar.\n\nDen andra raden är kvar. Mässingen, skruvarna, bokstäverna. Men när du läser dem är det bara bokstäver. De sitter ihop till ingenting.\n\nDu läser dem en gång till. Och en gång till.\n\nI köket står två kaffekoppar på diskbänken. Du minns inte att du tog fram den andra.'); })) },
    {id:'jackan', x:.72, y:.37, label:'Jackan', key:true, when:s=>s.night>=5&&!s.k.e_halsduk,
      act:(s,a)=>a.say('Hans jacka på kroken, och runt kroken den randiga halsduken.\n\nDu stickade den. Er första vinter, framför tv:n, på kvällarna när han jobbade. Den blev för lång och ränderna blev sneda, och han bar den ändå, varje dag, tills den gick sönder på ett ställe och du lagade det med för tjockt garn.\n\nDu minns garnet. Du minns hur han skrattade åt lagningen.\n\nDu håller halsduken mot ansiktet. Den luktar snö, och kaffe, och honom.',
        ()=>MINNE(s,a,'e_halsduk','Håll kvar lukten',['','Lukten blir svagare.','Den luktar bara ull nu.','Den luktar ingenting.'],
          ()=>{ a.note('Halsduken: jag höll kvar lukten. Den finns kvar. Jag vet att jag inte har hittat på honom');
            say(a,'Lukten är kvar. Tvålen från Stadshotellets personalrum, den billiga, gröna. Och under den, han.\n\nDu står länge med halsduken mot ansiktet.\n\nDu har inte hittat på honom. Någon har gått här, ätit här, sovit på högra sidan av sängen. Det går inte att hitta på en lukt.'); },
          ()=>{ a.note('Halsduken: lukten gick ur den medan jag höll i den');
            say(a,'Det är bara ull. Gammal, randig ull med ett illa lagat hål.\n\nDu hänger tillbaka den på kroken, och ser att den hänger på din krok. Bredvid din kappa.\n\nDen andra kroken är tom. Den har nog alltid varit tom.'); })) },
    {id:'spegeln', x:.54, y:.33, label:'Hallspegeln', key:true, when:s=>s.night>=12&&!s.k.e_spegel,
      act:(s,a)=>{ const ord=otherHall();
        a.ask('Spegeln har immat. Inifrån, som om någon har stått alldeles framför den på andra sidan glaset och andats länge.\n\nI imman står det skrivet med ett finger. Bokstäverna är spegelvända. De är skrivna till dig.\n\n<em>'+esc(ord||'hej')+'</em>\n\nDu lyfter fingret. Du kan svara.','*', txt=>{ s.k.e_spegel=1; s.k.e_svar=String(txt).slice(0,40); a.sfx('whisper'); a.note('Hallspegeln: det stod '+(ord||'hej')+'. Jag svarade '+s.k.e_svar);
          say(a,'Du skriver: <em>'+esc(s.k.e_svar)+'</em>\n\nDina bokstäver hamnar bredvid hans. Rättvända. Ett ögonblick står båda kvar.\n\nSedan börjar imman röra sig på andra sidan. Någon torkar bort sin egen text, långsamt, med handflatan. Avtrycket av en hand stannar kvar i glaset.\n\nDen är större än din. Du lägger din hand i den. Glaset är varmt på hans sida.'); }); }},
    {id:'stovlarna2', x:.62, y:.85, label:'Stövlarna', key:true, when:s=>s.night>=12&&s.k.e_spegel&&!s.k.e_vand,
      act:(s,a)=>{ s.k.e_vand=1; a.sfx('breath'); a.note('Natt 12: stövlarna i hallen har vänt sig. Tårna pekar mot dörren. Som när han ska gå');
        say(a,'Stövlarna har vänt sig.\n\nTårna pekar mot dörren nu. Snön i sulorna har frusit till is.\n\nSå ställer han dem när han ska gå. När han har knutit halsduken och står med handen på handtaget och säger något över axeln, något vardagligt. Att han kommer vid ett.\n\nDu ställer dem rätt igen, mot lägenheten.\n\nNär du har gått in i köket hör du det bakom dig. Två små ljud. Gummi mot trägolv.'); }}
  ],
  [WINDOW]: [
    {id:'fonstret', x:.5, y:.43, label:'Köksfönstret', key:true, when:s=>!s.k.e_fonster,
      act:(s,a)=>{ s.k.e_fonster=1; a.sfx('static'); a.note('Köksfönstret utifrån: där inne satt jag vid bordet och skrev till honom. Det var jag. Jag stod ute i snön');
        say(a,'Du står ute på gatan i nattlinnet och kappan. Snön når över anklarna. Du känner den inte.\n\nKöket är tänt. Någon sitter vid bordet med ryggen halvt mot fönstret och skriver i en telefon. Axlarna. Håret uppsatt med en penna. Hans tröja, den du alltid tar när han jobbar natt.\n\nDet är du.\n\nDu i köket skriver färdigt, och tittar på skärmen, och väntar.\n\nI din ficka surrar telefonen. Ditt sms. Skickat 23.41. Från dig. Till honom. Det har kommit fram till dig.\n\nDu i köket tittar inte upp. Hon har inte sett dig. Hon tittar mot hallen.'); }},
    {id:'imman', x:.5, y:.43, label:'Imman', key:true, when:s=>s.night>=2&&!s.k.e_imma,
      act:(s,a)=>{ s.k.e_imma=1; const w=otherImma(); a.sfx('whisper'); a.note('Köksfönstret: någon hade skrivit i imman på utsidan av glaset: '+(w||'ELLEN'));
        say(a,'Glaset har immat. Det ska inte gå, inte på utsidan, inte i den här kylan.\n\nNågon har skrivit i imman med ett finger. Från gatan. Där du står nu.\n\n<em>'+esc(w||'ELLEN')+'</em>\n\nDet är skrivet av någon som står lite längre till vänster än du, och är ett huvud längre än du. Du ser var fingret började om på en bokstav.\n\nDu känner igen handstilen. Den sitter på hundra lappar på kylskåpet. <em>Köpt mjölk. Glöm inte nyckeln. Puss.</em>\n\nInne i köket lyser lampan. Du släckte den innan du gick.'); }}
  ],
  torget: [
    {id:'bank', x:.30, y:.69, label:'Bänken', key:true, when:s=>!s.k.e_banken,
      act:(s,a)=>{ s.k.e_banken=1; a.sfx('swell'); a.note('Stora Torget: på bänken hans kaffe från Stadshotellet. Varmt. I snön på bänken en grop efter någon som suttit där');
        say(a,'Torget är tomt. Riktigt tomt, så som det bara är en vardagsnatt i december.\n\nPå bänken står en pappmugg med lock. Stadshotellets mugg, den bruna. Han tar alltid med sig en ut på rasten. Den är varm genom vanten.\n\nI snön på bänken finns en grop. Någon har suttit här, länge, med händerna runt muggen.\n\nDu sätter dig i gropen. Den passar inte. Den är större än du.\n\nNågonstans börjar en klocka slå. Du räknar inte. Du har aldrig räknat.\n\nMen du hör att någon gör det. Alldeles bredvid dig, tyst, med läpparna.'); }},
    {id:'bakom', x:.37, y:.6, label:'Bakom bänken', key:true, when:s=>s.night>=8&&!s.k.e_bakom,
      act:(s,a)=>a.choose('Du ställer dig bakom bänken. Du vet inte varför. Det är bara där man ska stå.\n\nSnön faller. Den lägger sig på dina axlar, på mössan, i ögonfransarna. Du borstar inte bort den.\n\nPå bänken står en pappmugg. Ångan stiger rakt upp.\n\nSedan böjer den sig. Åt sidan, som när någon sitter framför den och andas.\n\nDet sitter ingen där.\n\nDu har stått här länge nu. Det ligger snö på dina axlar, tjockt, som på någon som har väntat.',
        [['Lägg handen på bänken',()=>{ s.k.e_bakom=1; s.k.e_hand=1; a.sfx('breath'); a.note('Bakom bänken: jag lade handen på bänken. Den var varm, som en rygg');
            say(a,'Du lägger handen på ryggstödet.\n\nDet är varmt. Inte som trä i kyla. Som hans rygg genom jackan, när du lägger handen där i kön på Ica.\n\nNågot under din hand stelnar. Håller andan.\n\nDu tar inte bort handen. Du står så tills klockan har slagit, och tills ångan har slutat böja sig, och tills snön på bänken har lagt sig i en ny grop, som efter någon som har krupit ihop.'); }],
         ['Säg något',()=>{ s.k.e_bakom=1; a.sfx('whisper'); a.note('Bakom bänken: jag försökte säga hans namn. Det enda som kom var: jag är här');
            say(a,'Du öppnar munnen för att säga hans namn.\n\nDet som kommer är: <em>Jag är här.</em>\n\nÅngan från muggen står stilla i luften. Den rör sig inte uppåt längre, inte åt något håll. Den hänger kvar, som andedräkt i en bild.\n\nSedan sjunker den. Ner mot bänken. Som när någon böjer huvudet.'); }]]) },
    {id:'final', x:.30, y:.69, label:'Bänken', key:true, when:s=>s.night>=13&&!s.k.slut,
      act:(s,a)=>a.choose('Det är den sista natten. Du vet det på samma sätt som man vet att det har slutat snöa, utan att titta.\n\nPå bänken står två pappmuggar. Den ena ångar.\n\nKlockan i Domkyrkan börjar slå. Ett. Två. Runt torget, i fönstren, i porten till Stadshotellet, står folk och räknar. Du ser inga ansikten. Du ser läppar som rör sig.\n\nDu har tolv slag på dig.',
        [['Säg hans namn',()=>{ s.k.slut='namn'; a.end(); }],
         ['Räkna med dem',()=>{ s.k.slut='rakna'; a.end(); }],
         ['Gå hem och lägg dig',()=>{ s.k.slut='sova'; a.end(); }]]) }
  ],
  reception: [
    {id:'gastbok', x:.2, y:.86, label:'Gästboken', key:true, when:s=>s.night>=2&&!s.k.e_gastbok,
      act:(s,a)=>{ s.k.e_gastbok=1; a.sfx('page'); a.note('Stadshotellet: kvällens sista rad i gästboken, i hans handstil. Under den en rad till, nyskriven: Ellen. Väntar');
        say(a,'Receptionen är tänd men tom. Nattklockan på disken. Gästboken uppslagen.\n\nKvällens sista rad, med blå kulspetspenna, i hans handstil, den lutande, den du känner igen från lapparna på kylskåpet:\n\n<em>Rum 13. Ingen gäst.</em>\n\nUnder den, i samma penna, en rad till. Bläcket glänser fortfarande.\n\n<em>Ellen. Väntar.</em>\n\nDet är inte hans handstil. Det är inte någons handstil. Bokstäverna är för jämna, som tryckta, som om någon har övat på dem länge.'); }},
    {id:'koppen', x:.51, y:.75, label:'Koppen', key:true, when:s=>s.night>=2&&s.k.e_gastbok&&!s.k.e_skylten,
      act:(s,a)=>{ s.k.e_skylten=1; a.sfx('tick'); a.note('Disken: hans kaffe som ångade och hans namnskylt. R. Ek. Jag vet inte längre vad R står för');
        say(a,'En kopp kaffe på disken. Den ångar. Det har den gjort sedan i går natt, säger någon i dig, och du vet inte varför du vet det.\n\nBredvid koppen ligger hans namnskylt i mässing, den som ska sitta på kavajen.\n\n<em>R. Ek · Nattportier</em>\n\nEk. Det har du skrivit på julkort i sju år, bredvid ditt eget namn.\n\nR.\n\nDu står länge med skylten i handen. Du går igenom alfabetet. Du kommer till R och stannar, och det finns ingenting där. En dörr till ett rum utan golv.'); }},
    {id:'facken', x:.1, y:.34, label:'Nyckelfacken', key:true, when:s=>s.night>=6&&!s.k.e_nyckel,
      act:(s,a)=>{ s.k.e_nyckel=1; a.sfx('tick'); a.note('Nyckelfacken: 313 hängde där igen efter sex nätter. Jag tog den');
        say(a,'Nyckelfacken bakom disken. Ett hål för varje rum. Alla nycklar hänger där de ska.\n\nUtom en. Den hänger där den inte har hängt på sex nätter.\n\n<em>313</em>\n\nBrickan är varm. Som om någon har hållit den i handen hela vägen ner för trapporna, och hängt upp den, och just gått.\n\nDu tar den.'); }}
  ],
  [RUM]: [
    {id:'jackan313', x:.69, y:.67, label:'Jackan på stolen', key:true, when:s=>!s.k.e_313,
      act:(s,a)=>{ s.k.e_313=1; a.sfx('page'); a.note('Rum 313: hans uniformsjacka på stolen. I fickan ett foto av oss i backen vid Sandgrund. Hans ansikte var bortnött');
        say(a,'Rummet är kallt. Väggklockan har stannat på tretton över tolv. Sängen är bäddad, hårt, som på ett hotell, fast ingen gäst har sovit här på sextio år.\n\nPå stolen hänger hans uniformsjacka. Hålet efter namnskylten syns i tyget.\n\nI innerfickan ett fotografi, vikt på mitten.\n\nNi två, i backen nedanför Sandgrund, er första vinter. Du sitter på en kälke och skrattar så att du blundar. Han drar. Han har vänt sig om mot kameran.\n\nDär hans ansikte ska vara har fotot nötts bort, som av en tumme, natt efter natt.\n\nDet är din tumme. Du vet det, för du gör det nu.'); }},
    {id:'klockan', x:.48, y:.2, label:'Väggklockan', when:s=>!s.f.e_kl,
      act:(s,a)=>{ s.f.e_kl=1; a.sfx('tick'); say(a,'Väggklockan har stannat på tretton över tolv.\n\nSekundvisaren darrar, som om den försökte gå vidare men inte fick.\n\nDu tittar på den tills du märker att du andas i samma takt som den darrar.'); }}
  ],
  [RADIO]: [
    {id:'mikrofonen', x:.58, y:.54, label:'Mikrofonen', key:true, when:s=>!s.k.e_radio,
      act:(s,a)=>a.ask('Lampan ON AIR lyser rött. Studion är tom. Stolen framför mikrofonen är utdragen åt dig.\n\nPå mixerbordet ligger en lapp: <em>Ellen, 00.13. Tre minuter. Tala tydligt.</em>\n\nRöda lampan blinkar en gång. Du är i sändning. Överallt i stan, i bilar som står i garage, i köksradioapparater som ingen har slagit på, hörs nu ett andetag.\n\nDitt.\n\nVad säger du till honom?','*', txt=>{ s.k.e_radio=String(txt).slice(0,80); a.sfx('static'); a.note('Radiohuset: jag var i sändning. Jag sa: '+s.k.e_radio);
        say(a,'Du säger: <em>'+esc(s.k.e_radio)+'</em>\n\nDin röst går ut över stan. Du hör den i lurarna, med en halv sekunds fördröjning, som en annan kvinna som härmar dig.\n\nSedan tystnad. Tre minuter, sa lappen. Det har gått en.\n\nI lurarna fortsätter sändningen. Ingen talar. Men det är inte tyst. Det är någon som lyssnar, så nära mikrofonen på andra sidan att du hör när han sväljer.'); }) },
    {id:'lurarna', x:.47, y:.8, label:'Hörlurarna', key:true, when:s=>s.k.e_radio&&!s.k.e_lurar,
      act:(s,a)=>a.say('Du sätter på dig hörlurarna. Sändningen går fortfarande.\n\nDin egen röst, igen, i repris, från för en minut sedan. Och under den, så lågt att du måste hålla andan, en till.\n\nNågon räknar. Långsamt, en siffra i taget, med pauser.\n\nHan andas in före sju. Han har alltid gjort det, när han räknar pengar i kassan, när han räknar trappsteg i mörkret. Du har retat honom för det.',
        ()=>MINNE(s,a,'e_lurar','Håll kvar rösten',['','Rösten går under bruset.','Den låter som vem som helst.','Det är bara brus.'],
          ()=>{ a.note('Hörlurarna: under min röst räknade han. Han andades in före sju. Jag kände igen honom');
            say(a,'Rösten kommer till tolv. Den väntar.\n\nDu säger det i mikrofonen, utan att tänka: <em>tretton</em>.\n\nDet blir alldeles tyst i lurarna. Inte brus. Tyst, som i ett rum där någon just har hört sitt namn.\n\nSedan bryts sändningen.'); },
          ()=>{ a.note('Hörlurarna: någon räknade under min röst. Jag kände inte igen den');
            say(a,'Rösten räknar vidare. Den är vänlig, och trött, och främmande.\n\nNär den kommer till tolv tar du av dig lurarna. Du vill inte höra resten. Du vet inte vem det är, och det känns som ett svek att lyssna på en främling räkna mitt i natten.\n\nPå mixerbordet ligger lappen kvar. Namnet på den är ditt. Bara ditt.'); })) }
  ],
  [KIOSK]: [
    {id:'telefonen', x:.27, y:.56, label:'Telefonen', key:true, when:s=>s.night>=3&&!s.k.e_kiosk,
      act:(s,a)=>a.choose('Kiosken ringer. Ett gammalt, metalliskt ringande, som det lät när du var liten.\n\nDu lyfter på luren.\n\nFörst ingenting. Sedan andning, nära. Sedan en barnröst som räknar, långsamt och noga, som när man leker kurragömma och inte får fuska.\n\nDen kommer till tolv. Den väntar.\n\nHan har berättat att han ringde härifrån en gång, när han var sex, mitt i natten. Han har aldrig berättat vem han ringde till.',
        [['Säg tretton',()=>{ s.k.e_kiosk=1; s.k.e_tretton=1; a.sfx('crack'); a.note('Telefonkiosken: ett barn räknade till tolv och väntade. Jag sa tretton. Rösten sa tack');
            say(a,'– Tretton, säger du.\n\nDet blir tyst. Sedan, alldeles nära, som om luren hölls mot en mun som är för stor för den:\n\n<em>– Tack.</em>\n\nDet klickar. Kopplingstonen. Du står kvar med luren tills den blir kall.\n\nDu har sagt något du inte borde ha sagt. Du vet inte vad.'); }],
         ['Lägg på',()=>{ s.k.e_kiosk=1; a.sfx('whisper'); a.note('Telefonkiosken: ett barn räknade till tolv. Jag lade på. Det ringde igen när jag gick');
            say(a,'Du lägger på.\n\nLuren är varm, som om någon har hållit den länge.\n\nNär du har gått tio meter börjar den ringa igen. Du vänder dig inte om. Den ringer hela vägen till hörnet, och när du svänger runt det slutar den, mitt i en signal, som om någon hade lyft på luren.'); }]]) }
  ],
  bro_start: [
    {id:'alven', x:.82, y:.55, label:'Älven', key:true, when:s=>s.night>=4&&!s.k.e_alven,
      act:(s,a)=>{ s.k.e_alven=1; a.sfx('swell'); a.note('Bron: det ångade ur älven. Vattnet var varmt. Ångan luktade saffran');
        say(a,'Vid kanten, där isen är tunn, har en råk öppnat sig. Det ångar ur den, svagt, som ur en kopp.\n\nDu sticker ner handen i råken. Vattnet är varmt. Som badvatten.\n\nÅngan luktar saffran. Som lussebullarna ni bakade i fjol, alldeles för många, för att han inte kunde sluta, och delade ut i trapphuset klockan elva på kvällen.\n\nDu vet inte varför du tänkte <em>ni</em>. Det har alltid bara varit du.'); }},
    {id:'porten', x:.4, y:.55, label:'Värmeverkets port', key:true, when:s=>s.night>=4&&s.k.e_alven&&!s.k.e_porten,
      act:(s,a)=>{ s.k.e_porten=1; a.sfx('breath'); a.note('Värmeverket: porten var igenfrusen. Därinne andades en maskin. Någon nynnade hans melodi');
        say(a,'Värmeverkets plåtport är igenfrusen. Den har inte öppnats på år.\n\nDu lägger örat mot plåten.\n\nDärinne andas något stort, långsamt, in och ut, med ett djupt ljud i järnet.\n\nOch i takt med andetagen nynnar någon. Fyra toner, om och om igen. Melodin han nynnar när han diskar. Han vet inte själv var den kommer ifrån. Han säger att den bara har funnits.\n\nDu slår på porten med handflatan. Nynnandet slutar.\n\nSedan börjar det igen. Lite fortare nu.'); }}
  ],
  [FALL]: [
    {id:'vaggen', x:.5, y:.44, label:'Väggen', key:true, when:s=>s.night>=5&&!s.k.e_vagg,
      act:(s,a)=>{ s.k.e_vagg=1; a.sfx('page'); a.note('Källaren under biblioteket: tolv rader om de försvunna. Den trettonde raden är nymålad och tom. Färgen var våt');
        say(a,'Väggen i källaren. Tolv rader, målade för hand, en för varje försvunnen sedan 1913. Inga namn. Bara det som stod i efterlysningarna.\n\n<em>Urmakare, 41 år. Telefonist, 19 år. Pojke, 8 år.</em>\n\nUnder den tolfte raden har någon målat en trettonde. Vit färg, ny, våt. Den glänser i lampljuset.\n\nDen är tom. Någon har målat linjen men inte skrivit något på den.\n\nDu lägger fingret på färgen. Den är varm. När du tar bort fingret är avtrycket kvar, och det ser ut som början på en bokstav.\n\nR.'); }}
  ],
  [TORN_T]: [
    {id:'trappan', x:.5, y:.62, label:'Trappan', key:true, when:s=>s.night>=9&&!s.k.e_trappa,
      act:(s,a)=>{ s.k.e_trappa=1; a.sfx('breath'); a.note('Tornet: varje trappsteg hade en ristad siffra. På det trettonde låg hans gamla barnvante');
        say(a,'Trappan upp i tornet är smal och brant. Varje steg har en siffra ristad i träet, ny, med något vasst.\n\nEtt. Två. Tre.\n\nDu räknar inte. Siffrorna räknar åt dig.\n\nPå det trettonde steget ligger en barnvante. Röd, tumvante, med en avklippt snodd.\n\nDen ska ligga i översta lådan i hallbyrån hemma. Han har sparat den sedan han var sex. Han sa att det var det enda han hade kvar från den vintern, och att han inte ville prata om varför.'); }}
  ],
  [TORN_U]: [
    {id:'hammaren', x:.58, y:.68, label:'Hammaren', key:true, when:s=>s.night>=9&&s.k.e_trappa&&!s.k.e_hammare,
      act:(s,a)=>a.say('Urverket. Kugghjul stora som bord, och mitt i alltihop den tunga hammaren som slår slagen.\n\nDen är fastkedjad. Och runt kedjan, knuten med en dubbel knut, sitter en randig halsduk med ett lagat hål.\n\nDen hänger i din hall. Du såg den i kväll.\n\nKnuten är hans. Han lärde dig den er första vinter, i hallen, med dina händer i sina, för att din halsduk alltid trillade av. Du har knutit den varje morgon sedan dess.',
        ()=>MINNE(s,a,'e_hammare','Håll kvar morgonen',['','Hammaren drar i kedjan.','Morgonen glider undan.','Det är bara en knut.'],
          ()=>{ a.note('Urverket: hans knut höll hammaren. Jag minns morgonen i hallen. Hans kalla händer. Så här, nej, så här');
            say(a,'Du minns morgonen. Hans händer, kalla från trapphuset, runt dina. Hans röst alldeles vid ditt öra: <em>så här. Nej. Så här.</em>\n\nKnuten håller. Hammaren lyfter, en centimeter, och stannar mot halsduken.\n\nDen slår inte.'); },
          ()=>{ a.note('Urverket: det var en knut runt en kedja. Jag vet inte vem som lärde mig den');
            say(a,'Det är en knut. Den är välgjord. Du kan den. Du vet inte varifrån.\n\nHammaren lyfter. Halsduken stramas åt, ullen knakar, och någonstans långt nere i stan slår en klocka ett slag för mycket.\n\nDu vet inte varför du gråter.'); })) }
  ],
  [KRYPTA]: [
    {id:'ljusen', x:.44, y:.5, label:'Ljusen', key:true, when:s=>s.night>=10&&!s.k.e_ljus,
      act:(s,a)=>a.choose('Kryptan är varm av ljus. Tretton ljus på en järnställning, i en rad. Tolv brinner.\n\nVid varje ljus en remsa papper med ett årtal. 1913. 1926. 1937. Ända fram till det tolfte.\n\nVid det trettonde står inget årtal. Remsan är tom.\n\nEn tändsticksask ligger bredvid. Det är en sticka kvar.',
        [['Tänd det',()=>{ s.k.e_ljus=1; s.k.e_tande=1; a.sfx('crack'); a.note('Kryptan: jag tände det trettonde ljuset. Lågan lutade sig mot dörren, som mot ett drag. Det fanns inget drag');
            say(a,'Stickan tar på första försöket.\n\nLågan står rakt upp en sekund. Sedan lutar den sig. Mot dörren, mot trappan upp, som mot ett drag.\n\nDet finns inget drag. Alla de andra tolv står stilla.\n\nPå den tomma remsan har det kommit ett årtal. Du har inte sett någon skriva.\n\n<em>2026</em>'); }],
         ['Låt det vara',()=>{ s.k.e_ljus=1; a.sfx('whisper'); a.note('Kryptan: jag lät det trettonde ljuset vara. När jag gick tändes det bakom mig');
            say(a,'Du lägger ner tändsticksasken.\n\nNär du står i trappan upp blir det ljusare bakom dig. Ett ljus till.\n\nDu vänder dig inte om. Du vet vilket det är.'); }]]) },
    {id:'rocken', x:.78, y:.45, label:'Rocken', key:true, when:s=>s.night>=10&&s.k.e_ljus&&!s.k.e_rock,
      act:(s,a)=>{ s.k.e_rock=1; a.sfx('page'); a.note('Kryptan: rocken från 1999. Han berättade om den natten en gång, i mörkret. Jag har aldrig sagt till någon vad barnet sa');
        say(a,'En rock på en krok i väggen. Lång, mörk, från nittiotalet. Snö på axlarna som inte har smält på tjugosju år.\n\nDu har aldrig sett den. Men du vet vad det är.\n\nHan berättade om den natten en enda gång. Första natten ni sov i samma säng, i mörkret, med ryggen mot dig, som om det var lättare så.\n\nHan var sex. En polispatrull hittade honom på en bänk på Stora Torget. Bredvid honom stod en kopp kaffe som ångade. Han sa en sak, om och om igen. Han berättade vad.\n\nOch att en man i en lång mörk rock hade stått vid bänken hela tiden och räknat med honom. Ingen annan såg mannen. Dagen efter var han efterlyst.\n\nDu har aldrig sagt det till någon. Du minns hans röst när han berättade.\n\nDu minns inte hans ansikte när han gjorde det.'); }}
  ],
  v69_73: [
    {id:'kartongen', x:.68, y:.8, label:'Kartongen', key:true, when:s=>s.night>=11&&!s.k.e_anmalan,
      act:(s,a)=>a.say('En arkivkartong i snön mitt i korsningen. Polisens stämpel på locket.\n\nÖverst ett formulär. <em>Anmälan om försvunnen person.</em> Datum: 14 december 2026. I morgon.\n\nSignalement: <em>Nattportier, 33 år. Jacka. Halsduk med lagat hål.</em>\n\nAnmälare: tomt. Namn på den försvunna: tomt.\n\nDet ligger en penna i kartongen. Du tar den. Du sätter den mot fältet för namnet.',
        ()=>MINNE(s,a,'e_anmalan','Håll kvar namnet',['','Pennan blir tung.','Bokstäverna kommer i fel ordning.','Fältet är tomt. Det har alltid varit tomt.'],
          ()=>{ s.k.e_anm=1; a.note('Hamngatan: jag skrev hans namn i anmälan. Och mitt eget som anmälare. Det står kvar');
            say(a,'Du skriver. Bokstav för bokstav, långsamt, som när man skriver ett namn man har skrivit tiotusen gånger och plötsligt måste tänka på varje bokstav.\n\nDet står kvar. Pennan har gått igenom pappret på ett ställe.\n\nUnder <em>Anmälare</em> skriver du ditt eget namn. För första gången på tretton nätter är det någon som saknar honom.\n\nLocket på kartongen lägger sig av sig självt. En stämpel, ny, röd, fortfarande blöt: <em>Mottagen.</em>'); },
          ()=>{ a.note('Hamngatan: jag satte pennan mot fältet för namnet. Ingenting kom. Jag lämnade det tomt');
            say(a,'Pennan står stilla mot pappret. Du vet att det ska stå något där. Du vet hur många bokstäver.\n\nDet kommer ingenting.\n\nTill slut skriver du det enda du vet säkert:\n\n<em>Han som bor hos mig.</em>\n\nNär du tittar igen har bläcket dragit ihop sig till en prick. Fältet är tomt.'); })) }
  ],
  v197_224: [
    {id:'bussen', x:.54, y:.56, label:'Bussen', key:true, when:s=>s.night>=11&&!s.k.e_buss,
      act:(s,a)=>{ s.k.e_buss=1; a.sfx('static'); a.note('Järnvägsgatan: nattbussen full av tomma kläder. Längst bak vid fönstret hans jacka och halsduken. Jag bankade på rutan');
        say(a,'Bussen står med motorn igång. Avgaserna hänger stilla i luften.\n\nInne i bussen sitter kläder. På varje säte. En rock, en klänning, en liten jacka med vantarna kvar i ärmarna. De sitter som människor sitter.\n\nLängst bak, vid fönstret, sitter hans jacka. Halsduken är knuten med hans dubbla knut.\n\nDu bankar på rutan. Hårt, med knytnäven, tills det gör ont.\n\nJackan rör sig inte. Men halsduken glider ner en bit, som när någon vänder på huvudet.\n\nBussen kör. Där den stod är snön orörd.'); }}
  ]
};

const E_FEED = [
  {id:'ef1b', night:1, at:900, from:'Kontakt utan namn', txt:()=>'är du vaken'},
  {id:'ef2', night:2, at:150, from:'Kontakt utan namn', txt:()=>'jag står utanför. imman sitter på fel sida'},
  {id:'ef3', night:3, at:140, from:'Kontakt utan namn', txt:()=>'det står två namn på dörren. läs det andra högt'},
  {id:'ef4', night:4, at:120, from:'Karlstads Energi', txt:()=>'Driftstörning: fjärrvärmen i centrala Karlstad kan påverkas i natt. Ånga kan förekomma vid Klarälven. Gå inte nära vattnet.'},
  {id:'ef5', night:5, at:160, from:'Stadsbiblioteket', txt:()=>'Din reservation finns att hämta i källaren. Ingång via järndörren. Vi har öppet hela natten.'},
  {id:'ef6', night:6, at:120, from:'Stadshotellet', txt:()=>'Hej Ellen. Nyckeln till 313 har saknats i sex nätter. I natt hänger den i facket igen. Vi rör den inte.'},
  {id:'ef7', night:7, at:120, from:'P4 Värmland', txt:()=>'Du är i sändning 00.13 från studion på Drottninggatan. Tala tydligt. Någon lyssnar.'},
  {id:'ef8', night:8, at:140, from:'Kontakt utan namn', txt:()=>'jag ser dig. du står bakom bänken. du har snö på axlarna'},
  {id:'ef9', night:9, at:120, from:'Domkyrkoförsamlingen', txt:()=>'Tornet är stängt för besökare. Trappan är öppen.'},
  {id:'ef10', night:10, at:150, from:'Kontakt utan namn', txt:()=>'jag berättade om 1999 en gång. bara för dig. kommer du ihåg vad jag sa'},
  {id:'ef11', night:11, at:140, from:'Polisen', txt:()=>'Har du någon att anmäla saknad? Svara inte på detta sms. Formuläret finns på Hamngatan.'},
  {id:'ef12', night:12, at:180, from:'Kontakt utan namn', txt:()=>'jag har nyckel'},
  {id:'ef13', night:13, at:200, from:'Kontakt utan namn', txt:()=>'räknar du också'}
];

const E_INTRO = {
  2:'Du vaknar i hallen. Du sitter på golvet med ryggen mot dörren, som om du har vaktat den.\n\nTelefonen säger 00.13.\n\nStövlarna står kvar på mattan. Snön i sulorna har inte smält. Den har inte ens blivit blöt.\n\n<span class="help">Natt 2 av 13. Det du har sett står i telefonen. Det är det enda du kan lita på.</span>',
  3:'Du vaknar i hallen. 00.13.\n\nI köket står två kaffekoppar på diskbänken. Du har bara druckit ur den ena.\n\nDu ställer in den andra i skåpet. Den är varm.\n\n<span class="help">Natt 3 av 13.</span>',
  4:'Du vaknar i hallen. 00.13.\n\nElementet under fönstret har slutat fungera. Det är kallt i hela lägenheten, utom på mattan framför stövlarna, där det är varmt som i en säng som någon just har lämnat.\n\n<span class="help">Natt 4 av 13.</span>',
  5:'Du vaknar i hallen. 00.13.\n\nDu har lagt fram två tallrikar på köksbordet. Du minns inte att du gjorde det. Du minns inte varför man skulle göra det.\n\n<span class="help">Natt 5 av 13.</span>',
  6:'<b>DEL II · RUMMET</b>\n\nDu vaknar i hallen. 00.13.\n\nDörren längst in i lägenheten står på glänt. Du vet inte vad som finns därinne. Det har alltid varit ett förråd.\n\nNej. Det var hans arbetsrum. Det var det.\n\n<span class="help">Natt 6 av 13.</span>',
  7:'Du vaknar i hallen. 00.13.\n\nPå kylskåpet sitter en teckning, ritad med krita av en barnhand. En ring, med tretton streck runt. Du vet inte vem som satte upp den.\n\nDu bor ensam. Du har alltid bott ensam. Du säger det högt, och det låter fel.\n\n<span class="help">Natt 7 av 13. Halva vägen.</span>',
  8:'Du vaknar i hallen. 00.13.\n\nDin kappa är redan på. Halsduken är redan knuten, med den dubbla knuten. Du har bestämt dig i sömnen. Du ska till torget.\n\n<span class="help">Natt 8 av 13.</span>',
  9:'<b>DEL III · TORNET</b>\n\nDu vaknar i hallen. 00.13.\n\nGenom väggarna hör du Domkyrkans klocka. Den slår inte. Den tickar, högt, som om tornet stod i rummet bredvid.\n\n<span class="help">Natt 9 av 13.</span>',
  10:'Du vaknar i hallen. 00.13.\n\nDu har skrivit något på din egen handflata med kulspetspenna. Det har suddats ut i sömnen. Bara den första bokstaven syns.\n\nR. Den betyder ingenting.\n\n<span class="help">Natt 10 av 13.</span>',
  11:'Du vaknar i hallen. 00.13.\n\nDörren längst in i lägenheten är stängd. Du vet inte vad som finns därinne. Det har alltid varit ett förråd.\n\n<span class="help">Natt 11 av 13.</span>',
  12:'<b>DEL IV · HALLEN</b>\n\nDu vaknar i hallen. 00.13.\n\nNågon har tänt lampan. Den har varit släckt i elva nätter. Under den står stövlarna, och spegeln har immat.\n\n<span class="help">Natt 12 av 13.</span>',
  13:'Du vaknar i hallen. 00.13.\n\nDet är tyst i lägenheten. Inte stilla. Tyst, som när någon håller andan.\n\nTelefonen visar ett sms som du inte har öppnat. Det har legat där länge.\n\n<span class="help">Natt 13 av 13. Den sista.</span>'
};
const E_END = {
  1:'Klockan slår ett.\n\nNär du kommer hem står stövlarna kvar. Du ställer dina bredvid. Det ser ut som det ska.\n\nDu vet inte varför det gör dig rädd.',
  2:'Klockan slår ett.\n\nLampan i hallen släcks av sig själv. Du låter den vara släckt.',
  3:'Klockan slår ett.\n\nDu ligger vaken på din sida av sängen och lyssnar på huset. Det låter som det brukar. Det är det som är fel.',
  4:'Klockan slår ett.\n\nPå morgonen ångar det ur brunnarna längs Älvgatan. Grannen säger att det är fjärrvärmen. Hon säger det två gånger.',
  5:'Klockan slår ett.\n\nDu ställer tillbaka den andra tallriken. Du är säker på att du har gjort det förut.',
  6:'Klockan slår ett.\n\nDu sover med nyckeln till 313 i handen. På morgonen har brickan lämnat ett märke i handflatan. Siffrorna är spegelvända.',
  7:'Klockan slår ett.\n\nPå morgonen säger radion att det var en störning i sändningen i natt. Tre minuter. Någon andades.',
  8:'Klockan slår ett.\n\nDet ligger snö på dina axlar när du kommer hem. Den smälter inte.',
  9:'Klockan slår ett.\n\nPå morgonen fattas ett slag. Ingen märker det utom du.',
  10:'Klockan slår ett.\n\nDu skriver det du minns på en lapp och sätter den på kylskåpet. På morgonen är lappen kvar. Du förstår inte vad det står.',
  11:'Klockan slår ett.\n\nNågon ringer på dörren klockan tre. När du öppnar är trappan tom. På mattan står ett par stövlar till.',
  12:'Klockan slår ett.\n\nDu sover i hallen, på golvet, med ryggen mot dörren. Du vaknar av att någon på andra sidan gör likadant.'
};

const E_ROAD = [
  {id:'e_grannen', sfx:'breath', txt:'I ett fönster på bottenvåningen står en granne i morgonrock och tittar ut. Du känner henne. Ni har hälsat i sju år.\n\nHon ser rakt på dig och känner inte igen dig. Hon drar för gardinen.\n\nGenom springan ser du att hon står kvar bakom den.'},
  {id:'e_barnvagn', sfx:'roll', txt:'En barnvagn står parkerad utanför en port, full av snö. Ingen har burit in den.\n\nI snön i vagnen ligger en napp. Den är varm.'},
  {id:'e_klockor', sfx:'tick', txt:'I ett skyltfönster hos en urmakare tickar alla klockor. Alla visar tretton över tolv.\n\nEn av dem går baklänges. Ett gammalt armbandsur med sprucket glas. Han har ett likadant i lådan i hallbyrån. Han säger att det stannade när han var sex.'},
  {id:'e_lapp', sfx:'page', txt:'På en lyktstolpe sitter en lapp, handskriven, plastad mot snön.\n\n<em>Har du sett någon? Ingen vet vem. Ring.</em>\n\nNumret är ditt.'},
  {id:'e_bil', sfx:'siren', txt:'En polisbil står tyst vid trottoaren med blåljusen på. Inget ljud.\n\nI baksätet ligger en grå filt, vikt. Precis som filten han beskrev, den enda gången han berättade om 1999.\n\nNär du går förbi glider rutan ner en centimeter. Ingen sitter i bilen.'},
  {id:'e_skor', sfx:'whisper', txt:'Mitt i gångbanan står ett par små kängor, uppställda, som framför en dörr.\n\nDu kliver runt dem. Tio meter senare står de framför dig igen. Lite större.'},
  {id:'e_kassa', sfx:'buzz', txt:'Din telefon surrar. Ett kvitto från Stadshotellets personalkafé:\n\n<em>2 kaffe. Betalt med ditt kort. 00.13.</em>\n\nDu har inte varit där i natt. Du har ingen anledning att vara där. Du köper aldrig två.'},
  {id:'e_fonster', sfx:'static', txt:'Alla fönster längs gatan är mörka utom ett. Där står någon med ryggen mot fönstret och håller upp en telefon mot glaset, utåt, mot dig.\n\nSkärmen visar ett sms som skrivs medan du tittar:\n\n<em>Kommer du hem efter passet?</em>'}
];

const E_WHISPERS = ['vem väntar du på','det är ingen där','du dukade för två','lampan i hallen','vad hette han','tretton','gå och lägg dig','det har alltid bara varit du','vems stövlar','du räknar inte','högra sidan av sängen'];

// de låsta dörrarna i Ellens stad
const OPEN = {[HALL]:()=>true, reception:s=>s.night>=2, [RUM]:s=>!!s.k.e_nyckel, [RADIO]:s=>s.night>=7, [KIOSK]:()=>true, [FALL]:s=>s.night>=5, [TORN_T]:s=>s.night>=9, [TORN_U]:()=>true, [KRYPTA]:s=>s.night>=10};
const LOCKED = 'Låst. Bakom dörren är det tyst, men det är en tystnad som lyssnar.';

// filmen vid midnatt: tolv slag i hårda klipp. Ellen ska inte räkna. Någon i hallen gör det.
// [bild, u, v, zoom, undertext, inomhus]
const E_HORROR = [
  ['inner/v142_276',.5,.5,1.04,'Det har snöat sedan i eftermiddags.'],
  ['hem_fonster',.42,.55,1.15],
  ['domkyrkan',.52,.33,1.7,'Vid midnatt slår alla klockor.'],
  ['hem_hall',.5,.35,1.1,null,1],
  ['stadshotellet',.5,.5,1.2,'Han har nattpasset.'],
  ['reception',.51,.72,1.6,null,1],
  ['hem_hall',.62,.82,1.7,'Någon i hallen räknar.',1],
  ['bro_mitt',.5,.5,1.1],
  ['torget',.3,.69,1.6,'Rösten är hans.'],
  ['hem_hall',.72,.37,2.0,null,1],
  ['hem_tror',.47,.45,1.4,'Han räknar fel.'],
  ['hem_hall',.39,.46,2.4,'Tolv.',1]];

const SMS_TXT = {kommer:'Kommer du hem efter passet? Jag kan inte sova.', huset:'Huset låter konstigt i natt.', lampan:'Jag låter lampan i hallen vara tänd.'};
const SMS_REPLY = {kommer:'Jag kommer vid ett. Sov nu.', huset:'Vad låter konstigt?', lampan:'Lägg dig. Jag har nyckel.'};
const ROBIN_REPLY = {ett:'Jag kommer vid ett. Sov nu.', nyckel:'Lägg dig. Jag har nyckel.', konstigt:'Vad låter konstigt?'};

function actEndEllen(s){
  const gl=s.k.gl||0, P=OTHER&&OTHER.k||{};
  if(s.k.slut==='namn'&&gl<3) return 'Du säger det.<br><br>Hans namn. Det har legat i munnen i tretton nätter, som en sten. Det är kort. Du har sagt det tiotusen gånger, i trapphuset, i telefonen, i sömnen.<br><br>Klockan slår tolv. Det trettonde slaget kommer aldrig.<br><br>Torget fylls av ljud. En bilradio, skratt, någon som springer efter en buss. Ingen tittar på dig.<br><br>Bakom dig, i snön, säger någon ditt namn. Två gånger, som för att vara säker.<br><br>Du vänder dig inte om. Inte än. Du står kvar och låter det vara sant en stund till.'
    +(P.slut?'<br><br>Morgonen efter står hans stövlar på hallmattan. De är torra. Tårna pekar in mot lägenheten.':'<br><br>Morgonen efter står stövlarna kvar på mattan. Snön i sulorna har smält, för första gången. Det är en liten pöl. Du torkar inte upp den på flera dagar.');
  if(s.k.slut==='namn') return 'Du öppnar munnen för att säga det.<br><br>Det finns ingenting där. Inte ens formen av det. Bara en känsla av att ha glömt en sak man skulle köpa.<br><br>Du säger ett namn. Det är ditt eget.<br><br>Klockan slår tretton. Runt torget slutar alla räkna, och går hem, och släcker.<br><br>Morgonen efter dukar du fram en tallrik. I hallen står ett par stövlar som du inte känner igen, storlek fyrtiotre. Du bär ner dem till soprummet.<br><br>De är torra. De har aldrig varit blöta.';
  if(s.k.slut==='rakna') return 'Du räknar med dem. Högt, så att det hörs.<br><br>Tio. Elva. Tolv.<br><br>Tretton.<br><br>Torget är tomt. Riktigt tomt. Inga fönster, inga ljud, ingen bilradio. Snön faller utan att lägga sig.<br><br>På bänken står en kopp kaffe som ångar.<br><br>Någonstans i den riktiga staden vaknar han på en bänk, i sin vinterjacka och halsduken med det lagade hålet. Det är morgon. Någon har lagt en filt om hans axlar.<br><br>Han sitter länge och försöker minnas vem som räknade i stället.'
    +(gl>=3?'<br><br>Han kommer aldrig på det.':'<br><br>På vägen hem, på Älvgatan, stannar han framför ett köksfönster. Det är mörkt. På glaset, i imman, på utsidan, står det något skrivet med ett finger.<br><br>Han läser det två gånger.');
  if(s.k.slut==='sova') return 'Du går hem. Du låser. Du lägger nyckeln i skålen i hallen, där den ska ligga.<br><br>Du lägger dig, på din sida av sängen. Klockan slår, långt borta. Du räknar inte. Du har aldrig räknat.<br><br>Morgonen efter är hallmattan tom. Kroken bredvid din kappa är tom. Rummet längst in i lägenheten är ett förråd.<br><br>Det har alltid varit ett förråd.<br><br>Det enda som är fel är att du sover på vänster sida, alldeles ytterst, och att du köper två koppar kaffe på stationen varje morgon och står med den ena i handen tills den har kallnat.';
  return 'Klockan slår ett.<br><br>Du står kvar på torget. Det har slutat snöa. Bänken är tom, muggen är kall.<br><br>Du väntar till morgonen. Ingen kommer.<br><br>Du vet inte vem du väntade på. Du vet bara att du skulle ha kommit ihåg det, och att det var viktigt, och att det inte går att få tillbaka.';
}

function apply(){
  STEPS.length=0; STEPS.push(...E_STEPS);
  HINTS.length=0; HINTS.push(...E_STEPS.map(x=>x.hint), ['Natten har inget mer att be dig om.','']);
  for(const k of Object.keys(SPOTS)) delete SPOTS[k]; Object.assign(SPOTS,E_SPOTS);
  for(const k of Object.keys(CALLS)) delete CALLS[k];
  FEED.length=0; FEED.push(...E_FEED);
  for(const k of Object.keys(NIGHT_INTRO)) delete NIGHT_INTRO[k]; Object.assign(NIGHT_INTRO,E_INTRO);
  for(const k of Object.keys(NIGHT_END)) delete NIGHT_END[k]; Object.assign(NIGHT_END,E_END);
  ROAD.length=0; ROAD.push(...E_ROAD);
  for(const k of Object.keys(GAS)) delete GAS[k];
  for(const k of Object.keys(NODE_KIMG)) delete NODE_KIMG[k];
  WHISPERS.length=0; WHISPERS.push(...E_WHISPERS);
  for(const d of STORY_NODES){ const o=OPEN[d.id]; d.needs=o||(()=>false); if(!o) d.locked=d.id==='verk'?'Plåtporten är igenfrusen. Bakom den andas något, långsamt. Någon nynnar i takt med andetagen.':LOCKED; }
  for(const o of [NODE_TEXT,NODE_SPOTS,PATH_TEXT,STREET_TEXT,ECHOES]) for(const k of Object.keys(o)) delete o[k];
  POSTS.length=0;
  Object.assign(ACT,{name:'Ellen',kick:'SLUT',next:'KLOCKAN 13 · ELLEN',done:s=>!!s.k.slut});
  Object.assign(ROLE,{id:'ellen', start:HALL, kick:'Hallen', anc:{u:.62,v:.8},
    wake:()=>E_INTRO[2], wakeDefault:'Du vaknar i hallen. 00.13.', actEnd:actEndEllen, callsTitle:'Samtal',
    caught:'Du blinkar.\n\nNär du öppnar ögonen står du i hallen igen, med handen på dörrhandtaget. Du minns inte vägen hem.\n\nKlockan slår ett, fast det är för tidigt.',
    intro:{kick:'ÄLVGATAN · 13 DECEMBER', lead:'Varje natt vaknar du i hallen klockan 00.13. Varje natt minns du lite mindre av honom.', small:'I natt är det du som blir kvar.'},
    // kallstarten: över bilden av köksfönstret, där hon själv sitter
    cold:['Älvgatan, Karlstad<br><span>12 december 2026 · 23.41</span>','Han har nattpasset på Stadshotellet. Han brukar vara hemma strax efter ett.','Det är sju år sedan ni flyttade in i lägenheten han växte upp i. Han har aldrig velat byta.','Huset låter konstigt i natt.<br>Som om någon står i hallen och väntar.','<span>Om tretton minuter har han aldrig funnits</span>'],
    coldImg:'img/hem_fonster_m.jpg',
    horror:E_HORROR, face:['hem_hall',.72,.33,3.2], horrorEnd:{n:'hem_hall',u:.5,v:.42,z:1.04,title:{k:'Någon i hallen räknade till tretton',h:'Klockan 13',p:'Ellen'}},
    pro:{place:'Älvgatan, köket', time:'23:41',
      start:'Köket, 23.41.\n\nDu kan inte sova. Teet har kallnat. Du har hans tröja på dig, den du alltid tar när han jobbar natt.\n\nI hallen står lampan tänd. Du ser strimman under köksdörren.\n\nHuset låter konstigt. Inte ljud. Mer som att det har slutat låta. Kylskåpet, elementen, grannen ovanför som alltid går och lägger sig sent. Allt har tystnat på en gång, som när ett rum lyssnar.',
      smsKick:'Sms · till honom', sms:'Du tar telefonen. Du skriver till honom.',
      replies:Object.entries(SMS_TXT),
      after:k=>{ const r=(OTHER&&ROBIN_REPLY[OTHER.k.svar])||SMS_REPLY[k]; return 'Du skriver: <em>'+esc(SMS_TXT[k])+'</em>\n\nHan svarar direkt:\n\n<em>'+esc(r)+'</em>\n\nDu ser att han skriver något mer. Tre prickar. De försvinner. De kommer tillbaka. De försvinner.'; },
      bed:'Du lägger dig. Hans sida av sängen är kall. Lampan i hallen får vara tänd.\n\nKlockan blir tolv. Kyrkklockorna slår, genom fönstret, som alltid.\n\nDu räknar inte. Du har aldrig räknat.\n\n<span class="help">Räkna inte. Rör inte skärmen medan klockan slår.</span>',
      wake:n=>'Du står i hallen. Du vet inte hur du kom hit från sängen.\n\n'+(n>0?'Du räknade. Du har aldrig räknat förut. Du kom till '+n+', och någon alldeles innanför dörren räknade vidare åt dig. <em>Tretton.</em>':'Du räknade inte. Någon annan gjorde det, här i hallen, alldeles innanför dörren, med hans röst. <em>Tretton.</em>')+'\n\nTelefonen i handen säger <em>00.13</em>. Ytterdörren är låst. Nyckeln sitter i, på insidan, där du satte den.\n\nPå mattan står hans vinterstövlar. Blöta. På kroken hänger hans jacka och halsduken du stickade.\n\nHan är inte hemma. Han skulle komma vid ett.\n\nDu vet vem han är. Du vet det.\n\nDet är bara namnet som inte kommer.\n\n<span class="help">Gå med pilarna i bilden eller W A S D. Rör vid det som lyser. Klockan går bara när du går.</span>'},
    countLabel:'Räkna inte', firstSms:'<em>räknade du också?</em>', firstSmsFrom:'Sms · kontakt utan namn', firstToast:'Det som står i telefonen är det enda du kan lita på.'});
}
if(ELLEN) apply();
