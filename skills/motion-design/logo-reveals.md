# Logo reveals and brand stings

Read when a brand mark appears, resolves or closes a piece. Where the
logo sits in a piece, sting length and end-card hold are at home in
video-editing `motion-and-titles.md`; brand motion principles are in
the creative director's imagery and motion material; the logo files
themselves are used as supplied. This file says how to animate a mark
without breaking it.

## Guardrails first

Read the brand sheet before choosing a reveal. Write the answers into
the spec header.

1. Is distortion forbidden (stretch, squash, skew, rotation, outline
   only, recolour)? Assume yes unless the sheet says otherwise.
2. Clear space and minimum size, in pixels at each destination.
3. Which colour versions exist and on which backgrounds.
4. Are separated parts supplied (symbol and wordmark apart)? If not,
   the lockup moves as one object.
5. Is there a vector file? A path draw-on needs one; a raster logo
   cannot be drawn on and is never traced by hand.

A reveal is **allowed** when the mark ends exactly as supplied and
every in-between frame is a legal state: position, opacity, uniform
scale (both axes the same factor), a mask or matte that hides part of
the mark, a light band clipped to the mark's own alpha, or the
supplied separate parts assembled. It is **not allowed** when it
squashes or stretches the mark, tints it off palette, adds a glow that
changes its edge contrast, or leaves the mark on an unapproved
background. Squash and stretch
([principles-as-numbers.md](principles-as-numbers.md)) is off for a
guarded mark.

## Recipes (30 fps)

- **Fade and settle**: opacity 0 to 1 (9 frames) with uniform scale
  96 to 100 per cent over 15 frames, emphasized decelerate. Safe and
  quiet; the default for serious brands.
- **Mask wipe**: a clean-edged mask reveals the mark along the reading
  direction (left to right for Latin lockups, right to left for
  Arabic ones, 12 to 18 frames, standard curve). Edge feather 0 px
  for a hard-edged brand, 6 per cent of mark width for a soft one.
- **Stroke draw-on** (vector marks only): strokes draw over 18 to 24
  frames, fill fades in over the last 6, the stroke is removed on the
  frame the fill is complete. The end frame equals the supplied fill.
- **Light sweep**: a band 20 per cent of the mark width at 30 per
  cent opacity crosses in 12 frames, clipped to the mark's alpha. It
  ends before the hold. A single pass is not a flash; never loop it
  (flash limits are at home in video-production `accessibility.md`).
- **Parts assemble** (separated parts supplied): parts travel 40 to
  80 px on decelerate curves over 12 to 18 frames, stagger 2 frames,
  uniform scale only, lock into the exact final lockup. Latin
  wordmarks only for per-letter parts; an Arabic wordmark is one part.
- **Cut on**: the mark appears on the beat with no motion. When the
  sheet bans animation or the brand is serious, this is the senior
  answer ([restraint.md](restraint.md)).

## Timing

- Hit frame: the frame where the mark reaches 99 per cent of its
  final state. Sound design lands on it (a sting sound is placed
  within 1 frame; the audio mix itself is video-editing's).
- Hold: at least 30 frames after the hit for recognition on an end
  card, and the end card lasts at least 2 s; 15 on a corner bug.
  [judgment]
- Total sting length: within video-editing's ceilings (1 s in adverts, 2 s
  in long pieces), so a 12-frame reveal plus an 18-frame hold fits.

## Checks on the final frame

From the last frame of the reveal and the supplied artwork rendered at the
same pixel size:

1. Mean absolute difference between the two, on the mark's bounding box,
   at most 1 per cent of full scale. [judgment]
2. The three brand colours sampled from the frame equal the sheet's
   hex values, within 2 levels per channel.
3. Bounding box plus clear space sits inside the destination's safe
   zone; box height is at least the sheet's minimum in pixels.
4. No motion blur on the hold: the last 6 frames have identical
   pixels (difference score 0).
5. The mark is never smaller than its minimum at any frame of the hold.

The look of the reveal in motion is `viewer-or-check`.

## Bilingual lockups

Use the supplied Arabic, English or combined lockup as a whole.
Direction follows the language of the piece (video-editing
`motion-numbers.md`); the mark itself is never mirrored unless the
brand sheet supplies a mirrored version.

## Worked mini-example

Rimal Roastery's guidelines forbid distortion and outline-only use.
Spec: 15-frame fade and settle 96 to 100 per cent scale at frame 66
to 81, hold 36 frames, the mask wipe dropped because the roaster's
wordmark has thin serifs that vanish in a hard-edged mask. Checks as
above on frame 81.

## Failure modes

- Scaling a raster logo up from 50 per cent: soft at the hold.
  Render the logo at the destination size or larger.
- A light sweep brighter than the highlights of the scene: it
  reads as a flash.
- A reveal that is longer than the brand's reason to be on screen.
- A mark on a busy photo with no clear space; add a plate or move.
- Stroke draw-on from a traced raster, which gives wobbly edges.

## Choosing

Pick by the brief; the picks are judgment. [judgment]

- Fade and settle: fits every brand, and any mark that is not vector
  or has fine detail; the default. Does not fit a brief that asks for
  a signature moment; it is a safe floor, not a reveal.
- Mask wipe: fits a wordmark or a horizontal lockup, running along
  the reading direction (right to left for Arabic). Does not fit a
  symbol with no direction.
- Stroke draw-on: fits a single-line vector mark. Does not fit filled
  or photographic marks; the draw ends and the fill pops.
- Light sweep: fits a metallic or glass mark on a dark ground. Does not
  fit a flat mark on a light ground, where the sweep is invisible.
- Parts assemble: fits a mark the brand supplied in layers. Never
  rebuild a mark's parts without the brand sheet's permission.
- Cut on: fits a beat-led piece, a news or a government tone, and a
  brand guide that bans effects.
- Bilingual lockups: reveal both scripts as one unit; do not stagger
  them unless the guide shows a reading order.

Traps: any recipe that distorts the mark; a reveal longer than the
sting it sits in; a sweep that crosses the mark's clear space; a reveal
that hides the mark at the first second of a platform's skip window.
