# 09 Delivery sheet

| Line | Value |
|---|---|
| Destinations | Instagram Reels, TikTok, YouTube Shorts (9:16) |
| Master rule | one master at the smallest size meeting the highest ceiling, never upscaled (`delivery-ceilings.md`, row 2) |
| Master | 1080 x 1920, 30 fps constant, 450 frames, 15.0 s |
| Files | `out/rimal-reel-en-master.mp4` (token `en`), `out/rimal-reel-ar-master.mp4` (token `ar`) |
| Full-pattern names (when released) | `rim_c0201_vid_9x16_en_v01_review_2026-12-06.mp4`, `rim_c0201_vid_9x16_ar_v01_review_2026-12-06.mp4`; id c0201 is assumed for the sample |
| Destination files | the master itself for all three; no destination needs a different size |
| Video | H.264 High, yuv420p, BT.709 tags, limited range; 3.68 Mbps average measured, 4.8 Mbps cap |
| Reason for the rate | the brief caps each file at 8 MB; the 8 Mbps worked-table target would give 15 MB. Above the 516 kbps floor and the 8 MB cap; a deviation from the 8 Mbps target, recorded |
| Keyframes | closed GOP, a keyframe every 60 frames (2 s), scene-cut keyframes off |
| Audio | AAC-LC, stereo, 48 kHz, 192 kbps; -14.4 LUFS, -1.2 dBTP |
| Container | MP4, moov first (`faststart`) |
| Length | 15.0 s, under 60 s |
| Size | under 8 MB each (see measurements) |
| Captions | none burned in beyond the on-screen words; no speech, so no sidecar; the piece's words are the title sheet (06) |
| Cover | frame 0 (the hook frame); no separate cover file made |
| Ceilings dated | 2026-12-06 (platform-specs, verified date in `delivery-ceilings.md`) |
| Rights ids | fonts: OFL (`licences.md`); sound: synthesised in code (07); picture: drawn in code; no person, place, stock clip, track |
| Version | v01, status review, 2026-12-06 |
| Release | held for the creative director and the client; not released |

The file probe against these lines is in `out/measurements.json` (`files`)
and in the check report (10), item 27.
