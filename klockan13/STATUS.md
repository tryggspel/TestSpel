# Version 24 · Genomspelning och lanseringsbedömning

[Ändringar och verifiering](VERSION24.md) · [26 nätter med fyra varianter](NATTER24.md)

# Version 23 · Meny och handkontroll

[Styrning, läsbarhet och tester](MENY23.md). Sparbara textval och svenskt skärmtangentbord för berättelsens frågor.

# Version 22 · Utmaningar

[Övningar, styrning, följder och test](UTMANINGAR22.md). Sex spelmoment med gemensam paus och omstart i övningsläge.

# Version 21.2 · Dubbelexponeringar

[Spelguide, upplåsning och test](BILDSPAR212.md). Tretton frivilliga fotografiska gåtor, fyra förändrade platser och ett fotografi som följer med till sista natten.

# Version 21.1 · Tempo och geografisk kontinuitet

[Ändrade rutter, fotografiska ledtrådar och tidsmätning](TEMPO211.md) för Robins natt 2, 3 och 5.

# Version 21 · Karlstad genom tretton nätter

[Genomgång av alla nätter, geografisk täckning och slut](DRAMATURGI21.md). 23 nya huvudscener, 5 frivilliga brevpromenader, uppstigning på Skutberget och ett nytt slut för Ellen.

# Version 20 och 21 · Platsljud och berättelsens svar

[Spelregler, provrum och tester](LJUD21.md). Separat gren klockan13-ljud-samspel-21. Första ljudändringen inför 22 omfattar nattbussen, isflaken och färjan.

# 19.19 · Separat kvalitetsgren och första platsmix för 20

[Resultat, prioriterade bildbyten, öppna frågor och testkommandon](KVALITET1919.md). 168 tester i 22 filer. Produktion ligger kvar på 19.18.2.

# Klockan 13 · 19.18.2

Ordinarie spel på karlstad-klockan13.vercel.app. Gångmotorn från 19.18.1 ingår i berättelsen. Pekspaken visas bara om spelaren valt den, även i återvändsgränder. Speladressen använder samma lokala nycklar för Robin, Ellen, deras gemensamma meddelande och ljud som den föregående produktionsversionen. Provadresser använder fortsatt separata nycklar.

Kontrollera med `node pekspak.cjs` i en egen webbläsarkontext. Testet laddar en reservsparning på en plats utan hållgest, stänger av pekspaken, laddar om och växlar inställningen igen. `node hallgest.cjs` provar hållgest, backning och byte till pekspak. 163 tester i 21 testfiler. Föregående produktionsversion var 00c6c05.

# Klockan 13 · 19.18.1

[Gång i berättelsen, mobilgester och tester](FOTGANG.md) · [Öppna menyn](promenader.html)

# Klockan 13 · 19.17

[Fem promenader](PROMENADER.md) · [Öppna provmenyn](promenader.html). Separat provgren klockan13-promenader-1917.

# Klockan 13 · 19.10

[Fotografisk gång och kontroll av bildbyten](FLODE.md) på separat gren klockan13-optiskt-flode-1910.

## 19.7

[Perspektiv på Skutberget](PERSPEKTIV.md) på separat gren klockan13-perspektiv-197. Starta vid /?prov=skutberget eller /?prov=slalom.

## 19.4

[Den sista bygeln](SLALOM.md) på separat gren klockan13-slalom-194. Prova /?prov=slalom eller börja vid stranden. Nytt sidospår, tonkurva och fotografisk markrörelse.

## 19.3

[Skutbergets strand](SKUTBERGET.md) på separat gren klockan13-skutberget-193. Prov via /?prov=skutberget. Bildurval, rörelse, tester och kvarvarande osäkerheter finns i protokollet.

## Kungsgatan · 19.2

Läs detta före nästa ändring. Separat provgren `klockan13-kungsgatan-192`, bas `1d19c19`. Huvudspel i `index.html`. Bevara originalgrenarna, sparformaten och den fotografiska motorn. Lägg till verifierade resultat här med fil, prov, begränsning och versionsnummer. Äldre provprotokoll i [NEXT](NEXT.md) avser pekspaken när de beskriver fri gång med spak.

