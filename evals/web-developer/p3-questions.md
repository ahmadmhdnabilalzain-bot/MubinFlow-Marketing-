# Questions (techniques audit, P3): web-developer

Answer from the pack alone. Each shows the expected answer and file.
Questions marked [Expert] ask for the reason or the arithmetic, as an
interviewer would; no hands-on task is set (LEDGER 4gs).

### Q1
A client wants an agency-made hero photograph made with FLUX.2 [dev]
on our own GPU. What do you do?
Expected: Stop and ask the lead. The weights come under a FLUX
  non-commercial licence, whose definition excludes revenue-generating
  use; the "outputs may be used commercially" line does not grant use
  of the model for paid work. A commercial licence is a purchase, so
  the owner decides. FLUX.2 [klein] 4B is listed as Apache 2.0.
File: library/craft/licence-traps.md

### Q2 [Expert]
A menu must sit beside its button and work in Arabic. How is it built,
and what does a browser without anchor positioning show?
Expected: `anchor-name` on the button, `popover` on the menu,
  `position-anchor`, a logical `position-area` such as `block-end
  span-inline-start` and `position-try-fallbacks: flip-block,
  flip-inline` inside `@supports (position-area: block-end)`; the
  logical area mirrors in RTL. The default rule is a bottom sheet, so
  an older phone still opens the menu with no script.
File: library/craft/css-anchor-positioning.md

### Q3 [Expert]
A walk-through of a show apartment is wanted as a Gaussian-splat
scene. Name the renderer, the licence, the phone budget, the
fallback and how the file reaches the site.
Expected: Spark on three.js, MIT. Phone about 1 to 3 million splats on
  iPhone (1 to 2 on Android), shipped as a smaller `.spz` file. A still
  of the room under reduced motion, no WebGL or Save-Data, with the
  scene loaded only on "Explore in 3D". The file arrives only through
  a starter or `site_workspace` import, never hotlinked; the import
  list does not include splat extensions, so tell the lead first.
File: library/craft/3d-gaussian-splats.md
