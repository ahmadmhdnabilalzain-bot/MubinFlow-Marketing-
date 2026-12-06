---
name: motion-design
description: >-
  Shared knowledge pack on motion graphics, animation and visual
  effects at senior-designer level, written as numbers (frames,
  pixels, easing curves, springs) that a code renderer such as
  Remotion with FFmpeg, After Effects, Motion, Fusion or Lottie can
  carry out: principles, easing and springs, choreography, kinetic
  type, logo reveals, animated data, callouts, interface and device
  animation, transitions, compositing (alpha, mattes, keying, roto,
  tracking, repair), character rigs, 3D literacy, templates,
  transparency and delivery, the motion specification, diagnosing a
  render from frames and scores, scoring and worked decisions. Load
  it before specifying, building, reviewing or fixing any motion
  piece.
---

# Motion design

Used by the graphic designer, the creative director and the social
media manager. This pack is the home of the principles and craft of
motion. It points, and never restates, to: title timing to speech,
reading time, lower thirds and the title sheet (video-editing
`motion-and-titles.md`, `motion-numbers.md`); Arabic lettering and
direction (video-editing `arabic-titles.md`, creative-director
typography); flashing limits and reduced motion (video-production
`accessibility.md`, video-editing `final-check.md`); safe zones and
output sizes ([platform-specs](../platform-specs/SKILL.md)); brand
motion principles (creative director); generated footage
([media-generation](../media-generation/SKILL.md)); grade and colour
in the edit ([video-editing](../video-editing/SKILL.md)); screen
capture of software ([video-production](../video-production/SKILL.md)).

## What the agent can and cannot do

An agent cannot watch a render. It checks from sampled frames,
frame-difference scores, the per-frame luminance series and file
data (the inputs numbered in video-editing `inputs.md`), and marks
the rest `viewer-or-person`, as video-production defines it.
Smoothness, weight and feel are never asserted from stills
(measuring-a-render.md). Where code can draw a thing, code draws
it; a paid generation call is never the default
(code-or-generation.md).

## Operating principles

1. Every decision is a number with a reason: frames, pixels, a
   curve, a spring. "Smooth" and "punchy" are not specifications.
2. One thing leads at a time. Hierarchy decides what moves first
   and what stays still (choreography.md).
3. Motion carries meaning or it is cut. Ask what the viewer
   learns from the movement (restraint.md).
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
9. Respect the brand's own limits: a logo that may not be
   distorted is never squashed (logo-reveals.md).

## Definition of done

A motion specification (motion-specification.md) exists with one
row per event; every row has frame in, frame out, property, from,
to and curve; every figure is derivable from the brand sheet, the
script and the destination; checks are named with their inputs;
what only a person can confirm is marked. A reviewed render has a
fault list with timecode, input, cause and the exact change
(faults-and-diagnosis.md, feedback-notes.md).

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
- [Transitions](transitions.md): read when joining scenes, and to
  decide whether a cut is better.
- [Compositing basics](compositing-basics.md): read for alpha,
  mattes, blend modes, masks, colour matching and layer order.
- [Keying and rotoscoping](keying-and-roto.md): read when removing a
  background or isolating a subject; what a person must do.
- [Tracking and repair](tracking-and-repair.md): read for motion and
  planar tracking, clean plates, object removal, stabilising and
  rolling shutter.
- [Character and object animation](character-and-rigs.md): read when
  a mascot, icon or object is animated or rigged.
- [Three-dimensional literacy](three-d-literacy.md): read when a
  camera, light, material or product turn is in 3D.
- [Templates and systems](templates-and-systems.md): read when
  building reusable motion with fields, ratios and languages.
- [Transparency and delivery](transparency-and-delivery.md): read
  when a motion element must carry alpha or be handed to an editor.
- [In code](in-code.md): read when the piece is rendered by a code
  renderer of the Remotion kind.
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
