# Styles: depth, material and light

Read when the piece needs volume, liquid, glass or a miniature world.
[Which style](index.md) says which to pick.

Code draws lettering only: a figure, drawing, object or texture named
here is made by a picture model or supplied, and code only moves it. Plain
colour fields, gradients, wipes and bars of real figures may be code.

## Isometric miniature

- Fits: a property community, logistics, a data or app system, a
  school campus. Not for: a single product sold on its surface.
  [judgment]
- Recognised by: equal angles, no vanishing point, a small world that
  builds itself, slides with no rotation. [S50001]
- Build: orthographic camera at 35.264 degrees elevation and 45 azimuth
  (`scene-3d`), or flat faces: scale 86.6 per cent, skew 30, rotate
  30. [S50001]
- Timing: ground tiles land as a wave; walls grow from 0 with a small
  overshoot, the roof 2 to 3 frames later; parallax 1 to 0.8 to 0.6.
  [S50001]
- Faults: a perspective lens sneaking in; everything growing at once.
  [judgment]
- Arabic: place titles flat to the screen, not skewed onto the iso
  plane, which breaks joins and legibility. [judgment]

## Soft 3D product ident

- Fits: a drink, a phone accessory, cosmetics packaging, a launch
  ident. Not for: a service with nothing to hold. [judgment]
- Recognised by: soft studio light, glossy or gummy material, an array
  of small objects rippling, a hero that lands and wobbles, shallow
  focus. [S50001]
- Build: `scene-3d` or a Blender pass (see the Blender seat); one
  large soft key, ambient occlusion, a damped spring on the hero.
  [S50001][judgment]
- Timing: long tail camera ease, about 80 per cent of the move in the
  first fifth; hero held a second at the end; motion blur on. [S50001]
- Faults: a plastic look on a real product; a render that shows a
  product colour the client does not sell. [judgment]
- Arabic: put the word on a flat plane facing camera, not extruded
  letter by letter. [judgment]

## Liquid motion

- Fits: juice, coffee, dairy, paint, skincare textures, a food week.
  Not for: medicine, law or banking. [judgment]
- Recognised by: drops that merge and stretch, a wavy front that wipes
  the frame, a mark that forms from the liquid. [S50001]
- Build: a generated plate, a Blender render or a supplied model; liquid
  is never drawn by code (no `liquid-flow`, `liquid` join or blurred
  circles). [S50001][judgment]
- Timing: cubic-bezier(0.22, 1, 0.36, 1), thrown, never even; side
  drops follow 2 to 3 frames late; a snap rebounds 2 to 3 frames.
  [S50001]
- Faults: flat blobs with no highlight; a wipe that hides the price.
  [judgment]
- Arabic: form the mark or word from the liquid only at the end, then
  hold the clean vector of it. [judgment]

## Soft gradient and frosted glass

- Fits: a software or AI product, a fintech app, a launch of a digital
  service. Not for: retail offers or food. [judgment]
- Recognised by: large blurred colour fields drifting slowly, frosted
  cards with a thin light edge, slow breathing motion. [S50001]
- Build: two or three neighbouring hues on a dark ground, blur 80 to
  150 px; cards with backdrop blur 20 to 40 px, 5 to 10 per cent white
  fill, 1 px inner line; add 3 to 5 per cent grain against banding.
  [S50001]
- Timing: drift loops of 20 to 40 s; text enters by opacity and 8 px
  rise; nothing fast. [S50001]
- Faults: clashing hues turning grey; small text on glass with low
  contrast. [judgment]
- Arabic: give Arabic lines extra height on the cards so dots clear
  the edge. [judgment]

## Tilt-shift miniature

- Fits: a development overview, a mall or park event, a delivery
  round. Not for: interiors or close product work. [judgment]
- Recognised by: high view, a narrow sharp band with blur above and
  below, strong saturation, small quick movements. [S50003]
- Build: blur masked to a gradient over the top and bottom thirds;
  `optics` in the studio; keep the sharp band on the subject.
  [judgment]
- Timing: small quick movers, a new frame every time (5ai); camera
  slides slowly.
  [judgment]
- Faults: blur over text; a band that misses the subject. [judgment]
- Arabic: all lettering sits above the finished blur, never inside it.
  [judgment]
