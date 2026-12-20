# Klockan 13 · Utvecklingsplan och testprotokoll

Utveckla på klockan13-next. Håll produktion, huvudgren, klockan13-lokal och originalets sparfiler orörda. Återställningspunkterna är e9ba9c7 för 4.1 och 3847906 för 5.0. Rörelse och känsla prioriteras. Jämför med stora öppna spel för att studera teknik och timing. Använd egna tillgångar.

## Det som ska bestå

- Följsam acceleration, inbromsning, väder och halka. Gång, löpning, smyg, sidsteg, backning, skarp eller stabil kamera och stöd för spak.
- Fria händer utanför bilden vid gång. Handled i linje med underarmen. Vid löpning syns högst en låg handske åt gången. Lampan har ett särskilt grepp.
- Styrbar övergång mellan gator. Inget platsbyte, framflyttad klocka eller berättelsehändelse vid avbruten passage.
- Egna kängspår ska aldrig dyka upp framför spelaren vid gång framåt. Inga upprepade stämplar när figuren står still. Avtryck ska återfinnas vid backning och gradvis fyllas med snö. Skilj dem från berättelsens främmande spår och detaljer som redan finns i fotografierna.

## 3D-provet

Öppna kaj.html från NEXT. Gå med WASD eller spak. Dra för att ändra blicken. Shift springer. L tänder lampan. Vid 3–7 meters förflyttning längs mitten av gatan öppnar E eller knappen en närbild av hamnkontoret. Escape eller Backa avbryter. Börja om återställer positionen och återspelningsminnet. Kontorets förändringar finns kvar.

Provet använder ett fotografi projicerat på uppskattade plan med WebGL, djupbuffert och modellerade pollare. Gångytan är cirka 15 × 7 meter. Kollisioner, projektion, ljud och steglängd delar rumsliga mått. Vissa detaljer är målade lager vid en beräknad position. Det är ingen uppmätt flervyrekonstruktion. Kontrollera kanter, ocklusion och nya ytor innan fler gator byggs.

## 6 · En levande stad

Kajprovet innehåller en passerande bil med strålkastare, skugga och snö, trafikljus med färgad reflex, vind i träd och skylt, snödrev, fönsterljus, gardin, dörr, taksnö, fågel, kundvagn och avlägsen buss. Lokalt minne för dörr, fönster, nyckel, brevlåda, skylt, ruta, trasig lampa, vagn och färska spår under k13next:kaj:1. Huvudspelets spår sparas per plats i arbetsminnet.

Kvar att göra är att placera händelser för fler gator, byta enkla lager mot frilagda resurser, låta fordon och vagn samverka med omgivningen fysiskt och knyta långtidsminnet till berättelsens olika nätter och roller.

## 7 · Nästa generations ljussättning

I huvudspelet finns gradvis exponering från bildens luminans, lampa och mobil. Styrkan regleras i NEXT. I kajprovet finns separata ljusvariationer, belysning från kontoret, fordon och mobil, vattenrörelse, en pöl, månljus, skuggtest från pollare och tre prov längs siktlinjen för dimma. Stabil dämpar rörelser och ljusväxlingar.

Vidareutveckla till riktiga skuggkartor, fler lokala ljuskällor, volymetriska käglor som påverkar enskilda flingor, verkliga reflektioner och mer exakt exponering när man lämnar en butik.

## 8 · Fysisk interaktion

Vid hamnkontoret kan spelaren öppna på glänt, öppna helt, stänga, backa, knacka, torka rutan, borsta skylten, öppna lådan, ta nyckeln och vända ett foto. En ritad arm använder två länkar med omvänd kinematik, rörliga fingrar och handtag. Mobil, skydd mot snö och stöd vid väggen provas separat. Fotot och arbetsytan är provisoriska.

Nästa steg är att koppla den befintliga 3D-handsken till individuella fingerleder, blick, kontaktpunkter och material. Förfina övergången till närbild, fri öppningsvinkel, faktiskt halkstöd och handrörelser som följer användarens drag.

## 9 · Intelligent skräckregissör och Den trettonde rörelsen

Regler och minne körs lokalt. NEXT har en brytare för adaptiv skräck. Upprepade blickar bakåt kan ge en gestalt framför spelaren. Löpning kan följas av extra steg, stillhet av en tänd ruta på Kungsgatan. Ficklampan kan tona bort gestalten. Återbesök på kajen visar vagnens nya läge. Ett tidigare bortvalt vägval kan styra ljudets riktning. Blick nedåt kan påverka skuggans timing.

Under aktiv utomhusgång samplas förflyttning, riktning, gångfas och steg med tidsstämpel. Efter 13 sekunder läses fördröjda prover med interpolation. Huvudspelet använder utvalda tidsfönster. På kajen är ekot lättare att prova. Gestalten och dess spegling är stiliserade projektioner. Målet är att se sig själv längre bort, höra egna steg, se skuggan fortsätta eller en spegelbild reagera sent. Minnet används lokalt och skickas inte till någon AI-tjänst.

Fortsätt med exakt översättning mellan flera gatukoordinater, spegelytor med korrekt sikt och skymning, blicktest mot själva skuggan och balansering så att överraskningar inte upprepas för ofta. Testa även långsamma enheter, fysisk telefon och handkontroll, båda roller och sparade nätter före lansering.

## Grafikreferens

Använd Higgsfield för nya bilder i den här serien. Referensen är img/inner/v22_87_m.jpg. Bevara kyligt vinterljus, varm natriumbelysning, skarpa material och tydliga svenska skyltar. Undvik inbrända snöpartiklar och gränssnittselement. Kontrollera kostnad, projektion, detaljer och kontaktpunkter före fler beställningar. Hamnkontoret genererades i 4K med Nano Banana 3, jobb ce742d40-033a-4c8d-8dbb-34c1cf134a41. Originalet är 3634 × 4544. Spelets WebP är 2047 × 2560.
