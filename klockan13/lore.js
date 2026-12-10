// KLOCKAN 13 · berättelsen utanför gåtkedjan: flödet (sista inläggen), VMA-meddelandena, efterlysningarna, ekon från den riktiga staden och målraden.
// Se STORY.md för helheten. Koordinater (x, y) är andelar av bilden, uppifrån och från vänster.

// Flödet: 13 telefoner som ligger kvar där folk tappade dem. Var och en visar sitt sista inlägg. Sorterade i tid berättar de vad som hände.
export const POSTS=[
  {id:'p01',node:'torget',x:.64,y:.83,who:'@linnea.kstad',t:'23:41',txt:'Hör någon mer kyrkklockorna? De har ringt i tio minuter nu. Ingen annan på torget verkar höra dem.'},
  {id:'p02',node:'ol_bowl',x:.70,y:.86,who:'@bowlar_jonte',t:'23:48',txt:'Bana 13 räknar fel. Tretton käglor. Killen i kassan säger att det alltid har varit så. Det har det INTE.'},
  {id:'p03',node:'stadshotellet',x:.62,y:.82,who:'@nattportiern',t:'23:52',txt:'Alla klockor i lobbyn har stannat på tolv. Utom en, som visar tretton. Gästerna i 313 har ringt fyra gånger och frågat om de får gå ut nu.'},
  {id:'p04',node:'bro_mitt',x:.38,y:.86,who:'@emma.s',t:'23:55',txt:'Står på bron. Speglingen i älven har fler tända fönster än stan. Som om det ligger ett annat Karlstad under vattnet.'},
  {id:'p05',node:'kung_ost',x:.62,y:.86,who:'@pappa_till_tre',t:'23:57',txt:'Varför står alla stilla på Kungsgatan? Typ tjugo personer. Ingen säger något. Alla tittar mot torget.'},
  {id:'p06',node:'operan',x:.62,y:.84,who:'@kören_alt2',t:'23:58',txt:'Generalrepet fick avbrytas. Vi sjöng samma ton om och om igen och kunde inte sluta. Dirigenten räknade högt. Till tretton.'},
  {id:'p07',node:'bibl',x:.38,y:.84,who:'@nattlånet',t:'23:59',txt:'Någon har satt upp en efterlysning på bibliotekets dörr. Den är från 1958. Pappret är alldeles nytt.'},
  {id:'p08',node:'olearys_ute',x:.30,y:.82,who:'@emma.s',t:'00:02',txt:'Någon satt på en bänk mitt på torget och räknade slagen högt. Vid det sista var han borta. Tio sekunder senare var han tillbaka. Reste sig och gick. Blinkade inte en enda gång.'},
  {id:'p09',node:'residenset',x:.30,y:.80,who:'@nattvakt_centrum',t:'00:05',txt:'Kamera 3 visar en person ensam på en bänk på ett helt tomt torg. Kamera 4 visar SAMMA person, gående på Kungsgatan. Samtidigt. Någon som kan förklara?'},
  {id:'p10',node:'mall_atrium',x:.28,y:.82,who:'@vakt_galleria',t:'00:09',txt:'Någon gick in genom glasdörrarna utan att de öppnades. Den stod framför spegeln vid hissarna i fem minuter. Övade på att le.'},
  {id:'p11',node:'dom_port',x:.38,y:.86,who:'@pappa_till_tre',t:'00:11',txt:'En kvinna gick förbi oss. Min dotter tog min hand och viskade: »Det där är inte hon. Det är den som har hennes ansikte.«'},
  {id:'p12',node:'museum',x:.64,y:.86,who:'@hemma',t:'00:12',txt:'Du kom hem nyss. Du står fortfarande i hallen med skorna på och tittar på mig. Du har stått där i tio minuter. Varför säger du ingenting?'},
  {id:'p13',node:'udden',x:.44,y:.82,who:'ditt konto',t:'00:13',me:true,txt:'Jag är hemma nu. Allt är bra. Ingen behöver leta efter mig.'}
];

