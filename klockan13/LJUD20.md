# 20 · Förberedelse för ljud från Karlstad

## Verktygsbeslut

Befintlig motor räcker för en första platsbaserad mix. I audio.js finns nivåer, kompression, panorering och dämpning. Behåll klang.mjs för rum och reflexer, narvaro.mjs och soundscapes.js för platsljud, väder och trettonsekundersminne. Buss, färja och is har egna ljudkedjor. Kontrollera särskilt ljudnivå och återgång när en övning stängs. Vänta med FMOD och Wwise.

I utvecklingsmiljön finns FFmpeg och ffprobe med bland annat loudnorm, ebur128 och silencedetect. Audacity, REAPER och SoX hittades inte här. Testdatorn har inte inventerats. Audacity räcker för första klippningen. REAPER är ett alternativ för flerspårsarbete. Använd hörlurar, vindskydd och en lånad stereoinspelare. En mobil duger till platsprov. Inga mikrofoner eller lokala original har verifierats.

Higgsfield har musik, röster och tillgång till sökning i Epidemic Sound. Sökning på vintermiljö i Karlstad gav bland annat Halmstad och Oslo. Snösteg fanns som möjlig referens. Inga inköp eller hämtningar. Kontrollera separat spellicens före användning. Stadens egna ljud kräver lokala inspelningar eller verifierade arkivtagningar.

## Nuläge i snd

| Fil | Format och kanaler | Sekunder | LUFS-I | dBTP |
|---|---|---:|---:|---:|
| rakning.wav | PCM 16 bit 22,05 kHz mono | 36,41 | −22,73 | −3,84 |
| skrik1.mp3 | 44,1 kHz stereo | 7,03 | −11,55 | −1,19 |
| skrik2.mp3 | 44,1 kHz stereo | 8,05 | −14,54 | −2,40 |
| skrik3.mp3 | 44,1 kHz stereo | 6,03 | −15,37 | −5,54 |

Kör `python3 ljudkontroll.py` eller ange en lista med filnamn som argument. Mätningen avser separata filer. Skillnaden på 11,18 LU mellan första skriket och räkningen motiverar lyssning i spelet före justering. Behåll tidsgränserna i KLIPP i rost.js. Kontrollera även kulvert.js och audio.js. Normalisera inte alla ljud till samma nivå.

## Inspelningslista · alla tagningar återstår

| ID | Plats | Tagning och funktion |
|---|---|---|
| K01 | Orrholmens färjeläge | Två minuter vind och vatten vid kajen, sedan enskilda slag mot bryggan. Lokalisera slagen med riktning mot vattnet. |
| K02 | Mariebergsskogen | Två minuter vind i tallarna och en minut lä på samma stig. Växla gradvis när skogen sluter sig. |
| K03 | Skutberget | Två minuter öppen strand från säker mark. Separat snödrev och isljud när vädret tillåter. |
| K04 | Tingvallagatan och Stora torget | Två minuter vardera i tom gata och öppet torg. Undvik röster, musik och trafik. Prova snöknarr nära en fasad och på öppen yta. |
| K05 | Gångväg vid älven | Minst åtta separata vänster- och högersteg per underlag i gång och löpning. Packad snö, lössnö och grus. Fånga även stopp. |
| K06 | Buss och färja med tillstånd | Dörr, bromsluft, tomgång och motor under belastning. Separata lager till steg 22. |

Spela in 48 kHz 24-bitars WAV, stereo för rum och mono för punktljud. Lämna toppmarginal kring 12 dB och spela in 30 sekunder ostörd bakgrund. Logga ID, plats, datum, väder, perspektiv, utrustning, tagning, skapare, rättigheter och godkännande. Bevara original utanför spelbygget.

## Första leveransprov

1. Börja med K01, K02 och K05. Klipp 20–30 sekunder långa sömlösa slingor och separata steg. Mät före och efter kodning. Exempel för en redan klippt stereoslinga
   `ffmpeg -i K01-loop.wav -c:a libmp3lame -b:a 160k K01-loop.mp3`.
2. Budgetera cirka 0,6 MB överföring och 11,5 MB avkodat för 30 s stereo vid 48 kHz. Ladda endast aktuell och nästa miljö, lossa föregående buffert. Behåll syntesen vid nätfel. Kontrollera MP3-skarven efter avkodning.
3. Jämför samma rutt med och utan inspelningar på PC-högtalare, hörlurar och telefon. Lyssna genom tre varv. Kontrollera begriplig räkning, riktningsljud vid vändning, inga dubbla fotsteg eller klick vid B och fungerande ljud av/på. Kör även `node audio-smoke.cjs`. Mät slutmixen separat för överstyrning.

## 20.1 · Lokalt lyssningsprov

Öppna [provrummet](provrum.html). Välj bildpar, starta ljudet och lyssna på A. Välj ett eget klipp på 2–60 sekunder, högst 24 MB, mono eller stereo. B ersätter bakgrundslagret i ljudmotorn och använder samma huvudvolym och kompressor. Slå till snösteg för att pröva om de hörs i båda lägen. Nivån kan justeras från −36 till −6 dB. Övergången är mjuk och slingans ändar överlappar i 180 ms. Testa särskilt loopskarv och omgivningens nivå från samma sittposition.

Ljudfilen avkodas lokalt och skickas aldrig till servern. Webbläsaren kan ändra samplingsfrekvens vid avkodning. Ljudet pausas om fliken döljs. Sparade bildanteckningar är bundna till testadressen. Exportera dem innan länken byts. Ljudfilen ingår inte i exporten. Testet provrum.cjs använder spelets befintliga räkning för att verifiera import, växling, steg, paus och felhantering. Det ersätter inte lyssning på platsinspelningar.
