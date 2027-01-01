import {spread} from './stadsrutter.mjs?v=2111';
import {decide} from './minnen.mjs?v=84';
// Nya vägar läggs in först när rollen har valt manus. Inga scenindex i sparfilen.
const ride=(node,kind,to,label,goal,why,action,alt)=>({node,kind,to,label,goal,why,action,alt});
const bus=ride('kungsgatan','buss','sk_hallplatsen','Nattbussen','Kör linje 6 från Kungsgatan till Skutberget',
  'Föraren som försvann 1979 skulle vända vid Skutberget. Kör från Kungsgatan. Stanna vid lyktorna för att höra hans sista utrop.',
  'Kör till Skutberget','Följ med som passagerare');
const boat=ride('orr_farjelaget','farja','ih_lofbergs','Väntsalen','Styr färjan från Gamla färjeläget till Inre hamn',
  'Förr tog man färjan här på väg från Hammarö. Pappa kallade det att åka landsväg på sjön.\n\nEtt rep löper genom ett block. Det hörs ända från Inre hamn. Vid Gamla färjeläget svarar en klocka.',
  'Styr mot Inre hamn','Vänta på nästa överfart');
const ice=ride('orr_badbrygga','is','mb_naturum','Isflaken','Ta dig från Badbryggan på Orrholmen till Naturum över isflaken',
  'Någon knackar under Badbryggan. Tre slag, en paus, tre till. Ljudet rör sig mot Naturum.',
  'Hoppa mellan flaken','Ta vägen runt till Naturum');

