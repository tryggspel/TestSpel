# Version 21.1 · Robin hinner följa spåren

Denna ändring ersätter rutterna och tidsbedömningen för Robins natt 2, 3 och 5 i [genomgången för 21.0](DRAMATURGI21.md). Samma 116 huvudmål räknat som unika kartnoder över båda rollerna. Inga nya genvägar, ändringar i fri gång eller nya bilder.

| Natt | Sista uppgift före | Nu | Transport före | Nu |
|---|---:|---:|---:|---:|
| 2 | 00:48:45 | 00:45:00 | 25 min 30 s | 24 min 45 s |
| 3 | 00:51:15 | 00:46:30 | 18 min 30 s | 17 min 30 s |
| 5 | 00:50:45 | 00:44:45 | 20 min | 17 min |

Simulerad spelklocka med två manuella delsträckor före kartresa där rutten medger det. Jämförelse med 308398b. Transport är den del som gång och kartresor kostar. Sista uppgift inkluderar även de fasta tidshoppen. Tillsammans försvinner 4 min 45 s transport och marginalen mot ett ökar med 14 min 30 s för de tre nätterna sammanlagt. Natten avslutas fortfarande automatiskt när alla uppgifter är lösta. Tabellen mäter marginal mot att tiden tar slut under uppdraget, inte extra fri tid efteråt. Ingen mänsklig lästid har uppmätts.

## Följ ledtråden

* Natt 2. Bussen och biljetten kommer efter imman i samma scen. Följ värmen från biljetten till räcket. Den upplysta porten leder vidare till verandan på Terrassen, grinden i Lillskogen och slutligen speglingen vid älven. Den gamla tidtabellspunkten är kvar för den som redan undersökt bussen i 21.0.
* Natt 3. Fyll i gårdagens biljett först. Marknaden hörs genom bussdörrarna. Sök de röda bodarna, de vita lyktorna och skyltdockorna. Efter kioskens samtal återstår Telegrafen och bibliotekets källare.
* Natt 5. Från stenpyramiden till spåren och Biskopsgården. Vanten ger gatunamnet. Mannen vid skylten leder till museet. I glaset syns vart pojken gick. Efter Magasinen och Fiskebryggan går det att avsluta via telefonen på plats.

Nio punkter är inpassade efter mobilfotografiernas motiv. Detaljerna finns i originalen. Markörerna följer bildkoordinaterna och spelets befintliga anpassning till skärmens kanter. Rösten, värmen och minnesbilderna förmedlas i berättelsen. Fem platsreaktioner och de två första rätta museiföremålen ger kort återkoppling och anteckning i stället för en separat läsruta. Fel ordning och sista fyndet har kvar sin scen.

## Kontroll

Kör `node tempo.test.mjs` för målordning, äldre bussparning, direkta svar och föremålens ordning. Kör `node release-smoke.cjs` i testmiljön för vägval och tidsgränser med en respektive två manuella delsträckor. Ruttestet simulerar uppdragslösning. Testa också på fysisk mobil och PC med Xbox-kontroll. Kontrollera särskilt att skyltdockorna till vänster och den upplysta porten till höger går att hitta efter panorering och att de korta svaren går att hinna läsa.

## Mobilkontroll vid skyltfönstret

På små liggande skärmar kunde minikartan eller två frivilliga scener vid skyltdockorna ta emot trycket på huvudledtråden. Spelet håller nu viktiga tryckpunkter utanför minikartan när kameran rör sig. De frivilliga scenerna vid samma fönster får vänta tills huvudledtråden är klar. Den blå målpunkten ligger över frivilliga fynd, exempelvis efterlysningen vid räcket på Sandbäcksgatan.

Kör `CLUES=1 PHOTOS=/sökväg/till/bilder node release-smoke.cjs` med kopior av spelets mobilbilder för v7_6, mb_terrassen, v81_80, kung_ost och v58_59. Använd nodnamnet följt av .jpg. Provet klickar på synliga knappar i Chromium vid 420 × 240, läser sparningen och kontrollerar att nästa mål visas utan att ett textkort behöver stängas.
