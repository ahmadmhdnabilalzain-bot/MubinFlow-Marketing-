#!/bin/sh
# Probe and measure the export, then collect out/measurements.json.
set -e
F=out/rimal-reel-master.mp4
W=out/work
ffprobe -v error -show_entries \
  stream=codec_type,codec_name,profile,level,pix_fmt,width,height,\
avg_frame_rate,bit_rate,color_range,color_space,color_primaries,\
color_transfer,sample_rate,channels,start_time,duration \
  -show_entries format=format_name,duration,size,bit_rate \
  -of json $F > $W/probe.json
python3 tools/measure_picture.py $F > $W/pic.json
python3 tools/measure_text.py $F > $W/text.json
node tools/collect.mjs
