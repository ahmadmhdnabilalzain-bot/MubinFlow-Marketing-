# Live run: w-effects-fix-3 (glow and glass)

Date 2026-12-17 to 2026-12-18. Real tool: `node --import tsx
tools/effects-beat.mjs --effect <e> --round <n>`: our demo page shot
beside the rival's piece, judged blind by the creative director's seat
(Claude, metered). Rival media pulled from the private references
repository; side-by-side sheets of the last round of each pair were
pushed there (`lab/w-effects-fix-3/side-by-side.sha256`) and pulled
back (48 files, none missing).

| effect | rival | round | outcome | ours | falls | USD |
|---|---|---|---|---|---|---|
| glass | horizonx/tools-glow | 6 | lose | 5.5 | colour 5<7, layout 6<7, imagery 5<7, aesthetics 5.5<7.75, originality 5<7 | 0.215 |
| glass | horizonx/tools-glow | 7 | lose | 6 | colour 6<8, layout 6<8, imagery 6<8, motion 6<7, aesthetics 6<8.75, originality 4<8 | 0.210 |
| glass | horizonx/tools-glow | 8 | lose | 4.75 | colour 5<8, layout 5<8, imagery 4<8, motion 5<7, aesthetics 4.75<8.75, originality 5<7 | 0.209 |
| glass | horizonx/tools-glow | 9 | lose | 5.5 | colour 6<8, layout 5<8, imagery 6<8, motion 5<7, aesthetics 5.5<8.75, originality 6<7 | 0.216 |
| glass | horizonx/tools-glow | 10 | lose | 5.5 | colour 6<7, layout 5<7, imagery 6<7, motion 5<7, aesthetics 5.5<8, originality 5<7 | 0.210 |
| glass | paper-shaders/image-filters | 6 | win | 6 | none | 0.172 |
| glass | paper-shaders/image-filters | 7 | lose | 6.5 | originality 5<6 | 0.207 |
| glass | paper-shaders/image-filters | 8 | lose | 6 | colour 6<7, aesthetics 6<6.25, originality 5<6 | 0.212 |
| glass | paper-shaders/image-filters | 9 | win | 6.5 | none | 0.206 |
| glass | paper-shaders/image-filters | 10 | win | 6 | none | 0.211 |
| glow | horizonx/tools-glow | 7 | lose | 6 | colour 6<8, layout 6<7, imagery 6<8, motion 6<7, aesthetics 6<8.5, originality 5<8 | 0.210 |
| glow | horizonx/tools-glow | 8 | lose | 6.5 | imagery 6<8, motion 6<7, aesthetics 6.5<8.25, originality 6<7 | 0.210 |
| glow | horizonx/tools-glow | 9 | lose | 5.5 | colour 6<7, layout 6<7, imagery 5<7, motion 5<7, aesthetics 5.5<8, originality 6<7 | 0.210 |
| glow | horizonx/tools-glow | 10 | lose | 5.5 | colour 6<8, layout 6<8, imagery 5<8, motion 5<7, aesthetics 5.5<8.75, originality 5<8 | 0.210 |
| glow | horizonx/tools-glow | 11 | lose | 5.25 | colour 6<8, layout 6<7, imagery 5<8, motion 4<8, aesthetics 5.25<8.75, originality 5<8 | 0.211 |

Spend on these judgements: USD 3.12 (every row above is this unit's).
No other paid call was made.

## Builds by round

- glow r7-r11: nested pointed glass arches on black (replaces the four
  panes), hard warm wedge with gold/steel fringes, floor reflection,
  arches that slide in depth, motes. Best round 8 (6.5). Last 5.25.
- glass r6-r7: a glass ring (torus) in a dark studio: lost on
  originality and aliased edges. r8-r10: a bevelled eight-pointed glass
  star over sliding light bars; r9 and r10 beat Paper Shaders.

## End state

- glow vs HorizonX tools-glow: lose after five rounds; gap filed.
- glass vs HorizonX tools-glow: lose after five rounds; gap filed.
- glass vs Paper Shaders image-filters: win (rounds 9 and 10).

The glow shader was touched once after round 11 (a faint colour wash
so the existing brand-colour test passes); it was not re-judged, the
five-round cap having been reached.
