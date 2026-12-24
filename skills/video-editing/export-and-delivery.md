# Export and delivery

Verified: 2026-12-14 (YouTube, Apple, ITU, EBU and SVT pages
re-read that day, S17650 to S17657)

Read when exporting, reframing one edit for several destinations or
writing a delivery sheet. Platform sizes, lengths, upload settings, bit
rates, safe zones and delivery ceilings are homed in
[platform-specs](../platform-specs/SKILL.md); this file holds encoding
craft and restates none of those figures. Inputs: file data (input 6),
measured loudness and mono-sum of the export (inputs 4 and 8). Output:
a delivery sheet (artifacts-sound-and-delivery.md). Whether the
moving result looks right is `viewer-or-check`.

## Never render above what a destination shows

Owner's rules: the film is made once and each platform gets that
film in its size (ledger 4df); choose the output for each platform so
nothing is rendered higher than the requirement. Extra size is
compressed away by the platform, loses quality and costs money. Done
when each export line shows its ceiling and a reason for any gap.

1. List the destinations for the project.
2. For each, take its ceiling (largest size and top quality it really
   shows) from `skills/platform-specs/delivery-ceilings.md`. Restate no
   figure from that file; write the destination and "ceiling per
   platform-specs" in the sheet. The path is text, not a link, because
   a link into another pack's inner file fails the validator.
3. Make one master at the highest delivery size any destination needs,
   never above 1080p (1920 wide).
4. Cut each destination's file from that master at its own ceiling.
5. Never enlarge past the source to look sharper: it adds no detail. One
   case is allowed: a plain resize of a 720p shot inside a 1080p film. No
   generation upscaler.
6. If the ceiling file has no row for a destination, ask for it; do not
   guess.

Over-rendering costs render time, storage, upload time and transfer
fees, and often quality, because the platform re-encodes the larger
file to its own limit with a harder squeeze than a file sent near the
ceiling. [judgment]

## Master first, then derive

1. Finish the edit at the project's native size and frame rate.
2. Export one master: an intermediate codec such as the ProRes family
   at the project frame rate [S27][S17651], 10-bit 4:2:2, the working colour
   tags, stereo or the stems the destinations need. Done when it plays
   without dropped frames and its probe matches the project.
3. Derive each destination from the master, never from another
   derivative, by crop then scale-down only.
4. Probe each export after rendering. Done when container, codec, size,
   frame rate, colour tags, channels and loudness match the sheet.

## Codecs, containers, encode settings

- A container (MP4, MOV) is the box; codecs inside hold picture and
  sound. A wrong box breaks upload even when the codec is right.
- H.264 is the common delivery codec for social and web. [S19][S17654]
  Mastering and broadcast files are heavier: an intermediate codec such
  as ProRes 422 (a lighter version, LT; 422 runs at 66 per cent of the
  HQ data rate) [S27][S17651], or what the broadcaster's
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
- **Keyframe interval**: closed GOP always. The major video platform's
  own page, read 14 Dec, asks for a GOP of half the frame rate (a
  keyframe every 0.5 s: 12 frames at 24 fps), High Profile, 2
  consecutive B frames, CABAC, 4:2:0 and MP4 with no edit lists and the
  moov atom at the front [S17650]. A longer interval (about 2 s) only
  where the destination's own page names none. A platform's own rule
  wins (platform-specs).
- Variable bit rate suits web delivery; constant rate suits some
  broadcast chains. [judgment]
- A bit rate is never above its ceiling in platform-specs; if a
  platform re-encodes, a higher figure is lost.

## Frame rates

- Export at the frame rate you shot and edited; the major video
  platform says the same: 24, 25, 30, 48, 50 and 60 are common, others
  accepted. [S20][S17650] Do not convert 24 to 30 for a platform;
  a conversion creates judder. Fix mixed rates once, at conform
  (conform-and-interchange.md), with true in-between frames, never
  repeated ones.
- Our films: 24 fps for a cinematic film, 30 to 60 for all other
  movement. A station's own sheet wins for its file only.
- Interlaced footage is deinterlaced before upload to progressive
  platforms (1080i60 to 1080p30). [S20][S17650]
- We make no broadcast master; if a client's station asks for its own
  rate (25 fps, say), get its sheet in writing.

## Aspect ratios and reframing one edit

1. Decide the hero ratio first: where the video lives.
2. Make the source large enough for the tallest crop. A vertical 9:16
   file at 1080 x 1920 cut from a 3840 x 2160 master uses a crop of
   1215 x 2160 (scaled down). The same cut from a 1920 x 1080 master is
   608 x 1080 and would be enlarged to 1080 x 1920, an upscale. Either
   the client films and frames the vertical as such, or films at 4K (a
   capture setting only). Every export stays at its delivery size:
   films are 1080p or 720p only, never 4K.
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
   graphics safe area (EBU R 95: action 3.5 per cent, graphics 5 per cent).
   [S7][S17656]
