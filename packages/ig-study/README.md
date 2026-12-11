# ig-study

Steps 3, 4 and 5 of LEDGER 4ez: study an Instagram account in depth
(a rival's or the client's own) and report on it.

- `listPosts` pages to the end; a safety cap of 2,000 is reported when
  hit (`capped`), and a repeated cursor stops it (`stalled`).
- `studyPiece` downloads each media file, watches each video (shots by
  ffmpeg's scene filter, a still per shot plus the first 2 s, loudness
  by ebur128, sharpness, motion) and fills `PieceMeasures`.
- `findings` gives posting rhythm, the mix of kinds (a kind above a
  third is flagged), repetition (frame hashes and caption overlap),
  dull posts, faults (blur, clipped audio, cut-off text) and gaps.
- `writeReport` writes markdown with an ffmpeg contact sheet per post.

Seams (each has a recorded adapter for tests and a live one that is
off unless switched on): `PostSource`, `MediaFetcher`, `AudioReader`,
`OcrReader`, `Describer`. The live describer wraps viewer-av's Gemini
route over a local file (`localFiles` in viewer-av).

Known limits, stated plainly:
- `judged` is all zeros: it is the judge's work (unit A4), not this
  package's. Do not read the zeros as scores.
- Transitions are cuts only (ffmpeg finds cuts, not wipes); `effects`
  is empty. A recorded or live `Describer` is the place to add more.
- A "motion" piece is a video with no voice and text on screen.
- Motion is mean frame difference x 20, clipped to 1; sharpness is
  `1 - exp(-laplacianVariance / 300)`. Both are relative scales.
- Downloads go under the caller's `workDir`, which must be outside git.
