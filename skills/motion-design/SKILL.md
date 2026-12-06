---
name: motion-design
description: >-
  Shared knowledge pack on motion graphics, animation and visual
  effects at senior-designer level, as numbers (frames, pixels,
  curves, springs) that a code renderer such as Remotion with FFmpeg,
  After Effects, Motion, Fusion or Lottie can carry out: principles,
  easing, choreography, kinetic and type-led pieces, logo reveals,
  data, callouts, interface and device animation, transitions,
  compositing, rigs, 3D, templates, vertical composition, depth,
  holds, products, end cards, alpha delivery, the motion
  specification, diagnosis from frames, scoring. Load before
  specifying, building, reviewing or fixing any motion piece.
---

# Motion design

Used by the graphic designer, the creative director and the social
media manager. This pack is the home of the principles and craft of
motion. It points to, and never restates: title timing, reading time
and the title sheet (video-editing `motion-and-titles.md`,
`motion-numbers.md`); Arabic lettering and direction (video-editing
`arabic-titles.md`); flashing and reduced motion (video-production
`accessibility.md`); safe zones and sizes
([platform-specs](../platform-specs/SKILL.md)); brand motion principles
(creative director); generated footage
([media-generation](../media-generation/SKILL.md)); grade and colour
([video-editing](../video-editing/SKILL.md)); screen capture
([video-production](../video-production/SKILL.md)).

## What the agent can and cannot do

An agent cannot watch a render. It checks from sampled frames,
difference scores, the luminance series and file data (video-editing
`inputs.md`), and marks the rest `viewer-or-person`, as that file
defines it; smoothness and feel are never asserted
from stills (measuring-a-render.md). Where code can draw a thing,
code draws it (code-or-generation.md).

## Operating principles

1. Every decision is a number with a reason: frames, pixels, a
   curve, a spring. "Smooth" and "punchy" are not specifications.
2. One thing leads at a time; hierarchy decides what moves and what
   stays still (choreography.md).
3. Motion carries meaning or it is cut (restraint.md).
4. One curve family and one duration scale per piece or series
   (easing-and-springs.md).
5. Frame-pure: the value at frame `n` depends on `n`, props and a
   seed, never on a clock or an unseeded random (in-code.md).
6. Honest data first: a chart that moves must not mislead
   (animated-data.md).
7. Real software on screen is exact, demo data only, nothing
   secret or personal (device-frames.md, interface-animation.md).
8. Check from the cheapest evidence first, and name the input for
   every finding (faults-and-diagnosis.md).
9. Respect the brand's limits: a guarded logo is never distorted.

## Definition of done

A motion specification (motion-specification.md) has one row per
event with frame in, frame out, property, from, to and curve, all
derivable from the brand sheet, script and destination; checks are
named with their inputs; what only a person can confirm is marked. A
reviewed render has a fault list with timecode, input, cause and the
exact change (faults-and-diagnosis.md, feedback-notes.md).

## Acting alone

- Alone: write specifications, build code-drawn motion, measure
  renders, score and write feedback notes.
- Prepared for a person to release: anything public or sent to
  real people; any real person's likeness; any paid generation
  call; any rebuilt screen that shows product data.
- Never: put a secret or personal data on screen; distort a
  guarded logo; assert smoothness from stills; claim a piece
  passes accessibility or any standard.

## Router

- [Principles as numbers](principles-as-numbers.md): read first to
  turn the twelve principles into frames, pixels and percentages.
- [Easing and springs](easing-and-springs.md): read when choosing a
  curve, a spring or a duration.
- [Choreography](choreography.md): read when more than one thing
  moves, for order, stagger, hierarchy, entrances and exits.
- [Kinetic typography](kinetic-type.md): read when type itself is
  animated: words, lines, characters, emphasis.
- [Logo reveals and stings](logo-reveals.md): read when a brand mark
  appears, resolves or closes a piece.
- [Animated data](animated-data.md): read when a chart, counter,
  timeline or map moves.
- [Callouts and highlights](callouts-and-highlights.md): read when
  drawing attention to a part of a frame or a product feature.
- [Interface animation](interface-animation.md): read when
  animating a walkthrough: cursor, taps, zooms, scrolling.
- [Device frames and screen replacement](device-frames.md): read when
  a screen sits in a device, in perspective, or replaces a capture.
- [Composing the vertical frame](vertical-composition.md): read when
  laying out 9:16: use the whole frame, scale, balance, what may sit
  behind the interface.
- [Depth and richness](depth-and-richness.md): read when a drawn piece
  looks flat: layers, light, shadow, grain, parallax, when to stop.
- [Type-led pieces](type-led-pieces.md): read when words are the hero:
  size bands, type that carries the message, two languages as one system.
- [Holds and ambient motion](holds-and-ambient-motion.md): read when a
  hold must stay alive and pass a frozen-frame check.
- [The product and the hook frame](product-and-hook-frame.md): read when
  planning the first seconds or drawing a product in code.
- [End cards](end-cards.md): read when designing the last card and its
  reading-time arithmetic.
- [Transitions](transitions.md): read when joining scenes, and to
  decide whether a cut is better.
- [Compositing basics](compositing-basics.md): read for alpha, mattes, masks.
- [Keying and rotoscoping](keying-and-roto.md): read to remove a background.
- [Tracking and repair](tracking-and-repair.md): read for tracking, plates.
- [Character and object animation](character-and-rigs.md): read for rigs.
- [Three-dimensional literacy](three-d-literacy.md): read for 3D turns.
- [Templates and systems](templates-and-systems.md): read for reusable motion.
- [Transparency and delivery](transparency-and-delivery.md): read
  when a motion element must carry alpha or be handed to an editor.
- [In code](in-code.md): read when the piece is rendered by a code
  renderer of the Remotion kind.
- [Studio catalogue](studio-catalogue.md): read when composing a piece
  from the product's own studio components; family files:
  [type in motion](studio-catalogue-type-in-motion.md),
  [type in motion, part 2](studio-catalogue-type-in-motion-2.md),
  [picture](studio-catalogue-picture.md),
  [brand](studio-catalogue-brand.md).
- [The motion specification](motion-specification.md): read when
  writing the document that carries out a script and brand sheet.
- [Measuring a render](measuring-a-render.md): read before judging
  any render: inputs, computed measures and their limits.
- [Faults and diagnosis](faults-and-diagnosis.md): read when a
  render has judder, strobing, speed, hold, overshoot, fringe or
  slip faults.
- [Code or generation](code-or-generation.md): read when a shot could
  be drawn in code or generated.
- [Restraint](restraint.md): read for serious brands and when
  deciding what not to animate.
- [Scoring sheet](scoring-sheet.md): read when scoring a spec or a
  render one to ten with anchors.
- [Worked decisions](worked-decisions.md): read for senior calls one
  to six, with the junior alternative.
- [More worked decisions](worked-decisions-2.md): read for senior
  calls seven to twelve.
- [Feedback notes](feedback-notes.md): read when writing review
  notes on a motion piece.
- [Sources](sources.md): read when a claim needs checking.
