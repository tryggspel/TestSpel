// KLOCKAN 13 · Del 2 · Sommaren. Väljs med ?sommar. Egen sparplats.
// Midsommardagen, klockan tolv. Fåglarna tystnar. Tolv slag och ett trettonde. Mellan 12.00 och 13.00 står solen stilla över Karlstad.
// Samma motor och samma stad som vintern, i vitglödgat middagsljus (bilderna i img/sommar, gjorda ur vinterbilderna så att formen är kvar).
// Skräcken är frånvaro: inga figurer, inga ansikten, inget som hoppar fram. Se SOMMAR.md.
// Etapp 1 (byggd nu): värmen och den egna skuggan som motor, dag 1 på torget. Övriga dagar byggs i kommande etapper.
import {WHY,STEPS,SPOTS,CALLS,FEED,NIGHT_INTRO,NIGHT_END,ACT,STORY_NODES,ROAD,GAS,HINTS,WHISPERS,ROLE,NODE_KIMG,AVVAG} from './story.js?v=69';
import {NODE_TEXT,NODE_SPOTS,PATH_TEXT} from './places.js?v=8';
import {POSTS,ECHOES,PAGES,RINGERS} from './lore.js?v=11';
import {STREET_TEXT} from './gator.js?v=1';
import {SIMG} from './sommar-bilder.js?v=2';

