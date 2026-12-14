# Sound and delivery artifacts

Read when writing a mix sheet, a delivery sheet or a check report.
Grade notes and the title sheet are in
[artifacts-look-and-titles.md](artifacts-look-and-titles.md). Examples
use the fictional Rimal Roastery.

## Mix sheet

Definition: the record of every sound decision and the measured result
of the exported file. Done when the measured numbers come from the
exported file, not the timeline, and each sits inside its target.

Fields: `project`, `version`, `destination`; per stem: `source`,
`clean-up` applied, `level` in LUFS (short-term, while speech is
present), `eq` (frequency, dB, width), `dynamics` (ratio, threshold in
dBFS, attack and release in ms), `duck` (depth in dB, attack, release);
then `measured` on the exported file: integrated LUFS, true peak dBTP,
loudness range LU, maximum short-term LUFS, mono-sum LUFS, stem gap in
dB, head and tail silence in seconds; `target` and `pass` per measure;
`tool` and its settings. Each effect gets a row: `effect id`, `track`,
`in`, `length` in frames, `high-pass`, `level` in dB against the voice
stem, `duck source`, `layers` (sound-design.md).

```
Mix sheet  rim_c0142_vid_9x16_ar_v2   dest: vertical social
A1 voice  hum notch 50 Hz and 100 Hz; high-pass 80 Hz; compression
   2:1 above -24 dBFS, attack 20 ms, release 120 ms
   level -15 LUFS short-term, speech present
A2 music  unducked bed -23 LUFS (8 dB under voice); duck 8 dB, attack
   80 ms, release 400 ms; ducked level -31 LUFS; 3 dB cut at 2-4 kHz
A3 effects  FX1 steam accent: in 00:00:03:00, 12 frames, high-pass
   200 Hz, level -8 dB against the voice stem, duck source voice,
   layers body and transient
measured (exported mp4, loudness filter, two passes)
  integrated -14.2 LUFS      target about -14       pass
  true peak -1.4 dBTP        target at most -1      pass
  mono-sum -14.9 LUFS        within 3 LU of stereo  pass
  stem gap voice to ducked music 16.1 dB  target 12 to 18  pass
  loudness range 5.1 LU      no target              recorded
  head silence 0.0 s, tail 0.4 s                    pass
```

## Delivery sheet

Definition: one document fixing every export of one project: for each
destination, the file, its encoding, colour and audio, its name, its
ceiling and its measured result. Done when each file has been probed
after rendering, matches its line, and no value is above its
destination's ceiling.

Header: the master (codec, size, frame rate, colour tags, audio) and,
for each derivative, how it is cut from the master (crop rectangle in
master pixels, then scale).

Fields per destination: `destination`; `ceiling` (written "per
platform-specs, delivery-ceilings", never a figure); `file name`;
`container`; `video codec and profile`; `cut from master` (crop x y w h
and the scale applied); `resolution`; `frame rate` and `scan`; `bit
rate and mode`; `pixel format`; `colour primaries, transfer, matrix,
range`; `audio codec, channels, sample rate, bit rate`; `loudness target
and measured`; `captions` (burned, sidecar, none); `duration`; `size`.

```
Delivery sheet  Rimal Roastery  c0142
source (live shoot at 4K): ProRes 422, 3840 x 2160, 24 fps progressive,
  BT.709 limited, PCM 24-bit stereo 48 kHz. Vertical cuts crop
  1215 x 2160 from it.
  No export is above its delivery size (4K only on a written brief).
D1 rim_c0142_vid_9x16_ar_v2.mp4  vertical social
   ceiling per platform-specs, delivery-ceilings (row: vertical short)
   cut: crop 1300 0 1215 2160, scale to 1080 x 1920 (downscale, no
   upscale)  mp4 H.264 High  24 fps progressive  8 Mbps VBR
   yuv420p BT.709 limited  AAC-LC stereo 48 kHz 192 kbps
   loudness -14.2 LUFS, -1.4 dBTP (measured)  captions burned in
D2 rim_c0142_vid_16x9_en_v2.mp4  landscape web
   ceiling per platform-specs, delivery-ceilings (row: landscape)
   cut: full frame 3840 x 2160, scale to 1920 x 1080 (downscale)
   mp4 H.264 High  24 fps  8 Mbps VBR  yuv420p BT.709 limited
   AAC-LC stereo 48 kHz 192 kbps  loudness -14.0 LUFS, -1.2 dBTP
D3 rim_c0142_vid_clean_9x16_ar_v2.mov  internal, no platform
   ceiling: none (internal file for repurposing)
   cut: as D1 crop, scale to 1080 x 1920, no text or logo
   mov ProRes 422  24 fps  yuv422p10 BT.709 limited
   PCM 24-bit stereo 48 kHz  loudness -14.2 LUFS  captions none
```

Warning: a vertical file cut from a 1920 x 1080 master is 608 x 1080
and would have to be enlarged to reach 1080 x 1920. The master must be
large enough for the tallest crop (here the 4K camera source), or the vertical
is framed and shot as such.

## Check report

Definition: the record of the final check, one line per item with the
result and the evidence. Done when no item is blank. Results are
`pass`, `fail`, `not checked: <missing input>`, `viewer confirmed`,
`held for machine check`, `not applicable: <reason>` or `automated check`
(Arabic lettering and a paid broadcast spot's script read-back only; see
inputs.md).
Item numbers are those of [final-check.md](final-check.md).

Fields: `item` (its number there), `input used`, `result`, `evidence`
(timecode, measured value, frame id or file name), `action` for each
fail.

```
2 flash frames  input 10  pass  0 of 41 shots under 3 frames
11 loudness  input 4 on the export  pass  -14.2 LUFS, -1.4 dBTP,
  filter named
15 shot match  input 7  fail  shots 03 and 04 differ 380 K at
  00:00:12:00; action: regrade 03 to hero F-02-0040
10 sync  not checked: input 9 not supplied
```

Full item list and detection rules: final-check.md.

## Choosing

Craft practice [judgment]; confirm against the brief.

- A social piece: mix sheet and delivery sheet; the check report is the
  evidence of measured numbers.
- A broadcast spot: add the broadcaster's own spec as the delivery sheet's
  first line, since its text wins over any default here.
- A re-export after a fix: new check report; do not reuse the old.

## A platform's upload settings, read 2026-12-14

YouTube's help page "Recommended upload encoding settings" [S14512]:
- Container MP4; video H.264, High profile, progressive, 2 consecutive
  B-frames, closed GOP of half the frame rate, CABAC, 4:2:0; audio AAC-LC
  or Opus, stereo or stereo with 5.1, 48 kHz.
- Frame rate: encode in the rate recorded (24, 25, 30, 48, 50, 60 listed);
  deinterlace first (1080i60 becomes 1080p30).
- SDR video bitrates, standard / high frame rate: 1080p 8 / 12 Mbps; 1440p
  16 / 24; 2160p 35 to 45 / 53 to 68; 720p 5 / 7.5. HDR is higher
  (1080p 10 / 15 Mbps). Audio: mono 128 kbps, stereo 384, 5.1 512.
- Colour: BT.709 recommended for SDR; an unspecified transfer or matrix is
  guessed as BT.709, BT.2020 without HDR is converted to 8-bit BT.709, and
  full range is converted to limited, so tag the file and keep it limited.
Whether a given platform's figures apply to a client's other channels is
checked in the platform-specs pack; this is YouTube's own page only.
Put the tag values and bitrate you used on the delivery sheet.
