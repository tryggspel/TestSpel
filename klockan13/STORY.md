# Klockan 13 · berättelsen

> Läs [aktuell status för NEXT · steg 18](STATUS.md) först. Där finns Xbox-styrning, utförda rättningar, testresultat och kvarstående arbete.


Manus och analys finns i två dokument på claude.ai: *Klockan 13 · Manus och berättelseanalys* (december 2026, första versionen) och *Klockan 13 · Manusgenomgång efter vintern* (7 december 2026, gäller nu). Här står det som behövs för att arbeta i koden.

## Premissen
Robin Ek är nattportier på Stadshotellet. Klockan 23.58 går Robin ut med kaffe och sätter sig på en bänk på Stora Torget. Vid midnatt slår alla klockor, och Robin räknar: tretton. Sedan är torget tomt. Robin har hamnat i **mellantimmen**, en kopia av Karlstad som bara finns mellan det trettonde slaget och klockan ett. Hemma på Älvgatan står något med Robins ansikte i hallen. Ellen, Robins flickvän, märker att något är fel.

## En mytologi
- **Timmen.** Det som kom upp ur berget när Värmeverket byggdes 1913. Den har inget eget ansikte och lånar den som räknar till tretton. Gasen i brunnarna är dess andedräkt. Den som andas den börjar glömma.
- **Låset.** Urmakaren, som också var Värmeverkets förste maskinist, byggde den trettonde hammaren i Domkyrkans torn. Så länge någon håller hammaren slår klockan aldrig tretton fullt ut.
- **Priset.** Den som håller hammaren glöms bort av alla som älskar den.
- **Kopiorna.** Den som räknar dras in, och något med samma ansikte går hem. Efter tretton nätter blinkar kopian. Då är bytet för evigt.
- **De tolv** på källarväggen (`WALL`) är de vintrar då låset inte höll. Avsnitten hör till dem: urmakaren 1913 (tornet, museets fickur), telefonisten 1926 (kiosken, Telegrafen), tidningsbudet 1937 (museet), pojken 1944 (spåren, Vikenpassagen), ingenjören 1958 (rum 313; hans kopia blev Ellens pappa), kvinnan 1971 (torget), busschauffören 1979 (nattbussen), skådespelerskan 1987 (operan), sjuksköterskan 1995 (BB), pappan till två 2003 (bowlingen), studenten 2011 (Mitt i City), Rösten 2019 (radiohuset, alla VMA).
- **Pappan 1999.** Mannen som lämnade sitt barn på bänken var Robins pappa. Han räknade i stället för Robin och har hållit hammaren sedan dess. Alla glömde honom. Hans rad på väggen är bortskrapad. Han var också nattportier: *R. Ek*.

## Reglerna (styr koden)
1. Varje natt är samma timme, 00.00 till 01.00. Klockan går bara när du går: ett gatusteg är 15 sekunder (`STEP_S`).
2. När klockan slår ett tar natten slut. `S.f` nollställs, `S.k` följer med.
3. Ute i den riktiga staden går en dag per natt (`FEED`).
4. Det du skriver i imma står kvar på morgonen.
5. I vatten och glas syns den riktiga staden (`api.mirror`).
6. Glömskan (`S.k.gl`) syns: varje gång tas en av Robins anteckningar bort ur telefonen (`forgetCheck`).
7. Högst tre textslag per ruta. Effekter och ljud på rätt slag: `<!--fx:…-->`, `<!--ljud:…-->`, `<!--rv-->`.
8. Texten får aldrig påstå något som bilden inte visar.
9. Varje förflyttning har en anledning (`WHY`). Den blå riktningen saknas aldrig.

## Nätterna (blocket "Vinterns ombyggnad" sist i story.js)
| Natt | Innehåll | Värmeverket |
| --- | --- | --- |
| 1 | Gestalten, busskuren, statyn, hem till köksfönstret | |
| 2 | Radion, imman, älven 00.45, nattbussen | |
| 3 | Kiosken (barnet räknar, en vuxen räknar med), Telegrafen, källarväggen, bussdörren | |
| 4 | Mitt i City, museets glas | Ventilerna |
| 5 | Pojken 1944, Ellens fråga i älven, museets tre föremål | |
| 6 | Rum 313, operan | Kabelrummet i mörker (ljuden) |
| 7 | XIII i imman, sista akten vid Älvstranden, kryptan: pappans rock, namnskylten R. Ek | |
| 8 | Ellen läste, kvinnan 1971, sjukhuset, radiohuset (priset), statyn ("fjorton, om ingen håller") | Stämpelklockan |
| 9 | Tornet: trappan och hammaren, O'Learys skärmar, BB-samtalet på Västra bron | |
| 10 | Vikenpassagen, bana 13 | Pannan: rösten i elden |
| 11 | Urtavlan, Sandgrundsparken, kartongen, kedjan tillsammans med pappan | |
| 12 | Hallen och spegeln, akten vid Residenset | Spaken |
| 13 | Gestalten vänder sig om, Värmeverket (alla ventiler, elden tar något), tornet (tolv slag, valet) | Finalen |

