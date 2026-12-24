# Framework: 3D, CGI and VFX direction

Verified: 2026-12-14

## When to use

Use it when a brief needs a product render, a full CG film, a visual
effect added to footage, or a set extension, and you must say what to
ask a studio, how to review stages and what it costs in time. The
studio's pipeline and quote override these starting points. The
shared Blender pack holds the how-to;
this file holds direction.

## Method: five stages, one sign-off each

1. **Previs or animatic.** Rough camera, timing and scale in grey. Done
   when the edit works with no detail. Change anything here: it is
   cheap [judgment].
2. **Look development.** One hero frame: model, material, light, grade.
   Done when the client signs the still, because a look change after
   animation re-renders everything.
3. **Animation or layout.** Motion on grey or low-res renders. Review
   timing and acting, not light.
4. **Lighting and render.** Final light and test renders at full
   frame. Ask for a noise limit and a turntable of the product.
5. **Composite and grade.** Layers (passes) combined and graded to
   match footage. Done when the shot cuts into the film unnoticed.

Every stage has a sign-off and a number of rounds in the quote (social work:
one free round); a change to an earlier signed stage is a new order (4qy), said
kindly in one line.

## What to specify

- **Colour pipeline.** Ask for a stated working space; ACES is the
  open, documented system for film and VFX interchange [S7715]. Ask
  for linear, scene-referred renders handed over as multi-layer
  OpenEXR files, a standard format for VFX images [S7717].
- **Tool versions.** Studios pin software versions to a yearly VFX
  Reference Platform, so files open the same everywhere [S7716].
  Name the year in the hand-in so the studio's tools and yours match.
- **Passes.** Beauty, depth, object or cryptomatte IDs, shadows and
  reflections as separate layers let the colourist change one element
  without a re-render [judgment].
- **Camera match.** On a live-action plate, collect lens, height,
  tilt, a grey and a chrome ball and a set of measurements; the VFX
  supervisor writes the list ([set practice](set-and-suite-practice.md)).
- **Real-time and render time.** Real-time engines render in seconds
  at a quality cost; offline path tracing takes minutes to hours per
  frame. Ask for the render time per frame and the frame count; the
  arithmetic is yours to check: hours = frames x minutes / 60 /
  machines [judgment].

## Starting points

- Product turntable, 10 seconds at 30 fps = 300 frames; at 6 minutes a
  frame on one machine that is 30 machine-hours [judgment]. Films top
  out at 1080p.
- A product render passes when edges are clean, reflections show a
  believable environment, and logo and label type are sharp at
  100 per cent.
- Keep a hand-off pack: model, textures, HDRI, scene file, passes,
  colour space note; without it, a version two costs a rebuild.

## Run here

No render was made here; the sources were read, not run. Paid
studios and render farms are the client's to hire; a new paid service of
ours needs the owner.

## Trap

Reviewing the final render for a look the client never signed. Fix the
look at stage 2, and refuse later "can it feel richer" notes once the counted
rounds are used (one on a social piece, two on a website or logo);
offer the way on: a new piece from the package or a new order.

## When to depart

Skip stages for a still: look development is the job. For a one-off
social loop, collapse 3 and 4 into one review with a tight style
frame.

## Choosing

- **Full CG.** Fits impossible products, exploded views, repeated
  variants; not a hand-held human moment. Nearest alternative: the
  client's own footage.
- **Live action plus VFX.** Fits real people in a place with one
  addition (a sign, a skyline, a creature); not a total world swap.
- **Product CG on a real plate.** Fits packshot control with a real
  setting; costs a matched lighting and a lot of tracking.
- **Generated video.** Fits a quick mood piece; not a legally exact
  product, because details drift
    ([smart assets](../../frameworks/ai-asset-direction.md)).
- **Real-time engine.** Fits configurators and many variants; not a
  cinema-grade hero. Why not offline: queue time on the render.
