# Bildbyten i Karlstad

## Prioritering för nästa fotografering

Bedömningen bygger på 119 befintliga mobilbilder i 65 riktade bildpar. Fem par med störst uppmätt skillnad har granskats sida vid sida. En ny mellanbild måste stämma med båda ändbilderna. Ingen ny bild är beställd.

| Prioritet | Riktning | Motiv att behålla genom passagen |
| --- | --- | --- |
| 1 | Tingvallagatan, v142_158 → v158_157 | Passera korsningen så att det ljusa hörnhuset till vänster växer in i bilden. Håll kvar fasadlinjen till höger och låt det gröna trafikljuset träda fram gradvis. Detta är en annan sträcka än den nuvarande provlänken. |
| 2 | Herrgårdsgatan, v36_292 → v292_164 | Behåll skyltfönstrens höjd och spåren i snön. Låt det varma gatljuset ta över när spelaren närmar sig lampan till höger. |
| 3 | Hamngatan, v296_129 → v129_128 | Den längsta av de tre sträckorna. Följ husraden till vänster och låt den öppna högersidan bli synlig först när hörnet passerats. Kontrollera om en vy räcker innan fler beställs. |

Utgå från spelets kamera, 1,68 m ögonhöjd och 74° vertikalt synfält. Använd båda fotografierna som referenser för höjd, sidoläge, ljusriktning och snö. Kontrollera stolpar, skylttext och antal fönster i stor bild och i stående utsnitt. Använd samma leveransstorlekar som för befintliga mellanbilder, 2720 × 1530 och 1600 × 900. Godkänn varje färdriktning separat.

## Kontrollera ändbilderna först

- **Tullholmsvägen, v1038_1036 → v1036_1039.** En bred husfasad rakt fram ersätts av en väg mellan husen. Kontrollera åt vilket håll den första kameran faktiskt tittar.
- **Tullhusgatan, v1000_281 → v281_129.** En väg med en närliggande skylt övergår i en öppen yta med en nedsänkt passage. Kontrollera var spelaren ska svänga eller stanna.

Båda paren undantas från automatisk förskjutning i spelet. De behöver granskas på plats eller mot kartunderlag innan man kan avgöra om en ändbild behöver bytas. De tre prioriterade paren har i stället handavlästa riktpunkter. De gäller bara för den angivna färdriktningen och ordinarie motiv.

## Så gjordes urvalet

Kör `python bildprov.py` i spelkatalogen med Pillow och NumPy. Skriptet läser lokala filer och hoppar över saknade bilder. Ett extra argument kan ange en katalog med kompletterande bilder under nodens namn, exempelvis `v142_158.jpg`.

Välj upp till tre långa framåtriktade par från var och en av de 20 gator som har flest lämpliga par i world-inner.json. Begränsa skillnaden i kameravinkel till 12 grader och behåll samma gatunamn. Lägg till fem spelprov som jämförelse.

Jämför gråskala i 160 × 90. Mät medelvärdet av den absoluta skillnaden i en central yta på 120 × 46 pixlar vid tre zoomlägen och små förskjutningar. Tillåt upp till tio gråstegs ljuskompensation. Lägsta avvikelsen redovisas nedan. Ljuskolumnen är skillnaden mellan hela bildernas medelljus. Båda använder skalan 0–255. Avstånd är kartmått. Höga tal är skäl för visuell granskning. De mäter varken spelartrafik eller upplevd kvalitet. Tabellen avser ändbilderna före spelmotorns övertoning.

