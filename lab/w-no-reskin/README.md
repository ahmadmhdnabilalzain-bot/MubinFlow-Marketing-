# w-no-reskin: live run (LEDGER 4mt), 2026-12-17

Free, no paid call. The floor sites were captured with
`tools/capture.mjs` into a temporary folder (never committed); only
numbers are filed here.

- 43 of the 47 floor sites were captured. Not captured, and not worked
  round: one page too heavy to load, one behind a 403 sign-in, one whose
  robots.txt answered 503, one whose screenshot timed out twice.
- `calibration.txt`: largest similarity between two different floor
  sites 0.6555 (two pages of the same showcase host), margin 0.1,
  threshold 0.76 over 903 pairs. Filed in
  `org/layout-fingerprint-calibration.json`; the floor sites' prints
  (structure only) in `org/floor-fingerprints.json`.
- `ours-site-v2.txt`: our current site-v2 English home, built and
  served on this machine: nearest floor site 0.5821, passes.
- `planted-reskin.txt`: three floor captures with colours, words, logo
  and pictures swapped: each 1.0 against its own site, next nearest
  0.62 or less; all three go back (exit code 3).
