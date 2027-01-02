# Version 24 · Genomspelning och lanseringsbedömning

**Beslut för denna gren** – redo för ett externt speltest. En utgivning kräver fortfarande genomspelning med människor och mätningar på målmaskinerna.

## Vad som ändrats

- Sparkoder får en rollmarkering. En kod för den andra rollen stoppas före bekräftelse och skrivning. Äldre koder med räknade slag eller en känd första handling kan identifieras. Äldre koder utan några sådana kännetecken accepteras fortfarande.
- Huvudfil och reserv läses med kontroller av natt, tid, inventarium och statusfält. En trasig eller rollfrämmande huvudfil kan därmed ersättas av en läsbar reserv. Gamla telefonköer städas vid återläsning.
- Ett obesvarat samtal eller ett aktivt larm hindrar väntan på bänken. Meddelanden med ouppfyllda villkor ska inte stoppa tiden. Tidshopp i manus använder samma tryckberäkning som gång. Ett olöst larm vid ett sparar följden direkt så att omladdning inte ger ett vanligt uppvaknande.
- Vid förlorad grafik kan styrkorset växla mellan omladdning och sparkod. A väljer. En nedtryckt knapp när rutan öppnas ska först släppas.

## Tidsbalans och val

[Alla nätter, målordning och marginaler](NATTER24.md). Varje roll körs fyra gånger. Två varianter ger olika minnen av Skutberget och Mariebergsskogen. De två andra prövar grundstötning respektive omförsök och sena larm. Robins natt 3 har 13 min 30 s kvar på ordinarie rutt. Natt 4 har 12 min kvar vid en missad buss och tre minuters extra larmtid. Ellens minsta marginal är 18 min 30 s vid grundstötning natt 8. Behåll därför klockans längd och resornas kostnader under nästa speltest.

Kampanjprovet använder motorns kartvägar och målstatus. Det kör platsdialogernas handlingar, svar och ankomstregler med styrda val och återläser en simulerad reserv efter varje mål. Äldre uppdrag får sina lösningsflaggor satta, och lift, alarmuppgifter och spelmoment får styrda utfall. De 704 återläsningarna är kontroller av speldata. Provet mäter inte hur väl en spelare förstår ledtrådarna.

## Bild och ljud

Korsningen av gångregistret med tidigare bildbetyg pekar ut två särskilt viktiga byten. Vid visuell granskning av mobilbilderna syns följande.

- **Ellen, natt 2, Kungsgatan** – v94_159 till v159_165. Bodarna försvinner, snövallen tillkommer och den vänstra fasaden ändras. Fotografera från samma sida om bodarna med kyrktornet kvar i samma siktlinje.
- **Robin, natt 12, Tullhusgatan** – v1000_281 till v281_129. En nedsänkt passage dyker upp framför spelaren. Nästa bildserie behöver visa trappans kant redan från gatuskylten.

Bilder och gångmotor är oförändrade. Betygen gäller tidigare granskade par. Bara två par har granskats visuellt på nytt. Ljudprovet i Chromium kontrollerar bland annat stereoriktning, avstånd, avbrott och tyst läge. Gör ett separat lyssningsprov med hörlurar och telefonhögtalare.

## Upprepa kontrollerna

Kör från klockan13 med Node, Playwright och Chromium. Använd separata testprofiler. Ersättningsbilder kan förekomma i automatiska körningar där en lokal bild saknas.

```sh
node --test *.test.mjs
node revision.mjs
REPORT=/tmp/kampanj.json node kampanj24.cjs
SURVEY=/tmp/karta node release-smoke.cjs
node rapport24.mjs /tmp/kampanj.json /tmp/karta > NATTER24.md
TRAVEL=1 node release-smoke.cjs
HILL=1 node release-smoke.cjs
ALBUM=1 node release-smoke.cjs
node oppningsprov.cjs
node slutprov.cjs
node audio-smoke.cjs
```

## Återstår före lansering

Spela båda rollerna utan testflaggor på fysisk Xbox-kontroll och iPhone. Kontrollera särskilt missade mål efter nattbyte, sparning mitt i en dialog, fisket, bowling, kulvert och radio. Kör tre likadana gångsträckor per enhet efter uppvärmning. Anteckna median, 95:e percentil och antal bildrutor över 50 ms enligt RELEASE.md. Mjukvarurenderingen i testmiljön ligger långt över målet och ger inget godkännande av hårdvaran.
