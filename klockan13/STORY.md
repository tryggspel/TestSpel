# Klockan 13 · berättelsen

Hela manuset och analysen finns i dokumentet *Klockan 13 · Manus och berättelseanalys* (claude.ai). Här står det som behövs för att arbeta i koden.

## Premissen
Du är Robin Ek, nattportier på Stadshotellet. Klockan 23.58 går Robin ut med kaffe och sätter sig på en bänk på Stora Torget. Vid midnatt slår alla klockor, och Robin räknar: tretton. Sedan är torget tomt. Robin har hamnat i **mellantimmen**, en kopia av Karlstad som bara finns mellan det trettonde slaget och klockan ett. Hemma på Älvgatan står någon med Robins ansikte i hallen, och Ellen Ek märker att något är fel.

## Reglerna (styr koden)
1. Varje natt är samma timme, 00.00 till 01.00. Klockan går bara när du går: ett gatusteg (25 m) är 15 sekunder (`STEP_S`). Samtal står still.
2. När klockan slår ett tar natten slut. Du vaknar på bänken igen. `S.f` (det du flyttat) nollställs, `S.k` (det du vet) följer med.
3. Ute i den riktiga staden går en dag per natt. Ellen skriver till Robins telefon (`FEED`).
7. När nattens sista uppgift är klar slår klockan ett av sig själv. Det som skulle ha hänt senare samma natt hamnar i telefonen.
4. Det du skriver i imma står kvar på morgonen (`S.imma`).
5. I vatten och glas syns den riktiga staden (`api.mirror`).
6. Efter tretton nätter är bytet för evigt.

## Akt I (byggd)
- **Prolog:** receptionen, sms från mamma (svaret sparas i `S.k.svar`), spelaren räknar slagen genom att trycka.
- **Natt 1:** gestalten med ditt ansikte, busskuren (GÅ INTE HEM), statyn (en fråga per natt), porten och köksfönstret på Älvgatan (spegel: mamma och den andra). Klockan slår ett.
- **Natt 2:** loopen, Idas sändning (imman), skriv i köksfönstret, älven efter 00.45 (den andra i speglingen). Klockan slår ett, akt I är klar och natt 3 börjar.

## Ton (5 december 2026, ny riktning)
Stadsskräck om folk som har försvunnit. Ingen förklarar något och ingen säger sitt namn. De försvunna är årtal, yrken och åldrar, som i en efterlysning. Dåtid möter nutid: VMA och efterlysningar från 1913 till 2019 som gäller i natt. Skrämmande sms, också från Robins eget nummer. Varje natt är något på torget värre. Kusliga händelser i staden (STRANGE i story.js) förklaras aldrig och ändras lite varje natt. Anteckningarna i telefonen är Robins egna, i jagform.

## Akt II · De försvunna (byggd)
- **Natt 3:** kiosken ringer 00:42, i luren räknar ett barn med Robins röst. Telegrafen: tom stol, loggbok med samtal från Älvgatan varje natt sedan 1999. Källaren: väggen med tolv försvunna, en bortskrapad rad (1999) och ett foto av Robin på bänken, taget i natt.
- **Natt 4:** Mitt i City, håll blicken.
- **Natt 5:** spår i snön 00:20, 00:33, 00:41. Under kälken Robins egen kritteckning. Ellens fråga på badrumsspegeln i älven; svaret XIII i de gamla fotona.
- **Natt 6:** rum 313, en man som inte andas och räknar. Skriv 00.13 (tidtabellen, utropet 00:44, väggklockan). Rummet är tomt sedan sextio år.
- **Natt 7:** XIII i köksfönstret. Rösten i radiohuset: ”Det är inte en person. Det har varit alla.” Statyn: tolv, tretton.
- **Natt 8:** Ellen såg XIII. Kvinnan på torget: någon annan kan räkna i stället.

