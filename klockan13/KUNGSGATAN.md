# 19.2 · Kungsgatan

Försöksgren `klockan13-kungsgatan-192` från `klockan13-next` vid 1d19c19. Öppna `?prov=kungsgatan` på den här grenen. Ingen sparning i provet. Använd Realistisk med datasparläge avstängt. Håll vänster spak uppåt eller håll W. Släpp vid den första lyktan och prova att backa med spaken eller S. Gå framåt igen. Provet stannar vid nästa kartpunkt med hållen spak. Släpp innan du väljer fortsatt väg. Ett klick på framåtpilen i provet spelar upp hela sträckan.

## Material och urval

En riktning från v22_25 till v25_24, kartavstånd 35,9 m. De tre gamla bilderna är kvar. Referenserna var de båda ändbilderna och den befintliga mittbilden. Sexton nya fotografiska vyer beställdes från Higgsfield, två krediter styck. Saldot ändrades från 745,25 till 713,25. Inga filmer beställdes. Gångfilmen med bilen på höger sida användes som referens för principen att nära föremål rör sig snabbare. Den ingår inte i spelet.

Första beställningen använde båda ändarna av respektive del som referens och angav steg om en sjundedel. Kontroller med SIFT och visuell jämförelse visade nästan samma kameraläge i flera leveranser. Den andra beställningen använde ett foto i taget med specifika lägen för skyltar och valvfönster. Använd inte beställningsordningen som spelordning.

| Speltid vid grundfart | Foto | Kontrollpunkt |
|---|---|---|
| 0 s | inner/v22_25 | Ursprunglig ingång |
| 1,50 s | kung/16 | Vägvisaren närmar sig höger kant |
| 3,55 s | kung/15 | Vägvisaren passerad, vänster valv större |
| 4,40 s | mid/v22_25 | Tidigare mittbild |
| 7,15 s | kung/8 | Vägglyktan och den lilla skylten närmar sig vänster kant |
| 10 s | inner/v25_24 | Ursprunglig utgång |

Övriga bilder ligger kvar i Higgsfield. 1–6 ligger nära mittbilden och 9–13 samt 18 nära slutbilden. 17 förändrar höger husrad och gatubelysning för mycket. De tre nya originalen levererades i 5440 × 3060. Spelkopiorna är 2720 × 1530 och 1600 × 900. Kameralägena är visuellt uppskattade. Kartans meter är inte en uppmätt promenad. Tiden för sträckan är komprimerad och påverkas av profil, snö, spakutslag och RT.

## Motor

* kungsgatan.mjs beskriver lager, tider, perspektiv och stillastående. walk.js använder dessa på den valda gatulänken. Båda lagren rör sig genom bildbytet. Vänster fasad, höger fasad och vägplan har egna perspektivparametrar. De är anpassade för denna gata. På andra gator används tidigare motor.
* Förbered färg och djup i provet före start. Ingen hämtning behövs per bildbyte när vyn ligger kvar i cache. De extra bilderna delar den befintliga djupgradienten för dimma. Vid fel på ett tillägg används ändbilderna. Originalprofil, datasparläge och målresor följer ordinarie regler.
* Vid släpp stannar läget omedelbart. Bildblandningen får 0,14 sekunder att gå till ett enda foto så att dubbla konturer inte fryser kvar. Det ger fortfarande en kort förändring av ljus och detaljer. Återgång till start ger ingen extra vändning. Bara fullföljd passage anropar ordinarie ankomst och tidsräkning.
* I den spelbara grenen fungerar sträckan även under fri gång från samma plats. Det finns ingen ny anslutning eller belöning på kartan. För att återgå till 19.1 väljer man grenen klockan13-next.

## Prov och begränsningar

Kör `node kungsgatan.cjs` och `MISSING=1 node kungsgatan.cjs` med Playwright och Chromium. Testa också `node kungsgatan.test.mjs`, `node gatuprov.cjs` och övriga enhetstester. I webbläsarproven styr en simulerad Xbox med fast tidssteg och låg renderingsupplösning. Kontrollera även ett fysiskt handkontrollprov vid skärmens normala upplösning före eventuell integrering.

Den sista övergången byter utseende på hörnhuset och spåren i snön. Vägvisarens form skiftar i första delen. Bedöm dessa på riktig skärm. Processen gav tre användbara kompletteringar av sexton. Beställ inte en hel stadsdel på antagandet att varje bild ger en ny känd position.
