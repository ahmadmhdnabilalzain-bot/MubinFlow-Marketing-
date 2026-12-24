# Website motion step: live run, 24 December 2026

A made-up test order (a perfume bottle), 3D made in advance.

- Real: `runBound`, the flow (`tools/visual-flow.mjs`), the scene
  writer on the session, Blender (bpy 5.3.0, CPU), ffmpeg.
- No paid port. Film was not run live: it costs money. Its port is
  covered by fakes in `tools/website-motion-maker.test.mjs`.
- Scene the writer gave (after our bounds): `scene.json`; the still:
  `still.jpg`.

```
RESULT {"ok":true}
seconds 210
NEXT ready-to-judge
PLAN []

INT-motion-live-hero-site-phone.mp4  23274 bytes
INT-motion-live-hero-site-still.jpg  13632 bytes
INT-motion-live-hero-site.mp4  120541 bytes

model blender, design c1, page index.html
costUsd 0.024364100000000003
```

`ready-to-judge` is the next stop for every picture step. The judge is
sent three frames of each film (`tools/lib/motion-frames.mjs`); that
judge call was not run live.

## What the run found, fixed before filing

1. The writer did not know the scene format: its scene was refused.
   The task now shows the shape and the product kinds.
2. The record named no concept: the flow refused it.
