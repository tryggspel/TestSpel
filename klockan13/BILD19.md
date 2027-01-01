# 19 · Varför rycker promenaden?

Fyra bilder är första kandidater för omtagning. Kontinuiteten i gaturummet väger tyngre än poäng. Bevara fotomotorn och skärpan. Inget fotografi har ersatts.

## Första beställningsunderlaget

| Plats och bild | Referenser i gångriktningen | Vad nästa bild måste lösa |
|---|---|---|
| Dalgrensgatan [v105_104](img/inner/v105_104.jpg) | [före](img/inner/v106_105.jpg) · [efter](img/inner/v104_103.jpg) | En gata med bilar och kiosk bryter gångstråket under en enda bild. För snövallen och träden till vänster samt den äldre husraden till höger vidare i samma dis. |
| Dalgrensgatan [v101_100](img/inner/v101_100.jpg) | [två steg före](img/inner/v103_102.jpg) · [före](img/inner/v102_101.jpg) | Bilar och stånd dyker upp mellan fasader på båda sidor trots oförändrad riktning. Behåll gångstråkets bredd och sikt. Nästa bild är en vändning. |
| Orrholmsrundan [v1083_1084](img/inner/v1083_1084.jpg) | [två steg före](img/inner/v1081_1082.jpg) · [före](img/inner/v1082_1083.jpg) | Stora parasolliknande tak blockerar plötsligt centrum. Kontrollera platsen. Behåll vatten till vänster och belyst gångväg med träd till höger. Om taken finns måste de synas på håll. |
| Tingvallagatan [v301_243](img/inner/v301_243.jpg) | [före](img/inner/v302_301.jpg) · [efter](img/inner/v243_242.jpg) | En nära buss till höger och en skylt täcker gatan och försvinner direkt. Kontrollera hållplatsens funktion i scenen. Frilägg siktlinjen mot kyrka och stånd i vanlig gång. |

Kontrollera läge, fotoriktning, nattens handling, rättigheter och motsatt gångriktning före beställning. Börja med v105_104 som har referens åt båda håll. Granska original samt motsvarande _m.jpg och _d.jpg vid byte. Jämför i full skala, vid hållen spak och vid stopp mitt i sträckan, på dator och telefon. Kräv stabil horisont, samma sida av gatan, växande landmärken och bibehållen detalj i snö och fasader. Avvisa nya objekt utan förvarning.

## Kräver platskontroll

* Norra Strandpromenaden, par 1, 2, 12 och 99. Vid v50_49 ligger vatten till höger. v49_48 och v47_46 ser ut att ligga på isen medan v48_47 har räcke och träd. Om leden går på land, använd v48_47 som referens och ersätt de två isvyerna. Därefter svänger kameran 87 grader.
* Norra Strandgatan, par 4 och 8. v151_152 har ljus turkos snö, spår och låg mur. Äldre kvarter dyker upp i v152_153, sedan återkommer färgtonen i v153_45. Kontrollera mellanbild och exponering tillsammans.
* Parkslingan v1135_1136 går från tallstig till öppen mark och bilväg. Tullholmsgatan v1040_1036 växlar från kontor till bostäder. Verifiera brytpunkterna på plats.
* Behåll tills vidare närskylten på Hamngatan v126_127. Västra Kanalgatan v124_125 → v125_214 och Kungsgatan v32_31 → v31_30 är stora svängar. En stor skillnad mellan foton kan vara avsiktlig.

## Omfattning och reproduktion

[Bildregistret](BILDREGISTER19.csv) omfattar 896 återstående C-par med 1 100 unika mobilbilder. Tidigare 51 D-par och 24 C-par finns i [BILDVAL](BILDVAL.md). Alla återstående par granskades på kontaktkartor. Utvalda sträckor granskades större och i följd. Nio original på 2752 × 1536 hämtades för extra kontroll. Det är ingen fullskalegranskning av alla original eller kontroll mot dagens Karlstad.

Kör från klockan13 med Node, Python, Pillow och NumPy.

```sh
node bildkontroll.mjs > bild18.json
python3 granska19.py bild18.json > BILDREGISTER19.csv
```

Poängen väger samman strukturskillnad, största lokala ljusförändring efter korrigering för medelljus, ljus, röd–blå färgskillnad och kvoten mellan kantmåtten. Detalj mäts i mellersta 60 procent av höjden. Motiv med få kanter ger också lågt värde. Vinkel är skillnaden i kamerariktning. 30 par har minst 135 graders riktningsändring. Hållen spak ska stanna inför en sådan vändning. Välj vändning aktivt.
