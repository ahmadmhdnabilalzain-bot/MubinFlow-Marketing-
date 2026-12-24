# Playbook: display banner set, static and animated

Verified: 2026-12-14 (IAB caps read from the PDF's table [S19708],
figures in the [vendor reads](../library/d78/vendor-reads.md)).

## Trigger

A display or remarketing campaign needs banners in multiple sizes.

## Inputs

`creative-brief`, `creative-direction`, `brand-guidelines`,
`copy-deliverable`, `paid-media-plan` (sizes, placements, offer),
`review-decision`, the ad network's current spec page (check before building),
the size list from the ad owner.

## Specifications to hold to

Sizes, weights, animation limits, responsive display image sizes and
HTML5 rules are owned by the `platform-specs` pack: read its display
banners file and its Google ads file at export, and link to them
instead of copying numbers: [platform-specs](../../platform-specs/SKILL.md).
Industry initial-load guidance (IAB: 50 kB under 180k pixels, 100 kB
for 728 x 90, 150 kB for 300 x 250 and 160 x 600, at most ten file
requests) is a second cap, stricter in some size groups [S19708]; where the
two differ, meet the lower.

Working rule [judgment]: aim for about a third below the cap, so a late
change or a heavier fallback does not push a file over it.

Networks change rules; read the live page before export and record
its URL and the date read in the deliverable (step 1).

## Steps

1. Get the size list; open the live network spec page and write its
   URL and the date read into the deliverable. Group sizes by aspect
   (square, wide, tall, small strip). Done when each group has a master
   and the spec date is recorded.
2. Design one master per group (for instance 300 x 250, 728 x 90,
   160 x 600, 320 x 50), all from the same piece: same idea, image,
   line and offer, re-composed to fit each shape, not stretched and
   not a new idea per size.
3. Layout rules: logo, headline, one visual, one call to action
   button; headline at least 14 px high on small sizes, 20 px or more
   on 300 x 250 [judgment]; a 1 px border so white ads do not float on
   white pages.
4. Strip sizes (320 x 50, 728 x 90): one line of text, logo, button.
   Drop the image if it cannot be read at size.
5. Animation plan: three frames or fewer: hook, proof or offer, end
   card with call to action. 15 seconds maximum total and stop on the
   end card [judgment] [S61]. The first frame must carry the message
   for people who never see frame 2.
6. Respect accessibility: no more than 3 flashes per second [S19703];
   moving content that starts alone and runs past 5 seconds needs a
   way to stop [S19704].
7. Build the static fallback (the end card) for every size; it is what
   many placements show.
8. Export: animation as MP4 or HTML5, never GIF; the static fallback
   as JPG or PNG; video and HTML5 with the compression flags in tools;
   check weight against the spec. HTML5: weigh the ZIP.
9. Preview each size in a browser at 100% on a phone and desktop.
10. Self-check, name, submit.

## Decision points

- No GIF: MP4 for simple animation, HTML5 for crisp type and
  small size; HTML5 needs account eligibility [S61].
- Responsive display ads: supply the full image and logo set and let
  the network assemble; keep text out of images because the network
  overlays headlines [judgment].
- Over 150 KB: reduce colours, simplify gradients, cut frames; do not
  drop below legibility.

## Quality gate

Every size under its weight cap; end card reads alone; text legible at
actual pixel size; animation within length; both languages where
needed.

## Output

`design-deliverable` with a size matrix: size, format, KB, duration,
file name.

## Failure modes

- Gradients and photos in small animated files: banding and weight. Use flat
  colour
  or JPG static.
- Text 8 px high at 320 x 50: unreadable.
- Animation that hides the offer until frame 3.

## Effort

Eight sizes static: half a day; with animation: one to two days.

## Choosing

- A static set: the fewest sizes the plan needs. Not every size the
  network lists.
- Animation: 15 seconds or less and a final still that carries the
  message (see accessibility). Not a loop.
- A very small strip: the logo and one word. Not the full message.
- A rich offer: send it to the landing page, not into the banner.
- Near alternative: responsive display ads built by the network from
  your assets; they cost layout control.

## Traps

- Weight limits and format rules vary by network and change; check the
  current spec page before building.
- Text under 14 px on the small sizes.
- A final frame that appears only after the first loop.
