# Klockan 13 · Del 2 · Sommaren

*Det är varmt som i helvetet, men du fryser i själen.*
*Solen gör ont. Ibland bländar den din själ.*

Det här dokumentet har två delar. Först rörelsen: vad de stora spelen gör, vad vi har, vad som byggdes nu och vad som står på tur. Sedan sommaren: regler, mekanik, tretton dagar och färdig text till de viktigaste scenerna.

---

## Del A · Rörelsen

### Vad de stora spelen gör (och varför det känns)

| Knep | Var det syns | Varför det fungerar |
| --- | --- | --- |
| Tyngd: kroppen startar och stannar med en liten fördröjning | Red Dead Redemption 2 | Man känner en kropp, inte en kamera på hjul |
| Steg, gung och ljud i samma takt | GTA, Red Dead | Örat bekräftar det ögat ser |
| Sikta/luta sig in: bilden zoomar, världen dämpas | Red Dead (fokus), The Last of Us (lyssna) | Spelaren väljer själv att titta närmare, och blir därmed sårbar |
| Farten kostar något | Silent Hill 2, Amnesia, Alien Isolation | Att springa är ett beslut, inte en standard |
| Kameran som ibland tar över en sekund | Silent Hill, Resident Evil | Spelet visar att det vet var du är |
| Flygningen mellan platser är ett eget ögonblick | GTA V (bytet mellan figurer) | Väntan blir upplevelse i stället för laddning |
| Vila har ett innehåll | Red Dead (lägret), Death Stranding | Att stå still ska också vara spel |

### Vad vi redan hade
Gången i takt med fotsteg och underlag, handkamerans andning, äkta djup i bilderna, flygningen över kartan med två ryck upp och två ner, gatusteg före flygningen, glimtar längs resan.

### Det som byggdes nu (ligger i `walk.js` och `pad.js`)

1. **Blicken.** Håll höger musknapp (eller C, vänster avtryckare, eller ett finger stilla på mobilen) så lutar du dig in i bilden. Musen, höger spak eller fingret styr vart du tittar, och djupet i bilden förstärks så att husen glider förbi varandra. Mushjulet kisar utan att hålla något. Det här är första gången spelaren kan se sig om på en 16:9-skärm; förut fanns ingen yta att panorera i.
2. **Den som stirrar för länge.** Håller du blicken ut i natten i mer än sju sekunder, från natt 2, andas någon bakom dig och blicken släpper. En gång per natt. Ingen text.
3. **Språnget.** Håll Skift (höger avtryckare), eller tryck igen medan du går, så springer du: stegen kommer halvannan gång så fort, gunget blir tyngre, fotstegen tätare.
4. **Tyngden.** När du stannar sjunker kroppen ihop ett ögonblick och rätar upp sig. Mer efter ett språng.
5. **Andedräkten.** Ute i kylan stiger en tunn ånga framför dig när du står still. Efter ett språng kommer den tätt, och du hör dig själv flämta.

### Byggt i andra omgången
6. **Blicken bakåt.** Håll Q (vänster axelknapp): ett kast över axeln till bilden åt andra hållet, tillbaka när du släpper. Från natt 4 hörs ibland ett enda steg bakom dig när du vänder dig fram igen, en gång per natt.
7. **Ljudet har riktning.** Avvägarnas och gatans händelser, och skriken i natten, kommer från vänster eller höger. Vänder du blicken dit ett skrik kom ifrån tystnar det tvärt.
8. **Språnget kostar.** Den som har sprungit tre steg en natt möter avvägarnas ekon redan efter ett steg fel i stället för tre, och efter sex språngsteg kan två ekon komma samma natt. Hjärtat hörs när du stannar.
9. **Flygningen lever.** Lyktorna slocknar där du har flugit förbi, så att ett spår av mörker följer dig. Håll blicken (C, höger musknapp, vänster avtryckare) för att bromsa över staden.
10. **Ultrabred skärm.** På 21:9 fyller bilden hela bredden, och musen uppåt och nedåt flyttar blicken över den del av bilden som annars skärs bort.

