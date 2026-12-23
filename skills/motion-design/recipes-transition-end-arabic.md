# Recipes: transitions, end cards and Arabic type

Verified: 2026-12-16

Read when two shots are joined, when the last card is built, or when
the line is Arabic or bilingual. Shared rules: [recipes.md](recipes.md).
Joins in depth: [transitions.md](transitions.md); end cards in depth:
[end-cards.md](end-cards.md); Arabic:
[method-arabic-and-gulf.md](method-arabic-and-gulf.md).

When you need X, read from the line of Y:
- joining two shots: `## Transitions`
- the last card: `## End cards`
- Arabic or two scripts: `## Arabic type`

Fits: joining two shots, building the last card, or a line that is Arabic or
bilingual.

Not for: joins in depth (transitions.md) or end cards in depth (end-cards.md);
those files go further.

## Transitions

A join recipe names the studio join, its window and the sound. The
window is `at` to `at + frames - 1`; both clips must be alive across
it. Every join is a different job; none is a default.

### T1 Dissolve (`dissolve`)
- Job: pass time or mood between two calm shots.
- Frames: 12; linear is allowed for a fade, nothing else.
- Moves: 1 the first clip fades as the second arrives.
- Join: in, the first shot is at rest; out, the second is at rest by 6
  frames after the window.
- Sound: `bed` continues; no cue.
- Not for: a change of subject; two shots with moving type (type
  ghosts through the fade).
- Right to left: none, it has no direction.

### T2 Whip push (`whip-blur-push`)
- Job: carry energy from one shot to the next, a cut on a movement.
- Frames: 8 to 10; the blur peaks mid-window.
- Moves: 1 both shots travel one way with blur. 2 `settle` on the new
  shot.
- Join: in, a shot with motion going the same way; out, the new shot
  begins moving or is clean.
- Sound: `whoosh`, its peak on the window's middle frame.
- Not for: a calm or serious brand; shots whose motion runs the
  other way.
- Right to left: the push goes from right to left in an Arabic-led
  piece.

### T3 Cover slide (`cover-reveal-slide`)
- Job: bring the next shot as a card over the last, a clear "next".
- Frames: 14; standard curve `(0.2, 0, 0, 1)`.
- Moves: 1 the new shot slides over the old; the old drifts a little
  and darkens. 2 the new shot is at rest.
- Join: in, the first shot's type is already faded; out, rest.
- Sound: `whoosh`, quiet, on frame 2 of the window.
- Not for: shots with the same composition (it reads as a bug).
- Right to left: the new shot enters from the right edge.

### T4 Zoom through (`zoom-through`)
- Job: go through one thing into the next, from a hook into a scene.
- Frames: 12; `arrive` settles the new shot.
- Moves: 1 push into a point of the first shot. 2 the second arrives
  from the same point, with a short flash if the brief allows one.
- Join: in, a dark or clear point in the first shot; out, rest.
- Sound: `rise` into the window, `hit` at its end.
- Not for: a shot with no focal point; a flash on a piece with the
  flashing guardrail in force
  ([video-production](../video-production/SKILL.md)).
- Right to left: the point is chosen at the Arabic reading start.

### T5 Shape match (`shape-match`)
- Job: a shape in one shot becomes the frame of the next.
- Frames: 16; shape boxes `ax..ah` to `bx..bh`.
- Moves: 1 the rectangle grows from the first shot's shape to the
  second's. 2 the second shot fills it.
- Join: in, the shape sits still for 6 frames before; out, rest.
- Sound: `tick` as it starts; `hit` at the end.
- Not for: shapes that differ in kind; a picture with no clear shape.
- Right to left: the growth direction follows the box positions;
  place the boxes by the reading start.

### T6 Flash leak (`flash-and-leak`)
- Job: a warm light burn on a beat, to mark a change of section.
- Frames: 8; peak at the middle.
- Moves: 1 colour leaks in, peaks, and clears over the cut.
- Join: in, a cut inside the peak; out, clean.
- Sound: `hit` at the peak.
- Not for: an audience or platform with photosensitivity limits unless
  checked; a restrained brand; more than once per film.
- Right to left: the leak enters from the right.

## End cards

### E1 Close card (`recipe-close-card`)
- Job: mark, one action, one address, terms; the last thing seen.
- Frames: 120; at rest by 24, then held to the end, at least 2 seconds.
- Moves: 1 the ground arrives. 2 mark, action, address pill and terms
  in turn by the end-card rule. 3 hold still.
- Join: in, a cut or dissolve from the last story shot; out, none:
  the card is the end.
- Sound: `hit` on the mark's frame; `bed` fades by 18 frames.
- Not for: two actions; a card before the offer was said.
- Right to left: mark and action lines in Arabic first when Arabic
  leads; the address stays one run, left to right.

### E2 Mark settle (`kinetic-line`)
- Job: a wordmark sting, when there is no action to give.
- Frames: 60; settle 14, house spring `k 200, c 20`.
- Moves: 1 the mark scales from 0.8 with 0.12 em tracking closing to 0.
  2 hold 30 frames.
- Join: in, clean ground; out, none.
- Sound: `hit` on the settled frame; nothing after.
- Not for: a logo that is guarded as an image (type only; see
  [logo-reveals.md](logo-reveals.md)); a card that needs an action.
- Right to left: Arabic mark by word; no tracking on Arabic.

### E3 Quiet hold (`end-card`, ground only)
- Job: an end for a premium brand: the mark, held, nothing moves.
- Frames: 90; the card is at rest from frame 12.
- Moves: 1 a fade of 12 frames to the card. 2 still for 78 frames.
- Join: in, dissolve; out, none.
- Sound: `bed`, ending at the last frame.
- Not for: a piece that needs a call to act on.
- Right to left: mark order follows the language of the voice.

## Arabic type

### A1 Bilingual line (`recipe-bilingual-line`)
- Job: the same line in two scripts, one size, one grid.
- Frames: 90; the leader enters at 0, the second 6 frames later.
- Moves: 1 leader rises or enters from the reading start. 2 the second
  follows. 3 hold. 4 fade.
- Join: in, clean ground; out, fade.
- Sound: `tick` on the leader's frame.
- Not for: more than seven words a language; two lines that say
  different things.
- Right to left: Arabic leads when the voice is Arabic; baselines level
  and weight matched on the final frame.

### A2 Arabic line rise (`recipe-hook-rise`, Arabic text)
- Job: an Arabic hook, composed, not translated from H1.
- Frames: as H1; the line box carries the Arabic line height.
- Moves: as H1, entering from the right; no letter motion.
- Join and sound: as H1.
- Not for: Arabic built by letter; a hook written in English first and
  fitted after.
- Right to left: this is the right-to-left form of H1.

### A3 Arabic price (`recipe-price-count`, eastern digits)
- Job: a price in Arabic where the client writes eastern digits.
- Frames: as O2.
- Moves: as O2; the digits roll in reading order, the currency mark in
  Arabic after the figure when the client's material has it so.
- Join and sound: as O2.
- Not for: mixing digit families in one figure.
- Right to left: test both orders on a still; the client's own
  material decides.

### A4 Arabic list (`recipe-list-reveal`, Arabic items)
- Job: facts in Arabic, read from the right.
- Frames: as L1.
- Moves: as L1, rules at the right edge.
- Join and sound: as L1.
- Not for: a list whose items mix scripts.
- Right to left: markers sit on the right of each line.