## Filer
- `story.js`: mål (`STEPS`), platser (`SPOTS`), statyn, VMA (`CALLS`), meddelanden (`FEED`), nattkort, prolog.
- `walk.js`: klockan (`tick`, `waitTo`, `endNight`), prologen, val och fri text i korten, spegeln.
- `lore.js`: telefonerna i snön, efterlysningarna, ekon.
- Bilder akt I: `reception`, `hem_fonster`, `hem_fonster_b`, `alven_k`.
- Bilder akt II: `kiosk`, `telegraf`, `fallvagg`, `mall_timmen`, `gosta`, `pulka`, `alven_ellen`, `rum313`, `radio`, `hem_tror`, `annika`, `foto1`, `foto2` (telefonen).
- `STORY_NODES` i story.js: platser som spelet lägger till (kiosken, Telegrafen, källaren, receptionen, rum 313, radiohuset).

## Beslut (5 december 2026)
Tidsloopen ja. Huvudperson Robin Ek. Ellen är Robins flickvän (beslut 2026-12-06, tidigare mamma). De bor i Robins barndomslägenhet på Älvgatan. Inga namn på de försvunna. Inget slut där Robin offrar någon annan. Dagens kapitel 1 är ersatt. Ingen inspelad röst.

## Värmeverket (natt 4–8)
Något läcker ur marken under Karlstad. Varje gång trycket når toppen blir någon i den riktiga staden lite mer glömd (Ellen glömmer Robin, `FEED` gl4–gl8, dimma i bilden). En regulator från 1913 i Värmeverket vid bron bränner gasen till fjärrvärme. Skiftschemat i kontrollrummet: de försvunna var nattskiftet. Sista kortet: Skift 13, R. Ek.
- Varje natt går ett VMA om gasutsläpp (`CALLS` g4–g8). Trycket stiger med klockan efter larmet (`GAS_RISE`, 25 minuter), syns i klockan och som dimma. Den blå pilen leder till verket så länge gasen stiger, och natten slutar inte av sig själv förrän det är gjort.
- Uppgifter (`GAS` i story.js): natt 4 och 7 ventilerna i rätt ordning (står i loggboken), natt 5 och 8 kabelrummet (bryt strömmen innan pumpen, annars tar natten slut), natt 6 tändlågan (håll stilla medan något andas bakom pannan).
- Når trycket toppen, eller slår klockan ett innan, räknas det som glömt (`S.k.gl`, `S.k.glN`).
- Natt 4 har målet `verk1` (gå till Värmeverket). Bilder: `verk`, `verk_slackt`, `verk_kontroll`, `verk_kabel`, `verk_kabel_av`.

## Akt III · Tornet (natt 9–11) och Akt IV · Tretton (natt 12–13)
Det som hände 1999: Robin, sex år, satt på bänken när klockan slog tretton. Mannen från 1999 (ingen namn) räknade i stället och har hållit den trettonde hammaren i Domkyrkans torn sedan dess. Raden som är bortskrapad på källarväggen är hans.
- Natt 9: tornets trappa (13 varv), urverket (den fastkedjade hammaren, 1913/1999), O'Learys skärmar.
- Natt 10: VMA-efterlysning av mannen 1999, kryptan (rocken, fotot `foto3` i telefonen, det trettonde ljuset), O'Learys bar (tolv öl).
- Natt 11: bakom urtavlan, ställ visarna på 00.13, bowlinghallen (barnkängor som käglor, håll-spel).
- Natt 12: hallen på Älvgatan (skriv i hallspegeln, fri text `S.k.hallord`), kedjan i urverket.
- Natt 13: välj var du står när klockan slår: urverket (`final_u`, håll hammaren) eller värmeverket (`final_v`, ta skift 13). Slut i `FINAL_END`: klocka, klocka + glömd (`S.k.gl>=3`), skift, tid (ingen valde).
- O'Learys byter bilder från natt 9 (`NODE_KIMG`: ol_in_x, ol_bar_x, ol_bowl_x). Värmeverket fortsätter natt 9–12.
- Skriket: `snd/skrik1–3.mp3` (de enda ljudfilerna), slumpas högst en gång per natt utomhus från natt 3 (`weirdEvent`).

