# Klockan 13 · berättelsen

Manus och analys finns i två dokument på claude.ai: *Klockan 13 · Manus och berättelseanalys* (december 2026, första versionen) och *Klockan 13 · Manusgenomgång efter vintern* (7 december 2026, gäller nu). Här står det som behövs för att arbeta i koden.

## Premissen
Robin Ek är nattportier på Stadshotellet. Klockan 23.58 går Robin ut med kaffe och sätter sig på en bänk på Stora Torget. Vid midnatt slår alla klockor, och Robin räknar: tretton. Sedan är torget tomt. Robin har hamnat i **mellantimmen**, en kopia av Karlstad som bara finns mellan det trettonde slaget och klockan ett. Hemma på Älvgatan står något med Robins ansikte i hallen. Ellen, Robins flickvän, märker att något är fel.

## En mytologi
- **Timmen.** Det som kom upp ur berget när Värmeverket byggdes 1913. Den har inget eget ansikte och lånar den som räknar till tretton. Gasen i brunnarna är dess andedräkt. Den som andas den börjar glömma.
- **Låset.** Urmakaren, som också var Värmeverkets förste maskinist, byggde den trettonde hammaren i Domkyrkans torn. Så länge någon håller hammaren slår klockan aldrig tretton fullt ut.
- **Priset.** Den som håller hammaren glöms bort av alla som älskar den.
- **Kopiorna.** Den som räknar dras in, och något med samma ansikte går hem. Efter tretton nätter blinkar kopian. Då är bytet för evigt.
- **De tolv** på källarväggen (`WALL`) är de vintrar då låset inte höll. Avsnitten hör till dem: urmakaren 1913 (tornet, museets fickur), telefonisten 1926 (kiosken, Telegrafen), tidningsbudet 1937 (museet), pojken 1944 (spåren, Vikenpassagen), ingenjören 1958 (rum 313; hans kopia blev Ellens pappa), kvinnan 1971 (torget), busschauffören 1979 (nattbussen), skådespelerskan 1987 (operan), sjuksköterskan 1995 (BB), pappan till två 2003 (bowlingen), studenten 2011 (Mitt i City), Rösten 2019 (radiohuset, alla VMA).
- **Pappan 1999.** Mannen som lämnade sitt barn på bänken var Robins pappa. Han räknade i stället för Robin och har hållit hammaren sedan dess. Alla glömde honom. Hans rad på väggen är bortskrapad. Han var också nattportier: *R. Ek*.

## Reglerna (styr koden)
1. Varje natt är samma timme, 00.00 till 01.00. Klockan går bara när du går: ett gatusteg är 15 sekunder (`STEP_S`).
2. När klockan slår ett tar natten slut. `S.f` nollställs, `S.k` följer med.
3. Ute i den riktiga staden går en dag per natt (`FEED`).
4. Det du skriver i imma står kvar på morgonen.
5. I vatten och glas syns den riktiga staden (`api.mirror`).
6. Glömskan (`S.k.gl`) syns: varje gång tas en av Robins anteckningar bort ur telefonen (`forgetCheck`).
7. Högst tre textslag per ruta. Effekter och ljud på rätt slag: `<!--fx:…-->`, `<!--ljud:…-->`, `<!--rv-->`.
8. Texten får aldrig påstå något som bilden inte visar.
9. Varje förflyttning har en anledning (`WHY`). Den blå riktningen saknas aldrig.

## Nätterna (blocket "Vinterns ombyggnad" sist i story.js)
| Natt | Innehåll | Värmeverket |
| --- | --- | --- |
| 1 | Gestalten, busskuren, statyn, hem till köksfönstret | |
| 2 | Radion, imman, älven 00.45, nattbussen | |
| 3 | Kiosken (barnet räknar, en vuxen räknar med), Telegrafen, källarväggen, bussdörren | |
| 4 | Mitt i City, museets glas | Ventilerna |
| 5 | Pojken 1944, Ellens fråga i älven, museets tre föremål | |
| 6 | Rum 313, operan | Kabelrummet i mörker (ljuden) |
| 7 | XIII i imman, operans sista akt, kryptan: pappans rock, namnskylten R. Ek | |
| 8 | Ellen läste, kvinnan 1971, sjukhuset, radiohuset (priset), statyn ("fjorton, om ingen håller") | Stämpelklockan |
| 9 | Tornet: trappan och hammaren, O'Learys skärmar, porttelefonen | |
| 10 | Vikenpassagen, bana 13 | Pannan: rösten i elden |
| 11 | Urtavlan, lapparna, kartongen, kedjan tillsammans med pappan | |
| 12 | Hallen och spegeln, akten | Spaken |
| 13 | Gestalten vänder sig om, Värmeverket (alla ventiler, elden tar något), tornet (tolv slag, valet) | Finalen |

## Sluten
- **Ta över hammaren:** pappan går hem, Ellen minns inte Robin.
- **Tillsammans:** kräver `gl < 3`, hallspegeln skriven och att elden inte tog Ellens röst. Det trettonde slaget kommer aldrig.
- **Vänta:** kopian blinkar.
Epilogen är en film (`EPILOG`, `api.epilog`). Slutskärmen är kort och slutar med kroken till sommaren (`SOMMAR`): midsommardagen klockan tolv, fåglarna tystnar, klockan slår tretton.

## Ellens sida
`?ellen` eller knappen på startskärmen. Egen sparplats (`klockan13:ellen:2`). Allt i `ellen.js`. Ellen är Robins flickvän. Hennes pappa var kopian från 1958, så hon vet hur det ser ut när någon inte blinkar. Natt 7 hittar hon efterlysningen från 1999 i hallbyrån. Hennes slut läser Robins sparning (`klockan13:inner:3`): om Robin valde *Tillsammans* och Ellen säger namnet, svarar någon i tornet.

## Sparplatser
Robin `klockan13:inner:3` (ny ordning från 7 december 2026; den gamla `:2` lämnas orörd). Ellen `klockan13:ellen:2`.

## Filer
- `story.js`: mål (`STEPS`), platser (`SPOTS`), statyn, VMA (`CALLS`), sms (`FEED`), anledningar (`WHY`), nattkort, slut. Ombyggnaden sist i filen.
- `ellen.js`: Ellens sida.
- `walk.js`: motorn, filmerna, epilogen, glömskan.
- `lore.js`: telefonerna i snön, efterlysningarna, ekon.
