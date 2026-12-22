import {readPair} from './runtime.mjs?v=80';
import {bench,mirror,lastMemory,ellenEnd,remembered} from './minnen.mjs?v=84';
// KLOCKAN 13 · Ellens sida. Väljs på startskärmen (?ellen). Egen sparplats.
// Ellen är Robins flickvän. De bor i Robins barndomslägenhet på Älvgatan. Hon är kvar i den riktiga staden och glömmer honom, natt för natt.
// Inga namn: hans namn står aldrig i texten. Inga ansikten. Skräcken är det som saknas.
// Samma 13 nätter, samma gator. Det Robin skrev (imman, hallspegeln, svaret på sms:et) läses ur hans sparning.
// Början är byggd som Robins: kallstart, sms i köket 23.41, klockslagen i hårda klipp (räkna inte), och hallen 00.13.
// Minnesprov (håll kvar) natt 3, 5, 7, 9 och 11: släpper du glömmer Ellen (s.k.gl). Slutet beror på hur mycket som finns kvar.
import {SOMMAR,WHY,STEPS,SPOTS,CALLS,FEED,NIGHT_INTRO,NIGHT_END,ACT,STORY_NODES,ROAD,GAS,HINTS,WHISPERS,ROLE,NODE_KIMG,HOME,WINDOW,HALL,RUM,RADIO,KIOSK,FALL,TORN_T,TORN_U,KRYPTA} from './story.js?v=84';
import {NODE_TEXT,NODE_SPOTS,PATH_TEXT} from './places.js?v=9';
import {POSTS,ECHOES} from './lore.js?v=11';
import {STREET_TEXT} from './gator.js?v=1';

export const ELLEN = typeof location!=='undefined' && /[?&]ellen\b/.test(location.search);

// det Robin har skrivit, om det finns ett sådant spel i den här webbläsaren
const OTHER = (()=>{
  try{
    const key='k13next:inner:3';
    return readPair(localStorage,key,key+':bak',raw=>{
      try{const o=JSON.parse(raw);return o?.v===2&&o.k&&o.f&&Array.isArray(o.inv)?o:null}catch{return null}
    }).best;
  }catch{return null}
})();
const otherImma = () => { const im=OTHER&&OTHER.imma||{}; const v=Object.keys(im).sort((a,b)=>a-b).map(k=>im[k]).find(x=>x&&String(x).trim()); return v?String(v).trim():''; };
const otherHall = () => (OTHER&&OTHER.k.hallord&&String(OTHER.k.hallord).trim())||'';
const esc = t => String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// lurarna i radiohuset: sök rösten under bruset (rost.js). Svaret är detsamma som för minnesproven. Utan 3D används det gamla provet.
const ROSTEN = (s,a,near,win,lose) => { const old=()=>MINNE(s,a,'e_lurar','Håll kvar rösten',near,win,lose); if(!a.rost) return old();
  a.rost(r=>{ if(!r||r.result==='ingen3d') return old();
    if(r.result==='klar'){ s.k.e_lurar=1; s.k.minne=(s.k.minne||0)+1; return win(); }
    if(r.result==='tappad'){ s.k.e_lurar=1; s.k.gl=(s.k.gl||0)+1; a.sfx('glitch'); return lose(); }
    say(a,'Du tar av dig lurarna. I dem, på bordet, räknar någon vidare.'); }); };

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
  {id:'e_halsduk', goal:'Ta med halsduken till Domkyrkans västportal', node:'dom_port', hint:['Du minns garnet. Du minns inte vems hals.','Välj Halsduken vid västportalen. Håll kvar.']},
  {id:'e_vagg', goal:'Källaren under Stadsbiblioteket. Väggen', node:FALL, hint:['Tolv rader. Den trettonde är ny.','Gå in genom järndörren vid Stadsbiblioteket och rör vid väggen.']});
N(6,
  {id:'e_nyckel', goal:'Nyckeln till 313 hänger i facket igen', node:'reception', hint:['Det har varit tomt i sex nätter.','Rör vid nyckelfacken bakom disken på Stadshotellet.']},
  {id:'e_313', goal:'Gå upp i rum 313', node:RUM, hint:['Jackan hänger på stolen.','Gå trappan upp till 313 och rör vid jackan på stolen.']});
N(7,
  {id:'e_radio', goal:'Radiohuset på Drottninggatan. Du ska vara i sändning', node:RADIO, hint:['Lampan ON AIR lyser. Mikrofonen väntar på dig.','Gå till radiohuset på Drottninggatan och rör vid mikrofonen.']},
  {id:'e_lurar', goal:'Lyssna på sändningen', node:RADIO, hint:['Under din röst finns en till.','Rör vid hörlurarna i radiohuset. Han andas in före sju.']});
N(8,
  {id:'e_farja', goal:'Gamla färjeläget. Någon har knutit fast linan', node:'orr_farjelaget', hint:['Ingen färja har gått härifrån på femtio år. Linan är ny.','Gå till Gamla färjeläget på Orrholmen och rör vid linan.']},
  {id:'e_bakom', goal:'Stå bakom bänken på torget', node:'torget', hint:['Snön ska ligga på dina axlar när det är klart.','Gå till Stora Torget och rör vid platsen bakom bänken.']});
N(9,
  {id:'e_trappa', goal:'Domkyrkans torn är öppet. Gå upp', node:TORN_T, hint:['Varje trappsteg har en siffra.','Gå in genom Domkyrkans port, in i tornet, och rör vid trappan.']},
  {id:'e_hammare', goal:'Urverket. Något är fastknutet vid hammaren', node:TORN_U, hint:['Knuten är hans. Han lärde dig den.','Gå upp till urverket och rör vid hammaren. Håll kvar.']});
N(10,
  {id:'e_ljus', goal:'Kryptan under Domkyrkan. Tretton ljus', node:KRYPTA, hint:['Tolv brinner.','Gå in i Domkyrkan, ner i kryptan, och rör vid ljusen.']},
  {id:'e_rock', goal:'Rocken i kryptan. Du har hört om den', node:KRYPTA, hint:['Natten 1999. Han berättade om den en gång.','Rör vid rocken i kryptan.']});
N(11,
  {id:'e_anmalan', goal:'Polisens arkivkartong på Hamngatan. Ett formulär väntar', node:'v69_73', hint:['Fältet för den saknade är tomt.','Gå till Hamngatan och rör vid kartongen. Håll kvar.']},
  {id:'e_buss', goal:'Spela upp filmen på västra Kungsgatan', node:'kung_vast', hint:['Längst bak, vid fönstret.','Gå till Kungsgatan mot väster och välj Filmen.']});
N(12,
  {id:'e_spegel', goal:'Hallspegeln har immat. Inifrån', node:HALL, hint:['Någon har skrivit till dig.','Rör vid spegeln i hallen och skriv ett svar.']},
  {id:'e_skolan', goal:'Ett fönster lyser i Orrholmens skola', node:'orr_skolan', hint:['Han gick där. Klassrummet längst upp.','Gå till Orrholmens skola och rör vid det tända fönstret.']});
// Ellens hemlighet och mötet natt 7: hon hittar efterlysningen från 1999 innan Robin förstår vem mannen var
{ const i=E_STEPS.findIndex(x=>x.id==='ett7'); E_STEPS.splice(i,0,{id:'e_lada', goal:'Öppna tidningsarkivet vid Stadsbiblioteket', node:'bibl', done:s=>!!s.k.e_lada||s.night>7, hint:['Han berättade aldrig vem mannen i rocken var.','Gå till Stadsbiblioteket och välj Arkivet.']}); }
E_STEPS.push({id:'e_sista', goal:'Den sista natten. Gå till bänken på torget innan klockan slår', node:'torget', done:s=>!!s.k.slut,
  hint:['Klockan slår tretton för sista gången.','Gå till bänken på Stora Torget och välj.']});

