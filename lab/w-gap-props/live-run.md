# Live run, 18 December 2026

Real tools, real captures, today.

- `node tools/props-3d.mjs build|render|catalogue`: 310 props built, all
  inside budget; `.blend` and `.fbx` made by Blender (bpy 5.3.1) from each
  glb; covers, three views, catalogue, browse page.
- `node tools/scenes-3d.mjs`: 20 scenes rendered in chromium (software
  GL), covers and index filed.
- Judge (Claude Opus seat, blind, random order, metered, no cap):
  `tools/props-judge.mjs` (props and pages), `tools/scenes-judge.mjs`.
  Files: `verdicts/`, `scene-verdicts/` (answers beside each).
  Tally: 71 lose, 0 win, 92 void (the rival picture hid the object),
  mean ours 3.5 of 10 against about 6 to 8 for the rival.
  Four first-round "wins" were void and are in `verdicts/void/`.
  Spend: about USD 55 (456 usage lines, retries included).
- Judging was put on hold by the owner mid-run: no call is in flight,
  none was started after the message. Ready to judge (no verdict yet):
  whichever of the 41 round-three ids in the last batch were not
  filed; every preset family has at least one filed verdict or a void.
- Not done: a better rival picture for tall or wide props (the page
  viewer crop cuts them): pull `scroll.webm` and pick a frame with the
  whole model, or use the related-product thumbnails.
