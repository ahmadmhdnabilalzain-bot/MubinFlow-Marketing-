# Own site order: rehearsal, 24 December 2026

Run on a scratch copy of the order's folder, with stand-in seats and
pictures, the real builder and page checks, and reviews open in a test
configuration only. No paid call, nothing live. Driver:
`lab/w-own-rehearsal/rehearse.mjs`.

It did **not** reach the end. It stops at `website-build`, on the page
checks, because the stand-in text repeats itself and mixes scripts.
Not rehearsed: a new concept round, film choice and script approval,
build-match, bar-compare, the opening shown to the owner, screenshots
at 390 and 1440 of the finished site.

## Steps

Cost is what the same step was logged at on this order's earlier
two-product run (US dollars, retries included). A new run may differ.

| Step | Result | Earlier cost |
|---|---|---|
| client-brief signed | ran (scratch) | 2 |
| website-visuals | ran, one picture, Nano Banana 3 | 3 |
| measurement-plan | ran | 3 |
| website-brief | ran | 10 |
| arabic-brand-sheet | ran | 14 |
| website-copy | ran | 46 |
| website documents | stops once for one client approval | 0 |
| website-design | ran | 5 |
| website-build | stopped on stand-in text | 15 |
| build-match onwards | not reached | not known |

## Faults of ours found and mended, each with a test

| Stop | Test |
|---|---|
| A newer signed brief left the old documents and build standing | `brief-reopen` |
| A product added after the concept got no screens or turn lines | `stage-screens` |
| Screenshots the brief found missing still counted | `stage-screens` |
| Footer links touched on a narrow phone | `site-footer-gap` |
| A linked heading was too short to tap | `site-footer-gap` |
| A lone app screen covered the button | `site-footer-gap` |
| About dropped every filed picture if one product had none | `site-build-pages-about` |
| Home dropped the section of a product with no filed story | `site-story-home` |

## Needed before the real run

- **Screens of the third product.** The order holds none. The rehearsal
  used grey stand-ins; the real build stops without real ones.
- A local clone of the product repository, named by
  `MF_MATERIALS_ROOT`, or the run stops at its materials.
- The owner's own yes to the review lifts of the real order.
