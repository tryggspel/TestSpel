# Klockan 13 · överlämning

Skriven 2 december 2026 när arbetet flyttades till en lokal session. Grenen `claude/stoic-tesla-59znyc` är låst efter den här committen. Fortsätt på en ny gren.

## Läget nu
- **Spelbart:** kapitel 1 är spelbart på **https://karlstad-klockan13.vercel.app**.
  - Vercel-projekt `karlstad-klockan13`: `prj_ZxYWjkmMHTk9B1g4GxGvK7PbTP3x`, team `team_R8VGNJRdhhNZtekaQs1aoVVp`.
  - Rotmapp `klockan13`.
  - Produktionsdeploy görs med `create_deployment` (gitSource: tryggspel/TestSpel, grenen, commit-SHA).
- **Platser:** 32 platser. Centrum, Residenset, Värmlandsoperan, Domkyrkan, Klarälven och bron, Biblioteket, Sandgrund, museet och Sandgrundsudden, samt O'Learys (entré, bar, bowling) och Mitt i City (gång, atrium, övervåning) inomhus.
- **Motor:** `walk.js`. WebGL2 som i Sutherland: strålgång genom djupkartan (äkta inåkning), en dimbank som kommer ur djupet, fokusdragning och dimma i kanterna.
  - Ett steg går till så här: in i bilden (högst 1,14×), stigbilder, nästa plats ur dimman.
  - Sidosteg vrider. Bakåt är en snabb vändning.
  - Vägar man redan gått tar den korta varianten.
- **Berättelse:** egen, *Bortbytingen*. Se `STORY.md`. Innehållet ligger i `lore.js`:
  - VMA-meddelanden i radioapparater och högtalare i bilderna,
  - 13 inlägg i flödet,
  - 9 efterlysningar,
  - ekon,
  - målrad och telefonpanel.
- **Gåtkedjan:** `story.js`. Platstexter och kusliga detaljer: `places.js`.
- **Ljud** (allt syntetiskt, renderas i webbläsaren):
  - `audio.js`: grund, ekon och händelseljud.
  - `mallmusic.js`: baklänges gallerimusik i Mitt i City.
  - `soundscapes.js`: O'Learys, Domkyrkans orgel, Operan, Stadshotellets flygel, Residensets speldosa samt is, vind och mistlur vid älven och udden.
  - Ljudprov ligger i `tools/k13/ljudprov/`.
- **Mobil:** liggande iPhone respekterar säkra marginaler. Pilar som hamnar på varandra flyttas isär på skärmen.

## Klart
- 26 nya platsbilder i 4K med djupkartor.
- 6 återanvända platser från den statiska kapitel 1-versionen, med händelsebilder (`*_b`).
- 62 stigbilder:
  - 30 framåt,
  - 32 nya: egna bilder för vägen tillbaka, och en andra bild på långa vägar (`p_a_b_2`).
- `world.json` har `paths` per riktning.
- En genomspelning (alla 32 platser, gåtkedjan, alla VMA i ordning) passerar med testskriptet `tools/k13/scripts/test-t2.mjs`.

## Återstår
1. ~~**De 16 sista stigbilderna från steg 1.**~~ **Klart 2026-12-02** (lokal session, gren `klockan13-lokal`): genererade, kodade, `paths` ombyggda (16 vägar fick `_2`), `walk.js?v=11`, `world.json?v=6`. Lokal server utan Python: `node tools/k13/scripts/serve.mjs` (port 8813). Färdiga anrop fanns i `tools/k13/prompts/kvar-16-stigbilder.json`.
   - Referenserna hämtas från `raw.githubusercontent.com/.../751dc44.../tools/k13-ref/`, och den commiten finns på GitHub.
   - Efter genereringen: koda bilderna (se *Bildmetoden*) och lägg dem i `klockan13/img/`.
   - Bygg sedan om `paths` i `world.json` med samma regel: `p_<från>_<till>` och `p_<från>_<till>_2` om filen finns.
   - Höj `?v=` i `walk.js`/`index.html`.
