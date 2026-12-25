# Motion templates look premium (LEDGER 4nt), for lead review

Branch `claude/w-motion-email-visual`. Made-up businesses only (a tea
house, a roastery, a dental clinic). Nothing here is claimed to pass:
the pictures are for the lead to review by eye.

## What changed
- `packages/motion-html`: picture plate with scrim and push-in, a brand
  device (the mark enlarged and rotating slowly, plus two rings), the
  mark drawn in shape by shape on a spring, masked word reveal on an
  exponential ease, spring CTA with a light sweep, wipe-in lower third.
  Runtime gained `blur` and `expo`, `inOutExpo`, `spring`, `smooth`.

## Files
- `compare/` (ignored by git, hashes in `compare.sha256`): before | after
  of our own work, built by
  `node lab/w-motion-email-visual/compose-side-by-side.mjs`.
  **Gap, no rival beside ours yet:** capture.mjs `--video` records a
  page scroll, not a rival's reel, and the work pages tried (whalar,
  viralnation) listed no video file among their assets; whalar's
  recording kept a cookie banner. Motion: reels not obtainable by the
  tool. The lead fills these.
- `out/*.mp4` samples (looks quality, 30 fps) and `out/*.jpg` stills at
  25, 50 and 75 per cent.
- `pics/`: sample pictures (Nano Banana 2.1 through the metered
  gateway, job `INT-motion-email-visual`, cap USD 100; usage lines in
  `jobs/internal/`). `floor/`: floor gate verdicts.

## Re-run
```
node --import tsx lab/w-motion-email-visual/make-motion.mjs <out> looks
```
## Planted faults (each seen failing, removed, seen passing)
- dark ink set to near-black on dark canvas: 5 tests failed.
- dark `<style>` removed and eyebrow letter-spacing dropped for Arabic:
  6 tests failed.
- word rise changed from `expo` to `linear`: "staggers words on a hard
  exponential ease" failed.
- lower-third mark animation removed: "animates the mark in lower third"
  failed.
