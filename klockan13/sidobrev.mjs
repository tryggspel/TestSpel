// Åtskilt från huvudmålen. Stanna och läs själv, kartflygning ger aldrig en stämpel.
export const letters=[
 ['Den sista utdelningen',[
 ['v1001_1002','Löfbergsrondellen','På kuvertet står en adress som strukits över så hårt att bara gatunumret går att läsa. 13.'],
 ['v1015_1016','Tullholmsrondellen','Någon har skrivit ”flyttat”. En ny adress har lagts till med blyerts.'],
 ['v1036_1038','Tullholmsvägen','När du blöter fingertoppen går det att skilja kuvertets två lager åt. Det inre är frankerat med ett busskvitto.'],
 ['v1036_1040','Tullholmsgatan','”Till den som tar över mitt pass.” Längst ner står det: ”Säg att du ska gå efter kaffe. Då väntar han.”']]],
 ['Andra sidan av isen',[
 ['v1049_1051','Badplatsvägen','En inköpslista. Kakao, mjölk, två par torra sockor. Tre saker att ta med ut på isen.'],
 ['v1059_1062','Strandpromenaden','På baksidan har någon ritat en linje mellan bryggorna. Halvvägs ut slutar den.'],
 ['v1059_1063','Badbryggan','Du lägger örat mot virket. Någon blåser på något hett.'],
 ['v1075_1077','Fiskebryggan','Ett barn säger: ”Det är lagom nu.” Du känner värmen från en termoskork i båda händerna.']]],
 ['Hållplatsen som försvann',[
 ['v1093_1094','Gamla färjeläget','En anteckning i marginalen på ett körschema. ”En kvar att hämta.”'],
 ['v1097_1098','Färjelägsgatan','Tre namn. Två överstrukna. Det sista på samma rad som din avgång.'],
 ['v1101_1102','Orrholmsgatan','Du skuggar över namnet med en blyertspenna. Ett ord träder fram. ”Pappa.”'],
 ['v1106_1107','Parkvägen','På sista raden står det: ”Väck honom inte när vi kommer fram. Jag bär honom.”']]],
 ['Hemvägen',[
 ['v1128_1130','Uddestigen','På ett avrivet hörn av en karta står det ”gå tills vinden tystnar”.'],
 ['v1145_1147','Strandvägen','Här är det lä. I tystnaden hör du ett par nycklar skramla.'],
 ['v1159_1161','Parkgatan','En nyckel passar i din hand. På brickan står det Älvgatan. Du kan plötsligt minnas varje steg i trappan.']]],
 ['Hittegods',[
 ['olearys_ute','Utanför O’Learys','En garderobsbricka med siffran tretton. På baksidan står det Mitt i City.'],
 ['mall_ute','Mitt i City','Någon läser upp öppettiderna. En timme saknas varje dag.'],
 ['mall_gang','Gången','Stegen från våningen ovanför följer dig. Du stannar. Det sista steget dröjer.'],
 ['mall_plan1','Övervåningen','”En rock för mycket”, står det på kvittot. ”Lämnad till kyrkan.”'],
 ['domkyrkan','Domkyrkan','I fickan på rocken ligger den andra brickan. Du håller upp din egen. De har samma repa.']]]
];
export function current(k,index){
 const letter=letters[index];
 if(!letter)return null;
 return letter[1].find(([id])=>k['brev_'+id]!==1)||null;
}
export function sidePhone(k){
 return '<details class="arkiv"><summary>Fem brev · frivilliga promenader</summary><p>Natten fortsätter medan du går. Efter finalen kan du läsa breven i lugn och ro. Välj Brevet när du är framme.</p>'+
 letters.map(([title,stops],i)=>{
  const next=current(k,i);
  return '<p><b>'+title+'</b> · '+stops.filter(([id])=>k['brev_'+id]===1).length+'/'+stops.length+'</p>'+
    (next?'<p class="phBtns"><button type="button" data-act="brev" data-i="'+i+'">'+next[1]+' ›</button></p>':'<p>'+stops.at(-1)[2]+'</p>');
 }).join('')+'</details>';
}
export function sideSpot(s,id){
 const i=letters.findIndex((_,j)=>current(s.k,j)?.[0]===id);
 if(i<0)return null;
 const [node,,text]=current(s.k,i);
 return {id:'brev_'+node,label:'Brevet',x:.72,y:.69,act(state,a){
  if(state.node!==node||current(state.k,i)?.[0]!==node)return;
  state.k['brev_'+node]=1;
  const next=current(state.k,i);
  a.note(letters[i][0]+'. '+text);a.sfx('page');
  a.say(text+(next?'\n\nNästa adress på kuvertet är '+next[1]+'.':''));
 }};
}
