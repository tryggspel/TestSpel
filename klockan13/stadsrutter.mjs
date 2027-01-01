// De korta scenerna använder befintliga bilder och får egna sparnycklar.
// Ordningen gäller den blå guiden. Den fria staden förblir öppen.
const robin=[
 [1,'ett','v1067_1068','Spåren','Följ det andra paret skor till Orrholmsrundan',
  'Telefonen visar hur du just lämnade Älvgatan. Den blå punkten rör sig fortfarande. Den är redan på Orrholmen.',
  'Vänster häl saknar en bit i kanten. Du lyfter foten. Samma skada.\n\nSpåren fortsätter längs Orrholmsrundan. Ett par i varje riktning.'],
 [1,'ett','v1073_1074','Hälen','Följ spåren längs Orrholmsrundan',
  'Följ gången förbi lyktorna. Släpp när spåren möts.',
  'Avtrycken möts tå mot tå. Mellan dem ligger den lilla gummibiten.\n\nDen passar i din sula. I telefonen hör du Ellens röst från hallen på Älvgatan. ”Sitt still så får jag av dig skorna.”',
  'Orrholmsrundan. Samma skada i båda spåren. Jag tog med mig den lösa biten.'],
 [2,'spegling','mb_terrassen','Verandan','Följ rösten till den inglasade verandan på Terrassen i Mariebergsskogen',
  'Porttelefonen sänder fortfarande. Bakom rösten hörs ett tåg som bara gick om somrarna i Mariebergsskogen.',
  'Du håller luren mot vinden. Signalen blir tydligare när du vänder dig mot Lillskogen.\n\nEtt barn ber någon stanna tåget.'],
 [2,'spegling','mb_lillskogen','Grinden','Lyssna vid grinden mellan de röda husen i Lillskogen',
  'Här brukade tåget sakta in.',
  '”Jag får inte gå av själv.” Du lägger handen över telefonens högtalare. Barnet fortsätter prata i din mun.\n\n”Vid älven kan du se vem som är med mig.”',
  'Mariebergsskogen. Jag kunde barnets replik innan han sa den.'],
 [3,'kiosk','kung_ost','Skyltfönstret','Följ kopplingstonen till skyltdockorna på östra Kungsgatan',
  'I glaset står någon bakom dig. Vänta tills hon lyfter luren.',
  'En kvinna läser ditt gamla hemnummer. Kiosken på Tingvallagatan börjar ringa.'],
 [4,'vinter_sk_vindskyddet','sk_slalom','Liften','Gå uppför Slalombacken och hitta de två signalerna',
  'En telefon ringer uppe vid den stillastående liften. Håll framåt. Stanna när signalen kommer.',
  'Vid liftstugan sitter ett meddelande fast i linan.'],
 [6,'op1','sandgrund','Repetitionen','Lyssna mot Operan från Sandgrund',
  'Någon repeterar din knackning på andra stranden.',
  'Tre slag. Paus. Tre till. Sedan ett ensamt slag, alldeles för tidigt.\n\nNågon väser ”från början”. Du känner igen din egen röst.'],
 [8,'annika','v1094_1097','Stegen','Följ de blöta stegen till Färjelägesstigen',
  'En kvinna har lämnat bryggan. Hon går i strumplästen.',
  'Vid vägkanten blir de våta märkena torra. I det sista ligger ett kvitto från Stadshotellet. Två kaffe, ett lock. På baksidan står det ”Bänken”.'],
 [10,'ol3','ol_bar','Bokningen','Läs bokningen vid baren på O’Learys',
  'Bana tretton är bokad för två.',
  'Under ditt namn står en skostorlek. Trettiotvå. Du hade den storleken när du slutade bowla med pappa.'],
 [11,'ma2','park0','Vanten','Sök efter vanten vid Sandgrundsparken',
  'Samma barnröst. Nu från parken.',
  'En röd tråd sträcker sig från din vante och in i parken. När du försöker dra loss den känner du rycket i andra handen.'],
 [12,'po2','v1000_1001','Karbonkopian','Följ den bortblåsta sidan till Tullhusgatan',
  'Ett ark saknas i din akt. Någon har vikt det till en båt.',
  'På undersidan av pappersbåten står ditt personnummer. På raden för vårdnadshavare har någon suddat så hårt att papperet gått sönder.'],
 [12,'po2','ih_expo','Underskriften','Håll papperet mot ljuset vid Expositionshuset',
  'Vik upp båten där ljuset faller över kajen.',
  'I motljuset syns avtrycket efter pennan. Pappas underskrift. Daterad i morgon. Originalet ligger på Residenset.']
];
const ellen=[
 [1,'ett','ih_pramkanalen','Ljudfilen','Följ ljudet i hans telefon till Pråmkanalen',
  'En inspelning startar i hans telefon. Vatten mot sten. Du känner igen ekot under bron vid Pråmkanalen.',
  'I lurarna hör du en pappmugg ställas ner. Du pausar. Ljudet kommer igen, från kajen vid Skeppet.'],
 [1,'ett','ih_skeppet','Locket','Sök efter kaffelocket vid Skeppet i Inre hamn',
  'Han brukade gå längs kajen efter passet.',
  'Ett vitt lock i snön. Du känner igen märket efter din framtand. Du har ju inte druckit ur hans mugg än.',
  'Inre hamn. Det var mitt tandmärke i locket.'],
 [2,'ett2','v1023_1024','Biljettbiten','Följ bussens spår till Packhusallén',
  'Bakom tidtabellen sitter en avriven biljett. På den står det Packhusallén.',
  'Papperet prasslar i din ficka. Någon river av andra halvan, längre bort på Lagerhusgatan.'],
 [2,'ett2','v1028_1029','Returen','Hitta andra halvan på Lagerhusgatan',
  'Lyssna efter ljudet av papper.',
  'Kanterna passar ihop. När du håller upp biljetten står det Skutberget tvärs över skarven. Två resenärer. Bara en retur.',
  'Tullholmen. Biljetten till Skutberget hade bara en retur.'],
 [4,'ett4','v1206_1207','Vantarna','Leta efter vantarna på Timmergatan',
  'På kvittot från bodarna står en leveransadress på Timmergatan.',
  'Två vänstervantar. Du skrattar till. Han köpte alltid fel först.\n\nPå väg därifrån kommer du inte längre ihåg vad han brukade göra åt saken.'],
 [5,'ett5','v1111_1112','Stickningen','Följ halsdukens garn längs Parkslingan på Orrholmen',
  'En lös maska fastnar i din ärm. När du drar i den rör sig något långt bort på Orrholmen.',
  'Den grå tråden försvinner in mellan träden. Du följer den till Skogsstigen.'],
 [5,'ett5','v1119_1121','Stygnen','Hitta lagningen på Skogsstigen',
  'Tråden sitter fast i en gren på Skogsstigen.',
  'Du känner stygnen bättre än du känner igen hans röst. Inne i fållen ligger nyckelbrickan till rum 313.',
  'Orrholmen. Numret på brickan var 313.'],
 [9,'e_staty','torg_ost','Slaget','Lyssna efter hammaren vid torgets östra hörn',
  'Från kyrkan hörs bara elva slag. Var tog det tolfte vägen?',
  'Du hör det sista slaget från statyn vid Rådhuset. Först när du går närmare hör du vad den frågar.'],
 [10,'e_stol','park2','Stolsbenen','Följ skrapljudet genom Sandgrundsparken',
  'Någon drar en stol genom parken.',
  'Fyra ränder i snön. Vid sista svängen blir de två. Härifrån bar ni stolen tillsammans.'],
 [11,'e_buss','v1016_1017','Avgången','Följ bussens ljud längs Sjömansgatan',
  'Anmälan innehåller en ljudfil. En buss bromsar in vid Tullholmen.',
  'Mellan två andetag hör du föraren säga att någon sitter kvar. Motorn hörs fortfarande bortifrån Leopold Nygrens plats.'],
 [11,'e_buss','v1023_1025','Passageraren','Lyssna vid Leopold Nygrens plats',
  'Vem satt kvar längst bak?',
  'Du känner igen ljudet av en penna som faller i golvet. Din penna. Telefonen visar en film från västra Kungsgatan.']
];
// Koordinater i originalfotot, före kamerans beskärning.
const photos={
 mb_terrassen:{x:.553,y:.548,reply:'”Stanna tåget.” Rösten fortsätter i Lillskogen.'},
 mb_lillskogen:{x:.584,y:.616},
 kung_ost:{x:.135,y:.724,reply:'Ditt gamla nummer. Nu ringer kiosken på Tingvallagatan.'}
};
export function spread(steps,why,isEllen){
 if(!steps.some(s=>s.id===(isEllen?'e_stovlar':'figur')))return;
 // Ett slår av sig självt. Skicka aldrig spelaren tillbaka till torget för att vänta.
 for(const step of steps)if(/^ett\d*$/.test(step.id))step.node=null;
 function move(id,before){
   const [s]=steps.splice(steps.findIndex(x=>x.id===id),1);
   steps.splice(steps.findIndex(x=>x.id===before),0,s);
 }
 if(isEllen)move('e_telefon','e_banken');
 else {
   move('staty','ida');
   // Behåll id och done för påbörjade nätter, även en halvfärdig hållplats.
   move('st1','r_racket');
   move('st2','r_racket');
   move('st3','r_bodar');
   move('r_skylt','g3');
   move('mu2','g3');
 }
 for(const [night,before,node,label,goal,reason,text,note] of isEllen?ellen:robin){
   const id=(isEllen?'e_spar_':'spar_')+node,at=steps.findIndex(x=>x.id===before);
   if(at<0)throw Error('Saknar plats i manus '+before);
   const hill=node==='sk_slalom';
   why[id]={from:isEllen?'Hans telefon':'Okänt nummer',txt:reason};
   steps.splice(at,0,{id,node,night,goal,hint:[reason,hill?'Välj Liften vid stugan eller håll framåt och stanna vid signalerna.':'Välj ”'+label+'”.'],
    scene:{label,text,note,hill,photo:!isEllen&&photos[node]},done:s=>s.night>night||!!s.k[id]||hill&&!!s.k.liftVal});
 }
}
