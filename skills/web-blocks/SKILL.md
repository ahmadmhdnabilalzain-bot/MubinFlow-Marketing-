---
name: web-blocks
description: >-
  Every web block an order may place on a page by id with JSON
  props: the shader, scene, scroll, media, type and interface
  blocks the product builds, with props, budget, reduced-motion
  and right-to-left behaviour and the no-script fallback. Read
  when a website is to use motion, 3D or an effect.
---

# Web blocks

Generated from the `WEB_BLOCKS` of each package by `npm run gen`. Do
not edit by hand. The same list, as data, is `org/web-blocks.json`.

108 blocks in 18 families.

## How a block is placed

You never write script. Name a block by its `id` and give JSON props
that fit its schema; every prop has a default. The assembler checks
the props, adds the vetted runtime from our own packages (no CDN) and
keeps the no-script fallback underneath every mount, so the page is
whole without script.

A block of kind `mount` runs in the browser on an element. Kind
`markup` is HTML and CSS pasted in. Kind `bake` runs at build time and
its picture, video or file is what the page shows.

Keep to the budget: a block that is over it is refused. Page-level sum
[judgment]: the blocks on one page together stay inside 100 KB of
script before first paint and 250 KB in all, not each inside its own
budget alone. Under reduced motion each block shows what its entry
says.

## Families

- [background](background.md): `bg-liquid` (not on client pages),
  `bg-retro` (not on client pages), `electric` (not on client pages)
- [camera](camera.md): `webcam-grid`
- [embed](embed.md): `embed-target` (not on client pages)
- [form](form.md): `site-form`
- [interact](interact.md): `audio-bed`, `cursor-piece`, `glow-surfaces`
  (not on client pages), `lanyard` (not on client pages), `live-cursors`
  (not on client pages), `loader-intro` (not on client pages),
  `micro-tactile`, `paper-fx`, `scene-events`
- [layers](layers.md): `blur-lens-effects`, `distort-effects`,
  `distort-feedback`, `layer-stack`
- [media](media.md): `alpha-loop`, `ar-viewer`, `hls-film`,
  `screen-device`, `scroll-film`, `site-film`
- [navigation](navigation.md): `nav-fx`
- [pictures](pictures.md): `cloth-layer`, `cursor-image`, `depth-relight`,
  `gallery-fx`, `image-look`, `mark-3d`, `mockup-screen-clip` (not on client
  pages), `mockup-still` (not on client pages), `scene-sequence` (not on
  client pages), `shader-author-loop` (not on client pages),
  `stylise-picture`, `video-fx-clip`
- [scene](scene.md): `atmos-hero`, `clip-scrub`, `env-scene` (not on
  client pages), `explode-product`, `fluid-ink` (not on client pages),
  `fx-piece`, `globe` (not on client pages), `ktx2-model`, `msdf-text`,
  `portal-scene`, `post-grade`, `sdf-solid` (not on client pages),
  `shatter-shards`, `strands-hair` (not on client pages)
- [scroll](scroll.md): `clip-reveal`, `feature-story`, `keys-scroll`,
  `marquee`, `path-scrub`, `scroll-hscroll`, `scroll-pin`
- [section](section.md): `bento-grid`, `card-rail`, `compare-slider`,
  `compare-table`, `contact-bar`, `contact-location`, `faq`, `hero`,
  `open-hours`, `price-table`, `process-steps`, `site-footer`, `stat-count`,
  `testimonials`
- [shaders](shaders.md): `scene-variables` (not on client pages),
  `shader-aurora` (not on client pages), `shader-extra` (not on client
  pages), `shader-fabric` (not on client pages), `shader-light` (not on
  client pages), `shader-lines` (not on client pages), `shader-particles`
  (not on client pages), `shader-pattern` (not on client pages),
  `shader-ripples` (not on client pages), `shader-sky` (not on client
  pages), `shader-solid` (not on client pages), `shader-vortex` (not on
  client pages), `shader-water` (not on client pages), `shader-waves` (not
  on client pages)
- [style](style.md): `style-system`
- [text](text.md): `text-cycle`, `text-gl`, `text-glyph`, `text-marks`,
  `text-swap`
- [type](type.md): `particle-form` (not on client pages), `text-preset`
- [ui](ui.md): `ui-micro-accordion`, `ui-micro-breadcrumb`,
  `ui-micro-checkbox`, `ui-micro-input`, `ui-micro-modal`,
  `ui-micro-pagination`, `ui-micro-range`, `ui-micro-selector`,
  `ui-micro-stepper`, `ui-micro-switch`, `ui-micro-tooltip`,
  `ui-motion-piece`
- [utility](utility.md): `site-utils`
