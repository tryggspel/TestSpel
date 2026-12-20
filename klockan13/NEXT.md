# Klockan 13 NEXT · Kungsgatan och Den trettonde rörelsen

Se [utvecklingsplanen](PLAN.md) för versionerna 6–9, reglagen, återställningspunkterna och återstående arbete.

Kör node kaj-smoke.cjs för provsträckan, dörren, nyckeln och omladdning.
Testgren från 00c6c05. Öppna NEXT eller F8 och välj en profil. Realistisk är förvald. Ändringar gäller direkt. Spara profil behåller dem efter omladdning. Original återanvänder den tidigare styrningen och kamerarörelsen med separat lagring och gemensamma felrättningar.

## Prova gatubyten

1. Börja på Kungsgatan med profilen Realistisk och Gång i gatubilden påslagen. Håll W eller för spaken framåt genom två gatubilder. Prova Shift och Z.
2. Släpp när nästa vy börjar synas. Backa med S eller spaken. Klocka och sparad plats ändras först när du når nästa vy. Profil och gångläge är låsta under själva övergången.
3. Tryck P eller välj Fotoläge i NEXT för att frysa bilden utan gränssnitt. Tryck på bilden, P eller Escape för att återgå. Ljud och externa tidsstyrda händelser kan fortsätta.
4. Jämför med en automatisk resa genom att klicka på en väg när du står på en plats. Svängar, berättelsesekvenser, mellanbilder och kartresor spelas fortfarande upp automatiskt.

Återställningspunkten för 4.1 är e9ba9c7 på klockan13-next.

## Prova väder och halka

1. Välj Realistisk i NEXT och aktivera Gång i gatubilden och Halka på gator. Gå framåt på Kungsgatan. Ljusblå partier med smala reflexer markerar is. Med L ser du reflexerna tydligare.
2. Släpp W och jämför bromssträckan på snö och is. Byt riktning på is. Håll Z för säkert grepp i låg fart. Halka kan stängas av separat och sparas med profilen. Ett glid utan styrsignal utlöser inget gatubyte.
3. Spring och stanna. Andedräkten kommer tätare under återhämtningen och ångan följer vinden. Titta på handsken när lampan är tänd. Snö fastnar med tiden och avtar när du rör dig snabbt eller kommer in.
4. Lyssna med hörlurar. Vinden rör sig i stereo. Efterklangen av ett steg skiljer sig på en gata och i en park. När greppet minskar blandas skrapljud med snöknarr.

weather.mjs simulerar vindbyar och snödrev utifrån tid, kamerariktning och exponering. Isfläckarna har lägen som beräknas från gatans koordinater och visas på en förenklad markyta. De är inte manuellt utmärkta i fotografierna. Mekaniken gäller lokal gång i gatuzonen. Kartresor, isflak och andra minispel behåller sina regler. Väder och snö på kläderna är tillfälliga. Ljudet bygger på stereopanorama, fördröjda reflexer och filtrering.

## Handskar, ljus och spår

- Tryck L, använd höger axelknapp (RB/R1) eller tryck på lampsymbolen. Sikta med musen, genom att dra över bilden eller med höger spak. I dialoger och minispel vilar utrustningen. Isflaken har kvar sin egen lampa.
- Prova profilen Realistisk på Kungsgatan. Vid gång och smyg är de fria händerna utanför bild. Vid löpning syns en lätt sluten hand åt gången kort i nederkanten. Handleden följer underarmen utan extra vridning. Med tänd lampa håller du höger hand uppe. Ellen har vinröd jacka och Nattportieren en blågrön. Stabil tar bort pendlingen medan ficklampan fortfarande går att använda.
- Gå på en snöig gata, ta ett sidsteg och backa. Kängavtrycken följer stegen i den lokala vyn. De syns först när du backar och försvinner direkt ur synfältet när du går framåt. De finns kvar vid återbesök i upp till 90 sekunder. Högst 24 avtryck visas. Berättelsens barfotaspår är separata.
- winter.mjs innehåller procedurgenererade 3D-modeller för förstapersonsvyn. Lampans ljus beräknas på gatubildens djupkarta med en mjuk ljuskägla och lokal skuggning. Skymda ytor och reflektioner utanför bilden kan inte rekonstrueras. Kroppsskuggan är en projicerad silhuett, anpassad till ljusdata, steg, sidoläge och höjd arm. Den visas där ljusunderlag finns i snöiga utomhusvyer. Fotspåren har en förenklad markprojektion.
- Utrustningen ändrar inga uppdrag, sparfiler eller föremål. Ficklampan har ingen batterigräns och startar släckt vid omladdning.

