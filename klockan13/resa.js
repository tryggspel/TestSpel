// KLOCKAN 13 · resorna. Nattbussen (linje 6, du kör den själv i buss.js) och färjan från Gamla färjeläget (bilder från däck).
// En resa är en väg som berättar något, inte bara transport. Den kostar tid i natten.
// Hållplatser och bryggor läggs till här när nya områden byggs (Marieberg, Inre hamn, Skutberget).

// Nattbussen: var den stannar. x/y = var i bilden man trycker. Där det inte finns någon hållplats i bilden säger texten det.
export const BUSS_STOPS = [
  {id:'kungsgatan', title:'Kungsgatan', x:.80, y:.66, label:'Nattbussen',
   txt:'Busskuren på Kungsgatan. Nattbussen brukar inte gå här. Ändå hör du en diesel gå på tomgång någonstans i snöfallet, alldeles nära.'},
  {id:'sk_hallplatsen', title:'Skutberget', x:.47, y:.58, label:'Nattbussen',
   txt:'Sista hållplatsen. Längre än så går inte linje 6.\n\nTidtabellen är täckt av rimfrost. Bara en rad syns: <em>00.13</em>.'},
  {id:'mb_entren', title:'Mariebergsskogen', x:.5, y:.78, label:'Nattbussen',
   txt:'Utanför grindarna till Mariebergsskogen. Här stannade bussarna en gång, fulla av barn på väg till nöjesfältet.\n\nNu hör du bara en diesel gå på tomgång i dimman.'},
  {id:'v1101_1102', title:'Orrholmen', x:.50, y:.72, label:'Nattbussen',
   txt:'Det finns ingen hållplats här. Ändå hör du en diesel gå på tomgång i dimman, och en dörr som öppnas med en suck.'}
];
// tid som går i natten (sekunder)
export const BUSS_TID = 300, FARJA_TID = 240;

// hur bussresan slutar, efter vad som hände i bussen (buss.js svarar med result)
export const BUSS_FRAMME = {
  framme:'Bussen stannar. Dörrarna går upp med en suck.\n\nDu kliver av. När du vänder dig om är bussen redan borta. Inga spår i snön efter hjulen.',
  slutet:'Vägen tar slut i dimman. Du kliver av och går de sista stegen själv.\n\nNär du ser dig om står du där du skulle. Bussen syns inte.',
  krock:'<!--fx:blink-->Du vaknar på hållplatsen. Snö i håret. Det luktar diesel.\n\nDu minns inte att du klev av.',
  diket:'<!--fx:blink-->Du vaknar på hållplatsen. Snö i håret. Det luktar diesel.\n\nDu minns inte att du klev av.',
  klev:'Du kliver av där du är och går resten av vägen.',
  ingen3d:'Bussen kommer inte. Du går dit i stället.'
};

