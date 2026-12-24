# Routes per element, and faults traced to their cause

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when deciding who draws what in a motion piece, or when a render
shows a fault and you must find the layer that caused it. Spine:
[method.md](method.md). The route ladder is in
[code-or-generation.md](code-or-generation.md) and the diagnosis of
frames in [faults-and-diagnosis.md](faults-and-diagnosis.md); this file
adds the per-element decision and the trace from a fault back through
the five layers (intent, beats, spec, grammar, dialect).

Evidence: 18 motion-graphics and 18 animation samples, dated
2026-12-10 (the sample benchmarks in `docs/benchmarks/`), as summarised in
[sample-patterns.md](sample-patterns.md). Faults there were logged by a
viewer model from public clips; a cause below is our reading and is
marked so. A generation request is never made here: no paid call.

## Routes per element, not per piece

A piece is a set of elements, and the cheapest correct route is chosen
for each one. The test is "exact or natural".

- Words, numbers, prices: **code**. They must be exact; a model garbles.
- Arabic lettering: **code**, and the machine Arabic check confirms the shaping.
- Logo and guarded marks: the **client's file**, composited, never
  redrawn.
- Chart, counter: **code** from real figures; it must not mislead.
- App screen: the **client's own capture** or recording.
- Lettering and bars of real figures: **code**; repeatable at every size.
- Shapes, patterns, light: **generation** or a supplied file; code
  draws no picture; its particles only move over a real one.
- Product as sold: the **client's photo or file**, shown as it is.
- Hands, faces, cloth, crowds: **footage**, or generation; never code.
- Paper, ink or stop-motion look: **generation**, then check; the
  medium hides small timing faults.

Where one frame mixes routes, the model's picture goes at the bottom,
code layers above it, the client's marks on top. Each layer is
reviewed alone before the stack.

## The tracing procedure

When a fault is seen in a frame or a series:

1. **Name the fault by its evidence**, with the input that shows it
   (a sampled frame, a difference score, a luminance series).
2. **Ask the layers in this order, from the last back**: dialect,
   grammar, spec, beats, intent. The first layer whose answer is
   "this was never decided" is the cause.
3. **Repair there**, and re-run only what depends on it. A cause in
   layer 4 repaired in layer 1 costs a whole piece.
4. **Write the repair as a spec change**, so the fix survives the
   next render.

The order is from the last because dialect and grammar faults are the
cheapest to confirm and fix, and an intent fault shows as everything
being slightly wrong at once.

## Faults, causes and fixes (from the samples and the pack)

Each row: fault, where seen, likely cause layer, fix.

### Texture warp, flicker or morph on a moving edge
- Seen: about half of the motion-graphics clips and nearly half of
  the animated ones ([sample-patterns.md](sample-patterns.md)); rows
  M01, M04, M08, M11, M14, M18 on cut-out borders.
- Layer: **spec** and **grammar**. The movement had no fixed amplitude,
  so the model re-drew the edge each frame.
- Fix: give the model fewer moving things; one action per beat, large,
  with a clear start and end. Composite the supplied picture where edges must
  hold.
  Keep a craft look (paper, stop-motion) that hides small jitter.

### Sliding flat overlay over a still, reading as dead
- Seen: the weaker collage clips ([sample-patterns.md](sample-patterns.md)).
- Layer: **intent**. Nobody said what moves and why.
- Fix: decide the lead of the beat first; give the subject a small
  life (a hop, a spin) with a cause and a landing.

### Cluttered letter dispersal
- Seen: M07.
- Layer: **beats**. The word was released before it was read.
- Fix: hold through the reading time, then disperse
  ([method-type.md](method-type.md)).

### An abrupt shift on background type
- Seen: M15.
- Layer: **grammar**. Ground given lead speed.
- Fix: ground drifts at 1 per cent of the width a second at most.

### Blank or unrendered first frame, or a flash to white before a reveal
- Seen: M10 (first frame blurry and unrendered), M13 (cut to a blank
  white frame).
- Layer: **spec**. The join had no overlap and no first-frame rule.
- Fix: the first frame is a designed frame, not a ramp from nothing;
  overlap joins by 2 frames; inspect every join frame in the
  sampled series.

### Ghost trails behind a product
- Seen: M13, "minor ghosting artifacts on stylised motion trails".
- Layer: **grammar**. Blur or trail added to a model clip that already
  had its own motion softening, so two softenings stacked.
- Fix: one source of blur per element, chosen once
  ([principles-as-numbers.md](principles-as-numbers.md)).

### Loop seam on a scroll
- Seen: M16.
- Layer: **spec**. The loop length was not a whole count of cards.
- Fix: loop length is cards times pitch; first and last frames equal.

### Text overlapping the face on a split presenter
- Seen: M03 (a slight text alignment overlap at 0:15).
- Layer: **beats**. The callout shared the frame with the face and
  nobody ranked them.
- Fix: rank the frame; callouts go in a reserved zone, set in code.

### Mouth jitter, hands and limbs
- Seen: M12 and others; hands and limbs about one clip in five.
- Layer: **intent** for the route. The shot asked a model for the
  thing it finds hardest.
- Fix: avoid close hands and faces in generated shots, cut away
  early, or use footage ([code-or-generation.md](code-or-generation.md)).

### Floaty, weightless movement
- Seen: about one animated clip in four.
- Layer: **spec**. No weight cue: no contact, no settle.
- Fix: write the landing; follow-through of 4 to 8 frames after the
  stop ([principles-as-numbers.md](principles-as-numbers.md)).

### Judder, strobing, a fringe, a slipping track
- Diagnosed from frames in [faults-and-diagnosis.md](faults-and-diagnosis.md).
- Layers: judder and strobing are **spec** (step too large for the
  frame rate); a fringe is **grammar** (a key made at the wrong
  settings); slip is **spec** (a track taken too early).

## Faults the samples cannot show

The sample rows cover template clips and presets. They do not cover:
right-to-left type, long pieces, a piece with a client's own marks, or
a piece over a minute. A method that claims no fault there would be
claiming what nothing here shows. For those, rely on the pack's own
checks and a blind model viewer
([measuring-a-render.md](measuring-a-render.md)).

## When to redo one beat

The quality note in [sample-patterns.md](sample-patterns.md) sets the
line: any listed fault is a redo of the beat that carries it, not of the
piece. Name the beat, the layer, the repair, and run again. A second
attempt that fails at the same layer means the layer was not the
cause; go one layer back before a third.

## Failure modes

- Repairing at the layer where the fault shows.
- Asking a model for the exact thing, then retouching it by hand.
- Blur added in code to a clip that is already soft.
- A fix not written to the spec, so the next render brings the fault
  back.

## Choosing

- Fix at the element (one route per element): fits a piece where one
  layer is wrong. Redo the beat only when the fault is in the timing
  or in three or more layers.
- Trace first, then change one thing: fits a fault with an unclear
  cause. A change made before tracing hides which one fixed it.
- Redo a beat against patch it: redo when the patch would add a second
  curve or a hold to the same element; patch when a value is out by
  under 20 per cent.
- Faults the samples cannot show: name them in the report with the
  check that would find them, and do not claim they are absent.

Traps: tuning easing to fix a spacing fault; stacking a fix on a
fix; trusting one render when the fault is intermittent.
