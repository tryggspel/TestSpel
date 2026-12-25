# Fem promenader · 19.11–19.17

Gren `klockan13-promenader-1917` från 19.10 (15aa0a7). Starta via [promenader.html](promenader.html). Alla fem har egen provsession. Ändringarna på Orrholmen och Drottninggatan aktiveras bara i respektive prov. Ordinarie spel, sparformat, målresor, sprintregler och kartflygning behåller sina tidigare vägar.

| Version | Funktion |
| --- | --- |
| 19.11 | Import från 6dd576a i klockan13-kedja. 72 bildfiler och 18 filmfiler jämförda med GitHubs blob-ID. Ingen ny bildbeställning. |
| 19.12 | Orrholmsrundan använder sex befintliga klipp med start och slut i ordinarie platsbilder. Normal målfart 0,70 gånger filmen, omkring 14,3 sekunder per sträcka före rörelseprofil och underlag. |
| 19.13 | Drottninggatan går mellan 24 kartnoder. 22 av 23 par får lokalt optiskt flöde. Mellan v181_230 och v230_231 behålls enbart perspektiv och blandning. |
| 19.14 | W, pekspak och Xbox använder samma rörelseprofil. Släpp för att pausa, backa inom steget, håll framåt för att fortsätta mellan noder. Behåll utgångar vid korsningar. |
| 19.15 | Aktuell och nästa film förladdas. En aktiv videotextur. Ny uppladdning när filmrutan ändras. Vid utebliven start, sökfel eller avstannad film fortsätter steget med fotografier. |
| 19.16 | Gångfas, kamerarörelse och fotsteg följer förändringen i gångposition. Stillastående ger ingen ny gångfas. Befintliga miljöljud och stegljud används. |
| 19.17 | Gemensam startsida med tangentbord, pekskärm och handkontroll. Fem direktstarter via prov=orrholmsrundan, drottninggatan, kungsgatan, skutberget eller slalom. |

## Kontroller

Kör i klockan13 med Node och Chromium/Playwright. Kör Python med NumPy och OpenCV för att bygga om kedjedata efter byte av foton. Anpassa projektionen i kedjeflode.py samtidigt om parametrarna i promenad.mjs ändras.

```sh
python kedjeflode.py
node --test *.test.mjs
PROV=drottninggatan node promenad.cjs
PROV=orrholmsrundan node promenad.cjs
MISSING=1 PROV=orrholmsrundan node promenad.cjs
node kungsgatan.cjs
HILL=1 WHOLE=1 node kungsgatan.cjs
```

157 enskilda Node-tester i 19 filer. Lokala körningar med simulerad Xbox omfattar alla 23 bildbyten på Drottninggatan, filmreserv vid sex saknade klipp, Kungsgatan och strand till krön med två signaler. Testskripten kan använda en ersättningsbild för saknade kringresurser i den lokala arbetskopian. Tidssteg i simuleringen är inte ett prestandamått.

Flödesanalysens genomsnittliga lokala detaljfel i mitten går från 14,09 till 13,25 på Drottninggatan. Det är inte ett mått på bildfrekvens eller upplevd gång. Filmerna komprimerar avstånd, innehåller syntetiska mellanmiljöer och kan ha ljusskillnader. Bakåtsökning kan vara ojämn på vissa avkodare. Enhetstest på fysisk iPhone och laptop med Xbox återstår. Prova först paus, retur och RT, därefter långsam nätanslutning och övergång vid en korsning.