const say = (a,t) => a.say(t);
const E_SPOTS = {
  [HALL]: [
    {id:'stovlarna', x:.62, y:.85, label:'Stövlarna', key:true, when:s=>!s.k.e_stovlar,
      act:(s,a)=>{ s.k.e_stovlar=1; a.sfx('breath'); a.note('Hallen, 00.13: hans vinterstövlar på mattan. Blöta. Snön på dem smälter inte. Han är inte hemma');
        say(a,'Vinterstövlar, storlek fyrtiotre. Hälarna nedslitna på insidan, för att han går med tårna utåt. De är blöta. Snön i sulorna smälter inte.\n\nTårna pekar in mot lägenheten, som när han har kommit hem och ställt av sig. Du ropar. Sovrummet är tomt. Köket är tomt. Hans jacka hänger på kroken.\n\nHan är inte hemma. Stövlarna är hemma.'); }},
    {id:'dorren', x:.11, y:.48, label:'Dörren', key:true, when:s=>s.night>=3&&!s.k.e_dorr,
      act:(s,a)=>a.say('På insidan av dörren sitter den gamla namnskylten, den ni skruvade ner när ni satte upp en ny med bara efternamnet. Han ville spara den. Han sa att den var den första saken som var er.\n\nTvå rader i mässing. Den första är ditt namn.\n\nDen andra läser du, och läser igen. Bokstäverna står stilla. Det är de som inte vill stanna i dig.',
        ()=>MINNE(s,a,'e_dorr','Håll kvar namnet',['','Bokstäverna glider isär.','Du minns rösten men inte namnet.','Det är ett annat namn nu.'],
          ()=>{ a.note('Dörren: jag läste den andra raden två gånger. Namnet satt kvar. Jag sa det högt i hallen');
            say(a,'Du säger det högt. En gång. Två gånger, för att vara säker. Det låter konstigt i den tomma hallen. Men det sitter kvar.\n\n<!--ljud:step-->Inne i lägenheten, längst in, knäpper golvet. En gång.\n\nSom när någon flyttar tyngden från ena foten till den andra.'); },
          ()=>{ a.note('Dörren: den andra raden. Jag läste den och den var borta innan jag hann säga den');
            say(a,'Du blinkar.\n\nDen andra raden är kvar. Mässingen, skruvarna, bokstäverna. Men när du läser dem är det bara bokstäver. De sitter ihop till ingenting.\n\nI köket står två kaffekoppar på diskbänken. Du minns inte att du tog fram den andra.'); })) },
    {id:'spegeln', x:.54, y:.33, label:'Hallspegeln', key:true, when:s=>s.night>=12&&!s.k.e_spegel,
      act:(s,a)=>{ const ord=otherHall();
        a.ask('Spegeln har immat. Inifrån, som om någon har stått alldeles framför den på andra sidan glaset och andats länge. I imman står det skrivet med ett finger. Bokstäverna är spegelvända. De är skrivna till dig.\n\n<em>'+esc(ord||'hej')+'</em>\n\nDu lyfter fingret. Du kan svara.','*', txt=>{ s.k.e_spegel=1; s.k.e_svar=String(txt).slice(0,40); a.sfx('whisper'); a.note('Hallspegeln: det stod '+(ord||'hej')+'. Jag svarade '+s.k.e_svar);
          say(a,'Du skriver: <em>'+esc(s.k.e_svar)+'</em>\n\nDina bokstäver hamnar bredvid hans. Sedan torkar någon bort sin egen text på andra sidan, långsamt, med handflatan.\n\n'+(mirror(s.k,OTHER?.k)||'Avtrycket av handen stannar kvar i imman. Den är större än din. Du lägger din hand i den. Glaset är varmt på hans sida.')); }); }},
    {id:'stovlarna2', x:.62, y:.85, label:'Stövlarna', when:s=>s.night>=12&&s.k.e_spegel&&!s.k.e_vand,
      act:(s,a)=>{ s.k.e_vand=1; a.sfx('breath'); a.note('Natt 12: stövlarna i hallen har vänt sig. Tårna pekar mot dörren. Som när han ska gå');
        say(a,'Stövlarna har vänt sig. Tårna pekar mot dörren nu. Snön i sulorna har frusit till is.\n\nSå ställer han dem när han ska gå. Du ställer dem rätt igen, mot lägenheten.\n\n<!--ljud:step-->När du har gått in i köket hör du det bakom dig. Två små ljud. Gummi mot trägolv.'); }}
  ],
  [WINDOW]: [
    {id:'fonstret', x:.5, y:.43, label:'Köksfönstret', key:true, when:s=>!s.k.e_fonster,
      act:(s,a)=>{ s.k.e_fonster=1; a.sfx('static'); a.note('Köksfönstret utifrån: köket var tänt och tomt. Min stol var utdragen. Jag satt där för en minut sedan');
        say(a,'Du står ute på gatan i nattlinnet och kappan. Snön når över anklarna. Du känner den inte.\n\nKöket är tänt och tomt bakom imman. Ingen sitter vid bordet. Där du satt för en minut sedan är glaset tätare, som efter någons andedräkt.\n\n<!--ljud:buzz-->I din ficka surrar telefonen. Ditt sms, skickat 23.41, från dig till honom. Det har kommit fram till dig.'); }},
    {id:'imman', x:.5, y:.43, label:'Imman', key:true, when:s=>s.night>=2&&!s.k.e_imma,
      act:(s,a)=>{ s.k.e_imma=1; const w=otherImma(); a.sfx('whisper'); a.note('Köksfönstret: någon hade skrivit i imman på utsidan av glaset: '+(w||'ELLEN'));
        say(a,'Glaset har immat, på utsidan, i den här kylan. Någon har skrivit i imman med ett finger, från gatan, där du står nu: <em>'+esc(w||'ELLEN')+'</em>\n\nDu känner igen handstilen. Den sitter på hundra lappar på kylskåpet. <em>Köpt mjölk. Glöm inte nyckeln. Puss.</em>\n\nInne i köket lyser lampan. Du släckte den innan du gick.'); }}
  ],
  torget: [
    {id:'bank', x:.30, y:.69, label:'Bänken', key:true, when:s=>!s.k.e_banken,
      act:(s,a)=>{ s.k.e_banken=1; a.sfx('swell'); a.note('Stora Torget: på bänken hans kaffe från Stadshotellet. Varmt. I snön på bänken en grop efter någon som suttit där');
        say(a,'Mitt på torget står något mörkt, högt som en människa, utan kanter. Annars är torget tomt. På bänken står en pappmugg från Stadshotellet. Den är varm genom vanten.\n\nTräet på bänken är varmt, som efter någon som har suttit här länge. Du sätter dig.\n\n<!--ljud:whisper-->En klocka börjar slå. Du räknar inte. Men alldeles bredvid dig räknar någon, tyst, med läpparna.'); }},
    {id:'bakom', x:.37, y:.6, label:'Bakom bänken', key:true, when:s=>s.night>=8&&!s.k.e_bakom&&(s.night>8||s.k.vinter_e_ih_bryggudden),
      act:(s,a)=>a.choose((s.k.vinter_e_ih_bryggudden?'Du gör som rösten vid Bryggudden sa. Du ställer dig bakom bänken.':'Du ställer dig bakom bänken. Du vet inte varför. Det är bara där man ska stå.')+' Snön lägger sig på dina axlar.\n\n<!--ljud:breath-->På bänken ångar en pappmugg. Ångan stiger rakt upp. Ingen sitter där. Ändå hör du någon andas, alldeles framför muggen.\n\n'+(bench(s.k,OTHER?.k)||'Det ligger snö tjockt på dina axlar nu, som på någon som har väntat.'),
        [['Lägg handen på bänken',()=>{ s.k.e_bakom=1; s.k.e_hand=1; a.sfx('breath'); a.note('Bakom bänken: jag lade handen på bänken. Den var varm, som en rygg');
            say(a,'Du lägger handen på ryggstödet. Det är varmt. Som hans rygg genom jackan, när du lägger handen där i kön på Ica.\n\nNågot under din hand stelnar. Håller andan.\n\nDu tar inte bort handen. Du står så tills du inte längre känner fingrarna.'); }],
         ['Säg något',()=>{ s.k.e_bakom=1; a.sfx('whisper'); a.note('Bakom bänken: jag försökte säga hans namn. Det enda som kom var: jag är här');
            say(a,'Du öppnar munnen för att säga hans namn.\n\nDet som kommer är: <em>Jag är här.</em>\n\n<!--ljud:breath-->Alldeles framför dig andas någon ut, långsamt. Som när någon böjer huvudet.'); }]]) },
    {id:'final', x:.30, y:.69, label:'Bänken', key:true, when:s=>s.night>=13&&!!s.k.e_rad&&!s.k.slut,
      act:(s,a)=>lastMemory(s,a,()=>a.choose((s.k.utrop==='svara'?'Från bänken hör du ditt eget glada ”ja”. Någon har redan svarat åt dig.':s.k.utrop==='tiga'?'Du känner igen pausen efter ditt namn. Som i gallerian. Den här gången bestämmer du när tystnaden tar slut.':'Det är den sista natten. Du vet det på samma sätt som man vet att det har slutat snöa, utan att titta.')+'\n\n<!--fx:strike-->Klockan i Domkyrkan börjar slå. Ett. Två. Runt torget, i fönstren och portarna, räknar folk. Du ser dem inte. Du hör läpparna.\n\nDu har tolv slag på dig.'+remembered(s.k),
        [['Säg hans namn',()=>{ s.k.slut='namn'; s.k.andraslut=OTHER?.k.slut||''; a.end(); }],
         ['Räkna med dem',()=>{ s.k.slut='rakna'; s.k.andraslut=OTHER?.k.slut||''; a.end(); }],
         ['Gå hem och lägg dig',()=>{ s.k.slut='sova'; s.k.andraslut=OTHER?.k.slut||''; a.end(); }]])) }
  ],
  reception: [
    {id:'gastbok', x:.2, y:.86, label:'Gästboken', key:true, when:s=>s.night>=2&&!s.k.e_gastbok,
      act:(s,a)=>{ s.k.e_gastbok=1; a.sfx('page'); a.note('Stadshotellet: kvällens sista rad i gästboken, i hans handstil. Under den en rad till, nyskriven: Ellen. Väntar');
        say(a,'Receptionen är tänd men tom. I gästboken, kvällens sista rad, i hans lutande handstil: <em>Rum 13. Ingen gäst.</em>\n\nUnder den en rad till. Bläcket glänser fortfarande: <em>Ellen. Väntar.</em>\n\nDet är inte hans handstil. Det är inte någons. Bokstäverna är för jämna, som om någon har övat på dem länge.'); }},
    {id:'koppen', x:.51, y:.75, label:'Koppen', key:true, when:s=>s.night>=2&&s.k.e_gastbok&&!s.k.e_skylten,
      act:(s,a)=>{ s.k.e_skylten=1; a.sfx('tick'); a.note('Disken: hans kaffe som ångade och hans namnskylt. R. Ek. Jag vet inte längre vad R står för');
        say(a,'En kopp kaffe på disken. Den ångar. Bredvid ligger hans namnskylt i mässing: <em>R. Ek · Nattportier</em>\n\nEk. Det har du skrivit på julkort i sju år, bredvid ditt eget namn. R.\n\nDu går igenom alfabetet. Du kommer till R och stannar, och det finns ingenting där. En dörr till ett rum utan golv.'); }},
    {id:'facken', x:.1, y:.34, label:'Nyckelfacken', key:true, when:s=>s.night>=6&&!s.k.e_nyckel,
      act:(s,a)=>{ s.k.e_nyckel=1; a.sfx('tick'); a.note('Nyckelfacken: 313 hängde där igen efter sex nätter. Jag tog den');
        say(a,'Nyckelfacken bakom disken. Alla nycklar hänger där de ska. Utom en, som inte har hängt här på sex nätter: <em>313</em>\n\nBrickan är varm, som om någon har hållit den hela vägen ner för trapporna och just gått.\n\nDu tar den.'); }}
  ],
  [RUM]: [
    {id:'jackan313', x:.69, y:.67, label:'Jackan på stolen', key:true, when:s=>!s.k.e_313,
      act:(s,a)=>{ s.k.e_313=1; a.sfx('page'); a.note('Rum 313: hans uniformsjacka på stolen. I fickan ett foto av oss i backen vid Sandgrund. Hans ansikte var bortnött');
        say(a,'Rummet är kallt. Väggklockan har stannat. På stolen hänger hans uniformsjacka. I innerfickan ett fotografi, vikt på mitten.\n\nNi två i backen nedanför Sandgrund, er första vinter. Du sitter på en kälke och skrattar så att du blundar. Han drar, vänd mot kameran.\n\nDär hans ansikte ska vara har fotot nötts bort, som av en tumme, natt efter natt. Det är din tumme. Du vet det, för du gör det nu.'); }},
    {id:'klockan', x:.48, y:.2, label:'Väggklockan', when:s=>!s.f.e_kl,
      act:(s,a)=>{ s.f.e_kl=1; a.sfx('tick'); say(a,'Väggklockan har stannat, på fel tid. I dammet på glaset har någon skrivit med fingret: <em>00.13</em>.\n\nSiffrorna är små och prydliga. Hans ettor har en liten flagga upptill. Den här har det också.\n\nDu tittar på dem tills du märker att du håller andan.'); }}
  ],
  [RADIO]: [
    {id:'mikrofonen', x:.58, y:.54, label:'Mikrofonen', key:true, when:s=>!s.k.e_radio,
      act:(s,a)=>a.ask('Lampan ON AIR lyser rött. Studion är tom. Stolen är utdragen åt dig. På mixerbordet: <em>Ellen, 00.13. Tre minuter. Tala tydligt.</em>\n\n<!--ljud:static-->Du är i sändning. Överallt i stan, i köksradioapparater som ingen har slagit på, hörs nu ett andetag. Ditt.\n\nVad säger du till honom?','*', txt=>{ s.k.e_radio=String(txt).slice(0,80); a.sfx('static'); a.note('Radiohuset: jag var i sändning. Jag sa: '+s.k.e_radio);
        say(a,'Du säger: <em>'+esc(s.k.e_radio)+'</em>\n\nDin röst går ut över stan. Du hör den i lurarna, med en halv sekunds fördröjning, som en annan kvinna som härmar dig.\n\nI lurarna fortsätter sändningen. Ingen talar. Men någon lyssnar, så nära mikrofonen på andra sidan att du hör när han sväljer.'); }) },
    {id:'lurarna', x:.47, y:.8, label:'Hörlurarna', key:true, when:s=>s.k.e_radio&&!s.k.e_lurar,
      act:(s,a)=>a.say('Du sätter på dig hörlurarna. Din egen röst, i repris. Och under den, så lågt att du måste hålla andan, en till.\n\nNågon räknar. Långsamt, en siffra i taget, med pauser.\n\nHan andas in före sju. Han har alltid gjort det, när han räknar pengar i kassan, när han räknar trappsteg i mörkret.',
        ()=>ROSTEN(s,a,['','Rösten går under bruset.','Den låter som vem som helst.','Det är bara brus.'],
          ()=>{ a.note('Hörlurarna: under min röst räknade han. Han andades in före sju. Jag kände igen honom');
            say(a,'Du sa det i mikrofonen, utan att tänka: <em>tretton</em>.\n\nDet blev alldeles tyst i lurarna. Tyst, som i ett rum där någon just har hört sitt namn. Sedan bryts sändningen.'); },
          ()=>{ a.note('Hörlurarna: någon räknade under min röst. Jag kände inte igen den');
            say(a,'Rösten räknar vidare. Den är vänlig, och trött, och främmande.\n\nNär den kommer till tolv tar du av dig lurarna. Du vill inte höra resten. Du vet inte vem det är, och det känns som ett svek att lyssna på en främling räkna mitt i natten.\n\nPå mixerbordet ligger lappen kvar. Namnet på den är ditt. Bara ditt.'); })) }
  ],
  [KIOSK]: [
    {id:'telefonen', x:.27, y:.56, label:'Telefonen', key:true, when:s=>s.night>=3&&!s.k.e_kiosk,
      act:(s,a)=>a.choose('Kiosken ringer, gammalt och metalliskt. Du lyfter på luren. Andning, nära. Sedan en barnröst som räknar, långsamt och noga.\n\nDen kommer till tolv. Den väntar.\n\nHan har berättat att han ringde härifrån en gång, när han var sex, mitt i natten. Han har aldrig berättat vem han ringde till.',
        [['Säg tretton',()=>{ s.k.e_kiosk=1; s.k.e_tretton=1; a.sfx('crack'); a.note('Telefonkiosken: ett barn räknade till tolv och väntade. Jag sa tretton. Rösten sa tack');
            say(a,'– Tretton, säger du.\n\nDet blir tyst. Sedan, alldeles nära, som ur en mun som är för stor för luren: <em>– Tack.</em>\n\nDet klickar. Du står kvar med luren tills den blir kall. Du har sagt något du inte borde ha sagt.'); }],
         ['Lägg på',()=>{ s.k.e_kiosk=1; a.sfx('whisper'); a.note('Telefonkiosken: ett barn räknade till tolv. Jag lade på. Det ringde igen när jag gick');
            say(a,'Du lägger på.\n\nLuren är varm, som om någon har hållit den länge.\n\nNär du har gått tio meter börjar den ringa igen. Du vänder dig inte om. Den ringer hela vägen till hörnet, och när du svänger runt det slutar den, mitt i en signal, som om någon hade lyft på luren.'); }]]) }
  ],
  bro_start: [
    {id:'alven', x:.82, y:.55, label:'Älven', key:true, when:s=>s.night>=4&&!s.k.e_alven,
      act:(s,a)=>{ s.k.e_alven=1; a.sfx('swell'); a.note('Bron: värme steg upp ur älven. Den luktade saffran');
        say(a,'Nedanför broräcket ligger älven svart och öppen. Värme stiger upp mot ansiktet, som ur en kopp, fast ingen ånga syns.\n\nÅngan luktar saffran. Som lussebullarna ni bakade i fjol, alldeles för många, och delade ut i trapphuset klockan elva på kvällen.\n\nDu vet inte varför du tänkte <em>ni</em>. Det har alltid bara varit du.'); }},
    {id:'porten', x:.4, y:.55, label:'Värmeverket', key:true, when:s=>s.night>=4&&s.k.e_alven&&!s.k.e_porten,
      act:(s,a)=>{ s.k.e_porten=1; a.sfx('breath'); a.note('Värmeverket: bortom bron andades en maskin. Någon nynnade hans melodi');
        say(a,'Bortom brofästet, i dimman, ligger Värmeverket. Du ser det inte härifrån. Men du hör det.\n\n<!--ljud:breath--><!--ljud:nynna-->Där borta andas något stort, långsamt, med ett djupt ljud i järnet. I takt med andetagen nynnar någon fyra toner. Melodin han nynnar när han diskar.\n\n<!--ljud:nynna2-->Du ropar ut i dimman. Nynnandet slutar. Sedan börjar det igen. Lite fortare nu.'); }}
  ],
  [FALL]: [
    {id:'vaggen', x:.5, y:.44, label:'Väggen', key:true, when:s=>s.night>=5&&!s.k.e_vagg,
      act:(s,a)=>{ s.k.e_vagg=1; a.sfx('page'); a.note('Källaren under biblioteket: efterlysningarna om de försvunna. Längst ut ett tomt papper. Någon hade tryckt in ett R');
        say(a,'Väggen i källaren. Efterlysningar i en lång rad, en för varje försvunnen sedan 1913. Inga namn går att läsa. <em>Urmakare, 41 år. Telefonist, 19 år. Pojke, 8 år.</em>\n\nLängst ut, efter den sista, sitter ett tomt papper. Det är nytt. Det har inte hunnit gulna.\n\nDu lägger fingret på det. Det är varmt. Någon har tryckt in en bokstav med en nagel. R.'); }}
  ],
  [TORN_T]: [
    {id:'trappan', x:.5, y:.62, label:'Trappan', key:true, when:s=>s.night>=9&&!s.k.e_trappa,
      act:(s,a)=>{ s.k.e_trappa=1; a.sfx('breath'); a.note('Tornet: varje trappsteg hade en ristad siffra. På det trettonde låg hans gamla barnvante');
        say(a,'Trappan upp i tornet är smal och brant. Varje steg har en siffra ristad i stenen. Du räknar inte. Siffrorna räknar åt dig.\n\nHögst upp, på det trettonde steget, där ljuset från fönstret inte når, ligger en röd barnvante med en avklippt snodd.\n\nDen ska ligga i översta lådan i hallbyrån hemma. Han har sparat den sedan han var sex. Han ville aldrig prata om varför.'); }}
  ],
  [TORN_U]: [
    {id:'hammaren', x:.58, y:.68, label:'Hammaren', key:true, when:s=>s.night>=9&&s.k.e_trappa&&!s.k.e_hammare,
      act:(s,a)=>a.say('Urverket. Kugghjul stora som bord, och under dem en rad hammare. Den sista är lindad i en rostig kedja, varv på varv.\n\nInnerst, under kedjan, känner du ull. En randig ylletråd, knuten med en dubbel knut. Garn från hans halsduk, den som hänger i din hall.\n\nKnuten är hans. Han lärde dig den er första vinter, i hallen, med dina händer i sina, för att din halsduk alltid trillade av. Du har knutit den varje morgon sedan dess.',
        ()=>MINNE(s,a,'e_hammare','Håll kvar morgonen',['','Hammaren drar i kedjan.','Morgonen glider undan.','Det är bara en knut.'],
          ()=>{ a.note('Urverket: hans knut höll hammaren. Jag minns morgonen i hallen. Hans kalla händer. Så här, nej, så här');
            say(a,'Du minns morgonen. Hans händer, kalla från trapphuset, runt dina. Hans röst alldeles vid ditt öra: <em>så här. Nej. Så här.</em>\n\nKnuten håller. Det rycker i kedjan, du känner det i händerna, men ingenting ger efter.\n\nDen slår inte.'); },
          ()=>{ a.note('Urverket: det var en knut runt en kedja. Jag vet inte vem som lärde mig den');
            say(a,'Det är en knut. Den är välgjord. Du kan den. Du vet inte varifrån.\n\nDu hör ullen knaka under kedjan, som när något stramas åt. Någonstans långt nere i stan slår en klocka ett slag för mycket.\n\nDu vet inte varför du gråter.'); })) }
  ],
  [KRYPTA]: [
    {id:'ljusen', x:.44, y:.5, label:'Ljusen', key:true, when:s=>s.night>=10&&!s.k.e_ljus,
      act:(s,a)=>a.choose('Kryptan är varm av ljus. En lång rad längs stenmuren, och alla brinner utom det sista, längst in.\n\nEn tändsticksask ligger bredvid det. Det är en sticka kvar.',
        [['Tänd det',()=>{ s.k.e_ljus=1; s.k.e_tande=1; s.k.ljus13=1; a.sfx('crack'); a.mirror('krypta_ljus',1400); a.note('Kryptan: jag tände det trettonde ljuset. Lågan lutade sig mot dörren, som mot ett drag. Det fanns inget drag');
            say(a,'Stickan tar på första försöket.\n\n<!--rv-->Lågan står rakt upp en sekund. Sedan lutar den sig mot trappan upp, som mot ett drag.\n\nDet finns inget drag. De andra lågorna står stilla.'); }],
         ['Låt det vara',()=>{ s.k.e_ljus=1; s.k.ljus13=1; a.sfx('whisper'); a.note('Kryptan: jag lät det trettonde ljuset vara. När jag gick tändes det bakom mig');
            say(a,'Du lägger ner tändsticksasken.\n\nNär du står i trappan upp blir det ljusare bakom dig. Ett ljus till.\n\nDu vänder dig inte om. Du vet vilket det är.'); }]]) },
    {id:'rocken', x:.78, y:.45, label:'Rocken', key:true, when:s=>s.night>=10&&s.k.e_ljus&&!s.k.e_rock,
      act:(s,a)=>{ s.k.e_rock=1; a.sfx('page'); a.note('Kryptan: rocken från 1999. Han berättade om den natten en gång, i mörkret. Jag har aldrig sagt till någon vad barnet sa');
        say(a,'En lång mörk rock från nittiotalet hänger på en krok. Snön på axlarna har inte smält på tjugosju år. Du har aldrig sett den. Men du vet vad det är.\n\nHan berättade om den natten en enda gång, i mörkret, med ryggen mot dig. Han var sex. De hittade honom på en bänk på Stora Torget, med en kopp kaffe som ångade. En man i en lång mörk rock hade stått vid bänken hela tiden och räknat med honom. Ingen annan såg mannen.\n\nDu minns hans röst när han berättade. Du minns inte hans ansikte.'); }}
  ],
  v69_73: [
    {id:'kartongen', x:.68, y:.8, label:'Kartongen', key:true, when:s=>s.night>=11&&!s.k.e_anmalan,
      act:(s,a)=>a.say('Under snön mitt i korsningen ligger något kantigt. Du borstar fram det: en arkivkartong med polisens stämpel.\n\nÖverst ett formulär. <em>Anmälan om försvunnen person.</em> 14 december 2026. I morgon. <em>Nattportier, 33 år. Jacka. Halsduk med lagat hål.</em> Namn på den försvunna: tomt.\n\nDet ligger en penna i kartongen. Du sätter den mot fältet för namnet.',
        ()=>MINNE(s,a,'e_anmalan','Håll kvar namnet',['','Pennan blir tung.','Bokstäverna kommer i fel ordning.','Fältet är tomt. Det har alltid varit tomt.'],
          ()=>{ s.k.e_anm=1; a.note('Hamngatan: jag skrev hans namn i anmälan. Och mitt eget som anmälare. Det står kvar');
            say(a,'Du skriver. Bokstav för bokstav, långsamt, som när man skriver ett namn man har skrivit tiotusen gånger och plötsligt måste tänka på varje bokstav. Det står kvar.\n\nUnder <em>Anmälare</em> skriver du ditt eget namn. Nu finns det på papper att någon saknar honom.\n\nLocket på kartongen lägger sig av sig självt. En ny röd stämpel, fortfarande blöt: <em>Mottagen.</em>'); },
          ()=>{ a.note('Hamngatan: jag satte pennan mot fältet för namnet. Ingenting kom. Jag lämnade det tomt');
            say(a,'Pennan står stilla mot pappret. Du vet hur många bokstäver det ska vara. Det kommer ingenting.\n\nTill slut skriver du det enda du vet säkert: <em>Han som bor hos mig.</em>\n\nNär du tittar igen har bläcket dragit ihop sig till en prick. Fältet är tomt.'); })) }
  ],
  kung_vast: [
    {id:'bussen', x:.5, y:.57, label:'Filmen', key:true, when:s=>s.night>=11&&!s.k.e_buss,
      act:(s,a)=>{ s.k.e_buss=1; a.sfx('static'); a.note('Kungsgatan. Jag hörde mig själv i filmen från bussen innan jag hade sagt något');
        say(a,'Din telefon spelar upp tretton sekunder från en kamera på linje 6. Bussen svänger in på gatan där du står.\n\nLängst bak, vid fönstret, sitter hans jacka. Halsduken är knuten med hans dubbla knut.\n\n”Vänd dig om”, säger din röst i filmen. Halsduken rör sig. Du hör dig själv säga samma sak ute på gatan, tretton sekunder senare.'); }}
  ]
};

