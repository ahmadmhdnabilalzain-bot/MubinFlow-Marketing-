# The method for motion and type

Verified: 2026-12-14

Read once an idea is chosen and a motion piece or a kinetic-type piece
is to be made, by code or by a film model, and you need to know not
only what to do but why it works. This file is the spine. The detail sits in the
files it names; none of their numbers is restated here. Companions:
[method-type.md](method-type.md) (the type method),
[method-routes-and-faults.md](method-routes-and-faults.md) (who draws
what, and faults traced to causes),
[method-arabic-and-gulf.md](method-arabic-and-gulf.md) (right-to-left
motion and type). Worked calls are in
[worked-decisions.md](worked-decisions.md).

Evidence: the pack's own files, the 18 motion-graphics samples and the
18 animation samples in `docs/benchmarks/higgsfield-samples-motion-graphics.md`
and `higgsfield-samples-animation.md` (dated 2026-12-10), and
[sample-patterns.md](sample-patterns.md). Where a sample page showed no
prompt, the sample row says so, and nothing here claims what was
asked. The viewer's marks in those files are a model's; no person marked them.

## Where the method sits

The idea comes first and comes from looking: the studied pieces
([studied-motion.md](studied-motion.md)), the judgement rules
([motion-judgement.md](motion-judgement.md)) and the wide list of
ideas ([ideas-then-builds.md](ideas-then-builds.md)). This method is
the order of craft once an idea is chosen. Studied work shows what
good looks like; it does not say how to carry a new brief with another
word count, language or length. Motion work goes wrong in five layers,
always the same five; the method is the order in which they are closed.

## The five layers

A motion piece is a chain. Each layer feeds the next, and a fault seen
in the last is almost always caused in an earlier one.

1. **Intent.** One sentence: what the viewer must know or do after
   the piece, and by when. If this is vague, every later choice is a
   guess and nothing can be called wrong, which is the same as
   nothing being right.
2. **Beats.** The piece cut into moments, one lead per moment
   ([choreography.md](choreography.md)). A beat is the unit of
   attention: the viewer can take in one lead, plus one small change.
   Beats are timed from the speech, the music or the reading time,
   never from what is convenient to draw.
3. **Specification.** Every event written as numbers: frame in,
   frame out, property, from, to, curve
   ([motion-specification.md](motion-specification.md)). Why numbers:
   a renderer, a reviewer and a checker can all hold the same line, and
   a disagreement becomes a measurement instead of an opinion.
4. **Grammar.** The small set of moves the piece may use: one curve
   family, one duration scale, one direction rule, one unit of type
   ([easing-and-springs.md](easing-and-springs.md),
   [principles-as-numbers.md](principles-as-numbers.md)). Why a set:
   the viewer reads a repeated move as a language and an unrepeated
   one as noise. Quality here is consistency, not richness.
5. **Dialect.** The brand's and the destination's local rules: the
   language and its direction, the platform's unsafe zones, the
   client's guarded marks, the register (serious, playful). Dialect
   overrides grammar where they differ, and the override is written on
   the sheet so it is a decision, not a drift.

## The order of work, and why it is that order

1. **Write the intent, then the beats, before opening any tool.**
   Cost of a change rises at each step: a beat moved on paper is free,
   a spec row moved is cheap, a render redone is slow, and a paid
   generation redone is money. Spend the thought where it is cheap.
2. **Rank each frame** (lead, support, ground), then decide the unit
   that moves: block, line, word, or never character for joined
   scripts ([method-type.md](method-type.md)).
3. **Choose the route per element**, not per piece
   ([method-routes-and-faults.md](method-routes-and-faults.md)). Exact
   things are drawn in code; natural things are footage or generated;
   supplied marks are composited from the client's file.
4. **Write the spec**, then render a layout animatic of plain shapes
   at final timing. If the animatic does not communicate, nothing
   built on it will; the finish cannot rescue a broken order.
