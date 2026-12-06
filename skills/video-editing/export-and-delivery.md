# Export and delivery

Verified: 2026-12-06

Read when exporting, reframing one edit for several destinations or
writing a delivery sheet. Platform sizes, lengths, upload settings, bit
rates, safe zones and delivery ceilings are homed in
[platform-specs](../platform-specs/SKILL.md); this file holds encoding
craft and restates none of those figures. Inputs: file data (input 6),
measured loudness and mono-sum of the export (inputs 4 and 8). Output:
a delivery sheet (artifacts-sound-and-delivery.md). Whether the
moving result looks right is `person to confirm`.

## Never render above what a destination shows

Owner's rule: choose the output for each platform so nothing is
rendered higher than the requirement. Extra size is compressed away by
the platform, loses quality and costs money. Done when each export line
shows its ceiling and a reason for any gap.

1. List the destinations for the project.
2. For each, take its ceiling (largest size and top quality it really
   shows) from `skills/platform-specs/delivery-ceilings.md`. Restate no
   figure from that file; write the destination and "ceiling per
   platform-specs" in the sheet. The path is text, not a link, because
   a link into another pack's inner file fails the validator.
3. Make one master at the highest size any destination needs, and large
   enough for the tallest crop (below).
4. Cut each destination's file from that master at its own ceiling.
5. Never upscale: a file larger than its source adds no detail.
6. If the ceiling file has no row for a destination, ask for it; do not
   guess.

Over-rendering costs render time, storage, upload time and transfer
fees, and often quality, because the platform re-encodes the larger
file to its own limit with a harder squeeze than a file sent near the
ceiling. [judgment]

## Master first, then derive

1. Finish the edit at the project's native size and frame rate.
2. Export one master: an intermediate codec such as the ProRes family
   at the project frame rate [S27], 10-bit 4:2:2, the working colour
   tags, stereo or the stems the destinations need. Done when it plays
   without dropped frames and its probe matches the project.
3. Derive each destination from the master, never from another
   derivative, by crop then scale-down only.
4. Probe each export after rendering. Done when container, codec, size,
   frame rate, colour tags, channels and loudness match the sheet.

## Codecs, containers, encode settings

- A container (MP4, MOV) is the box; codecs inside hold picture and
  sound. A wrong box breaks upload even when the codec is right.
- H.264 is the common delivery codec for social and web. [S19]
  Mastering and broadcast files are heavier: an intermediate codec such
  as ProRes 422 (a lighter version, LT) [S27], or what the broadcaster's
  own specification names. [S23]
- **Two-pass against quality-targeted encoding**: two-pass fits a
  target file size or a bit rate cap (an ad server limit): pass one
  measures, pass two allocates. Quality-targeted (constant rate factor)
  fits when quality matters more than size; it has no fixed size, so
  cap the maximum rate for a platform ceiling. [judgment]
- **Profile and level**: High profile for web and social; a lower
  level (an older profile) only for old devices. Match the level to the
  frame size and rate (1080p at 30 fps needs level 4.0 or above)
  [judgment]; the platform document or its file data names the level.
- **Keyframe interval**: about 2 seconds (48 frames at 24 fps) for
  streaming and social, closed GOP, so a viewer can seek; short
  intervals (under 1 s) raise size without helping. A platform's own
  rule wins (platform-specs). [judgment]
- Variable bit rate suits web delivery; constant rate suits some
  broadcast chains. [judgment]
- A bit rate is never above its ceiling in platform-specs; if a
  platform re-encodes, a higher figure is lost.

## Frame rates

- Export at the frame rate you shot and edited; the major video
  platform says the same. [S20] Do not convert 24 to 30 for a platform;
  a conversion creates judder. Fix mixed rates once, at conform
  (conform-and-interchange.md).
- Interlaced footage is deinterlaced before upload to progressive
  platforms. [S20]
- 25 fps (PAL region) is common for broadcast in some regions; the
  Gulf's channels may use their own; ask in writing. [unverified]

## Aspect ratios and reframing one edit

1. Decide the hero ratio first: where the video lives.
2. Make the master large enough for the tallest crop. A vertical 9:16
   file at 1080 x 1920 cut from a 3840 x 2160 master uses a crop of
   1215 x 2160 (scaled down). The same cut from a 1920 x 1080 master is
   608 x 1080 and would be enlarged to 1080 x 1920, an upscale. Either
   shoot and frame the vertical as such, or shoot at 4K.
3. Reframe by keyframing a crop per shot: record `x y w h` in source
   pixels in the EDL (artifacts-picture.md). Done when the face or
   product sits at the same relative position across the shots of a
   scene.
4. Never stretch.
5. **Pillarbox or letterbox**: right when the picture must not be
   cropped (a product shown whole, a chart, a legal line at the edge), a
   destination demands one aspect ratio and the content is another, or
   a broadcaster requires the full 16:9 frame. Then place the shot
   in the frame with plain bars or a designed layout (title bar, blurred
   fill), not as a rescue for a bad crop. [judgment]
6. Re-set titles per ratio inside that destination's safe zone
   (platform-specs); broadcast graphics stay inside the 5 per cent
   graphics safe area. [S7]
7. Subtitle burn-in and logos are rebuilt per ratio. Export a clean
   version without captions or logos for repurposing.

## Colour and audio settings per destination

- **Social and web (SDR)**: BT.709 primaries, transfer and matrix,
  limited range, 4:2:0; the major video platform recommends BT.709 for
  SDR. [S12][S20] A missing tag makes players guess and shifts colour.
- **HDR**: only when the client's material and the destination both
  support it; HDR has its own tags (BT.2100). [S14] For a mixed
  audience deliver SDR.
- **Broadcast**: the broadcaster's specification governs codec, audio,
  loudness, slate and tone. [S23] Graphics and action inside the
  safe areas. [S7]
- **Broadcast audio layout**: stereo or the layout named; separate
  stems if asked (sound-finishing.md); 24-bit PCM at 48 kHz in a
  mastering file; a slate (title card with project, version, duration,
  date) and a line-up tone with the level stated, ahead of the
  programme, only where the broadcaster requires them. [judgment]
- **Web and social audio**: stereo, 48 kHz, AAC-LC; loudness from
  loudness-standards.md, measured on the export.
- **Captions**: burned in, sidecar or none, as the sheet says; files in
  video-production captions.md.

## Failure modes

- Washed-out or neon colour on a phone: a missing or wrong tag, or a
  range mismatch; compare the export's tags with the sheet.
- A file that plays but will not upload: container, edit list, or the
  index (moov atom) at the end; check platform-specs.
- Loudness changed after export: the encoder or a platform step; the
  sheet records the measured value of the file sent.
- Soft text at the destination: bit rate too low, or text under the
  size in motion-numbers.md.
- Judder: measure the exported frame rate against the master (file
  data); judging it by eye is `person to confirm`.
