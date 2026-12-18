// KLOCKAN 13 · resorna. Nattbussen (linje 6, du kör den själv i buss.js) och färjan från Gamla färjeläget (bilder från däck).
// En resa är en väg som berättar något, inte bara transport. Den kostar tid i natten.
// Hållplatser och bryggor läggs till här när nya områden byggs (Marieberg, Inre hamn, Skutberget).

// Nattbussen: var den stannar. x/y = var i bilden man trycker. Där det inte finns någon hållplats i bilden säger texten det.
export const BUSS_STOPS = [
  {id:'kungsgatan', title:'Kungsgatan', x:.80, y:.66, label:'Nattbussen',
   txt:'Busskuren på Kungsgatan. Nattbussen brukar inte gå här. Ändå hör du en diesel gå på tomgång någonstans i snöfallet, alldeles nära.'},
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
  {id:'alven', title:'Klarälven vid Stadshotellet', x:.38, y:.60, label:'Färjan',
   txt:'Roddbåten med lyktan ligger stilla mitt i strömmen, som den alltid gör.\n\n<!--ljud:bell-->Bakom den, i dimman, ringer en klocka en gång. Som på en färja som lägger till.'}
];
export const FARJA_NODES = [
  {id:'farja_1', title:'Färjan', img:'farja_1'},
  {id:'farja_2', title:'Färjan, mitt på älven', img:'farja_2'},
  {id:'farja_3', title:'Färjan, styrhytten', img:'farja_3'},
  {id:'farja_4', title:'Färjan, framme', img:'farja_4'}
];
// färden: mot staden (från Orrholmen) eller tillbaka. Sista bilden mot staden visar Stadshotellet; tillbaka slutar den i dimman.
export const FARJA_RIDE = {
  alven:[
    ['farja_1','<!--ljud:bell-->Färjan lägger ut utan att någon har kastat loss. Kajen glider bort bakom dig.\n\nLyktan på relingen brinner med en låga som inte fladdrar.'],
    ['farja_2','Mitt på älven tar dimman allt. Bara svart vatten och isflak som skrapar mot skrovet.\n\n<!--ljud:breath-->Någonstans i dimman andas någon. I samma takt som du.'],
    ['farja_3','Styrhytten lyser. Ratten står still.\n\n<!--ljud:tick-->Ingen står vid den. Ingen har gått på däck: snön är orörd.\n\nÄndå håller färjan kursen.'],
    ['farja_4','Stadshotellet växer fram ur dimman. Färjan saktar in av sig själv.\n\nDu kliver i land. När du vänder dig om ligger bara roddbåten kvar i strömmen.']
  ],
  orr_farjelaget:[
    ['farja_2','<!--ljud:bell-->Färjan lägger ut från staden. Stadshotellet försvinner i dimman bakom dig.\n\nIsflaken skrapar mot skrovet. Det låter som någon som knackar.'],
    ['farja_3','Styrhytten lyser. Ratten vrider sig lite, åt babord, som om någon rättade kursen.\n\n<!--ljud:breath-->Ingen står vid den.'],
    ['farja_1','Färjeläget kommer fram ur dimman. Väntsalen. Lyktorna. Pollaren.\n\nDu kliver i land. Bakom dig är vattnet tomt.']
  ]
};

// tryckpunkterna vid hållplatserna och bryggorna. a.resa(kind, till) sköter färden (walk.js).
export function resaSpots(id, s){
  const out=[];
  if(!s || s.night<2) return out;
  const b=BUSS_STOPS.find(x=>x.id===id);
  if(b) out.push({id:'resa-buss', x:b.x, y:b.y, label:b.label,
    act:(s,a)=>a.choose(b.txt+'\n\nLinje 6. Vart?', [...BUSS_STOPS.filter(x=>x.id!==id).map(x=>[x.title, ()=>a.resa('buss', x.id)]), ['Stanna här', ()=>{}]])});
  const f=FARJA_STOPS.find(x=>x.id===id);
  if(f) out.push({id:'resa-farja', x:f.x, y:f.y, label:f.label,
    act:(s,a)=>a.choose(f.txt, [...FARJA_STOPS.filter(x=>x.id!==id).map(x=>['Kliv ombord, mot '+x.title, ()=>a.resa('farja', x.id)]), ['Stanna kvar', ()=>{}]])});
  return out;
}