const E_FEED = [
  {id:'ef1b', night:1, at:900, from:'Kontakt utan namn', txt:()=>'är du vaken'},
  {id:'ef2', step:'e_imma', night:2, at:150, from:'Kontakt utan namn', txt:()=>'jag står utanför. imman sitter på fel sida'},
  {id:'ef3', step:'e_dorr', night:3, at:140, from:'Kontakt utan namn', txt:()=>'det står två namn på dörren. läs det andra högt'},
  {id:'ef4', step:'e_alven', night:4, at:120, from:'Karlstads Energi', txt:()=>'Driftstörning: fjärrvärmen i centrala Karlstad kan påverkas i natt. Ånga kan förekomma vid Klarälven. Gå inte nära vattnet.'},
  {id:'ef5', step:'e_vagg', night:5, at:160, from:'Stadsbiblioteket', txt:()=>'Din reservation finns att hämta i källaren. Ingång via järndörren. Vi har öppet hela natten.'},
  {id:'ef6', step:'e_nyckel', night:6, at:120, from:'Stadshotellet', txt:()=>'Hej Ellen. Nyckeln till 313 har saknats i sex nätter. I natt hänger den i facket igen. Vi rör den inte.'},
  {id:'ef7', step:'e_radio', night:7, at:120, from:'P4 Värmland', txt:()=>'Du är i sändning 00.13 från studion på Drottninggatan. Tala tydligt. Någon lyssnar.'},
  {id:'ef8', step:'e_bakom', night:8, at:140, from:'Kontakt utan namn', txt:()=>'jag ser dig. du står bakom bänken. du har snö på axlarna'},
  {id:'ef9', step:'e_trappa', night:9, at:120, from:'Domkyrkoförsamlingen', txt:()=>'Tornet är stängt för besökare. Trappan är öppen.'},
  {id:'ef10', night:10, at:150, from:'Kontakt utan namn', txt:()=>'jag berättade om 1999 en gång. bara för dig. kommer du ihåg vad jag sa'},
  {id:'ef11', step:'e_anmalan', night:11, at:140, from:'Polisen', txt:()=>'Har du någon att anmäla saknad? Svara inte på detta sms. Formuläret finns på Hamngatan.'},
  {id:'ef12', night:12, at:180, from:'Kontakt utan namn', txt:()=>'jag har nyckel'},
  {id:'ef13', night:13, at:200, from:'Kontakt utan namn', txt:()=>'räknar du också'}
];

