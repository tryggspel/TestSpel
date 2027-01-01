import {retained} from './minnen.mjs?v=84';
// Spara aldrig den andras fritext. Slå upp enbart egna, fasta repliker.
const scenes=new Map([
 ['tyg',['En lös vit tråd sitter fast i telefonens spruckna glas. Du drar i den. På skärmen repar en blå handduk upp sig, rand för rand.',
   'Knyt ihop tråden','Skjut in tråden under skalet','En liten knut i den vita randen.','En vit tråd i sömmen på telefonen.']],
 ['lopp',['Ett meddelande från Skutberget. Du hör dina egna ord från vattnet. ”Du tjuvstartade!” Sedan hör du henne springa. Hon har ännu inte kommit i mål.',
   'Ropa att hon vann','Spring sista biten med henne','I bruset hörs ett enda ord. ”Vann.”','Två par bara fötter når bryggan samtidigt.']],
 ['karta',['Skärmen lyser genom en vikt servett. Kvarnen ligger mitt i ett hus. Du känner igen hennes sätt att rita fönster, fyra rutor med en blomma i den ena.',
   'Rita dit en dörr','Tänd i ett fönster','I det vikta huset finns nu en dörr.','Det lyser i rutan med blomman.']],
 ['skratt',['En ljudfil från kvarnen. Först hör du ditt eget skratt. Mellan två andetag hör du henne försöka hålla sig för skratt.',
   'Spela in ett skratt till','Lämna plats för hennes skratt','Två korta andetag. Skrattet börjar om.','I pausen hörs ett annat skratt. De båda rösterna går ihop.']],
 ['dubbel',['Det knackar tre gånger på ytterdörren. Innan du hinner gå ut i hallen knackar det två gånger inifrån telefonen.',
   'Svara med två slag','Vänta vid dörren','Två små märken på insidan av glaset.','Den som står utanför väntar också.']],
 ['tyst',['En ljudfil från Friluftsteatern. Du höjer volymen. Mitt i tystnaden hör du dig själv andas, alldeles intill mikrofonen.',
   'Andas ut mot glaset','Håll telefonen mot örat','En liten båge av imma på glaset.','I pausen mellan andetagen hörs ett hjärtslag.']]
]);
export function capture(k,other,ellen){
 if(Object.hasOwn(k,'slinga'))return;
 const choices=ellen?['dubbel','tyst'].filter(x=>x===other?.tecken):
   other?retained(other).filter(x=>['tyg','lopp','karta','skratt'].includes(x)):[];
 // Om två minnen finns, låt tystnaden på teatern föra tillbaka ljudet från kvarnen.
 k.slinga=choices[k.tecken==='tyst'&&choices.length>1?1:0]||'';
}
export function question(k){
 const row=scenes.get(k.slinga);
 if(!row||k.slingval)return null;
 return {text:row[0],choices:row.slice(1,3)};
}
export function reply(k,choice){
 if(!question(k)||![1,2].includes(choice))return false;
 k.slingval=choice;return true;
}
export function trace(k){
 const row=scenes.get(k.slinga);
 return row&&[1,2].includes(k.slingval)?row[2+k.slingval]:'';
}
export function returned(k,other,ellen){
 if(!other||!trace(other))return '';
 if(ellen?!retained(k).includes(other.slinga):k.tecken!==other.slinga)return '';
 return trace(other);
}
