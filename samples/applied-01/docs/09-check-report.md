# Check report: rim_c0601_vid_9x16_enar_v1

Final check of `skills/video-editing/final-check.md`, on the exported
file `out/rimal-reel-master.mp4` (the file, not the timeline). Every
number comes from `out/measurements.json`, made by `tools/measure.sh`
(FFmpeg 6.1.1, ffprobe, NumPy on decoded frames). Frames were looked
at as stills: contact sheet `out/contact-sheet.png` (twelve frames),
the five cuts and the first and last frames, and one frame every half
second (`out/work/fr`, not committed). The writer cannot watch or hear
the file: motion, sound, Arabic lettering and taste are
`person to confirm`. Inputs 1, 7, 9, 11 and 12 do not exist for a
silent drawn piece (no transcript, no skin, no recorded sound, no
speech, no voice stem).

Counts (final run, 30 items, no blank): pass 17, fail 2, not checked 5,
person to confirm 6. Pass: 1, 2, 3, 4, 6, 7, 9, 11, 12, 14, 17, 18, 19
(strings), 23, 26, 27, 30. Fail: 20, 28. Not checked: 10, 13, 15, 16,
25. Person to confirm: 5, 8, 21, 22, 24, 29.

## Final run

### Picture and cut
1 jump cuts. Input 10. pass. No footage: five cuts, each a change of
  scene; difference scores 0.354 to 0.811 (mean absolute difference of
  all pixels, 0 to 1), none under 0.35.
2 flash frames. Input 10. pass. Shortest shot 45 frames (S3); 0 of 6
  shots under 3 frames.
3 black or frozen frames. Input 10. pass. No two consecutive
  identical frames in the 450 (list empty); mean luminance
  lowest 0.0115 (the dark ground, with content on it). First frame and
  last frame carry content (f0, f449).
4 pace. Inputs 3 and 11. pass. Detector found 5 cuts, at f60, 150, 195,
  270, 360, the same as the edit list (06). Longest stretch with
  nothing new: the last 1.3 s of the end card (planned hold). Two
  foreground animations at most at once (code review); ambient
  motion (sky, route dashes, door push, stamp ring) not counted.
5 continuity. person to confirm. Box continuity f194 to f195 (end of
  S3, start of S4) looked at as stills: same size, place, sticker.
  The match on the move is a judgement of motion.
6 safe zones. pass. Measured text boxes on decoded frames: T01
  [80, 963, 1003, 1221]; T03 and T03b [74, 905, 1005, 1241]; T04 [77,
  1074, 1008, 1231]; end card [76, 480, 1005, 1239]; the zone is
  x 65 to 1015, y 269 to 1248. All inside. The compact mark sits at
  x 72, y 285.
7 frame size and rate. pass. 1080 x 1920, 30/1 fps, 450 frames.

### Sound
8 pops and clicks. person to confirm. Largest sample step within 5 ms
  of each cut: 0.33, 0.44, 0.42, 0.44, 0.30 (full scale 1.0); the file
  maximum is 0.47. The steps are on drum and tick onsets that are the
  design, so numbers cannot separate a click from an onset: a person
  listens at 2.0, 5.0, 6.5, 9.0 and 12.0 s.
9 clipping. pass. Longest full-scale run 0 samples; sample peak
  -1.8 dBFS.
10 sync. not checked: input 9 (no detector was run on the export). By
  construction each cue is on the frame of its cause (06).
11 loudness. Input 4 on the export. pass. -13.9 LUFS integrated,
  -1.7 dBTP, loudness range 2.8 LU, maximum short-term -12.7 LUFS,
  maximum momentary -11.5 LUFS; FFmpeg `ebur128` with `peak=true`.
12 silence. pass. Head 0.0 s, tail 0.02 s.
13 speech over music. not checked: there is no speech. (Stems before
  the bus: music -11.8 LUFS, effects -16.0 LUFS, gain-matched.)
14 mono. Input 8. pass. Mono sum -14.0 LUFS against -13.9 stereo.

### Colour
15 shot match. not checked: no footage, no shots to match.
16 skin. not checked: no skin in the piece.
17 tags. pass. yuv420p, BT.709 primaries, transfer and matrix, limited
  range (`tv`), High profile, as the delivery sheet.
18 brand colours. pass. Grounds sampled in the export at f0 and f400
  (cream), f100 and f230 (black), f330 (orange): every channel within 2
  levels of F5EEE3, 1B1613, C8682F. Text colour sampled against
  ground: black on cream 15.59:1 (T01), cream on black 15.58:1 (T03),
  black on orange 4.63:1 (T04), black on cream 15.53:1 (end card), all
  at least 4.5:1. Palette share of pixels (within 12 levels): cream
  38.9 per cent, black 32.1, orange 17.7; the rest are derived tones.

### Text and legal
19 typos. pass for strings, person to confirm for Arabic.
  `node tools/copycheck.mjs`: 16 of 16 on-screen strings are found
  verbatim in `02-script.md` and `05-title-sheet.md`. A person who
  reads Arabic proof-reads every Arabic row: `person to confirm`.
  (Counted once, as pass; the Arabic read is carried in item 21.)