### Nästa steg för rörelsen

| Vad | Kräver nya bilder? | Kommentar |
| --- | --- | --- |
| **Blicken bakåt på mobilen** | Nej | Saknar gest i dag (Q och axelknapp finns) |
| **Knappruta första gången** och inställningsblad | Nej | Annars hittar ingen blicken, språnget och kastet bakåt |
| **Egen skugga** (se sommaren) | Nej, ritas ovanpå bilden | Sommarens bärande rörelse |
| **Vada och sjunka** (se sommaren) | Nej | Kameran och ljudet gör jobbet |
| **Cykeln** (se sommaren) | Nej | Ersätter flygningen på korta sträckor |

### Dator och Steam
- **Styrning:** mus + tangentbord och handkontroll är nu fullständiga (gå, springa, blicka, karta, telefon). Det som saknas är en ruta som visar knapparna första gången, och ett inställningsblad (ljud, skakning av/på, textstorlek).
- **Paketering:** spelet är en webbsida. Till Steam lindas det in i ett skal (Electron eller Tauri) med Steamworks för sparning i molnet och prestationer. Mobilen fortsätter som webb, samma kod.
- **Steam Deck:** 1280×800, handkontroll. Fungerar redan i princip; behöver provas på riktig maskin.
- **Prestationer som följer berättelsen:** varje eko av de försvunna, varje slut, "Vände dig aldrig om", "Sprang aldrig".

---

## Del B · Sommaren

### Premissen
I vintras hölls det trettonde slaget tillbaka. Det försvann inte. En timme som inte får slå på natten slår på dagen.

**Midsommardagen, klockan tolv. Fåglarna tystnar, alla på en gång. Tolv slag. Ett trettonde.** Mellan 12.00 och 13.00 står solen stilla i zenit över Karlstad. Det är den timmen spelet utspelar sig i, tretton dagar i rad. Titeln blir för första gången bokstavlig: klockan är 13.

Allt som timmen har tagit sedan 1913 läcker nu tillbaka, men bara som ljud. Badplatserna är tomma. Handdukarna ligger kvar. Och över vattnet hörs skratt, plask, en mamma som ropar att maten är klar. **Timmen måste vara lika lång som förut: för varje eko som kommer ut går något levande in.** Först fåglarna. Sedan skuggorna. Sedan människorna, en badplats i taget.

Karlstads symbol är en glad sol. Den sitter på varje skylt, varje buss, varje brunnslock. I sommar slutar den vara glad.

### Sommarens regler (utöver vinterns nio)
1. Varje dag är samma timme, 12.00 till 13.00. Klockan går bara när du går.
2. **Solen rör sig inte.** Skuggorna är korta och hårda och ligger likadant hela timmen. Det som har fel skugga hör inte hit.
3. **Skräcken är frånvaro.** Ingen figur, inget ansikte, inget som hoppar fram. Tomma platser som låter fulla.
4. **Ljudet tystnar när du tittar.** Ekona hörs bara i ögonvrån. Riktar du blicken mot dem blir det knäpptyst. (Blicken från Del A är alltså sommarens viktigaste verktyg, och dess fälla.)
5. **Himlen är aldrig tröst.** Helt blå, utan ett moln, utan en fågel, utan flygplan. Ju längre du tittar upp, desto högre ringer det i öronen.
6. Inga namn på de försvunna. Aldrig "hen". Högst tre textslag. Texten påstår aldrig något bilden inte visar.

### Sommarens rörelse

**Värmen.** Solen är en motståndare. Varje steg i sol blekar bilden lite (vitare, hårdare kontrast, luften dallrar), stegen blir tyngre och långsammare, ljudet tunnas ut till en hög ton. I skugga går det över. Den som stannar för länge i solen får solsting: allt blir vitt, du vaknar i skuggan där dagen började och en anteckning är borta ur telefonen (vinterns glömska, med ny orsak). Värmen stiger bara när du lämnar färdriktningen eller dröjer dig kvar; den som följer den blå pilen klarar sig. Det är sommarens version av avvägarna.

