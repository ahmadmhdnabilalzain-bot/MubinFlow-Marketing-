# Own site order: rehearsal, 24 December 2026 (fourth run)

Run on a scratch copy of the order's folder, with a stand-in pick
(card-b-1), stand-in seats, pictures, planning agents and owner verdicts,
the real builder and page checks, and reviews open in the test
configuration only. No paid call, nothing live. Network to any paid host
was cut. Driver: `lab/w-own-rehearsal/tests/rehearse.mjs` (run it only in
a scratch copy). No check was stepped over.

## State (paused by the lead, 18:22 UTC)

- **Runs free:** from the stand-in pick to the client's approval, with no
  check stepped over.
- **Left:** the client's approval, hosting, launch; the Arabic home's
  opening; the card's "why"; the two copy lines below.
- **Price still to pay, as known:** about 55 to 60 US dollars; up to about
  18 more if Brokers and Marketing are rewritten.

## Steps

Cost is what the same step was logged at on this order's earlier runs
(US dollars, retries included). A new run may differ.

| Step | Result | Still to pay |
|---|---|---|
| concept cards, preview, pick | filed earlier; stand-in pick | 0 |
| website-concept (review at 90) | signed on the real order | 0 |
| website-concept-pictures | ran with a stand-in opening still | 0 |
| website-visuals (Nano Banana 3) | ran | 3 |
| measurement-plan | ran | 3 |
| website-brief | ran | 10 |
| arabic-brand-sheet | ran | 14 |
| website-copy | ran | 5 to 10 (below) |
| one client approval of the three | stops, as meant | 0 |
| website-design | ran | 5 |
| website-build (opening on real 3D) | ran, every page check | 15 |
| build-match, bar-compare (stand-in) | ran | 0 |
| approve | stops, the client's move | 0 |
| hosting, launch | not run here | 0 |

About 55 to 60 in all, without the Arabic headline check and the
reviewer's judge, which have no logged figure. A live-3D plan is no longer
paid for: an order that holds its own opening plans none.

Copy: a page filed and passing today's checks is taken as it stands.
Projects passes. Insurance Brokers and Marketing each fail one check (a
filed line left out; an order rule of ours), so they are rewritten, at
roughly 6 to 9 each, unless their two lines are edited first, which is
free. The other pages are the 5 to 10 above.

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
| A skip link was counted as words at the edge | `site-qa-gutter` |
| The demo label printed the design notes after it | `demo-label` |
| A redirect on load crashed the live-3D check | `interaction-weight` |
| `launch` did not tell the hold which order it was | `hold-job` |
| Nothing placed the opening on a composed site | `place-opening` |
| The stand-in Arabic page had fewer sections | run above |
| A tap under a site header did not open a panel | `walk-in.browser` |

For every client as well: after a website pick the creative director, not
the client, approves the film script; the client's page says in one line
how each concept moves; a reviewer judges the built page before approval;
what a client changes after signing reaches every reader; an opening's
panel reaches that thing's own full page.

## What waits for the owner

1. **The built site against the picked picture and against the bar**: no
   model judges our own site.
2. **Approval** of the delivered site, then where it is hosted.

## What the real run still needs

- The opening's still recorded on the order
  (`node tools/record-opening-still.mjs <order.json> <still.png>`).
- A machine with a graphics card for the frame-rate check, or delivery is
  held. Renting one costs money; not estimated.
- Lighthouse on the building machine (`LIGHTHOUSE_BIN`) and Chromium
  (`CHROME_PATH`).

## Limits found

- The opening is placed on the English home page only. The Arabic home
  keeps its composed first screen: the opening has no Arabic words yet.
- On each product page the panel's screen now stands first.
- The card's one-sentence "why" is not on the card yet (asked of the
  session that owns the card writer).

## Not proven

Real seats and real pictures; the reviewer with a real judge; frame rate on
a graphics card; a real phone; hosting and launch.