// VMA, viktigt meddelande till allmänheten: sänds vid varje vändpunkt genom radioapparater och högtalare i bilden, annars som larm på telefonen.
// Rösten börjar som en myndighet och slutar som någon som känner dig.
export const CALLS={
  0:'VIKTIGT MEDDELANDE TILL ALLMÄNHETEN.\n\nKlockan är noll noll tretton. Alla i Karlstads centrum uppmanas att stanna där de är och <em>inte räkna klockslagen</em>.\n\nRösten gör en paus. Sedan, lägre, som om den läser från en annan lapp:\n\n<em>Till personen på bänken på Stora Torget. Ni har redan räknat. Gå fram till den som står stilla.</em>',
  1:'VIKTIGT MEDDELANDE.\n\nEn person har just lämnat torget och befinner sig nu i den vanliga staden. Personen är klädd som du. Personen har ditt ansikte. Personen <em>blinkar inte</em>.\n\nAllmänheten uppmanas att inte släppa in personen i sina hem. Den lämnade något på bänken.',
  3:'MEDDELANDE.\n\nSedan 1913 har en person försvunnit från torget varje vinter. Ingen av dem har saknats. <em>Någon kom alltid hem i deras ställe.</em>\n\nKyrkans port öppnas för den som har nyckeln.',
  4:'Inget utrop den här gången. Bara en andning, alldeles intill mikrofonen. Sedan en kvinnoröst:\n\n<em>Titta i älven. Där syns den riktiga staden. Där syns vart den med ditt ansikte är på väg.</em>',
  5:'VMA, UPPDATERING.\n\nPersonen med ditt ansikte har setts på väg hem till dig. Den har dina nycklar. Den har din telefon. Den svarar på ditt namn.\n\nDen har inte <em>lyktan</em>. Ta lyktan.',
  7:'Meddelandet spelas baklänges först. Sedan framlänges, med <em>din egen röst</em>:\n\n<em>Gå till Sandgrund. Svara när det ringer. Jag vill bara säga tack.</em>',
  posts:'SISTA MEDDELANDET FÖR NATTEN.\n\nDu har läst alla tretton telefonerna. Den som står i din hall kommer att blinka i morgon. Den lär sig fort.\n\n<em>Om du vill ha tillbaka ditt liv: kom tillbaka nästa natt. Och räkna baklänges.</em>'
};

// Efterlysningar: affischer som blåst ner från lyktstolparna, en från varje vinter då någon bytts ut. Ansiktena är bortskrapade.
export const PAGES=[
  {id:'e1',node:'torg_ost',x:.30,y:.86,d:'1913',txt:'EFTERLYST. Urmakare, 41 år. Försvann natten till den 1 december ur Domkyrkans urverk. Återfanns på morgonen, oskadd.\n\nHustrun vägrar ta emot honom. Hon säger: »Det där är inte min man.«'},
  {id:'e2',node:'freds',x:.30,y:.86,d:'1926',txt:'EFTERLYST. Telefonist, 19 år. Sågs senast sittande på en bänk på Stora Torget vid midnatt. Kom hem klockan 00.20.\n\nFamiljen anmälde henne saknad ändå.'},
  {id:'e3',node:'kung_vast',x:.66,y:.86,d:'1944',txt:'EFTERLYST av sin mor: pojke, 8 år.\n\nPojken sover i sin säng. Modern har satt upp den här lappen varje vinter i fyrtio år.'},
  {id:'e4',node:'vt1',x:.28,y:.86,d:'1958',txt:'SAKNAD. Ingenjör vid Statens Järnvägar. Han kom hem som vanligt den natten och har gått till arbetet varje dag sedan dess.\n\nHan har inte sovit en enda natt.'},
  {id:'e5',node:'biskop',x:.70,y:.84,d:'1971',txt:'SAKNAD sedan den 13 december: kvinna, 23 år.\n\nOm ni ser henne, tala inte med henne. Hon kommer att be er räkna.'},
  {id:'e6',node:'bro_start',x:.36,y:.86,d:'1987',txt:'EFTERLYSNING. Lärare, 34 år. Eleverna säger att han har slutat blinka. Han säger att han har väntat länge på sin tur.'},
  {id:'e7',node:'strand',x:.64,y:.86,d:'2003',txt:'Har du sett vår pappa? Han står i trädgården varje natt och tittar mot torget.\n\nNej, inte han. Den RIKTIGA.'},
  {id:'e8',node:'park1',x:.34,y:.86,d:'2019',txt:'SAKNAD. Ung kvinna, försvann från en bänk på Stora Torget vid midnatt. Hon kom aldrig hem. Ingen kom hem i hennes ställe.\n\nI år står det någon och väntar på torget.'},
  {id:'e10',node:'v7_6',x:.30,y:.84,d:'1937',txt:'EFTERLYST. Tidningsbud, 15 år. Gick sin runda på Sandbäcksgatan natten till den 13 december. Alla tidningar blev utdelade.\n\nPojken som kom hem på morgonen kunde inte läsa.'},
  {id:'e11',node:'v314_313',x:.34,y:.86,d:'1979',txt:'SAKNAD. Busschaufför, nattlinje 6. Körde ut sista turen och kom inte in. Bussen stod på Järnvägsgatan på morgonen med motorn igång.\n\nMannen som hämtade ut hans lön kunde inte namnet på en enda hållplats.'},
  {id:'e12',node:'v317_176',x:.30,y:.86,d:'1995',txt:'EFTERLYSNING. Sjuksköterska, nattskift. Stämplade in klockan 21.00 och ut klockan 07.00, som alltid.\n\nPatienterna på avdelningen säger att hon stod i dörren hela natten och räknade deras andetag.'},
  {id:'e13',node:'v261_307',x:.36,y:.80,d:'1999',txt:'EFTERLYST. Man, portier. Fotot och namnet har skrapats bort med något vasst.\n\nUnder står det med blyerts, i en barns handstil: <em>det där är inte pappa</em>'},
  {id:'e14',node:'v45_113',x:.32,y:.86,d:'2011',txt:'SAKNAD. Student. Gick hem från Sandgrund efter midnatt. Kom hem, sov, gick till tentan.\n\nSkrev sitt namn fel på alla tre bladen. Samma fel varje gång.'},
  {id:'e9',node:'park2',x:.64,y:.86,d:'I natt',txt:'EFTERLYST. Okänd. Mörk jacka. Försvann från en bänk på Stora Torget i natt klockan 00.00.\n\nFotot är taget i natt. Det är du, på bänken, med slutna ögon. Någon stod alldeles bredvid och höll i kameran.'}
];

