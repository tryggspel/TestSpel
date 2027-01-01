# Version 21.2 · Dubbelexponeringar

## Spela utan facit

Spela på samma adress, i samma webbläsarprofil, för att låta Robin och Ellen hitta varandras anteckningar. De har separata sparningar. Befintliga sparningar på den adressen låser upp bilder utifrån redan lösta händelser.

Efter första mötet på torget för Robin eller köksfönstret för Ellen får telefonen en bärnstensfärgad punkt. Öppna **Telefonen → Dubbelexponeringar**. Talet på själva telefonknappen avser som tidigare de upphittade telefonerna. Bildalbumet har en egen räknare.

* Öppna en plats. Växla mellan A och B. Tryck på förändringen i någon av bilderna. På två platser gäller det i stället att läsa detaljer ur ett enda fotografi.
* **Välj svar** ger tre alternativ och går att använda även om bilden inte laddas. Fel svar är kostnadsfria. Klockan går inte framåt av att du undersöker en bild.
* På Xbox växlar X mellan bilderna. Y tar fram svaren. Styrkorset flyttar valet, A väljer, höger spak rullar texten och B går tillbaka. På tangentbord går det att använda Tab, Enter och Esc.
* **Vik hörnet** väljer ett löst fotografi. Du kan byta fram till natt 13. Fotografiet ger en egen passage när du vaknar och lämnar ett spår i slutet. Om den andra rollen vikt samma bild kan du även få läsa den andras ord. Den som kommer först kan få svaret vid sista uppvaknandet om båda hunnit välja samma motiv. En tidsförlust ger ingen extra slutrad.
* Alla bildspår är frivilliga. Inget huvudmål, slutvillkor eller tidigare val kräver att man samlar fotografier. Gåtorna skapar inga nya resor. Bildbyten sker när en plats laddas igen.

## För manus och test

Följande tabell avslöjar motiv och lösningar. Samma plats kan dyka upp i olika skeden eftersom de två rollerna hittar olika spår. Ibland visar telefonen vad som hände på en annan plats än den spelaren står på.

| Plats | Robin | Ellen | Detalj |
|---|---|---|---|
| Stora torget | Gestalten | Bänken | Gestalten försvinner |
| Älvgatan | Köksfönstret | Köksfönstret | Mörk dörröppning |
| Mariebergsskogen | Terrassen | Terrassen | Ljus bakom verandaglaset |
| Klarälven | Spegelbilden | Bron | Figuren vid hotellet |
| Telegrafen | Loggboken | Telefonkiosken | Den tomma stolen |
| Skutberget | Valet vid liften | Slalombacken | De två byglarna |
| Orrholmsudden | Spåren | Halsduken | Barfotaspåren |
| Tullholmen | Magasinen | Nyckeln till 313 | Kälken |
| Fiskebryggan | Vaken | Hallspegeln | Köket i vattnet |
| Gamla färjeläget | Färjeresan | Linan | Halsduken |
| Kryptan | Det sista ljuset | Beslutet om ljuset | Lågan längst in |
| O’Learys | Bokningen vid baren | Bussfilmen | Glasen på disken |
| Orrholmens skola | Hallspegeln | Klassrummet | Det tända fönstret |

Orrholmsudden, Magasinen, färjeläget och skolan använder alternativa originalbilder och deras djupkartor efter respektive fynd. Övriga händelser behåller sina tidigare bildregler i spelvärlden. Bildparen använder spelets befintliga material. Två exponeringar från olika tillfällen kan skilja sig även i ljus, väder och utsnitt. Bara den berättelsebärande detaljen ger rätt svar.

### Verifiering

Kör `node bildspar.test.mjs` för mål, koordinatområden, feltryck, dubbeltryck, val, tidsgräns, återbesök och båda spelordningarna. Kör `node release-smoke.cjs` för ordinarie ruttester. Kör även `ALBUM=1 PHOTOS=/sökväg/till/bilder node release-smoke.cjs` med mobiloriginal utan suffixet _m i katalogen. Det sista provet använder isolerad sparning, tryck i bilden, simulerad Xbox-kontroll och bildbyte på återbesök. Det är ingen fysisk enhetstestning.
