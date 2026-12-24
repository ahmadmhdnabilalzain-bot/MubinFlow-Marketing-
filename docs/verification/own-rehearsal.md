# Own site order: rehearsal, 24 December 2026 (second run)

Run on a scratch copy of the order's folder, with a stand-in pick
(card-b-1), stand-in seats, pictures and owner verdicts, the real builder
and page checks, and reviews open in the test configuration only. No paid
call, nothing live. Network to any paid host was cut. Driver:
`lab/w-own-rehearsal/tests/rehearse.mjs` (run it only in a scratch copy).

**It does not yet reach the end.** From the pick it runs to
`website-build`, passes the page checks, and stops at the last gate, the
page-weight budget. `build-match`, `bar-compare`, `approve`, hosting and
the phone and laptop look are not proven.

## Steps

Cost is what the same step was logged at on this order's earlier runs
(US dollars, retries included). A new run may differ.

| Step | Result | Estimate |
|---|---|---|
| concept cards, preview, pick | filed earlier; stand-in pick | 0 |
| website-concept (review at 90) | ran | 4 |
| website-concept-pictures | ran | 0 |
| website-visuals (Nano Banana 3) | ran | 3 |
| measurement-plan | ran | 3 |
| website-brief | ran | 10 |
| arabic-brand-sheet | ran | 14 |
| website-copy | ran | 46 |
| one client approval of the three | stops, as meant | 0 |
| website-design | ran | 5 |
| website-build | **stopped: page-weight budget** | 15 |
| build-match, bar-compare (owner), approve, hosting | not reached | 0 |

Total about 100. The Arabic headline check and a 3D opening are not in
any logged figure, so neither is estimated.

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

The stand-in text now has real length and varies line to line; no check
was loosened for it.

## The open stop (ours, not yet mended)

- Ten product screens are placed as PNG over 300 KB, in one size. The
  budget asks for WebP or AVIF with a size per screen width. Real screens,
  so the real run stops here too.
- With live 3D, the home page loads 718 KB of script at once. The budget
  asks for it to be split and loaded when needed.

Seen with the real product screens and a stand-in model and Lighthouse.

## Also open

- The builder still offered the `shader-light` background at the time of
  this run. It is being closed on `claude/w-code-backgrounds`.
- The builder has no way to take the directed walk-in opening
  (`claude/w-walk-in`) as a part: it would place its own.

## What waits for the owner

1. **One of three.** "Which should mubinflow.ae carry: live 3D, or 3D
   made in advance (no film for this order)?" The card path never asks
   this, and the design step may name any of the three. A name the order
   cannot make stops `website-build`, after the earlier steps are paid:
   - `film` or `made-3d` need the choice filed first (`motion <order>
     <file>`), and the motion maker is not switched on.
   - `live-3d` needs a `.glb` model on the order, which it has none of.
2. **The built site against the picked picture** (`build-match`) and
   **against the bar** (`bar-compare`): no model judges our own site.
3. **Approval** of the delivered site, then hosting.

## What the real run still needs

- The choice above, before `website-design`.
- A local clone of the product repository named by `MF_MATERIALS_ROOT`
  at the commit the order names, or it stops at its materials (the
  rehearsal emptied them on the scratch copy).
- Lighthouse on the machine that builds (`LIGHTHOUSE_BIN`) and Chromium
  (`CHROME_PATH`): Lighthouse is not part of the repository.
- The one typed client approval of brief, brand sheet and copy.
- The directed 3D opening (`docs/briefs/w-site-3d.md`) is not wired into
  the order: the pick's opening is built with the builder's own layouts.

## Not proven

Real seats and real pictures; a real film or 3D made in advance; the
live scene with the product's own model; hosting and launch.