| Plats | Från → till | Meter | Avvikelse | Ljus |
| --- | --- | ---: | ---: | ---: |
| Tullholmsvägen | v1038_1036 → v1036_1039 | 27.0 | 36.4 | 19.0 |
| Tingvallagatan | v142_158 → v158_157 | 30.7 | 35.83 | 7.6 |
| Tullhusgatan | v1000_281 → v281_129 | 42.6 | 35.04 | 2.7 |
| Herrgårdsgatan | v36_292 → v292_164 | 30.8 | 34.79 | 2.0 |
| Hamngatan | v296_129 → v129_128 | 47.8 | 33.56 | 4.1 |
| Västra Torggatan | v223_64 → v64_63 | 33.3 | 32.27 | 4.1 |
| Västra bron | v87_200 → v200_201 | 33.1 | 31.84 | 4.6 |
| Norra Strandgatan | v18_150 → v150_151 | 32.1 | 31.58 | 20.2 |
| Drottninggatan | v53_179 → v179_178 | 36.3 | 31.58 | 6.1 |
| Kungsgatan | v22_87 → v87_200 | 37.6 | 31.27 | 7.5 |
| Museigatan | v29_28 → v28_27 | 30.3 | 30.51 | 8.2 |
| Orrholmsrundan | v1184_1183 → v1183_1182 | 27.4 | 30.48 | 7.2 |
| Västra Kanalgatan | v118_117 → v117_116 | 26.8 | 29.57 | 11.2 |
| Norra Strandgatan | v17_18 → v18_150 | 35.3 | 29.54 | 6.9 |
| Drottninggatan | v54_53 → v53_179 | 36.1 | 29.47 | 6.9 |
| Parkslingan | v1117_1118 → v1118_1119 | 25.1 | 28.84 | 8.4 |
| Sandbäcksgatan | v85_84 → v84_83 | 25.8 | 28.78 | 4.1 |
| Kungsgatan | v25_22 → v22_87 | 35.9 | 28.76 | 3.1 |
| Orrholmsrundan | v1170_1172 → v1172_1173 | 27.5 | 28.41 | 6.5 |
| Västra Torggatan | v64_223 → v223_90 | 33.3 | 28.3 | 9.8 |
| Järnvägsgatan | v197_224 → v224_225 | 36.9 | 28.11 | 1.2 |
| Västra Kanalgatan | v118_119 → v119_120 | 26.8 | 28.0 | 22.6 |
| Herrgårdsgatan | v292_36 → v36_291 | 30.8 | 27.98 | 11.8 |
| Strandvägen | v1155_1154 → v1154_1153 | 25.1 | 27.93 | 1.3 |
| Orrholmsgatan | v1101_1103 → v1103_1143 | 26.7 | 27.81 | 9.0 |
| Kungsgatan | v148_149 → v149_40 | 37.1 | 27.56 | 7.3 |
| Orrholmsrundan | v1172_1170 → v1170_1171 | 27.5 | 27.32 | 3.3 |
| Tullhusgatan | v1036_1035 → v1035_1034 | 39.8 | 27.28 | 13.6 |
| Västra Torggatan | v133_132 → v132_309 | 37.2 | 25.91 | 4.5 |
| Östra Torggatan | v53_167 → v167_168 | 32.6 | 25.67 | 17.5 |
| Tingvallagatan | v236_237 → v237_238 | 29.4 | 24.96 | 10.5 |
| Orrholmsgatan | v1159_1160 → v1160_1186 | 27.4 | 24.83 | 7.4 |
| Badplatsvägen | v1049_1051 → v1051_1052 | 24.3 | 24.53 | 0.4 |
| Östra Torggatan | v53_326 → v326_327 | 36.5 | 24.31 | 5.8 |
| Tullhusgatan | v281_1000 → v1000_1001 | 42.6 | 24.2 | 4.3 |
| Östra Torggatan | v326_53 → v53_167 | 36.5 | 24.05 | 10.1 |
| Sandbäcksgatan | v0_1 → v1_2 | 28.0 | 24.01 | 7.1 |
| Sandbäcksgatan | v1_0 → v0_83 | 28.0 | 23.89 | 2.3 |
| Parkgatan | v1159_1162 → v1162_1163 | 29.3 | 23.81 | 5.9 |
| Kungsgatan | v87_22 → v22_25 | 37.6 | 23.24 | 7.8 |
| Strandvägen | v1145_1148 → v1148_1149 | 30.7 | 22.3 | 5.6 |
| Parkslingan | v1114_1115 → v1115_1116 | 25.1 | 22.09 | 7.9 |
| Badplatsvägen | v1059_1058 → v1058_1057 | 29.0 | 22.09 | 5.2 |
| Tingvallagatan | v237_236 → v236_267 | 29.4 | 21.95 | 4.9 |
| Strandvägen | v1148_1145 → v1145_1147 | 30.7 | 21.57 | 10.8 |
| Västra Kanalgatan | v119_118 → v118_117 | 26.8 | 20.89 | 0.2 |
| Parkgatan | v1170_1169 → v1169_1168 | 26.8 | 20.78 | 7.8 |
| Museigatan | v22_26 → v26_27 | 31.8 | 20.68 | 4.5 |
| Drottninggatan | v179_53 → v53_54 | 36.3 | 20.62 | 2.2 |
| Herrgårdsgatan | v292_164 → v164_217 | 30.7 | 20.59 | 0.9 |
| Orrholmsgatan | v1145_1146 → v1146_1157 | 27.4 | 20.42 | 5.7 |
| Parkgatan | v1162_1159 → v1159_1161 | 29.3 | 20.39 | 17.3 |
| Tingvallagatan | v64_155 → v155_156 | 27.3 | 20.12 | 3.2 |
| Museigatan | v28_27 → v27_26 | 26.0 | 19.59 | 6.4 |
| Järnvägsgatan | v142_154 → v154_87 | 33.7 | 19.54 | 0.6 |
| Tullholmsvägen | v1048_1049 → v1049_1050 | 28.4 | 19.46 | 3.9 |
| Älvgatan | v142_276 → v276_277 | 32.6 | 19.45 | 7.6 |
| Parkslingan | v1115_1114 → v1114_1113 | 25.1 | 19.37 | 7.1 |
| Badplatsvägen | v1058_1057 → v1057_1056 | 24.2 | 19.36 | 18.9 |
| Kungsgatan | v22_25 → v25_24 | 35.9 | 17.99 | 2.4 |
| Järnvägsgatan | v154_142 → v142_185 | 33.7 | 16.62 | 1.5 |
| Tullholmsvägen | v1049_1048 → v1048_1047 | 28.4 | 14.55 | 6.5 |
| Hamngatan | v129_128 → v128_127 | 36.8 | 13.89 | 1.3 |
| Hamngatan | v129_296 → v296_248 | 47.8 | 12.97 | 8.2 |
| Norra Strandgatan | v18_17 → v17_16 | 35.3 | 12.53 | 0.5 |
