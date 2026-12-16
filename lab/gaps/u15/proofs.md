# U15 studio-craft: proofs (2026-12-16)

## 4ai: no plate over a picture

Test: `packages/studio/tests/layout-check.test.ts`, "no plate over a
picture (4ai)" (two tests: no plate colour or opacity prop in the
catalogue; no plate node in any example frame).

Fault planted: the old `textmask.ts` (props `plate`, `plateOpacity`,
node key `plate`) restored. Result:

    x has no plate colour or plate opacity prop in the catalogue
      expected [ 'text-mask.plate', 'text-mask.plateOpacity' ] to equal []
    x renders no plate node over a picture in any example

Fault removed: both pass. The lower-third card is now a rounded card
(radius from the type size), not a plate.

## 4ae: depth of field and motion blur (partial)

Test: `packages/studio/tests/core/settle.test.ts`, "the finish check".
Fault planted: threshold for blur raised to 99 samples. Result: "passes
a piece with both" and "fails a piece without depth of field" failed.
Fault removed: all 18 pass.

Left open: the check (`finishGaps`) lives in the test. No file in this
unit's list can run it before a render, and no shipped composition
passes both (test-piece has blur, no depth of field; scene-kinds-proof
has depth of field, no blur). A src gate needs a lead decision.

## Live scenario

`live-log.txt` and the frames in this folder (script:
`live-scenario.test.ts.txt`). Real renderer, real Chromium, no paid
call. Lower-third over a photograph: 0 of 1,846,755 pixels outside the
card box differ from the bare picture (no plate). Headline rise: blur
on vs off differ (hard-edge count 20,071 vs 20,191: a weak signal).
No falling-object component exists in the catalogue, so a rising
headline stood in; the falling-object clip is not run.