## 19.2.1 · iPhone

Pekspaken på iPhone ger 20 procent högre framåtfart på Kungsgatans sexbildssträcka. Backning, fysisk kontroll, tangentbord, övriga gator och reservläget är oförändrade. Test med node iphone.cjs i Chromium, emulerad iPhone 13 i liggande läge med pekhändelser och 50 ms simulerat tidssteg. Vid fullt utslag med ett stopp och återstart sjönk simulerad rörelsetid från 10,35 till 8,65 sekunder. Pausen räknas inte in. Inget prov på fysisk iPhone.

## 19.2 · [Kungsgatans gångprov](KUNGSGATAN.md)

Öppna `?prov=kungsgatan`. Nu används sex fotografier, tre nya och tre gamla, för de första 35,9 kartmetrarna. Släpp för att stå still. Backa mot start med styrspaken eller S. Se urval, kostnad, kontroller och kvarvarande motivskillnader i dokumentet. Provet har egen gren. Tidigare testresultat nedan avser 19.1 och äldre.

## 19.1 · Rörelse efter gångreferens och provrum för 20

Håll vänster spak framåt i fri gång eller håll uppåtpilen på en vanlig gatupassage. Prova `?prov=korsningen`, `?prov=alvgatan` och `?prov=kungsgatan`. Målrutter, föregående gränser för flyg och sprint, profil Original, W och pekspakens manuella förflyttning behåller sina regler. Separata filmexperiment i klockan13-kedja påverkas inte.

* Referens IMG_2495, 9,61 s, 1920 × 1080. Båda filerna var identiska. I de första sex sekunderna före kamerans sväng spårades punkter med Lucas–Kanade. Efter avdrag för rörelse i bildcentrum var medianen för radiell förflyttning omkring 0,07 per sekund långt bort och 0,27 i nedre bildfältet. Sväng och förbipasserande föremål påverkar skattningen. Videon har inte lagts i spelet eller på GitHub.
* walkPose i passage.mjs ger samma relativa hastighet i båda fotona under hela bytet, också när det finns en mellanbild. walk.js använder en mjuk markprojektion och djup för föremål vid sidorna. Närbildens rörelse avtar mot bildgränsen i inkommande foto för att undvika att ta prov utanför fotografiet. Ingen ny oskärpa, nya händer eller ritad skugga. Gångrytmen var redan nära referensen.
* Nuvarande foto börjar röra sig under hämtningen. Mellanbilden får ansluta under första 12 procenten av passagen. Vid längre fördröjning utgår den. Upp till en fjärdedel av steget kan visas utan nästa huvudbild. Därefter måste kameran invänta bilden. Inga påhittade noder, steg eller framflyttningar vid nätfel. Fotobyten med ändrad geometri är fortsatt synliga.
* Chromium, simulerad Xbox. PHOTOS med bildkatalog och node gatuprov.cjs körde 20 byten på åtta sträckor med riktiga foton och djupkartor i reducerad testupplösning. FLOW=1 node xbox.cjs loggade relativ hastighet 0,068 per sekund över två nodgränser på Tingvallagatan. FLOW=1 BUFFER=1 node xbox.cjs gav samma resultat när bearbetning av varje mål fördröjdes fem animeringsrutor. Värdena avser kamerans utsnitt, inte uppmätt bildfrekvens på en spelares dator.
* Öppna provrum.html för bildpar, lokala beslut och export. Där går det också att jämföra spelets befintliga bakgrund med egen inspelning. Testa med node provrum.cjs. Det är en fristående arbetsvy. Ordinarie spel innehåller inga nya ljudfiler.

## Genvägar på kartan

Stanna på gatan. Öppna med Y och välj med styrkorset och A. De tre första knapparna är övningar. Tidigare visades direktstarter bara med testflagga och platsknappar ledde till hållplats eller brygga. Vanliga resmål finns kvar längre ned med sina ordinarie villkor. Övningarna går utanför berättelsens belöningar och restid. Avsluta med B, Esc eller knappen i övningen.