2. **Telefonkiosk.** Användaren vill ha en riktig gammal telefonkiosk i bilderna. Den finns inte än. Den görs som en redigering av en platsbild, och sedan läggs den in i `RINGERS` i `lore.js`.
3. **Steg 2, resten av staden.** Användarens krav: det ska kännas som att gå framåt, med minst Sutherlands flyt, och man ska kunna gå obehindrat åt alla håll i den uppritade staden.
   - **Plan:** platser var 25:e meter längs gatorna, med en bild per riktning (2 på raka gator, 4 i korsningar), plus rutnät på öppna ytor. Stigbilder behövs då inte längre.
   - **Uppskattning:** ungefär 2 600 bilder. Fördelning: innerstaden cirka 790, Haga cirka 630, Hamnen cirka 490, Orrholmen och Marieberg cirka 460, öppna ytor cirka 150 och kompletteringar av dagens platser cirka 60.
   - **Gångnätet** byggs automatiskt ur OSM av `tools/k13/scripts/net.py`. Den sparade versionen (`tools/k13/data/steg2-gangnat.json` och `.png`) har glesare avstånd och var tänkt för den gamla metoden. Kör om den med 25 m: `python3 net_u.py 25 ut.json`.
   - **Motorn** behöver byggas om för bilder per riktning: W går framåt till nästa bild i samma riktning, och A/D vänder på stället, mellan platsens bilder.
   - **Föreslagen ordning:**
     1. ett provstycke på cirka 25 bilder (till exempel Kungsgatan från torget till Stadshotellet), där användaren känner på flytet;
     2. innerstaden;
     3. Haga och Hamnen;
     4. Orrholmen och Marieberg.

## Användarens önskemål och beslut
- **Inget innehåll från Sutherland:** från *Sutherland i regn* lånas bara stil, kvalitet och teknik. Berättelsen ska vara helt egen och mer mystisk och läskig än Sutherland, som är ett familjespel.
  - Repliker, ringande telefonkiosk med kvinnoröst och dagboksblad har bytts ut, eftersom de låg för nära Sutherland.
  - Användaren har själv bett om en telefonkiosk som ringer och blad som hittas i snön som *föremål*. Gör dem i Klockan 13:s egen form: VMA, efterlysningar, telefoner i snön.
- **Inspiration:** användaren vill ha den fritt från stora spel (GTA 6 med flera), men ingen kopia.
- **Kyrkmusiken:** användaren älskar den dystra orgeln. "Mer sådant på rätt plats."
- **Ljudnivå:** ljud ska bara läggas till om det kan göras proffsigt, så att det låter bra och skrämmande.
- **Utskrivet i spelet:** spelaren är ensam i ett öde Karlstad där allt knäpper och låter som om det nyss var full aktivitet. Var är alla?
- **O'Learys:** skildras som en plats i stan, utan att antyda något samarbete.
- **fal-nyckel:** användaren tackade nej till att lägga in en fal-nyckel i molnsessionen (2026-12-01). Bilderna gick därför genom fal-connectorn, med 8 jobb per anrop och stora svar. Lokalt är en nyckel och ett eget skript det snabba sättet.
- **fal-krediter:**
  - Kontot tog slut 2026-12-01. 16 stigbilder kunde inte skickas.
  - Användaren sade 2026-12-02 att kontot var påfyllt, men fal svarade fortfarande "balance exhausted" för kontot **Keivan Kechmiri** (github-inloggning) kl. 09:50.
  - Kontrollera att krediterna ligger på det kontot och inte på ett team.
- **Egen Flux:** användaren frågade efter "vår egen Flux". Sutherland gjordes med **FLUX.1 schnell, körd lokalt** (plus några bilder med FLUX.1 Krea), enligt Sutherlands krediter. Det finns ingen körande Flux-tjänst: inte på Vercel, Hugging Face eller GitHub.
  - Molnmaskinen saknar grafikkort.
  - Lokalt med ett RTX-kort eller en Mac med M-chip går det att köra.
  - Licens: Flux dev-varianterna (Kontext, Depth) är inte fria för kommersiell användning.
