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

141 blocks in 18 families.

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

- [background](background.md): `bg-liquid`, `bg-retro`, `electric`
- [camera](camera.md): `webcam-grid`
- [embed](embed.md): `embed-target`
- [form](form.md): `site-form`
- [interact](interact.md): `audio-bed`, `cursor-piece`, `glow-surfaces`,
  `lanyard`, `live-cursors`, `loader-intro`, `micro-tactile`, `paper-fx`,
  `scene-events`
- [layers](layers.md): `blur-lens-effects`, `distort-effects`,
  `distort-feedback`, `layer-stack`
- [media](media.md): `alpha-loop`, `ar-viewer`, `hls-film`,
  `screen-device`
- [navigation](navigation.md): `nav-fx`
- [pictures](pictures.md): `cloth-layer`, `cursor-image`, `depth-relight`,
  `gallery-fx`, `image-look`, `mark-3d`, `mockup-screen-clip`,
  `mockup-still`, `scene-sequence`, `shader-author-loop`, `stylise-picture`,
  `video-fx-clip`
- [scene](scene.md): `atmos-hero`, `clip-scrub`, `env-scene`,
  `explode-product`, `fluid-ink`, `fx-piece`, `globe`, `ktx2-model`,
  `msdf-text`, `portal-scene`, `post-grade`, `sdf-solid`, `shatter-shards`,
  `strands-hair`
- [scroll](scroll.md): `clip-reveal`, `feature-story`, `keys-scroll`,
  `marquee`, `path-scrub`, `scroll-hscroll`, `scroll-pin`
- [section](section.md): `bento-grid`, `bottom-sheet`, `card-expand`,
  `card-rail`, `chat-answers`, `column-towers`, `command-find`,
  `compare-slider`, `compare-table`, `contact-bar`, `contact-location`,
  `copy-card`, `countdown-tiles`, `coverflow-stage`, `cube-turn`,
  `depth-timeline`, `depth-window`, `dial-select`, `drawer-menu`,
  `enquiry-tray`, `faq`, `filter-shuffle`, `finish-picker`, `flip-board`,
  `floor-index`, `fold-panels`, `hero`, `hotspot-picture`, `iso-stack`,
  `loupe-glass`, `open-hours`, `orbit-ring`, `page-book`, `peek-card`,
  `price-table`, `process-steps`, `ring-share`, `scroll-deck`,
  `shrink-header`, `site-footer`, `sort-table`, `spin-viewer`, `stat-count`,
  `step-wizard`, `swipe-deck`, `testimonials`, `tilt-tabs`, `visit-planner`,
  `wheel-picker`
- [shaders](shaders.md): `scene-variables` (not on client pages),
  `shader-aurora` (not on client pages), `shader-extra`, `shader-fabric`,
  `shader-light`, `shader-lines`, `shader-particles`, `shader-pattern`,
  `shader-ripples`, `shader-sky`, `shader-solid`, `shader-vortex`,
  `shader-water`, `shader-waves`
- [style](style.md): `style-system`
- [text](text.md): `text-cycle`, `text-gl`, `text-glyph`, `text-marks`,
  `text-swap`
- [type](type.md): `particle-form`, `text-preset`
- [ui](ui.md): `ui-micro-accordion`, `ui-micro-breadcrumb`,
  `ui-micro-checkbox`, `ui-micro-input`, `ui-micro-modal`,
  `ui-micro-pagination`, `ui-micro-range`, `ui-micro-selector`,
  `ui-micro-stepper`, `ui-micro-switch`, `ui-micro-tooltip`,
  `ui-motion-piece`
- [utility](utility.md): `site-utils`