| Startknapp | Direktprov från spelets rot | Funktion i prov |
|---|---|---|
| Kör nattbussen | ?prov=nattbussen | Linjen mot Skutberget, RT gas, LT broms, Y helljus |
| Hoppa på isflaken | ?prov=isflaken | Håll A och släpp för att hoppa |
| Styr färjan | ?prov=farjan | Orrholmen till Inre hamn, vänster spak styr |

Direktproven startar egna osparade sessioner. Öppna spelets vanliga adress för att fortsätta ett sparat spel. WebGL 2 behövs för körproven.

## 18.3 · Mål och fri gång

* Vänster spak följer från natt 2 samma regler som blå pil vid matchande första steg mot berättelsens mål. Andra riktningar, första natten och provgator medger fri gång. Klicka vänster spak (LS) i vila för att växla läge. Alternativet finns under RB, Följ mål med Xbox. Spara profil för att behålla det.
* Över 14 steg kan blå pil dela rutten i två etapper. Kartval går till valt mål. För varje etapp utomhus gäller normalt 1–2 steg till fots, 3–8 med upp till tre bildglimtar på dator och två med grov pekare, 9–19 med upp till fem respektive fyra. Från 20 steg börjar kartflygning efter två möjliga gatusteg på dator och ett på mobil. Särskilda flyglänkar kan lyfta direkt. RT är fortsatt löpning.
* B avbryter fortsättningen även före lyft. Hållen spak kräver nytt utslag vid helomvändning. Fotona behåller skärpan vid resa.

## 19 och förberedelse inför 20

Se [fotogranskning med fyra prioriterade bilder](BILD19.md), [896 bildpar](BILDREGISTER19.csv) och [ljudinventering och inspelningsplan](LJUD20.md). Omtagning och fältinspelning återstår. Därefter 21 Robin och Ellen, 22 utmaningar, 23 meny, tillgänglighet och fullständigt kontrollstöd, 24 genomspelning och balansering.

## Verifiering för 18.3–19

130 enhetstester godkända. revision.mjs utan rapporterade fel med komplett bildlista. Chromium med Playwright och simulerad Xbox. Lokala styrprov tillåter ersättningspixel för saknade bakgrunder och bedömer inte bildkvalitet. Grafiken granskas separat.

- node genvagar.cjs provar tre kartstarter på natt 2, faktisk knapp eller styrning i varje övning, B och jämförelse av plats, klocka och lagring. Tre direktprov med Esc.
- node xbox.cjs provar gång, RT, karta, val, avbrott, återanslutning och menyer. node malresa.cjs sätter kontrollerade mål i testfliken och provar natt 1, fri gång, mål, avvikelse, etapp, försteg, flyg och avbrott.
- TRAVEL=1 node release-smoke.cjs provar ordinarie berättelseresor med påskyndad målgång. Buss till sk_hallplatsen 300 s, färja till ih_lofbergs 240 s och is till mb_naturum 360 s. node audio-smoke.cjs testar ljudrendering. Fysisk Xbox, lyssningsprov och full genomspelning återstår.

## 18.2 · Själva fotobytet vid hållen Xbox-spak

Bas `8e40148`. 18.1 tog bort kamerans stopp vid gatugränsen. Det stora återstående rycket inträffade mitt i steget när fotot byttes. De största skillnaderna mellan foton hade tidigare de kortaste överlappningarna. Vid 50 ms per ruta kunde nästan hela växlingen ske i ett enda hopp.