**Skuggan.** Du har en egen skugga, ritad ovanpå bilden, som går i takt med dina steg. Det är den du ska hålla ögonen på:
- Dag 1–3 är den som den ska.
- Dag 4 stannar den en halv sekund efter dig.
- Dag 6 är den borta. Det är mitt på dagen, så det tar en stund att märka.
- Dag 8 faller den mot solen.
- Dag 10 är den två.
- Dag 12 går den före dig, åt det håll du inte har valt än.

**Vada.** Vid varje badplats kan du gå ut i vattnet. Kameran sjunker steg för steg, ljudet från land försvinner, värmen släpper. Under ytan (håll in knappen, som att hålla andan) hörs ekona tydligt för första gången: där nere är stranden full. Du kan bara hålla andan en viss tid. Ju längre du stannar, desto mer hör du, och desto fler röster säger ditt namn.

**Cykeln.** En lånecykel med solen på ramen. Korta resor går längs marken i stället för genom luften: lågt, jämnt, ingen gung, bara vinden och kedjan. Värmen stiger inte när du cyklar. Men kedjan låter som urverket i tornet.

**Flygningen.** Långa resor lyfter som förut, men nu upp i det blå. Kartan under dig är blekt av ljus och har inga skuggor. För varje dag är solen lite större i bildens överkant.

**Att stå still.** I vintras var stillheten trygg. Nu är den farlig i sol och nödvändig i skugga. Varje skugga är en liten rastplats med ett eget ljud: en läskburk som öppnas, en radio långt borta, någon som bläddrar i en tidning på bänken bredvid. Bänken är tom.

### Tretton dagar

Varje dag har en plats som töms, ett eko, och en sak som saknas. Platserna väljs så att sommaren går till andra delar av staden än vintern: vatten, parker, bad. (Namnen ska kontrolleras mot kartan innan bygget.)

| Dag | Plats | Det som saknas | Ekot |
| --- | --- | --- | --- |
| 1 | Stora torget, midsommardagen | Fåglarna | Tretton slag mitt på dagen |
| 2 | Sandgrundsudden | Människorna på gräset | Skratt över vattnet |
| 3 | Stadsträdgården | Bina. Blommorna står raka, ingenting surrar | En kaffekopp som ställs ner |
| 4 | Orrholmens badplats | Din skuggas takt | Ett barn som räknar inför ett hopp |
| 5 | Klarälven, badbryggan | Strömmen. Älven står still | Någon simmar, jämna tag, kommer aldrig fram |
| 6 | Mariebergsskogen | Din skugga | Lekparken: gungor som gnisslar, en i taget |
| 7 | Sundstabadet, utebassängen | Vattnets ljud | En visselpipa. Alla plask slutar samtidigt |
| 8 | Inre hamnen | Måsarna, och skuggornas riktning | Glassbilens melodi, för långsamt |
| 9 | Kroppkärrssjön | Vinden. Vassen står som målad | Ett rop: "Kom upp nu, du är alldeles blå" |
| 10 | Värmeverket | Tystnaden. Det går för fullt, mitt i juli | Din pappas röst, som räknar baklänges |
| 11 | Skutbergets badplats | Horisonten. Vänern och himlen har samma blå | Hundra badande, och ingen |
| 12 | Hemma, balkongen | Ellens skugga | Din egen röst, från vattnet |
| 13 | Bomstadbadet, långgrunt ut i Vänern | Allt utom solen | Det trettonde slaget, under ytan |

### Manus: de bärande scenerna

Bildbeskrivningen står först i varje scen, så att text och bild görs för varandra.

**Öppningen · Stora torget**
*Bild: torget i hårt middagsljus, tomma uteserveringar med glas kvar på borden, blekt himmel utan moln, korta svarta skuggor rakt under allt. Inga människor.*

> Midsommardagen. Klockan tolv. Det är så varmt att asfalten luktar.
>
> `<!--ljud:tystnad-->` Fåglarna tystnar. Inte en i taget. Alla, mitt i en ton, som om någon drog ur en sladd.
>
> Domkyrkan slår tolv. Sedan en gång till. Glasen på borden står kvar. De som drack ur dem gör det inte.

