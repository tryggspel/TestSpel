# Bildkontroll 10 och 11

Kör `node bildkontroll.mjs > rapport.json` i spelkatalogen med Python 3 och Pillow. Ett frivilligt argument är en katalog med kompletterande fotografier under respektive bildnamn. Saknade par hamnar i rapportens missing-lista.

Kontrollen använder world-inner.json och befintliga mobilbilder. 1 267 foton täckte 1 233 direktpar utan angiven sväng eller separat färdväg. Tre alternativa mellanbilder ger sex extra delpar. Inga direktpar i urvalet saknade bilder. Berättelsevarianter, tillfälliga händelser och längre hopp ingår inte. Webbläsaren analyserar de faktiskt laddade bilderna, så upplösning, andra motiv och olika nerskalning kan ge andra värden.

| Profil | Bildpar |
| --- | ---: |
| A | 47 |
| B | 221 |
| C | 920 |
| D | 51 |

## Granska visuellt

De tre första sträckorna är manuellt markerade. Övriga är automatiska varningar. Ljus är förändringen av medelljus i gråsteg. Lokal skillnad är högsta medelavvikelse i ett enskilt bildfält efter begränsad ljuskompensation. Siffrorna mäter inte spelkänsla och kan inte bekräfta att ett särskilt föremål saknas.

| Gata | Från | Till | Ljus | Lokal skillnad |
| --- | --- | --- | ---: | ---: |
Tullhusgatan | v1000_281 | v281_129 | 3 | 73
Tullholmsvägen | v1038_1036 | v1036_1039 | -18 | 59
Tingvallagatan | v142_158 | v158_157 | -7 | 57
Kungsgatan | v93_92 | v92_91 | 1 | 101
Pråmkanalen | v9206_0 | v9206_4 | -7 | 101
Tingvallabron | v209_210 | v210_211 | -7 | 97
Kungsgatan | v94_159 | v159_165 | -6 | 95
Kungsgatan | v25_24 | v24_23 | 2 | 88
Östra Torggatan | v189_190 | v190_207 | -35 | 86
Hamngatan | v127_126 | v126_180 | -6 | 85
Hamngatan | v128_127 | v127_126 | 14 | 85
Orrholmsrundan | v1183_1184 | v1184_1185 | -24 | 85
Skvaltkvarnen | v9107_0 | v9107_4 | -5 | 85
Klipporna | v9302_0 | v9302_4 | 4 | 85
Bjurbäcksgatan | v98_97 | v97_96 | -6 | 83
Tullhusgatan | v1014_1016 | v1016_1018 | 13 | 82
Kungsgatan | v31_32 | v32_30 | 5 | 81
Holken | v9104_0 | v9104_4 | -4 | 81
Kungsgatan | v30_32 | v32_31 | 21 | 80
Tullhusgatan | v1035_1036 | v1036_1037 | -25 | 76
Tullholmsvägen | v1036_1039 | v1039_1044 | 15 | 75
Naturum vid älven | v9110_0 | v9110_4 | -13 | 75
Museigatan | v261_260 | v260_139 | 10 | 74
Glasbruksbron | v9207_0 | v9207_4 | 5 | 74
Museigatan | v307_260 | v260_139 | 22 | 73
Orrholmsrundan | v1085_1086 | v1086_1087 | -21 | 72
Södra Kyrkogatan | v109_108 | v108_140 | 11 | 71
Tingvallabron | v208_209 | v209_210 | 31 | 71
Färjelägesstigen | v1097_1094 | v1094_1093 | 15 | 71
Sandgrundsbron | v192_46 | v46_47 | -19 | 70
Museigatan | v260_307 | v307_261 | 8 | 70
Östra Kyrkogatan | v144_143 | v143_40 | 18 | 69
Terrassen | v9103_0 | v9103_4 | 9 | 69
Orrholmsrundan | v1086_1085 | v1085_1060 | -10 | 68
Kungsgatan | v92_91 | v91_90 | 11 | 67
Innerstaden | v205_204 | v204_205 | 4 | 67
Herrgårdsgatan | v291_36 | v36_292 | -3 | 67
Västra Kyrkogatan | v35_34 | v34_33 | 2 | 66
Parkslingan | v1120_1119 | v1119_1118 | 18 | 66
Västra Kyrkogatan | v36_35 | v35_34 | 8 | 65
Västra Torggatan | v20_21 | v21_82 | -6 | 64
Kungsgatan | v32_30 | v30_37 | 1 | 64
Bjurbäcksgatan | v97_98 | v98_99 | 2 | 64
Eneströmsgatan | v298_299 | v299_300 | 4 | 64
Innerstaden | v323_322 | v322_321 | 12 | 64
Tullhusgatan | v1031_1032 | v1032_1033 | -8 | 64
Västra Kyrkogatan | v34_35 | v35_36 | -1 | 63
Västra Kyrkogatan | v33_30 | v30_32 | -11 | 62
Södra Kyrkogatan | v318_317 | v317_176 | 5 | 58
Kungsgatan | v216_215 | v215_214 | -5 | 57
Slalombacken | v9303_0 | v9303_4 | 3 | 56
