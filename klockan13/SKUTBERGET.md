# Skutbergets strand · 19.3

Prov på grenen klockan13-skutberget-193 från 4c778af. Öppna /?prov=skutberget som Robin. Provet sparas inte. Välj realistisk gång och stäng av databesparing för hela bildserien. På samma gren finns sträckan i vanlig manuell gång från v9301_0 mot v9301_4. När spelaren redan har nått slutnoden gäller vanliga gatunätet igen.

Håll vänster spak framåt, dra upp pekspaken eller håll W. Släpp för att stanna. Backa med spaken under passagen. Vid slutet eller efter backning till start ska spaken släppas innan nästa förflyttning.

## Bildval och rörelse

Två befintliga ändbilder och fyra av sex nya Higgsfield-bilder. Kreditåtgång 12. Bild 5 och 6 liknade bild 4 respektive slutbilden så mycket att de riskerade att ge ett stillastående steg. Bild 1–4 ligger i img/strand i 2720 × 1530 och 1600 × 900. Kameralägena är uppskattade längs kartans 25 meter.

skutberget.mjs styr fem passager. walk.js förladdar serien i provet och projicerar snö och skog separat med en flyktpunkt som förskjuts längs stranden. Ingen ny 3D-scen. Efter stopp går blandningen mot ett enda foto på 140 ms. Bildfiler som saknas mitt i serien ger reservgång med ändbilderna. Laddning före start kan ta tid.

## Kontroll

Kör alla *.test.mjs med Node. 136 kontroller godkända. I Chromium med Playwright kördes följande prov med simulerade inmatningar och tidssteg om 50 ms.

- BEACH=1 node kungsgatan.cjs kontrollerar tre stopp, backning till start och ankomst med Xbox.
- BEACH=1 MISSING=1 node kungsgatan.cjs bryter laddningen av bild 2 och verifierar reservgången.
- BEACH=1 node iphone.cjs kontrollerar pekspak, paus, återstart och mål i liggande läge. Djupsnö i parkzonen gav först 9,55 sekunder i rörelse. Efter lokal tidsjustering blev det 7,25 sekunder. Framåt med enbart iPhone-pekspak bibehåller faktorn 1,2.
- Utan BEACH körs Kungsgatan. Xbox klarade passagen och iPhone tog 8,65 simulerade sekunder.

Kontrollerna mäter funktion, inte bildfrekvens på en fysisk telefon. Granska särskilt hur första lyktan flyttas i sidled och hur stenarna förändras i mitten. Bilderna har inte exakt samma geometri. Bedöm detta på en fysisk iPhone och PC innan fler sträckor beställs.
