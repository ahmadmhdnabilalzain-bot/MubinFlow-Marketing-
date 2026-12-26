# Skin tone range

Read when a real or generated person is on screen. The UAE audience
and cast span the whole range of human skin, often in one frame. One
preset cannot serve it.

## The scales, and their limits

- The Fitzpatrick scale was built in 1975 to estimate how skin
  responds to ultraviolet light [S13]. It was not made to describe
  colour and under-represents dark skin [S11]. Do not grade by it.
- The Monk Skin Tone Scale has ten shades, is open, and was released
  in 2023 with Google [S11][S12]. Use it as the shared vocabulary:
  name each person's shade (`MST 3`, `MST 8`) in the pass so the next
  reader knows what was graded.
- Neither scale is a target to hit with a number; each is a way to say
  who was on screen and to sample them.

HDR skin levels by type (HLG and PQ) are in
`hdr-reference-levels.md`; read them for any HDR master.

## Three measures per person

1. **Hue**: the average of the skin sample sits within 10 degrees of
   the skin line on the vectorscope [judgment]. The skin line is
   about 123 degrees on a standard scope (reading-scopes.md), so the
   band is 113 to 133 degrees. Against a figure: a sample at 131 is 8
   off, inside; one at 136 is 13 off, outside, so rotate it toward
   123 until it is within 5 (to 128) and read again. A sample at 133
   or 113 is on the edge: move it. Method: take the reading, subtract
   123, compare the size of the gap with 10.
2. **Level**: the face luma sits in a band that depends on the person
   and the light. Starting bands (percent of range): lighter skin 55 to
   70, medium 40 to 60, darker 25 to 50 [judgment]. These agree with
   the video-editing pack; set by the face, not the frame average.
3. **Chroma**: skin saturation 20 to 35 per cent on the scope
   [judgment]. Tanned is not orange; deep is not grey.

## Faults and their cures

- Ashy or grey dark skin: highlights lifted, saturation pulled, or a
  preset tuned for lighter skin. Cure: lower the lift, restore chroma
  in the red-orange sector, keep the specular on cheekbone and
  forehead without clipping.
- Orange everywhere: a warm look applied through the skin. Cure: use
  the look's skin protection or a qualifier on the skin sector, and
  draw the warmth from the background.
- Green or magenta cast under mixed light: balance on the face; let
  the room go warm or cool by up to 1,000 to 1,500 K [judgment].
- A face below the floor of its band (a deep shade at noon, top light
  and eye sockets lost): window the face up to the band floor, by at
  most 6 points; that is correction. Past 6 points, or past the
  floor, it is a retake, and a global lift only greys the person.
  Check chroma and angle after the move.
- Two people, two levels: do not average. Window each face, or accept
  the natural difference and keep each on its line; never lift one to
  match the other's brightness.
- Waxy generated skin: see generated-footage-faults.md.

## Never

- Lighten, darken or smooth a person beyond correction. A grade that
  makes a person's skin read as another tone is a change of the
  person, and a brand risk [judgment].
- Apply a "brighten" move to deliver an outcome (clinic, skincare):
  see keep-the-product-true.md.
- Use a skin protection toggle as a substitute for judging the face.

## Check on three displays

Sample the vectorscope, then measure the frame through the phone-class model at
full and at half brightness and a laptop model; mark `viewer-or-check`. A face
that survives all three passes.

## Worked mini-example

Two shots of one scene: a woman in MST 4 (face luma 52 per cent,
angle 118 degrees, 5 off the line of 123) and a man in MST 8 (face
luma 31 per cent, angle 127 degrees, 4 off). Both are inside 10
degrees of the line (the 113 to 133 band) and inside their bands.
Leave them. A move to bring the man to 45 per cent would turn
him grey. Done when each person is judged against their own band.

## Failure modes

- A preset applied to every person.
- A skin protection qualifier whose edge flickers (generated faces
  move); use a wide feather or key on hue and chroma, not luma alone.

## Tools that help with skin (Resolve 20, read 2026-12-14)

- The vectorscope's Show Skin Tone Indicator draws a line at the
  traditional inphase angle, a guidepost for the average skin hue
  [S13000]. It is a guide, never a target: the three measures above
  decide.
- Face Refinement (Studio only) tracks a face and smooths skin; it is
  a beauty tool and therefore a change of the person beyond
  correction. Do not use it to deliver an outcome; see keep-the-
  product-true.md [S13000].
- A Person-mode Magic Mask or a tracked window isolates a face better
  than a skin key on a hue shared with wood or sand walls
  (secondary-grading.md).

## Choosing

- One person, one light: a primary correction on the face, then judge
  the three measures. Not a skin qualifier: it adds edges for nothing.
- Several people of different shades in one frame: a window for each
  face, each against its own band. Not one global move: it fixes one
  person and breaks the next.
- A generated face with waxy texture: send it to the maker
  (generated-footage-faults.md). Not a smoothing move: more wax.
- A look with strong warmth: use the look's skin protection or draw
  the warmth from the background. Not a lower look strength for the
  whole frame.
- A client who wants "lighter" or "brighter" skin: decline in one
  line and offer the neutral look (keep-the-product-true.md). Not a
  quiet shift.

Traps: using a Fitzpatrick type as a grading target; judging an MST
shade by eye on a bright screen; a key edge that flickers on a moving
generated face.

Reopen if: the cast of a film changes, or a platform's stored copy
drifts the face more than 3 points of level or 5 degrees of angle.