## Kontroller

- Gång i gatubilden är förvald på innerstadens fotografier i katalogen inner. Testa på Kungsgatan. Gå med W, backa med S och ta sidsteg med A/D. Kombinera för diagonaler. Släpp för att bromsa. Båda spakarna för gång stöder samma riktningar.
- Håll framåt till gränsen för att fortsätta till närmaste vy. På raka gatusträckor utan mellanbild kan du pausa och backa under bildbytet. Klick och piltangenter behåller de tidigare vägvalen och genvägarna.
- Stäng av Gång i gatubilden i NEXT för att få den tidigare direkta navigeringen med WASD. Den används även på platser utan gatubild. Profilen Original stänger av nätet.
- Shift springer. Håll Z för att smyga med lägre fart och tystare steg.
- Vänster spak eller pekspaken nere till vänster väljer väg och fart. Höger spak styr blicken. RT springer. Styrkorset flyttar markeringen.
- Filmer, dialog, karta, minispel och automatiska resor har egna kontroller. F8 är en inställningspanel och pausar inte berättelsen.

## Teknik och gränser

passage.mjs styr förflyttningen mellan två fotografier. Vid inläsning jämförs ljusmönster i en liten del av två nedskalade bilder. En tydlig träff justerar kamerans riktning något. Vid osäkerhet används gatans ordinarie riktning. Djupkartorna styr perspektivförändringen. Två motiv kan fortfarande överlappa under rörelse. Vid stopp tonar bilden över till den närmaste vyn. Bildcachen behåller högst 24 eller 32 poster beroende på bildstorlek. Nästa gatubild efter grannvyn förladdas när databesparing inte är aktiverad.


movement.mjs beräknar relativ fart, snömotstånd, inbromsning och kamerafjädring i delsteg på högst 1/120 sekund. controls.mjs hanterar inställningar, pekspak och analoga signaler. walk.js driver resorna och gångfasen. street.mjs bygger ett nät med 128 × 72 rutor per aktiv gatubild och projicerar punkter med samma djupvärden som WebGL använder. Djupgradienterna begränsas och ytterkanterna hålls fasta för att minska bildfel. Positionerna är relativa. Ett enda fotografi kan inte visa ytor bakom ett föremål. Det finns ingen fri 3D-kollision eller hel 3D-stad. Korta steg ändrar inte berättelsens klocka eller sparad plats. Vid omladdning står du åter i mitten av den senast sparade vyn. Stabil dämpar gångkamera och skakning. Själva bildövergångarna finns kvar.

Sparningar, säkerhetskopior, meddelanden mellan roller och inställningar använder k13next. Inga sparningar migreras automatiskt. Cacheversionerna är separata för ändrade ingångsfiler. Bara grenen klockan13-next ska användas för detta arbete.

## Test

- LONG_WALK=1 node smoke.cjs kontrollerar två gatubyten i följd, fotoläge via NEXT och fortsatt gång med spak. Använd bilder och djupkartor för v22_87, v87_200 och v200_201.

Kör från katalogen klockan13 med Node 24.

- node movement.test.mjs kör 27 tester av riktning, spak, bildfrekvens, kamera, gränser, triangelnät, utrustning, ljus, fotspår, vind, halka och akustik.
- node hands-smoke.cjs kontrollerar handmodellerna i WebGL vid 1280 × 590 och mäter översta synliga pixeln vid maximal pendling.
- node audio-smoke.cjs renderar stegljud i OfflineAudioContext i Chromium och jämför kanalernas energi. Samma Playwright-krav gäller som för speltestet.
- node smoke.cjs kräver Playwright och Chromium. Ange CHROME om binären ligger på annan plats än /usr/bin/chromium. Testet laddar lokala filer, använder platshållare för saknade bilder och blockerar extern trafik. Det kontrollerar väder, grepp med och utan Z, inställning av halka, vintermodellen, lampsymbolen, skuggan, fotspår, sidsteg och stopp på Kungsgatan, oförändrad klocka, gatubyte, pekspakens plats, sparning efter omladdning, profilval, simulerad spak och avbrutet pektryck på isen.

Kontrollera även på fysisk mobil och handkontroll, testa att öppna kartan under gång och spela båda rollernas berättelser före lansering. Bildtider i mjukvarurenderad Chromium är inte representativa för spelhårdvara.
