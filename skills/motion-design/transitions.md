# Transitions between scenes

Read when joining scenes, and first to decide whether a transition
is wanted at all. Cutting craft, rhythm by format and flash-frame
checks are at home in video-editing (`cutting-craft.md`,
`rhythm-by-format.md`, `final-check.md`); this file covers designed
transitions: dissolves, pushes, wipes, whips and graphic reveals.

## Default to a cut

A cut is the right answer when the two shots are linked by action,
eyeline, sound or a spoken line. Use a designed transition only when it
says something the cut cannot:

1. **Time passes or the mood softens**: dissolve.
2. **A new chapter or place**: push, wipe or a graphic reveal, once per
   chapter, never between every shot.
3. **Two shapes or movements match**: a match cut, with no effect at
   all (a round lid becomes a round sun).
4. **Energy**: a whip or zoom-through, in short-form pieces with a
   fast rhythm.
5. **A serious or regulated brand**: cut, or a 9-frame dissolve at
   a chapter break ([restraint.md](restraint.md)).

If the answer to "what does this say?" is "it looks nice", cut.

## Numbers (30 fps)

- Cross dissolve: 6 to 15 frames; 9 to 12 is typical. Under 6
  frames it reads as a glitch, not a dissolve. [judgment]
- Dip to black or white: 12 to 20 frames in total, half out, half in.
- Push or slide: 9 to 15 frames on the standard curve; the incoming
  shot moves the same distance as the outgoing one.
- Wipe: 9 to 15 frames; hard edge, or feather of 4 per cent of frame
  width.
- Whip or blur transition: 6 to 9 frames with motion blur at a shutter
  angle of 180 to 360 degrees; the whip direction continues the
  motion of the shot before it [S15][S47].
- Zoom-through: 12 to 18 frames, scale to 160 to 220 per cent with
  blur, into a matched shape.
- Match cut: 0 frames; the matched shape sits within 5 per cent of the
  frame in position and size.
- One family per piece: one curve, one duration scale; at most one
  hero transition. A piece with four different transitions has none.

## Overlap and length

- A transition overlaps the end of one scene and the start of the next,
  so total length is the sum of the scenes minus the sum of the
  transitions. In the renderer a transition shortens the total
  duration; an overlay such as a light leak or a flash sits over a cut
  and changes nothing in timing [S5]. Write both the overlap and the new
  total in the spec.
- A scene must be long enough: `scene length >= in-transition + out-
  transition + 12 frames`. A 9-frame scene cannot have a 9-frame
  dissolve at each end.
- Text across a transition: titles end before a dissolve starts, or
  they sit on a layer above and do not dissolve. Text dissolving over
  text is unreadable.
- Audio crosses the join with the sound design (video-editing sound
  files); the picture transition's mid-frame is where the audio
  event lands.

## Direction

A push or wipe moves in the story's direction: left to right in
a left-to-right piece, right to left in an Arabic one (video-editing
`motion-numbers.md`). Return to the start (a recap) moves the other way.
Keep the same direction for sequential chapters.

## Flash and strobe

A white flash or a strobe-style transition is a flash in the sense of
the accessibility rules: a pair of opposing changes in relative
luminance of 10 per cent or more where the darker image is below 0.80
[S22]. One flash transition is not a breach; a run of them can be.
Keep at most 1 flash-type transition in any 2 seconds and run the
luminance series (input 13 in video-editing `inputs.md`) on the
render. Flash limits and reduced motion are at home in
video-production `accessibility.md`.

## Checks

From the render and the spec:

1. Cut difference score and the frame list: no frame is a repeat or
   a one-frame flash of the wrong scene.
2. Overlap frames match the spec; total length equals the sum of scenes
   minus overlaps.
3. No text over text: sampled frame at the transition mid-point.
4. Luminance series: flashes per second and share of frame changed.
5. How it feels: `viewer-or-person`.

## Worked mini-example

Sahaab Skin Clinic, 16:9, 30 fps, 45 seconds. The brand is medical and
quiet. All joins are cuts but one: from the consultation scene to the
"what to expect" chapter, a 9-frame dissolve at frames 645 to 654.
Title exits at 640, 6 frames before. A whip pan was offered and
dropped: it implies speed that the clinic does not sell.

## Failure modes

- A different transition on every cut.
- A dissolve through two shots of different exposure, so it pulses.
- A wipe starting before the previous title has gone.
- A push that moves against the story's direction.
- A flash overlay on every beat of the music.
- The total running time forgotten after overlaps: audio drifts out
  of step with picture by the sum of the overlaps.
