import {retained} from './minnen.mjs?v=84';

// En fråga per natt. Sista repliken kräver att spelaren nådde scenen.
const robin=[
 ['Den tomma platsen','Hur tar jag mig hem om någon redan hunnit före?','fonster','Jag får ta reda på vad Ellen ser från sin sida.'],
 ['En biljett för två','Vem åker med när jag reser ensam?','st2','Nästa gång tänker jag fråga vem som betalade.'],
 ['Den andre i luren','Vem räknade med barnet?','logg','Jag kan mitt gamla nummer utantill. Varför kan jag inte minnas hans?'],
 ['Sista hållplatsen','Skulle jag känna igen en människa bara på hur hon höll min hand?','handen',k=>k.handen==='tryck'?'Två tryck. Jag brukade svara med ett.':'När jag ropade fick jag vara den vuxne. Bara en stund.'],
 ['På andra sidan vattnet','Vad vågar jag säga till Ellen om någon lyssnar?','sang','En fråga är säkrare än ett lösenord. Svaret måste man ha varit med om.'],
 ['Den som härmar','Hur länge måste jag vänta innan den andre gör fel?','scen',k=>k.scen==='vinka'?'Jag gav honom en rörelse till att lära sig.':'Han fick vänta på mig. Det gick.'],
 ['Initialerna','Vad skulle jag skriva på en namnskylt åt den jag glömt?','krypta','R. Ek. Jag har burit hans namn på vartenda nattpass.'],
 ['Vad det kostar','Hur kan jag veta vem jag redan har glömt?','annika_val','Om Ellen glömmer mig, vem berättar då för henne att vi var två?'],
 ['Vårt tecken','Kan en kopia lära sig en paus?','tecken',k=>k.tecken==='tyst'?'Nu får jag lita på att hon känner igen min tystnad.':'Två slag räcker. Blir det tre är det någon annan.'],
 ['Barnets tur','Hur gammal var jag när jag lärde mig räkna baklänges?','ma1','Det var lättare att be om hjälp när jag var liten.'],
 ['Två på samma skift','Vad händer om jag tar tag innan han släpper?','pappa','Jag har övat på vad jag ska säga. Nu vill jag bara att han ska vila.'],
 ['Innan dörren går igen','Hur ska Ellen veta att det är jag?','akt','Det sista jag vill göra är att lära den andre hur man ber om att få komma in.'],
 ['Avlösningen','Vem får gå hem när mitt pass är slut?']
];
const ellen=[
 ['Någon i hallen','Vad brukar han göra först när han kommer hem?','e_telefon','I morgon ska jag lyssna efter det han gör innan han säger hej.'],
 ['Spåren hem','Hur långt kan jag följa honom utan att han märker det?','e_kur','Jag kan vägen utantill. Jag behöver minnas en dag när vi tog en annan.'],
 ['Sommaren på Skutberget','Vad minns jag när jag blundar för snön?','strand',k=>k.strand==='tyg'?'Jag drar i tråden. En hel sommar får plats i handen.':'Jag låter honom vinna den här gången. Då måste han vänta på mig.'],
 ['Mitt namn i högtalaren','Vem får svara när de ropar upp mig?','utrop',k=>k.utrop==='svara'?'De har mitt ja nu. Nästa gång får de vänta.':'De kan säga mitt namn. De kan vänta på svar.'],
 ['Resan som fortsätter','Kan någon komma hem medan resan pågår?','e_ryde','Jag tänker på alla gånger jag bad honom höra av sig när han kom fram.'],
 ['Vägen till kvarnen','Minns jag vägen hem eller hur han skrattade?','kvarn',k=>k.kvarn==='karta'?'Jag sparar vägen. En dag kanske jag behöver visa honom den.':'Pappa kunde vägen. Jag vet var vi fick stanna för att skratta.'],
 ['Den som blev kvar','Vem letade efter barnet när alla andra gått hem?','e_lada','På ett papper kan ett barn vara sex år hur länge som helst.'],
 ['Förarplatsen','Vad ser man från andra hållet?','e_kor','När jag blundar är händerna kvar på ratten. Vem körde hem mig?'],
 ['En fråga i taget','Vilken fråga hade jag ställt om han stod här?','e_staty','Jag vill höra honom tveka innan han svarar.'],
 ['När ljuset slocknar','Vad kan jag hålla kvar utan att se det?','e_lykta','Jag räknar hjärtslagen. Vid tolv tar jag bort handen.'],
 ['Min egen röst','Kan jag hejda en varning jag redan har gett?','e_buss','Jag måste låta honom välja själv om han vill vända sig om.'],
 ['Handen mot värmen','Hur länge kan man be någon vänta?','e_panna','Han har väntat länge nog. Nästa gång börjar jag.'],
 ['Platsen bredvid','Vad ska jag säga om jag bara hinner med ett ord?']
];
export function chapter(s,e){
 const [title,question,key,end]=(e?ellen:robin)[s.night-1];
 const answer=key&&s.k[key]?(typeof end==='function'?end(s.k):end):'';
 return {title,question,answer};
}
const districts=[
 [/^torget$/, 'Stora torget','Efter branden 1865 fick Karlstad bredare gator för att hejda nästa brand.','Hur bred måste en gata vara för att hålla två nätter isär?'],
 [/^sk_/,'Skutberget','Skutbergsgården invigdes 1955.','På väg ut räknade vi lyktorna. Hem sprang vi.'],
 [/^mb_/,'Mariebergsskogen','När staden tog emot Conrad Hööks gåva 1896 lovade den att vårda parken för all framtid.','Jag undrar vem som var först med att lova så länge.'],
 [/^orr_/,'Orrholmen','I början av 1900-talet gick landsvägen från Hammarö här. En färja tog folk över älven.','En väg som fortsätter på andra sidan vattnet.'],
 [/^ih_(?!pramkanalen)/,'Inre hamn','Inre hamn invigdes 1861.','En ankomst går att skriva in. Vad skriver man om den som aldrig kliver av?'],
 [/^ih_pramkanalen$/,'Pråmkanalen','Pråmkanalen stod klar 1838, före Inre hamn.','Vattnet hittade hit före båtarna.']
];
export function archive(s){
 const ids=Object.keys(s.visited).filter(id=>s.visited[id]);
 const entries=districts.filter(([re])=>ids.some(id=>re.test(id)));
 return entries.length?'<details class="arkiv"><summary>Karlstad · platsminnen ('+entries.length+')</summary>'+
 entries.map(([,name,fact,line])=>'<p><b>'+name+'</b><br>'+fact+'<br><em>'+line+'</em></p>').join('')+'</details>':'';
}
// Endast nycklar från spelade scener. Inga sparade texter injiceras i gränssnittet.
export function lastLine(k,e){
 if(k.timeout)return '';
 const words=e?{kommer:'Kommer du hem efter passet?',huset:'Huset låter konstigt i natt.',lampan:'Jag låter lampan i hallen vara tänd.'}:
 {ett:'Jag kommer vid ett. Sov nu.',nyckel:'Lägg dig. Jag har nyckel.',konstigt:'Vad låter konstigt?'};
 const key=e?k.e_sms:k.svar;
 if(!Object.hasOwn(words,key))return '';
 const reply=e?{kaffe:'Du lägger ifrån dig telefonen. För en gångs skull hann kaffet fram.',namn:k.gl>=3?'Du känner igen orden. Vem fick dem?':'Du läser det högt. Den här gången väntar du på svar.',rakna:'Nu är det han som väntar på att du ska komma hem.',sova:'Varje kväll skriver du till samma nummer. Du trycker aldrig på skicka.'}:
 {over:'Ellen läser orden. Hon känner inte igen numret.',tillsammans:'För första gången kan du svara henne utan telefon.',tid:'Ellen får samma svar en gång till. Du har inte rört telefonen.'};
 return reply[k.slut]&&Object.hasOwn(reply,k.slut)?'”'+words[key]+'” '+reply[k.slut]:'';
}
export function epilogue(s,e,shots){
 const k=s.k;
 if(k.timeout)return [];
 const make=(img,sub)=>({img,sub,dur:6.8,a:[.5,.5,1.025],b:[.5,.5,1],snow:img==='hem_hall'?0:undefined});
 const line=lastLine(k,e);
 if(!e)return shots.map((shot,i)=>({...shot,sub:i===1&&line?line:shot.sub}));
 const named=k.slut==='namn'&&!(k.gl>=3);
 const first=k.slut==='kaffe'?'Du sätter dig. Mitt i det trettonde slaget hör du locket knäppa till.':named?'Du säger hans namn. Efter tolv kommer ljudet av staden.':k.slut==='namn'?'Du vet hur många stavelser det var. Det är allt.':k.slut==='rakna'?'Du tar det trettonde slaget åt honom.':'Du går hem innan du hinner börja räkna.';
 const memory={tyg:'Fingret söker efter tråden.',lopp:'Kroppen lutar framåt, redo att springa.',karta:'Tummen viker ett hörn av papperet.',skratt:'Du drar in luft två gånger, precis som han.'}[retained(k)[0]];
 return [make('torget_b',first),memory&&make('domkyrkan',memory),line&&make(k.slut==='rakna'?'torget_b':'hem_hall',line)].filter(Boolean);
}

