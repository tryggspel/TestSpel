# Klockan 13 NEXT · Kungsgatan och Den trettonde rörelsen

> Läs [aktuell status för NEXT · steg 18](STATUS.md) först. Där finns Xbox-styrning, utförda rättningar, testresultat och kvarstående arbete.

## 11.5–13 · Gator, ljud och filmisk vy

- [Bildgranskning](BILDVAL.md) av 51 D-par och 24 C-par på kontaktkartor. Fem profiler justerar övergången beroende på vad som bryter kontinuiteten. Kontrollera särskilt fasader och husknutar i rörelse. Olika byggnader i originalen kräver fortfarande bättre matchade fotografier.
- [Korsningen](./?prov=korsningen) visar gång och vägval. I Filmisk vy syns telefonen direkt och fler knappar finns under •••. Menyn nere till höger låter dig återställa alla knappar. Inställningen följer profilen.
- [Ekot](./?prov=eko) återanvänder spelarens steg efter tretton sekunder. Riktning och avstånd utgår från den sparade gatunoden. Sex platser har egna filtreringar av den befintliga vinden. Lyssna med hörlurar och jämför en vändning med rak gång.
- Nästa foto prioriteras. Förladdning av sidovägar begränsas av anslutning och minne när webbläsaren ger sådana uppgifter. Dolda flikar och stilla scener kan hoppa över bildrutor. Bildstorleken sänks inte av denna ändring.

### Kontroller

Kör varje *.test.mjs separat med Node. 114 tester godkända. presentation.cjs provar fyra fönsterstorlekar i Chromium. release-smoke.cjs kontrollerar bland annat simulerade nätfel, sparning och berättelsens båda roller. Prova även på fysisk telefon före utgivning. Kontrollera skärpa, ljudnivå, svarstid vid riktningsbyte och långvarig batteriförbrukning.

## 10 och 11 · Fotografisk kontinuitet och gång

[Prova korsningen på Tingvallagatan](./?prov=korsningen) utan sparning. Välj Realistisk med Gång i gatubilden. Jämför framåtpil och spak. Släpp spaken mitt i korsningen och backa. Klocka och plats ska ändras först när du gått hela vägen. [Prova även den tidigare sträckan](./?prov=tingvallagatan) med en granskad mellanbild.

Gång och klick delar analys i walk.js. Varje laddat gatufoto samplas i 64 × 36 en gång per bildobjekt. Ljus, färg, snö, kontrast, struktur och skillnader i tolv bildfält vägs samman med befintliga riktpunkter och jämförelser nära horisonten. Ingen avläsning av bilddata görs per gångsteg. Tillfällig färg- och kontrastkompensation försvinner vid ändlägena. Utomhusscener behåller sin befintliga ögonanpassning.

- A ger längst överlapp när flera delar av fotot pekar på samma förskjutning.
- B ger kortare överlapp vid måttlig skillnad eller känd riktpunkt.
- C använder en kort övergång utan automatisk sidoförflyttning.
- D minskar också inzoomningen. Tre manuellt flaggade direktpar undantas från vanliga klickhopp. Guidade resor och Original behåller sina regler.

Gatufotot behåller sin befintliga förskjutning medan nästa bild tonas in med eget perspektiv. Stegfasen räknas vidare över gatugränsen. Stopp, vändning och paus ska inte lägga till steg. Underlag väljs med zon, platsnamn och vädergrepp. Packad snö, djup snö, is, brygga och inomhusmiljöer använder befintliga platser. Trappa och slask är reserverade för platser som har sådana namn. Inga ytor har tolkats som is enbart utifrån bildfärg. Stadig horisont och Stabil gäller fortfarande.

[Resultat och granskningslista](KONTROLL1011.md). I webbläsaren visar K13.street.profiles aktuella bildpar under en passage. K13.street.phase och K13.street.material visar stegfas och underlag.

Kör från klockan13 med Node och Playwright. Testa med vanliga isolerade testfiler eftersom berättelsetester ändrar globala variabler.

- `node --test *.test.mjs`
- `CROSSING=1 CLICK=1 node compare.cjs` och `CROSSING=1 node compare.cjs`
- `node compare.cjs` och `MOBILE_ONLY=1 CLICK=1 NO_MID=1 node compare.cjs`
- `LONG_WALK=1 node smoke.cjs` och `node audio-smoke.cjs`

Återställningspunkt före båda ändringarna är 852e3fa. Inga nya bilder eller videor behövs.


## Perspektiv och skärpa vid gatubyten

