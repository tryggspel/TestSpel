# Klockan 13 · Utvecklingsplan och testprotokoll

> Läs [aktuell status för NEXT · steg 18](STATUS.md) först. Där finns Xbox-styrning, utförda rättningar, testresultat och kvarstående arbete.


Utveckla på klockan13-next. Håll produktion, huvudgren, klockan13-lokal och originalets sparfiler orörda. Återställningspunkterna är e9ba9c7 för 4.1 och 3847906 för 5.0. Rörelse och känsla prioriteras. Jämför med stora öppna spel för att studera teknik och timing. Använd egna tillgångar.

## Läs före ändringar

- [HANDOVER.md](HANDOVER.md) anger bildmetod, platsreferens och kvalitetskrav. Behåll kameravinkel, verkliga proportioner, material, skarpa detaljer och ljus när en händelse ändrar bilden.
- [STORY.md](STORY.md) anger regler för tiden, berättelsen, speglar och vägledning. [ELLEN.md](ELLEN.md) beskriver skräck genom frånvaro. [SOMMAR.md](SOMMAR.md) skiljer på den egna skuggan på snön och den formlösa gestalten.
- Granska stillbild och gång på mobil och dator innan en ny effekt tas med. Håll det enkla bildlagret avstängt om det bryter mot miljön.

## Det som ska bestå

- Följsam acceleration, inbromsning, väder och halka. Gång, löpning, smyg, sidsteg, backning, skarp eller stabil kamera och stöd för spak.
- Fria händer utanför bilden vid gång. Handled i linje med underarmen. Vid löpning syns högst en låg handske åt gången. Inga synliga händer i kajprovet. Ingen handhållen ficklampa på gatorna.
- Styrbar övergång mellan gator. Inget platsbyte, framflyttad klocka eller berättelsehändelse vid avbruten passage.
- Egna kängspår ska aldrig dyka upp framför spelaren vid gång framåt. Inga upprepade stämplar när figuren står still. Avtryck ska återfinnas vid backning och gradvis fyllas med snö. Skilj dem från berättelsens främmande spår och detaljer som redan finns i fotografierna.

## A och B · gång i fotografier

Utgångspunkt d243b8f på klockan13-next. A omfattar bildskärpa i rörelse, stående mobilvy, gångfas efter fart, Stadig horisont och spårens placering. B omfattar styrda bildbyten och tre [provsträckor](NEXT.md) med extra fotografiska vyer. Varje mellanbild finns i 2720 × 1530 och 1600 × 900. Djupet i mitten är uppskattat med en gemensam gradient.

Kontrollera skyltar, kantsten, gatlyktor och snö vid start, i båda bildbytena och vid stopp. Jämför på fysisk mobil och dator innan fler mellanbilder beställs. Om en ny vy ger dubbla konturer eller om hus byter form ska den sträckan omarbetas eller använda den vanliga övergången.

## C · rörelse och fotografisk kontinuitet

Återställningspunkt 40e280e på klockan13-next. Se provprotokollet i NEXT.md.

- C1 och C7. Matcha gatans riktning per bildpar och begränsa förändringar i färg och ljus under övertoning. Vid byte av provbilder behöver riktpunkterna i passage.mjs granskas på nytt.
- C2. Ge närliggande mark större rörelse i förhållande till avlägsna ytor. Behåll gränserna för deformation av triangelnätet.
- C3 och C4. Håll isär spak och blick. Mjuka upp tvära riktningsbyten och låt släppt spak pausa en passage direkt.
- C5. Använd uppmätt rörelse, fot, underlag, snödjup och vind för stegljud. Byt underlag halvvägs genom en manuell passage.
- C6. Prioritera nästa vy och mellanbild. Hämta sedan förväntad fortsättning och sidogator med lägre prioritet i en begränsad kö. Vid databesparing förladdas bara nästa raka vy i gångläget.
- C8. Låt spåren följa bildutsnittet och fyllas snabbare vid snödrev. Markplanet är uppskattat. Trappor och ojämn mark behöver fortsatt visuell kontroll.

Före lansering behövs test av bildtider, minne och två samtidiga fingrar på riktiga telefoner samt kontroll av varje ny bildserie. Riktpunkterna kan hålla horisonten stabil men kan inte återskapa en fasad som saknas i ett fotografi.

## D · en levande stad

Utgångspunkt 2494799 på klockan13-next. Se [stadsprovet](NEXT.md). Fyra manuellt granskade vyer får två förändringar var. När nya gatubilder ersätter originalen måste glasets koordinater och berörda mellanbilder i city.mjs kontrolleras på nytt.

- D1 och D2. Fönsterljus följer fotografiets texturkoordinater i WebGL. Det befintliga lamp- och fasadmotivet används även när ljuset dämpas. En andra förändring kan ske vid ett återbesök. Den tidigare runda glöden är borttagen.
- D3. Korta ljud från lås, förtöjning och avlägsen motor får egen stereoposition, avståndsdämpning och en tidig reflex. Placeringen bygger på plats och blick när ljudet startar.
- D4. Platsens koordinater och vindutsatthet styr lokala byar och snöns synlighet. Övergången är gradvis.
- D5. S.city lagrar nivåerna utanför nattens tillfälliga flaggor. S.cityLast och S.cityNight skiljer omladdning från ny natt eller återbesök. Båda rollerna använder sina egna sparfiler. Börja om rensar minnet.

