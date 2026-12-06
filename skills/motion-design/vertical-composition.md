# Composing the whole vertical frame

Read when laying out any 9:16 piece, and when a render leaves a band of
the frame empty. The platform zones themselves (the top and bottom
margins where the interface sits) are in
[platform-specs](../platform-specs/SKILL.md); this file says how to
use the whole frame once they are known. The case behind it: a drawn
15-second advert kept everything inside the zone, so the lower third to
half of every frame was empty and the hero was small.

## Two kinds of content

- **Reading content**: text, logo, price, call to action, the identifying
  feature of the hero. It stays inside the safe zone, always.
- **Picture content**: grounds, floors, shadows, shapes, textures, the
  body of the hero. It fills the whole 1080 x 1920 frame and may sit
  behind the interface area. A frame that uses only the safe zone has
  wasted a third of itself; one that puts words behind the buttons has
  lost them.

## What may sit behind the interface area

Allowed: ground colour and gradient, a floor or horizon, soft shadow,
texture and grain, the lower part of a hero whose identifying feature
is higher, decoration, an ambient light. Not allowed: any text, the logo,
the price, the call to action, a face's eyes, the label of a product.

The platform draws light text and buttons over the bottom band. Keep the
ground there dark enough for it: for white interface text to hold 4.5 to
1, the ground's relative luminance must be 0.18 or less
(`1.05 / 4.5 - 0.05`). On a light ground (cream is about 0.86), lay a
scrim of the palette's darkest tone, 25 to 40 per cent opacity, over the
bottom 20 per cent of the frame, graded so it has no visible edge.
[judgment]

## The empty-band test

Cut the frame into ten horizontal bands of 192 px. For each band compute
the share of pixels that differ from the frame's ground colour by more
than 3 per cent (a "content share"). A band under 3 per cent is empty.
[judgment]

- No two adjacent bands may be empty unless the empty area is planned
  negative space that carries a ground (a floor, a horizon, a gradient)
  and the brief calls for calm (restraint level 1).
- The case's frames had four or five empty bands at the bottom: fail.
- A hold or end card is tested the same way on its last frame.

## Anchor, scale and balance

1. **Focal point**: one. Place the hero's centre at 38 to 45 per cent of
   the frame height (y 730 to 860 of 1920), a little above the geometric
   centre, which is where the eye rests. [judgment]
2. **Scale of the hero**: a single hero object fills at least 15 per
   cent of the frame area, or 50 per cent of its width. The case's bean was
   250 x 340 px: 4 per cent of the area. At 560 x 780 px an ellipse
   covers 16.5 per cent. [judgment]
3. **Anchor the layout** on one axis: a centre line, or the start edge of
   the language (left for English, right for Arabic). Everything aligns
   to it or sits on a clear grid of thirds of the zone's height.
4. **Balance**: compute the ink-weighted centre of the frame (each pixel
   weighted by how far it differs from the ground). It should fall
   between 40 and 55 per cent of the height and within 8 per cent of the
   width of the anchor. Heavier at the top than at the bottom is the
   common fault when the bottom was avoided.
5. **Floor**: where the hero stands on something, draw the floor to the
   bottom edge, with its horizon at 60 to 68 per cent of the height. The
   lower third then reads as a place, not a gap.
6. **Ghost hero**: a large hero (60 to 90 per cent of the width) set in
   a mid tone behind the type, text on top at 7:1 or better, uses the
   whole frame and puts the product large without competing with words.

## Layout recipes (1080 x 1920, zone from platform-specs)

- **Hero up, words low**: hero centre at 38 per cent, bleeding off the top;
  text block ends inside the bottom of the zone; floor and shadow fill the
  rest.
- **Words up, hero low**: text block starts just under the top margin;
  the hero rises from the bottom edge, with its identifying feature above
  the zone's lower limit.
- **Split**: the ground changes colour at a line between 55 and 65 per
  cent of the height; the lower field carries texture and the floor.
- **Ghost hero**: as above.

## Worked example

Case frame 1 (hook), Rimal Roastery, zone x 65 to 1015, y 269 to 1248.
Was: a 250 px bean at (540, 520), hook at 100 to 110 px, lower half
cream and empty. Now:
- Ground: cream to a tan floor from y 1180 to the bottom edge, with a
  brown contact shadow, 40 per cent opacity, blur 40 px, under the bean.
- Hero: a bean 880 x 1200 px, mid sage tone, centre (540, 820), behind
  the type, its crease at y 700 to 1000 inside the zone; its lower end
  runs behind the interface area to y 1420.
- Text: Latin "Roasted / Monday." at 160 px (8.3 per cent of the
  height) black on sage, 7:1; the Arabic line above at the size that
  fits 950 px, about 128 px (6.7 per cent), measured with the loaded font;
  block y 560 to 1161 (45 per cent centre).
- Tests: empty bands 0; hero 40 per cent of the frame area; ink-weighted
  centre at 47 per cent of the height; compact mark top left at 72, 285.

## Checks from a still

Empty-band shares; hero area; ink-weighted centre; every reading element
inside the zone; the bottom band's luminance; at quarter size
(270 x 480) the hero and hook still read.

## Failure modes

- Treating the zone as the frame: a small hero and a hollow bottom.
- Putting the hook just above the interface so it crowds the
  call-to-action area.
- A floor with a hard edge at the interface boundary.
- A scrim so heavy it dulls the palette.
- A symmetric layout with the weight at the top.