// Sista punkten i varje följd ger ett svar som får följa med till nästa natt.
export const trails=[
 {night:4,steps:[bus,
 ['sk_hallplatsen','Utropet','Lyssna i kuren vid Sista hållplatsen','<!--ljud:static-->”Slutstation. Var vänlig lämna bussen.”\n\nEfter en stund kommer det en gång till, utan högtalare. ”Du också, grabben.” Rösten fortsätter bort mot elljusspåret.'],
 ['sk_sparet','Barnets svar','Följ rösten till Elljusspåret','”Jag får inte gå av själv.”\n\nDu får snö i munnen när du svarar. Du visste precis vad barnet skulle säga. Telefonen ringer igen. Ljudet kommer uppifrån Slalombacken.'],
 ['sk_vindskyddet','Värmen','Värm händerna vid Vindskyddet','Han sa alltid att du skulle blunda när han räknade. Du minns hur någon drog av dig våta vantar med tänderna. Din ena tumme fastnade i fodret.\n\nDu kan känna hans skägg mot handleden. Från Utsikten ropar han på dig.'],
 ['sk_utsikten','Ropet','Lyssna ut över Vänern från Utsikten','<!--ljud:breath-->”Jag räknar. Du blundar.”\n\nDu blundar. När du öppnar ögonen har du handen i luften, i precis rätt höjd för att hålla en vuxen i handen.','Han sa att han skulle räkna åt mig. Jag minns hans skägg.']]},
 {night:7,steps:[
 ['orr_kiosken','Växeln','Följ ljudet av småpengar till Parkkiosken på Orrholmen','Du hör hur någon räknar växel bakom dig.\n\n”En vuxen. Barn går gratis.” Från paviljongen hörs samma röst.'],
 ['orr_paviljong','Biljetten','Lyssna vid Parkens paviljong','”Ska han med över?”\n\nDet dröjer länge innan mannen svarar. ”Nej. Han ska hem.” Ute vid färjeläget ringer det till.'],boat,
 ['ih_lofbergs','Fotot i telefonen','Öppna fotografiet vid Rosteritornet','På baksidan har någon skrivit tre ord med blyerts. ”Du kom tillbaka.”\n\n<!--ljud:chain-->Det gnisslar från ett block vid Magasin 1.'],
 ['ih_magasin1','Repet','Följ gnisslet från Rosteritornet till Magasin 1','”Kanalen först, hamnen sedan.” Du hör skolfrökens ramsa. Artonhundratrettioåtta, artonhundrasextioett.\n\nNågon firar ner en tyngd. Varje gång repet stannar hörs en pojkröst från Magasin 3.'],
 ['ih_magasin3','Tystnaden','Lyssna färdigt vid Magasin 3','Pojken räknar till tolv. Sedan håller han andan.\n\nDu gör det också. Först när isen sjunger i Pråmkanalen vågar du andas igen.'],
 ['ih_pramkanalen','Motvikten','Lyssna under isen i Pråmkanalen','I ljudet från isen hör du hur mannen drar efter andan. Tyngden är kvar. Han håller den fortfarande.','Det tystnade för att någon höll emot.']]},
 {night:9,steps:[ice,
 ['mb_naturum','Glaset','Lyssna vid Naturums fönster i Mariebergsskogen','Tre knackningar. Paus. Tre till. Så brukar du fråga om Ellen är vaken.\n\nFrån Fågeldammen kommer ett enda slag. Hennes svar.'],
 ['mb_fageldammen','Svaret','Sök efter svaret vid Fågeldammen','”Hör du mig?” Du viskar det ner mot isen.\n\n”Hör du mig?” säger din egen röst borta vid Holken. Den börjar innan du pratat färdigt.'],
 ['mb_holken','Öva','Lyssna på rösten vid Holken','<!--ljud:whisper-->Den övar. Den får till din röst på tredje försöket. Sedan prövar den Ellens.\n\nEtt slag hörs från Friluftsteatern.'],
 ['mb_teatern','Knackningen','Svara från Friluftsteatern i Mariebergsskogen','Du höjer handen. Någon knackar tre gånger åt dig innan du hunnit röra den.\n\nDen här gången svarar ingen.','Den kan härma frågan. Ellen har slutat svara.']]},
 {night:10,steps:[
 ['mb_entren','Melodin','Följ positivet från Vikenpassagen till Mariebergsskogens entré','<!--ljud:positiv3-->Tre toner. Du hör precis var den fjärde borde komma. I stället prasslar det vid Ebbas kiosk.'],
 ['mb_kiosken','En biljett','Lyssna vid Ebbas kiosk','”Hur gammal är du?”\n\n”Åtta”, säger pojken. ”Jag har pengar till ett varv.” Positivet vid karusellen drar i gång.'],
 ['mb_karusellen','Ett varv','Lyssna på Karusellen','<!--ljud:positiv3-->Pojken sjunger tre ord på de tre tonerna. Sista ordet försvinner i ett gnissel högt ovanför dig.\n\n”Stanna kvar …”'],
 ['mb_pariserhjulet','Det tredje ordet','Lyssna efter sista ordet vid Pariserhjulet','”Här.”\n\nNu hör du vem han sjunger för. Någon försöker gå sin väg och pojken ber honom stanna.','Pojken sjöng ”Stanna kvar här”. Tre ord till lapparna vid Vikenpassagen.']]},

 {ellen:true,night:3,steps:[
 {...bus,goal:'Följ biljettens väg från Kungsgatan till Skutberget',why:'Jag hittade ett gammalt kvitto från campingen i hans jacka. Sexan går från Kungsgatan. Jag vill veta om jag minns vår första sommar. Jag måste stanna vid lyktorna.',action:'Kör sista turen',alt:'Sitt längst bak'},
 ['sk_campingen','Sommaren','Leta efter er första sommar på Campingen','1955. Året då Skutbergsgården invigdes. Du brukade slå det som kod när han bad dig gissa. Du minns stugnumret. Du minns att ni fick gå upp till slalombacken för att få täckning.\n\nDu minns inte vem som ringde.'],
 ['sk_slalom','Telefonsamtalet','Försök minnas samtalet i Slalombacken','”Vi stannar en natt till”, sa du. Du hade fortfarande sand mellan tårna.\n\nHan hade ritat något på stranden.'],
 ['sk_stranden','Linjen','Följ minnet ner till Skutbergets strand','Han drog ett streck i sanden med hälen. Från klipporna till hopptornet.\n\n”Så långt tänker jag simma.”'],
 ['sk_klipporna','Starten','Ställ dig där han började vid Klipporna','Han hoppade i. Du sprang hela vägen längs stranden, med hans handduk i famnen.'],
 ['sk_bryggan','Målet','Vänta vid Hopptornet','Du står där tills armarna värker. Du minns handduken. Blå med vita ränder.\n\nDu minns inte längre om han kom upp.','Hans handduk var blå med vita ränder. Jag sprang bredvid honom hela vägen.']]},
 {ellen:true,night:6,steps:[
 ['mb_terrassen','Doften','Försök minnas kaffet på Terrassen i Mariebergsskogen','”För all framtid.” Så länge hade staden lovat att ta hand om parken. Han tyckte att ni kunde få låna de orden.\n\nDet luktar som den dagen ni gick vilse. Du ritade vägen på en servett. Först bort till Lillskogen.'],
 ['mb_lillskogen','Grinden','Minns vägen genom Lillskogen','Han ville se djuren. Du ville visa honom var berg- och dalbanan låg när din pappa var liten.'],
 ['mb_bergochdal','Höjden','Stanna vid Berg- och dalbanan','Din pappa sa alltid att han åkt här när han var liten.\n\nDu frågade honom en gång hur det kändes i magen. Han svarade med vägen till Vädersågen.'],
 ['mb_vadersagen','Vägen','Gå till Vädersågen som din pappa beskrev','”Sedan tar du vänster vid jaktstugan.” Han kunde varenda sväng. Han behövde aldrig tänka efter.'],
 ['mb_jaktstugan','Sista svängen','Minns nästa sväng vid Jakt- och fiskestugan','Här vek ni av mot kvarnen. Han som gick bredvid dig den där dagen skrattade så han fick ont.'],
 ['mb_skvaltkvarnen','Skrattet','Minns vad som hände vid Skvaltkvarnen','Du hade ritat kartan på baksidan av en servett med kartan tryckt på framsidan.\n\nDet var därför han skrattade. Din pappa kunde vägen. Du minns hur det kändes att gå den.','Om han kommer hem ska jag fråga varför han skrattade vid kvarnen.']]},
 {ellen:true,night:8,before:'e_bakom',steps:[
 {...boat,why:'Linan sitter med hans knut. Jag måste hitta andra änden. Färjan går till Inre hamn.'},
 ['ih_expo','Linan','Lyssna vid Expositionshuset i Inre hamn','Flagglinan slår dubbelt. Två slag, som två varv runt en pollare. Från Skeppet hör du en förtöjning sträckas.'],
 ['ih_skeppet','Draget','Känn efter vid Skeppet','Du drar i linan två gånger. Långt bort vid Glasbruksbron hör du ett par snabba steg.'],
 ['ih_glasbruksbron','Stegen','Stanna mitt på Glasbruksbron','När du stannar tystnar stegen. Du sätter bara ner hälen.\n\nEtt helt steg svarar. Sedan ett till, bort mot Bryggudden.'],
 ['ih_bryggudden','Andetaget','Lyssna vid Bryggudden','Du håller andan. Någon andas vidare i din takt.\n\n”Om du vill se vem som sitter på bänken”, viskar han, ”ställ dig bakom den.”','Det gick att lura stegen. Jag ska ställa mig bakom bänken.']]}
];

