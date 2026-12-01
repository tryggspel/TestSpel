// KLOCKAN 13 · berättelsens delar utanför gåtkedjan: flödet (sista inläggen), Veras samtal, ekon från den riktiga staden och målraden.
// Se STORY.md för helheten. Koordinater (x, y) är andelar av bilden, uppifrån och från vänster.

// Flödet: 13 telefoner som ligger kvar i natten. Var och en visar sitt sista inlägg. Sorterade i tid berättar de vad som hände.
export const POSTS=[
  {id:'p01',node:'torget',x:.64,y:.83,who:'@linnea.kstad',t:'23:41',txt:'Hör någon mer kyrkklockorna? De har ringt i tio minuter nu. Ingen annan på torget verkar höra dem.'},
  {id:'p02',node:'ol_bowl',x:.70,y:.86,who:'@bowlar_jonte',t:'23:48',txt:'Bana 13 räknar fel. Tretton käglor. Killen i kassan säger att det alltid har varit så. Det har det INTE.'},
  {id:'p03',node:'stadshotellet',x:.62,y:.82,who:'@nattportiern',t:'23:52',txt:'Alla klockor i lobbyn har stannat på tolv. Utom en, som visar tretton. Gästerna i 313 har ringt fyra gånger och frågat om de får gå ut nu.'},
  {id:'p04',node:'bro_mitt',x:.38,y:.86,who:'@emma.s',t:'23:55',txt:'Står på bron. Speglingen i älven har fler tända fönster än stan. Som om det ligger ett annat Karlstad under vattnet. Och där är det fullt av folk.'},
  {id:'p05',node:'kung_ost',x:.62,y:.86,who:'@pappa_till_tre',t:'23:57',txt:'Varför står alla stilla på Kungsgatan? Typ tjugo personer. Ingen säger något. Alla tittar mot torget.'},
  {id:'p06',node:'operan',x:.62,y:.84,who:'@kören_alt2',t:'23:58',txt:'Generalrepet fick avbrytas. Vi sjöng samma ton om och om igen och kunde inte sluta. Dirigenten räknade högt. Till tretton.'},
  {id:'p07',node:'bibl',x:.38,y:.84,who:'@nattlånet',t:'23:59',txt:'Boken jag lånade i dag har en sida mer än i går. Mitt på sidan står en enda mening: »Den som räknar följer med.«'},
  {id:'p08',node:'olearys_ute',x:.30,y:.82,who:'@emma.s',t:'00:02',txt:'Det stod någon mitt på torget när klockorna slog. Hen räknade högt, slag för slag. Vid det sista var hen bara borta. Har någon filmat??'},
  {id:'p09',node:'residenset',x:.30,y:.80,who:'@nattvakt_centrum',t:'00:05',txt:'Vi söker en person som försvann på Stora Torget kl. 00:00. Mörk jacka. Personen syns på kamerorna: ensam, på ett helt tomt torg. Fast torget är fullt av folk.'},
  {id:'p10',node:'mall_atrium',x:.28,y:.82,who:'@vakt_galleria',t:'00:09',txt:'Rulltrapporna har startat av sig själva. På övervakningen går någon omkring i atriet. När vi kommer dit är det tomt, men rulltrappan går baklänges.'},
  {id:'p11',node:'dom_port',x:.38,y:.86,who:'@pappa_till_tre',t:'00:11',txt:'Min dotter säger att någon går bredvid oss hela tiden. Hon säger: »Den letar efter vägen tillbaka.« Hon pekar på luften.'},
  {id:'p12',node:'museum',x:.64,y:.86,who:'@växeln',t:'00:12',txt:'Lyssna på ekona. De är inte minnen. De är nu.'},
  {id:'p13',node:'udden',x:.44,y:.82,who:'ditt konto',t:'00:13',me:true,txt:'Om du läser det här har du också räknat. Det är inte stan som är tom. Det är vi som är borta. Svara när det ringer.'}
];

// Veras samtal: ett vid varje vändpunkt (nyckeln är steget i gåtkedjan som just har börjat, se stage() i story.js).
export const CALLS={
  0:'Hallå? Hör du mig? Bra. Lägg inte på.\n\nDet här är <em>Vera, på växeln</em>. Jag når dig genom alla telefoner i stan, men inte länge åt gången.\n\nDu räknade slagen, eller hur? Alla tretton. Då vet du redan att något är fel.\n\nDen där som står mitt på torget: gå fram till den. Och blinka inte.',
  1:'Du såg den. Den vi kallar <em>Klockaren</em>.\n\nDen gör dig inget. Den vill bara att alla som har kommit hit ska stanna.\n\nHör du ljuden? Skratten, stegen, glasen? Det är inte minnen. <em>Det är nu.</em> De är alldeles här, bara en timme bort.\n\nTa det den lämnade kvar.',
  3:'Statyn har räknat varje slag sedan 1913. Nu har den räknat ett till.\n\n<em>Elof Tornberg</em>, urmakaren som byggde om stadens ur. Han lovade Karlstad mer sol. En timme extra. Ingen frågade vad den skulle kosta.\n\nGå till kyrkan. Hans ur sitter i tornet.',
  4:'Du var inne i kyrkan. Kände du det? Bänkarna. De vänder sig efter den som har räknat.\n\nTitta i älven nu. Vattnet ljuger inte om vilken sida som är vilken.',
  5:'Såg du dem i speglingen? Alla tända fönster?\n\nDet är den riktiga staden. Den är full av folk. De letar efter någon.\n\n…\n\nTa lyktan. Den lyser åt fel håll, och det är det rätta.',
  7:'Den har sett dig nu. Klockaren.\n\nGå till Sandgrund. När telefonen ringer där, svara. Vad du än hör.\n\nOch om rösten låter bekant…\n\nDet är bara bra.',
  posts:'Du har läst allihop. Alla tretton.\n\nDå förstår du. De står kvar på torget, i lobbyn, på bron. De letar efter <em>dig</em>.\n\nJag har ringt det här samtalet förut. Många vintrar. Ingen har läst det sista inlägget förut.\n\nVem skrev det, tror du?'
};