## Sex nya avsnitt (dubbel speltid)

Alla ligger på bilder som redan fanns, i delar av stan som inte användes förut. Varje avsnitt är två delar på två nätter (`ADD(natt, ...)` i story.js). Ett steg räknas som klart när natten har passerat, så att gamla sparningar inte fastnar.

- Natt 2–3, Järnvägsgatan (`v197_224`): nattbussen full av tomma kläder, en biljett stämplad 1913 vid hållplatsen. Gåta: vart ska du? Svar: hem.
- Natt 4–5, Värmlands museum (`museum`): den tomma montern bakom glaset. Tre föremål i snön ska bäras in i den ordning ägarna försvann: fickuret (1913), hörlurarna (1926), tidningsväskan (1937). En fjärde skylt: R. Ek, nattportier, 2026.
- Natt 6–7, Operan (`operan`): affischen, där alla roller spelas av Ingen. Din natt spelas genom det tända fönstret. Håll-spel vid dörrarna: applådera inte.
- Natt 8–9, Kungsgatan mot sjukhuset (`v125_214`): ett id-band på skylten (13/12 1993, 00.13). Porttelefonen kopplar till BB:s nattskift 1995. Val: be sköterskan stryka journalens sista rad eller låta den stå (`S.k.journal`).
- Natt 10–11, Vikenpassagen mot Mariebergsskogen (`v130_131`): ett positiv, barnskratt utan barn, en lapp på varje lyktstolpe. Gåta: läs I–XIII. Svar: STANNA KVAR HÄR.
- Natt 11–12, Hamngatan (`v69_73`): polisens arkivkartong i snön. Gåta: vad sa barnet 1999? Svar: någon räknade i stället. Sedan din egen akt, daterad 14 december 2026. Val: ta med den eller lägg tillbaka den (`S.k.akt`).
- Värmeverket: natt 10–12 kommer ett andra larm (`GAS2`, `gasTask`) om det första klarades. Natten tar inte slut medan ett larm väntar (`checkNightDone`).
- Fler gatuhändelser (snöplogen, hissen, kajorna, kvittot, bussen, snöängeln, tvätten, gatuskylten) och fler skrik: från natt 8 upp till två per natt.

## Ellens sida (rollval på startskärmen)

`?ellen` eller knappen "Ellen · den som blir kvar" på startskärmen. Egen sparplats (`klockan13:ellen:1`), så nattportierens spel påverkas inte. Allt finns i `ellen.js`, som byter ut stegen, punkterna, sms:en, nattens början och slut, gatuhändelserna och sluten när Ellen spelas (`ROLE` i story.js).

- Ellen är Robins mamma. Texten säger aldrig mamma, och barnets namn står aldrig någonstans. Hon vaknar i hallen 00.13 varje natt och glömmer, natt för natt.
- Natt 1–13: stövlarna i hallen, sig själv genom köksfönstret, bänken, gästboken och namnskylten R. Ek, imman på utsidan, namnet på dörren, telefonkiosken, ångan ur älven, Värmeverkets port, halsduken, väggen i källaren, nyckeln och rum 313, radiosändningen, att stå bakom bänken, tornet och knuten vid hammaren, kryptan och natten 1999, anmälan på Hamngatan, nattbussen, hallspegeln och stövlarna som vänt sig. Sist bänken på torget.
- Minnesprov (håll kvar) natt 3, 5, 7, 9 och 11. Släpper du räknas det i `S.k.gl`.
- Slut: säg namnet (olika om gl ≥ 3), räkna med dem, gå hem och lägg dig, eller tiden tar slut.
- Korsningar: det nattportieren skrev i imman, i hallspegeln och svaret på sms:et läses ur dennes sparning och syns för Ellen.
