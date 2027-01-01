# Skutberget · 19.5–19.7

Gren klockan13-perspektiv-197 från 21610f2. Öppna /?prov=skutberget som Robin för hela provet eller /?prov=slalom för uppförsbacken. Använd realistisk gång med databesparing avstängd. Gå med spak eller W. Släpp när Signal visas. Stanna tills telefonens textrad syns. Backa genom samma del av bilden.

## 19.5 · Optiskt flöde

perspektiv.mjs använder bildhöjden som mått på relativt avstånd för samma motiv. Mellan två lägen a och b beräknas höjden som 1 / ((1 − t) / a + t / b). Samma perspektivvikt styr fotpunkten. Förflyttningen styrs helt av läget på sträckan, oberoende av klockan. Miljöeffekter och andning kan fortfarande variera. Måtten är uppskattningar ur foton och ger inga uppmätta avstånd i meter.

## 19.6 · Bildlager

walk.js läser de befintliga fotografierna genom formmasker i WebGL. Lager för bland annat strandsten, lyktor, liftstolpar, stam och liftstuga får egen position och skala. Närområdet fördelar rörelsen runt maskerna. Vid stugan går tak, lyktstolpe och lift genom samma koordinatsystem så att ett nära och ett avlägset foto inte visar varsin stuga. Tonkurva och den kontinuerliga markrörelsen från 19.4 finns kvar.

Inga nya fotografier, fristående bildfiler eller externa AI-anrop behövs för lagren. Metoden kan inte återskapa osynliga delar av ett foto. Kring överlappande träd, kablar och föremål som går ut ur bild kan konturer fortfarande bytas ut. I klassiskt läge, vid databesparing och vid utebliven mellanbild används den tidigare reservvägen.

## 19.7 · Matchning och kontroll

De första markeringarna i views är manuellt granskade i ett bildplan på 480 × 270. Typ, fotpunkt, höjd och bredd anges per bild. readPhoto använder ett tillfälligt prov av de inlästa bilderna för att finjustera lyktornas höjd. match söker automatiskt den bästa en-till-en-kombinationen med hänsyn till typ, form, rörelse, panorering och storlek. Vid osäkerhet kan ett objekt lämnas utan motsvarighet. Passager ur bild anges särskilt. Detta är inte generell objektdetektering. Nya gator behöver egna markeringar och visuell kontroll. Högst fyra lager per övergång.

Följ lyktan till höger och den stora stenen till vänster på stranden. Vid liftstugan växer huset från 18 till 62 höjdenheter, därefter passerar det åt vänster. Kontrollera även att den nära stolpen vid krönet passerar ut i stället för att krympa till nästa stolpe. Vid första granskningen syntes en dubbel stolpe framför en sten och en dubblerad stuga. Den överlappande stenen undantogs och ansatsen fick en sammanhängande projektion.

- node perspektiv.test.mjs kontrollerar matchning, avvisade par, storleksförlopp, ordning och reversibilitet vid 1 201 lägen per sträcka.
- HILL=1 WHOLE=1 node kungsgatan.cjs kör hela provet i Chromium med simulerad Xbox.
- HILL=1 node iphone.cjs och BEACH=1 node iphone.cjs testar pekspaken. BEACH=1 MISSING=1 node kungsgatan.cjs testar reservgång.
- 147 automatiska Node-kontroller. Utvalda bildrutor har granskats i Chromium. Fysisk iPhone, Xbox-kontroll och bildfrekvens på enheten återstår att kontrollera.
