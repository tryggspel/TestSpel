# Fotografisk gång · 19.8–19.10

Utgångspunkt är [19.7](https://github.com/tryggspel/TestSpel/tree/8227166739af3faa49288c5cf13b22cc84d3ab90/klockan13). Allt ligger på grenen `klockan13-optiskt-flode-1910`. Inga nya fotografier, filmer eller externa beräkningar krävs vid spel.

| Start | Vad man bör titta på |
| --- | --- |
| /?prov=skutberget | Följ strandens lampor och snökanten. Prova att stanna halvvägs, backa och gå fram igen. |
| /?prov=slalom | Se hur liftstolparna växer. Släpp spaken vid de två uppmaningarna, lyssna och fortsätt till valet på krönet. |
| /?prov=kungsgatan | Håll spaken framåt genom hela sträckan. Följ fasadlinjer, hjulspår och ljus i fönstren. |

### 19.8 · Kamera och steg

`Rail` justerar förskjutning och perspektiv på båda sidor om varje skarv. Den gemensamma hastigheten beräknas ur delsträckornas olika tider. Mittpunkterna behåller sin ursprungliga projektion. Markens snö följer fortfarande tillryggalagd sträcka. Den nya korrigeringen följer samma gångposition även vid stopp och retur.

I gångfilmen IMG_2495.mov mättes rörelsen med optisk punktföljning och en robust affin anpassning mellan 287 par av närliggande filmrutor. Den vertikala rytmen låg nära 1,84 Hz. Vi behåller 1,85 Hz och dämpar kamerans höjdvariation och rullning efter snödjup och lutning. Filmen används som referens och ingår inte i spelet.

### 19.9 · Optiskt flöde och ljus

Beräkna optiskt flöde i båda riktningarna mellan fotona efter perspektivanpassning. Undertryck osäkra träffar, begränsa lokala deformationer och behåll endast fält som minskar detaljfelet i mitten med mer än 0,2 procent efter kvantisering. 13 av 14 par fick korrigering. Sista paret i slalombacken behåller grundprojektionen. Föremål som saknas helt i ett foto kan fortfarande försvinna eller dubbleras.

En RG8-textur på 36 288 byte innehåller 14 fält à 48 × 27 punkter. Bildmotorn använder den vid överlapp. Den hoppar över den utgående bilden när nästa täcker hela vyn och ingen detalj från den gamla behövs. Fixpunkter återanvänds. Ljusmätningen följer positionen även när spelaren stannar. Första och sista paret längs stranden behåller den tidigare blandningskurvan efter jämförelse.

### 19.10 · Reproducerbar kontroll

Kör i klockan13 med Node, Playwright, Chromium (/usr/bin/chromium eller CHROME), Python, OpenCV och NumPy. För att förnya fälten efter ändrad bildserie, kontrollera först tider och ordning i flodesprov.cjs samt index i flode.mjs och flodesanalys.py.

```sh
node flodesprov.cjs /tmp/flow --raw
python flodesanalys.py /tmp/flow
node --test *.test.mjs
```

Kopiera flodesprov.cjs till en separat arbetskopia av 19.7 och kör `node flodesprov.cjs /tmp/baseline` där. Kör sedan i 19.10.

```sh
node flodesprov.cjs /tmp/verified1910
python flodeskontroll.py /tmp/baseline /tmp/verified1910
```

Jämförelsen använder 480 × 270 bildpunkter, sju lägen från 30 till 70 procent i varje bildpar och fast utsnitt utan kameragung, HUD och vädereffekter. Totalt 98 lägen per version för fem strandpar, tre i backen, fem på Kungsgatan och ett vid liftstugan. Skillnader normaliseras till fem procentenheters förflyttning. Tabellen visar medelvärden över paren. Detaljkontrast mäts med absolut Laplacefilter på gråskala.

| Mått | 19.7 | 19.10 |
| --- | ---: | ---: |
| Största steg i en kanals medelvärde, RGB 0–255 | 1,358 | 1,056 |
| Största genomsnittliga ändring per bildpunkt | 7,047 | 6,617 |
| Detaljkontrast i alla mätlägen | 10,595 | 10,529 |
| Detaljkontrast mitt i bytet | 9,382 | 9,484 |

Största ändringen per bildpunkt minskade för samtliga 14 par. Liftstugan har fortfarande störst hopp i genomsnittlig kanalfärg (2,96), följd av andra paret i backen (2,31). Kontrollera dessa först på fysisk enhet. Kontrollen varnar per par vid RGB-steg över 1,12 gånger referensen plus 0,10, pixeländring över 1,10 gånger referensen plus 0,20 eller detaljförlust över 5 procent i snitt eller 10 procent i mitten.

153 godkända Node-tester. Lokala körningar i Chromium omfattade simulerad Xbox från stranden till krönets båda repliker och val, simulerad iPhone på stranden och i backen, saknad bild samt separat gatuprov med 20 passager på åtta sträckor. Ett lägre differensvärde kan också bero på mindre rörelse. Dessa mått verifierar varken faktisk bildfrekvens på en telefon eller exakt samma känsla som i filmen.
