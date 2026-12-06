# The final check

Read before any edit goes to sign-off. Output: a check report
([artifacts-sound-and-delivery.md](artifacts-sound-and-delivery.md)).
Every item is `pass`, `fail`, `not checked: <missing input>` or
`person to confirm`, with its evidence. An item with no input is never
`pass`. Inputs are in [inputs.md](inputs.md). Done when no item is
blank.

## Picture and cut

1. **Jump cuts**: two shots of the same subject with under 15 per cent
   change in framing or angle. Detect: compare adjacent frames and
   shot boundaries; flag cuts inside one speaker's shot where the
   position changes. Allowed only in speech-led social formats on
   purpose. Evidence: timecodes.
2. **Flash frames**: a single frame of another shot or black at a cut.
   Detect: any shot under 3 frames; scan the 3 frames around every
   boundary. Evidence: count of shots under 3 frames.
3. **Black or frozen frames**: runs of identical frames or black over 2
   frames inside the programme (excluding planned end black).
4. **Pace**: no stretch with no change longer than the format allows
   (rhythm-by-format.md).
5. **Continuity**: wardrobe, props, light and set across a scene
   (frames at joins). `person to confirm` where doubtful.
6. **Safe zones**: titles inside the destination's safe zone from
   platform-specs; broadcast graphics inside 5 per cent. [S7]
7. **Frame size and rate** match the delivery sheet (technical data).

## Sound

8. **Pops and clicks**: sample-to-sample jumps at edits; clipping
   detection; list positions. Fix with a 2 to 6 ms crossfade.
9. **Clipping**: zero runs of 4 or more full-scale samples.
10. **Sync**: audio and video start offsets in the probe within 40 ms;
    spot-check three claps or hard consonants on frames against
    transcript word times. Beyond 2 frames is a fail. [judgment]
11. **Loudness**: measured on the exported file against the target
    (loudness-standards.md): integrated, true peak, short-term
    maximum for adverts. Evidence: the numbers and the tool.
12. **Silence**: head under 0.4 s, tail under 1 s unless planned.
13. **Music under speech**: speech-to-music gap at least 12 dB where
    words are spoken (mix sheet).
14. **Mono**: the mono sum within 3 LU of stereo.

## Colour

15. **Shot match**: luma within 3 per cent, white balance within 150
    K, saturation within 5 per cent between shots of one scene
    (colour-correction.md).
16. **Skin** on the skin line within about 10 degrees; no one grey
    or orange.
17. **Tags** on the export correspond to the sheet (BT.709 for SDR).
    [S20]
18. **Brand colours** in titles match hex values exactly.

## Text and legal

19. **Typos**: every title and number copied from the approved copy;
    compare as strings. Arabic rows proof-read by a person.
20. **Names and roles** match the client's list; titles on for the
    full reading time.
21. **Direction**: Arabic rows `rtl`, no reversed or disconnected
    letters (arabic-titles.md).
22. **Legal lines**: the lines the compliance pack requires are
    present for the full time needed, and no claim exceeds the
    approved copy. A sector regulator's approval, where required, is on
    file (compliance pack).
23. **Consent and licence ids**: every identifiable person, location,
    music track, font and stock clip has an id on the delivery sheet.
24. **Flashing**: no more than 3 flashes in any second, no large
    bright flicker; ITU guidance on photosensitive seizures exists.
    [S17] `person to confirm` on the final file.
25. **Captions** match the audio and are inside safe zones
    (video-production captions.md).
26. **Disclosure**: AI-made or altered content is labelled as the
    platform and law require (video-production ai-video.md).

## Delivery

27. **File probe** matches the delivery sheet line by line
    (export-and-delivery.md).
28. **Name** follows the creative file pattern
    (media-management.md).
29. **Plays** on a phone, a laptop and a TV: a person confirms.
30. **Clean version** exported if the repurposing plan needs one.

## Evidence rules

- Evidence is a timecode, a measured value, a frame id or a file name.
  `Looks fine` is not evidence.
- Write `not checked: <input>` when you lacked the input. Count such
  items in the report summary.
- Fail: state the fix and the owner (agent or person).
- Re-run the failed items after the fix, not only the one changed.
- Guidance for marketers, not legal advice; confirm with the regulator
  or counsel before acting.

## Failure modes

- Checking the timeline, not the export.
- Passing loudness from a proxy or a preview render.
- A check report that is all `pass`: look for what it could not see.
- Fixing one defect and skipping the re-run.
