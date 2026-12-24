# Transition timings by job

Verified: 2026-12-21 (timings adopted from the idea source S17818 and

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

checked against the pace and export tools on test films)

Read when a join between two pictures must connect them, not hide the
cut, and the brief asks for something more than a fade or a wipe.
Output: for each join, the job, the timing in seconds and the
protected element, written into the motion specification.

Fits: a film or an animated piece where one thing becomes another and
the viewer must follow it.

Not for: scroll or page transitions (see [transitions.md](transitions.md)
and the catalogue) or a plain cut that already reads.

## How to use the list

Start from two useful pictures. Draw the frame halfway between them.
Ask which part could only have come from this product, keep that part
recognisable, and change the scale, density, depth or material around
it. Choose the fastest transfer that still lets the viewer connect the
two states. [S17818]

The timings are trials at 60 frames a second. Convert through seconds
and use them in any renderer. At rest, show exact source pixels; add
fixed controls and text after any warping, never under it. Design one
central transformation for the brief and let the others prepare it,
finish it or answer it later; a string of unrelated effects is easy to
spot. [S17818]

## The eight joins

- **Grid cut** (one view to a closer view of the same thing). Match an
  internal detail and keep the grid origin there. Collapse the old view
  over 6 to 8 frames (0.1 to 0.13 s), cut on the coarsest grid, recover
  detail over 8 to 12 frames (0.13 to 0.2 s). Never mix samples from
  both sides of the cut; change the sound texture on the same frame.
  [S17818]
- **Edge-led reveal** (an action grows into the whole scene). Order a
  broken edge by the real selection or a value from the product. Let an
  accent ride just ahead of the edge. Settle the destination while the
  edge is still leaving. Keep the accent in the product's palette and
  restore the original pixels outside the edited area. [S17818]
- **Opening gap** (content takes over a line). Reserve a real slot in
  the line. The surrounding words move first; open a measured gap over
  about 10 frames (0.17 s); cut to the new item already inside it; drive
  the sides apart fast while the item stays sharp. The first exposed
  detail matches the old position. [S17818]
- **Staggered bands** (many changes resolve at once). Cut along edges
  the content already has: chart rows, a contact sheet, a strip of
  frames. Start related rows or columns a few frames apart, put the
  longest travel at the strongest blur, and land them in new positions
  within 16 to 30 frames (0.27 to 0.5 s). A soft slicing sound can
  bridge several impacts. [S17818]
- **Ink carry** (the same material is used again). Release actual ink
  from one contour, carry it a short distance, and resolve it into the
  new shape over 18 to 30 frames (0.3 to 0.5 s). The shape may stop
  reading for a few frames; avoid long runs of unrecognisable points and
  keep the points clear of nearby copy. Match scale and visual weight
  before the move starts. [S17818]
- **Focus resolve** (emphasis without moving the sentence). Arrive near
  final size, resolve a small shift and local softness over 6 to 12
  frames (0.1 to 0.2 s), and start the next group before the last has
  settled. The rest of the line stays sharp and the baseline does not
  move. The incoming layer is absent until its start frame. [S17818]
- **Passing pictures** (variety under one thought). Send real examples
  on two paths at different depths past a protected read, one every 5
  to 12 frames (0.08 to 0.2 s); one path speeds up while the other
  brakes. Interrupt the flow on the choice. Draw far to near and check
  the smallest gap between moving shapes on every frame of a crossing.
  [S17818]
- **Contact light** (a small event travels). Charge a real contour in 3
  to 5 frames (0.05 to 0.08 s), start the response at contact, and let
  the light fall off over 10 to 18 frames (0.17 to 0.3 s) while the
  response goes on. Give the first active state its own exposure so the
  light cannot hide it. Fade the emitter completely and compare the
  last frame with the clean interface. [S17818]

## Decide

1. Name the subject on both sides of the join, and what stays put or
   moves through it. Done when both are one noun each.
2. Pick the join whose protected element is the one the viewer needs:
   a detail (grid cut), a place to read (opening gap, focus resolve),
   a set of values (bands), or a material (ink carry).
3. Test the hardest join at full speed and at phone width, then with
   the cleverest effect removed. Done when the version with the effect
   makes the product easier to remember, or the effect is cut.
4. Run the render through [measuring-a-render.md](measuring-a-render.md)
   and the pace review; a join that reads as a pop or a dead stop is
   not finished.

## When the standard move is wrong

- A calm, luxury brief wants fewer, slower joins; a staggered-bands
  join reads as hurry there. Use a cut under cover or a focus resolve.
- A single effect that appears once and leaves the story unchanged is
  decoration: turn the transformed thing into something used in the
  next shot, or cut it.
- A join that risks flashing gets fewer reversals and smaller regions;
  see the flashing rules in [video-production](../video-production/SKILL.md).

## UAE

Arabic words are joined: bands, gaps and grids must never cut through
a word. Open the gap between words, and reserve the slot at the right
edge of an Arabic line, where reading starts. [judgment] Lettering and
direction are in [method-arabic-and-gulf.md](method-arabic-and-gulf.md).

## Failure modes

- The grid never resolves: the recover stage is under 8 frames; extend.
- The destination looks pasted: its lighting and plane differ from the
  old shot; match them before timing the cut.
- Pictures collide in a pass: the far-to-near order or the gap check was
  skipped.
- The line is unreadable at the join: shorten the sentence or give it
  a fixed place.

Check first when a join feels wrong: the frame at the most hidden point,
then the first frame where the new detail reads.
