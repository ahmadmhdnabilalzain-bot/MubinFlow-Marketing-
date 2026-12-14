# The catalogue of faults

Read to name a fault, to see which input shows it, and to choose the
refusal code. Prevention is the generation specialist's craft; this
file is what you look for and what you can and cannot see. Faults of
generated video fall in the families a public benchmark measures:
identity inconsistency, motion smoothness, flicker, spatial
relationships; the benchmark splits quality into 16 dimensions
(read 2026-12-14) [S18607]. Tiers are in
[severity](severity-and-the-budget.md); inputs are the host's (frames,
shot boundaries, difference scores, measured sound, timed transcript,
the viewer's report).

## How to read a row

`Code`: the refusal code. `Shows in`: the input that can show it.
`Tier`: usual tier. `Cure`: the one change to name. Where the cause
is the model, the cure is the plan's fall-back, not a prompt.

## Pictures

- `ANAT-HAND` hands, fingers, teeth, ears: extra, fused, missing. Shows
  in the picture; count fingers. Critical in a hero picture. Cure:
  hide the hand (frame, pose, prop) or composite.
- `TEXT-DRAWN` any letters, numerals, signs, labels the model drew.
  Shows in the picture. Critical wherever words matter: image models
  render text poorly [S12][S13]. Cure: remove text from the request;
  lettering is set by the renderer.
- `PROD-WRONG` product shape, label, colour or print differs from the
  reference. Shows in picture beside reference. Critical. Cure: a
  tighter reference, or composite the real product.
- `FACE-GENERIC` the face reads as a stock face. Shows in the
  picture beside the brief's character. Major. Cure: character
  reference.
- `FACE-SERIES` the same character has a different face in another
  asset of the piece. Shows in the series beside the continuity
  sheet. Major. Cure: the same character reference in both.
- `LOOK-SHEEN` skin smoothed to plastic, one sharpness all over, a
  second light direction in shadows or catchlights, a reflection
  that does not match the room, fabric folds that repeat. Shows in
  the picture at full size. Major; below the bar even when nothing
  else is wrong. Cure: name the light and the surface once; or take
  a photographed or composited route [judgment].
- `PROD-COUNT` the number or arrangement of parts differs from the
  reference (six capsules in a pack of eight, a lens too many).
  Shows in the picture beside the reference. Critical. Cure: as
  `PROD-WRONG`.
- `LIGHT-OFF` light contradicts the plan (direction, hour, quality).
  Shows in the picture. Major. Cure: name direction and hour once.
- `CLEAN-SPACE` the reserved area for type is occupied. Shows in the
  picture. Major. Cure: say where the empty area is, in words of place.
- `CULTURE-DRESS` dress, gesture, setting wrong for the UAE
  ([uae](../uae.md)). Critical. Cure: change the shot.

## Film, in motion

- `MOT-JUMP` objects appear, vanish or jump. Shows in difference
  scores and sampled frames; small jumps between samples need the
  viewer. Major; critical in the product moment.
- `MOT-WEIGHT` things fall, pour or settle without weight. Viewer or
  person. Major; below the bar even when clean. Cure: name the
  physics (speed, splash, settling) or take a simulated route.
- `FLICKER` brightness or texture shimmer. Difference scores at full
  frame rate; smoothness is the viewer's. Major. Check the flash
  limit of three a second where a flash is large [S18602][S5].
- `DRIFT-ID` face, product or garment changes between frames or
  shots. Shows in first, middle and last samples; in motion, the
  viewer. Critical for a product; major for a face.
- `BG-SHIFT` the background changes inside a shot or between shots of
  one place. First and last samples against the continuity sheet.
- `MORPH` shapes melt or merge (steam into hand, cup into table).
  Sampled frames at edges of moving things; the viewer. Major.
- `CAM-UNASKED` a camera move not in the request (a push, a swing).
  Sampled framing and shot boundaries. Major if it breaks the cut.
- `FAST-ACTION` blur or smear in quick action; the usual cause is a
  shot the model cannot make. Cure: change the shot (slower action).
- `CROWD` background people with wrong or duplicated faces and limbs.
  Cure: fewer people, further away, out of focus.
- `LIPS` mouth does not match speech. The viewer's `lips-and-sound`;
  never judged from frames. Major in speech to camera.

## Sound and voice

- `CLIP` samples at full scale (flat-topped waves) in a raw file.
  Measured. Critical: gain cannot repair a clipped wave. A true peak
  over the limit with no clipped samples is not `CLIP`: lowering gain
  cures it, so note it for the mix; refuse only if the plan's row
  sets a ceiling for the raw file. Keep headroom in a raw voice
  file: -1 dBTP is the broadcast ceiling in production, with 0.3 dB
  tolerance, and it may need to be lower for lossy delivery (R 128,
  V5) [S17110] [judgment: aim a raw
  file at -3 dBTP or lower].
- `SAY-WRONG` a name, figure or price said wrongly. Timed transcript,
  then the viewer or the audio read-back; a transcript can be wrong, so first
  ask the viewer before spending an attempt (media-generation
  `judging.md`). Critical.
- `VOICE-REG` register, accent or warmth wrong for the brand. The
  viewer's `voice-tone` or the reader panel. Major.
- `MUSIC-MOOD` mood or tempo does not fit. `music-mood-and-tempo`.
- `LAYER-MISSING` a music bed alone where the plan asks for layers.

## Delivery

- `SHAPE` size, ratio, length or frame rate not as asked. Measured.
- `SAFE-ZONE` title or face under a platform's interface area.
- `PROVENANCE` the asset's origin is not recorded as made by a model
  where the host stamps it [S14].

## Choosing

- One code or two: name the fault the viewer sees first; add a second
  code only when a second cure is needed (`TEXT-DRAWN` and `DRIFT-ID`
  below). Do not stack codes to look thorough.
- Fault in the product moment: critical whatever the code.
- A fault of one code across assets: a plan note, not refusals
  ("Reading a cluster").
- A fault in a family the benchmark lists [S18607] is a prompt for a
  check, not a score: the pack's tiers decide.

## Traps

- Calling a true peak over the limit `CLIP`: gain cures one, not the
  other.
- Naming a code from one sample frame of a moving thing; ask the
  viewer.
- The earlier benchmark reading, [S9], is replaced by [S18607].
- Citing the 16 dimensions as the pack's list: it is a public
  benchmark's, the codes here are ours [judgment].

## Reading a cluster

Three faults of one code across one client's assets point to the
plan (the model, the reference, the wording of the request), not to
bad luck: send them to the generation specialist as one note, not as
three refusals. Faults that differ each time point to the review (are
your rows consistent?) or to the shot list (too many hard shots).

## Worked mini-example

A film-from-still for a clinic's waiting room: samples at 0, 2 and 4
seconds show the receptionist's name badge changing letters. Code
`TEXT-DRAWN` plus `DRIFT-ID`. The cure is not a second try of the same
request: the plan's fall-back is a still with the badge left out of
frame. Refuse, cite the fall-back row, do not offer a prompt change.
