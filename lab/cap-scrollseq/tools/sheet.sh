#!/bin/sh
# Contact sheet of one page at one width: tools/sheet.sh 03-beats 1440
# Output: shots/<page>-<width>-strip.jpg (six shots, 3 x 2)
P=$1; W=$2; S=${3:-900}
set -- shots/$P-$W-p*.jpg
ffmpeg -hide_banner -loglevel error -y -i $1 -i $2 -i $3 -i $4 -i $5 -i $6 \
  -filter_complex "[0][1][2][3][4][5]xstack=inputs=6:layout=0_0|w0_0|w0+w1_0|0_h0|w0_0+h0|w0+w1_h0,scale=$S:-1" \
  -frames:v 1 shots/$P-$W-strip.jpg