export const SUMMER = typeof location!=='undefined' && /[?&]sommar\b/.test(location.search);
// provläge: ?sommar&dag=N låter skuggan och värmen bete sig som dag N utan att spelet ändras
export const TESTDAY = (()=>{ if(typeof location==='undefined') return 0; const m=/[?&]dag=(\d+)/.exec(location.search); return m?Math.max(1,Math.min(13,+m[1])):0; })();
// bilderna som finns i sommarljus. Platser utan sommarbild finns inte i sommaren (värmedis i stället för en väg dit).
// ---------- sommarens egna platser: nya motiv som inte finns i vintern ----------
// Varje plats är några egna bilder (img/sommar/<id>.jpg med djupkarta img/<id>_d.jpg) och läggs in i världen av walk.js (summerWorld).
// cam är platsens läge i stadens koordinater (för kartan). Utgångarna har handplacerade lägen i bilden (at).
// Kroppkärrssjön: skogssjön nordväst om centrum, nås med cykel från torget.
export const PLACES = [
  {id:'sjo_stig', title:'Kroppkärrssjön, stigen', zone:'park', shade:1, img:'sjo_stig', cam:{x:-1600,y:0,z:-1400,yaw:180,pitch:2},
   exits:[{to:'sjo_brygga',rel:'ahead',turn:1,at:{u:.5,v:.58},label:'Ner till sjön'},{to:'torget',rel:'back',turn:1,label:'Cykla tillbaka till stan'}]},
  {id:'sjo_brygga', title:'Kroppkärrssjön, badbryggan', zone:'alv', img:'sjo_brygga', cam:{x:-1610,y:0,z:-1440,yaw:180,pitch:0},
   after:{flag:'sjoB',img:'sjo_brygga_b'},
   exits:[{to:'sjo_vass',rel:'left',turn:1,at:{u:.1,v:.62},label:'Vassen'},{to:'sjo_stig',rel:'back',turn:1,label:'Stigen'}]},
  {id:'sjo_vass', title:'Kroppkärrssjön, vassen', zone:'alv', img:'sjo_vass', cam:{x:-1625,y:0,z:-1445,yaw:150,pitch:0},
   exits:[{to:'sjo_brygga',rel:'ahead',turn:1,at:{u:.47,v:.68},label:'Bryggan'},{to:'sjo_stig',rel:'back',turn:1,label:'Stigen'}]},
  // Orrholmens badplats: stranden vid älven, bryggan och hopptornet
  {id:'orr_strand', title:'Orrholmens badplats', zone:'alv', img:'orr_strand', cam:{x:-1330,y:0,z:330,yaw:200,pitch:0},
   exits:[{to:'orr_brygga',rel:'ahead',turn:1,at:{u:.5,v:.55},label:'Bryggan'},{to:'torget',rel:'back',turn:1,label:'Cykla tillbaka till stan'}]},
  {id:'orr_brygga', title:'Orrholmen, bryggan', zone:'alv', img:'orr_brygga', cam:{x:-1340,y:0,z:350,yaw:200,pitch:0},
   exits:[{to:'orr_torn',rel:'ahead',turn:1,at:{u:.6,v:.62},label:'Hopptornet'},{to:'orr_strand',rel:'back',turn:1,label:'Stranden'}]},
  {id:'orr_torn', title:'Orrholmen, hopptornet', zone:'alv', img:'orr_torn', cam:{x:-1350,y:0,z:380,yaw:200,pitch:6},
   after:{flag:'orrB',img:'orr_torn_b'},
   exits:[{to:'orr_brygga',rel:'back',turn:1,label:'Bryggan'}]},
  // Mariebergsskogen: parkskogen, lekplatsen och gungorna vid sjön
  {id:'mar_skog', title:'Mariebergsskogen', zone:'park', shade:1, img:'mar_skog', cam:{x:-900,y:0,z:800,yaw:220,pitch:0},
   exits:[{to:'mar_lek',rel:'ahead',turn:1,at:{u:.3,v:.62},label:'Lekplatsen'},{to:'torget',rel:'back',turn:1,label:'Cykla tillbaka till stan'}]},
  {id:'mar_lek', title:'Mariebergsskogen, lekplatsen', zone:'park', img:'mar_lek', cam:{x:-920,y:0,z:830,yaw:220,pitch:0},
   exits:[{to:'mar_gungor',rel:'left',turn:1,at:{u:.2,v:.7},label:'Gungorna'},{to:'mar_skog',rel:'back',turn:1,label:'Stigen'}]},
  {id:'mar_gungor', title:'Mariebergsskogen, gungorna', zone:'park', img:'mar_gungor', cam:{x:-925,y:0,z:835,yaw:200,pitch:0},
   after:{flag:'marB',img:'mar_gungor_b'},
   exits:[{to:'mar_lek',rel:'back',turn:1,label:'Lekplatsen'}]},
  // Skutberget: tallskogen, klipporna och stranden mot Vänern
  {id:'sku_skog', title:'Skutberget, tallskogen', zone:'park', shade:1, img:'sku_skog', cam:{x:-6570,y:0,z:1300,yaw:240,pitch:0},
   exits:[{to:'sku_klippor',rel:'ahead',turn:1,at:{u:.42,v:.7},label:'Klipporna'},{to:'torget',rel:'back',turn:1,label:'Bussen tillbaka till stan'}]},
  {id:'sku_klippor', title:'Skutberget, klipporna', zone:'alv', img:'sku_klippor', cam:{x:-6600,y:0,z:1320,yaw:240,pitch:-2},
   exits:[{to:'sku_strand',rel:'right',turn:1,at:{u:.9,v:.7},label:'Stranden'},{to:'sku_skog',rel:'back',turn:1,label:'Tallskogen'}]},
  {id:'sku_strand', title:'Skutberget, stranden', zone:'alv', img:'sku_strand', cam:{x:-6620,y:0,z:1360,yaw:240,pitch:-4},
   after:{flag:'skuB',img:'sku_strand_b'},
   exits:[{to:'sku_klippor',rel:'back',turn:1,label:'Klipporna'}]},
  // Sundstabadet: utomhusbadet, kassan, bassängen och kanten
  {id:'sun_ingang', title:'Sundstabadet, entrén', zone:'park', shade:1, img:'sun_ingang', cam:{x:250,y:0,z:-950,yaw:20,pitch:0},
   exits:[{to:'sun_bassang',rel:'ahead',turn:1,at:{u:.53,v:.6},label:'Vändkorset'},{to:'torget',rel:'back',turn:1,label:'Cykla tillbaka till stan'}]},
  {id:'sun_bassang', title:'Sundstabadet, bassängen', zone:'alv', img:'sun_bassang', cam:{x:270,y:0,z:-1000,yaw:20,pitch:0},
   exits:[{to:'sun_kant',rel:'right',turn:1,at:{u:.82,v:.62},label:'Bassängkanten'},{to:'sun_ingang',rel:'back',turn:1,label:'Entrén'}]},
  {id:'sun_kant', title:'Sundstabadet, kanten', zone:'alv', img:'sun_kant', cam:{x:300,y:0,z:-1010,yaw:60,pitch:-4},
   after:{flag:'sunB',img:'sun_kant_b'},
   exits:[{to:'sun_bassang',rel:'back',turn:1,label:'Bassängen'}]},
  // Inre hamnen: kajen, gästbryggan och båten
  {id:'ham_kaj', title:'Inre hamnen, kajen', zone:'alv', img:'ham_kaj', cam:{x:900,y:0,z:950,yaw:160,pitch:0},
   exits:[{to:'ham_brygga',rel:'left',turn:1,at:{u:.22,v:.74},label:'Gästbryggan'},{to:'torget',rel:'back',turn:1,label:'Gå tillbaka till torget'}]},
  {id:'ham_brygga', title:'Inre hamnen, gästbryggan', zone:'alv', img:'ham_brygga', cam:{x:880,y:0,z:990,yaw:180,pitch:-2},
   after:{flag:'hamB',img:'ham_brygga_b'},
   exits:[{to:'ham_bat',rel:'right',turn:1,at:{u:.83,v:.62},label:'Träbåten'},{to:'ham_kaj',rel:'back',turn:1,label:'Kajen'}]},
  {id:'ham_bat', title:'Inre hamnen, båten', zone:'alv', img:'ham_bat', cam:{x:895,y:0,z:1010,yaw:200,pitch:-8},
   exits:[{to:'ham_brygga',rel:'back',turn:1,label:'Bryggan'}]},
  // Alster: midsommarängen, bordet och stången
  {id:'als_ang', title:'Alster, midsommarängen', zone:'park', img:'als_ang', cam:{x:9500,y:0,z:-2500,yaw:90,pitch:2},
   exits:[{to:'als_stang',rel:'ahead',turn:1,at:{u:.28,v:.8},label:'Midsommarstången'},{to:'als_bord',rel:'right',turn:1,at:{u:.82,v:.8},label:'Bordet'},{to:'torget',rel:'back',turn:1,label:'Bussen tillbaka till stan'}]},
  {id:'als_bord', title:'Alster, bordet under björken', zone:'park', shade:1, img:'als_bord', cam:{x:9530,y:0,z:-2480,yaw:120,pitch:-4},
   exits:[{to:'als_ang',rel:'back',turn:1,label:'Ängen'}]},
  {id:'als_stang', title:'Alster, midsommarstången', zone:'park', img:'als_stang', cam:{x:9520,y:0,z:-2520,yaw:90,pitch:4},
   after:{flag:'alsB',img:'als_stang_b'},
   exits:[{to:'als_ang',rel:'back',turn:1,label:'Ängen'}]}
];
// vägar från staden ut till platserna (läggs på platser som redan finns)
export const LINKS = [
  {from:'torget', ex:{to:'sjo_stig',rel:'left',turn:1,at:{u:.05,v:.6},label:'Cykla till Kroppkärrssjön',needs:s=>s.night>=2,locked:'Inte i dag. I dag är det torget.'}},
  {from:'torget', ex:{to:'orr_strand',rel:'left',turn:1,at:{u:.05,v:.68},label:'Cykla till Orrholmen',needs:s=>s.night>=3,locked:'Inte än. Badplatsen väntar.'}},
  {from:'torget', ex:{to:'mar_skog',rel:'left',turn:1,at:{u:.05,v:.76},label:'Cykla till Mariebergsskogen',needs:s=>s.night>=4,locked:'Inte än. Parken väntar.'}},
  {from:'torget', ex:{to:'sku_skog',rel:'left',turn:1,at:{u:.05,v:.84},label:'Bussen till Skutberget',needs:s=>s.night>=5,locked:'Bussen går inte i dag.'}},
  {from:'torget', ex:{to:'sun_ingang',rel:'right',turn:1,at:{u:.95,v:.6},label:'Cykla till Sundstabadet',needs:s=>s.night>=6,locked:'Badet har inte öppnat än.'}},
  {from:'torget', ex:{to:'ham_kaj',rel:'right',turn:1,at:{u:.95,v:.68},label:'Gå ner till Inre hamnen',needs:s=>s.night>=7,locked:'Inte än. Hamnen väntar.'}},
  {from:'torget', ex:{to:'als_ang',rel:'right',turn:1,at:{u:.95,v:.76},label:'Bussen till Alster',needs:s=>s.night>=8,locked:'Bussen till Alster går inte i dag.'}}
];
const PLACE_IMG = PLACES.flatMap(p=>[p.img,p.after&&p.after.img]).filter(Boolean);
export const SUMMER_IMG = new Set([...SIMG,...PLACE_IMG]);
// hur många dagar som är byggda. Efter den sista kommer slutskärmen med nästa dag som krok.
export const SUMMER_DAYS = 8;