- **Regler från tidigare i projektet:**
  - inga modellnamn i commit-meddelanden eller i repot;
  - commit-rader enligt sessionens attribution;
  - signerade fal-länkar hålls privata;
  - produktionsdeploy av julspelet (andra projekt) bara efter uttryckligt ja.

## Bildmetoden
### 1. Gångnät och kameror
- Steg 1: `tools/k13/scripts/world.py`. Varje plats har position `(x,z)` i 3D-stadens koordinater, en punkt den tittar mot, lutning (pitch) och höjd `y`. Den skriver `world.json` (definitionen, se `tools/k13/data/steg1-world-def.json`) och `views.json`.
- Koordinater: origo 59.380767 N, 13.50295 E.
  - `x = (lon − 13.50295)·111320·cos(59.380767°)`
  - `z = −(lat − 59.380767)·110540`
- Kamera: lodrätt synfält 74°, ögonhöjd 1,68 m, bildformat 3840:2144.
  - `yaw = atan2(−(lx−x), −(lz−z))` i grader, pitch positivt uppåt.
- Stigbild från A mot B: kameran står mitt emellan (andra bilden på 0,72), tittar mot `B + 0,5·(B−A)` och har pitch 3.
### 2. Referensvyer ur 3D-staden
- Skript: `tools/k13/scripts/refs2.mjs`. Det renderar `playcanvas-karlstad-2.11` utan gränssnitt, i dagsljus, utan väder, i 1600×900.
- Kör från `playcanvas-karlstad-2.11/`:
  `ROOT=$PWD PLAYWRIGHT=<sökväg till playwright/index.mjs> PLAYCANVAS=<node_modules/playcanvas/build/playcanvas.mjs> VIEW=1600x900 SHOTS=<ut-mapp> VIEWS=<views.json> node refs2.mjs`
- `views.json` innehåller rader: `[namn, x, z, lookX, lookZ, pitch, y]`.
- Granska referenserna innan de skickas till fal. Kameror för nära en vägg eller inne i ett hus ger dåliga bilder. vt1–biskop gick genom ett hus och har därför ingen stigbild.
- Publicering: referenserna kodas till JPEG, 1376 px bred, kvalitet 80, i `tools/k13-ref/`. De committas och pushas. Sedan hämtar fal dem från `https://raw.githubusercontent.com/tryggspel/TestSpel/<commit-sha>/tools/k13-ref/<namn>.jpg`, eftersom repot är publikt. Ingen uppladdning behövs.
### 3. Bildgenerering (fal)
- **Endpoint:** `google/nano-banana-2.1/edit`.
  - Platsbilder: `{image_urls:[ref], aspect_ratio:"16:9", resolution:"4K", output_format:"jpeg"}`, vilket ger 5504×3072.
  - Stigbilder: samma inställningar men `resolution:"2K"`, vilket ger 2752×1536.
- **Prompt, platser** (mall; varje plats fick en egen beskrivning och en kuslig detalj, se `tools/k13/prompts/alla-anrop.jsonl`):
  > Re-render this exact scene as a photorealistic, razor-sharp cinematic night photograph of <plats och byggnader>, Sweden. Keep the exact camera angle, positions, proportions and layout of the reference. Replace the low-poly game look with real materials. Remove every UI element, minimap and overlay[, all Christmas decorations]. Deep winter night, thick low fog, thin fresh snow, sodium streetlights with soft halos in the mist, absolutely no people. <Uncanny detail: …>. Full-frame camera, 24mm, f/8, extreme fine detail, crisp edges, no blur, subtle film grain, muted teal and amber palette, Nordic mystery film, quiet and unsettling.