const E_INTRO = {
  2:'Du vaknar i hallen. Du sitter på golvet med ryggen mot dörren, som om du har vaktat den. Telefonen säger 00.13.\n\nStövlarna står kvar på mattan. Snön i sulorna har inte smält.\n<span class="help">Natt 2 av 13. Det du har sett står i telefonen. Det är det enda du kan lita på.</span>',
  3:'Du vaknar i hallen. 00.13. I köket står två kaffekoppar på diskbänken. Du har bara druckit ur den ena.\n\nDu ställer in den andra i skåpet. Den är varm.\n<span class="help">Natt 3 av 13.</span>',
  4:'Du vaknar i hallen. 00.13.\n\nElementet under fönstret har slutat fungera. Det är kallt i hela lägenheten, utom på mattan framför stövlarna, där det är varmt som i en säng som någon just har lämnat.\n\n<span class="help">Natt 4 av 13.</span>',
  5:'Du vaknar i hallen. 00.13.\n\nDu har lagt fram två tallrikar på köksbordet. Du minns inte att du gjorde det. Du minns inte varför man skulle göra det.\n\n<span class="help">Natt 5 av 13.</span>',
  6:'<b>DEL II · RUMMET</b>\n\nDu vaknar i hallen. 00.13. Dörren längst in i lägenheten står på glänt. Det har alltid varit ett förråd. Nej. Det var hans arbetsrum. Det var det.\n<span class="help">Natt 6 av 13.</span>',
  7:'Du vaknar i hallen. 00.13. Du drömde om din pappa, han som kom hem en vinternatt 1958 och aldrig blundade igen.\n\nDu vet hur det ser ut när någon inte blinkar. Du har vetat det hela livet.\n<span class="help">Natt 7 av 13. Halva vägen.</span>',
  8:'Du vaknar i hallen. 00.13.\n\nDin kappa är redan på. Halsduken är redan knuten, med den dubbla knuten. Du har bestämt dig i sömnen. Du ska till torget.\n\n<span class="help">Natt 8 av 13.</span>',
  9:'<b>DEL III · TORNET</b>\n\n<!--ljud:tick-->Du vaknar i hallen. 00.13. Genom väggarna hör du Domkyrkans klocka. Den slår inte. Den tickar, högt, som om tornet stod i rummet bredvid.\n<span class="help">Natt 9 av 13.</span>',
  10:'Du vaknar i hallen. 00.13. Du har skrivit något på din egen handflata med kulspetspenna. Det har suddats ut i sömnen. Bara den första bokstaven syns.\n\nR. Den betyder ingenting.\n<span class="help">Natt 10 av 13.</span>',
  11:'Du vaknar i hallen. 00.13.\n\nDörren längst in i lägenheten är stängd. Du vet inte vad som finns därinne. Det har alltid varit ett förråd.\n\n<span class="help">Natt 11 av 13.</span>',
  12:'<b>DEL IV · HALLEN</b>\n\nDu vaknar i hallen. 00.13. Någon har tänt lampan. Den har varit släckt i elva nätter. Under den står stövlarna, och spegeln har immat.\n<span class="help">Natt 12 av 13.</span>',
  13:'Du vaknar i hallen. 00.13. Det är tyst i lägenheten. Tyst, som när någon håller andan.\n\nTelefonen visar ett sms som du inte har öppnat. Det har legat där länge.\n<span class="help">Natt 13 av 13. Den sista.</span>'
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
  {id:'e_fonster', sfx:'static', txt:'Alla fönster längs gatan är mörka utom ett. Där står någon med ryggen mot fönstret och håller upp en telefon mot glaset, utåt, mot dig.\n\nSkärmen visar ett sms som skrivs medan du tittar:\n\n<span class="smsb ut">Kommer du hem efter passet?</span>'}
];

