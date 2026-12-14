# DOM-to-WebGL image gallery starter

Copy this folder into the site workspace (`site_workspace`), then
`site_check`. Exact versions: three 0.187.0, lenis 1.3.30, vite 8.4.3.

- Image slots: `index.html` tiles read
  `assets/generated/work-01.jpg` to `work-08.jpg` (960x1200). Make them
  with `media_make`; the folder is git-ignored.
- Replace every word of copy, every `alt`, the tile count and the
  grid CSS. The grain ground and entrances are in `src/style.css`.
- Files: `src/engine.js` (the only file that touches three),
  `src/lib/shaders.js` (warp, ripple, cover fit, rounded corners),
  `src/lib/hero.js` (click flight), `src/lib/sync.js` (rect sync),
  `src/lib/scroll.js` (Lenis on our own loop), `src/lib/support.js`
  (fallback gate).
- Keep: images as real `<img>`, `data-gl` switch, reduced-motion and
  low-tier fallback. Never hide images with `display: none`.