## NEXT · Vägar genom vintern

Spelaren ska känna igen en plats på vad som hände där. De två berättelserna använder samma geografi och olika minnen. Följderna nedan kompletterar tabellen ovan. De installerades efter F på testgrenen. Slutvillkoren och de tolv vintrarna är desamma.

| Roll | Natt | Väg och anledning |
| --- | --- | --- |
| Ellen | 3 | Biljetten på Järnvägsgatan väcker minnet av en sommar. Från Kungsgatan går sexan till Skutberget. Via campingen och slalombacken minns hon stranden, klipporna och loppet till hopptornet. Handduken finns kvar i drömmen. |
| Nattportieren | 4 | Tidtabellen från natt 2 och biljetten från natt 3 leder vidare till chauffören från 1979. Kör från Kungsgatan till Sista hållplatsen. Följ barnets röst längs elljusspåret till vindskyddet och Utsikten. Minnet av våt ull återkommer i kryptan. |
| Ellen | 6 | Från Terrassen via Lillskogen, berg- och dalbanan, Vädersågen och jaktstugan till Skvaltkvarnen. Pappan mindes vägbeskrivningen. Hon minns varför de skrattade. |
| Nattportieren | 7 | Parkkiosken och paviljongen på Orrholmen leder till Gamla färjeläget. Styr till Inre hamn. Vänd fotot av Hamnkontoret vid Rosteritornet. Följ tyngden från Magasin 1 via Magasin 3 till Pråmkanalen. Samma ljud hörs i tornet natt 9. |
| Ellen | 8 | Följ knuten från Gamla färjeläget över till Inre hamn. Via Expositionshuset, Skeppet, Glasbruksbron och Bryggudden får hon en anledning att ställa sig bakom bänken. Därefter kör hon sin egen tur för att hitta telefonens rader. |
| Nattportieren | 9 | Hoppa från Badbryggan till Naturum. Följ knackningarna till Fågeldammen, Holken och Friluftsteatern. Kopian övar på att låta som dem båda. |
| Nattportieren | 10 | Musiken från Vikenpassagen leder till entrén, Ebbas kiosk, karusellen och Pariserhjulet. Tre toner ger tre ord. Pojkens vädjan hjälper spelaren att läsa lapparna natt 11. |

### Regler för dessa resor

- I NEXT heter sparplatserna k13next:inner:3 och k13next:ellen:2. Inget flyttas från originalet. En ny natt för Ellen börjar 00.13. En inläst sparning behåller sin tid.
- Målen registreras efter rollvalet i vinter.mjs. De använder beständiga nycklar i S.k. Äldre nätter blir aldrig nya krav i ett pågående spel. Om tiden tar slut försvinner den nattens återstående nya mål. Återkopplingar förutsätter att minnet finns.
- Varje resa har ett spelbart val och ett berättat alternativ. Båda leder till samma ledtråd. Bussen tar fem minuter, isen sex och färjan fyra. Grundstötning tar fyra extra minuter och leder till stranden. Den som går igenom isen blir kvar vid Badbryggan. Vid missad hållplats eller avåkning på Skutbergsturen återvänder man till Kungsgatan. Ett avbrott ger ingen seger. Vid omladdning mellan färjans bildkort återgår man till avgångskajen.
- Ett gatusteg tar 15 sekunder. En sammanhängande kartfilm eller flyglänk kostar högst 16 steg. Promenader, försteg till filmen och andra delsträckor räknas för sig. Gå dit hjälper när tiden är knapp. Larm från Värmeverket har företräde.
- De 39 namngivna platserna i kartans fyra grupper sk, mb, ih och orr ingår i mål eller landstigningar över båda rollerna. Hamnkontoret används som fotografi. Den separata kajprototypen ingår inte i färden.

### Kontroll före lansering

