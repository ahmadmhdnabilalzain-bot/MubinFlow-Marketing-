#!/bin/sh
# Encode the master: picture.mov (ProRes 422) + mix.wav -> H.264 + AAC.
# Ceiling: the vertical-short row of platform-specs/delivery-ceilings.md
# (1080 x 1920, kept frame rate, 8 Mbps cap, AAC-LC stereo 48 kHz).
set -e
W=out/work
ffmpeg -hide_banner -nostats -y -i $W/picture.mov -i $W/mix.wav \
  -map 0:v -map 1:a \
  -vf "scale=in_range=tv:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -profile:v high -level:v 4.2 -preset veryslow -crf 17 \
  -maxrate 8M -bufsize 16M -g 60 -keyint_min 60 -sc_threshold 0 \
  -x264-params open-gop=0 -r 30 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -color_range tv -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart -t 15 out/rimal-reel-master.mp4