// Ett ljud får återkomma en gång på en senare natt. Inga tidsserier sparas.
export function response(s,e,d,checks){
 const k=s.k;
 if(d.pressure>.46||s.night>=13||s.f.heard17)return null;
 const old=k.trace17;
 if(old&&old.node===s.node&&old.night<s.night&&d.rest>2.5){
   const kind=({pair:'third',paper:'relay',breath:'still',chain:'pair',relay:'breath'})[old.kind];
   if(kind)return {kind,returning:true};
 }
 if(checks>=2)return {kind:'relay'};
 if(d.flight>2.8)return {kind:'chain'};
 if(d.retreat>1.3)return {kind:'breath'};
 if(d.rest<5)return null;
 if(e){
   const memory=retained(k).at(-1);
   if(memory)return {kind:memory==='karta'||memory==='tyg'?'paper':'breath'};
   if(k.utrop)return {kind:k.utrop==='svara'?'relay':'breath'};
 }else{
   if(k.tecken)return {kind:k.tecken==='dubbel'?'pair':'breath'};
   if(k.handen)return {kind:k.handen==='tryck'?'pair':'breath'};
 }
 return null;
}
export function record(s,cue){
 s.f.heard17=cue.returning?'return':cue.kind;
 if(cue.returning)delete s.k.trace17;
 else if(!s.k.trace17||s.night-s.k.trace17.night>=3)
   s.k.trace17={node:s.node,night:s.night,kind:cue.kind};
}