- **Prompt, stigbilder:** `tools/k13/scripts/pprompt.py`. Den bygger prompten efter område (torg, gata, kyrka, älv, park, galleria, pub) och "seen while walking from <A> toward <B>".
- **Händelsebilder** (`*_b`): redigering av den färdiga 4K-bilden.
  > Edit this photograph, keeping every pixel of the camera angle, buildings, lamps, lighting, fog, snow and photographic quality identical. Only change: …
- **Djupkartor:** `fal-ai/image-preprocessors/depth-anything/v2` med `{image_url: <genererad platsbild>}`. Resultatet är en PNG i samma storlek, där ljust betyder nära. Bara platsbilder får djupkarta. Alla stigbilder delar en gradient, `img/p_grad_d.jpg` (mörk uppe och ljus nere).
- **Uppskalning:** ingen. Modellen levererar 4K direkt, och bilderna skalas bara ned.
- **Kodning (ImageMagick):**
  - Platser: `NAME.jpg` 3840 bred, kvalitet 82, progressiv och strippad. `NAME_m.jpg` 2048 bred, kvalitet 80. `NAME_d.jpg` gråskala, 1376 bred, `-blur 0x2`, kvalitet 85.
  - Stigbilder: `p_*.jpg` 2752 bred, kvalitet 82. `p_*_m.jpg` 1600 bred, kvalitet 80.
  - `?lite` och små skärmar använder `_m`-filerna.
- **Original i full upplösning:** `tools/k13-gen/steg1/` och `tools/k13-gen/kapitel1/`.
- **Alla anrop som gjordes:** `tools/k13/prompts/alla-anrop.jsonl` innehåller 109 bildjobb och 32 djupjobb. Uppladdningsadresserna är utan underskrift. Jobb-id och utdata finns i `tools/k13/data/`.
- **Pris:** fals pris-API anger bara "1 USD per unit". Kontrollera det verkliga styckpriset i fals kontrollpanel innan steg 2. Uppskattningen 0,15–0,30 USD per bild är grov.

## Kända problem
- **fal:** kontot är spärrat ("balance exhausted") tills krediter finns på kontot Keivan Kechmiri. Connectorn tar max 8 jobb per anrop och svarar mycket stort. För steg 2 bör man använda en nyckel och ett skript mot `queue.fal.run`.
- **Stigbilder som saknas** (förutom de 16): mall_ute→residenset (kameran stod mot en vägg) och vt1↔biskop (vägen går genom hus). freds→mall_ute har bara bilden `_2`.
- **Gångnätet:** vägen vt1–biskop är 142 m och går rakt genom kvarter. Den ska ersättas av riktiga gator i steg 2.
- **Otestat på riktiga enheter:**
  - iPhone: emulatorn saknar skåra.
  - Rörelsen på ett riktigt grafikkort: testerna kör på mjukvarurendering, så flytet är bara bedömt från stillbilder.
  - Ljudet: inget av det är lyssnat på av mig, bara mätt med spektrogram och nivåer.
- **WebGL2 krävs.** Äldre webbläsare får ett meddelande i stället för spelet.
- **Positioner i bilderna:** utgångspilarnas lägen räknas ur kameraprojektionen. Dörrar och rulltrappor har handplacerade lägen (`DOORS` i bygget av `world.json`). Positionerna för saker i bilderna (`RINGERS`, `POSTS`, `PAGES`, `NODE_SPOTS`) är uppskattade från bilderna och kan behöva justeras.
- **Gammal kod:** `game.js` är den gamla statiska versionen och används inte.
- **Repots storlek:** repot har vuxit, eftersom originalen i `tools/k13-gen/` är 128 MB.
- **Testskripten** i `tools/k13/scripts/` har absoluta sökvägar till den gamla molnsessionens arbetsyta och en lokal server på port 8813 (`python3 -m http.server 8813` i `klockan13/`). Justera sökvägarna lokalt.
- **Vercel-skyddet:** projektet har `all_except_custom_domains`. Ändra inget skydd utan användarens ok.
