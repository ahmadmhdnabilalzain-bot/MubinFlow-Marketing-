# Own site order: rehearsal, 24 December 2026 (third run)

Run on a scratch copy of the order's folder, with a stand-in pick
(card-b-1), stand-in seats, pictures, planning agents and owner verdicts,
the real builder and page checks, and reviews open in the test
configuration only. No paid call, nothing live. Network to any paid host
was cut. Driver: `lab/w-own-rehearsal/tests/rehearse.mjs` (run it only in
a scratch copy).

## Steps

Cost is what the same step was logged at on this order's earlier runs
(US dollars, retries included). A new run may differ.

| Step | Result | Estimate |
|---|---|---|
| concept cards, preview, pick | filed earlier; stand-in pick | 0 |
| website-concept (review at 90) | ran | 4 |
| website-concept-pictures | ran with a stand-in opening still | 0 |
| website-visuals (Nano Banana 3) | ran | 3 |
| measurement-plan | ran | 3 |
| website-brief | ran | 10 |
| arabic-brand-sheet | ran | 14 |
| website-copy | ran | 46 |
| one client approval of the three | stops, as meant | 0 |
| website-design | ran | 5 |
| website-interaction (live-3D plan) | ran | not logged |
| website-build | BUILD_RESULT | 15 |
| build-match, bar-compare (owner) | LATER_RESULT | 0 |
| approve | the client's typed word, as meant | 0 |
| hosting | recorded as none yet | 0 |
| launch | lists what is open (below) | 0 |

Total about 100, without the live-3D planning, the Arabic headline check
or the 3D opening, none of which is in a logged figure.

## Faults of ours found and mended, each with a test

| Stop | Test |
|---|---|
| Sign-off refused: the judging hold saw no order | `website-port-job` |
| A pick from a set-aside card round blocked the order | `new-concepts` |
| A product with no line was marked "is live" | `site-brief-faults` |
| The third product's screens had no proof rows | `screen-records` |
| A product page's first picture was told to wait | `site-qa-pictures` |
| English-marked warning failed the Arabic contact page | `seo-geo-mixed` |
| A live 3D poster had no width and height | `site-media-poster` |
| Home buttons took another product's words | `site-home-actions` |
| 718 KB of 3D script loaded before the first picture | `web-split` |
| A second build could not be filed | `delivery-cli` |
| Build capture failed on a long helper name | `name-shim` |
| The chosen treatment was not the one checked | `sector-bar-depth-choice` |
| Words at the window's edge on a wide screen | `site-qa-gutter` |
| Approval asked for a verdict nobody could file | `page-review` |
| The brief carried the brand name alone | `site-rows-brand` |
| Phone versions of screens never reached the build | `phone-twins` |

For every client as well: a reviewer now judges the built page before
approval and no typed page verdict is taken; what a client changes after
signing reaches every reader (`amendments-held`); a missing materials
clone is made and the screens list is written by the step; an opening's
panel must reach that thing's own full page (`opening-panels`).

## What waits for the owner

1. **The concept's home heading "What is MubinFlow?"** Your rule writes
   the brand only as "MubinFlow - <Product>". May this one heading stand,
   or should it change?
2. **The built site against the picked picture and against the bar**: no
   model judges our own site.
3. **Approval** of the delivered site, then hosting.

## What the real run still needs

- The opening's still (`order.openingStill`): no step writes it yet; the
  walk-in work has been asked to.
- The directed walk-in opening: not joined to the builder, so its part is
  not yet in the build.
- A machine with a graphics card for the frame-rate check, or delivery is
  held. Renting one costs money; not estimated.
- Lighthouse on the building machine (`LIGHTHOUSE_BIN`) and Chromium
  (`CHROME_PATH`).
- A product model (`.glb`) on the order for the live scene.

## Not proven

Real seats and real pictures; the live scene with the product's own
model; the walk-in opening end to end; the reviewer with a real judge;
hosting and launch.