const messages={
  sk_hallplatsen:'Det finns en röst kvar i kuren. Ställ dig där innan motorn tystnar.',
  orr_kiosken:'Någon betalar för två vid Parkkiosken på Orrholmen. Det är bara en som ska över.',
  ih_lofbergs:'Du har fått ett fotografi. Öppna det vid Rosteritornet.',
  mb_naturum:'Kom fram till rutan. Knacka som du brukar.',
  mb_entren:'Du gick aldrig fram till grindarna. Pojken spelar fortfarande.',
  sk_campingen:'Jag vill minnas vad vi gjorde när sommaren egentligen var slut.',
  mb_terrassen:'Det luktade kaffe i museet. Precis som på Terrassen den dagen vi gick vilse.',
  ih_expo:'Jag hör hans knut slå mot flaggstången vid Expositionshuset.'
};
const questions={
 sk_utsikten:['Vad gjorde du medan han räknade?', ['blundade','blunda','jag blundade'],'Blunda.'],
 ih_pramkanalen:['Vid vilket tal tystnade pojken?', ['tolv','12','xii'],'Tolv.'],
 mb_teatern:['Hur många slag svarade hon med vid dammen?', ['ett','1','ett slag','en gång'],'Ett.'],
 sk_bryggan:['Vad bar du när du sprang längs stranden?', ['handduk','handduken','hans handduk'],'Hans handduk.'],
 mb_skvaltkvarnen:['Vad ritade du kartan på?', ['servett','servetten','pappersservett'],'En servett.'],
 ih_bryggudden:['Vilken del av foten satte du ner på bron?', ['hälen','halen','satte ner hälen','jag satte ner hälen','bara hälen'],'Hälen.']
};
export function installTrails(steps,why,ellen){
  // Lägg utforskningen före klockslagen. Äldre sparningar hittas via samma mål-id.
  if(!ellen){
    for(const [anchor,ids] of [['spegling',['r_racket','r_porten']],['kiosk',['r_bodar','r_vita']],['g1',['r_pyramid']],
      ['op1',['r_granen','r_gaveln']],
      ['ma2',['r_ladorna']],['kedjan',['tavla']]]){
      if(!steps.some(x=>x.id===anchor))continue;
      for(const id of ids){
        const index=steps.findIndex(x=>x.id===id);
        if(index<0)throw Error('Gatumål saknas '+id);
        const [scene]=steps.splice(index,1);
        steps.splice(steps.findIndex(x=>x.id===anchor),0,scene);
      }
    }
  }
  for(const trail of trails){
    if(!!trail.ellen!==ellen)continue;
    const {night}=trail;
    const at=steps.findIndex(x=>x.id===(trail.before||'ett'+night));
    if(at<0)throw Error('Natt saknas '+night);
    const additions=trail.steps.map(item=>{
      const [node,label,goal,text,note]=item.kind?[item.node,item.label,item.goal,item.why]:item;
      const id='vinter_'+(ellen?'e_':'')+node;
      const q=questions[node];
      const hint=[goal,item.kind?'Välj ”'+label+'” och sedan ”'+item.action+'”. Alternativet ger samma ledtråd.':'Tryck på ”'+label+'”.'+(q?' '+q[2]:'')];
      // När föregående scen själv pekar vidare behöver telefonen inte upprepa den.
      const reason=item.kind?text:messages[node];
      why[id]={from:ellen?'Utkast':'Okänt nummer',txt:reason||goal+'.',spoken:!reason};
      return {id,node,goal,hint,night,scene:{label,text,note,q,ride:item.kind?item:null},done:s=>s.night>night||!!s.k[id]};
    });
    steps.splice(at,0,...additions);
  }
  spread(steps,why,ellen);
}