- `photoBlend` i passage.mjs ger ljus och större färgytor en jämnare övergång med hänsyn till fart och mellanbilder. Fönstret låses innan fotona överlappar så att ett tryck på RT under bytet inte vänder blandningen.
- WebGL i walk.js skiljer ut lokal kontrast ur samma skarpa foton med en befintlig mipnivå. Konturer växlar under en kortare del av tiden. Varje färgkanal begränsas till intervallet mellan de två originalvärdena för att undvika ljusa eller mörka kanter. Oförändrad upplösning, inga nya bilder eller rörelseoskärpa. Vanliga vyer utanför fotobytet har noll detaljförskjutning. Gäller Xbox-steg i fotografiska motorn utom Original. Manuell passage med pekspak/WASD har kvar sin tvåvägsblandning.
- Kör `node gatuprov.cjs` och `SPRINT=1 node gatuprov.cjs` med lokalt bildarkiv, Chromium och Playwright. Vid separat katalog med mobilfoton kan PHOTOS peka på den. Testet håller spaken i 20 gatusteg fördelade på åtta sträckor. De två med mellanbild har vardera två fotobyten i första steget. Speltiden sätts till 50 ms per bildruta i testfliken. WebGL läses före separat snö och gränssnitt. Detta är ett stresstest med simulerad kontroll och liten rityta på 200 × 113. Det mäter inte den bärbara datorns bildfrekvens.
- Tabellen visar största förändringen i blandningsvikt mellan två rutor vid gång per sträcka. Sista kolumnen visar största genomsnittliga absoluta skillnad i den gröna kanalen för den renderade bilden, i nivåer av 255, före och efter. Siffrorna varierar något med väder och händelser.

| Startsträcka | Prov utan sparning | 18.1 | 18.2 | Bildskillnad |
|---|---|---:|---:|---:|
| Hamngatan | ?prov=hamngatan | 89 % | 27 % | 25,2 → 9,3 |
| Kungsgatan | ?prov=kungsgatan | 98 % | 27 % | 29,1 → 9,8 |
| Älvgatan | ?prov=alvgatan | 71 % | 27 % | 13,4 → 7,2 |
| Östra Torggatan mot Tingvallabron | ?prov=ostra-torggatan | 94 % | 23 % | 33,9 → 11,3 |
| Västra Kyrkogatan | ?prov=vastra-kyrkogatan | 96 % | 27 % | 24,2 → 12,3 |
| Holken | ?prov=holken | 55 % | 17 % | 19,2 → 8,5 |
| Klipporna | ?prov=klipporna | 71 % | 17 % | 20,0 → 9,0 |
| Tingvallagatan | ?prov=korsningen | 87 % | 27 % | 19,2 → 10,7 |

Vid jämförelsen minskade bildskillnadens topp i alla 20 steg. Även med RT var största förändringen i blandningsvikt under 27 procentenheter. 130 enhetstester godkända. Kontroll av Hamngatan i 1200 × 675 visade att motivskillnader kan ge kvarvarande dubbla konturer mitt i bytet. Varken kontrollen av bildskillnad eller granskningen garanterar att alla gator är sömlösa. Kontrollera särskilt Hamngatans vänsterfasad, Kungsgatans sväng och bussen på Västra Kyrkogatan i rörelse på fysisk PC.

## 18.1 · Sammanhängande gång på Xbox

Utgår från `0c52711`. Vid hållen vänsterspak framåt bromsade kamerans inzoomning till noll på varje gatubild. Den ordinarie kön för nästa foto väntade dessutom medan spelaren gick. På Tingvallagatan gav det ett mätbart stopp trots att gånghastigheten var kvar.

