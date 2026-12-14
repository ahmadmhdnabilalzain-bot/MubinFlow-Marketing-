# Diagnosis: picture and file faults

Read when a picture looks wrong in the editor, after export, or after
upload. Each fault goes symptom, likely cause, test, fix. A test rests
only on something an input holds (inputs.md; input 6 includes bit rate,
frame-rate mode, fast-start layout, edit lists and channel layout; input
7 includes a luminance histogram and a shadow-noise estimate per sampled
frame); otherwise it is `viewer-or-check` or `not checked`. Test causes
cheapest first. Sound faults: diagnosis-sound.md. Numbers are starting
points. [judgment]

## Blockiness, banding and smearing after upload

- Symptom: squares in flat or dark areas, steps in gradients, smeared
  fine detail or text, worse than the master.
- Causes, cheapest first:
  1. Bit rate too low for the content. Test: input 6 bit rate of the
     export against the master and the destination's ceiling
     (platform-specs, delivery-ceilings).
  2. Heavy double compression: a file already compressed hard, then
     re-encoded by the platform. Test: input 6 codec and bit rate of the
     file the platform received; an export of an export is the usual
     cause.
  3. 8-bit gradient stretched by a strong grade. Test: input 6 pixel
     format (bit depth) and input 7 histogram with gaps (a comb of empty
     levels).
  4. Noise or grain the encoder spends its bits on. Test: input 7
     shadow-noise estimate.
- Fix: export from the master (never a derivative) near, not above, the
  ceiling; add 1 to 2 per cent grain over gradients; lighten the grade;
  denoise before export. Whether it looks blocky in motion is
  `viewer-or-check`.

## Colour or gamma shift: editor, export, platform

- Symptom: the export looks lighter, flatter or oversaturated against
  the timeline; the platform shows it differently again.
- Causes, cheapest first:
  1. Range mismatch: full-range file read as limited (crushed,
     contrasty) or the reverse (washed out). In 8-bit BT.709 limited
     range luma is 16 to 235 and chroma 16 to 240. [S12] Test: input 6
     range tag; input 7 histogram floor and ceiling of an export frame
     against the same frame on the timeline.
  2. Missing or wrong tags: players guess. BT.709 is the recommended
     space for SDR uploads. [S20] Test: input 6 primaries, transfer and
     matrix against the delivery sheet.
  3. An HDR phone clip in a standard timeline: HDR uses different
     transfer functions (BT.2100). [S14] Test: input 6 transfer of each
     source; a clip tagged HDR or wide gamut among SDR clips.
  4. The editor's colour management differs from the player's: a tool's
     viewer shows its own transform; Premiere's help lists "exports look
     washed out" as a troubleshooting topic. [S31] Test: compare the
     export's tags with the sequence setting (input 6); the player's
     handling is outside the file: `viewer-or-check`.
  5. Double transform (applied twice, or a tone-map missing). Test: input
     7 luma average of the same frame before and after export; over 3
     per cent apart signals a double or missing transform.
  6. Player gamma difference (a viewing difference, not a file fault): a
     correct file looks lighter and flatter in one player than in the
     editor, because the editor is monitored at gamma 2.4 or BT.1886 [S15]
     and many players sit near 2.2 or sRGB. Test: compare the editor's
     output gamma setting with the player's; the file's tags and
     histogram (inputs 6, 7) are unchanged. Fix: tag and monitor
     consistently, or record the offset in the grade notes.
- Fix: convert HDR to SDR once with a tone map, tag BT.709 limited range
  on export, re-probe the file (export-and-delivery.md,
  colour-scopes-and-transforms.md).

## Washed-out or crushed picture

- Washed out: lifted blacks, low contrast. Causes: a log clip with no
  transform; limited range read as full; flat picture profile. Test:
  input 7 histogram floor above 10 per cent; input 6 transfer tag. Fix:
  transform first, set black and white points, add contrast after.
- Crushed: clipped blacks or highlights. Causes: full range read as
  limited; grade too steep; shadows lifted then clipped. Test: input 7
  histogram piled at 0 or 100 per cent. Fix: restore the range tag; ease
  the curve; clipped data cannot be recovered (problem-solving.md).
- HDR phone clip blown out in an SDR project: input 6 transfer is HDR
  and input 7 histogram piles at the top; tone-map once.

## Chroma smear, banding by bit depth, combing

- Chroma smear on saturated red or fine coloured text: 4:2:0 stores
  colour at quarter resolution. Test: input 6 pixel format (4:2:0) and
  frames (input 2) at the text edge. Fix: heavier text weight, avoid
  thin saturated red, or keep 4:2:2 in the master.
- 8-bit against 10-bit banding: see "Blockiness" cause 3; fix by 10-bit
  working and masters, 8-bit at delivery only.
- Combing (horizontal teeth on motion) and field order: interlaced
  footage shown as progressive. Test: input 6 scan type; frames at a
  moving edge. Fix: deinterlace with the correct field order.

## Flicker