Fortsatt granskning behövs på fysiska telefoner, vid extrema utsnitt och mellan flera riktningar runt samma hus. Endast angivna fotografier har lokalt fönsterljus. Inga nya byggnader, figurer eller fordon har lagts till.

## 3D-provet

Öppna kaj.html från NEXT. Gå med WASD eller spak. Dra för att ändra blicken. Shift springer. Vid 3–7 meters förflyttning längs mitten av gatan öppnar E eller knappen en närbild av hamnkontoret. Escape eller Backa avbryter. Börja om återställer positionen och återspelningsminnet. Kontorets förändringar finns kvar.

Provet använder ett fotografi projicerat på uppskattade plan med WebGL, djupbuffert och modellerade pollare. Gångytan är cirka 15 × 7 meter. Kollisioner, projektion, ljud och steglängd delar rumsliga mått. Vissa detaljer är målade lager vid en beräknad position. Det är ingen uppmätt flervyrekonstruktion. Kontrollera kanter, ocklusion och nya ytor innan fler gator byggs.

## 6 · En levande stad

Fotografiet bär scenen. Hamnkontoret använder en separat bild för dörr, fönster, skylt och brevlåda. Behåll lokal lagring av förändringar och fotspår. Ritade fordon, trafikljus, träd, skylt, fågel, kundvagn och taksnö har tagits ur provet. Innan sådana händelser återinförs ska perspektiv, material, belysning och ljud motsvara platsfotot och berättelsens tomma stad.

## 7 · Nästa generations ljussättning

I huvudspelet finns gradvis exponering från bildens luminans och mobilen. Styrkan regleras i NEXT. I kajprovet finns separata ljusvariationer, belysning från kontoret och mobilen, vattenrörelse, månljus och tre prov längs siktlinjen för dimma. Stabil dämpar rörelser och ljusväxlingar.

Vidareutveckla till riktiga skuggkartor, fler lokala ljuskällor, volymetriska käglor som påverkar enskilda flingor, verkliga reflektioner och mer exakt exponering när man lämnar en butik.

## 8 · Fysisk interaktion

Vid hamnkontoret kan spelaren öppna på glänt, öppna helt, stänga, backa, knacka, torka rutan, borsta skylten, öppna lådan, ta nyckeln och vända ett foto. Dörrens handtag rör sig utan någon synlig spelarhand. Mobilen kan visas utan arm. Detta gäller också vid väggen och under snöbyar.

## 9 · Intelligent skräckregissör och Den trettonde rörelsen

Etapp E utgår från e3fb746 på klockan13-next. [Prova och testa](NEXT.md). Effekterna i huvudspelet använder befintliga gatubilder och lokalt genererade ljud. Inga nya skuggor eller figurer har lagts till.

- FootfallEcho håller tretton sekunders rörelseprover i arbetsminnet. Stegen återanvänder underlag, anslag, sida, volymförhållanden och ljudprov. De samplas i spelloopen. Tidpunkten kan därför avvika med en bildruta och ljudenhetens fördröjning.
- I huvudspelet väljs en följd av minst två steg när spelaren stannar, springer eller backar. Svaret kan pågå i 4,8 sekunder. Nästa följd kan börja tidigast 39 sekunder efter den förra. Ekoprovet släpper igenom även enstaka steg.
- Spelaren måste se fönstret i minst 0,6 sekunder och sedan vända sig bort minst 0,4 sekunder. Den dolda förändringen kan ske en gång per natt i de fyra granskade vyerna när det finns en ledig förändring. Stadens vanliga händelser är separata.
- S.bypassed rymmer högst 24 bortval vid korsningar. Bara genomförda val mellan öppna gatuvägar räknas. Varje bortvald väg kan ge ljud en gång per natt. Att välja vägen rensar dess post. Ingen tidsserie eller ljudbuffert hamnar i sparningen.
- Återstående kontroller inför lansering gäller spelbalans över hela berättelsen, båda rollerna, fysisk mobil och ljudfördröjning med trådlösa hörlurar.

## Grafikreferens

Använd Higgsfield för nya bilder i den här serien. Referensen är img/inner/v22_87_m.jpg. Bevara kyligt vinterljus, varm natriumbelysning, skarpa material och tydliga svenska skyltar. Undvik inbrända snöpartiklar och gränssnittselement. Kontrollera kostnad, projektion, detaljer och kontaktpunkter före fler beställningar. Hamnkontoret levererades i 4K. Originalet är 3634 × 4544. Spelets WebP är 2047 × 2560.

## F · Stabilitet

[Lanseringsprovet](RELEASE.md) samlar prestandamål, felprov och kvarvarande manuella kontroller. Återställningspunkt före F är 1100c56.
