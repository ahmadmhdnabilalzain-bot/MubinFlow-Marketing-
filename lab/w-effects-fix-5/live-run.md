# w-effects-fix-5: gallery and chroma, live run 2026-12-17/18

Real tool: `node --import tsx tools/effects-beat.mjs` (Claude Opus judge,
metered), real Chromium software WebGL, HorizonX pages captured live.
Pair dirs: `lab/w-effects-beat/pairs/<effect>--horizonx--<piece>--r<n>`
(answers.txt and ours-*.png; rival frames are gitignored). Ours-only
frames of the final round: `ours-*.png` here.

## What changed
- gallery: rebuilt from the inside-looking concave wall to a convex fan
  of cards seen from outside (ends inside the frame, edge cards recede),
  a hero card that lifts and grows at the centre, a glossy mirrored
  floor, a soft vermilion sun disc behind, a travelling glint, gentle
  per-card bob. Palette unchanged (cream, cobalt, vermilion).
- chroma: shader output unchanged (shared scene function gained a
  parameter, 0 for chroma); kept as the concave wrap.

## Rounds (ours overall / originality, rival originality)
| round | pair | result |
|---|---|---|
| 6 (before) | chroma v home-gallery | win 7.5, orig 7 v 4 |
| 6 (before) | gallery v home-gallery | lose 5.5 (capture froze: motion 2) |
| 6 (before) | gallery v spiral-flux | lose 6.75, orig 5 v 7 |
| 7 | gallery v home-gallery | win 7.5, orig 7 v 6 |
| 7 | gallery v spiral-flux | lose 7.25, orig 6 v 8 |
| 8 | gallery v spiral-flux | lose 6.25 (glint, rise, bob) |
| 9 | gallery v home-gallery | win 7.25, orig 6 v 5 |
| 9 | gallery v spiral-flux | lose 7.25, orig 6 v 8 (convex fan) |
| 10 | gallery v spiral-flux | lose 6 (zigzag, reverted; two earlier runs of this round had a frozen capture and were replaced) |
| 7 | chroma v home-gallery | win 7.5, orig 7 v 5 |
| 11 | gallery v home-gallery | win 7.5, orig 7 v 5 |
| 11 | gallery v spiral-flux | lose 7, orig 5 v 7 |

Final: chroma v home-gallery won twice; gallery v home-gallery won
three times in a row (r9, r11 and r7); gallery v spiral-flux lost five
rounds, best 7.25 against 7 overall but originality 6 against 8: filed
in `org/effects-gaps.json` with the next change.

## Spend
USD 3.05 judge cost for 14 pair verdicts (about 0.22 each), Claude only.

## Checks and planted faults
`tests/gallery.test.ts` (real frames). Planted: reflection off fails
"mirrors the cards in a glossy floor"; concave wrap restored fails "is a
fan that ends inside the frame"; chroma given the fan fails "still wraps
the frame edge to edge". Each removed, all pass again.
Also run: site-shaders vitest 181 pass, marketing vitest 2535 pass,
tools tests 2773 pass, check-lines, gen:check, check:a green.

## Known issue
The capture sometimes returns three identical ours frames (motion read
as 1 or 2) when the machine is busy; tools/lib is out of scope, so the
pair was simply re-run.
