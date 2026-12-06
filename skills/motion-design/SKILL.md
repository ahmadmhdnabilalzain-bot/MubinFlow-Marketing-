---
name: motion-design
description: >-
  Shared knowledge pack on motion graphics, animation and visual
  effects at senior-designer level, as numbers (frames, pixels,
  curves, springs) that a code renderer (HyperFrames, Remotion,
  Revideo, FFmpeg), After Effects or Motion can carry out, with a
  proved toolbox for choosing and using those tools: principles,
  easing, choreography, kinetic and type-led pieces, logo reveals,
  data, callouts, interface and device animation, transitions,
  compositing, rigs, 3D, templates, vertical composition, depth,
  holds, products, end cards, alpha delivery, the motion
  specification, diagnosis from frames, scoring. Load before
  specifying, building, reviewing or fixing any motion piece.
---

# Motion design

Used by the graphic designer, the creative director and the social
media manager. The home of the principles and craft of motion. It points
to, and never restates: title timing, reading time and the title sheet
(video-editing `motion-and-titles.md`, `motion-numbers.md`); Arabic
lettering (video-editing `arabic-titles.md`); flashing and reduced
motion (video-production `accessibility.md`); safe zones and sizes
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

What the piece is about decides how far code goes. A piece about
software, a service, an offer or a figure may be motion graphics
throughout. A piece about a physical product, food, a place or a person
is built on real or photoreal picture material that the code tools dress
and assemble; drawn wholly in code it is a sketch (toolbox.md).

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

A motion specification (motion-specification.md) has one row per event:
frame in, frame out, property, from, to, curve, all derivable from the
brand sheet, script and destination; checks are named with their inputs;
what only a person can confirm is marked. A reviewed render has a fault
list with timecode, input, cause and exact change (faults-and-diagnosis.md,
feedback-notes.md).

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

- [Principles as numbers](principles-as-numbers.md): read first for the
  twelve principles as frames, pixels and percentages.
- [Easing and springs](easing-and-springs.md): read when choosing a curve.
- [Choreography](choreography.md): read when more than one thing moves.
- [Kinetic typography](kinetic-type.md): read when type itself moves.
- [Logo reveals and stings](logo-reveals.md): read when a mark appears.
- [Animated data](animated-data.md): read when a chart or counter moves.
- [Callouts](callouts-and-highlights.md): read when calling out a part.
- [Interface animation](interface-animation.md): read for walkthroughs.
- [Device frames and screen replacement](device-frames.md): read when
  a screen sits in a device, in perspective, or replaces a capture.
- [Composing the vertical frame](vertical-composition.md): read when
  laying out 9:16: scale, balance, what may sit behind the interface.
- [Depth and richness](depth-and-richness.md): read when a drawn piece
  looks flat: layers, light, shadow, grain, parallax, when to stop.
- [Type-led pieces](type-led-pieces.md): read when words are the hero:
  size bands, type that carries the message, two languages as one system.
- [Holds and ambient motion](holds-and-ambient-motion.md): read when a
  hold must stay alive.
- [The product and the hook frame](product-and-hook-frame.md): read when
  planning the first seconds or drawing a product in code.
- [End cards](end-cards.md): read when designing the last card.
- [Transitions](transitions.md): read when joining scenes.
- [Compositing basics](compositing-basics.md): read for alpha,
  mattes, blend modes, masks, colour matching and layer order.
- [Keying and roto](keying-and-roto.md): read when removing a background.
- [Tracking and repair](tracking-and-repair.md): read for tracking,
  clean plates, object removal and stabilising.
- [Character animation](character-and-rigs.md): read when a mascot moves.
- [Three-dimensional literacy](three-d-literacy.md): read when a
  camera, light, material or product turn is in 3D.
- [Templates and systems](templates-and-systems.md): read when building
  reusable motion with fields.
- [Transparency and delivery](transparency-and-delivery.md): read
  when a motion element must carry alpha or be handed to an editor.
- [In code](in-code.md): read when the piece is rendered by a code
  renderer; determinism and Remotion's terms.
- [Toolbox](toolbox.md): read before choosing a code tool, and when two
  tools are combined; the table the agent fills and the decision rules.
- [HyperFrames](tool-hyperframes.md): read when building in HyperFrames.
- [Remotion](tool-remotion.md): read when building in Remotion.
- [Revideo and Motion Canvas](tool-canvas-frameworks.md): read when a
  piece is a generator-style canvas scene.
- [Lottie and Rive](tool-lottie-rive.md): read when a ready-made
  animation file plays inside a piece.
- [GSAP, three, Pixi, D3](tool-motion-libraries.md): read for movement,
  3D, filtered 2D or charts in a page.
- [FFmpeg and editly](tool-ffmpeg-assembly.md): read when cutting,
  grading, mixing, compositing or exporting.
- [The motion specification](motion-specification.md): read when
  writing the document that carries out a script and brand sheet.
- [Measuring a render](measuring-a-render.md): read before judging
  any render: inputs, computed measures and their limits.
- [Faults and diagnosis](faults-and-diagnosis.md): read when a render
  has judder, strobing, hold, overshoot or fringe faults.
- [Code or generation](code-or-generation.md): read when a shot could be
  drawn in code or generated.
- [Restraint](restraint.md): read when deciding what not to animate.
- [Scoring sheet](scoring-sheet.md): read when scoring a spec or render.
- [Worked decisions](worked-decisions.md): read for senior calls one to six.
- [More worked decisions](worked-decisions-2.md): read for calls 7 to 12.
- [Feedback notes](feedback-notes.md): read when writing review notes.
- [Sources](sources.md): read when a claim needs checking.