**Dag 2 · Sandgrundsudden**
*Bild: gräsudden vid älven, filtar och handdukar utbredda, en kylväska med locket uppe, en uppslagen bok med sidorna nedåt. Vattnet blankt. Ingen där.*

> Filtarna ligger kvar. En bok, uppslagen med ryggen mot himlen. Kylväskan står öppen och isen i den har inte smält.
>
> `<!--ljud:bad-->` Ute över vattnet skrattar någon. Flera. Det plaskar, någon tjuter av köld, någon ropar att det är varmt när man väl är i.
>
> Du tittar dit. `<!--ljud:tystnad-->` Vattnet ligger blankt. Inte en ring.

**Dag 4 · Orrholmens badplats**
*Bild: en badbrygga med hopptorn, en ensam handduk över räcket, vattnet mörkt under bryggan.*

> En barnröst, uppe på hopptornet: *"Jag hoppar på tre. Ett. Två."*
>
> Det blir aldrig tre. Du väntar. Det plaskar inte.
>
> `<!--fx:skugga-->` Du går därifrån. Din skugga står kvar en halv sekund, som om den väntade på hoppet.

**Dag 5 · Klarälven**
*Bild: älven sedd från en brygga, löv och pollen ligger stilla på ytan, inga virvlar.*

> Älven står still. Ett löv ligger mitt i strömfåran och har legat där sedan du kom.
>
> `<!--ljud:sim-->` Någon simmar. Jämna, lugna tag, andning på vart tredje. Det kommer från mitten av älven och rör sig mot bryggan.
>
> Det har rört sig mot bryggan i tio minuter. Det är lika långt bort.

**Dag 6 · Mariebergsskogen**
*Bild: lekparken i hård sol, gungor som hänger rakt ner, sand, klätterställning. Allt har skugga. Fotografens plats har ingen.*

> Gungorna hänger rakt ner. Sanden är varm ända upp genom skorna.
>
> `<!--ljud:gunga-->` En gunga gnisslar, sedan nästa, sedan nästa, i tur och ordning bort längs raden. Ingen av dem rör sig.
>
> Allt här har en skugga. Gungorna. Staketet. Papperskorgen. Du tittar ner framför dina egna fötter.

**Dag 7 · Sundstabadet**
*Bild: utebassäng, blankt turkost vatten, simlinor, en rad solstolar med handdukar, en badvaktsstol, tom.*

> Bassängen ligger blank som glas. Vid kanten står tofflor, par vid par, med tårna mot vattnet.
>
> `<!--ljud:bad-->` Det är fullt här. Du hör det: plask, rop, någon som springer på våt klinker fast det är förbjudet.
>
> `<!--ljud:vissla-->` En visselpipa. Allt tystnar på samma gång. I tystnaden säger en vuxen röst, vänligt: *"Nu räknar vi in alla."*

**Dag 8 · Inre hamnen**
*Bild: kajen, förtöjda båtar, en glasskiosk med luckan öppen, skuggorna av master och stolpar faller åt fel håll, mot solen.*

> `<!--ljud:glassbil-->` Glassbilens melodi, någonstans bakom magasinen. Den går för långsamt, som en speldosa som håller på att stanna.
>
> Du ställer dig i skuggan av en mast för att slippa solen. Det blir inte svalare.
>
> Det tar en stund att förstå varför. Skuggan faller mot solen.

**Dag 9 · Kroppkärrssjön**
*Bild: en liten sjö med vass, en brygga, en badring som ligger alldeles stilla mitt i vattnet.*

> Vassen står som målad. Inte ett strå rör sig. Badringen mitt i sjön ligger där den ligger.
>
> En kvinnoröst från stranden, den där tonen som ska låta glad: *"Kom upp nu. Du är alldeles blå om läpparna."*
>
> Ingen svarar. Hon ropar igen, exakt likadant. Och igen. Hon har ropat det sedan 1958.