const E_WHISPERS = ['vem väntar du på','det är ingen där','du dukade för två','lampan i hallen','vad hette han','tretton','gå och lägg dig','det har alltid bara varit du','vems stövlar','du räknar inte','högra sidan av sängen'];

// de låsta dörrarna i Ellens stad
const OPEN = {[HALL]:()=>true, reception:s=>s.night>=2, [RUM]:s=>!!s.k.e_nyckel, [RADIO]:s=>s.night>=7, [KIOSK]:()=>true, [FALL]:s=>s.night>=5, [TORN_T]:s=>s.night>=9, [TORN_U]:()=>true, [KRYPTA]:s=>s.night>=10, verk:s=>s.night>=12, verk_kontroll:s=>s.night>=12};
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

const otherEnding=s=>s.k.andraslut??OTHER?.k.slut;
function actEndEllen(s){
  const gl=s.k.gl||0;
  if(s.k.slut==='namn'&&gl<3) return 'Du säger det.<br><br>Hans namn. Det har legat i munnen i tretton nätter, som en sten. Det är kort. Du har sagt det tiotusen gånger, i trapphuset, i telefonen, i sömnen.<br><br>Klockan slår tolv. Det trettonde slaget kommer aldrig.<br><br>Torget fylls av ljud. En bilradio, skratt, någon som springer efter en buss. Ingen tittar på dig.<br><br>Bakom dig, i snön, säger någon ditt namn. Två gånger, som för att vara säker.<br><br>Du vänder dig inte om. Inte än. Du står kvar och låter det vara sant en stund till.'
    +(otherEnding(s)?'<br><br>Morgonen efter står hans stövlar på hallmattan. De är torra. Tårna pekar in mot lägenheten.':'<br><br>Morgonen efter står stövlarna kvar på mattan. Snön i sulorna har smält, för första gången. Det är en liten pöl. Du torkar inte upp den på flera dagar.');
  if(s.k.slut==='namn') return 'Du öppnar munnen för att säga det.<br><br>Det finns ingenting där. Inte ens formen av det. Bara en känsla av att ha glömt en sak man skulle köpa.<br><br>Du säger ett namn. Det är ditt eget.<br><br>Klockan slår tretton. Runt torget slutar alla räkna, och går hem, och släcker.<br><br>Morgonen efter dukar du fram en tallrik. I hallen står ett par stövlar som du inte känner igen, storlek fyrtiotre. Du bär ner dem till soprummet.<br><br>De är torra. De har aldrig varit blöta.';
  if(s.k.slut==='rakna') return 'Du räknar med dem. Högt, så att det hörs.<br><br>Tio. Elva. Tolv.<br><br>Tretton.<br><br>Torget är tomt. Riktigt tomt. Inga fönster, inga ljud, ingen bilradio. Snön faller utan att lägga sig.<br><br>På bänken står en kopp kaffe som ångar.<br><br>Någonstans i den riktiga staden vaknar han på en bänk, i sin vinterjacka och halsduken med det lagade hålet. Det är morgon. Någon har lagt en filt om hans axlar.<br><br>Han sitter länge och försöker minnas vem som räknade i stället.'
    +(gl>=3?'<br><br>Han kommer aldrig på det.':'<br><br>På vägen hem, på Älvgatan, stannar han framför ett köksfönster. Det är mörkt. På glaset, i imman, på utsidan, står det något skrivet med ett finger.<br><br>Han läser det två gånger.');
  if(s.k.slut==='sova') return 'Du går hem. Du låser. Du lägger nyckeln i skålen i hallen, där den ska ligga.<br><br>Du lägger dig, på din sida av sängen. Klockan slår, långt borta. Du räknar inte. Du har aldrig räknat.<br><br>Morgonen efter är hallmattan tom. Kroken bredvid din kappa är tom. Rummet längst in i lägenheten är ett förråd.<br><br>Det har alltid varit ett förråd.<br><br>Det enda som är fel är att du sover på vänster sida, alldeles ytterst, och att du köper två koppar kaffe på stationen varje morgon och står med den ena i handen tills den har kallnat.';
  if(s.k.timeout)return 'Klockan slår ett. Du försöker komma ihåg varför du hade så bråttom.<br><br>Hemma i hallen står ett par stövlar. Du vet inte vem du ska lämna tillbaka dem till.';
  return 'Klockan slår ett.<br><br>Du står kvar på torget. Det har slutat snöa. Bänken är tom, muggen är kall.<br><br>Du väntar till morgonen. Ingen kommer.<br><br>Du vet inte vem du väntade på. Du vet bara att du skulle ha kommit ihåg det, och att det var viktigt, och att det inte går att få tillbaka.';
}

// ---------- Jakten genom staden (ELLEN.md) ----------
// Nya mål i varje natt, på platser Ellen inte har varit. Spåren är Robins egna: det spelaren gjorde som Robin läses ur hans sparning.
// Från natt 3 har hon hans cykel, från natt 5 elsparkcykeln på Tingvallabron: valda vägar går på hjul.
// Natt 8 kör hon själv nattlinje 6, och ska stanna vid hans saker i stället för att väja.
const ADD = (night,...st) => { const i=E_STEPS.findIndex(x=>x.id===(night===1?'ett':'ett'+night)); E_STEPS.splice(i,0,...st.map(x=>({...x,done:x.done||(s=>!!s.k[x.id])}))); };
const SPOT = (node,...sp) => { E_SPOTS[node]=(E_SPOTS[node]||[]).concat(sp); };
// Orrholmen: färjeläget natt 8, skolan natt 12
SPOT('dom_port',{id:'jackan', x:.5, y:.57, label:'Halsduken', key:true, when:s=>s.night>=5&&!s.k.e_halsduk,
      act:(s,a)=>a.say('I lä vid porten drar du upp den randiga halsduken ur fickan. Du stickade den, er första vinter. Den blev för lång och ränderna blev sneda, och han bar den ändå, tills den gick sönder och du lagade den med för tjockt garn.\n\nDet var här han fick den. Han virade den tre varv och frågade om du hade tänkt sticka en bit åt dig själv också.\n\nDu håller halsduken mot ansiktet. Den luktar snö, och kaffe, och honom.',
        ()=>MINNE(s,a,'e_halsduk','Håll kvar lukten',['','Lukten blir svagare.','Den luktar bara ull nu.','Den luktar ingenting.'],
          ()=>{ a.note('Halsduken: jag höll kvar lukten. Den finns kvar. Jag vet att jag inte har hittat på honom');
            say(a,'Lukten är kvar. Tvålen från Stadshotellets personalrum, den billiga, gröna. Och under den, han.\n\nDu står länge med halsduken mot ansiktet.\n\nDu har inte hittat på honom. Någon har stått här med dig och försökt få dig att skratta. Det går inte att hitta på en lukt.'); },
          ()=>{ a.note('Halsduken: lukten gick ur den medan jag höll i den');
            say(a,'Det är bara ull. Gammal, randig ull med ett illa lagat hål.\n\nDu lindar den om halsen. Tre varv.\n\nVarför stickade du den så lång?'); })) });
SPOT('bibl',{id:'lada', x:.5, y:.57, label:'Arkivet', key:true, when:s=>s.night>=7&&!s.k.e_lada,
      act:(s,a)=>{ s.k.e_lada=1; a.sfx('page'); a.note('Bibliotekets arkiv. En efterlysning från 1999. En man som lämnade sitt barn på en bänk. Barnet var han');
        say(a,'Telefonen får kontakt med bibliotekets nät. Tidningsarkivet öppnas på en efterlysning från december 1999. En man, 34 år, försvunnen från Stora Torget. Han lämnade sitt barn på en bänk med en kopp kaffe.\n\nI marginalen på det inskannade klippet står det med en barnhand <em>pappa kommer strax</em>.\n\nHan kallade honom alltid mannen i rocken. Du känner igen hans sätt att skriva ett p. Han börjar alltid nerifrån.'); }});
SPOT('orr_farjelaget', {id:'linan', x:.61, y:.80, label:'Linan', key:true, when:s=>s.night>=8&&!s.k.e_farja,
  act:(s,a)=>{ s.k.e_farja=1; a.sfx('breath'); a.mirror('orr_farjelaget_b',2600); a.note('Färjeläget: linan var knuten med hans knut. Mitt på linan satt en halsduk, fastfrusen i isen');
    say(a,'Förtöjningslinan går från pollaren rakt ner i det svarta vattnet, spänd som om en båt låg i andra änden. Det finns ingen båt.\n\nKnuten runt pollaren är hans. Dubbel, med en extra vända, som han lärde dig på bryggan första sommaren.\n\n<!--rv-->Mitt på linan, ute över vattnet, sitter något knutet. Stickat, mörkt av vatten, med ändarna fastfrusna i isen. Du behöver inte gå närmare för att veta vems det är.'); }});
