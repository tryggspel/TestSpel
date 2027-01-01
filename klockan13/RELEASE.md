# F · Lanseringsprov för NEXT

> Läs [aktuell status för NEXT · steg 18](STATUS.md) först. Där finns Xbox-styrning, utförda rättningar, testresultat och kvarstående arbete.


Testa på klockan13-next. Före F ligger 1100c56. Publicera inte från testgrenen.

## Mätning

Öppna NEXT eller F8 och välj Prestanda och sparning. Mät efter uppvärmning. Anteckna enhet, webbläsare, profil, sträcka, starttid, median, 95:e percentilen, antal bildrutor över 50 ms, minnesestimat, reservbilder och fel. Fönstret rymmer 240 bildrutor. Jämför samma rutt och enhet tre gånger. Föreslaget mål under gång är median högst 33 ms och 95:e percentilen högst 50 ms.

Bildcache och texturcache har varsin budget på 72 MiB i mindre bildläge och 110 eller 192 MiB i stort läge. Aktiva lager skyddas. Tillfälliga bilder, webbläsare och grafikdrivrutin kan behöva mer. Vid fel på ett stort fotografi provas den mindre filen. En saknad djupkarta ersätts aldrig med ett färgfoto.

I Chromium med mjukvarugrafik på Kungsgatan v22_87 gav fotot 1600 × 893 med mipnivåer och djupkartan 1376 × 768 tillsammans 9,48 MiB före F och 6,46 MiB efter. Djup lagras nu i en kanal på en nivå. Beräkningen avser texeldata. Mjukvarugrafiken låg långt över målet för bildtid och kan inte användas för att godkänna telefoner.

## Reproducerbara kontroller

Kör från klockan13 med aktuell Node. Webbläsarproven använder Playwright och Chromium. Ange vid behov sökvägen med CHROME.

```sh
for n in movement city echo runtime; do node "$n.test.mjs" || exit 1; done
node release-smoke.cjs
node audio-smoke.cjs
node echo-smoke.cjs
FAST=1 node compare.cjs
```

- F kontrollerade 62 enhetstest, 3 701 utgångar och väg tillbaka från 1 428 platser i grundkartan. 19 vyer kan inte nås från torget via enbart grundkartans riktade utgångar. Granska dem mot specialresor och riktningar innan nya länkar byggs.
- Webbläsarprovet använder riktiga startbilder och lokala ersättningar för övriga saknade bilder. Prova fel på modul och karta, förlust av grafikkontext, omladdning, skadad huvudkopia, sparkod och separata roller. Vid F nåddes 82 platsmål från torget och 45 från hallen med öppna lås. Ellen måste ha stövlarna som första mål. Håll moduladresserna för berättelsen och platstexterna identiska i walk.js och ellen.js.

## Krävs före lansering

- Kör minst 20 minuter i Safari på iPhone och Chrome på Android med två fingrar, rotation, låst skärm, återgång och långsamt nät. Besök Kungsgatan, Tingvallagatan och Älvgatan flera gånger. Kontrollera skärpa, parallax, steg, ljud med hörlurar och att cacheminnet stabiliseras.
- Spela alla nätter med lås och tidsgränser i båda rollerna. Kontrollera avslut, sparning efter resa, byte av roll och importerad sparkod. Provscener ska aldrig ändra en sparad natt.
- Dokumentera avvikelser och åtgärda blockerande fel innan en produktionsversion väljs.