- `passage.mjs` och `walk.js` matchar hastigheten på utsnittet före och efter gatubytet. Även den del av en bildruta som passerar gränsen tas med. Vid släpp slutförs det beställda steget med mjuk inbromsning. Kroppen undviker stoppimpulsen vid korta laddningsglapp. Klickljudet upprepas inte för varje nytt steg vid fortsatt gång.
- Nästa foto och djupkarta hämtas under pågående rörelse. När webbläsaren har ledig tid kan även texturerna förberedas. Befintliga minnesgränser och datasparläge gäller. Nästa steg startar fortfarande först efter ordinarie prövning av färdväg, mål och händelser. Ingen ny rörelseoskärpa eller bildgenerering.
- Kör `FLOW=1 node xbox.cjs` med bilderna i img/inner. Testet håller spaken från v142_158 längs Tingvallagatan och mäter sex bildrutor kring vardera v158_157 och v157_156. Måttet är minskning av utsnittets relativa bredd per spelsekund delad med gångfarten. Noll innebär att inzoomningen står still. Vid jämförelsen i Chromium var lägsta värdet före ändringen 0,000 och efter ändringen över 0,05. Det är ett mått på kamerans rörelse i spelet, inte en mätning av faktisk bildfrekvens på en bärbar PC.
- `movement.test.mjs` testar kurvorna med och utan mellanbild samt släpp vid olika tidpunkter. Totalt 129 godkända enhetstester. `node xbox.cjs` täcker även kort utslag, RT, menyer och frånkoppling.
- Prova även med fysisk kontroll i Realistisk och Stabil. Profilen Original har kvar den äldre kameraåkningen. Långsamt nät, låg bildfrekvens och avvikelser mellan fotografier kan fortfarande ge synliga skarvar. Bedöm dessa separat från återkommande inbromsning.

## Xbox på PC

Anslut en standardkontroll, öppna spelet i ett aktivt webbläsarfönster och tryck A. Börja gärna med `?prov=korsningen` utan sparning.

| Reglage | På gatan | I menyer |
|---|---|---|
| Vänster spak | Vid fri gång beställer ett utslag närmaste gatubild i vald riktning. Håll upp för flera steg på rak gata. Släpp för att avsluta efter pågående steg. | Bläddra mellan platser, telefonval och inställningar |
| Höger spak | Se dig om | Flytta kartmarkören eller rulla i telefonen |
| Styrkors | Markera pil, sak eller knapp | Upp/ned väljer, vänster/höger ändrar profil och reglage |
| A | Använd markeringen, gå vidare, svara på slag | Välj markerad plats eller gata, växla kryssruta, aktivera knapp |
| B | Avbryt rutt eller gå bakåt | Stäng karta, telefon, inställningar eller fotoläge |
| Y, Meny, RB | Karta, telefon, bild och styrning | Samma knapp stänger respektive vy |
| X, Vy | Fråga natten, helskärm | |
| RT, LT, LB | Spring, luta dig in, blick bakåt | |

**Felet med luftsteget.** Den fysiska kontrollen skickade samma signal som pekspaken. En kort rörelse hann bara flytta kameran i ett foto. Nu går signalen via samma riktningsval som piltangenterna i `walk.js`. Varje beställt steg går till angränsande vy utan att hoppa över flera foton eller automatiskt starta en lång målresa. Hållen spak fortsätter på gatunoder. Dödzonen startar över 46 % och släpper vid 30 %. Pekspak och WASD har kvar fri gång och avbrytbar passage. Välj blå pil med A för vägledning.

**Kartan.** Välj från listan eller flytta markören med högerspaken och tryck A. Efter övningarna visas aktuellt mål först när det finns på kartan och ligger någon annanstans. Stora torget, Domkyrkan och Stadshotellet finns med. Övriga utvecklarprov kräver `?test`. Kartans rutt följer ordinarie lås. B stoppar fortsättningen efter en redan påbörjad förflyttning.

## Vad som redan finns

- **A–F och 6–13.** Fotografiska gatubyten, mellanbilder på utvalda sträckor, profiler för bildskarvar, rörelsekomfort, vinterväglag, egna spår vid backning, lokal exponering, ljudmiljöer, reservsparning och filmisk vy. Egna steg och berättelsens främmande spår har skilda regler. Tretton sekunders rörelseminne används för ljud. Se [planen](PLAN.md) och [bildval](BILDVAL.md).
- **14–17.1.** Robin och Ellen har tretton nätter var. Platsval och minnen påverkar senare scener. Arkivet innehåller lokala fakta. Se [berättelse och källor](STORY.md). Öppningen går till sms-valet och interaktiv midnatt. Ett svar per slag, högst tretton. Finalen skiljer aktivt val från att låta tiden gå ut.
- **Avgränsning.** Kajen, handproven och 3D-gatan är separata experiment. Återinför inga tecknade miljöeffekter, ficklampor, händer eller syntetiska dubbelgångare i promenaden. Läs [bildkraven](HANDOVER.md). Fiske är avstängt. Buss, färja och isflak är egna spelmoment.

