# Craft: layout, type and motion recipes

Verified: 2026-12-15

Working recipes, each built as a demo page and measured against
eight live showcase sites. Read the
recipe for the problem in front of you; each ends with its phone and
right-to-left version. Never copy a named site's code, design or
assets: these record technique only. [S39115][S39210]

## Premium pages: art, review, study

- [Art ordering](art-ordering.md): read before a slot needs a picture,
  loop, texture, model or sound; `site_workspace` import.
- [Review loop](review-loop.md): read for a premium page; films,
  references, critique, three rounds, the `reviewLoop` record.
- [Study set](study-set.md): read for the 20 award-level sites, the
  grade rule (weekend or agency-scale), and which to use as references;
  entries: [art-led](study-set-art.md),
  [type and idea](study-set-type.md),
  [shader, 3D, engine](study-set-3d.md).

## Layout

- [Tokens](layout-tokens.md): read when a page has more than seven font
  sizes, no grid, or ad hoc spacing; fluid scale, spacing, 12 columns.
- [Beat sheet](layout-beats.md): read when sections repeat one layout or
  the lower half looks like a template; nine beats and sequencing rules.
- [Product screens](layout-screens.md): read when a real screen is too
  small to read, cropped badly or unframed.
- [Phone](layout-phone.md): read when a section leaves a void, crops a
  visual or covers a button at 375.

## Type, state, motion

- [Type signatures](layout-type-signature.md): read when the headline
  face has no character: serif accent, outlined numerals, blend
  wordmark, drawn stroke.
- [State matrix](layout-states.md): read when only the main button has
  hover, focus and pressed states.
- [Motion choreography](layout-motion.md): read for entrance, pin and
  scrub, hand-off and reduced motion.
- [Techniques](layout-techniques.md): read for diagonal wipes, ground
  colour per chapter, grain over mesh, draggable cards.

- [Anchor positioning](css-anchor-positioning.md): read when a tooltip,
  menu or mega-nav must sit beside its trigger with no library.
- [Sizing and text wrap](css-sizing-text.md): read for height to
  `auto`, a growing textarea, balanced headlines; support and fallback.

## Arabic

- [Bidi and RTL](layout-bidi.md): read when Latin names or acronyms
  scramble inside Arabic, or a layout must mirror.

## 3D

Recipes built on Vite and three.js r187, each with a demo and 1440
and 375 shots. Only Lusion and Unicorn Studio ran live WebGL
in our captures; Apple, Endless Tools and Umbrel ship pre-rendered
media [S39218][S39219][S39220]. Decide live or baked first.

- [GPU studio](gpu-studio.md): read when a page needs a generated
  photograph or a Blender render, or before asking for either.
- [Studio look](3d-studio-look.md): read when the scene looks flat or
  objects float with no contact shadow.
- [Materials](3d-materials.md): read when glass, metal or paper look
  wrong or material types are mixed.
- [Object craft](3d-object-craft.md): read when a build uses boxes,
  planes or MeshBasicMaterial for a book, device or seal.
- [Open glTF assets](3d-gltf-assets.md): read when you need a real
  model or must record its licence.
- [3D product screens](3d-product-screens.md): read when a screenshot
  on a 3D device is blurry, dark or too small.
- [Postprocessing](3d-postprocessing.md): read when adding bloom,
  depth of field, grain or a vignette on a budget.
- [Scroll scene](3d-scroll-scene.md): read when a camera follows the
  scroll or a pinned panel goes blank.
- [Portrait fit](3d-portrait-fit.md): read when the object is cropped
  or under text at 375.
- [Poster fallback](3d-poster-fallback.md): read when reduced motion,
  no WebGL or software GL must still show the hero.
- [Performance tier](3d-performance-tier.md): read when choosing DPR,
  passes and load order by device.
- [Showcase patterns](3d-showcase-patterns.md): read for fanned cards,
  spring books, a wire sphere, frosted panels or clay stills.
