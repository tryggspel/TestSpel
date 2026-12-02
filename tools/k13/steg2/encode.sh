#!/bin/sh
# Kodar innerstadens bilder för spelet: <id>.jpg (2752 px, q82) och <id>_m.jpg (1600 px, q80). Hoppar över färdiga.
# sh encode.sh [källmapp] [utmapp]
SRC=${1:-/d/Develop/Mauritz/_k13gen/inner}; OUT=${2:-/d/Develop/Mauritz/_k13gen/web/inner}
M=/d/Develop/Mauritz/_tools/imagemagick/magick.exe
mkdir -p "$OUT"
ls "$SRC" | grep '\.jpg$' | while read f; do n=${f%.jpg}; [ -f "$OUT/${n}_m.jpg" ] || echo "$n"; done |
  xargs -P 6 -I{} sh -c "'$M' '$SRC/{}.jpg' -resize 2752x -quality 82 -interlace Plane -strip '$OUT/{}.jpg' && '$M' '$SRC/{}.jpg' -resize 1600x -quality 80 -interlace Plane -strip '$OUT/{}_m.jpg'"
ls "$OUT" | grep -c '_m\.jpg$'