Kör node vinter.test.mjs, node release-smoke.cjs och TRAVEL=1 node release-smoke.cjs. Det sista provet startar buss, färja och is i Chromium. Det förkortar turerna med modulernas provreglage och kontrollerar överlämning, klocka, sparplats och fotografi. Saknade miljöbilder i lokala testmiljöer ersätts av testbilder. Kontrollera de riktiga bilderna på telefon före lansering.

Prova sedan hela nätter utan provreglage. Spela båda rollerna från början, med sparning mitt i varje följd, försenat gaslarm, fel svar, misslyckad resa och en natt där tiden går ut. Kontrollera särskilt att Ellen kan ta sig från Bryggudden till bänken och fortfarande hinna köra sin egen tur. Verifiera alla tre sluten och kopplingen mellan rollerna.

## NEXT · Vad som blir kvar

Nattportieren och Ellen får olika frågor på samma platser. Låt spelaren märka följden i nästa samtal. Visa aldrig poäng för minnena. Behåll de ursprungliga slutvillkoren.

| Roll och natt | Val | Senare följd |
| --- | --- | --- |
| Nattportieren 4 | Håll kvar handen eller ropa vid Utsikten | Pappan svarar i kedjeprovet och i tornet. På Ellens sida märks svaret vid bänken natt 8. |
| Nattportieren 9 | Byt knackning eller vänta tyst vid Friluftsteatern | Hallspegeln natt 12 ger ett sätt att skilja kopian från den riktiga rösten. Signalen följer med till sluttexten. |
| Ellen 3 | Rädda den vita tråden eller loppet vid Hopptornet | Detaljen återkommer under sömnen och bakom bänken. |
| Ellen 6 | Rädda den vikta kartan eller skrattet vid kvarnen | Detaljen återkommer på morgonen och vid hallspegeln. |

Ellens sista rad skrivs i torgets östra hörn innan bänken blir tillgänglig. Om hon har två minnen och glömskan är minst tre får hon välja ett att rädda. Det går att ha kvar en kroppslig förnimmelse fast namnet har gått förlorat. Att rädda ett minne ändrar inte glömskan. Ett tidigare val ligger kvar efter omladdning. Spel utan sparade val får inga påhittade detaljer.

### Nya platser för befintliga scener

| Natt | Nattportieren | Ellen |
| --- | --- | --- |
| 5 | | Halsduken tas med till Domkyrkans västportal där hon gav honom den. |
| 7 | Sista akten hörs vid Älvstranden. | Efterlysningen hittas i Stadsbibliotekets tidningsarkiv. |
| 9 | Samtalet från BB når fram mitt på Västra bron. | |
| 11 | Bilderna från Vikenpassagen öppnas i Sandgrundsparken. | Kameran på linje 6 visar västra Kungsgatan tretton sekunder för tidigt. |
| 12 | Försvinnandeakten öppnas vid Residenset. | |
| 13 | | Hans telefon läses vid torgets östra hörn före finalen. |

På samma webbplats i samma webbläsarprofil läser Ellen den senaste giltiga lokala kopian av Nattportierens sparning när spelet laddas. Nattportieren kan i sin tur få se spår av Ellens anmälan från natt 11 i akten på natt 12. Det går att spela rollerna separat. Inga uppgifter skickas mellan enheter. Äldre klarade uppdrag behåller sina id:n och behöver inte göras om.

Kör node minnen.test.mjs och node vinter.test.mjs för förgreningarna. Kör node release-smoke.cjs för dialogval, sparning, vägval och tidsmarginal. Granska rytm och läsbarhet i hela genomspelningar före lansering.

## NEXT · Vad följer med till nästa natt?

Robin märker hur någon lär sig hans rörelser. Ellen hör sin egen röst bli använd utan hennes lov. Låt det vardagliga hinna kännas tryggt innan det sviker. Varje rad i tabellen beskriver vad som kan följa med från en spelad scen. Natt 13 avslutar bågarna.