**Dag 10 · Värmeverket**
*Bild: Värmeverket i middagssol, skorstenen mot blå himmel, luften dallrar ovanför den. Ingen rök.*

> Det är trettiotvå grader och Värmeverket går för fullt. Du känner det i marken innan du hör det.
>
> Ingen rök. Bara luften ovanför skorstenen, som dallrar och stiger. Det är inte värme det eldar med längre.
>
> `<!--ljud:viskning-->` Inifrån, genom plåten, räknar någon baklänges. Du känner igen rösten. Han har kommit till fyra.

**Dag 11 · Skutberget**
*Bild: klippor och sandstrand mot Vänern, vattnet och himlen i exakt samma blå, ingen synlig horisont. Hundratals handdukar. Inga människor.*

> Det finns ingen horisont. Vänern och himlen har samma färg, och någonstans där ute slutar den ena och börjar den andra.
>
> `<!--ljud:bad-->` Stranden är full. Hundra röster, tvåhundra. En boll som studsar. En radio med fotboll.
>
> `<!--fx:vitt-->` Du blundar mot solen ett ögonblick. När du öppnar ögonen har alla röster vänt sig mot dig. De säger ingenting. Du hör att de har vänt sig.

**Dag 12 · Hemma**
*Bild: balkongen, två stolar, ett glas saft med is, Ellens solhatt på räcket. En stol kastar skugga. Den andra inte.*

> Ellen sitter på balkongen. Du hör isen klirra i hennes glas genom den öppna dörren.
>
> Två stolar. Den ena har en skugga under sig, skarp och svart. Den andra står på ljust golv.
>
> *"Robin"*, säger hon utan att vända sig om. *"Jag hör dig från vattnet. Varför hör jag dig från vattnet?"*

**Dag 13 · Bomstadbadet**
*Bild: långgrund strand, vattnet går till anklarna långt ut, solen rakt ovanför och för stor, allt blekt nästan till vitt.*

> Det är långgrunt. Du går och går och vattnet når dig till knäna. Bakom dig finns ingen strand längre, bara ljus.
>
> `<!--ljud:slag-->` Tolv slag kommer genom vattnet, underifrån, som om tornet stod på botten.
>
> Alla röster du har hört i sommar håller andan samtidigt. De väntar på samma sak som du.

### Sluten
Regeln från vintern står kvar: inget slut där Robin offrar någon annan.

- **Hålla timmen tillsammans.** Robin och Ellen går ut i vattnet båda två och håller emot slaget, som med kedjan i tornet. Timmen stängs. Ekona tystnar. Priset: varje dag klockan tolv står de stilla en minut, resten av livet, och hör stranden. Fåglarna kommer tillbaka. Kräver att Ellens skugga räddades dag 12.
- **Gå in.** Robin går under ytan ensam. Stranden fylls med folk igen, som om inget hänt. På en handduk ligger en telefon som ingen känner igen.
- **Vänta.** Slaget kommer. Solen går aldrig ner över Karlstad. Det är vackert väder. Det är alltid vackert väder.

### Sommarens avvägar (utanför färdriktningen)
Samma motor som vinterns ekon, nya händelser. Allt är ljud och ljus.
- **Vattenspridaren.** En spridare tickar runt på en gräsmatta. Du känner dropparna på armen. Gräset är torrt och gult.
- **Grillen.** Det luktar tändvätska och grillat från en innergård. Sedan luktar det hår.
- **Ropet.** Någon ropar in sina barn till maten. Tre namn. Sedan ett fjärde, tvekande, som hon inte riktigt minns.
- **Cykeln.** En cykelklocka plingar bakom dig, artigt. Du kliver åt sidan. Ingenting passerar. Luften som far förbi är kall.
- **Solstolen.** En solstol knarrar när någon lägger sig till rätta. Du står i dess skugga. Det finns ingen solstol.
- **Brunnslocket.** Solen på brunnslocket under dina fötter är för varm att stå på. Den ler fortfarande.

