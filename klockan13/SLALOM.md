# 19.4 · Den sista bygeln

Separat provgren klockan13-slalom-194 från 292c4be. Robin kan gå från /?prov=skutberget via Slalombacken och liftstugan eller starta vid stugan med /?prov=slalom. Provlägena skriver inga sparfiler. Vanligt spel på grenen sparar i befintliga S.k. Ellens scen på natt tre och stadens övriga mål är oförändrade.

## Spelbar avstickare

Håll vänster spak framåt, dra upp pekspaken eller håll W. Stanna när Signal visas och stå kvar i minst 0,45 sekunder. Två textrader från telefonen knyter ihop pojkens simtur med Ellens handduk. Signalerna kan samlas i valfri ordning och finns kvar under ett nytt försök. Det går att backa. På krönet väntar ett val som påverkar vad Robin ser och vad han märker vid återkomsten till stugan. Vi lämnar frågan om pojkens öde öppen.

Vid missad signal kan spelaren återvända till stugan. Den som trycker på gångpilen för att gå automatiskt får en berättad väg till valet. Samma alternativ finns i reservläget. Inga nya ljudfiler. Signalerna är läsbara utan ljud.

## Fotomotorn

- slalom.mjs lägger till en återvändsgren från sk_slalom till sk_kronet med en explicit retur. Positionen är konstnärligt uppskattad. Ansatsen från v9303_3 använder de två befintliga fotografierna.
- Tre nya vyer efter stugan i img/backe i två upplösningar. Fyra beställningar på Higgsfield med liftstugan som referens, prisuppskattning 2 krediter styck. Bild 2 utgick eftersom snön skiftade från RGB 80/79/80 till 198/144/111.
- tonkurva.mjs har tre ljusmätningar per foto. Skala mobilbilden till 48 × 27 provpunkter, dela i tre lika höga band, sortera varje kanal och ta medelvärdet efter borttagning av 44 värden i vardera änden. Gör om mätningen vid bildbyte. Tonkurvan i walk.js interpolerar mellan banden, skyddar svart och lampor och lämnar ändbilderna orörda.
- Strand, backe och Kungsgatan har längre ljusövergång än detaljbyte och mindre automatisk exponeringsändring under gång. Markprojektionen bygger på principen från buss.js. Lokala kontraster ur snön i ett fast foto följer kamerans förflyttning i markplanet. Inget separat tidsförlopp. Stopp och backning styr samma koordinat. Komfortläget minskar styrkan.
- Begränsningar finns kvar vid övergången mellan olika träd, stolpar och liftbyglar. Testa särskilt markens rörelse på fysisk mobil och kontrollera att inget upprepat mönster syns. Simulerad rörelsetid är inget mått på bildfrekvens.

## Kontroll

Kör alla *.test.mjs med Node. 140 kontroller godkända. Playwright med Chromium, simulerat tidssteg 50 ms.

- HILL=1 node kungsgatan.cjs testar Xbox, backning, två signaler och val. SKIP=1 testar missade signaler och återgång. WHOLE=1 startar vid stranden.
- HILL=1 node iphone.cjs testar pekspak, stopp och båda signalerna. Simulerad gångtid 11,55 s. BEACH=1 testar stranden, 7,25 s.
- gatuprov.cjs mäter 20 byten på åtta andra sträckor med lokala fotografier. Vid jämförelse på stranden över 170 rutor mättes största ändring i bildens medelvärde för en enskild RGB-kanal. 19.3 gav 2,15 på en skala till 255. Två prov under utvecklingen gav 1,01 respektive 1,64. Väder och effekter varierar. Måttet fångar inte lokala perspektivfel.

### 19.4.1

Granskning vid första signalen visade att stugans vägg böjdes av samma rörelse som snön. Ansatsen och uppförsbacken använder nu en gemensam skalning för byggnader och stolpar. Extra perspektiv begränsas till snön i mitten. Marginalerna i nästa foto anpassas per axel.
