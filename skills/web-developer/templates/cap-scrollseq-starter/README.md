# Scroll sequence starter

A pinned canvas that shows a pre-rendered frame set chosen by scroll,
with text beats tied to frame ranges and a stills fallback for reduced
motion. Seed it, then add media and copy:

1. Frames, each as `.avif` and `.webp` (the build waits for both):
   `public/seq/desk-l/f000.avif` (1440 wide, 150),
   `desk-s` (720 wide, 150), `phone` (450x900, 60). Sizes and counts
   live in `SETS` in `src/seq.js`; change them with the media.
2. Stills for reduced motion: `public/seq/still/desk-0.webp`,
   `desk-100.webp`, `desk-149.webp` and the same three as `phone-*`.
3. Poster: the first still doubles as the poster under the canvas.
4. Copy: edit `BEATS` in `src/beats.js` (frame ranges on a 150 frame
   film, ranges must not overlap) and keep the three still captions
   in step.
5. Match the page ground (`--bg` in `src/style.css`) to the frame
   background colour so frame edges vanish.

No GSAP. Scroll is native; the loop in `src/main.js` reads
progress and paints.
