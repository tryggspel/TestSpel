# Klockan 13 · Karlstad (prototyp, kapitel 1)

Ett kusligt peka-och-utforska-mysterium i ett nattligt Karlstad. Det är byggt på samma sätt som *Sutherland i regn*: stillbildsplattor i hög upplösning som får liv av WebGL.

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

För tester finns `window.K13`: `go(place)`, `use(spotId)`, `answer(text)`, `ok()`, `card()`, `state`, `reset()`.