// En resa räknas vid ankomst. Att kliva av, förlora bilden eller falla i vattnet ger inget falskt framsteg.
export function land(s,step,from,to,kind,result){
  const r=step?.scene?.ride;
  if(!r||step.night!==s.night||s.node!==to||step.node!==from||r.to!==to||r.kind!==kind||step.done(s))return false;
  if(result!=='alternativ'&&!({buss:['framme'],farja:['grund','framme'],is:['klar']}[kind]?.includes(result)))return false;
  s.k[step.id]=result;
  return true;
}
export function sceneSpot(step,transport){
  const {label,text,note,q,ride,photo}=step.scene;
  return {id:step.id,label,key:true,x:transport?.x??photo?.x??.5,y:transport?.y??photo?.y??.57,
    act(s,a){
      if(step.done(s)||s.night!==step.night||s.node!==step.node)return;
      if(ride){
        const go=alternative=>a.resa(ride.kind,ride.to,alternative);
        return a.choose(text,[[ride.action,()=>go(false)],[ride.alt,()=>go(true)],['Stanna kvar',()=>{}]]);
      }
      const finish=(line=text,memo=note)=>{
        const ferry=s.k['vinter_'+(step.night===8?'e_':'')+'orr_farjelaget'];
        if(step.node==='ih_expo'||step.node==='ih_magasin1'){
          const detail=ferry==='grund'?'Samma skrap som när ni gick på grund.':ferry==='alternativ'?'Den första färjan borde ha varit här före dig.':'';
          if(detail)line=detail+' '+line;
        }
        if(step.node==='mb_lillskogen'){
          if(s.k.strand==='tyg')line+='\n\nDu lindar tråden från handduken om fingret. Så gjorde du när du skulle komma ihåg något åt honom.';
          if(s.k.strand==='lopp')line+='\n\nHan brukade ge dig försprång här. På Skutberget hade han inte en chans.';
        }
        if(step.node==='sk_vindskyddet'&&s.k.liftVal)line=(s.k.liftVal==='lift'?'En vit tråd sitter kvar i din vante. ':'I fönstret syns ni fortfarande båda två. ')+line;
        if(step.node==='sk_sparet'&&s.k.spar_mb_lillskogen)line='Samma barn som i Lillskogen. '+line;
        s.k[step.id]=1;
        if(step.node==='ih_lofbergs')a.note('Hamnkontoret. På baksidan av bilden stod det ”Du kom tillbaka”.');
        else if(memo)a.note(memo);
        else if(photo?.reply&&a.glimpse){
          a.note(step.scene.label+'. '+line);
          return a.glimpse(photo.reply);
        }else a.save();
        a.say(line);
      };
      if(step.node==='ih_lofbergs')return a.office(finish);
      if(q)return a.ask(q[0],q[1],()=>decide(step,s,a,finish),['Ta ett ögonblick. Minns vägen hit.',q[2]]);
      finish();
    }};
}

// Bara sammanhängande kartfilmer och flyglänkar komprimerar långa avstånd.
export function travelSteps(a,b,film){
  const count=a&&a.x<1000&&b.x<1000?Math.max(1,Math.round(Math.hypot(a.x-b.x,a.z-b.z)/25)):1;
  return film?Math.min(16,count):count;
}
