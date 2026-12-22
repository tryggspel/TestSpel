# Klockan 13 · Karlstad (prototyp, kapitel 1)

> Läs [aktuell status för NEXT · steg 18](STATUS.md) först. Där finns Xbox-styrning, utförda rättningar, testresultat och kvarstående arbete.


Ett kusligt peka-och-utforska-mysterium i ett nattligt Karlstad. Det är byggt på samma sätt som *Sutherland i regn*: stillbildsplattor i hög upplösning som får liv av WebGL.

## Gångbar natt (steg 1)
Man går genom stan som i *Sutherland i regn*: varje plats är en bild, och utgångarna (framåt, vänster, höger, bakåt) ligger där grannplatsen faktiskt syns i bilden. Mellan platserna spelas en resefilm byggd som i Sutherland: kameran går in mot stället där vägen fortsätter med äkta djup (strålgång genom djupkartan), en dimbank rullar in ur djupet och sväljer bilden, stigbilderna glider förbi och nästa plats kommer fram ur dimman, nära saker först, medan kameran fortsätter framåt och stannar där spelet tar över. Sidosteg vrider och glider, bakåt är en snabb vändning. Vägar man redan gått tar den korta varianten utan stigbilder. Motorn kräver WebGL 2.
- **32 platser:** Stora Torget, Rådhuset, Kungsgatan, Domkyrkan med västportalen, Stadshotellet, Residenset, Klarälven och västra bron, Värmlandsoperan, Västra Torggatan, Biskopsgården, Stadsbiblioteket, Sandgrund, Värmlands Museum, älvstranden, Sandgrundsparken och Sandgrundsudden.
- **Inomhus:** O’Learys (entré, bar, bowling) och Mitt i City (gång, atrium, övervåning).
- **33 vägar** med egna stigbilder åt varje håll (`paths` i `world.json`), två i rad på några långa vägar. Dörrar, Mitt i City → Residenset och Västra Torggatan–Biskopsgården saknar stigbild.
- Referensvyerna ur 3D-staden som stigbilderna gjordes från ligger i `tools/k13-ref/`.
- **Styrning:** pilarna i bilden, W A S D eller piltangenterna. Kartan i hörnet visar platserna man har sett.
- **Filer:** `walk.js` (motorn), `world.json` (platser, kamera och utgångar), `places.js` (texter, kusliga detaljer och undertexter på vägen). `game.js` är den gamla versionen med fasta platser och används inte längre.
- Stigbilderna delar en enkel djupkarta (`img/p_grad_d.jpg`).

## Berättelsen
Se `STORY.md`. Berättelsen är egen och lånar inget innehåll från Sutherland. Du vaknar i ett tomt Karlstad som låter som om det nyss var fullt av folk. Du har hamnat i mellantimmen, och någon med ditt ansikte har gått hem i ditt ställe.
- **Ekon:** ljud och undertexter från den riktiga staden, olika för varje område.
- **VMA:** viktigt meddelande till allmänheten vid varje vändpunkt. Det sprakar i en radio eller högtalare i bilden, eller så tjuter telefonen, och man måste själv lyssna.
- **Flödet:** 13 tappade telefoner med sista inlägg mellan 23:41 och 00:13.
- **Efterlysningar:** 9 affischer från vintrar då någon byttes ut, 1913 till i natt.
- **Telefonen** (knappen uppe till höger): mål, meddelanden, flödet och efterlysningarna.
- **Mitt i City** har egen musik (`mallmusic.js`): en gallerialåt som komponeras och renderas i webbläsaren, spelas baklänges genom takhögtalare med bandglapp och atriumeko och låter olika utanför glaset, i gången och i atriet. Ibland dör bandet, låten spelar framlänges för långsamt eller högtalarna ding-dongar utan att någon säger något.
- **O'Learys och Domkyrkan** har egna ljudmiljöer (`soundscapes.js`). O'Learys har sorl från ett tjugotal syntetiska röster, en hockeysändning på tv:n och bowling. Händelser: allt sorl tystnar på en gång, ett mål där mållurens ljud går baklänges, och maskinen som räknar käglorna till tretton. Domkyrkan har en orgelkoral på tretton ackord där det sista är fel, och ett 7 sekunders eko. Händelser: orgeln tappar luften, tornklockan slår tretton, och en kör som sjunker och klipps av.
- **Fler ljudmiljöer** (`soundscapes.js`):
  - **Värmlandsoperan:** en sopran som övar samma fras, och en orkester som stämmer.
  - **Stadshotellet:** en ostämd vals på flygeln i balsalen.
  - **Residenset:** en speldosa i fönstret.
  - **Älven, parken och udden:** isen som sjunger, vind och en mistlur.
  - Varje plats har egna händelser och nivåer efter var man står, och scenerna kan överlappa (valsen hörs svagt vid Residenset).
- Innehållet ligger i `lore.js`.

## Så är det byggt
- **Bilder:** 6 platser × 2 lägen (vanlig och "händelse", där något har förändrats).
  - De är genererade med fal (bildredigering) utifrån kameravyer från 3D-staden, så att byggnadernas placering stämmer.
  - Djupkartor (`*_d.jpg`) kommer från en djupmodell.
  - `img/NAME.jpg` är 3840 px för stora skärmar och `img/NAME_m.jpg` är 2048 px för mobil.
  - `?lite` tvingar fram de mindre bilderna.
- **`game.js`:** bildmotor (WebGL) med
  - djupparallax från mus, drag eller lutning,
  - drivande dimma,
  - organisk övertoning till händelsebilden,
  - glitch, lampflimmer, filmkorn och vinjett,
  - snö (som faller uppåt på Kungsgatan),
  - interaktionspunkter, textkort med skrivmaskinseffekt, svarsfält, ledtrådar och sparning i `localStorage`.
- **`story.js`:** platser, punkter, gåtkedjan, ledtrådar och viskningar. Här lägger man till nya kapitel.
- **`audio.js`:** allt ljud är syntetiskt:
  - drönare, vind och kyrkklocka (13 slag),
  - glitch, steg, port och telefonsignal,
  - viskningar.
- Kusliga slumphändelser:
  - en blixtsnabb glimt av händelsebilden innan man har löst platsen,
  - lampflimmer,
  - viskningar med text.

## Gåtkedjan (ca 10–15 min)
1. Stora Torget: gestalten försvinner. Lappen på bänken låser upp Rådhuset.
2. Rådhuset: statyn frågar hur många slag klockan slog (13). Statyn kliver ner och lämnar bronsnyckeln.
3. Domkyrkan: porten och gåtan om ansikte och visare (klocka). Porten öppnas.
4. Klarälven: speglingen visar fel. Båten driver in, och lyktan går att ta.
5. Kungsgatan: lyktan mot busskurens glas visar texten "SANDGRUND".
6. Sandgrund: telefonen frågar vilken bokstav som saknas (d). Telefonen ringer, och kapitlet slutar.

## Köra lokalt
`python3 -m http.server` i den här mappen, öppna sedan `http://localhost:8000/`.

För tester finns `window.K13`: `walk(platsId)`, `exits()`, `teleport(platsId)`, `use(spotId)`, `answer(text)`, `ok()`, `card()`, `state`, `busy`, `reset()`.
