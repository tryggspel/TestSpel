# Klockan 13 NEXT · Steg 18

Läs detta före nästa ändring. Gren `klockan13-next`, bas `584a6bf` (17.1). Huvudspel i `index.html`. Bevara originalgrenarna, sparformaten och den fotografiska motorn. Lägg till verifierade resultat här med fil, prov, begränsning och versionsnummer. Äldre provprotokoll i [NEXT](NEXT.md) avser pekspaken när de beskriver fri gång med spak.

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
| Vänster spak | Ett utslag beställer närmaste gatubild i vald riktning. Håll upp för flera steg på rak gata. Släpp för att avsluta efter pågående steg. | Bläddra mellan platser, telefonval och inställningar |
| Höger spak | Se dig om | Flytta kartmarkören eller rulla i telefonen |
| Styrkors | Markera pil, sak eller knapp | Upp/ned väljer, vänster/höger ändrar profil och reglage |
| A | Använd markeringen, gå vidare, svara på slag | Välj markerad plats eller gata, växla kryssruta, aktivera knapp |
| B | Avbryt rutt eller gå bakåt | Stäng karta, telefon, inställningar eller fotoläge |
| Y, Meny, RB | Karta, telefon, bild och styrning | Samma knapp stänger respektive vy |
| X, Vy | Fråga natten, helskärm | |
| RT, LT, LB | Spring, luta dig in, blick bakåt | |

**Felet med luftsteget.** Den fysiska kontrollen skickade samma signal som pekspaken. En kort rörelse hann bara flytta kameran i ett foto. Nu går signalen via samma riktningsval som piltangenterna i `walk.js`. Varje beställt steg går till angränsande vy utan att hoppa över flera foton eller automatiskt starta en lång målresa. Hållen spak fortsätter på gatunoder. Dödzonen startar över 46 % och släpper vid 30 %. Pekspak och WASD har kvar fri gång och avbrytbar passage. Välj blå pil med A för vägledning.

**Kartan.** Välj från listan eller flytta markören med högerspaken och tryck A. Aktuellt mål visas först när det finns på kartan och ligger någon annanstans. Stora torget, Domkyrkan och Stadshotellet finns med. Testgenvägar som flyttar spelaren direkt till sidospel kräver nu `?test`. Kartans rutt följer ordinarie lås. B stoppar fortsättningen efter en redan påbörjad förflyttning.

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
3. Bildanalysen av 1 267 mobilbilder gav 1 233 direktpar och sex delpar. A 47, B 221, C 920, D 51. Alla D och 24 C är tidigare granskade på kontaktkartor. 896 C återstår. Börja i rörelse vid Holken v9104_0 → v9104_4, Östra Torggatan v189_190 → v190_207, Hamngatan v128_127 → v127_126 och Klipporna v9302_0 → v9302_4. Kontrollera fasta huskonturer, snö och ljus på mobil och dator innan fler bilder beställs.