| Natt | Robin | Ellen |
| --- | --- | --- |
| 1 | Skorna i hallen är också skorna på hans fötter. | Telefonen går utan honom. |
| 2 | En biljett gäller för två. | Spegeln håller kvar en rörelse. |
| 3 | Barnet från Älvgatan varnar honom. | Tråden eller loppet följer med hem. |
| 4 | En barnhand eller en barnröst svarar vid Utsikten. | Hon svarar högtalaren eller låter den vänta. |
| 5 | En vuxen hand hjälpte till med teckningen. | Den oavslutade resan väcker frågan om han kom fram. |
| 6 | Han prövar vem som styr repetitionen på operan. | Kartan eller skrattet hör ihop med radion. |
| 7 | Rocken väcker ett kroppsligt minne. | Efterlysningen lämnar frågan om vem som följde barnet hem. |
| 8 | Vem tar över räkningen? | Bänkens värme eller rattens vibrationer leder till tornet. |
| 9 | Det nya tecknet kan läras in. Tystnaden låter henne andas. | Frågan finns kvar när den som ställde den försvinner. |
| 10 | En melodi väcker ett minne av att sitta på någons axlar. | Tickandet flyttar in i kroppen. |
| 11 | För första gången behöver pappa ett svar. | Hon försöker bryta filmens försprång på tretton sekunder. |
| 12 | Någon tar över namnet i akten eller platsen efter den. | Handen lämnar pannan. Telefonen väntar på sista raden. |
| 13 | Offret i Värmeverket krävs före tornet. Valet på operan återkommer i sluttexten. | Utropet från natt 4 återkommer innan hon väljer om hon ska tala. |

I `natter.mjs` hämtas avslut och uppvaknande från samma scen. `f.vakna` ligger kvar i sparningen tills kortet stängts. `f.spar` anger föregående natt. Utan rätt upptäckt blir uppvaknandet neutralt. Gas och infångning har egna avslut. Äldre sparningar utan de nya valen tilldelas inget svar. `k.timeout` skiljer tidsbrist från beslutet att vänta. Kör `node natter.test.mjs` för båda rollerna.

## Sluten
- **Ta över hammaren:** pappan går hem, Ellen minns inte Robin.
- **Tillsammans:** kräver `gl < 3`, hallspegeln skriven och att elden inte tog Ellens röst. Det trettonde slaget kommer aldrig.
- **Vänta:** kopian blinkar.
Epilogen är en film (`EPILOG`, `api.epilog`). Slutskärmen är kort och slutar med kroken till sommaren (`SOMMAR`): midsommardagen klockan tolv, fåglarna tystnar, klockan slår tretton.

## Ellens sida
`?ellen` eller knappen på startskärmen. Egen sparplats (`k13next:ellen:2`). Ellens manus finns i `ellen.js`, `vinter.mjs` och `minnen.mjs`. Ellen är Robins flickvän. Hennes pappa var kopian från 1958, så hon vet hur det ser ut när någon inte blinkar. Natt 7 hittar hon efterlysningen från 1999 i Stadsbibliotekets arkiv. Hennes slut läser Robins sparning (`k13next:inner:3`): om Robin valde *Tillsammans* och Ellen säger namnet, svarar någon i tornet.

## Sparplatser
Robin `k13next:inner:3` (ny ordning från 7 december 2026; den gamla `:2` lämnas orörd). Ellen `k13next:ellen:2`.

## Filer
- `story.js`: mål (`STEPS`), platser (`SPOTS`), statyn, VMA (`CALLS`), sms (`FEED`), anledningar (`WHY`), nattkort, slut. Ombyggnaden sist i filen.
- `ellen.js`: Ellens sida.
- `walk.js`: motorn, filmerna, epilogen, glömskan.
- `lore.js`: telefonerna i snön, efterlysningarna, ekon.

### Tidsmarginal i NEXT

På natt 2 följer spelaren räcket och porttelefonen innan älven visar den riktiga staden 00.45. På natt 3 ryms julmarknaden och de vita lyktorna före kiosksamtalet 00.42. På natt 5 börjar tickandet i stenpyramiden innan spåren visar sig 00.20. Scenerna känns igen på sina sparade id:n. Filmerna väljs efter uppgift, så omflyttningen ändrar inte vilken plats som presenteras.

Kör node release-smoke.cjs. Provet använder nattprov.cjs i den isolerade testfliken. Det räknar på 13 nätter, två roller och ett respektive två inledande steg vid en längre kartresa. Det provar vägval med dörrvillkor, kända tidshopp, gaslarm och planerade resor. Scener antas vara lösta på första försöket. Provet simulerar varken fri utforskning eller alla följder av att misslyckas.

| Natt för Nattportieren | Senaste beräknade sluttid före flytt | Efter flytt |
| --- | --- | --- |
| 2 | 00.57.45 | 00.48.45 |
| 3 | 00.58.15 | 00.51.15 |
| 5 | 00.55.15 | 00.50.45 |

