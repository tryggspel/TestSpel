# 19.19 · Gång och första platsmixen i 20

Separat från produktion 19.18.2 (2840146). Inga ändrade fotografier, filmer, djupkartor, sparnycklar, nattgränser eller avståndsregler. Gångprovet görs i huvudmotorn.

## Bildbeslut

[Gångregistret](GANG19.csv) omfattar 1 180 unika riktade bildpar. Robin har 1 155 och Ellen 1 153 i provets sparläge. Spelmotorns footExit väljer gångvägen. Analysen jämför ändbilder i mobilformat. Den bedömer inte varje ruta i en film, mellanbild eller alternativ nattversion. Kolumnen vinkel anger ändring i kartans kamerariktning. Ljus är ändringen i OpenCV:s åttabitars L-kanal och färg är avståndet i a och b. Gränserna är 18, 8 respektive över 35 grader för sväng. ORB med kvottest 0,78 och RANSAC uppskattar skala där minst åtta matchningar täcker 100 av 480 pixlar i bredd i båda vyer. Skala under 0,96 vid måttlig sväng ger varning.

293 par har minst en signal. 136 ljus, 82 färg, 112 sväng och 20 möjlig krympning överlappar. Bara 210 par gav en skala. Tomt fält betyder otillräckligt stöd. Ett gemensamt hus kan vara den enda träffen. Kontrollera alltid i spelet. Vid Orrholmen används normalt film och en eventuell varning gäller i första hand reservbilderna.

### Prioritera omtagningar

1. [Sandbäcksgatan](img/inner/v7_6_m.jpg) till [nästa vy](img/inner/v6_5_m.jpg). Huset till höger krymper och taket kommer tillbaka. Skala 0,712 med 92 träffar. Lås broräcket som ingår i berättelsen på v7_6. Ersätt i första hand v6_5 med en närmare vy.
2. [Tingvallagatan](img/inner/v140_108_m.jpg) till [nästa vy](img/inner/v108_240_m.jpg). Vänster hushörn kommer tillbaka. Skala 0,729 med 40 träffar. Behåll butikens läge även i bilden efter.
3. [Bjurbäcksgatan](img/inner/v99_269_m.jpg) till [nästa vy](img/inner/v269_270_m.jpg). Vänster fasad drar sig undan. Skala 0,758 med 36 träffar. Behåll kajlinjen.
4. Kontrollera ljuset på Norra Strandgatan v114_10 → v10_11, Herrgårdsgatan v220_221 → v221_222 och Östra Torggatan v189_190 → v190_207. Jämför först med aktiv färgkorrigering. På Tullhusgatan v1030_1031 → v1031_1032 ändras också husraden. Tidigare [bildbeslut](BILD19.md) kvarstår.

På de tre första paren reduceras kamerans extra skalskillnad från 9,3 till 1,2 procent vid aktiv gång. Markdjup, hastighet och viloläge är oförändrade. Inget nytt filter. Största medelförändring i grön kanal per mätruta vid gång var 3,95 → 3,90, 5,82 → 5,85 respektive 4,54 → 4,45. Liten skillnad, på Tingvallagatan något högre. Måttet beskriver pixelbyte, inte upplevd gång. Råbilderna behöver fortfarande rättas. Beställ inga fler filmer förrän startfoto, slutbild och nästa vy går ihop.

## Rutter och prestanda

- Grundkartan har 1 428 noder och 3 701 kopplingar. Den lokala fillistan gav inga saknade filer för revisionens 1 540 bildnamn. 19 riktningsvyer nås inte från torget i rådata.
- Efter rollernas tillägg och filtrering nås 1 397 respektive 1 395 noder strukturellt. Ingen nåbar nod saknar retur i grafen. 53 respektive 54 noder ligger utanför den, inklusive specialresor och bakåtvyer vid ändpunkter. Koppla inte in en bakåtvy som ett framsteg. Behåll Hamngatans punkt 76 och Museigatans 304–306 för separat kartbeslut. Testet sparar hela undantagslistan i JSON.
- Nattprovet använder riktiga rutter och simulerar lösta uppdrag. 103 respektive 62 mål, båda roller och 13 nätter med ett respektive två försteg. Separata slutprov med förvalda beslut. Detta är inte en fullständig manuell genomspelning.
- Xbox via simulerad Gamepad i Chromium. 23 övergångar i gång och sprint, inklusive tre nya mätpar. Målprovet släpper spaken precis vid nodgränsen. Ett kort utslag följt av neutral innebär nu paus mitt i bilden. Fri gång, avvikelse, sprint, etappstopp, två försteg, kartflygning och B kontrolleras var för sig.
- Vid filmfel får reservbilderna 3,6 sekunders grundtid i stället för 14,35. Första väntan på avkodning har ett tak på 250 ms. Vid avbrott fortsätter samma gångandel i fotoparet. Reservgång provad över sex avsiktligt blockerade filmer. Om bilderna inte är avkodade kan väntan kvarstå.
- iPhone frigör oanvända texturer och bildposter i bakgrunden vid vila. Under pågående passage behålls lagren. Långsam 2G eller rapporterat arbetsminne på högst 2 GB begränsar filmförladdningen till ett klipp. Ingen ny permanent cache. Kontrollera långsession, minnestryck och återgång på fysisk iPhone och Xbox på PC.

## 20 · Ljud i befintliga pauser

Markistyg på torget, is vid Älvgatan, gren i Mariebergsskogen, brygga på Orrholmen, befintlig förtöjning i Inre hamn och vass vid Skutberget. En platskälla ersätter ett planerat omgivningsljud och använder riktning, avstånd, skymning bakom spelaren och rumsreflexer. Samma intervall och repetitionsskydd. Lämna utrymme för text, eko, tornet och sista natten. Inga nya musikspår. Syntetiska ljud, inga fältinspelningar. [Inspelningsplan](LJUD20.md).

## Kör från klockan13 med fullständiga spelfiler

```sh
node revision.mjs
SURVEY=/tmp/k19 node release-smoke.cjs
python flodesgranskning.py img/inner /tmp/k19-portier.json /tmp/k19-ellen.json > GANG19.csv
node gatuprov.cjs
SPRINT=1 node gatuprov.cjs
node malresa.cjs
node pekspak.cjs
node hallgest.cjs
PROV=orrholmsrundan MISSING=1 node promenad.cjs
PROV=orrholmsrundan node promenad.cjs
node slutprov.cjs
node platsprov.cjs
for f in *.test.mjs; do node "$f" || exit 1; done
```

Kräver Chromium, Playwright, Python med NumPy och OpenCV. Vissa tester isolerar spelregler genom att ersätta grafik som saknas lokalt. Gatuprovet kräver riktiga fotografier och djupkartor. Platsprovet mäter den isolerade gatukanalen i OfflineAudioContext med högerriktad källa och kontrollerar även tyst läge. Gör slutmix i hörlurar och telefonhögtalare.