- [Gaussian splats](3d-gaussian-splats.md): read for a captured
  property or showroom walk-through; budget, poster, file route.
- [Licence traps](licence-traps.md): read before using any tool,
  library or starter on a paid job.

## Capabilities with starters

Each recipe below comes with a code starter in
`skills/web-developer/templates/`. Seed it with `site_workspace`,
then replace every copy string and image slot before building.

- [Camera choreography](cap-camera.md): read when a 3D object should
  be shown by a moving camera on scroll; starter `cap-camera-starter`
  (the build refuses it as it stands: a code-built floor).
- [DOM to WebGL](cap-domgl.md): read when page images must bend, warp
  or move into 3D in step with the layout; starter `domgl-starter`.
- [Kinetic type](cap-kinetic.md): read when type itself is the hero
  or must react to scroll and pointer; starter `kinetic-starter`.
- [Microinteractions](cap-micro.md): read for button, form, filter
  and route states that give feedback; starter `micro-starter` (the
  build refuses it as it stands: SVG written in code).
- [Custom shaders](cap-shaders.md): read for a live shader backdrop,
  hover reveal or cursor fluid; starter `cap-shaders-starter` (the
  build refuses it as it stands: a code-built surface).
- [Art-directed imagery](cap-imagery.md): read when site images must
  share one grade and crop; starter `imagery-starter`.
- [Spatial hero](spatial-starter.md): read for a 3D spatial hero in
  React Three Fiber with a scroll camera rail. The build refuses its
  starter as it stands (it extrudes a glyph).
- [Glass hero](cap-layoutsys.md): read for a refractive glass glyph
  hero with an edge-to-edge headline that fits every width; starter
  `hero-glass-starter` (the build refuses it as it stands: code-built
  solids).
- [Page transitions](cap-transitions.md): read when a page change
  should be a camera move through one world, not a blink; starter
  `cap-transitions-starter` (the build refuses it as it stands: a
  code-built floor).
- [Blender models](cap-blender-model.md): read to finish and check a
  supplied 3D model. No model is built by script.
- [Blender to the web](cap-blender-export.md): read to bake, export,
  compress and load supplied models on a page.
- [Real depth](cap-depth.md): read for layered plates, a camera in Z
  and moving light; starter `cap-depth-starter`.
- [Performance and loading](cap-perf.md): read when a heavy WebGL
  hero must load fast on any device; starter `cap-perf-starter`.
- [Physics and tactile play](cap-physics.md): read for a Rapier pile,
  pointer field or physical cards (its starter is refused).
- [Scroll sequence](cap-scrollseq.md): read when a product should turn
  or open under scroll from pre-rendered frames; starter
  `cap-scrollseq-starter`.
- [WebCodecs scrub](cap-scrollseq-webcodecs.md): read when scrubbed
  video lags on seeks; part of scroll sequence, no own starter.
- [GPU particles](cap-gpgpu.md): read for tens of thousands of
  morphing points, with field and assemble siblings; starter
  `cap-gpgpu-starter`.
- [AI UX](cap-aiux.md): read for a streaming assistant, generative UI
  or voice built as a page; starter `cap-aiux-starter`.
- [glTF animation clips](3d-gltf-animation.md): read when a model's
  clips play on a page; one mixer, reduced motion, cleanup.
- [SVG for sites](svg-for-sites.md): read when a page draws, animates,
  optimises or receives an SVG; viewBox, masks, filters, sprites,
  draw-on lines, morphing, SVGO, names, sanitising.
- [Accessible foundations](cap-a11y.md): read when rich visuals must
  still pass axe, keyboard, forced colours and reduced motion (no
  starter).
- [Instanced field](cap-gpgpu-field.md): read for thousands of lit
  objects with a spring in a texture; part of GPU particles, no own
  starter.
- [Assemble from particles](cap-gpgpu-assemble.md): read to reveal a
  product screen out of particles on scroll; part of GPU particles.
- [Transition routers](cap-transitions-routers.md): read for the code
  of the four router variants; part of page transitions.
