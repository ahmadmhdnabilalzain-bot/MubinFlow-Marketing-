# Delivery sheet: Rimal Roastery, c0601

Master and destination files. Ceiling rule:
`skills/platform-specs/delivery-ceilings.md`. Destinations: Instagram
Reels, TikTok, YouTube Shorts. All three are the "vertical short" row
of the worked table, so the highest ceiling among them is the same
vertical master, and each destination's file is the master unchanged
(no crop, no scale, no re-encode).

Master (the code is the source: `src/`; the picture is rendered to
ProRes 422 10-bit at the project rate in `out/work/`, not committed,
and encoded once): H.264 High, 1080 x 1920, 30 fps progressive,
BT.709 limited, AAC-LC stereo 48 kHz. The brief caps the committed
master at 8 MB, so the ProRes master is a regenerable intermediate
and the committed file is the delivery master.

```
D1 rimal-reel-master.mp4   (pattern name at release:
   rim_c0601_vid_9x16_enar_v1.mp4)   master and Instagram Reels
   ceiling per platform-specs, delivery-ceilings (row: vertical short)
   cut: none, the master unchanged
   mp4 H.264 High level 4.2   30 fps progressive   closed GOP of
   60 frames (2 s), moov atom at the front
   video 1.55 Mbps (CRF 17, capped at 8 Mbps maxrate)
   yuv420p BT.709 limited (primaries, transfer, matrix, range tagged)
   AAC-LC stereo 48 kHz 192 kbps
   loudness -13.9 LUFS, -1.7 dBTP (measured on this file)
   captions burned in (on-screen text); none sidecar
   duration 15.000 s   size 3,286,711 bytes (3.1 MB; limit 8 MB)
D2 TikTok: the same file as D1, unchanged.
   ceiling per platform-specs, delivery-ceilings (row: vertical short)
D3 YouTube Shorts: the same file as D1, unchanged.
   ceiling per platform-specs, delivery-ceilings (row: vertical short)
D4 clean version (no text or logo) : not made; no repurposing plan.
```

Why one file serves three destinations: the three destinations take
the same vertical file (the pack's row 2, "Instagram, TikTok, YouTube
Shorts: the master, unchanged"). Where they differ in what they would
accept (TikTok and Instagram accept higher bit rates and sizes than
the master), the pack says never to render above what is shown.

Pointers, never figures: ceilings are not restated here. The
bit-rate row in the pack reads "8 Mbps at 30 fps"; that is applied as
a cap, and the file sits well under it (about 1.5 Mbps) because the
picture is flat colour and compresses far below the cap. This
is a gap: the pack does not say whether 8 Mbps is a floor, a
target or a cap (`11-gaps.md`).

Licence ids (final check item 23): fonts
`@fontsource/ibm-plex-sans` 5.3.0 and
`@fontsource/ibm-plex-sans-arabic` 5.3.0, SIL OFL 1.1 (`licences.md`).
Music and effects: made in code for this piece; no third-party rights.
Remotion: licence to be confirmed before client use (`licences.md`).
No identifiable person, location, stock clip or generated image.

Regenerate: `README.md` lists the commands.
