# Export and delivery

Verified: 2026-12-06

Read when exporting, reframing one edit for several destinations or
writing a delivery sheet. Platform sizes, lengths, safe zones and upload
limits are in [platform-specs](../platform-specs/SKILL.md); this file
holds only encoding craft and states no platform figure that file
holds. Inputs: technical data, measured loudness of the export
([inputs.md](inputs.md)). Output: a delivery sheet
([artifacts-sound-and-delivery.md](artifacts-sound-and-delivery.md)).

## Master first, then derive

1. Finish the edit at the project's native size and frame rate.
2. Export one high-quality master: an intermediate codec such as
   the ProRes family at the project frame rate [S27], full
   resolution, stereo, the working colour tags. Done when it plays
   without dropped frames and its probe matches the project.
3. Derive each destination from the master, never from another
   derivative. Done when each derivative's delivery-sheet line is
   filled.
4. Probe each export after rendering. Done when container, codec,
   size, frame rate, colour tags, channels and loudness match the sheet.

## Never render above what a destination shows

Owner's rule: choose the output for each platform so nothing is
rendered higher than the requirement. Extra size is compressed away by
the platform, loses quality and costs money. Done when each export line
shows its ceiling and a reason for any gap.

1. List the destinations for the project.
2. For each, take its ceiling (largest size and top quality it really
   shows) from `skills/platform-specs/delivery-ceilings.md`. Restate no
   figure from that file; write the destination and "ceiling per
   platform-specs" in the sheet. The path is given as text, not a link,
   because a link into another pack's inner file fails the validator.
3. Make one master at the highest size any destination needs.
4. Cut each destination's file from that master at its own ceiling.
5. Never upscale: a file larger than its source adds no detail.
6. If the ceiling file is missing, ask for it; do not guess.

Over-rendering costs: render time, storage, upload time and transfer
fees, and often quality, because the platform re-encodes the larger
file to its own limit with a harder squeeze than a file sent near the
ceiling. [judgment]

## Codecs and containers in plain terms

- A container (MP4, MOV) is the box; the codecs inside hold picture and
  sound. A wrong box breaks upload even when the codec is right.
- H.264 is the common delivery codec for social, web and many
  broadcasters' proxies. [S19] A platform's published upload guidance
  gives one example: MP4, H.264 High profile, progressive scan, closed
  GOP of half the frame rate, 2 consecutive B-frames, CABAC, 4:2:0, AAC-LC
  audio at 48 kHz, moov atom at the front, no edit lists. [S20]
- Mastering and broadcast files are heavier: 10-bit 4:2:2 in an
  intermediate codec such as ProRes 422 (a lighter version, LT, is
  smaller). [S27] A broadcaster's own specification governs. [S23]
- Variable bit rate suits web; constant suits some broadcast chains.

## Frame rates

- Export at the frame rate you shot and edited. [S20] Do not convert
  24 to 30 for a platform; a conversion creates judder.
- Interlaced footage is deinterlaced before upload to progressive
  platforms; broadcasters may ask for interlaced or progressive; read the
  spec. [S20]
- Mixed rates in one timeline: convert the odd ones once with
  frame blending off and motion-compensated retiming only if they
  stay clean; check the finished file for judder. [judgment]
- 25 fps (PAL region) is common for broadcast in some regions; the
  Gulf's channels may use their own; ask in writing. [unverified]

## Bit rates

- A platform's recommended video bit rates for upload, as an example:
  SDR 1080p 8 Mbps at standard frame rates and 12 Mbps at high frame
  rates; 1440p 16 and 24 Mbps; 2160p 35 to 45 and 53 to 68 Mbps; HDR
  1080p 10 Mbps. [S20]
- Stereo audio at 384 kbps, mono 128 kbps, 5.1 at 512 kbps. [S20]
- Social destinations re-encode again: export a little richer than
  the platform stream, near the platform's upload values; extra
  bit rate does not survive. Read the current figure in
  platform-specs before each delivery.
- Never use a bit rate lower than the destination's recommendation
  for flat colour and fine text (Arabic titles smear first).

## Aspect ratios and reframing one edit

1. Decide the hero ratio first: the place the video lives (vertical for
   phone feeds, 16:9 for web and TV).
2. Shoot or frame for safe: keep the key subject inside the middle
   third of a frame so it survives a vertical crop (video-production
   phone-shooting.md).
3. Reframe by keyframing a crop per shot: record `x`, `y`, `scale` in
   pixels of the source in the EDL. Done when the face or product sits
   at the same relative position across the shots of a scene.
4. Never stretch. Do not letterbox a 16:9 video inside a vertical
   frame unless the layout is intended and designed (title bars, blurred
   fill are acceptable as a layout, not as a rescue). [judgment]
5. Re-set titles per ratio inside that destination's safe zone
   (platform-specs): a title that fits 16:9 is often under an interface
   in 9:16.
6. A 1:1 or 4:5 derivative is cropped from the vertical or horizontal
   master by keyframes, not by a new edit. Done when the sheet lists each
   crop.
7. Subtitle burn-in and logos are rebuilt per ratio; export a clean
   version without captions or logos for repurposing.

## Colour and audio settings per destination

- **Social, web (SDR)**: BT.709 primaries, transfer and matrix tags,
  limited range, 4:2:0. [S12][S20] A missing tag makes phones guess
  and shifts colour.
- **HDR**: only when the client's material and the destination both
  support it; HDR has its own tags and bit rates. [S14][S20] For a
  mixed audience deliver SDR.
- **Broadcast**: the broadcaster's specification: codec, audio layout,
  loudness, safe areas, slate and bars. [S23] Graphics inside the graphics
  safe area; action in the action safe area. [S7]
- **Audio**: stereo, 48 kHz, AAC for web and social; loudness from
  [loudness-standards.md](loudness-standards.md), measured on the
  export file.
- **Captions**: burned in, sidecar or none, as the sheet says; files in
  video-production captions.md.

## Delivery sheet example

```
Delivery sheet  Rimal Roastery  c0142   master: ProRes 422, 24 fps
D1 rim_c0142_vid_9x16_ar_v2.mp4  vertical social
   mp4 H.264 High, 1080x1920, 24 fps progressive, 12 Mbps VBR,
   yuv420p BT.709 limited, AAC-LC stereo 48 kHz 192 kbps
   loudness -14.2 LUFS, -1.4 dBTP (measured)  captions burned in
   platform-specs: vertical short-form spec used
D2 rim_c0142_vid_16x9_en_v2.mp4  web 16:9
   mp4 H.264 High, 1920x1080, 24 fps, 8 Mbps, yuv420p BT.709,
   AAC-LC stereo 48 kHz 384 kbps  loudness -14.0 LUFS, -1.2 dBTP
D3 rim_c0142_vid_clean_9x16_ar_v2.mov  clean, no text or logo
   ProRes 422, 1080x1920  for repurposing
```

## Failure modes

- Washed-out or neon colour on a phone: a missing or wrong tag or a
  range mismatch. Compare the tags on the export with the sheet.
- A file that plays but will not upload: container, edit list,
  moov atom at the end.
- Loudness changed after export: the encoder or a platform step; the
  delivery sheet records the measured value of the file sent.
- Text soft at the destination: bit rate too low or text smaller than
  44 pixels in a 1080-wide frame.