// Färjan: bilderna från däck, i ordning. Varje bild får sin text (högst tre slag) och sitt ljud.
export const FARJA_STOPS = [
  {id:'orr_farjelaget', title:'Gamla färjeläget', x:.49, y:.47, label:'Väntsalen',
   txt:'Lampan över väntsalens dörr lyser. Ingen färja har gått härifrån på femtio år.\n\n<!--ljud:bell-->Ute i dimman ringer en klocka, en gång, som på en färja som lägger till.'},
  {id:'ih_lofbergs', title:'Inre hamn', x:.30, y:.72, label:'Kajen',
   txt:'Under rosteritornet går kajen rakt ner i svart vatten. Järnringarna i stenen är frusna.\n\n<!--ljud:bell-->Ute i dimman ringer en klocka en gång. Som på en färja som lägger till.'},
  {id:'mb_naturum', title:'Mariebergsskogen', x:.86, y:.80, label:'Stranden',
   txt:'Nedanför Naturum går stranden ner i svart vatten.\n\n<!--ljud:bell-->Ute i dimman ringer en klocka en gång. Som på en färja som lägger till.'}
];
export const FARJA_NODES = [
  {id:'farja_1', title:'Färjan', img:'farja_1'},
  {id:'farja_2', title:'Färjan, mitt på älven', img:'farja_2'},
  {id:'farja_3', title:'Färjan, styrhytten', img:'farja_3'},
  {id:'farja_4', title:'Färjan, framme', img:'farja_4'}
];
// färderna, från>till: avfärden (bild och text), styrningen genom isen (styr.js) och ankomsten.
// farja_1 visar Orrholmens kaj, farja_ih Inre hamn framför fören, is_5 stranden vid Naturum.
const UT_ORR=['farja_1','<!--ljud:bell-->Färjan lägger ut utan att någon har kastat loss. Kajen glider bort bakom dig.\n\nLyktan på relingen brinner med en låga som inte fladdrar.'];
const UT=['farja_2','<!--ljud:bell-->Färjan lägger ut. Kajen försvinner i dimman bakom dig.\n\nIsflaken skrapar mot skrovet. Det låter som någon som knackar.'];
const RATT=['farja_3','Styrhytten lyser. Ingen står vid ratten.\n\nDu ställer dig där och lägger händerna på den. Den är varm, som om någon nyss släppte.'];
const IN_ORR=['farja_1','Färjeläget kommer fram ur dimman. Väntsalen. Lyktorna. Pollaren.\n\nDu kliver i land. Bakom dig är vattnet tomt.'];
const IN_IH=['farja_ih','Rosteritornet växer fram ur dimman, och kajen nedanför. Färjan saktar in av sig själv.\n\nDu kliver i land. När du vänder dig om är vattnet tomt.'];
const IN_MB=['is_5','Stranden nedanför Naturum. Färjan glider in mot isen och stannar.\n\n<!--ljud:breath-->Inne i skogen spelar ett positiv, långsamt och falskt, som från en karusell som har stått still i femtio år.'];
// rännorna: gap = var den öppna rännan ligger i bilden, drag = skuggan drar ratten åt det hållet
const R_V={img:'ranna_v',gap:.39,txt:'Flaken kommer emot dig ur dimman. Någonstans finns en ränna.'};
const R_H={img:'ranna_h',gap:.60};
const R_M={img:'ranna_m',gap:.50,tol:.06};
const R_S={img:'ranna_skugga',gap:.40,drag:1,txt:'Motorn tystnar. Ratten vrider sig i dina händer, åt styrbord, som om något under ytan drog i rodret.\n\nHåll emot.'};
const L=(ut,steg,inn)=>({ut,steg,inn});
export const FARJA_RIDE = {
  'orr_farjelaget>ih_lofbergs':L([UT_ORR,RATT],[R_V,R_H,R_S,R_M],IN_IH),
  'ih_lofbergs>orr_farjelaget':L([UT,RATT],[R_H,R_S,R_V,R_M],IN_ORR),
  'orr_farjelaget>mb_naturum':L([UT_ORR,RATT],[R_M,R_S,R_H],IN_MB),
  'mb_naturum>orr_farjelaget':L([UT,RATT],[R_V,R_S,R_M],IN_ORR),
  'ih_lofbergs>mb_naturum':L([UT,RATT],[R_V,R_M,R_S,R_H],IN_MB),
  'mb_naturum>ih_lofbergs':L([UT,RATT],[R_H,R_S,R_V,R_M],IN_IH)
};
export const FARJA_GRUND='<!--fx:blink-->Du står i snön vid vattnet. Kläderna är blöta upp till knäna.\n\nDu minns inte att du gick i land. Ute i dimman knakar isen mot ett skrov.';

// tryckpunkterna vid hållplatserna och bryggorna. a.resa(kind, till) sköter färden (walk.js).
export function resaSpots(id, s){
  const out=[];
  if(!s || s.night<2) return out;
  const b=BUSS_STOPS.find(x=>x.id===id);
  if(b) out.push({id:'resa-buss', x:b.x, y:b.y, label:b.label,
    act:(s,a)=>a.choose(b.txt+'\n\nLinje 6. Vart?', [...BUSS_STOPS.filter(x=>x.id!==id).map(x=>[x.title, ()=>a.resa('buss', x.id)]), ['Stanna här', ()=>{}]])});
  const f=FARJA_STOPS.find(x=>x.id===id);
  if(f) out.push({id:'resa-farja', x:f.x, y:f.y, label:f.label,
    act:(s,a)=>a.choose(f.txt, [...FARJA_STOPS.filter(x=>x.id!==id&&FARJA_RIDE[id+'>'+x.id]).map(x=>['Kliv ombord, mot '+x.title, ()=>a.resa('farja', x.id)]), ['Stanna kvar', ()=>{}]])});
  // isflaken: över älven från Badbryggan till Mariebergsskogen, från flak till flak (isflak.js)
  if(id==='orr_badbrygga') out.push({id:'resa-is', x:.72, y:.53, label:'Isflaken',
    act:(s,a)=>a.choose('Isflaken driver förbi bryggan, ett i taget, mot andra stranden. Mellan dem är vattnet svart.\n\nPå andra sidan, långt bort i dimman, lyser en enda lykta.', [['Kliv ut på isen', ()=>a.resa('is','mb_naturum')], ['Stanna kvar', ()=>{}]])});
  return out;
}
export const IS_TID = 360;
export const IS_SLUT = {
  tagen:'<!--fx:blink-->Du ligger på bryggan, på rygg. Kläderna är stela av is.\n\nDu minns inte att du tog dig upp. Någon måste ha dragit dig.',
  klev:'Du kliver tillbaka upp på bryggan. Isflaken fortsätter förbi, ett i taget, som om de väntar.'
};
