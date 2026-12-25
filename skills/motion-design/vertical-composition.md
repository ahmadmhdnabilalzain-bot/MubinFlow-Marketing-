# Composing the whole vertical frame

Read when laying out any 9:16 piece, and when a render leaves a band of
the frame empty. The platform zones themselves (the top and bottom
margins where the interface sits) are in
[platform-specs](../platform-specs/SKILL.md); this file says how to
use the whole frame once they are known. The case behind it: a drawn
15-second advert kept everything inside the zone, so the lower third to
half of every frame was empty and the hero was small.

**Code draws lettering only**, plus plain colour fields, gradients and
wipes as layout. Floors, shadows and shapes that picture a thing come
from a photograph, footage, generation or a supplied file.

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
2. **Scale, one rule for the pack**: a single hero object fills at
   least 15 per cent of the frame area or 50 per cent of its width. A
   product that is shown but is not the hero (a supporting shot, a pack
   beside the hook) has a lower floor: 12 per cent of the area or 25
   per cent of the width. When the product is the hero, the hero floor
   applies. The case's bean was 250 x 340 px: 4 per cent of the area.
   At 560 x 780 px an ellipse covers 16.5 per cent. [judgment]
   ([product-and-hook-frame.md](product-and-hook-frame.md) says when
   the product must be seen and points here for how large.)
3. **Anchor the layout** on one axis: a centre line, or the start edge of
   the language (left for English, right for Arabic). Everything aligns
   to it or sits on a clear grid of thirds of the zone's height.
4. **Balance**: compute the ink-weighted centre of the subject (each
   pixel weighted by how far it differs from the ground). It should fall
   between 40 and 55 per cent of the height and within 8 per cent of the
   width of the anchor. Heavier at the top than at the bottom is the
   common fault when the bottom was avoided. The floor does not count:
   measure with the floor, scrim, ground gradient and grain layers off
   (name them in the spec so they can be hidden), or, from a final
   frame alone, weight each pixel by its difference from the median
   colour of its 96 px neighbourhood, which cancels large flat or
   gradual areas. The floor is tested by the empty-band test, not here.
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

## Where the hook goes when the zone and the grid crop both apply

A profile grid crops the frame: 3:4 or 4:5 in some grids (film-editor
cover frame), a square in others. This pack keeps the stricter centre
1:1 (y 420 to 1500 on 1080 x 1920) [judgment]. If the piece can appear
in a grid, the hook block lies wholly inside that crop and the zone's top
margin (y 269) is not where it starts: the hook's top edge is at y 440
or lower. In the "words up" recipe the band between 269 and 440 holds
picture content and the mark only. If no destination crops to a grid,
the safe zone alone decides and the hook may start at its top. Write
which case applies in the spec header.

## Worked example (a layout animatic)

This frame places the picture: the bean is a slot for the hero, built
as the client's own product (photograph, lit model or shot), and the
tan floor stands for a lit floor with a matching contact shadow; the
numbers fix where they go and how big. A hero drawn flat is finished
only where illustration is the brand's documented style
([product-and-hook-frame.md](product-and-hook-frame.md)); otherwise the
craft list of [code-or-generation.md](code-or-generation.md) applies.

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
  fits 950 px, about 128 px (6.7 per cent), measured with the loaded font,
  at a display pitch of 1.3; block y 590 to 1132 (45 per cent centre), so
  inside the grid crop.
- Tests: empty bands 0; hero 40 per cent of the frame area; ink-weighted
  centre of the subject (floor layers off) at 47 per cent of the
  height; compact mark top left at 72, 285.

## Checks from a still

Empty-band shares; hero area; ink-weighted centre (floor off); hook
inside the grid crop where one applies; every reading element
inside the zone; the bottom band's luminance; at quarter size
(270 x 480) the hero and hook still read.

## Failure modes

- Treating the zone as the frame: a small hero and a hollow bottom.
- Putting the hook just above the interface so it crowds the
  call-to-action area.
- A floor with a hard edge at the interface boundary.
- A scrim so heavy it dulls the palette.
- A symmetric layout with the weight at the top.

## Choosing

Pick the layout recipe by the brief. [judgment]

- Hero up, words low: fits a product or a person that must be seen
  first (food, a pack, a face), with a short line and a price or
  action. Does not fit a long Arabic line; it needs a taller block
  than the lower zone gives.
- Words up, hero low: fits a headline-led offer, a question or a
  statement hook, where the words are the reason to stop. Does not
  fit a piece that may appear in a profile grid, because the grid
  crop starts near y 420 and the hook must start at 440 or lower.
- Split field: fits a before and after, two options or a price
  against a product. Does not fit a single hero; the line cuts it.
- Ghost hero: fits a large product mark behind a short line when the
  message is words. Does not fit small type or a busy picture; text
  contrast drops below 7:1.
- Full-bleed picture with a scrim: fits footage, where the ground is
  not under your control. Does not fit a drawn piece, which can build
  its own ground and keep the palette clean.
- One rule for the choice: the thing the viewer must read goes where
  the zone is quietest; the thing they must feel goes behind the
  interface band.

Traps: judging balance on a frame with the floor on (the floor
fakes weight at the bottom); testing at full size only (check at 270
by 480, where the hook must still read); an Arabic and a Latin line
sized to the same pixels (the Arabic reads smaller; measure with the
loaded font, as the example does).

Source for the luminance bound used above: the contrast ratio is
`(L1 + 0.05) / (L2 + 0.05)` and white has L = 1, so 4.5:1 against
white needs the ground at or below `1.05 / 4.5 - 0.05 = 0.183`; run
here in Node (0.1833). The W3C contrast page defines both terms
[S12515].