På NEXT delar gång och klick nu bildbehandling för raka gatubyten. Original behåller sin tidigare klickövergång. I NEXT används riktpunkter efter beskärning och panorering. Vid stopp återupptas bildbytet från den synliga bilden. Den extra dimpulsen och klickets rörelseoskärpa är borttagna för dessa övergångar.

Se [bildgranskningen och prioriteringen för nya mellanbilder](BILDBYTEN.md). Återställningspunkt före ändringen är 594042e.

- `CLICK=1 node compare.cjs` provar framåtpilen på de tre sträckorna.
- `CLICK=1 MOBILE_ONLY=1 NO_MID=1 node compare.cjs` blockerar mellanbilden på Tingvallagatan och kontrollerar att spelaren ändå kommer fram.

## Fri gång och gatubyten

Välj Realistisk och Gång i gatubilden. Prova [Tingvallagatan](./?prov=tingvallagatan) utan att flytta din sparade position. Håll spaken strax utanför dödzonen. Öka farten, gå snett och vänd sedan tvärt. Jämför samma sväng med och utan halka. Håll Z för att smyga med tangentbordet.

- Spaken styr från nära noll till full fart. I Realistisk ger fullt utslag 78 procent av gångfarten i sidled och 72 procent bakåt. Löpfarten fasas in framåt. Diagonal styrning räknas som en enda riktning.
- I gatubilden följer stegen den sträcka som faktiskt tillryggalagts. Vid riktningsbyte bromsar kroppen innan den tar fart åt andra hållet. Greppet påverkar kraften vid start, sväng och stopp. Snödjupet följer underlaget i den nya bilden efter halva passagen.
- Släpp spaken mitt i ett manuellt gatubyte. Förflyttningen stannar genast. Backa tillbaka och kontrollera att plats och klocka är oförändrade. Nästa start ska vara mjuk även om reglaget bara släpptes ett ögonblick.
- Ingen handske ritas vid gång eller löpning. Gångrytmen, underlaget och spelarens fart styr kamerans rörelse. Välj Stabil för att ta bort gungningen.

Återställningspunkt före ändringen är 8d3e798. Kör även `LONG_WALK=1 node smoke.cjs` för två gatubyten med löpning, fotoläge och spak.

## Ljud i NEXT · Vem svarar?

Välj Realistisk och Adaptiv skräck i NEXT. Spela helst i stereo på normal volym. Ledtrådarna går fortfarande att läsa med ljudet avstängt. Inga mikrofoner eller nya ljudfiler används.

- Robin kan känna igen de två trycken från Skutberget i tornet. Om elden tog minnet av händerna sjunker omgivningen undan i stället. Lyssna även efter den tredje knackningen vid uppvaknandet efter natt 9.
- Ellen kan känna igen högtalarens relä efter sitt svar natt 4. Om hon teg blir det i stället en paus i finalen.
- Under natt 7–12 kan urverket ersätta ett vanligt stadsljud inom 280 kartmeter från Domkyrkan. Stanna utomhus i centrum utan automatisk vägledning och vrid vyn långsamt när kedjan sträcks. Regissören lämnar plats åt fotstegsekot och pågående händelser. Ljudet är ingen vägbeskrivning och behöver inte höras varje natt.

I `klang.mjs` beräknas riktningen från kartans kameravinkel och en uppskattad blickvinkel. Avstånd påverkar starttid, styrka och diskant. Snö, gata, bostad, stenrum och vatten har olika tidiga reflexer. Det är en förenklad stereomodell. Byggnadernas geometri har inte mätts upp. Endast tornet följer blicken under pågående ljud. Övriga motiv positioneras vid start.

`natter.mjs` väljer motiv efter roll och upptäckter. `audio.js` sänker miljön för sig så att steg, telefon och berättelsens signaler kan höras. Paus, avbrutet kort och tyst läge tonar ut pågående motiv. Tidigare schemalagda volymändringar får inte bryta tyst läge.

Kör `node klang.test.mjs`, `node audio-smoke.cjs` och `node release-smoke.cjs`. Det andra provet mäter ljudvågor i Chromium. Kontrollera även med riktiga hörlurar och telefonhögtalare före lansering. Jämför vänster och höger, växla tyst läge under en paus och hoppa över en replik innan nästa knackning.

## Nya vägar genom vintern

