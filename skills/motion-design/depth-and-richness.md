# Depth and richness in a drawn piece

**Code draws lettering only**, never an illustration or object. Use
these moves for lettering, on supplied or generated artwork composited in
code, and for layout animatics that are never delivered; the pictures
themselves are generated or supplied. Read when artwork reads as
clip-art: flat fills, hard edges, no light. A product film needs more
than vector depth: its
light, shadow and material come from the client's photographs or
footage, or shots built on them
([code-or-generation.md](code-or-generation.md)). Pushing a flat
illustration toward depth is a set of small, numbered moves. Shape
language and finish for stills are the graphic designer's
`visual-language` framework: stills there, motion here. The brand
sheet and the restraint level ([restraint.md](restraint.md)) set how
far to go; a flat brand style takes only the first two moves.

## What flat looks like in numbers

Count the tones. Take a sampled frame's luminance histogram (input 7
in video-editing `inputs.md` holds one per sampled frame) as 16 equal
bins; count the bins that hold at least 1 per cent of the pixels. Flat
clip-art gives 4 to 6 bins; a piece with light and texture gives 9 or
more.

A deliberately dark scene (a night sky, a roast black ground) cannot reach
9 bins over the whole frame, and lifting its ground to get there breaks
text contrast. Do both of these. Light the scene away from the text: put
the light, the rim and the glow on the hero and its surroundings, and keep
the ground behind every text box dark enough for the contrast the text
needs. Count the bins on the lit area only: the hero's bounding box grown
by half its size on each side, which is where the light falls. For a scene
whose median luminance is under 25 per cent of full scale the floor on the
lit area is 7 bins; any other scene keeps 9 over the frame. [judgment]

Also count the hard edges: if every edge of the hero is a clean vector
line with the same contrast, nothing is lit.

## The moves, in order of value

1. **Layer the frame into at least four depths.** Far ground (gradient or
   floor), mid shapes (supporting forms, 15 to 30 per cent lighter or
   darker than the ground), hero (the sharpest, highest contrast),
   foreground accents (particles, an out-of-focus edge). Name the layers in
   the spec; each has its own depth factor for parallax.
2. **One light, one direction.** Choose a key light angle (for example
   top left, 35 degrees above the horizon) and keep it for every object.
   Shadows fall the other way; highlights face it.
3. **Three tones per object.** Shadow, base, light, spaced 12 to 20
   points of lightness apart, taken from the brand palette's own mixes
   (derive them; do not leave the palette's hue family: stay within 8
   degrees of hue). A gradient across the form from light to shadow
   covers 30 to 60 per cent of the base tone's luminance range.
4. **Contact and cast shadow.** Contact shadow: a blurred dark
   ellipse under the object, blur 4 to 8 per cent of the object's width,
   opacity 35 to 55 per cent, multiplied. Cast shadow: an offset copy of
   the silhouette, offset = object height times 0.3 to 0.6 along the
   light's opposite direction, blur 8 to 15 per cent of the object's
   width, opacity 15 to 30 per cent. Floating objects get smaller, softer
   shadows as they rise.
5. **A highlight and a rim.** A specular spot: 8 to 15 per cent of the
   object's width, at the point facing the light, 40 to 70 per cent
   opacity, soft edge. A rim light on the shadow side, 2 to 4 px wide at
   10 to 20 per cent opacity, separates the hero from its ground.
6. **Ambient occlusion where forms meet.** A dark blur 20 to 35 per
   cent opacity in creases and where one object rests on another.
7. **Texture and grain.** Film-like grain: noise at 2 to 4 per cent
   opacity over the whole frame, 1 to 1.5 px grain, renewed every
   frame from a seeded generator that takes the frame number
   ([in-code.md](in-code.md)). Paper or print texture: 4 to 8 per cent,
   multiplied, only on
   large flat areas. Grain also hides banding in gradients
   ([compositing-basics.md](compositing-basics.md)).
8. **Atmosphere.** Far objects are lighter and lower in contrast by 15
   to 30 per cent; near objects sharper. A soft vignette: 8 to 15 per
   cent darkening at the corners, never visible as a shape.
9. **Parallax.** A slow push-in of 4 to 8 per cent over the shot, with
   each layer scaled by its depth: `scale = 1 + push x depth`, where
   far is 0.3, mid 0.6, hero 1.0, foreground 1.4. Layers also drift
   sideways by depth times 0.5 to 1 px a frame. Never move the hero
   slower than the ground.