SPOT('orr_skolan', {id:'fonstret', x:.49, y:.55, label:'Det tända fönstret', key:true, when:s=>s.night>=12&&!s.k.e_skolan,
  act:(s,a)=>{ s.k.e_skolan=1; a.sfx('tick'); a.mirror('orr_skolan_b',2400); a.note('Skolan: ljuset flyttade sig ett fönster när jag tittade. Som någon som byter plats');
    say(a,'Hela skolan är mörk utom ett klassrum på övervåningen. Han berättade om det en gång. Han satt vid fönstret och ritade klockor när de andra räknade.\n\n<!--ljud:tick-->Du står kvar och tittar upp.\n\n<!--rv-->Ljuset slocknar. I samma ögonblick tänds fönstret bredvid. Som när någon reser sig och byter plats, för att se bättre.'); }});
const BUSSEN = 'v197_224', BRON = 'v209_210';
// hur mycket Robin glömde i spelarens eget spel: så många rader i hans telefon är tomma (minst två, högst sex)
const tomma = () => Math.max(2,Math.min(6,(OTHER&&OTHER.k.gl)||3));
const SIFFRA = ['noll','en','två','tre','fyra','fem','sex'];
const Q_ROBIN = {var:'Var är jag?',vem:'Vem bar min jacka?',hem:'Hur kommer jag hem?',mamma:'Ser hon mig?',hur:'Hur länge har du stått här?',ansikten:'Hur många har den tagit?',torn:'Vad finns i Domkyrkans torn?'};
const robinFraga = () => { const k=OTHER&&Object.keys(Q_ROBIN).find(id=>OTHER.k['q_'+id]); return Q_ROBIN[k]||'Vem bar min jacka?'; };
const BUSS_RADER = ['Hon lagade fickan med grått garn för att det var det enda vi hade hemma. Jag sa aldrig att jag tyckte om det.',
  'Hon sätter upp håret med en penna när hon tänker. Sedan letar hon efter pennan.',
  'Vi skulle ha åkt till Sandgrund i somras. Jag jobbade. Jag jobbar alltid.',
  'Hon räknar aldrig klockslagen. Jag frågade varför en gång. Hon bytte ämne.',
  'Kaffet på bänken var till henne. Jag hann inte hem med det.',
  'Om jag glömmer allt annat: hon heter Ellen.'];

ADD(1, {id:'e_telefon', goal:'Det surrar under snön utanför huset', node:HOME, hint:['Du känner igen signalen.','Gå ut på Älvgatan och rör vid snön framför huset.']});
ADD(2, {id:'e_kur', goal:'Busskuren på Kungsgatan. Han väntar alltid där', node:'kungsgatan', hint:['Glaset i kuren speglar gatan.','Gå till busskuren på Kungsgatan och rör vid glaset.']});
ADD(3, {id:'e_cykel', goal:'Hans cykel står kvar vid Stadshotellet', node:'stadshotellet', hint:['Han låser den aldrig.','Gå till Stadshotellet och rör vid gården runt hörnet.']},
       {id:'e_biljett', goal:'En buss står på Järnvägsgatan med motorn igång', node:BUSSEN, hint:['Linje 6 går inte på natten.','Ta cykeln till Järnvägsgatan och rör vid bussen.']});
ADD(4, {id:'e_ropet', goal:'Mitt i City. Någon ropar ut ditt namn', node:'mall_atrium', hint:['Gallerian är upplyst. Den ska vara stängd.','Gå in i Mitt i City och rör vid högtalaren.']});
ADD(5, {id:'e_ryde', goal:'En elsparkcykel står tänd mitt på Tingvallabron', node:BRON, hint:['Resan på skärmen är hans.','Gå ut på Tingvallabron och rör vid elsparkcykeln.']});
ADD(6, {id:'e_museum', goal:'Värmlands museum. Det lyser i entrén', node:'museum', hint:['Museet har en ny utställning. Från i år.','Åk till Värmlands museum och rör vid entrén.']});
ADD(8, {id:'e_kor', goal:'Nattlinje 6 väntar på dig. Ingen annan kan köra den', node:BUSSEN, hint:['Hans telefon lyser till i snön längs vägen. Stanna där det lyser.','Åk till bussen på Järnvägsgatan och sätt dig vid ratten.']});
ADD(9, {id:'e_staty', goal:'Statyn vid Rådhuset har en fråga åt dig', node:'freds', hint:['Det är inte din fråga.','Gå till statyn vid Rådhuset och rör vid den.']});
ADD(10, {id:'e_stol', goal:'En stol står längst ut på Sandgrundsudden', node:'udden', hint:['Snön runt den är orörd.','Gå ut på Sandgrundsudden och rör vid stolen.']});
ADD(12, {id:'e_kort', goal:'Värmeverket är öppet. Kontrollrummet', node:'verk_kontroll', hint:['Ett tidkort är nytt.','Gå in i Värmeverket vid bron, in i kontrollrummet, och rör vid tidkorten.']},
        {id:'e_panna', goal:'Pannan i Värmeverket. Den är inte het', node:'verk', hint:['Lågan andas.','Gå till pannhallen i Värmeverket och rör vid pannan.']});
{ const i=E_STEPS.findIndex(x=>x.id==='e_sista'); E_STEPS.splice(i,0,{id:'e_rad', goal:'Skriv sista raden vid Torgets östra hörn', node:'torg_ost', done:s=>!!s.k.e_rad||!!s.k.slut, hint:['Det du skriver läser han.','Gå till Torgets östra hörn och välj Hans telefon.']}); }

SPOT(HOME, {id:'hanstelefon', x:.5, y:.84, label:'Snön', key:true, when:s=>s.k.e_fonster&&!s.k.e_telefon,
  act:(s,a)=>{ s.k.e_telefon=1; a.sfx('buzz'); a.note('Hans telefon låg i snön utanför huset. Sista anteckningen: Den bar min jacka. '+SIFFRA[tomma()]+' rader ovanför den var tomma');
    say(a,'<!--ljud:buzz-->Det surrar under snön framför huset. Du gräver med handen. En telefon. Hans, med sprickan i hörnet som han aldrig lagade.\n\nDen är upplåst. Sista anteckningen är skriven i natt: <em>Den bar min jacka.</em>\n\nOvanför den står fler rader. '+SIFFRA[tomma()][0].toUpperCase()+SIFFRA[tomma()].slice(1)+' av dem är tomma. Inte raderade. Tomma, som sidor ingen har skrivit på än.'); }});
SPOT('kungsgatan', {id:'kuren', x:.885, y:.56, label:'Busskuren', key:true, when:s=>s.night>=2&&!s.k.e_kur,
  act:(s,a)=>{ s.k.e_kur=1; a.sfx('breath'); a.note('Busskuren på Kungsgatan: i glaset stod något mörkt där jag borde stå. Jag vände mig inte om');
    say(a,'I busskurens glas står något mörkt, högt och smalt, där din spegelbild borde stå.\n\nDu känner igen det. Inte formen. Stillheten. Så stod det en i ert kök när du var liten, varje morgon, och väntade på att du skulle titta upp.\n\n<!--ljud:breath-->Du går därifrån utan att vända dig om. Det lärde du dig hemma, innan du kunde läsa.'); }});
SPOT('stadshotellet', {id:'cykeln', x:.08, y:.62, label:'Gården', key:true, when:s=>s.night>=3&&!s.k.e_cykel,
  act:(s,a)=>{ s.k.e_cykel=1; a.sfx('chain'); a.note('Jag tog hans cykel från hotellets gård. Sadeln är för hög. Jag sänkte den inte');
    say(a,'Runt hörnet, på hotellets gård, står hans cykel i stället. Olåst. Han låser aldrig. Du har sagt till honom hundra gånger.\n\nSadeln är för hög. Du sänker den inte. Du cyklar med tårna, som ett barn på en vuxens cykel.\n\n<!--ljud:chain-->Kedjan tickar. Tolv klick per varv. Du räknar utan att vilja.\n<span class="help">Från och med nu cyklar du när du har valt en väg.</span>'); }});
SPOT(BUSSEN, {id:'biljetten', x:.55, y:.55, label:'Bussen', key:true, when:s=>s.night>=3&&!s.k.e_biljett,
  act:(s,a)=>{ s.k.e_biljett=1; a.sfx('static'); const skrev=!!(OTHER&&OTHER.k.st3); a.note('Nattlinje 6: på förarplatsen låg en klippt biljett med hans handstil. Det stod Älvgatan');
    say(a,'<!--ljud:hum-->Bussen står med motorn igång. Dörrarna är öppna. Ingen sitter vid ratten.\n\nPå förarplatsen ligger en biljett, klippt mitt i ett ord. Det är hans handstil. '+(skrev?'Han skrev <em>hem</em>.':'Det har stått <em>hem</em>.')+' Hålet har tagit bort allt utom det som nu står kvar: <em>Älvgatan</em>.\n\nHan försökte åka hem till dig. Bussen tog biljetten och lät honom stå kvar.'); }},
  {id:'ratten', x:.6, y:.5, label:'Förarplatsen', key:true, when:s=>s.night>=8&&!s.k.e_kor,
  act:(s,a)=>a.say('<!--ljud:hum-->Dörrarna står öppna. Ingen sitter vid ratten. Det luktar våt ull därinne, och hans rakvatten.\n\nNågonstans därute i mörkret lyser hans telefon till i snön, gång på gång. Varje ljus är en rad som saknas i den.\n\nDu sätter dig. Bussen vet vart den ska. Det är du som måste bestämma var den stannar.',
    ()=>a.drive({mode:'ellen',rader:BUSS_RADER,after:r=>{ s.k.e_kor=1; s.k.e_rader=r.got||0; const n=s.k.e_rader;
      a.note(n?'Nattlinje 6: jag stannade vid '+SIFFRA[n]+' av ljusen i snön. '+(n===1?'En rad':'Så många rader')+' i hans telefon är inte tomma längre':'Nattlinje 6: jag stannade inte vid något. Raderna i hans telefon är fortfarande tomma');
      say(a,'Bussen står på Järnvägsgatan igen, med motorn igång. Du minns inte att du svängde.\n\n'+(n?'<!--ljud:buzz-->Hans telefon surrar i din ficka. '+(n>=6?'Alla rader utom den sista är fyllda.':(n===1?'En av de tomma raderna är inte tom längre.':SIFFRA[n][0].toUpperCase()+SIFFRA[n].slice(1)+' av de tomma raderna är inte tomma längre.'))+'\n\n<em>'+esc(BUSS_RADER[n-1])+'</em>':'<!--ljud:buzz-->Hans telefon surrar i din ficka, en enda gång. Raderna är fortfarande tomma.\n\nDu körde förbi varje ljus. Du vet inte varför du inte bromsade.')); }}))});
