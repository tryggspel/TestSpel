# Klockan 13 · berättelsen

Hela manuset och analysen finns i dokumentet *Klockan 13 · Manus och berättelseanalys* (claude.ai). Här står det som behövs för att arbeta i koden.

## Premissen
Du är Robin Ek, nattportier på Stadshotellet. Klockan 23.58 går Robin ut med kaffe och sätter sig på en bänk på Stora Torget. Vid midnatt slår alla klockor, och Robin räknar: tretton. Sedan är torget tomt. Robin har hamnat i **mellantimmen**, en kopia av Karlstad som bara finns mellan det trettonde slaget och klockan ett. Hemma på Älvgatan står någon med Robins ansikte i hallen, och mamma, Ellen Ek, märker att något är fel.

## Reglerna (styr koden)
1. Varje natt är samma timme, 00.00 till 01.00. Klockan går bara när du går: ett gatusteg (25 m) är 15 sekunder (`STEP_S`). Samtal står still.
2. När klockan slår ett tar natten slut. Du vaknar på bänken igen. `S.f` (det du flyttat) nollställs, `S.k` (det du vet) följer med.
3. Ute i den riktiga staden går en dag per natt. Mamma skriver till Robins telefon (`FEED`).
4. Det du skriver i imma står kvar på morgonen (`S.imma`).
5. I vatten och glas syns den riktiga staden (`api.mirror`).
6. Efter tretton nätter är bytet för evigt.

## Akt I (byggd)
- **Prolog:** receptionen, sms från mamma (svaret sparas i `S.k.svar`), spelaren räknar slagen genom att trycka.
- **Natt 1:** gestalten med ditt ansikte, busskuren (GÅ INTE HEM), statyn (en fråga per natt), porten och köksfönstret på Älvgatan (spegel: mamma och den andra). Klockan slår ett.
- **Natt 2:** loopen, Idas sändning (imman), skriv i köksfönstret, älven efter 00.45 (den andra i speglingen). Klockan slår ett, akt I är klar och slutet visar mammas inlägg med orden spelaren skrev.

## Filer
- `story.js`: mål (`STEPS`), platser (`SPOTS`), statyn, VMA (`CALLS`), meddelanden (`FEED`), nattkort, prolog.
- `walk.js`: klockan (`tick`, `waitTo`, `endNight`), prologen, val och fri text i korten, spegeln.
- `lore.js`: telefonerna i snön, efterlysningarna, ekon.
- Nya bilder: `reception`, `hem_fonster`, `hem_fonster_b`, `alven_k`.

## Beslut (5 december 2026)
Tidsloopen ja. Huvudperson Robin Ek. Ellen är Robins mamma. Inget slut där Robin offrar någon annan. Dagens kapitel 1 är ersatt. Ingen inspelad röst.