10. **Colour depth.** Let a light colour fall on a shadow: shadows lean
    5 to 10 per cent toward the palette's second hue; highlights toward
    the lightest tone. The cast of colour must not push text or logo
    colours off the sheet's values: sample them after.

## A hero graphic is never crossed

A hero graphic (a ring, a badge, a counter, the product) sits above every
background shape in the layer order. Background shapes pass behind it
whole or stop short of it; none cuts through it or shows through it. The
case's skyline crossed the lower part of a ring and read as an error.

- Check from a frame: grow the hero's bounding box by 16 px; edges inside
  that margin that are not the hero's own (find them by rendering the frame
  with the hero layer off and comparing edges) must number zero.
- Give a hero its own plate or soft contact shadow where it overlaps
  texture, so it separates from its ground.
- Keep the layer order in the spec: ground, far shapes, mid shapes, hero
  graphic, foreground accents, grain.

## How the renderer does it

Draw gradients as vector fills inside the shape, not as CSS
`background-image`, which a code renderer asks you to avoid because it
does not wait for it ([in-code.md](in-code.md)) [S7]. Blur and shadow
are filters on a group; give a grain filter a fixed seed so every
render matches. Each filter costs render time: count them
([in-code.md](in-code.md)).

## When to stop

- At most three kinds of effect in one frame (light, grain,
  parallax), at level 3 and 4; two at level 2; one at level 1.
- Text keeps its contrast over every texture: measure the worst pixel
  behind a letter, not the average (video-editing
  `motion-numbers.md`).
- Stop when a move no longer shows at quarter size (270 x 480). A
  detail you cannot see on a phone costs render time and adds
  nothing.
- Respect a flat brand: if the guidelines say flat, use grain, a
  contact shadow and one offset shadow, and no gradients on the logo.
- Never add depth to the logo: it is used as supplied.

## Worked example (an illustration or a layout animatic)

The bean below is drawn: use it for an illustrated brand, or as the
first pass that a lit model or photograph of the product finishes.

Rimal Roastery, the case's bean (a flat sage ellipse). Rebuilt as a
layered hero, 880 x 1200 px, key light top left at 35 degrees:
- Base sage `99AE95`; shadow tone `6E8A6B`; light tone `C4D3BE`; gradient
  from the light tone at 25 per cent of the height on the left to the
  shadow tone on the right edge.
- Crease: a curved dark stroke, 18 px, shadow tone at 70 per cent, with
  an ambient occlusion blur of 24 px at 25 per cent.
- Specular: an ellipse 110 px wide, white at 55 per cent, blur 30 px,
  at the upper left third.
- Contact shadow: ellipse 760 x 90 px, brown, 45 per cent, blur 50 px, at
  the floor line; cast shadow 40 px right, blur 90 px, 20 per cent.
- Grain 3 per cent, 1.2 px, seeded by frame; vignette 10 per cent.
- Parallax: a 6 per cent push over 60 frames; the bean at 1.0, the floor at
  0.3, three seeded dust motes at 1.4.
- Check: the tone count rises from 4 bins to 10; the text contrast on the
  worst pixel behind a letter is 6.8:1, above 4.5.

## Failure modes

- Gradients and shadows with different light angles on two objects.
- A shadow that does not touch the object: it floats.
- Grain that is frozen because its seed ignores the frame number, or
  that repeats every few frames.
- A highlight that is a hard white circle.
- Every effect at once: richness turned into noise.

## Choosing

Pick how deep to go by the brand's style and the job. [judgment]

- Two moves only (one light, three tones): fits a flat or geometric
  brand style and any piece at restraint level 1. Does not fit a
  product film; it needs real light.
- Four layered depths with parallax: fits a hero, a title scene or an
  explainer opener drawn in code. Does not fit an interface walk-through,
  where parallax fights the screen being read.
- Full lighting (key, rim, contact shadow, grain): fits a premium
  object brief. Costs render time and a risk of a muddy palette; keep
  the ground behind text dark enough. Near alternative: photograph or
  lit model, which beats vector depth for a product.
- Grain and noise: fits a drawn piece that looks too clean. Does not
  fit gradients in 8-bit video, where noise raises banding risk and
  file weight; dither at low strength instead and compare the bitrate.
- Stop rule: when the tone-bin count (9 over the frame, 7 on the lit
  area for a dark scene) is met and the hero still reads at quarter
  size, stop adding.

Traps: shadows from two light directions; rim light on every object,
so none stands out; depth made only of blur; a gradient on text so its
contrast changes mid-word.