const say = (a,t) => a.say(t);

// ---------- dag 1 · Stora Torget · det som saknas: fåglarna · ekot: tretton slag mitt på dagen ----------
const S_STEPS = [
  {id:'s_bank', goal:'Bänken på torget står i sin egen skugga', node:'torget', done:s=>!!s.k.s_bank,
   hint:['Allt annat på torget ligger i solen.','Rör vid bänken på Stora Torget.']},
  {id:'s_kur', goal:'Någon väntar i busskuren på Kungsgatan', node:'kungsgatan', done:s=>!!s.k.s_kur,
   hint:['Du hörde en tidning bläddras.','Gå in på Kungsgatan och rör vid busskuren.']},
  {id:'s_slag', goal:'Rådhuset vid Fredsgatan. Klockan där har slutat gå', node:'freds', done:s=>!!s.k.s_slag,
   hint:['Klockan på Rådhuset syns från hela platsen.','Gå till Rådhuset och rör vid klockan på fasaden.']},
  {id:'ett', goal:'Klockan slår ett', node:null, done:s=>s.night>1, hint:['Dagen är slut.','Klockan slår ett av sig själv.']},
// ---------- dag 2 · Kroppkärrssjön · det som saknas: vinden · ekot: ett rop från stranden ----------
  {id:'sj_hand', goal:'Kroppkärrssjön. Cykla dit från torget', node:'sjo_brygga', done:s=>!!s.k.sj_hand,
   hint:['Sjön ligger i skogen nordväst om stan. Det går en väg dit från torget.','Cykla från torget till Kroppkärrssjön och rör vid handduken på bryggan.']},
  {id:'sj_sand', goal:'Någon har lämnat sina saker i vassen', node:'sjo_vass', done:s=>!!s.k.sj_sand,
   hint:['Ropet kom från stranden, inte från vattnet.','Gå till vassen och rör vid sandalerna på stenen.']},
  {id:'sj_ring', goal:'Badringen ligger kvar mitt på sjön', node:'sjo_brygga', done:s=>!!s.k.sj_ring,
   hint:['Den har inte rört sig sedan du kom.','Gå ut på bryggan och rör vid badringen.']},
  {id:'ett2', goal:'Klockan slår ett', node:null, done:s=>s.night>2, hint:['Dagen är slut.','Klockan slår ett av sig själv.']},
// ---------- dag 3 · Orrholmens badplats · det som saknas: plasket · ekot: ett barn som räknar inför ett hopp ----------
  {id:'or_hand', goal:'Orrholmens badplats. Cykla dit från torget', node:'orr_strand', done:s=>!!s.k.or_hand,
   hint:['Badplatsen ligger vid älven, sydväst om stan.','Cykla från torget till Orrholmen och rör vid handduken på sanden.']},
  {id:'or_boj', goal:'Gå ut på bryggan', node:'orr_brygga', done:s=>!!s.k.or_boj,
   hint:['Livbojen hänger vid tornet.','Gå ut på bryggan och rör vid livbojen.']},
  {id:'or_tre', goal:'Någon står uppe på hopptornet', node:'orr_torn', done:s=>!!s.k.or_tre,
   hint:['Rösten kom från plattformen.','Gå fram till hopptornet och rör vid det.']},
  {id:'ett3', goal:'Klockan slår ett', node:null, done:s=>s.night>3, hint:['Dagen är slut.','Klockan slår ett av sig själv.']},
// ---------- dag 4 · Mariebergsskogen · det som saknas: barnen · ekot: gungor som gnisslar, en i taget ----------
  {id:'ma_bank', goal:'Mariebergsskogen. Cykla dit från torget', node:'mar_skog', done:s=>!!s.k.ma_bank,
   hint:['Parken ligger söder om stan, vid vattnet.','Cykla från torget till Mariebergsskogen och rör vid bänken.']},
  {id:'ma_hink', goal:'Lekplatsen är tom', node:'mar_lek', done:s=>!!s.k.ma_hink,
   hint:['Någon har lämnat sina saker i sandlådan.','Gå till lekplatsen och rör vid hinken i sandlådan.']},
  {id:'ma_gunga', goal:'En gunga gnisslar', node:'mar_gungor', done:s=>!!s.k.ma_gunga,
   hint:['Ljudet kommer från raden av gungor.','Gå till gungorna och rör vid dem.']},
  {id:'ett4', goal:'Klockan slår ett', node:null, done:s=>s.night>4, hint:['Dagen är slut.','Klockan slår ett av sig själv.']},
// ---------- dag 5 · Skutberget · det som saknas: horisonten · ekot: hundra badande, och ingen ----------
  {id:'sk_vaska', goal:'Skutberget. Ta bussen från torget', node:'sku_klippor', done:s=>!!s.k.sk_vaska,
   hint:['Skutberget ligger vid Vänern, väster om stan.','Ta bussen från torget till Skutberget och rör vid väskorna på klippan.']},
  {id:'sk_strand', goal:'Stranden är full', node:'sku_strand', done:s=>!!s.k.sk_strand,
   hint:['Du hör dem från klipporna.','Gå till stranden och rör vid livräddarstolen.']},
  {id:'ett5', goal:'Klockan slår ett', node:null, done:s=>s.night>5, hint:['Dagen är slut.','Klockan slår ett av sig själv.']},
// ---------- dag 6 · Sundstabadet · det som saknas: din skugga · ekot: visselpipan och en röst som räknar in alla ----------
  {id:'su_kassa', goal:'Sundstabadet. Cykla dit från torget', node:'sun_ingang', done:s=>!!s.k.su_kassa,
   hint:['Utomhusbadet ligger norr om stan, vid Sundsta.','Cykla från torget till Sundstabadet och rör vid kassaluckan.']},
  {id:'su_stol', goal:'Livräddarstolen vid bassängen', node:'sun_bassang', done:s=>!!s.k.su_stol,
   hint:['Någon har uppsikt över bassängen.','Gå in genom vändkorset och rör vid livräddarstolen.']},
  {id:'su_rakna', goal:'Rösten räknar in alla', node:'sun_kant', done:s=>!!s.k.su_rakna,
   hint:['Räkningen kommer från kanten, vid stegen.','Gå till bassängkanten och rör vid stegen.']},
  {id:'ett6', goal:'Klockan slår ett', node:null, done:s=>s.night>6, hint:['Dagen är slut.','Klockan slår ett av sig själv.']},
// ---------- dag 7 · Inre hamnen · det som saknas: spegelbilderna · ekot: en motor på tomgång ----------
  {id:'ha_glass', goal:'Inre hamnen. Gå ner dit från torget', node:'ham_kaj', done:s=>!!s.k.ha_glass,
   hint:['Hamnen ligger söder om stan, där älven möter Vänern.','Gå från torget ner till Inre hamnen och rör vid glassen på kioskdisken.']},
  {id:'ha_bat', goal:'Någon har lämnat sin båt', node:'ham_bat', done:s=>!!s.k.ha_bat,
   hint:['Träbåten längst ut vid gästbryggan.','Gå ut på gästbryggan till träbåten och rör vid termosen.']},
  {id:'ha_spegel', goal:'Vattnet vid gästbryggan', node:'ham_brygga', done:s=>!!s.k.ha_spegel,
   hint:['Det är så stilla att båtarna står dubbla.','Gå tillbaka till gästbryggan och rör vid vattnet.']},
  {id:'ett7', goal:'Klockan slår ett', node:null, done:s=>s.night>7, hint:['Dagen är slut.','Klockan slår ett av sig själv.']},
// ---------- dag 8 · Alster · det som saknas: insekterna · ekot: en ringdans som sjungs långt borta ----------
  {id:'al_lada', goal:'Alster. Ta bussen från torget', node:'als_ang', done:s=>!!s.k.al_lada,
   hint:['Midsommarängen ligger öster om stan, i Alster.','Ta bussen från torget till Alster och rör vid ladan.']},
  {id:'al_bord', goal:'Bordet är dukat', node:'als_bord', done:s=>!!s.k.al_bord,
   hint:['Bordet står i skuggan under björken.','Gå till bordet och rör vid jordgubbarna.']},
  {id:'al_ring', goal:'Midsommarstången', node:'als_stang', done:s=>!!s.k.al_ring,
   hint:['Sången kommer från stången.','Gå fram till midsommarstången och rör vid den.']},
  {id:'ett8', goal:'Klockan slår ett', node:null, done:s=>s.night>8, hint:['Dagen är slut.','Klockan slår ett av sig själv.']}
];

