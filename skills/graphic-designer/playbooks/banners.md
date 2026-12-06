# Playbook: display banner set, static and animated

Verified: 2026-12-06

## Trigger

A display or remarketing campaign needs banners in multiple sizes.

## Inputs

`creative-brief`, `creative-direction`, `brand-guidelines`,
`copy-deliverable`, `paid-media-plan` (sizes, placements, offer),
`review-decision`, the ad network's current spec page (check before building),
the size list from the ad owner.

## Specifications to hold to (Google Ads, uploaded ads) [S61]

- Image ads (GIF, JPG, PNG): 150 KB maximum.
- Animated GIF: 30 seconds or shorter; looping allowed but must stop
  at 30 s; frame rate slower than 5 FPS.
- HTML5: zipped, 600 KB or less, at most 40 files; external resources
  only from Google fonts and Google-hosted libraries; include the
  `ad.size` meta tag; account eligibility rules apply.
- Responsive display ads: landscape 1.91:1 at 1200 x 628 (minimum
  600 x 314), square 1200 x 1200 (minimum 300 x 300), each up to 5,120
  KB; logos 1200 x 300 and 1200 x 1200 [S62].
- IAB lightweight guidance: at most 10 file requests on initial load;
  subload after the load event. Industry-body initial-load guidance by
  size group, not the ad platform's cap: 50 KB for 320 x 50, 100 KB
  for 728 x 90, 150 KB for 300 x 250, 160 x 600 and 970 x 90, 250 KB
  for 300 x 600 and 970 x 250. Its fixed-size table lists 150 KB for
  728 x 90, so use the stricter 100 KB [S63]. The ad platform's own
  upload cap for image ads is 150 KB (see `platform-specs` display
  banners); meet the stricter of the two.
Networks change rules; read the live page before export and record
its URL and the date read in the deliverable (step 1).

## Steps

1. Get the size list; open the live network spec page and write its
   URL and the date read into the deliverable. Group sizes by aspect
   (square, wide, tall, small strip). Done when each group has a master
   and the spec date is recorded.
2. Design one master per group (for instance 300 x 250, 728 x 90,
   160 x 600, 320 x 50). Not one design scaled to all sizes.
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
6. Respect accessibility: no more than 3 flashes per second; any
   motion past 5 seconds needs a way to stop [S1].
7. Build the static fallback (the end card) for every size; it is what
   many placements show.
8. Export: GIF with gifski or ffmpeg palette tools [S57], JPG or PNG
   with the compression flags in tools; check weight against the
   spec. HTML5: weigh the ZIP.
9. Preview each size in a browser at 100% on a phone and desktop.
10. Self-check, name, submit.

## Decision points

- GIF vs HTML5: GIF for simple animation, HTML5 for crisp type and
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

- Gradients and photos in GIF: banding and weight. Use flat colour
  or JPG static.
- Text 8 px high at 320 x 50: unreadable.
- Animation that hides the offer until frame 3.

## Effort

Eight sizes static: half a day; with animation: one to two days.
