# ig-study

Steps 3, 4 and 5 of LEDGER 4ez: study an Instagram account in depth
(a rival's or the client's own) and report on it.

- The study covers each account's 30 most recent posts by date, reels
  included (`STUDY_LIMIT`; LEDGER 4ez/4fa, owner 2026-12-11). Pinned
  posts older than those 30 are left out. `listPosts` with a `limit`
  pages only until it holds the limit plus 3 extra (room for pinned
  posts shown first), sorts newest first and keeps the limit. The
  report says how many posts were studied ("the 30 most recent posts
  (from ... to ...)", or "all 12 posts" for a smaller account).
  `studyAccount` takes `limit` to change it. Without a limit
  `listPosts` pages to the end; a safety cap of 2,000 is reported when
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
`OcrReader`, `Describer`. The live describer wraps viewer-av's Claude
route (frames of a local film) (`localFiles` in viewer-av).

Known limits, stated plainly:
- `judged` is all zeros: it is the judge's work (unit A4), not this
  package's. Do not read the zeros as scores.
- Transitions are cuts only (ffmpeg finds cuts, not wipes); `effects`
  is empty. A recorded or live `Describer` is the place to add more.
- A "motion" piece is a video with no voice and text on screen.
- Motion is mean frame difference x 20, clipped to 1; sharpness is
  `1 - exp(-laplacianVariance / 300)`. Both are relative scales.
- Downloads go under the caller's `workDir`, which must be outside git.

## Dossiers (LEDGER 4fa)

Pass `dossier: { ratePerSecond }` to `studyAccount` and each piece also
gets a `PieceDossier`: `dossier.json` and `dossier.md` next to its
files. It holds the reference (post address, date, SHA-256 per file,
stills for the first frame, each shot and the 0.5 s, 1 s and 2 s
marks), what it is, structure, effects, sound (music from the post
where given, tempo by onset detection, cuts on the beat, voice,
loudness, true peak), hook, cover, caption, hashtags, results as
ratios to the account's median, scores, and what works, what is weak
and the direction to beat it. A field that cannot be filled is null
and has a reason in `unknown`.

- `Describer.describeDetail` returns the typed `PieceDetail` of
  viewer-av. One paid call per file fingerprint: the detail is cached
  in `<workDir>/.dossier-cache`, so a second study makes no call. The
  estimated cost is seconds x rate, totalled in the account report.
- The report links each dossier and has a Direction section: best per
  kind, what the account never does, and the bar to beat.
- `compareSheet(ourFile, refIds, { dossiers, dir })` writes a
  side-by-side markdown of our stills next to the references.
- Scores in a dossier are measured rules, each with its reason, not a
  judge's rating. Extra post fields (address, music, pin, place) are
  read from the post object when the downloader gives them (`PostMeta`).
- Known limits: carousels and pictures have no describe call (a slide
  per shot, sound unknown by design); the live detail route sends a
  file whole only up to viewer-av's inline limit.