const S_SPOTS = {
  torget: [
    {id:'bank', x:.31, y:.71, label:'Bänken', key:true, when:s=>!s.k.s_bank,
      act:(s,a)=>{ s.k.s_bank=1; a.sfx('breath');
        a.note('Torget, 12.04: skuggan under bänken var kall som källarluft. Inte en fågel i hela stan');
        say(a,'Bänken är så het att du inte kan lägga handen på sitsen. Under den ligger skuggan, svart och skarp, som ett hål i stenen.\n\nDu böjer dig ner och håller handen i den. Den är kall. Kall som källarluft, mitt på dagen.\n\nDu lyssnar efter fåglarna. Det finns inga. Inte en, i hela staden.'); }},
    {id:'radhus', x:.50, y:.46, label:'Rådhuset',
      act:(s,a)=>say(a,'Rådhuset glöder vitt mot himlen. Himlen är för blå. Den är blå på ett sätt som gör ont om du tittar för länge.\n\nInget flygplan. Inget streck efter något. Inget moln, hur långt du än letar.')}
  ],
  kungsgatan: [
    {id:'kur', x:.80, y:.58, label:'Busskuren', key:true, when:s=>s.k.s_bank&&!s.k.s_kur,
      act:(s,a)=>{ s.k.s_kur=1; a.sfx('page');
        a.note('Busskuren på Kungsgatan: någon vände blad i en tidning där inne. Kuren var tom');
        say(a,'Busskuren är en låda av glas mitt i solen. Luften i den står stilla.\n\n<!--ljud:page-->Inifrån hörs en tidningssida som vänds. Sedan en till. Någon som har gott om tid, och väntar.\n\nKuren är tom. Det har den varit hela tiden.'); }},
    {id:'trad', x:.23, y:.45, label:'Trädet',
      act:(s,a)=>say(a,'Lönnen har blivit blek av värmen. Löven hänger rakt ner, som tygtrasor.\n\nDet är det första trädet du har sett i sommar som inte har en enda fågel i sig. Du vet inte varför du vet det. Du vet det.')}
  ],
  sjo_brygga: [
    {id:'hand', x:.36, y:.66, label:'Handduken', key:true, when:s=>!s.k.sj_hand,
      act:(s,a)=>{ s.k.sj_hand=1; a.sfx('breath');
        a.note('Kroppkärrssjön: en kvinna ropade från stranden. Kom upp nu, du är alldeles blå om läpparna. Ingen svarade');
        say(a,'Handduken på räcket är het och torr. Någon har vikt den dubbel, noga, som man gör när man tänker komma tillbaka.\n\nVassen står som målad. Inte ett strå rör sig. Badringen ligger mitt på sjön, där den ligger.\n\nFrån stranden ropar en kvinna, med den där tonen som ska låta glad: <em>Kom upp nu. Du är alldeles blå om läpparna.</em>'); }},
    {id:'ring', x:.475, y:.62, label:'Badringen', key:true, when:s=>s.k.sj_sand&&!s.k.sj_ring,
      act:(s,a)=>{ s.k.sj_ring=1; s.f.sjoB=1; a.sfx('glitch');
        a.note('Bryggan: badringen drev aldrig in. När jag vände mig om var handduken borta, och det satt en stege längst ut');
        a.reveal();
        say(a,'Du ställer dig på bryggan och väntar på att ringen ska driva in. Den rör sig inte. Det finns ingen vind som kan flytta den.\n\n<!--rv-->Du vänder dig om. Handduken på räcket är borta. Längst ut sitter en badstege som inte satt där nyss.\n\nRopet från stranden tystnar mitt i ett ord.'); }}
  ],
  sjo_vass: [
    {id:'sandaler', x:.53, y:.87, label:'Sandalerna', key:true, when:s=>s.k.sj_hand&&!s.k.sj_sand,
      act:(s,a)=>{ s.k.sj_sand=1; a.sfx('page');
        a.note('Vassen: barnsandaler, storlek 28, och en hopvikt handduk. Hon har ropat sedan 1958');
        say(a,'Ett par barnsandaler, storlek tjugoåtta, med kardborrebanden öppna. Bredvid dem en handduk, hopvikt.\n\nHon ropar igen. Exakt likadant, som en inspelning. <em>Kom upp nu. Du är alldeles blå om läpparna.</em>\n\nIngen svarar. Hon har ropat sedan 1958.'); }}
  ],
  orr_strand: [
    {id:'hand', x:.43, y:.8, label:'Handduken', key:true, when:s=>!s.k.or_hand,
      act:(s,a)=>{ s.k.or_hand=1; a.sfx('breath');
        a.note('Orrholmen: en handduk och badtofflor på sanden, tårna mot vattnet. Ingen hade gått ner till vattnet');
        say(a,'Handduken på sanden är utbredd och slät, som om ingen har legat på den än. Badtofflorna står bredvid, med tårna mot vattnet.\n\nSanden är så het att den knastrar. Det finns inga spår ner till vattnet. Inga upp heller.\n\nUte vid tornet hörs en barnröst. <em>Mamma, titta!</em>'); }},
    {id:'kur', x:.2, y:.44, label:'Omklädningsrummet',
      act:(s,a)=>say(a,'Dörren till omklädningsrummet står öppen. Därifrån kommer en svag lukt av blött trä.\n\nDärinne droppar det. Långsamt och jämnt, som från något som just har hängts upp blött.')}
  ],
  orr_brygga: [
    {id:'boj', x:.67, y:.52, label:'Livbojen', key:true, when:s=>s.k.or_hand&&!s.k.or_boj,
      act:(s,a)=>{ s.k.or_boj=1; a.sfx('glitch');
        a.note('Orrholmen: livbojen gick inte att lyfta av. Som fastvuxen');
        say(a,'Du försöker lyfta av livbojen. Den sitter fast, som fastvuxen i stolpen.\n\nVattnet under bryggan är svart. Du ser inte botten, fast det borde vara grunt här.\n\nUppe på tornet: <em>Jag hoppar på tre!</em>'); }}
  ],
  orr_torn: [
    {id:'tre', x:.49, y:.55, label:'Hopptornet', key:true, when:s=>s.k.or_boj&&!s.k.or_tre,
      act:(s,a)=>{ s.k.or_tre=1; s.f.orrB=1;
        a.note('Hopptornet: hon räknade till två. Det blev aldrig tre. Ringarna kom ändå');
        a.reveal();
        say(a,'En barnröst, rakt ovanför dig: <em>Ett. Två.</em>\n\nDet blir aldrig tre. Du väntar. Det plaskar inte.\n\n<!--rv-->Under tornet sprider sig ringar på vattnet, en efter en, som efter ett hopp.'); }}
  ],
  mar_skog: [
    {id:'bank', x:.78, y:.73, label:'Bänken', key:true, when:s=>!s.k.ma_bank,
      act:(s,a)=>{ s.k.ma_bank=1; a.sfx('breath');
        a.note('Mariebergsskogen: bänken i skuggan var sval. Längre in gnisslade en gunga, en gång');
        say(a,'Bänken står i skuggan under ekarna. Träet är svalt. Det är det enda svala du har rört i dag.\n\nLängre in i parken gnisslar en gunga. En gång. Sedan är det tyst igen.'); }}
  ],
  mar_lek: [
    {id:'hink', x:.66, y:.68, label:'Hinken', key:true, when:s=>s.k.ma_bank&&!s.k.ma_hink,
      act:(s,a)=>{ s.k.ma_hink=1; a.sfx('page');
        a.note('Lekplatsen: hinken var full av packad sand. Ingen hade vänt den');
        say(a,'En hink och en spade i sandlådan. Hinken är full av sand, hårt packad, som inför en sandkaka som aldrig blev vänd.\n\nGungorna hänger rakt ner. Sanden under dem är urgröpt av fötter som har bromsat, sommar efter sommar.'); }}
  ],
  mar_gungor: [
    {id:'gunga', x:.36, y:.66, label:'Gungorna', key:true, when:s=>s.k.ma_hink&&!s.k.ma_gunga,
      act:(s,a)=>{ s.k.ma_gunga=1; s.f.marB=1;
        a.note('Gungorna: en stod kvar uppe i luften, mitt i en svängning. Skuggan på sanden hängde rakt ner');
        a.reveal();
        say(a,'Gungorna gnisslar. Först den längst bort, sedan nästa, sedan nästa, i tur och ordning längs raden. Ingen av dem rör sig.\n\nDu blinkar mot solen.\n\n<!--rv-->Den andra gungan hänger kvar uppe i luften, med kedjorna sträckta. På sanden under den hänger skuggan rakt ner.'); }}
  ],
  sku_klippor: [
    {id:'vaska', x:.37, y:.66, label:'Väskorna', key:true, when:s=>!s.k.sk_vaska,
      act:(s,a)=>{ s.k.sk_vaska=1; a.sfx('breath');
        a.note('Skutberget: två väskor och sandaler på klippan. Ingen horisont. Stranden var full av röster');
        say(a,'Två korgväskor står på klippan. Sandalerna bredvid står prydligt, med hälarna mot vattnet.\n\nDet finns ingen horisont. Vänern och himlen har samma blå, och någonstans där ute slutar den ena och börjar den andra.\n\nFrån stranden hörs röster. Många. En boll som studsar, en radio med fotboll.'); }}
  ],
  sku_strand: [
    {id:'stol', x:.61, y:.52, label:'Livräddarstolen', key:true, when:s=>s.k.sk_vaska&&!s.k.sk_strand,
      act:(s,a)=>{ s.k.sk_strand=1; s.f.skuB=1;
        a.note('Stranden: hundra handdukar. När jag blundade och tittade igen hade alla en fuktig fläck, formad som en kropp');
        a.reveal();
        say(a,'Stranden är full. Du hör dem: hundra röster, tvåhundra. Någon som ropar på glass. Livräddarstolen är tom.\n\nDu blundar mot solen ett ögonblick.\n\n<!--rv-->När du tittar igen har handdukarna mörka, fuktiga fläckar, formade som kroppar. Rösterna har tystnat. Du hör att de har vänt sig mot dig.'); }}
  ],
  sun_ingang: [
    {id:'kassa', x:.39, y:.52, label:'Kassaluckan', key:true, when:s=>!s.k.su_kassa,
      act:(s,a)=>{ s.k.su_kassa=1; a.sfx('tick');
        a.note('Sundstabadet: luckan var stängd, men någon stämplade biljetter där inne. Jag hade ingen skugga');
        say(a,'Luckan är stängd. Bakom glaset hörs en stämpel. Dunk. Dunk. En för varje barn som går in.\n\nVändkorset står stilla. Du har inte sett någon gå igenom.\n\nDu ser ner på betongen framför luckan. Allt annat här har en skugga. Inte du.'); }}
  ],
  sun_bassang: [
    {id:'stol', x:.49, y:.5, label:'Livräddarstolen', key:true, when:s=>s.k.su_kassa&&!s.k.su_stol,
      act:(s,a)=>{ s.k.su_stol=1; a.sfx('breath');
        a.note('Bassängen: en visselpipa. Allt plask slutade på en gång. Nu räknar vi in alla');
        say(a,'Livräddarstolen är tom. Bassängen ligger blank som en spegel. Ändå hör du plask, skrik och skratt, överallt omkring dig.\n\n<!--ljud:pipa-->En visselpipa, kort och hård. Allt plask slutar på samma gång.\n\nEn vuxen röst, vänlig: <em>Upp ur vattnet nu, allihop. Nu räknar vi in alla.</em>'); }}
  ],
  sun_kant: [
    {id:'stege', x:.5, y:.66, label:'Stegen', key:true, when:s=>s.k.su_stol&&!s.k.su_rakna,
      act:(s,a)=>{ s.k.su_rakna=1; s.f.sunB=1;
        a.note('Kanten: rösten räknade till tjugoåtta och började om. Fotspåren kom upp ur bassängen och ställde sig i rad');
        a.reveal();
        say(a,'Rösten räknar, lugnt. <em>Tjugosex. Tjugosju. Tjugoåtta.</em> Den tystnar. Den börjar om från ett.\n\nTjugoåtta igen. Någon fattas.\n\n<!--rv-->På betongen: blöta fotspår, små, upp ur bassängen vid stegen. De går fram till dig och fortsätter i en rad längs kanten, som barn som ställt upp sig.'); }}
  ],
  ham_kaj: [
    {id:'glass', x:.63, y:.6, label:'Glassen', key:true, when:s=>!s.k.ha_glass,
      act:(s,a)=>{ s.k.ha_glass=1; a.sfx('breath');
        a.note('Inre hamnen: glassen hade runnit över disken. Inte en geting hade hittat den');
        say(a,'En glasstrut står kvar i hållaren på kioskdisken. Glassen har runnit ner över disken och stelnat i solen.\n\nInte en geting har hittat den. Inte en fluga.\n\nNågonstans ute vid bryggorna går en båtmotor på tomgång. Tuff, tuff, tuff. Den kommer aldrig närmare.'); }}
  ],
  ham_bat: [
    {id:'termos', x:.49, y:.54, label:'Termosen', key:true, when:s=>s.k.ha_glass&&!s.k.ha_bat,
      act:(s,a)=>{ s.k.ha_bat=1; a.sfx('breath');
        a.note('Båten: termosen var varm, tidningen hopvikt. Motorn var uppfälld, men jag hörde den gå');
        say(a,'En termos och en hopvikt tidning på toften, som om någon bara klev i land en stund.\n\nTermosen är varm. Inte av solen. Varm inifrån, som nybryggt kaffe.\n\nUtombordaren är uppfälld, propellern torr. Ändå hör du motorn gå. Den låter som om den kommer underifrån.'); }}
  ],
  ham_brygga: [
    {id:'vatten', x:.5, y:.86, label:'Vattnet', key:true, when:s=>s.k.ha_bat&&!s.k.ha_spegel,
      act:(s,a)=>{ s.k.ha_spegel=1; s.f.hamB=1;
        a.note('Gästbryggan: båtarna hade inga spegelbilder. Vattnet speglade bara himlen');
        a.reveal();
        say(a,'Vattnet är så stilla att varje båt står dubbel. En i luften, en i vattnet, upp och ner.\n\nMotorn tystnar. Du böjer dig fram mot vattnet.\n\n<!--rv-->Spegelbilderna är borta. Vattnet speglar bara himlen, mörkblå och tom, som om båtarna inte fanns.'); }}
  ],
  als_ang: [
    {id:'lada', x:.58, y:.5, label:'Ladan', key:true, when:s=>!s.k.al_lada,
      act:(s,a)=>{ s.k.al_lada=1; a.sfx('breath');
        a.note('Alster: stången var klädd, bordet dukat. Ladan stod stängd. Någon sjöng långt borta');
        say(a,'Ladan står stängd. Stången är klädd, kransarna har börjat vissna. Bordet under björken är dukat.\n\nÄngen borde surra av humlor. Den är tyst.\n\nLångt borta sjunger många röster, ett barnspel som går runt, runt. Du hör inte varifrån.'); }}
  ],
  als_bord: [
    {id:'bar', x:.5, y:.68, label:'Jordgubbarna', key:true, when:s=>s.k.al_lada&&!s.k.al_bord,
      act:(s,a)=>{ s.k.al_bord=1; a.sfx('page');
        a.note('Bordet: sill, potatis, jordgubbar, nubbe. Allt orört. Inte en fluga, inte en geting');
        say(a,'Sill, färskpotatis med dill, en tårta med jordgubbar. Nubbeglasen är fyllda. Ingen har ätit.\n\nInte en fluga på sillen. Inte en geting vid tårtan. Det har stått här hela förmiddagen i värmen.\n\nStolarna är inskjutna. Varje plats är dukad. Det finns en till dig.'); }}
  ],
  als_stang: [
    {id:'stang', x:.49, y:.62, label:'Midsommarstången', key:true, when:s=>s.k.al_bord&&!s.k.al_ring,
      act:(s,a)=>{ s.k.al_ring=1; s.f.alsB=1;
        a.note('Stången: sången kom närmare och gick runt mig. När den tystnade var gräset nertrampat i en ring');
        a.reveal();
        say(a,'Sången kommer närmare. Den går runt stången, runt dig, med stampande fötter som du inte ser.\n\nDu blundar. Den går ett varv till. Sedan tystnar den, mitt i en rad.\n\n<!--rv-->Runt stången är gräset nertrampat i en ring, rund och skarp, som efter en dans som har pågått i timmar.'); }}
  ],
  sjo_stig: [
    {id:'stall', x:.58, y:.62, label:'Cykelstället',
      act:(s,a)=>say(a,'Cykelstället är tomt. Under det har gräset vuxit i raka rader, i spåren efter hjul som stod här länge.\n\nI skogen är det svalt. Svalare än det borde vara.')}
  ],
  freds: [
    {id:'klocka', x:.32, y:.235, label:'Klockan', key:true, when:s=>s.k.s_kur&&!s.k.s_slag,
      act:(s,a)=>{ s.k.s_slag=1; a.sfx('bell13');
        a.note('Rådhusets klocka: visarna rör sig inte. Den slog ändå tretton. Jag räknade');
        say(a,'Klockan på Rådhuset. Visarna står stilla. De har stått stilla sedan du kom.\n\n<!--ljud:bell13-->Ändå slår den. Ett slag, ett till. Du räknar, fast du inte vill. Tolv.\n\nDu väntar på det trettonde. Det kommer inte. Det är redan här, runt omkring dig. Det är det du står i.'); }},
    {id:'staty', x:.66, y:.40, label:'Statyn',
      act:(s,a)=>say(a,'Bronsen är så varm att luften ovanför statyn dallrar. Han sträcker armarna mot himlen, som för att skydda sig mot den.\n\nPå sockeln ligger en vissen bukett. Midsommarblommor. Någon plockade dem i morse.')}
  ]
};

