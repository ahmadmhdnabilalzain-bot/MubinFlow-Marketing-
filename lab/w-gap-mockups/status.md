# w-gap-mockups: status against the references

Live run: `live-run.md`. Judge: `tools/mockup-beat.mjs` (blind pair
judge, Claude seat, same scale and margin as the floor judge; kind
added with `packages/mockup-studio/tests/judge.test.ts`).

## Rows (56, all still named gaps)

- 31 mockup pages: "rival capture blank, recapture pending" (the held
  editor capture shows a loading spinner). A separate unit recaptures.
- 15 pages whose capture rendered: 8 judged this round (one per family
  that has a render: phone, laptop, tablet, monitor, card, box, bag,
  garment), 7 "not judged (4oj)" (judging stopped by the owner).
- 4 editor pages and 6 claims: held by the package (controls, exports,
  timeline) but no rendered rival to judge.

## Round 1 verdicts (`verdicts/<id>.json`), all lose

| mockup | ours | falls |
|---|---|---|
| slate-tablet | 5.0 | originality 2<4 only |
| night-laptop | 4.0 | colour, layout, imagery, originality |
| home-display | 4.0 | colour, layout, imagery, originality |
| credit-card | 4.0 | colour, layout, imagery, originality |
| cube-box | 4.3 | colour, layout, imagery, originality |
| hand | 3.3 | imagery 2<4 |
| coffee-pouch | 3.7 | colour 4<8, imagery 3<8 |
| cap | 3.3 | colour 4<8, imagery 2<8 |

The rivals are photographic renders with real backdrops and textures;
ours are code-drawn on a plain backdrop. Next change: image-based
backdrops and set dressing, better materials (fabric, paper, glass),
contact shadows, model detail; then round 2 on the slate tablet first.

Spend: USD 1.4 on judging (8 pairs, no money cap, 4nd/4of). Pictures:
none bought. Planted fault: none, as no row moved to ours.