Tiderna anger spelklockan efter sista målet före nattens avslutning. Det är fortfarande viktigt att prova en missad avgång, omvägar till fots, återstart och spel utan vägledning.

## NEXT 14–17 · Vintern på två sidor av dörren

### 14 · Dramaturgi

Tretton kapitel per roll i vinter17.mjs. Natt 1–3 gäller vem som har kommit hem. Natt 4–6 gäller vad som kan härmas. Natt 7–9 gäller kostnaden för att känna igen varandra. Natt 10–12 övar spelaren på att ingripa eller låta bli. Natt 13 får frågan ett svar. Kapitelrubriken följer uppvaknandet och telefonen visar nattens fråga bredvid målet. Vid ett får bara spelade scener en återblick. Befintliga särskilda repliker har företräde. Gasmisslyckande och avbrutna nätter har kvar sina egna följder.

### 15 · Följder

Lång vila, flykt, reträtt och upprepade bakåtblickar kan ge ett personligt ljud. En vald detalj ur minnet påverkar vilket ljud som väljs. S.f.heard17 begränsar den nya händelsen till en per natt. S.k.trace17 sparar bara en gatunod, natt och ljudtyp. När spelaren återvänder en senare natt och dröjer kvar kan två slag bli tre. En förbrukad signal tas bort. Inga nya signaler av denna typ på finalnatten. Stäng av Adaptiv skräck för att avstå. Färjans utfall och strandminnet påverkar senare dialog även utan ljud.

### 16 · Platsminnen

Fakta i telefonens arkiv öppnas med besökta platser. Kursiverade rader, familjehistorien och Timmen är fiktion. Kommunens underlag finns här.

- [Stadsplanen efter branden 1865](https://karlstad.se/uppleva-och-gora/kultur/arkiv-och-kulturhistoria/kulturhistoria/branden-i-karlstad-1865/det-nya-karlstad-vaxer-fram)
- [Pråmkanalen och Inre hamn](https://karlstad.se/uppleva-och-gora/kultur/arkiv-och-kulturhistoria/kulturhistoria/branden-i-karlstad-1865/karlstad-fore-branden)
- [Orrholmens färjeförbindelse](https://karlstad.se/kommun-och-politik/sa-arbetar-vi-med/kulturmiljo/omradesbeskrivningar/orrholmen)
- [Mariebergsskogen och löftet 1896](https://karlstad.se/mariebergsskogen/om-oss)
- [Skutbergsgården 1955](https://karlstad.se/kommun-och-politik/sa-arbetar-vi-med/kulturmiljo/omradesbeskrivningar/vastra-stadsdelsomradet/bergvik-eriksberg-och-skutberget)

### 17 · Öppning och slut

12 december 2026 kl 23.41 börjar Ellens scen. Svaret kommer 23.58 under nattpasset. Vid midnatt är det 13 december. Första sms-valet återkommer vid ett aktivt slut. Om tiden går ut finns inget sådant svar. Ellen får en egen bildföljd med kvarvarande minne. Slutet sparas före filmen. Vid omladdning visas resultatet direkt. Den gamla automatiska klockringningen över sluttexten är borttagen så att läsaren själv styr tempot fram till midsommar.

Kör varje *.test.mjs separat, sedan node release-smoke.cjs, node xbox.cjs och node slutprov.cjs. Det sista provet använder bilder i img eller en katalog angiven med PHOTOS. Det sätter upp finalvalet i en isolerad testflik, ser en film, hoppar över den andra och läser om båda sparningarna. Det ersätter inte en mänsklig genomspelning.

### 17.1 · Direkt till valet

Efter rollvalet visas sms:et i receptionen eller vid köksfönstret. Ett svar följs av en interaktiv klocksekvens i startbilden. År 1999 återkommer i Robins minne vid bänken. Den gamla inledningsfilmen, montaget och uppvaknandefilmen spelas inte vid ny start. Från andra natten finns uppvaknandena kvar. Vid omladdning före midnatt behålls ett redan valt svar.

Tolv slag med 780 ms mellanrum, en längre paus före det trettonde. Slag i slag.mjs tillåter högst ett svar per slag, högst tretton totalt, även om man växlar mellan kontroll, tangentbord och skärm. Robin räknar. Ellen försöker låta bli. Hoppa över avbryter och sparar antalet registrerade svar. Kör node slag.test.mjs och node oppningsprov.cjs med bilder i img eller PHOTOS.
