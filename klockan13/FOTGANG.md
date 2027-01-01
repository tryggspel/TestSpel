# Gång genom Karlstad · 19.18

[Spela berättelsen](./) eller [välj en provsträcka](promenader.html). Separat gren klockan13-gang-1918 från 43d17a3. Sparformatet är oförändrat.

## Styrning

På en gångbar gata, håll ett finger i mitten av den nedre bildhalvan eller på framåtpilen i 170 ms. Släpp för att stanna. Dra uppåt för att springa eller nedåt för att backa inom steget. Svep åt sidan för att panorera. Ett kort tryck behåller platsens vanliga funktion. Ett kort tryck på vägen under ett pausat gatusteg slutför steget, utom i backens signalutmaning. Ett långt tryck upptill behåller blickfunktionen.

Under ☰ → Bild och styrning finns valet Visa pekspak i stället för hållgest. Valet sparas lokalt direkt. När pekspaken är avstängd är den dold överallt. På platser utan hållgest väljer du väg med pilarna. Använd Xbox vänster spak eller W/pil upp för gång. Backa med spaken eller S. RT eller Shift ökar farten. Släpp före en helomvändning. Gå färdigt eller backa till platsen före ett nytt kartmål.

## Genomförande

* Inspiration från vägval i [ursprungliga Riven](https://cyan.com/2022/10/31/main-faq/) och filmade övergångar i [The 7th Guest](https://www.youtube.com/watch?v=45Z-Q5KVTyI). Egen kod och spelets befintliga material.
* Även i Robins berättelse väljs kedjebilderna och filmerna vid motsvarande noder. Berättelsebilder och särfall går först. Ellens variant behåller sina bildval. Datasparläge använder ordinarie fotografier. Vid ej tillgänglig film finns fotografisk reserv.
* Fotgång i gator med aktiverad gång i gatubilden börjar direkt i fotot. Nästa bild förbereds medan rörelsen pågår. Tid som återstår vid en skarv förs vidare inom vanlig fotogång. Vid nätförsening kan rörelsen nå en säker gräns och behöva vänta. Händelser, mål och en vändning kan bryta kedjan. Markörer för dörrar och svängar har egna val.
* Vid målresa använder Xbox samma guideJourney och startRoute som tidigare. Klassisk profil, filmsekvenser, inomhuspassager och kartflygning har kvar särskilda regler. Ingen ny 3D-motor, extern körning eller beställning av media.

## Reproduktion

Kör från klockan13 med Node, Playwright och Chromium. gatuprov.cjs läser mobilbilder och djupkartor. PHOTOS kan ange en extrakatalog med mobilbilder i format v128_127.jpg. ONLY kan begränsa körningen till namngivna gator. Provens tid är simulerad. hallgest.cjs och promenad.cjs kan ersätta saknade kringbilder i ett lokalt utdrag.

```sh
node --test *.test.mjs
node gatuprov.cjs
node hallgest.cjs
PROV=drottninggatan node hallgest.cjs
BEACH=1 node iphone.cjs
PROV=orrholmsrundan node promenad.cjs
PROV=drottninggatan node promenad.cjs
HILL=1 WHOLE=1 node kungsgatan.cjs
```

162 enskilda Node-tester. I 20 gatupassager på åtta sträckor med simulerad Xbox sjönk medelvärdet av den största skillnaden mellan två bildrutor från 8,57 i 19.10 till 6,26 i 19.18. Beräkningen använder medelvärdet av absolut differens i grön kanal. Gatuprovet läser den renderade bilden i låg upplösning med 50 ms tidssteg. Älvgatan och Tingvallagatan mättes på nytt efter rättning av valet vid entréer. Antalet rutor per passage ökade i snitt från 35,15 till 47,4. Lugnare tempo bidrar till resultatet. Det mäter inte fysisk bildfrekvens, skärpa eller spelarnas upplevelse.

Verklig iPhone och fysisk handkontroll återstår att kontrollera. Motiven kan skifta mellan två foton, särskilt vid förflyttningar över stora avstånd. Bakåtsökning i film beror på avkodaren.

## 19.18.1 · Bakåt i film

Vid test i en simulerad iPhone kunde bakåtsökning på Orrholmen utlösa reservbilder. MP4 och WebM läses nu till sökbara lokala blobbar med högst två förladdade klipp. Avståndet räknas ihop under avkodningen och en enskild sökning begränsas till 0,20 sekunder. På långsammare nät kan en film som ännu inte hunnit laddas övergå till fotoläget.