## Övriga rättningar i 18

- `pad.js`, `controls.mjs`, `walk.js`, `isflak.js`, `styr.js`. Separera sidospelens inmatning från gatan, vänta på neutrala reglage när de lämnas och släpp styrning vid avbrott. Undvik att feltolka okänt färjesvar som ankomst. Utan WebGL 2 hänvisas resenären till att åka med till Skutberget eftersom reservbussen saknar hållplatsen.
- `ellen.js` och `walk.js`. Tidigt avhopp från ratten på natt 8 gav felaktigt avklarad uppgift. Nu krävs ankomst. Räddade rader, 0–6, går att läsa i telefonen och påverkar texten natt 13. Rättat anteckningstext och visning av särskilt mål i telefon och vid återkomst.
- Delad version av runtime.mjs, återanvänd bildhämtning för ljusanalys, prioritera närmaste mellanbild om datasparläge är av. Rensat inaktiv ritkod för sulor samt äldre oanvänd skräckkonfiguration. Aktiva vinterspår ligger i winter.mjs.

## Kontrollresultat och reproduktion

Kör från klockan13 med Node och för webbläsarprov Playwright och Chromium. Kör varje testfil i egen process så att rollernas data hålls isär.

```sh
for f in *.test.mjs; do node "$f" || exit 1; done
node revision.mjs
node xbox.cjs
node release-smoke.cjs
TRAVEL=1 node release-smoke.cjs
node moment.cjs
node oppningsprov.cjs
node slutprov.cjs
node audio-smoke.cjs
node presentation.cjs
```

- Vid 18.0 fanns 127 godkända enhetstester i 13 filer. `revision.test.mjs` provar bl.a. avbruten körning och samtliga antal räddade rader.
- `revision.mjs` läser bildträdet eller en fil med en sökväg per rad relativt img. GitHub-inventeringen gav 37 moduler, 1 428 noder, 3 701 utgångar, 1 540 bildnamn med mobil- och djupvarianter. Inga saknade filer i urvalet, brutna målnoder eller noder utan väg tillbaka. Inventeringen kontrollerar namn och länkar, inte motiv eller pixelfel.
- Ruttprovet hittar alla 103 platsmål för Robin och 62 för Ellen med öppna lås. Två resevarianter per roll över 13 nätter. Störst beräknad tidsåtgång för Robin på natt 3 (51 min 15 s) och Ellen på natt 8 (37 min 30 s). Nätfel och återläsning provade. Detta är inte två manuella genomspelningar.
- Chromium med simulerad standardkontroll. Kort utslag från v142_158 till v158_157 med klockändring, fortsatt gång med RT via v157_156, karta med båda spakarna, ruttstart och stopp, telefon, profilbyte, blick, fokus och återanslutning. Resorna provas med påskyndad målgång. Bowling, kulvert och rosteri provas vid start och avbrott. Vissa saknade lokala texturer ersätts med testpixel. Öppning, final, ljud och presentation har separata prov. Prestanda på fysisk utrustning är inte mätt.

## Kvar före lansering

1. Kontrollera upprepade korta spakutslag och lång raksträcka på fysisk Xbox-kontroll via PC. Prova Y mitt i ett steg, bläddra till Skutberget, A, B, öppna telefonen, återgå och prova igen efter frånkoppling. Kontrollera också mobilens pekspak. Spela hela nätter med lås och verkliga väntetider, särskilt Robins natt 3 och Ellens natt 8–13.
2. Kartans råa utgångar från torget når inte 19 riktningsvyer. 11 delar position med en nåbar vy. Kontrollera återstående fyra positioner (åtta vyer) mot fotografier och vägriktning innan nya länkar läggs till. Kör revision.mjs för listan. Ingen av de kontrollerade målplatserna saknas.
3. Alla D- och C-par är nu granskade på kontaktkartor. Se BILD19.md för omtagningar och platskontroller.
