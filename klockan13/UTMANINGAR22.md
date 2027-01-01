# 22.0 · Sex spelmoment

Öppna kartan när du står still utan aktiv rutt. Välj en övning med styrkorset och A eller tryck på den. Övningen återgår till samma plats utan att lägga tid eller resultat i berättelsen. De tre nya övningarna är Bana 13, Kulverten och Radiohuset.

| Direktval på spelets adress | Öva på |
| --- | --- |
| `?prov=nattbussen` | Kör till Skutberget. Bromsrådet tar hänsyn till fart och halka. Stanna inom 35 meter och under 0,9 m/s. En för sen inbromsning räknas som miss. |
| `?prov=farjan` | Styr från Orrholmen. Små spakutslag ger finare kursändringar. Pausen visar avstånd och antal smällar. |
| `?prov=isflaken` | Håll A, sikta, släpp. Diagonalutslag begränsas och siktet tar hänsyn till hur det egna flaket driver. Tryck A flera gånger i vattnet. |
| `?prov=bowling` | Tre slag på Bana 13. Övningsråd efter slaget. Avbruten pekgest släpper inget klot. |
| `?prov=kulverten` | Träna på ventilerna i ordning 1, 2, 3. |
| `?prov=radiohuset` | Hitta rösten, justera volymen och svara. |

## Paus

Tryck Menu på Xbox, P eller pausknappen på skärmen under aktivt spel. Vid fokusförlust pausas momentet. I paus visas styrning och råd. A fortsätter, B avslutar och Y börjar om i övning. Under körning växlar Y fortfarande helljus. Ett påbörjat sikte eller kast får laddas på nytt efter paus.

I berättelsen gäller ordinarie tid och konsekvenser. Efter en missad linjebuss eller förlust i vattnet kan du på uppdragsplatsen försöka igen, välja alternativet eller stanna. Ett avbrutet färjeförsök ger ingen ankomst. Grundstötning har kvar sin tidskostnad. Om grafiken inte kan starta finns uppdragets alternativa resa kvar. Fisket i separat inbäddad sida ingår inte i pausmenyn.

## Regressionstest

- Kör `node utmaning.test.mjs` för hållplatsgränser, bromsråd och hjälptexter.
- Kör `node genvagar.cjs` med Playwright och Chromium. Kontrollera sex kartval och sex direktstarter, paus, återgång, speltid och webblagring. `QUICK22=1 node genvagar.cjs` kör om buss och is med omstart och ett framtvingat fall under paus.
- Kör `node moment.cjs` för avbrott i bowling, kulvert och radio. Kör `TRAVEL=1 node release-smoke.cjs` för berättelsens resor med styrda slutlägen.
- Kör `node revision.mjs` med komplett bildmapp eller sökväg till bildlista. Kontrollera att alla importer använder samma modulversion.

Testerna använder simulerad kontroll och kan ersätta saknade bilder. Granska även pekgester på iPhone, fysisk Xbox-kontroll, ljud vid appbyte och hela resor utan testgenvägar före sammanslagning. Den fotografiska gångmotorn och bildmaterialet är oförändrade.