SPOT('mall_atrium', {id:'ropet', x:.5, y:.3, label:'Högtalaren', key:true, when:s=>s.night>=4&&!s.k.e_ropet,
  act:(s,a)=>{
    const call=(code,line,note)=>{
      if(s.k.e_ropet)return;
      s.k.e_ropet=1;s.k.utrop=code;a.note('Mitt i City. Högtalaren ropade mitt namn. '+note);say(a,line);
    };
    a.choose('Gallerian är upplyst och tom. Rulltrappan går.\n\n<!--ljud:chime-->”Ellen till informationen.” Rösten har nästan fått till det. Den säger ditt namn som han gör när han är trött.',
      [['Svara ”ja”',()=>call('svara','”Ja?”\n\nDet klickar till i högtalaren. ”Tack, det räcker.” Nu låter den precis som du.','Jag svarade. Sedan hade den min röst.')],
       ['Håll tyst',()=>call('tiga','Du biter ihop. Rulltrappan stannar.\n\n”Jag vet att du är där”, säger han. Först nu låter han rädd.','Jag teg. Han blev rädd.')]]);
  }});
SPOT(BRON, {id:'ryde', x:.28, y:.8, label:'Elsparkcykeln', key:true, when:s=>s.night>=5&&!s.k.e_ryde,
  act:(s,a)=>{ s.k.e_ryde=1; a.sfx('tick'); a.note('Tingvallabron: en elsparkcykel med hans resa kvar på skärmen. Start Stadshotellet 00.13. Aldrig avslutad');
    say(a,'Den står mitt på bron med lyset tänt, lutad mot räcket.\n\nSkärmen visar en resa som aldrig avslutades. <em>Start: Stadshotellet, 00.13.</em> Priset går fortfarande upp.\n\nDu kliver på. Styret är varmt. Det är nitton minusgrader och styret är varmt.\n<span class="help">Från och med nu åker du elsparkcykel när du har valt en väg.</span>'); }});
SPOT('museum', {id:'entren', x:.42, y:.56, label:'Entrén', key:true, when:s=>s.night>=6&&!s.k.e_museum,
  act:(s,a)=>{ s.k.e_museum=1; a.sfx('glass'); a.note('Värmlands museum: en ny utställning, med föremål från i år. En namnskylt från ett hotell');
    say(a,'Museet är stängt. Det lyser i entrén ändå, ett enda rum längst in.\n\nPå glasdörren sitter ett anslag, tejpat från insidan. <em>Ny utställning. Föremål ur stadens historia: ett fickur, en biljettång, en namnskylt från ett hotell.</em>\n\n<!--fx:zoom-->Under står ett årtal. Det är i år. Museer ställer inte ut saker från i år.'); }});
SPOT('freds', {id:'statyn', x:.91, y:.55, label:'Statyn', key:true, when:s=>s.night>=9&&!s.k.e_staty,
  act:(s,a)=>{ s.k.e_staty=1; const q=robinFraga(); a.sfx('steps'); a.note('Statyn vid Rådhuset frågade mig: '+q+' Det var hans fråga');
    say(a,'Statyn står med armarna lyfta, som den alltid har stått.\n\n<!--fx:freeze-->Du frågar ingenting. Den svarar ändå, inifrån stenen, med en fråga som inte är din: <em>”'+esc(q)+'”</em>\n\nDet är hans fråga. Den har sparat den åt dig.'); }});
SPOT('udden', {id:'stolen', x:.63, y:.5, label:'Stolen', key:true, when:s=>s.night>=10&&!s.k.e_stol,
  act:(s,a)=>{ s.k.e_stol=1; a.sfx('ice'); a.note('Sandgrundsudden: under isen knackade någon. Tre gånger, paus, tre gånger. Som han knackar på badrumsdörren');
    say(a,'En stol står längst ut på udden, vänd mot vattnet.\n\nDu sätter dig. Sitsen är varm. <!--ljud:ice-->Under isen, alldeles nedanför dina fötter, knackar någon. Tre gånger. Paus. Tre gånger.\n\nDet är så han knackar på badrumsdörren när han vill veta om du är klar snart.'); }});
SPOT('verk_kontroll', {id:'tidkorten', x:.27, y:.66, label:'Tidkorten', key:true, when:s=>s.night>=12&&!s.k.e_kort,
  act:(s,a)=>{ s.k.e_kort=1; a.sfx('tick'); a.note('Värmeverket: ett tidkort är nytt. Stämplat in tretton nätter i rad, klockan 00.13, och aldrig ut');
    say(a,'På väggen sitter kort i fack, rad efter rad. De flesta är gula och spröda.\n\nEtt är vitt. Det är stämplat in tretton nätter i rad, klockan 00.13, och aldrig ut.\n\n<!--ljud:tick-->Någonstans i rummet tickar en klocka till. Den väntar på att någon ska stämpla ut honom.'); }});
SPOT('verk', {id:'pannan', x:.65, y:.62, label:'Pannan', key:true, when:s=>s.night>=12&&s.k.e_kort&&!s.k.e_panna,
  act:(s,a)=>{ s.k.e_panna=1; a.sfx('whisper'); a.note('Pannan i Värmeverket var kroppsvarm. Någon där inne sa mitt namn, och: vänta tills klockan slår');
    say(a,'Lågan bakom glaset i pannan är blå och liten. Den fladdrar inte. Den andas.\n\nDu lägger handen mot plåten. Den är inte het. Den är kroppsvarm.\n\n<!--ljud:whisper-->Inifrån, väldigt nära, som genom en tunn vägg: <em>”Ellen. Säg det inte än. Vänta tills klockan slår.”</em>'); }});
SPOT('torg_ost', {id:'sistaraden', x:.5, y:.57, label:'Hans telefon', key:true, when:s=>s.night>=13&&!s.k.e_rad,
  act:(s,a)=>a.ask('Du stannar i torgets östra hörn. På andra sidan väntar bänken. Du tar fram hans telefon.\n\nRaderna är hans. Alla utom den sista. Den är tom, och markören blinkar i den, som om telefonen väntade på just dig.\n\nDet du skriver nu läser han. Skriv den sista raden.','*', txt=>{ s.k.e_rad=String(txt).slice(0,60); try{ localStorage.setItem('k13next:rad',s.k.e_rad); }catch{} a.sfx('buzz'); a.note('Jag skrev den sista raden i hans telefon: '+s.k.e_rad);
    say(a,'Du skriver: <span class="smsb ut">'+esc(s.k.e_rad)+'</span>\n\n<!--ljud:buzz-->Telefonen surrar i din hand. <span class="smsk">Läst 00.13</span>\n\nKlockan i telefonen har stannat på minuten då du vaknade. Han har väntat på den raden i tretton nätter.'); })});

// ---------- Gator berättelsen annars aldrig går längs: fyra spår till ----------
ADD(4, {id:'e_bodar', goal:'De röda bodarna på Västra Torggatan. Han köper alltid något där', node:'v81_80', hint:['Brända mandlar, varje december.','Åk till Västra Torggatan och rör vid bodarna.']});
ADD(6, {id:'e_skylt', goal:'Museigatan. Någon har stått länge vid skylten', node:'v261_307', hint:['Han sparkar alltid med hälen mot det han väntar vid.','Åk till Museigatan och rör vid gatskylten.']});
ADD(7, {id:'e_garage', goal:'Garageportarna på Karlbergsgatan. En av dem är varm', node:'v314_313', hint:['Gå längs dem med handen mot plåten.','Åk till Karlbergsgatan och rör vid garageportarna.']});
ADD(10, {id:'e_lykta', goal:'Norra Strandgatan. En lykta lyser med fel färg', node:'v45_113', hint:['Det tickar i stolpen.','Gå till Norra Strandgatan och rör vid den gröna lyktan.']});
SPOT('v81_80', {id:'bodarna', x:.72, y:.5, label:'Bodarna', key:true, when:s=>s.night>=4&&!s.k.e_bodar,
  act:(s,a)=>{ s.k.e_bodar=1; a.sfx('step'); a.note('Västra Torggatan: det luktade bränt socker mellan de stängda bodarna. Struten i snön var varm');
    say(a,'De röda bodarna står stängda, med luckorna nere. Här köper han brända mandlar varje december och äter upp dem innan han kommer hem.\n\n<!--ljud:step-->Snön knarrar mellan bodarna, som under någon som byter fot. Du går dit. Där står ingen.\n\nMen det luktar bränt socker. Varmt, nyss. I snön ligger en strut, hopknycklad, fortfarande varm i handen.'); }});
SPOT('v261_307', {id:'skylten', x:.33, y:.45, label:'Gatskylten', key:true, when:s=>s.night>=6&&!s.k.e_skylt,
  act:(s,a)=>{ s.k.e_skylt=1; a.sfx('bell'); a.note('Museigatan: skyltstolpen ringde som efter ett slag. Sedan ringde den en gång till, utan att jag rörde den');
    say(a,'Gatskylten står ensam i snövallen. Någon har stått här och väntat. Länge.\n\nDu vet det för att du vet hur han väntar: han sparkar med hälen mot det han står vid. Stolpen ringer svagt när du rör den, som efter ett slag.\n\n<!--ljud:bell-->Den ringer en gång till. Du har inte rört den.'); }});
