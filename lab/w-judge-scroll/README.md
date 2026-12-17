# w-judge-scroll: the phone as a person scrolls it

Live run, 17 Dec 2026. Paid model spend: none (no judging was run).

## What was run (real tools, realistic case)
- Ours: `apps/web` under `next dev` (branch `claude/w-app-design`
  merged in, files unchanged) on the made-up bakery run folders of
  `lab/w-app-visual-2/make-runs.sh`, `MARKETING_DEV_SIGNIN=1`,
  `NODE_OPTIONS="--import tsx"`, served at the root, port 3101.
- `node tools/capture.mjs http://127.0.0.1:3101/client/plan --local
  --demo-signin owner --phone-only --scroll-set --out
  lab/w-judge-scroll/ours/plan-phone` (and `/client` into `home-phone`).
- Plan at 390: 1560 px tall, 2 screens, 1 swipe strip (the three tier
  cards, stacked at each snap), 3 folds opened (help, "Lines and
  prices" receipt, "What this means"); 8 folds found, the cap kept 3.
- Home at 390: 1384 px tall, 2 screens, 0 strips, 1 fold (help).
- References (appui, six): `recapture-appui.mjs` ran `capture()` with
  `scrollSet` on each page at 390 x 844: 12, 12, 9, 11, 12, 12
  pictures. Media are in the private references repository
  (`lab/w-judge-scroll/refs/<id>/`, hashed in `refs.sha256`, 68 files);
  the evidence entries' phone aspect now holds `phoneSet` in order.
- `dry-run.mjs <ours-dir>` builds the judge input for ours and the six
  as the floor judge does, no model call: `judge-input-plan-phone.txt`
  and `judge-input-home-phone.txt` list each candidate's files in order
  and the brief note; set mode true, every side given a set.

## The capture set (390 x 844)
Order: the screens down the page from the top (a sticky bar is where it
sits on each), then one picture per swipe strip (scroll-snap container
wider than itself: the same strip at each snap, up to 5, stacked top to
bottom), then one picture per fold (closed `details` with a summary,
`aria-expanded="false"` that is not a link away): opened, the screen at
it, closed again. Cap 12 pictures (`--scroll-cap n`, 3 to 60): strips
and folds keep up to 3 each, screens take the rest (at least 2), and a
page too tall for its screens is sampled evenly, first and last kept.
The full-page picture is kept beside (`phone-full.png`). Desktop is not
changed. `manifest.json` says what was found and what the cap left out.

## Not done / limits
- Only the app group (`appui`) was recaptured; other groups have no
  sets, so a `--scroll-set` capture of ours judged against them is
  refused by the judge (every side gets the set, or none does).
- The six appui sets are the references' public pages on a phone, not
  their product UI (their product screens on a phone are not public).
- Not judged: no model was called, so no score is claimed.
