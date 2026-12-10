# @payroll/marketing-scroll-kit

A film becomes a scroll-driven page that needs no build step.

1. `extractFrames` turns a film into numbered stills (WebP, 18 fps,
   1280 px by default) and a `Manifest`: count, size, naming, the
   source's hash, the bytes of every file.
2. `transferBudget` measures the files written against 32 MiB
   (desktop) or 16 MiB (mobile).
3. `buildTimeline` sets the pacing: beats with a distance in screens
   of scrolling and a frame range, or a hold (one frame) so text can
   be read. `lintTimeline` names the faults.
4. `seamCheck` compares the last frame of one leg with the first of
   the next for picture, light and position.
5. `writeSite` writes `index.html`, `scroll-kit.js`, the frames and
   `copy.json`. The script keeps the current frame first, a bounded
   number of pictures in memory, and copes with jumps and reverse. A
   visitor without script, or with reduced motion, gets the poster and
   the text in order; everyone gets a skip link.

Where the rules come from: `skills/motion-design/repo-patterns.md`
section 5. Tests make a small film with ffmpeg; no paid call.