### Ljudet (det viktigaste arbetet i sommaren)
Tre lager som aldrig får blandas ihop:
1. **Det som saknas:** ingen fågel, ingen vind, ingen trafik. En hög, tunn ton som stiger med värmen.
2. **Det som är kvar:** en flaggstångslina som slår, en kylskåpskompressor genom ett öppet fönster, Värmeverket.
3. **Ekona:** badljud, röster, skratt. Alltid lite för långt bort, alltid ur ögonvrån, tystnar vid blick.

### Bilderna
Sommaren behöver egna bilder, men de behöver inte ritas om från början. Vinterns bilder görs om till sommar genom redigering som behåller formen (samma metod som grafiklyftet). Sex provbilder finns redan i `img/sommar`. Stil enligt tidigare beslut: vitglödgat, blekt ljus, hårda korta skuggor, dallrande luft, ingen blixt, inget brunt och murrigt. Badplatserna är nya motiv (cirka 13 platser, 2–4 bilder var).

### Byggordning
1. Värmen och den egna skuggan som motor (går att prova på de sex provbilderna).
2. Sommarens ljudbild och regeln "tystnar vid blick".
3. Dag 1–3 som spelbart prov.
4. Vada och hålla andan.
5. Sommarbilder till resten, sedan dag 4–13.
6. Cykeln och den blå flygningen.

---

## Tillägg: byggt efter manuset (vintern)
- **Egen skugga** finns nu i vintern: den faller framför dig i snön när du går, stannar en halv sekund efter dig från natt 4, och kan få sällskap av en till från natt 8.
- **Djup snö** vid älven och i parkerna: tyngre och långsammare steg, kameran lägre. Sommarens vadande bygger på samma kod.
- **Cykeln** går på en vald väg (knappen Cykla eller B). I sommaren blir den lånecykeln med solen på ramen.
- **Nattlinje 6** (`buss.js`) är den nya rörelsen: totalt mörker och fotografiska hinder ur spelets egna bilder. Sommarens motsvarighet bör vara samma färd i bländande ljus, där det som står på vägen inte syns förrän det kastar skugga.
- **Gestalten** är en formlös skugga. I sommaren, där allt är ljust, är det den som blir den enda skuggan som faller åt fel håll.
- Ellens nya manus står i `ELLEN.md`.

---

## Byggt: etapp 1 (16 december 2026)
Sommaren spelas med `?sommar`. Den har en egen sparplats (`klockan13:sommar:1`) och rör inte vintern.

- **Rollen** ligger i `sommar.js`, byggd som Ellens sida: dag 1 på Stora Torget (bänken, busskuren, Rådhusets klocka), kallstart, de tolv slagen i hårda klipp på sommarbilder, och slutskärm med Sandgrundsudden som krok. Klockan visar 12.00–13.00, och dagen slutar när klockan slår ett.
- **Bilderna** ligger i `img/sommar` (3840 och `_m`), redigerade ur vinterbilderna så att formen är kvar. Djupkartorna är vinterns. Listan över klara bilder finns i `sommar-bilder.js`. Platser utan sommarbild finns inte i sommaren, och stigbilder och nattbilder används inte. I första omgången gjordes alla utomhusplatser inom fem steg från torget (102 bilder).
- **Värmen** (`heat` i `walk.js`): steg mot den blå pilen värmer lite, steg bort från den mycket, och att stå i solen värmer efter fem sekunder. Skuggan svalkar. Bilden bleks och luften dallrar (shadern: `heat`), stegen blir tyngre och den höga tonen stiger (`audio.js`, `summer`/`heat` i `setBed`). Vid full värme kommer solstinget: allt blir vitt, du står på torget igen, och en anteckning är borta.
- **Skuggorna att gå in i** hittas i bilden själv: den största svarta fläcken i bildens nedre halva blir punkten *Skuggan*. Den lyser när det är varmt.
- **Den egna skuggan** (`drawSunShadow`) är kort och hård, och bara huvudet når in i bildkanten. Den syns bara i sol. Dag 4 dröjer den, dag 6 är den borta, dag 8 faller den lång, dag 10 är den två och dag 12 går den före dig. Med `?sommar&dag=N` går det att prova en dag utan att spelet ändras.
- **Avstängt i sommaren:** snö, andedräkt, djupsnö, Gestalten, de som går i staden, viskningar, vinterns rörliga ytor, kapitelfilmerna och vinterns VMA, flöde och efterlysningar.
- **Provskript** (i sessionens scratchpad): `sommartest.mjs` spelar dag 1, `skuggtest.mjs` provar skuggans dagar och solstinget, och `skuggplats.mjs` räknar skuggpunkterna.