7. Subtitle burn-in and logos are rebuilt per ratio. Export a clean
   version without captions or logos for repurposing.

## Colour and audio settings per destination

- **Social and web (SDR)**: BT.709 primaries, transfer and matrix,
  limited range, 4:2:0; the major video platform recommends BT.709 for
  SDR (BT.709-6 in force). [S12][S20][S17650][S17652] A missing tag makes
  players guess and shifts colour.
- **HDR**: only when the client's material and the destination both
  support it; HDR has its own tags (BT.2100-3 in force). [S14][S17653] For a
  mixed
  audience deliver SDR.
- **Broadcast**: the broadcaster's specification governs codec, audio,
  loudness, slate and tone. [S23] Graphics and action inside the
  safe areas. [S7]
- **Broadcast audio layout**: stereo or the layout named; separate
  stems if asked (sound-finishing.md); 24-bit PCM at 48 kHz in a
  mastering file; a slate (title card with project, version, duration,
  date) and a line-up tone with the level stated, ahead of the
  programme, only where the broadcaster requires them. [judgment]
- **Web and social audio**: stereo, 48 kHz, AAC-LC (the major video
  platform also takes Opus) [S17650]; loudness from
  loudness-standards.md, measured on the export.
- **Captions**: burned in, sidecar or none, as the sheet says; files in
  video-production captions.md.

## HEVC beside H.264

- H.265 (HEVC) is a published codec beside H.264. [S19][S47][S17654][S17655] It
  usually
  holds similar quality at a lower bit rate and is common for 10-bit and
  HDR files and for phone footage; H.264 plays on the widest range of
  devices and tools. [judgment]
- Choose by the destination: use HEVC only where the destination's spec
  asks for it or accepts it (platform-specs, or the broadcaster's own
  specification [S23][S17657]); otherwise deliver H.264. Do not restate a
  destination's codec list here.
- A phone-shot HEVC source is edited on proxies and exported to the
  destination's codec, never passed through by default.

## Validating the exported file

- **No stray frame at the head or tail.** The first and last frames of the
  export (input 2) equal the first and last frames of the approved cut: no
  frame of a previous shot, no black or leader, no extra frame. The
  duration (input 6) equals the approved length to the frame. Fix: trim to
  the exact frame and re-export.
- **A corrupt or truncated section.** The inputs show it as: a duration
  (input 6) shorter than the approved cut, or audio and video streams of
  different length; a decode error reported by the probe; a run of
  frozen or black frames (input 3, input 10) that the approved cut does
  not have; silence at the tail (input 5) where the cut has sound. Fix:
  re-export from the master; never patch the damaged file.
- **The file matches the approved cut.** Record at approval: the frame
  count (duration times frame rate), the duration, and a checksum of the
  approved render, in the delivery sheet (media-management.md). The file
  sent has the same checksum, and so is that file. If a file is
  re-encoded for another destination, it cannot share the checksum: compare
  the frame count and duration to the approved cut, the difference scores
  of sampled frames against the approved render (input 10: low and equal
  at the same timecodes) and the loudness within 0.1 LU (inputs 4, 8). A
  difference is a new version, not a silent fix.
- Whether it plays correctly on a phone, laptop and TV is
  `viewer-or-check` (final-check.md item 29).

## Failure modes

- Washed-out or neon colour on a phone: a missing or wrong tag, or a
  range mismatch; compare the export's tags with the sheet.
- A file that plays but will not upload: container, edit list, or the
  index (moov atom) at the end; the major platform asks for no edit
  lists and the moov atom at the front [S17650]; check platform-specs.
- Loudness changed after export: the encoder or a platform step; the
  sheet records the measured value of the file sent.
- Soft text at the destination: bit rate too low, or text under the
  size in motion-numbers.md.
- Judder: measure the exported frame rate against the master (file
  data); judging it by eye is `viewer-or-check`.

## Choosing

- One master, then each destination from it at its own ceiling; never
  from another derivative, never above what the destination shows.
- Social and web: H.264 High, closed GOP at half the frame rate, 4:2:0,
  BT.709, AAC-LC 48 kHz, MP4 with the index at the front. Choose
  two-pass only for a size cap; quality-targeted with a rate cap
  otherwise.
- Broadcast: the broadcaster's own specification beats this file; ask
  for it in writing and record it on the sheet.
- HEVC only where the destination names it; a phone HEVC source is
  edited on proxies and exported to the destination's codec.
- Pillarbox or letterbox only for content that must not be cropped; a
  bad crop is fixed at the edit, not hidden by bars.
- Never convert the frame rate to suit a platform, and never restate a
  platform's figure here: platform-specs holds it.
