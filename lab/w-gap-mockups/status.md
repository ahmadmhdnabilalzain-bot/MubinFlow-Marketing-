# w-gap-mockups: status against the references

Today's live run: `live-run.md` (PNG, JPG, transparent PNG, MP4 and
HTML embed, all from `packages/mockup-studio`).

## Rows

56 rows (46 mockup pages of `mockup-studio`, 4 editor pages and 6
claims of `w-hx-mockup-editor`). All 56 stay named gaps. None moved to
ours: a row moves only with a winning verdict file, and none exists.

## Why no verdict yet

1. The references show no rendered mockup. The held captures of the
   editor pages (`lab/w-hx-d*/shots/mockups/*/desktop.png`, `phone.png`)
   show the stage as a loading spinner (their WebGL did not draw in
   the capture), plus small gallery thumbnails. A blind side-by-side of
   a render against a spinner would judge nothing.
2. Our recipes are early. The contact sheet shows phones, laptops,
   tablets, cards, boxes, pouches and signs reading as the right
   object; the shirt, cap, gable box, stage and lighter are rough.

## Next change

- Re-capture each editor stage with software WebGL on (the capture
  unit, outside this folder), keep one rendered still per page.
- Add a mockup judge kind to the pair judge (`marketingEffectPairJudge`
  words its task for live effects) with a test, then judge one row per
  family: phone, laptop, tablet, monitor, watch, card, box, bag,
  garment, sign, prop.
- Rework the weak recipes; lens blur (Bokeh pass) is built but only
  checked by eye.

Spend: USD 0 (no model call was made; pictures are code-drawn).
Planted fault: none, as no row moved to ours.