**Nästa etapp** enligt byggordningen: sommarens ljudbild och regeln "tystnar vid blick", och sedan dag 2–3 (Sandgrundsudden, Stadsträdgården) med nya platser.

### Nya platser (användarens krav 2026-12-16)
Sommaren ska ha **nya spelplatser**, inte bara vinterns platser i sommarljus. Gatorna runt torget är provbanan för värmen och skuggan. Bildbudgeten går från och med nu till nya motiv.
- **Kroppkärrssjön** (dag 2) är den första: stigen, badbryggan och vassen, plus avslöjandebilden där handduken är borta och en stege har kommit till. Platserna definieras i `PLACES` och vägarna dit i `LINKS` i `sommar.js` (cykel från torget). Bilderna gjordes som nya motiv med provbilden som stilankare, och djupkartorna lokalt (`tools/k13/steg2-prov/depth.mjs`).
- Dagarna som i manuset ligger på vinterplatser (Sandgrundsudden, Klarälven, Värmeverket, hemma) bör bytas mot nya platser när de byggs.
- **Dag 3–5 byggda** på tre nya platser, var och en med tre bilder och ett avslöjande: **Orrholmens badplats** (stranden, bryggan, hopptornet: barnet räknar till två, och ringarna kommer ändå), **Mariebergsskogen** (parkskogen, lekplatsen, gungorna: en gunga hänger kvar i luften medan dess skugga hänger rakt ner) och **Skutberget** (tallskogen, klipporna, stranden: hundra handdukar får fuktiga avtryck av kroppar). Från torget går fyra vägar ut (cykel, och buss till Skutberget), och var och en öppnar sin dag. `SUMMER_DAYS=5`, och slutskärmen pekar mot dag 6 på Sundstabadet.
- **Skriken från vintern** finns i sommaren: utomhus, högst ett om dagen (två från dag 6), från ett håll, och de tystnar om du vänder blicken dit.
- Provskript: `dag35test.mjs` (dag 3–5 i följd) och `skriktest.mjs`.
- **Dag 6–8 byggda** på tre nya platser: **Sundstabadet** (entrén, bassängen, kanten: en visselpipa, en röst räknar in alla och kommer till tjugoåtta, och blöta barnfotspår ställer upp sig i rad), **Inre hamnen** (kajen med den smälta glassen, gästbryggan, träbåten med den varma termosen: båtarna förlorar sina spegelbilder) och **Alster** (midsommarängen, det dukade bordet utan en enda geting, stången: gräset trampas ner i en ring av en dans som inte syns). Dag 6–7 har du ingen skugga, och dag 8 faller den lång. Tre nya vägar från torget (högra kanten). `SUMMER_DAYS=8`, och slutskärmen pekar mot dag 9 i Klarälvens delta. Badvaktens visselpipa är ett eget ljud (`pipa` i `audio.js`).
- Provskript: `dag68test.mjs` (dag 6–8 i följd) och `vintertest.mjs` (vintern och Ellen startar och går som förut).
- **Omgjort efter tillbakarullningen (16 dec):** värmen bleker inte längre fotot. Dallringen finns bara vid horisonten över 45 % värme, och värmen märks i övrigt i ljud, hjärta och steg. Den synliga solskuggan är avstängd (regeln: inget ritat ovanpå fotot), men `?solskugga` visar den för prov. Skuggans berättelse bärs av ljud och text. Regeln gäller absolut: knivskarpt som vintern, dystert trots strålande väder.
