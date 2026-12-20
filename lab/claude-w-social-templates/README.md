# Social templates: live run files

`shots/` holds our own pictures only. The before/after/rival side-by-sides
hold rival screens, so they are untracked (`side-by-side/`, ignored,
hashes in `side-by-side.sha256`). Rebuild:
`EV=<folder of captured rival pictures> node --import tsx make-sheets.mjs <live-dir> <shots-dir>`
(the rival strip is cropped from `lab/w-visual-evidence/shots`, captured
with `node --import tsx tools/capture.mjs`). Not a like-for-like
comparison: the strip shows rival home and work pages, not their posts.

Social floor: `tools/floor-social.mjs` (verdicts in `floor-social/`).
Reel screen fix, one frame before and after: `shots/reel-before-after.jpg`
(made by `reel-screen.mts`).

Round 3: `floor-social/` holds the three-run median verdicts (round 2 single
runs in `floor-social-r2/`). Pro pictures were made once with a script since removed.
