# Klockan 13 NEXT · Gång i gatubilden 2.0

Testgren från 00c6c05. Öppna NEXT eller F8 och välj en profil. Realistisk är förvald. Ändringar gäller direkt. Spara profil behåller dem efter omladdning. Original återanvänder den tidigare styrningen och kamerarörelsen med separat lagring och gemensamma felrättningar.

## Kontroller

- Gång i gatubilden är förvald på innerstadens fotografier i katalogen inner. Testa på Kungsgatan. Gå med W, backa med S och ta sidsteg med A/D. Kombinera för diagonaler. Släpp för att bromsa. Båda spakarna för gång stöder samma riktningar.
- Håll framåt till gränsen för att fortsätta till närmaste vy. Påbörjat bildbyte spelas klart. Klick och piltangenter behåller de tidigare vägvalen och genvägarna.
- Stäng av Gång i gatubilden i NEXT för att få den tidigare direkta navigeringen med WASD. Den används även på platser utan gatubild. Profilen Original stänger av nätet.
- Shift springer. Håll Z för att smyga med lägre fart och tystare steg.
- Vänster spak eller pekspaken nere till vänster väljer väg och fart. Höger spak styr blicken. RT springer. Styrkorset flyttar markeringen.
- Filmer, dialog, karta, minispel och automatiska resor har egna kontroller. F8 är en inställningspanel och pausar inte berättelsen.

## Teknik och gränser

movement.mjs beräknar relativ fart, snömotstånd, inbromsning och kamerafjädring i delsteg på högst 1/120 sekund. controls.mjs hanterar inställningar, pekspak och analoga signaler. walk.js driver resorna och gångfasen. street.mjs bygger ett nät med 128 × 72 rutor per aktiv gatubild och projicerar punkter med samma djupvärden som WebGL använder. Djupgradienterna begränsas och ytterkanterna hålls fasta för att minska bildfel. Positionerna är relativa. Ett enda fotografi kan inte visa ytor bakom ett föremål. Det finns ingen fri 3D-kollision eller hel 3D-stad. Korta steg ändrar inte berättelsens klocka eller sparad plats. Vid omladdning står du åter i mitten av den senast sparade vyn. Stabil dämpar gångkamera och skakning. Själva bildövergångarna finns kvar.

Sparningar, säkerhetskopior, meddelanden mellan roller och inställningar använder k13next. Inga sparningar migreras automatiskt. Cacheversionerna är separata för ändrade ingångsfiler. Bara grenen klockan13-next ska användas för detta arbete.

## Test

Kör från katalogen klockan13 med Node 24.

- node movement.test.mjs kör sju tester av riktning, spak, bildfrekvens, kamera, gränser och triangelnät.
- node smoke.cjs kräver Playwright och Chromium. Ange CHROME om binären ligger på annan plats än /usr/bin/chromium. Testet laddar lokala filer, använder platshållare för saknade bilder och blockerar extern trafik. Det kontrollerar sidsteg och stopp på Kungsgatan, oförändrad klocka, gatubyte, pekspakens plats, sparning efter omladdning, profilval, simulerad spak och avbrutet pektryck på isen.

Båda testserierna gick igenom i utvecklingsmiljön. Kontrollera även på fysisk mobil och handkontroll, testa att öppna kartan under gång och spela båda rollernas berättelser före lansering. Bildtider i mjukvarurenderad Chromium är inte representativa för spelhårdvara.
