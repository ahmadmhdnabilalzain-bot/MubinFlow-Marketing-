# Scroll sequence starter

A pinned canvas that shows a pre-rendered frame set chosen by scroll,
with text beats tied to frame ranges and a stills fallback for reduced
motion. Seed it, then add media and copy:

1. Frames: one `import` of a frame set into `public/seq`. The set is
   one plain `.tar` this client owns: `set.json` with `source` (the
   render the frames were cut from) and `counts`, such as
   `{"desk":150,"phone":60}`; `desk/f000.avif` onwards (1920x1080,
   120 to 150 of them, 8 MB at most) and `phone/f000.avif` to
   `f059.avif` (450x900, its own upright camera, never cut from the
   desk picture, 2.5 MB at most). A quick look (`"quick":true`) is
   refused.
2. The import makes the rest: `desk-l`, `desk-s` (720 wide) and
   `phone` in AVIF and WebP, the stills `still/desk-0.webp`, `-100`,
   `-149` and the same three as `phone-*`, and `set.json`, the counts
   the page reads.
3. Poster: the first still doubles as the poster under the canvas.
4. Copy: edit `BEATS` in `src/beats.js` (frame ranges on a 150 frame
   film, ranges must not overlap) and keep the three still captions
   in step.
5. Match the page ground (`--bg` in `src/style.css`) to the frame
   background colour so frame edges vanish.

No GSAP. Scroll is native; the loop in `src/main.js` reads
progress and paints.

The words over the film are black or white, chosen from the frame pixels
under them (`src/ink.js`); no plate goes behind text.
