# Motion graphics: faults, fixes and review checks

Read when reviewing or fixing motion graphics: text unreadable over a
busy plate, kinetic type timing, a logo reveal that changes the mark, a
lower third on the captions, a counter or chart that misleads, a
transition across text, a plate with letters, flicker, or a loop that
jumps. The maker and the reviewer read the same text: every check here
is a thing the maker avoids and the reviewer measures. Each fault names
the line of [craft-lines.md](craft-lines.md) it breaks. Faults of the
render itself (judder, strobing, fringe, slip) are in
[faults-and-diagnosis.md](faults-and-diagnosis.md).

Verified: 2026-12-21 against the studio's checks and the pack.

Fits: a reviewer scoring a piece, or a maker fixing one.

Not for: scoring on the one to ten sheet
([scoring-sheet.md](scoring-sheet.md)); these checks feed it.

## The review order

Measure first, then look ([MG-R1](craft-lines.md)):

1. Run the frame checks: contrast, safe zone, speed, hold, last frame.
2. Give the frames to a blind model viewer, and the sound to the
   listening tool; never claim to have watched or heard the piece.
3. Check the last frame as a still ([MG-R2](craft-lines.md)).
4. Check each language, right to left included ([MG-R3](craft-lines.md)).
5. Read the plan's `craft` lines and tick each against the render.

A check is `pass`, `fail` or `not checked`; a check that needs a
measure the reviewer does not have is `not checked`, never `pass`.

## Faults of type

- **Word out of step with the voice**: seen as: type late, or far early;
  line: MG-K5; fix: enter 3 to 6 frames before the voice word at 30 fps.
- **Line too short to read**: seen as: viewer cannot repeat it; line: MG-K3;
  fix: hold to reading time, minimum 1 s.
- **Two heroes**: seen as: eye jumps between lines; line: MG-K4; fix: shrink
  one to support size and start it later.
- **Per-letter Arabic**: seen as: letters split or tracked; line: MG-K1; fix:
  animate the word or a mask over the line.
- **Late reveal edge**: seen as: Arabic wipes from the left; line: MG-K7; fix:
  start from the right edge.
- **Mixed reveals**: seen as: rise, pop and typewriter together; line: MG-K2;
  fix: one style, written in the plan.
- **Overshoot on a price**: seen as: the number bounces; line: MG-E4; fix:
  `decelerate`, no spring.
- **Text on a busy plate**: seen as: words lose edges; line: MG-P5; fix: grade
  the plate down, or move the zone.

Measures: contrast of the text colour on the sampled ground at the
last frame, at least 4.5 to 1; hold in frames against the reading time;
the largest frame step of each move (distance divided by frames, with
the curve's largest share) at 43 px or less on a 1080 frame, or 108 px
with motion blur.

## Faults of marks and cards

- **Mark not as supplied**: seen as: last frame differs, soft or tinted; line:
  MG-L2; fix: end on the supplied artwork, uniform moves only.
- **Blur on the hold**: seen as: the last frames shimmer; line: MG-L2; fix:
  blur off after the hit; 6 identical frames.
- **Reveal on a serious brand**: seen as: sparkle on a clinic mark; line:
  MG-L4; fix: cut on or a 9 frame dissolve.
- **Sound off the hit**: seen as: sting lands late; line: MG-L5; fix: move the
  sound to the hit frame, within 1.
- **Lower third on the captions**: seen as: two blocks share the lower band;
  line: MG-T3; fix: move the card up or hold the caption.
- **Role says nothing**: seen as: "Team member"; line: MG-T1; fix: the line
  the viewer needs: the title and the speciality.
- **Card lingers or flashes**: seen as: under 3 s, or over 5 s; line: MG-T2;
  fix: 3 to 4 s; 4 to 5 s for bilingual.
- **Arabic card wipes from the left**: seen as: the bar sits on the wrong
  side; line: MG-T4; fix: mirror: wipe and bar from the right.

## Faults of data and interface

- **Number not from the copy**: seen as: figure differs by a digit; line:
  MG-D1; fix: copy it; check word for word.
- **Bars not at zero**: seen as: small gap looks large; line: MG-D2; fix: zero
  baseline; the axis fixed from frame 0.
- **Counter from nothing**: seen as: "0 to 34 per cent" for a rate; line:
  MG-D3; fix: start at the old value, label both.
- **Two figures at once**: seen as: neither is read; line: MG-D4; fix: one
  figure a beat.
- **Price eases in**: seen as: price bounces or slides; line: MG-D5; fix:
  still, a 6 frame fade at most.
- **Drawn screen words**: seen as: gibberish in a device; line: MG-U2; fix:
  capture or supply the screen.
- **Bounce on a button**: seen as: playful on a bank app; line: MG-U3; fix: 0
  per cent overshoot.

## Faults of joins

- **A join between every shot**: seen as: the piece feels like a template;
  line: MG-X1; fix: cut; keep one join for the chapter.
- **Join across text**: seen as: the words warp; line: MG-X2; fix: take the
  text out before, back after.
- **Clip not alive**: seen as: the studio refuses; line: MG-X3; fix: extend
  the clip across the window.
- **Product lost in the effect**: seen as: product soft at the midpoint; line:
  MG-X4; fix: keep it outside the effect.
- **Whoosh late**: seen as: sound follows the move; line: MG-X5; fix: start
  the sound 2 to 4 frames earlier.
- **Dissolve under 6 frames**: seen as: reads as a glitch; line: MG-X3; fix: 9
  to 12 frames.

## Faults of plates

- **Letters on the plate**: seen as: a sign or label has words; line: MG-P1;
  fix: ask again with the sign out of frame; do not paint over.
- **Clean zone busy**: seen as: texture or a person in the zone; line: MG-P2;
  fix: name the zone and its colour; make it calm.
- **Handheld plate**: seen as: ground slides under type; line: MG-P3; fix:
  `locked-off`, or a slow still plus a studio push.
- **Reveal never empties**: seen as: the mark sits on a busy ground; line:
  MG-P4; fix: end on the empty frame; last 6 frames clean.
- **Plate too bright**: seen as: the 4.5 to 1 ground fails; line: MG-P5; fix:
  gain 0.6 or a scrim.
- **Flickering sparks or dust**: seen as: speckle in Happy Wan; line: MG-P6;
  fix: few particles, 5 s or less.
- **Face drifts after a cut**: seen as: a different face in a later shot;
  line: MG-P6; fix: repeat the face line in each shot.
- **Loop jumps**: seen as: a pop at the seam; line: MG-P3; fix: `loop-seam`
  ending, the studio loop check.

## Fixing in order

When several faults show, fix in this order, because each earlier fix
changes the next: the plate, the layout, the timing, the curves, the
sound, the finish. Do not tune an easing curve on a plate that will be
replaced.

## Reviewer's sheet

Mark each cited line `pass`, `fail` or `not checked`, with the frame
number or the measure. A piece with a failed line among K3, K4, L2,
D1, D2, T3 or P1 is not shown to the client. Write the fix as a line
in the plan, not as a note beside it.

## Examples

**Passes.** A 15 s clinic advert in two languages: one reveal style,
the consultant's card in 14 frames and out in 10, the mark cut on, all
words inside the zone, the plate locked-off and graded down.

**Fails and is fixed.** A real estate counter eases from 0 to "9 per
cent yield". Fault MG-D3; fix: start at last year's 7 per cent, label
both, count 24 frames, the last 6 slow.

**Not checked.** A café loop where the seam cannot be measured because
no loop check was run: `not checked`, and the piece waits for the
check before it ships.