// Ekon från den riktiga staden: ljud (namn i audio.js) och undertext. Väljs efter platsens område.
export const ECHOES={
  torg:[['laugh','(ett skratt, alldeles bakom dig)'],['buzz','(en telefon vibrerar i någons ficka)'],['slam','(en bildörr slår igen)'],['radio','(en bilradio: »…och klockan är nu tretton…«)'],['walk','(någon springer förbi)']],
  gata:[['bell','(dörrklockan i en butik plingar)'],['laugh','(två röster, mitt i ett skämt)'],['walk','(klackar på trottoaren, i takt med dina)'],['buzz','(ett sms-ljud, alldeles nära)'],['radio','(musik ur ett öppet fönster, som stängs)']],
  kyrka:[['organ','(orgeln: ett enda ackord, som tar slut för tidigt)'],['walk','(någon går uppför tornets trappa)'],['laugh','(ett barn fnissar under psalmen)']],
  alv:[['ice','(isen knakar, som om någon gick på den)'],['radio','(en båtradio: »…ingen har sett henne sedan midnatt…«)'],['walk','(steg på bron, åt andra hållet)']],
  park:[['dog','(en hund skäller, långt bort)'],['laugh','(någon ropar ett namn som nästan låter som ditt)'],['ice','(det knäpper i träden)']],
  mall:[['hum','(rulltrappan stannar, och startar igen)'],['bell','(en kassa piper)'],['radio','(högtalarna: »…ombeds komma till informationsdisken…«)'],['walk','(en vagn som rullar, utan någon som skjuter)']],
  ol:[['pins','(ett klot rullar längs banan och slår ut käglorna)'],['cheer','(jubel, som när någon gör mål)'],['glass','(glas som skålar)'],['laugh','(skratt vid baren)']]
};

// Målraden under platsnamnet, efter steget i gåtkedjan.
export const GOALS=[
  'Gå fram till gestalten mitt på torget',
  'Se vad gestalten lämnade kvar på bänken',
  'Fråga den som aldrig vänder sig om, vid Rådhuset',
  'Pröva bronsnyckeln på Domkyrkans port',
  'Titta i Klarälven, under Stadshotellet',
  'Ta det som lyser i båten',
  'Följ lågan till Kungsgatan',
  'Gå till Sandgrund och svara när det ringer',
  'Natten är slut, för den här gången'
];

// Blad i snön: urmakaren Elof Tornbergs anteckningar från 1913. Hittas utspridda i stan.
export const PAGES=[
  {id:'b1',node:'torg_ost',x:.30,y:.86,d:'3 oktober 1913',txt:'Domkapitlet har godkänt mitt förslag. Stadens alla ur ska byggas om, av mig. De skrattade när jag sade att jag kan ge Karlstad mer sol.'},
  {id:'b2',node:'freds',x:.30,y:.86,d:'19 oktober 1913',txt:'Det trettonde kugghjulet. Jag har inte ritat det. Det låg på verkstadsbänken i morse, varmt, som om någon nyss hade hållit det.'},
  {id:'b3',node:'kung_vast',x:.66,y:.86,d:'2 november 1913',txt:'En timme går inte att skapa. Den måste lånas. Jag har räknat ut från vem. Jag skriver det inte här.'},
  {id:'b4',node:'vt1',x:.28,y:.86,d:'13 november 1913',txt:'Provslaget i natt. Bara jag hörde det, och jag räknade. När jag kom ut var gatan tom. Men jag hörde min hustru ropa på mig från andra sidan, alldeles nära.'},
  {id:'b5',node:'biskop',x:.70,y:.84,d:'14 november 1913',txt:'Jag kom tillbaka när det ringde i växelns telefon. Fröken Vera kopplade samtalet. I dag säger hon att hon aldrig ringde. Hon har slutat sova.'},
  {id:'b6',node:'bro_start',x:.36,y:.86,d:'1 december 1913',txt:'Solen stannar en timme längre över stan. Folk är lyckliga. Ingen märker att någon saknas, en varje vinter. Bara jag håller räkningen.'},
  {id:'b7',node:'strand',x:.64,y:.86,d:'Julafton 1913',txt:'Jag har sett honom nu. Den utan ansikte. Han står där jag stod. Han bär min rock.'},
  {id:'b8',node:'park1',x:.34,y:.86,d:'Odaterat',txt:'Regeln: Den som räknar slagen betalar timmen. Den som svarar i telefonen kan komma hem, men då måste någon annan svara nästa gång.'},
  {id:'b9',node:'park2',x:.64,y:.86,d:'Sista bladet',txt:'Jag har slutat räkna. Jag står kvar på torget, mitt i snön, och väntar på nästa.\n\nOm du läser det här: <em>blinka inte</em>.'}
];

// Saker i bilderna som kan ringa när Vera har något att säga. Saknas en sådan på platsen vibrerar telefonen i fickan.
export const RINGERS={
  stadshotellet:{x:.37,y:.66,label:'Receptionens telefon'},
  ol_bar:{x:.62,y:.52,label:'Telefonen bakom baren'},
  kungsgatan:{x:.82,y:.66,label:'Telefonen i busskuren'},
  museum:{x:.375,y:.60,label:'Telefonen i entrén'},
  bibl:{x:.66,y:.61,label:'Telefonen på lånedisken'},
  dom_port:{x:.5,y:.62,label:'Telefonen i vapenhuset'}
};
