# Live run, 2026-12-18 (w-gap logos)

Real tools, real captures, real judge (Claude, the creative director's
seat, metered, job INT-logo-beat and INT-pack-beat).

## Logos (75 pages, 76 rows; leaf-whirl is listed twice)

`node --import tsx tools/logo-beat.mjs --round N` judges each logo
beside the stage cut from its held HorizonX capture, blind, on the
floor's scale (margin 1.0 on aesthetics and originality).

| round | wins of 75 | what changed before it |
|---|---|---|
| 1 | 14 | first drawing |
| 2 | 16 | soft finish, tighter lockups |
| 3 | 20 | brush-stroke marks, redrawn marks |
| 4 | 27 | type pairing, more redrawn marks |
| 5 | 31 | none (a repeat, to see which wins hold) |

A row moves to ours only when its last two rounds are both wins:
21 rows hold. Per-row scores: `lab/w-gap-logos/verdicts/<row>.json`;
`python3 lab/w-gap-logos/summary.py <round>` lists a round.

## Packs (10 rows)

`node --import tsx tools/pack-beat.mjs` (round 1): all ten lose (ours
4.4 to 5.8 against 7 to 9; imagery 3 or 4 against 7 to 9, because the
rival shows photographs of products and ours are drawn). They stay
gaps. Builds: `live/packs.ts` makes all ten, each zip passes
`unzip -t`, `presentation.pptx` opens in LibreOffice (5 pages).

## Planted faults

- Catalogue: a moved row (blue-pinwheel) pointed at a missing file:
  `node --test tools/horizonx-catalogue.test.mjs` failed with "no file
  packages/logo-library/src/NOPE.ts"; restored, 18 pass.
- Rows: tools/logo-rows.test.mjs plants a losing verdict, a missing
  verdict file and another row's verdict; each fails; real rows pass.
- Judge: a point one short and equal scores both lose (judge.test.ts).

## Spend

Judging about USD 79 (logo rounds 1 to 5 about USD 75, packs 3.2).
No picture was bought.