const S_WHY = {
  su_kassa:{from:'Ditt eget nummer', txt:'sundstabadet. ställ dig i ledet'},
  ha_glass:{from:'Ditt eget nummer', txt:'inre hamnen. titta inte ner i vattnet'},
  al_lada:{from:'Ditt eget nummer', txt:'alster. det är dukat för dig också'},
  or_hand:{from:'Ditt eget nummer', txt:'orrholmen. hon hoppar på tre'},
  ma_bank:{from:'Ditt eget nummer', txt:'mariebergsskogen. gungorna'},
  sk_vaska:{from:'Ditt eget nummer', txt:'skutberget. alla är där'},
  sj_hand:{from:'Ditt eget nummer', txt:'kroppkärrssjön. hon ropar fortfarande'},
  s_kur:{from:'Ditt eget nummer', txt:'sitter du också i skuggan?'},
  s_slag:{from:'Ditt eget nummer', txt:'räkna inte den här gången heller'}
};

const S_INTRO = {
  6:'Klockan är tolv igen.\n\nDu tar ett steg och tittar ner. Din skugga har inte följt med. Marken där du står är lika vit som allt annat.\n<span class="help">Dag 6 av 13.</span>',
  7:'Klockan är tolv igen.\n\nSkuggan är fortfarande borta. Du har börjat vänja dig. Det är det värsta.\n<span class="help">Dag 7 av 13.</span>',
  8:'Klockan är tolv igen. Din skugga är tillbaka.\n\nDen är lång nu, lång som på kvällen, fast solen står rakt ovanför dig. Den pekar bort från stan, österut.\n<span class="help">Dag 8 av 13.</span>',
  3:'Klockan är tolv igen.\n\nNågonstans nere vid älven räknar ett barn, högt och glatt. Det kommer aldrig längre än till två.\n<span class="help">Dag 3 av 13.</span>',
  4:'Klockan är tolv igen.\n\nNär du tar första steget känner du det. Din skugga kommer en halv sekund efter, som om den tvekar.\n<span class="help">Dag 4 av 13.</span>',
  5:'Klockan är tolv igen. Värmen från i går sitter kvar i huden, som feber.\n\nDin skugga tvekar fortfarande. Du har slutat titta på den. Det är den som tittar på dig.\n<span class="help">Dag 5 av 13.</span>',
  2:'Klockan är tolv igen. Solen står där den stod i går.\n\nBakom dig plingar en cykelklocka, en gång, artigt. Du kliver åt sidan. Ingenting passerar, men luften som far förbi är kall.\n<span class="help">Dag 2 av 13. Det du hittade i går står i telefonen.</span>'
};
const S_END = {
  6:'Klockan slår ett.\n\nPå väg ut genom vändkorset hör du rösten en sista gång. <em>Tjugonio.</em> Den låter nöjd.',
  7:'Klockan slår ett.\n\nHemma ställer du dig framför spegeln i hallen. Du står kvar länge innan du vågar titta.',
  8:'Klockan slår ett.\n\nPå bussen hem nynnar du på en sång. Du vet inte när du lärde dig den.',
  3:'Klockan slår ett.\n\nDu kan inte sluta räkna. Ett. Två. Du väntar på tre hela vägen hem.',
  4:'Klockan slår ett.\n\nPå väg ut ur parken gnisslar gungorna en sista gång, alla fyra samtidigt, som när barn hoppar av för att springa hem.',
  5:'Klockan slår ett.\n\nPå bussen hem sitter du ensam. Det luktar solkräm från alla säten bakom dig.',
  2:'Klockan slår ett.\n\nPå väg hem över torget hör du det igen, långt borta, från skogen. <em>Kom upp nu.</em>\n\nDu stannar. Du har torra läppar. Du tar dig om munnen och fingrarna blir kalla.',
  1:'Klockan slår ett.\n\nFåglarna kommer inte tillbaka. Solen står kvar precis där den stod.\n\nDu blundar. Bakom ögonlocken är det fortfarande tolv.'
};