// Radioapparater och högtalare i bilderna som sprakar till när ett meddelande kommer. Saknas en sådan på platsen tjuter telefonen i fickan.
export const RINGERS={
  stadshotellet:{x:.37,y:.66,label:'Radion i receptionen'},
  ol_bar:{x:.50,y:.30,label:'Skärmen ovanför baren'},
  kungsgatan:{x:.82,y:.62,label:'Högtalaren i busskuren'},
  museum:{x:.375,y:.60,label:'Högtalaren i entrén'},
  bibl:{x:.66,y:.61,label:'Radion på lånedisken'},
  mall_gang:{x:.50,y:.40,label:'Högtalarna i taket'}
};

// Ekon från den riktiga staden: ljud (namn i audio.js) och undertext. Väljs efter platsens område.
export const ECHOES={
  torg:[['laugh','(ett skratt, alldeles bakom dig)'],['buzz','(en telefon vibrerar i någons ficka)'],['slam','(en bildörr slår igen)'],['radio','(en bilradio: »…och klockan är nu tretton…«)'],['walk','(någon springer förbi)']],
  gata:[['bell','(dörrklockan i en butik plingar)'],['laugh','(två röster, mitt i ett skämt)'],['walk','(klackar på trottoaren, i takt med dina)'],['buzz','(ett sms-ljud, alldeles nära)'],['radio','(musik ur ett öppet fönster, som stängs)']],
  kyrka:[['organ','(orgeln: ett enda ackord, som tar slut för tidigt)'],['walk','(någon går uppför tornets trappa)'],['laugh','(ett barn fnissar under psalmen)']],
  alv:[['ice','(isen knakar, som om någon gick på den)'],['radio','(en båtradio: »…ingen har sett henne sedan midnatt…«)'],['walk','(steg på bron, åt andra hållet)']],
  park:[['dog','(en hund skäller, långt bort)'],['laugh','(någon ropar ett namn. Ditt.)'],['ice','(det knäpper i träden)']],
  mall:[['hum','(rulltrappan gnisslar, som när någon tung kliver på)'],['bell','(en kassa piper)'],['radio','(högtalarna: »…ombeds komma till informationsdisken…«)'],['walk','(en vagn som rullar, utan någon som skjuter)']],
  ol:[['pins','(ett klot rullar längs banan och slår ut käglorna)'],['cheer','(jubel, som när någon gör mål)'],['glass','(glas som skålar)'],['laugh','(skratt vid baren)']]
};

// Målraden under platsnamnet, efter steget i gåtkedjan.
export const GOALS=[
  'Gå fram till den som står stilla mitt på torget',
  'Se vad den lämnade kvar på bänken',
  'Fråga den som aldrig vänder sig om, vid Rådhuset',
  'Pröva bronsnyckeln på Domkyrkans port',
  'Titta i Klarälven, under Stadshotellet',
  'Ta det som lyser i båten',
  'Följ lågan till Kungsgatan',
  'Gå till Sandgrund och svara när det ringer',
  'Natten är slut, för den här gången'
];

// Sms från ett okänt nummer: den som har ditt ansikte skriver till dig under natten, ett meddelande per vändpunkt (index = delen du just har nått).
// h: skickas i stället om du har tvekat eller gått ifrån en gåta (natten kommer ihåg det). from: avsändaren, som byter namn när natten går.
export const SMS=[
  null,
  {from:'Okänt nummer',txt:'Du blinkade. Det var allt jag behövde.'},
  {from:'Okänt nummer',txt:'Läs lappen noga. Jag skrev den med din hand.'},
  {from:'Okänt nummer',txt:'Statyn har räknat åt dig. Det har jag också. Tretton.',h:'Du tvekade vid statyn. Jag tvekar aldrig.'},
  {from:'Okänt nummer',txt:'Nyckeln är varm för att jag höll i den först.',h:'Porten skrattade åt dig. Inte åt mig.'},
  {from:'Okänt nummer',txt:'Alla bänkar vände sig mot dig. Jag satt längst fram.'},
  {from:'Okänt nummer',txt:'Du vinkade tillbaka. Tack. Nu vet jag hur man gör.'},
  {from:'Okänt nummer',txt:'Ta inte med ljuset hem. Där är det redan tänt.'},
  {from:'Du',txt:'Det ringer snart. Svara med din egen röst, medan du har den kvar.',h:'Det ringer snart. Du har gått ifrån förut. Gör inte det nu.'},
  {from:'Du',txt:'Jag är hemma nu. Skorna står i hallen. Godnatt.'}
];
