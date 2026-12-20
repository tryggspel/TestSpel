# Klockan 13 NEXT · Movement Update 1.0

Testgren från 00c6c05. Öppna NEXT eller F8 och välj en profil. Realistisk är förvald. Ändringar gäller direkt. Spara profil behåller dem efter omladdning. Original återanvänder den tidigare styrningen och kamerarörelsen med separat lagring och gemensamma felrättningar.

## Kontroller

- W eller uppåtpil håller igång gång på sammanhängande gatunoder. Släpp för att avsluta efter den påbörjade sträckan.
- Välj A, D eller S och håll till korsningen för att byta riktning en gång. Släpp före ankomst för att ångra. W återupptar gång när du trycker igen.
- Shift springer. Håll Z för att smyga med lägre fart och tystare steg.
- Vänster spak eller pekspaken nere till vänster väljer väg och fart. Höger spak styr blicken. RT springer. Styrkorset flyttar markeringen.
- Filmer, dialog, karta, minispel och automatiska resor har egna kontroller. F8 är en inställningspanel och pausar inte berättelsen.

## Teknik och gränser

movement.mjs beräknar relativ fart, snömotstånd, inbromsning och kamerafjädring i delsteg på högst 1/120 sekund. controls.mjs hanterar inställningar, pekspak och analoga signaler. walk.js driver resorna och gångfasen. Världen använder fortfarande diskreta platser. Det finns ingen fri position mellan fotografierna. Diagonaler väljer dominerande riktning. Stabil dämpar gångkamera och skakning. Själva bildövergångarna finns kvar.

Sparningar, säkerhetskopior, meddelanden mellan roller och inställningar använder k13next. Inga sparningar migreras automatiskt. Cacheversionerna är separata för ändrade ingångsfiler. Bara grenen klockan13-next ska användas för detta arbete.

## Test

Kör från katalogen klockan13 med Node 24.

- node movement.test.mjs kör fyra tester av riktning, spak, bildfrekvens och kamera.
- node smoke.cjs kräver Playwright och Chromium. Ange CHROME om binären ligger på annan plats än /usr/bin/chromium. Testet laddar lokala filer, använder platshållare för saknade bilder och blockerar extern trafik. Det kontrollerar Kungsgatan, sparning efter omladdning, profilval, simulerad spak och avbrutet pektryck på isen.

Båda testserierna gick igenom i utvecklingsmiljön. Kontrollera även på fysisk mobil och handkontroll, testa att öppna kartan under gång och spela båda rollernas berättelser före lansering. Bildtider i mjukvarurenderad Chromium är inte representativa för spelhårdvara.