- Symptom: brightness pulses or bands roll through the frame.
- Cause, most common: artificial light flickers at twice the mains
  frequency (100 Hz on 50 Hz mains, the UAE's [unverified]), and the
  frame rate beats against it. The visible beat is |2 x mains - n x fps|
  for the nearest whole n. At 24 fps on 50 Hz mains the beat is about 4
  Hz (100 against 4 x 24 = 96); at 25 fps there is none. Shooting 24 fps
  under 50 Hz lights is the classic case.
- Other causes: auto exposure hunting; a proxy or encode artefact.
- Test: input 13 luminance series swinging at the predicted beat
  frequency (about 4 Hz at 24 fps under 50 Hz mains); input 6 frame
  rate.
- Fix: re-shoot at 25 fps or with a shutter that is a multiple of the
  light's period (1/100 s); de-flicker pass; cut to another take.
  Whether flicker remains in motion is `viewer-or-check`.

## Judder and stutter

- Symptom: uneven motion in pans, stepping in movement.
- Causes, cheapest first:
  1. Frame-rate conversion or mixing: 24 against 25 (25 is the UAE
     broadcast rate [unverified]), 23.976 against 24, 29.97 against 30.
     Test: input 6 frame rate of each clip against the project and the
     export.
  2. Variable frame rate phone clips converted straight to another rate.
     Test: input 6 frame-rate mode.
  3. Duplicated or dropped frames: compare durations and frame counts of
     export and master (input 6).
  4. A pan too fast for the frame rate: input 6 gives the rate; the pan
     speed is not measured, so the judgement is `viewer-or-check`.
- Fix: convert variable rate once to constant at its own rate, then
  convert to the project rate by a named conversion
  (conform-and-interchange.md); export at the project rate.

## Soft picture after reframing; wobble after stabilising

- Soft after reframing: crop smaller than the delivery size, so it is
  enlarged (a 608 x 1080 crop to 1080 x 1920). Test: the crop in the
  edit decision list against the delivery size (input 6); focus on the
  source from frames (input 2). Fix: a larger master or a vertical
  shoot; never sharpen by more than about 30 per cent. [judgment]
- Wobble after stabilising: the stabiliser crops too much or warps.
  Test: `viewer-or-check`. Fix: reduce smoothness or crop, or cut away.

## Wrong aspect, bars, cropped titles

- Symptom: black bars, a stretched or squeezed picture, titles cut off.
- Causes: wrong sequence or export ratio; wrong pixel aspect ratio;
  titles placed for another ratio; interface covering text. Test: input 6
  resolution and pixel aspect against the delivery sheet; frames (input
  2) with the safe zone from platform-specs overlaid.
- Fix: re-set the sequence; square pixels; re-set titles per ratio
  (export-and-delivery.md, motion-numbers.md).

## A file the platform rejects

- Symptom: upload refused, stuck processing, or plays without sound.
- Causes, cheapest first: container or codec the platform does not take;
  a size, length or frame-rate limit; index (moov atom) at the end of
  the file; edit lists; missing audio or an unsupported layout; an
  interrupted export. Test: input 6 container, codec, fast-start layout,
  edit lists and channel layout against the limits in platform-specs.
- Fix: re-export from the master to the delivery sheet line; re-probe.
  Do not guess a platform limit from memory.

## Failure modes

- Fixing the encode when the cause is the tag, or the reverse: test tags
  and range first, they cost nothing.
- Judging colour from the editor's viewer instead of the export.
- Treating "looks fine on my screen" as a test: `viewer-or-check`.

## Detector defaults, read and run (2026-12-14)

FFmpeg's reference [S14510]; FFmpeg 6.1.1 on a 320 x 240 clip: 2 s
test pattern, 1.5 s black, 1 s with 30 px black bars top and bottom.

- `blackdetect`: minimum black duration default 2.0 s, `pic_th` 0.98,
  `pix_th` 0.10. Run here: the 1.5 s black frame was missed with defaults
  and found (start 2.0, duration 1.5 s) with `d=0.5`. A one-second black
  gap in a spot is a defect; set `d` to 0.1 for that check.
- `cropdetect`: `limit` default 24 (of 255), `round` default 16. On the
  barred second it returned `crop=320:176:0:32`, not 180 high with a 30
  offset, because the size rounds to a multiple of 16 (use `round=2` for
  exact even sizes). Crop with the result only after reading the rounding.
- `freezedetect` and `scdet`: see the generated-media judging file for
  the numbers; the same tools apply to a cut.
- A detector flags, a person judges: a deliberate black cut or a letterbox
  is not a fault; compare with the brief.

## Choosing

- A black flash between shots: `blackdetect` with `d=0.1`.
- Unexpected bars from a screen recording: `cropdetect` with `round=2`.
- A frozen frame at a cut: `freezedetect` with `d=0.3`; a stall in
  generated footage is a different cause.
- Whole-film check before delivery: run them all, list the flags, then
  judge each against the paper edit.
