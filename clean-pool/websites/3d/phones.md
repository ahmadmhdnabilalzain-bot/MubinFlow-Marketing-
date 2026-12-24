# 3D: Phones, frame rate and weight

## D17. Budgets: phones, frame rate, weight
- 30 new frames a second or more while anything moves (B28). Measure on a
  real phone; software rendering here cannot.
- Aim: under 100,000 triangles, under 30 draw calls, textures 1k, pixel
  ratio 1.5 on phones. Ours ran 11 to 25 calls, about 54,000 triangles.
  Read `renderer.info.render`.
- Weight, unminified and gzipped: `three.core.js` 290 KB plus
  `three.module.js` 129 KB; model and light file on top. Words come
  first (H7).
- Idle means no drawing (`camera.md`). Stop any loop off screen with an
  `IntersectionObserver` and when `document.hidden`.
- Phone: recompose (`frame` in `camera.md` does it), fewer things, never a
  tiny wide view. Keep `touch-action:pan-y` so the page still scrolls.