Se [berättelsen och de sju färderna](STORY.md#next--vägar-genom-vintern). Spela Nattportieren natt 4, 7, 9 och 10 samt Ellen natt 3, 6 och 8. Redan passerade nätter behöver inte göras om. Återställningspunkt före berättelseändringarna är 34d88f4.

## F · Prestanda och sparning

Se [lanseringsprovet](RELEASE.md) för mätvärden, återställning och mobilkrav. Öppna NEXT eller F8 och välj Prestanda och sparning.

Se [utvecklingsplanen](PLAN.md) för versionerna 6–9, reglagen, återställningspunkterna och återstående arbete.

Kör node kaj-smoke.cjs för provsträckan, dörren, nyckeln och omladdning.
Testgren från 00c6c05. Öppna NEXT eller F8 och välj en profil. Realistisk är förvald. Ändringar gäller direkt. Spara profil behåller dem efter omladdning. Original återanvänder den tidigare styrningen och kamerarörelsen med separat lagring och gemensamma felrättningar.

## E · Den trettonde rörelsen

Öppna [ekoprovet på Kungsgatan](./?prov=eko) med ljud på. Välj Realistisk, Gång i gatubilden och Adaptiv skräck i NEXT. Gå två eller tre steg med spaken eller W, släpp och lyssna. Varje steg hörs svagare tretton aktiva sekunder efter det ursprungliga steget. Pröva en kort paus mellan stegen. Provet sparar ingen spelposition.

Se på översta våningen i huset till vänster. Titta bakåt med Q när du står still på platsen. På stående mobil kan du dra vyn tills huset är helt ur bild, vänta en sekund och dra tillbaka. I provet väntar fönstret tills du har tittat bort.

I vanlig NEXT väljer regissören korta tillfällen efter exempelvis ett stopp, backning eller löpning. Ljudet kommer inte vid varje steg. I en korsning kan en väg du har valt bort två gånger ge ett avlägset motorljud när du återvänder. Om du lämnade den en tidigare natt kan du höra ett lås i den riktningen. Kartresor räknas inte som personliga vägval.

Fotoläge och menyer pausar rörelsehistoriken. Stäng av Adaptiv skräck för att tömma den. Det vanliga vädret, stadens sparade fönster, berättelsens egna ljud och tidigare vägval finns kvar.

## D · en levande stad

Öppna **[stadsprovet på Kungsgatan](./?prov=staden)** med profilen Realistisk. Stå kvar i några sekunder och titta på översta våningen till vänster. I detta prov döljs platsnamn och uppdrag vid start så att glaset syns. Använd hörlurar på normal volym. Ladda om för att upprepa. Provernas händelser och positioner sparas inte.

Prova även de tre sträckorna nedan. På Kungsgatan dämpas ett befintligt lampljus. På Tingvallagatan finns förändringen på högra fasaden. På Älvgatan sker den till vänster. Dra bilden åt sidan på smala skärmar.

I vanliga NEXT krävs ungefär 6–8 sekunder i respektive gatubild. Gå till en annan plats, kom tillbaka och dröj dig kvar igen. Första förändringen finns kvar och ytterligare ett fönster kan förändras. En ny natt räknas också. Omladdning på samma plats räknas inte. Händelserna stannar när menyer eller dialog är öppna. Profilen Original visar inte de nya fönsterljusen.

## A–C · provsträckor

Öppna en länk i NEXT och tryck Prova gång. Använd Realistisk med Gång i gatubilden. För spaken framåt eller håll W. Stanna halvvägs, backa och gå sedan hela vägen. Ladda om för att återvända till provets start. Provets position sparas inte. Profilinställningar delas med vanliga NEXT.

- [Kungsgatan](./?prov=kungsgatan) v22_25 → v25_24
- [Tingvallagatan](./?prov=tingvallagatan) v64_155 → v155_156
- [Älvgatan](./?prov=alvgatan) v142_276 → v276_277

Stadig horisont under NEXT dämpar kameran utan att ändra gångfarten. Systemets inställning för minskad rörelse ger startvärdet tills du sparar ett eget val. Jämför skyltar och fasader under gång och kontrollera spåren vid stopp och backning.

### Prova C på alla tre gator

1. Håll spaken framåt med ena tummen och dra över en fri del av bilden med den andra. På dator fungerar W och musdrag. Blicken kan flyttas inom fotots kanter, även i en paus mitt på gatan. Stående skärm ger mer plats att se åt sidan.
2. Stanna och byt håll utan att släppa blicken. Jämför stegets anslag på snö och hård mark med hörlurar. På djup snö dämpas knarret.
3. Backa i samma gatubild och panorera. Kontrollera att avtrycken följer utsnittet och att de försvinner vid kommando framåt. Berättelsens främmande spår och spår i själva fotografiet är separata.
4. Titta mot gatans bortre ände vid en fjärdedel och tre fjärdedelar av bildbytet. Där sker övertoningarna. Kontrollera särskilt närliggande skyltar och fasader som inte finns kvar i nästa fotografi.

## Prova gatubyten

1. Börja på Kungsgatan med profilen Realistisk och Gång i gatubilden påslagen. Håll W eller för spaken framåt genom två gatubilder. Prova Shift och Z.
2. Släpp när nästa vy börjar synas. Backa med S eller spaken. Klocka och sparad plats ändras först när du når nästa vy. Profil och gångläge är låsta under själva övergången.
3. Tryck P eller välj Fotoläge i NEXT för att frysa bilden utan gränssnitt. Tryck på bilden, P eller Escape för att återgå. Ljud och externa tidsstyrda händelser kan fortsätta.
4. Jämför med en automatisk resa genom att klicka på en väg när du står på en plats. Svängar, berättelsesekvenser, mellanbilder och kartresor spelas fortfarande upp automatiskt.

Återställningspunkten för 4.1 är e9ba9c7 på klockan13-next.

## Prova väder och halka

1. Välj Realistisk i NEXT och aktivera Gång i gatubilden och Halka på gator. Gå framåt på Kungsgatan. Ljusblå partier med smala reflexer markerar is.
2. Släpp W och jämför bromssträckan på snö och is. Byt riktning på is. Håll Z för säkert grepp i låg fart. Halka kan stängas av separat och sparas med profilen. Ett glid utan styrsignal utlöser inget gatubyte.
3. Spring och stanna. Andedräkten kommer tätare under återhämtningen och ångan följer vinden. Snö fastnar med tiden och avtar när du rör dig snabbt eller kommer in.
4. Lyssna med hörlurar. Vinden rör sig i stereo. Efterklangen av ett steg skiljer sig på en gata och i en park. När greppet minskar blandas skrapljud med snöknarr.

weather.mjs simulerar vindbyar och snödrev utifrån tid, kamerariktning och exponering. Isfläckarna har lägen som beräknas från gatans koordinater och visas på en förenklad markyta. De är inte manuellt utmärkta i fotografierna. Mekaniken gäller lokal gång i gatuzonen. Kartresor, isflak och andra minispel behåller sina regler. Väder och snö på kläderna är tillfälliga. Ljudet bygger på stereopanorama, fördröjda reflexer och filtrering.

## Handskar, ljus och spår

- Ingen ficklampa vid vanlig gång eller på kajen. Isflaken har ett separat ljussikte för hopp.
- Prova profilen Realistisk på Kungsgatan. Båda rollernas händer ska vara utanför bild även med Shift nedtryckt.
- Gå på en snöig gata, ta ett sidsteg och backa. Kängavtrycken följer stegen i den lokala vyn. De syns först när du backar och försvinner direkt ur synfältet när du går framåt. De finns kvar vid återbesök i upp till 90 sekunder. Högst 24 avtryck visas. Berättelsens barfotaspår är separata.
- Handmodellerna i winter.mjs finns kvar som fristående prov. Kroppsskuggan är en projicerad silhuett, anpassad till ljusdata, steg, sidoläge och höjd arm. Den visas där ljusunderlag finns i snöiga utomhusvyer. Fotspåren har en förenklad markprojektion.

## Kontroller

- Gång i gatubilden är förvald på innerstadens fotografier i katalogen inner. Testa på Kungsgatan. Gå med W, backa med S och ta sidsteg med A/D. Kombinera för diagonaler. Släpp för att bromsa. Båda spakarna för gång stöder samma riktningar.
- Håll framåt till gränsen för att fortsätta till närmaste vy. På raka gatusträckor utan automatisk berättelsesekvens kan du pausa och backa under bildbytet. Klick och piltangenter behåller de tidigare vägvalen och genvägarna.
- Stäng av Gång i gatubilden i NEXT för att få den tidigare direkta navigeringen med WASD. Den används även på platser utan gatubild. Profilen Original stänger av nätet.
- Shift springer. Håll Z för att smyga med lägre fart och tystare steg.
- Vänster spak eller pekspaken nere till vänster väljer väg och fart. Höger spak styr blicken. RT springer. Styrkorset flyttar markeringen.
- Filmer, dialog, karta, minispel och automatiska resor har egna kontroller. F8 är en inställningspanel och pausar inte berättelsen.

## Teknik och gränser

passage.mjs styr förflyttningen mellan två fotografier. Varje bildpar jämförs i tre områden längs horisonten. Två områden måste ge liknande förskjutning. För de tre provsträckorna används i första hand fasta riktpunkter när mellanbilden är med. Belysningen mäts på båda bilderna och färgkorrigeringen tonas ut vid ändpunkterna. Vid osäkerhet används gatans ordinarie riktning. Djupkartorna styr perspektivförändringen. Två motiv kan fortfarande överlappa under rörelse. Vid stopp tonar bilden över till den närmaste vyn. Bildcachen rymmer 16, 24 eller 32 poster beroende på enhet och bildstorlek. På de tre riktningarna ovan används en extra vy med förenklat djup mellan gatubilderna. Vid databesparing, ändrade motiv eller om vyn inte är tillgänglig inom 120 ms används de två vanliga bilderna. Nästa gatubild efter grannvyn förladdas när databesparing inte är aktiverad.


movement.mjs beräknar relativ fart, snömotstånd, inbromsning och kamerafjädring i delsteg på högst 1/120 sekund. controls.mjs hanterar inställningar, pekspak och analoga signaler. walk.js driver resorna och gångfasen. street.mjs bygger ett nät med 128 × 72 rutor per aktiv gatubild och projicerar punkter med samma djupvärden som WebGL använder. Djupgradienterna begränsas och ytterkanterna hålls fasta för att minska bildfel. Positionerna är relativa. Ett enda fotografi kan inte visa ytor bakom ett föremål. Det finns ingen fri 3D-kollision eller hel 3D-stad. Korta steg ändrar inte berättelsens klocka eller sparad plats. Vid omladdning står du åter i mitten av den senast sparade vyn. Stabil dämpar gångkamera och skakning. Själva bildövergångarna finns kvar.

Sparningar, säkerhetskopior, meddelanden mellan roller och inställningar använder k13next. Inga sparningar migreras automatiskt. Cacheversionerna är separata för ändrade ingångsfiler. Bara grenen klockan13-next ska användas för detta arbete.

## Test

- node echo.test.mjs testar tidsintervall, återhämtning, vägminne och blick.
- node echo-smoke.cjs spelar upp ekoprovet i Chromium. PORTRAIT=1 testar panorering med musdrag i stående format. NIGHT=1 kontrollerar ett tidigare bortval i en lokal sparning och laddar om sidan.
- node audio-smoke.cjs jämför även stegets och ekots vågformer i två separata ljudmixar.

- node city.test.mjs kontrollerar sju fall för stadsminne, väder och ljud.
- SHOT_DIR=/tmp/stad node city-smoke.cjs tar bilder före och efter på fyra platser. PORTRAIT=1 kör bara stadsprovet i stående format.
- SAVE=1 node city-smoke.cjs provar den vanliga NEXT-sparningen i en isolerad webbläsare. Nattbytet simuleras i testets sparfil.

- LONG_WALK=1 node smoke.cjs kontrollerar två gatubyten i följd, fotoläge via NEXT och fortsatt gång med spak. Använd bilder och djupkartor för v22_87, v87_200 och v200_201.

Kör från katalogen klockan13 med Node 24.

- SHOT_DIR=/tmp/gator node compare.cjs testar provlänkarna, gränssnittet på små skärmar, mellanbilder, backning, ankomst och att vanlig sparposition finns kvar. Kräver lokala bilder för provsträckorna samt Playwright och Chromium.
- node movement.test.mjs kör 49 tester av riktning, spak, bildfrekvens, kamera, gränser, triangelnät, utrustning, ljus, fotspår, vind, halka och akustik.
- node hands-smoke.cjs kontrollerar de fristående handmodellerna i WebGL vid 1280 × 590 och mäter översta synliga pixeln vid maximal pendling.
- node audio-smoke.cjs renderar stegljud i OfflineAudioContext i Chromium och jämför kanalernas energi. Samma Playwright-krav gäller som för speltestet.
- node smoke.cjs kräver Playwright och Chromium. Ange CHROME om binären ligger på annan plats än /usr/bin/chromium. Testet laddar lokala filer, använder platshållare för saknade bilder och blockerar extern trafik. Det kontrollerar väder, grepp med och utan Z, inställning av halka, vintermodellen, att lampknappen är borttagen, skuggan, fotspår, sidsteg och stopp på Kungsgatan, oförändrad klocka, gatubyte, pekspakens plats, sparning efter omladdning, profilval, simulerad spak och avbrutet pektryck på isen.

Kontrollera även på fysisk mobil och handkontroll, testa att öppna kartan under gång och spela båda rollernas berättelser före lansering. Bildtider i mjukvarurenderad Chromium är inte representativa för spelhårdvara.