5. **Render, then measure before looking**: sampled frames, the
   displacement per frame, the rest frame of each type line, the
   luminance series ([measuring-a-render.md](measuring-a-render.md)).
   Then, and only then, a blind model viewer judges what a machine
   cannot: feel, smoothness, Arabic shaping.
6. **Repair at the layer that caused the fault**, not at the layer
   where it shows. A line that is hard to read in frame 40 is usually
   a beat timing fault (layer 2), not a font fault (layer 5).

## Why the numbers in this pack work

The numbers are not taste. Each one traces to something the viewer or
the medium cannot change:

- **Frames, not seconds.** Video plays whole frames. A half frame
  does not exist, so a spec in seconds hides a rounding the renderer
  will do silently. Round once, on the sheet
  ([principles-as-numbers.md](principles-as-numbers.md)).
- **Displacement per frame.** The eye follows a moving edge only if
  it shifts a short way between frames. Past a limit the edge seems
  to jump, which is strobing; blur widens the allowed step because
  it fills the gap. The limit is therefore a property of frame rate
  and shutter, not of style.
- **Perceived length of a curve.** A fast-out curve is nearly at its
  end well before its last frame, so a nominal 12-frame move is seen
  as about 7. A spec that quotes nominal length mistimes every beat
  by the settling tail ([easing-and-springs.md](easing-and-springs.md)).
- **Reading time.** A line must be at rest before it can be read, and
  held after, for as long as the words need. The viewer cannot pause.
  Every type rule is a way of paying that debt
  (video-editing `motion-numbers.md`,
  [kinetic-type.md](kinetic-type.md)).
- **One lead per beat.** Movement is the loudest signal in a frame.
  Two groups moving at once split attention, and the viewer follows
  neither to its end ([choreography.md](choreography.md)).
- **Beat arithmetic.** A beat of music is `fps x 60 / bpm` frames: 15
  at 30 fps and 120 bpm, 12.5 at 144 bpm. A fractional beat is not
  rounded per hit but laid out over the bar so the drift is at most
  half a frame: quote the frame list (13, 25, 38, 50), not "12.5".

## What the samples teach about the layers

Reading the motion-graphics samples as a set (dates above), the
faults cluster by layer, which is why the method is layered:

- Faults of **intent**: clips that cut to a blank frame before a
  reveal, or slide a flat overlay over a still. Nobody said what the
  moment was for, so the model filled it.
- Faults of **beats**: type that scattered while the viewer still had
  to read it (a sample's letter dispersion was marked cluttered).
- Faults of **spec**: a background typography shift marked abrupt,
  where no curve or duration was fixed for the background.
- Faults of **grammar**: a loop whose card borders showed a seam; the
  rule "one scroll speed, one gap" was not held at the join.
- Faults of **dialect**: not seen in the motion-graphics samples, whose
  rows name no Arabic or right-to-left text. That is a gap in the evidence, not
  proof of safety; see [method-arabic-and-gulf.md](method-arabic-and-gulf.md).

Detail on each is in [method-routes-and-faults.md](method-routes-and-faults.md).

## What this method does not do

- It does not score craft. A score needs a blind model viewer laying
  the piece beside its references ([scoring-sheet.md](scoring-sheet.md)).
- It does not claim a piece meets any standard, or that a platform
  will accept it.
- It does not ask a model for words, marks, numbers or Arabic; those
  are set in code from the client's files.

## Choosing

- The five layers in order: fits any new piece. For a one-element
  fix start at the layer that is wrong, not at layer one.
- Numbers from the pack against numbers from the reference: use the
  pack's numbers by default; use a reference's numbers when the client
  supplied one and the brief says match it, and note the departure.
- Thin method (spec plus checks) against the full route: thin fits a
  template; full fits a hero piece. Never skip the checks.

Traps: starting at layer five (polish) before layer two (hierarchy)
holds; reading the samples as rules; changing two layers at once.

Website motion and 3D: read the
[website guide](../website-guide/SKILL.md) (master guide, never list) first;
its motion rules bind a page.