// de tolv slagen i hårda klipp, på sommarbilder: tomma platser i middagssol
const S_HORROR = [
  ['kungsgatan',.5,.5,1.04,'Midsommardagen. Klockan tolv.'],
  ['freds',.53,.26,1.6],
  ['torg_ost',.6,.5,1.12,'Fåglarna tystnar. Alla på en gång.'],
  ['olearys_ute',.5,.55,1.1],
  ['kung_vast',.5,.5,1.06],
  ['domkyrkan',.52,.33,1.6,'Alla klockor slår.'],
  ['residenset',.6,.42,1.25],
  ['stadshotellet',.5,.45,1.15,'Du räknar slagen.'],
  ['bro_start',.5,.5,1.08],
  ['alven',.55,.7,1.4,'Du kan inte låta bli.'],
  ['bibl',.5,.44,1.15],
  ['sandgrund',.5,.6,1.2]
];

function actEndSommar(s){
  return '<b>Dag 8 av 13.</b><br>Gräset runt stången reser sig inte. I morgon är det samma timme igen.<br><br><em>Dag 9 · Klarälvens delta</em><br>Kanoterna ligger uppdragna på stranden, åtta stycken. Paddlarna är blöta.';
}

function apply(){
  for(const k of Object.keys(WHY)) delete WHY[k]; Object.assign(WHY,S_WHY);
  STEPS.length=0; STEPS.push(...S_STEPS);
  HINTS.length=0; HINTS.push(...S_STEPS.map(x=>x.hint), ['Dagen har inget mer att be dig om.','']);
  for(const k of Object.keys(SPOTS)) delete SPOTS[k]; Object.assign(SPOTS,S_SPOTS);
  for(const k of Object.keys(CALLS)) delete CALLS[k];
  FEED.length=0;
  for(const k of Object.keys(NIGHT_INTRO)) delete NIGHT_INTRO[k]; Object.assign(NIGHT_INTRO,S_INTRO);
  for(const k of Object.keys(NIGHT_END)) delete NIGHT_END[k]; Object.assign(NIGHT_END,S_END);
  ROAD.length=0; AVVAG.length=0;
  for(const k of Object.keys(GAS)) delete GAS[k];
  for(const k of Object.keys(NODE_KIMG)) delete NODE_KIMG[k];
  WHISPERS.length=0;
  for(const d of STORY_NODES){ d.needs=()=>false; d.locked='Dörren är varm att ta i. Den går inte upp.'; }
  for(const o of [NODE_TEXT,NODE_SPOTS,PATH_TEXT,STREET_TEXT,ECHOES]) for(const k of Object.keys(o)) delete o[k];
  POSTS.length=0; PAGES.length=0; RINGERS.length=0;
  Object.assign(ACT,{name:'Sommar',kick:'SOMMAR',next:'KLOCKAN 13 · SOMMAR',done:s=>!!s.k.slut});
  Object.assign(ROLE,{id:'sommar', start:'torget', kick:'Stora Torget', anc:{u:.31,v:.71},
    h0:'12', h1:'13', pre:'11:59', dayWord:'Dag', dayWordL:'dag',
    wake:()=>'Du står mitt på Stora Torget. Solen står rakt ovanför dig och rör sig inte.\n\nInte en fågel. Inte en bil. Bara stenen som tickar av värmen, och en hög, tunn ton som du inte vet om den kommer utifrån eller inifrån.\n\nBänken står i sin egen skugga, svart som ett hål i marken.\n<span class="help">I solen blir det varmare för varje steg du tar fel eller står kvar. Skuggan svalkar. Följ den blå pilen.</span>',
    wakeDefault:'Klockan är tolv igen. Solen har inte rört sig.',
    actEnd:s=>actEndSommar(s),
    caught:'Allt blir vitt.\n\nNär du ser igen står du i skuggan där dagen började. Klockan är fortfarande tolv.',
    intro:{kick:'MIDSOMMARDAGEN · KLOCKAN TOLV', lead:'Det är varmt som i helvetet, men du fryser i själen.', small:'Solen gör ont. Ibland bländar den din själ.'},
    cold:['Stora Torget, Karlstad<br><span>Midsommardagen · 11.59</span>','Det är så varmt att asfalten luktar.','Fåglarna tystnar. Inte en i taget. Alla, mitt i en ton, som om någon drog ur en sladd.','Domkyrkan slår tolv. Sedan en gång till.'],
    coldImg:'img/sommar/torget_m.jpg',
    horror:S_HORROR, noFace:true,
    horrorEnd:{n:'torget',u:.5,v:.5,z:1.04,title:{k:'Mellan tolv och ett står solen stilla',h:'Klockan 13',p:'Sommar'}},
    firstToast:'Solen rör sig inte. Skuggan svalkar.'});
}
if(SUMMER) apply();