20 names, roles and holds. fail. No names or roles. Holds against the
  reading-time formula (bilingual: longer reading time plus 0.5 s),
  in to cut: T01 2.0 s of 1.7 pass; T03 2.3 s of 2.0 pass; T04 2.7 s
  of 2.3 pass; T05 2.4 s of 2.3 pass; T03b 2.1 s of 2.6 fail; T06
  1.6 s of 3.1 fail. Action: agent, with the creative director. T03b
  needs a longer shot 4 (one beat more, 15 frames, taken from shot 5)
  or a shorter line; T06 cannot fit a 3 second end card, because the
  promise line is fixed copy of nine words. Not fixed here: see
  `11-gaps.md`, gap 5. Both lines repeat information given in larger
  type (T03b in T05; T06 is the standing line of the brand).
21 direction. person to confirm. Every Arabic row is `dir="rtl"
  lang="ar"` in `src/Card.tsx`; frames show Arabic right-aligned above
  English left-aligned on all five cards (contact sheet). Whether the
  letters join and read correctly, that the shadda sits right on
  محمّصة and that the full stops sit at the left end of the Arabic
  lines is `person to confirm` at 00:00:00:00, 00:00:06:21,
  00:00:09:09, 00:00:12:18 and 00:00:13:12.
22 legal lines. person to confirm. The qualifier "Dubai: orders by
  Sunday, 10 pm" shows with the Tuesday claim (T03b, 2.1 s); no price,
  discount or prize is shown, so no permit applies; the three
  operations claims are logged "needs document" (02) and a person
  must hold the proof before any release.
23 consent and licence ids. pass. Fonts: `@fontsource/ibm-plex-sans`
  5.3.0 and `@fontsource/ibm-plex-sans-arabic` 5.3.0 (SIL OFL 1.1,
  `licences.md`); music and effects synthesised in code; no person,
  location, stock clip or generated image.
24 flashing. person to confirm. Measured (input 13, on 270 x 480
  frames): five frame pairs change over 25 per cent of the picture by
  0.1 or more of relative luminance (the five cuts, at least 1.5 s
  apart, none an opposing pair inside one second); flashes in the
  worst second: 0. A person confirms on the finished file.
25 captions. not checked: no speech, so no caption track; the
  on-screen text is the message and is itself the caption layer.
26 disclosure. pass. No AI-generated image, voice or video; the
  picture is code and the sound is synthesised; nothing to label.

### Delivery
27 file probe. pass. mp4; H.264 High, level 4.2, yuv420p, 1080 x 1920,
  30 fps, 1.55 Mbps video; AAC-LC stereo 48 kHz 192 kbps; 15.000 s;
  3,286,711 bytes. Matches `08-delivery-sheet.md`.
28 name. fail. The brief fixes the file name `rimal-reel-master.mp4`;
  the creative file pattern asks `rim_c0601_vid_9x16_enar_v1.mp4`.
  Action: person at release (rename; no re-render).
29 plays on a phone, a laptop and a TV. person to confirm.
30 clean version. pass. No repurposing plan asks for one; none made.

## History: what failed first, and what was done

Run 1 (first full render of all six shots, then the first mix and
export), found by the checks and the stills, in order:
- Item 3 fail: 42 identical frames in shot 5 (f318 to f359), 37 at the
  end (f413 to f449), 11 at f289 to f299, and others; the held cards
  left the picture frozen. Fix: ambient motion that never stops (door
  push-in, route dashes, star twinkle, turning stamp ring, bean and
  sky running to the last frame). Re-run: no run of 3 or more.
- Item 21 and legibility, seen in stills: the Arabic offer line wrapped
  over the English line (80 px too wide). Fix: Arabic wording without
  "يوم", 80 px; re-run: the end-card text box [76, 480, 1005, 1239].
- Picture, seen in stills: the box on the doorstep disappeared against
  the black door; the end card's first frame was blank cream. Fix: a
  cream door in a black frame, a black step, the stamp visible at 35
  per cent on the first frame.
- Item 11 borderline: first export measured -13.9 LUFS but true peak
  -1.0 dBTP (the limit itself) and the limiter worked about 3.9 dB.
  Fix: effects trimmed 6 dB, a 2.5:1 bus compressor, true-peak ceiling
  -2 dBTP; re-run: -13.9 LUFS, -1.7 dBTP, limiter about 1.7 dB.
- Item 27 detail: x264 chose level 5.1 for a 1080p30 file. Fix: level
  4.2 fixed; re-run: probe shows 42.
- Items 18 and legibility: supporting lines were 36 and 40 px, under
  the 44 px floor of the pack. Fix: T03b to 48 (Arabic) and 44 (English) px, T06
  to
  44 and 40 px (English 40 is still under 44 and is accepted: the
  promise line is a brand line; recorded in gap 4).
- Item 20: T03b and T06 fail the reading-time formula in run 1 and
  in the final run. Not fixed (above).
Run 2 is the final run in this report. Images and numbers of run 1 are
not kept, except the contact sheet (`out/work/contact-v1.png`, not
committed) and the first export (`out/work/master-v1.mp4`, not
committed).

## Person to confirm, together
Listening on a phone speaker, laptop and earphones; the motion on a
phone; Arabic lettering and sense in all seven Arabic strings; whether
the stamp's Arabic centre reads right inside a circle; the optical
match of Arabic and Latin sizes; flashing on the finished file;
clicks at the five cuts; plays on a phone, laptop and TV.
