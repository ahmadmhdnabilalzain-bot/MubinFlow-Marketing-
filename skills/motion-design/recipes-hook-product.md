# Recipes: hooks and product shots

Verified: 2026-12-16

Read when the shot is the first second or two (hook) or a product
shown. Method and shared rules: [recipes.md](recipes.md). Curves are
from [easing-and-springs.md](easing-and-springs.md); Arabic rules
from [method-arabic-and-gulf.md](method-arabic-and-gulf.md).

When you need X, read from the line of Y:
- a hook that says something: `## Hooks`
- a product that must be seen: `## Product`

Fits: a shot that is the first second or two (a hook), or a product shown.

Not for: the shared method and rules (recipes.md), the curves (easing-and-
springs.md) or Arabic rules (method-arabic-and-gulf.md).

## Hooks

### H1 Line rise (`recipe-hook-rise`)
- Job: two short lines that state the promise before the thumb moves.
- Frames: 75 in the clip; line one 0 to 12, line two 3 to 15; rest 18.
- Moves: 1 each line rises 150 px high from below its slot, exponential
  out `(0.16, 1, 0.3, 1)`, 12 frames, 3 frames apart. 2 hold. 3 six-frame
  fade at the end.
- Join: in, a clean ground on frame 0; out, the 6-frame fade, then a
  cut or T1.
- Sound: `tick` on frame 3, the first line's peak.
- Not for: a hook that needs the product on screen first; three lines;
  body copy.
- Right to left: lines enter from the right by the reading start
  (the studio mirrors it); Arabic line height from the brand sheet.

### H2 Word cascade (`recipe-hook-cascade`)
- Job: one question or promise, up to eight words, read as one.
- Frames: 75; words 3 apart, 10 frames each; rest by 40.
- Moves: 1 words arrive in reading order, 28 px, decelerate
  `(0, 0, 0, 1)`, overlapping. 2 hold from rest. 3 six-frame fade.
- Join: in, clean ground; out, fade then cut.
- Sound: `tick` on frame 3, the first word's peak.
- Not for: a line over eight words; two lines of equal weight.
- Right to left: order is right to left, words travel in from the
  right; never by letter.

### H3 Phrase stack (`phrase-stack`)
- Job: two to five short phrases that fill the frame, one idea each.
- Frames: 90; lines 4 apart, 10 frames each; rest by about 30.
- Moves: 1 each phrase lands in turn on exponential out; the line
  that carries the point is the bold one (`emphasis`). 2 hold. 3 cut.
- Join: in, clean ground; out, hard cut on the beat.
- Sound: `hit` on the bold phrase's frame.
- Not for: a calm or premium brand (it shouts); more than five
  phrases; one long sentence.
- Right to left: stack order top to bottom stays; each line enters
  from the right; the bold line is chosen by meaning, not position.

### H4 Key word mark (`recipe-key-word`)
- Job: a short line is read, then the one word that matters is marked.
- Frames: 90; line at rest by 20; mark 12 frames later, 14 long.
- Moves: 1 the line settles (kinetic or line rise). 2 an underline
  draws under one word from the reading start, standard `(0.2, 0, 0,
  1)`. 3 hold. 4 fade.
- Join: in, follows H1 or H2 with no gap; out, fade.
- Sound: `tick` on the frame the underline completes.
- Not for: marking two words; marking before the line is read; a mark
  colour under contrast 3 against the ground.
- Right to left: the underline starts at the right edge.

## Product

### P1 Slow push (camera `push`)
- Job: a calm hero of a product that needs time and no extra noise.
- Frames: 90; push travels the whole shot, 6 per cent zoom at most.
- Moves: 1 `push` with `travel` over 90 frames, standard `(0.2, 0, 0,
  1)`. 2 nothing else moves except a still logo.
- Join: in, a dissolve (T1) or a cut on a clean frame; out, a cut.
- Sound: `bed` under the whole shot; no `hit`.
- Not for: a short shot under 2 seconds (the push is not seen); a
  product with text on it that must stay legible edge to edge.
- Right to left: push is directionless; place the product by the
  Arabic reading start and put any callout on the right.

### P2 Parallax lift (camera `parallax`)
- Job: give a flat product still depth when the client has only stills.
- Frames: 75; truck and push over 75 frames.
- Moves: 1 foreground and background tracks move at different depths,
  `parallax` with `truck` and a small `push`. 2 hold the last 12.
- Join: in, dissolve (T1); out, whip push (T2) or a cut.
- Sound: `whoosh` on frame 0, the camera's first move, quiet.
- Not for: a cutout with a hard edge you have not repaired; a layer
  that shows its own edge at the shift
  ([compositing-basics.md](compositing-basics.md)).
- Right to left: travel the truck from left to right so the eye
  finishes at the right; the layer order is unchanged.

### P3 Focus pull (camera `focus-pull`)
- Job: move the eye from a context object to the product itself.
- Frames: 60; pull 18, hold 30.
- Moves: 1 aperture opens on the context. 2 `focus-pull` from the
  nearest to the product over `pull` frames, emphasized decelerate
  `(0.05, 0.7, 0.1, 1)`. 3 hold sharp on the product.
- Join: in, dissolve; out, a cut after the hold.
- Sound: `rise` on frames 0 to 18, ending on the focus.
- Not for: a shot with one depth plane; a 2D flat plate (it blurs
  evenly and looks like a fault).
- Right to left: pull from the left-hand context to the product on
  the right when the product leads the reading.

### P4 Callout pin (`gfx-callout`)
- Job: point at one part of a product while the voice names it.
- Frames: 60; draw 18 starting 12 frames after the shot is at rest.
- Moves: 1 a circle or underline draws round the part (`draw`), then
  the label appears. 2 hold. 3 six-frame fade.
- Join: in, follows P1 or P2 at rest; out, fade.
- Sound: `tick` on the frame the draw completes.
- Not for: two callouts at once; a label over a busy part of the
  picture (measure contrast on the real frame).
- Right to left: label and underline start at the right; the label
  side is chosen from the Arabic reading start.

### P5 Mask reveal (`mask-reveal`)
- Job: open the product from a shape, the cleanest first reveal.
- Frames: 45; the mask opens over its `frames` (18 to 24), settle 8.
- Moves: 1 a round or rectangular mask opens from the product's
  centre, `openEase` emphasized decelerate. 2 the inner picture eases
  to rest (`innerScale`). 3 hold.
- Join: in, clean ground; out, a cut or T4 zoom through.
- Sound: `rise` into the opening, `hit` on the last open frame.
- Not for: a product that is already on screen; a shape unrelated to
  the product's own form.
- Right to left: the mask opens from the reading start's side when it
  does not open from the centre.
