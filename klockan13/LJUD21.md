# Karlstad i två nätter · version 20 och 21

Utvecklingsgren klockan13-ljud-samspel-21, bas 4a7c650. Ingen migrering av sparningar. [Öppna provrummet](lyssna.html) på den publicerade provadressen. Där går det att jämföra ljud och samtliga tolv svar utan att skriva i webbläsarens lagring. Valen i provrummet kan upprepas. I berättelsen får du välja en gång.

## Miljöljud

Vid Orrholmen, Mariebergsskogen, Skutberget, Stora torget, Älvgatan och Inre hamn kompletteras de enskilda händelserna med en mjuk ljudbotten. Två brusband följer olika förlopp. Kartans ljudpunkt styr avstånd, panorering och dämpning bakom lyssnaren. Vid blickbyte fortsätter samma källa spela. Under tal, eko och tornets signal dämpas miljön. Det nya lagret tystnar sista natten.

Web Audio genererar slingorna lokalt. Två åttasekunders monobuffertar i 16 kHz hålls i minne för återbesök, högst cirka 1 MiB i denna cache. Vid platsbyte tonar tidigare källa ut. Respektera profilens klassiska läge, tyst läge, kartan, filmer och inomhusmiljöer.

### Från syntes till fältinspelning

Följ [inspelningsplanen](LJUD20.md). Efter rättighetskontroll, sömlös klippning och ljudmätning, lägg in den lokala filen i snd och mappa den i recordings i vinterljud.mjs. K01 gäller Orrholmen, K02 Mariebergsskogen, K03 Skutberget, K04 torget, K07 Älvgatan och K08 Inre hamn. K05 och K06 är fortfarande reserverade för steg respektive fordon. Spelaren accepterar 2–32 sekunder. Prova nivå mot den befintliga mixen i hörlurar och telefonhögtalare. Vid hämtningsfel fortsätter syntesen. Inga godkända fältinspelningar ingår ännu.

## Ett meddelande utan avsändare

1. Spela både Robin och Ellen på samma webbadress och i samma webbläsarprofil. Gör valen vid Hopptornet, Skvaltkvarnen och Friluftsteatern. Behåll båda sparningarna.
2. Vid uppvaknandet natt 12 kan Robin möta handduken eller loppet på Skutberget. Om han valde tystnaden i teatern och båda minnena finns kvar får han i stället kartan eller skrattet från kvarnen. Ellen får två knackningar eller tystnad, beroende på hur Robin svarade i teatern.
3. Besvara meddelandet i båda rollerna innan någon vaknar natt 13 för att få tvåvägssvar. I telefonen finns ett spår av det egna svaret.
4. Vid uppvaknandet natt 13 låses motpartens svar. I finalen visas svaret om minnet finns kvar, annars det egna spåret om det finns. Förlorade minnen återställs inte. Tidsgränsens slut får ingen extra slutrad. Inga slutvillkor eller uppdrag har bytts ut.

Kopplingen läser samma sparplatser som tidigare, med reservkopia. Den sparar fördefinierade koder och valnummer. Ingen fritext importeras via den nya funktionen. Ett saknat val i den andra rollen stoppar aldrig spelet. Redan passerade uppvaknanden spelas inte om. Separata Vercel-adresser delar inte sparningar. Det finns ingen ny nätbaserad synkronisering.

## Första ändringen inför 22

Nattbussen med reservversion, isflaken och färjan har egna ljudkontexter. När fliken döljs pausas respektive aktiv ljudkontext. Vid återkomst återupptas bara ljud som funktionen själv pausat. Lyssnarna tas bort när övningen avslutas. Ändringen gäller ljud, inte tidtagningen eller reglerna för respektive utmaning. Bowling återstår.

## Kontroll från klockan13

- Kör alla 23 testfiler med `for f in *.test.mjs; do node "$f" || exit 1; done`. 178 godkända tester.
- `node release-smoke.cjs` testar nu även uppvaknande, skadad primärsparning, reservkopia, omladdat val och sluttext för båda roller. Nattprovet simulerar avklarade uppdrag. `node slutprov.cjs` testar befintliga finalfilmer.
- `node platsprov.cjs` kontrollerar ljudtryck relativt digital fullskala, panorering, byte av blick, tyst läge och sista nattens tystnad i OfflineAudioContext. Högsta topp i isolerade nya bakgrunder låg mellan −34 och −27 dBFS vid test med full närhet.
- `node lyssna.cjs`, `node pekspak.cjs`, `node provrum.cjs` och `node genvagar.cjs` testar mobilvyn, sparningar, tidigare provrum och övningar via simulerad handkontroll. Fysisk iPhone, Xbox och slutlig lyssning i Karlstad återstår.