SPOT('v314_313', {id:'garaget', x:.72, y:.62, label:'Garageportarna', key:true, when:s=>s.night>=7&&!s.k.e_garage,
  act:(s,a)=>{ s.k.e_garage=1; a.sfx('hum'); a.note('Karlbergsgatan: en garageport var varm som en motorhuv. Därinne gick en diesel på tomgång. Någon frågade vart vi skulle');
    say(a,'En rad garageportar, nedfällda, grå. Du går längs dem med handen mot plåten.\n\nEn av dem är varm. Inte ljummen. Varm, som en motorhuv efter en lång körning.\n\n<!--ljud:hum-->Därinne går en motor på tomgång. En gammal diesel. Någon vevar ner en ruta och frågar, trött och vänligt: <em>”Vart ska vi?”</em>'); }});
SPOT('v45_113', {id:'lyktan', x:.89, y:.27, label:'Lyktan', key:true, when:s=>s.night>=10&&!s.k.e_lykta,
  act:(s,a)=>{ s.k.e_lykta=1; a.sfx('tick'); a.note('Norra Strandgatan: en lykta lyste grönt. Det tickade i stolpen. Tretton slag, sedan om igen');
    say(a,'En av lyktorna på gatan lyser grönt. De andra lyser som lyktor ska.\n\nDu ställer dig under den. Det är varmare där, som under lampan över köksbordet hemma.\n\n<!--ljud:tick-->Du lägger handen mot stolpen. Det tickar i den. Tretton slag. Sedan börjar det om.'); }});

const E_WHY = {
  e_bodar:{from:'Kontakt utan namn', txt:'västra torggatan. de röda bodarna. jag köpte mandlar åt dig'},
  e_skylt:{from:'Kontakt utan namn', txt:'jag står vid skylten på museigatan. jag har stått här länge'},
  e_garage:{from:'Kontakt utan namn', txt:'karlbergsgatan. garagen. någon erbjöd mig skjuts hem'},
  e_lykta:{from:'Kontakt utan namn', txt:'en lykta på norra strandgatan lyser grönt. jag tror att den är min'},
  e_telefon:{from:'Kontakt utan namn', txt:'det surrar i snön utanför huset. det är min'},
  e_kur:{from:'Kontakt utan namn', txt:'jag står i busskuren på kungsgatan. jag har stått här länge'},
  e_cykel:{from:'Stadshotellet', txt:'Hej Ellen. Hans cykel står kvar på gården. Vill du hämta den?'},
  e_biljett:{from:'Värmlandstrafik', txt:'Linje 6 avgår 00:44 från Järnvägsgatan. En biljett är upphittad på förarplatsen.'},
  e_ropet:{from:'Mitt i City', txt:'Ellen ombeds komma till informationen. Ellen till informationen.'},
  e_ryde:{from:'Ryde', txt:'Din resa pågår fortfarande. Start: Stadshotellet 00.13. Fordonet står på Tingvallabron.'},
  e_museum:{from:'Värmlands museum', txt:'Välkommen till vår nya utställning. Öppet i natt.'},
  e_kor:{from:'Värmlandstrafik', txt:'Linje 6 saknar förare i natt. Du är uppsatt på passet.'},
  e_staty:{from:'Kontakt utan namn', txt:'jag frågade statyn vid rådhuset en sak. den har inte svarat mig. fråga du'},
  e_stol:{from:'Kontakt utan namn', txt:'sandgrundsudden. längst ut. vi skulle ha åkt dit i somras'},
  e_kort:{from:'Karlstads Energi', txt:'Påminnelse: en anställd har inte stämplat ut. Värmeverket, kontrollrummet.'},
  e_lada:{from:'Stadsbiblioteket',txt:'Din sökning fick en träff i arkivet. Anslut vid biblioteket för att öppna klippet från 1999.'},
  e_halsduk:{from:'Utkast',txt:'Jag tog hans halsduk från kroken. Om jag går till kyrkporten kanske jag minns vad han sa när han fick den.'},
  e_rad:{from:'Kontakt utan namn', txt:'stanna i torgets östra hörn. skriv något jag kan läsa innan du går till bänken'},
  e_banken:{from:'Kontakt utan namn', txt:'jag ställde kaffet på bänken på torget. det är fortfarande varmt'},
  e_gastbok:{from:'Stadshotellet', txt:'Hej Ellen. Han skrev något i gästboken i går natt. Vi tror att det är till dig.'},
  e_kiosk:{from:'Kontakt utan namn', txt:'kiosken på tingvallagatan. jag ringde därifrån en gång. svara'},
  e_porten:{from:'Kontakt utan namn', txt:'hör du melodin. den kommer från värmeverket vid bron'},
  e_ljus:{from:'Kontakt utan namn', txt:'kryptan under domkyrkan. tänd ett ljus för mig'},
  e_buss:{from:'Värmlandstrafik', txt:'Inspelning från linje 6. Uppspelning tillåten på platsen där kameran stannade. Västra Kungsgatan.'},
  e_sista:{from:'Kontakt utan namn', txt:'bänken. innan klockan slår. jag väntar'}
};
function apply(){
  for(const k of Object.keys(WHY)) delete WHY[k]; Object.assign(WHY,E_WHY);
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
    minns:{
      3:s=>s.k.strand==='lopp'?'Du vaknar med ett ryck. Du har sprungit hela vägen ut till bryggan i sömnen.':s.k.vinter_e_sk_bryggan?'Du sträcker ut armen i sömnen. Du försöker fortfarande räcka honom handduken.':'',
      6:s=>s.k.kvarn==='karta'?'Tummen följer vecket i servetten om och om igen. Här skulle vi bo.':s.k.vinter_e_mb_skvaltkvarnen?'Du hör skrattet från kvarnen en gång till. För ett ögonblick minns du hur han såg ut när han skrattade.':''
    },
    wake:()=>E_INTRO[2], wakeDefault:'Du vaknar i hallen. 00.13.', actEnd:s=>actEndEllen(s)+ellenEnd(s.k)+((otherEnding(s)==='tillsammans'&&s.k.slut==='namn'&&(s.k.gl||0)<3)?'<br><br>Uppe i tornet säger någon ditt namn tillbaka. Två röster, på samma gång.':'')+SOMMAR, callsTitle:'Samtal',
    caught:'Du blinkar.\n\nNär du öppnar ögonen står du i hallen igen, med handen på dörrhandtaget. Du minns inte vägen hem.\n\nKlockan slår ett, fast det är för tidigt.',
    intro:{kick:'KARLSTAD · 12 DECEMBER', lead:'Du kan hans steg i trappan. I natt hör du dem innan han har slutat jobbet.', small:'Älvgatan · 23.41'},
    // kallstarten: över bilden av köksfönstret, där hon själv sitter
    cold:['Älvgatan, Karlstad<br><span>12 december 2026 · 23.41</span>','Han har nattpasset på Stadshotellet. Han brukar vara hemma strax efter ett.','Det är sju år sedan ni flyttade in i lägenheten han växte upp i. Han har aldrig velat byta.','Huset låter konstigt i natt.<br>Som om någon står i hallen och väntar.','<span>Vid midnatt ska du lyssna efter nyckeln.</span>'],
    coldImg:'img/hem_fonster_m.jpg', windowImg:'hem_fonster_e',
    // hjul: hans cykel från natt 3, elsparkcykeln från natt 5. Valda vägar går på hjul.
    wheels:s=>s.k.e_ryde?'ryde':s.k.e_cykel?'cykel':null,
    horror:E_HORROR, face:['hem_hall',.72,.33,3.2], horrorEnd:{n:'hem_hall',u:.5,v:.42,z:1.04,title:{k:'Någon i hallen räknade till tretton',h:'Klockan 13',p:'Ellen'}},
    pro:{place:'Älvgatan, köket', time:'23:41',
      start:'Köket, 23.41. Du kan inte sova. Teet har kallnat. Du har hans tröja på dig, den du alltid tar när han jobbar natt.\n\nI hallen står lampan tänd. Du ser strimman under köksdörren.\n\nHuset har slutat låta. Kylskåpet, elementen, grannen ovanför. Allt har tystnat på en gång, som när ett rum lyssnar.',
      smsKick:'Sms · till honom', sms:'Du tar telefonen. Du skriver till honom.',
      replies:Object.entries(SMS_TXT),
      reply:k=>'<span class="smsb">'+esc((OTHER&&ROBIN_REPLY[OTHER.k.svar])||SMS_REPLY[k])+'</span>',
      after:k=>{ const r=(OTHER&&ROBIN_REPLY[OTHER.k.svar])||SMS_REPLY[k]; return 'Du skriver: <span class="smsb ut">'+esc(SMS_TXT[k])+'</span>\n\nFörst 23.58 kommer svaret. <span class="smsb"><small>Från honom</small>'+esc(r)+'</span>\n\nDu ser att han skriver något mer. Tre prickar. De försvinner. De kommer tillbaka. De försvinner.'; },
      bed:'Du lägger dig. Hans sida av sängen är kall. Lampan i hallen får vara tänd.\n\nKlockan blir tolv. Kyrkklockorna slår, genom fönstret, som alltid. Du räknar inte. Du har aldrig räknat.\n<span class="help">Tryck vidare. Rör sedan inte skärmen medan klockan slår.</span>',
      wake:n=>'Du står i hallen. Du vet inte hur du kom hit från sängen.\n\n'+(n>=13?'Du räknade ända till tretton. Det sista slaget kom inifrån hallen.':n>0?'Du räknade. Du har aldrig räknat förut. Du kom till '+n+', och någon alldeles innanför dörren räknade vidare åt dig. <em>Tretton.</em>':'Du räknade inte. Någon annan gjorde det, här i hallen, alldeles innanför dörren, med hans röst. <em>Tretton.</em>')+' Telefonen säger <em>00.13</em>. Ytterdörren är låst, nyckeln sitter i på insidan. På mattan står hans blöta vinterstövlar. Han skulle komma vid ett.\n\nDu vet vem han är. Det är bara namnet som inte kommer.\n<span class="help">Gå med pilarna i bilden eller W A S D. Rör vid det som lyser. Klockan går bara när du går.</span>'},
    countLabel:'Räkna inte', firstSms:'räknade du också?', firstSmsFrom:'Sms · kontakt utan namn', firstToast:'Det som står i telefonen är det enda du kan lita på.'});
}
if(ELLEN) apply();
