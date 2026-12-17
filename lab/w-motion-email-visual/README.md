# Emails and motion templates look premium (LEDGER 4nt), for lead review

Branch `claude/w-motion-email-visual`. Made-up businesses only (a tea
house, a roastery, a dental clinic). Nothing here is claimed to pass:
the pictures are for the lead to review by eye.

## What changed
- `packages/email-build`: new blocks `header`, `hero`, `feature`,
  `stats`, `quote` and a fuller `footer`; dark mode (one
  `prefers-color-scheme` block, read back and checked for 4.5:1 by
  `checkEmail`); phone stacking under 520 px; new checks `dark-mode`,
  `dark-contrast`, `type-size`; plain-text twin covers the new blocks.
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
  recording kept a cookie banner. No reference shows a campaign email
  (checked all 26 seen entries of `org/visual-evidence.json`: none
  mentions email or newsletter). Per reference, email: absent;
  motion: reels not obtainable by the tool. The lead fills these.
- `out/*.mp4` samples (looks quality, 30 fps) and `out/*.jpg` stills at
  25, 50 and 75 per cent. `emails/*.html` (pictures replaced by
  `IMAGE`) and `.txt`. `shots/` email pictures incl. dark mode.
- `pics/`: sample pictures (Nano Banana 2.1 through the metered
  gateway, job `INT-motion-email-visual`, cap USD 100; usage lines in
  `jobs/internal/`). `floor/`: floor gate verdicts.

## Re-run
```
KIT=<written brand kit folder> node --import tsx \
  lab/w-motion-email-visual/make-emails.mjs <out>
node lab/w-motion-email-visual/shoot-emails.mjs <out> <shots>
node --import tsx lab/w-motion-email-visual/make-motion.mjs <out> looks
MF_JOBS_ROOT=lab/w-motion-email-visual/jobs NODE_USE_ENV_PROXY=1 \
  node lab/w-motion-email-visual/make-images.mjs
```
Email rendering is tested in Chromium (Playwright), the renderer the
repo uses for pictures; no mail client was run, so Outlook desktop
rendering is not shown.

## Planted faults (each seen failing, removed, seen passing)
- dark ink set to near-black on dark canvas: 5 tests failed.
- dark `<style>` removed and eyebrow letter-spacing dropped for Arabic:
  6 tests failed.
- word rise changed from `expo` to `linear`: "staggers words on a hard
  exponential ease" failed.
- lower-third mark animation removed: "animates the mark in lower third"
  failed.
