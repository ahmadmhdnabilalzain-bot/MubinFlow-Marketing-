# Diagnosis: picture and file faults

Read when a picture looks wrong in the editor, after export, or after
upload. Each fault goes symptom, likely cause, test (the input of the
fourteen in inputs.md, or `viewer-or-person`), fix. Test the causes in
the order given: cheapest first. `viewer-or-person` means the viewer's
report (input 14) when one is given and sure, otherwise a person; a
measurement beats the viewer. Sound faults are in
diagnosis-sound.md. Numbers are starting points. [judgment]

## Blockiness, banding and smearing after upload

- Symptom: squares in flat or dark areas, steps in gradients, smeared
  fine detail or text, worse than the master.
- Causes, cheapest first:
  1. Bit rate too low for the content (fast motion, grain, gradients).
     Test: input 6 bit rate of the export against the master and the
     destination's ceiling (platform-specs, delivery-ceilings).
  2. Heavy double compression: a file already compressed hard, then
     re-encoded by the platform. Test: input 6 on the file the platform
     received; exports of exports are the usual cause.
  3. 8-bit gradient stretched by a strong grade. Test: input 6 pixel
     format; input 7 (a gradient with steps between values).
  4. Noise or grain the encoder spends its bits on. Test: input 7
     noise in shadows.
- Fix: export from the master (never a derivative) near, not above, the
  ceiling; add 1 to 2 per cent grain over gradients; lighten the grade;
  denoise before export. Whether the picture looks blocky in motion is
  `viewer-or-person`.

## Colour or gamma shift: editor, export, platform

- Symptom: the export looks lighter, flatter or oversaturated against the
  timeline; the platform shows it differently again.
- Causes, cheapest first:
  1. Range mismatch: full-range file read as limited (crushed,
     contrasty) or the reverse (washed out). In 8-bit BT.709 limited range
     luma is 16 to 235 and chroma 16 to 240. [S12] Test: input 6 range
     tag; input 7 waveform floor and ceiling of the export against the
     timeline.
  2. Missing or wrong tags: players guess. BT.709 is the recommended
     space for SDR uploads. [S20] Test: input 6 primaries, transfer,
     matrix against the delivery sheet.
  3. An HDR phone clip in a standard timeline: HDR uses different
     transfer functions (BT.2100). [S14] Test: input 6 transfer of each
     source; a clip tagged HDR or wide gamut sitting among SDR clips.
  4. The editor's colour management differs from the player's: a tool's
     viewer shows its own transform. Premiere's help lists "exports look
     washed out" as a known troubleshooting topic. [S31] Test: compare the
     export's tags with the editor's sequence setting (input 6); the
     player's own handling is outside the file: `viewer-or-person` on
     the platform's playback.
  5. Double transform (a transform applied twice, or a tone-map missing).
     Test: input 7 luma average of the same frame before and after export;
     a difference over 3 per cent signals a double or missing transform.
- Fix: convert HDR to SDR once with a tone map, tag BT.709 limited range
  on export, re-probe the file (export-and-delivery.md,
  colour-scopes-and-transforms.md).

## Washed-out or crushed picture

- Washed out: lifted blacks, low contrast. Causes: a log clip with no
  transform; limited range read as full; flat picture profile. Test:
  input 7 black floor above 10 per cent; input 6 transfer tag. Fix:
  transform first, set black and white points, add contrast only after.
- Crushed: clipped blacks or highlights. Causes: full range read as
  limited; grade too steep; shadows lifted then clipped. Test: input 7
  runs flat at 0 or 100 per cent. Fix: restore the range tag; ease the
  curve; clipped data cannot be recovered (problem-solving.md).

## Flicker

- Symptom: brightness pulses, bands rolling through the frame.
- Causes: lights on the supply frequency against the shutter; auto
  exposure hunting; interlacing; a proxy or encode artefact. Test: input
  13 luminance series swinging at a steady period (a period near the
  supply frequency points to lights); input 6 scan type and frame rate.
- Fix: de-flicker pass; deinterlace; lock exposure on re-shoot; cut to
  another take. Whether flicker remains in motion is `viewer-or-person`.

## Judder and stutter

- Symptom: uneven motion in pans, stepping in movement.
- Causes, cheapest first:
  1. Frame-rate conversion (24 to 30, or 23.976 and 29.97 mixed). Test:
     input 6 frame rate of each clip against the project and the export.
  2. Variable frame rate phone clips. Test: input 6 rate type.
  3. Duplicated or dropped frames: compare durations and frame counts of
     export and master (input 6).
  4. Playback struggling on the editing machine. Test: re-probe the
     export, not the preview.
- Fix: convert once to constant rate at conform
  (conform-and-interchange.md); export at the project rate. Whether it
  judders when played is `viewer-or-person`.

## Soft picture after reframing

- Symptom: soft, mushy or oversharpened vertical cut.
- Causes: crop smaller than the delivery size, so it is enlarged
  (a 608 x 1080 crop to 1080 x 1920); a stabiliser's crop on top; focus
  already soft. Test: the crop rectangle in the edit decision list
  against the delivery size (input 6): crop width below delivery width is
  an upscale; frames (input 2) for focus on the source.
- Fix: a larger master or a vertical shoot; reduce stabiliser crop; cut a
  tighter shot on purpose rather than enlarge. Never sharpen by more
  than about 30 per cent. [judgment]

## Wrong aspect, bars, cropped titles

- Symptom: black bars, a stretched or squeezed picture, titles cut off.
- Causes: wrong sequence or export ratio; pixel aspect ratio wrong;
  titles placed for another ratio; platform interface covering text.
  Test: input 6 resolution and pixel aspect against the delivery sheet;
  frames (input 2) with the safe zone from platform-specs overlaid for
  text in or out of it.
- Fix: re-set the sequence; set the pixel aspect to square; re-set
  titles per ratio (export-and-delivery.md, motion-numbers.md).

## A file the platform rejects

- Symptom: upload refused, stuck processing, or plays without sound.
- Causes, cheapest first: container or codec the platform does not take;
  size, length or frame-rate limit; index (moov atom) at the end of the
  file; edit lists; audio missing or an unsupported layout; file
  corrupted by an interrupted export. Test: input 6 against the
  platform's limits in platform-specs; re-open the file.
- Fix: re-export from the master to the delivery sheet line; re-probe.
  Do not guess a platform limit from memory.

## Failure modes

- Fixing the encode when the cause is the tag, or the reverse: test tags
  and range first, they cost nothing.
- Judging colour from the editor's viewer instead of the export's
  scopes.
- Treating "looks fine on my screen" as a test: an uncalibrated screen
  is `viewer-or-person`.
