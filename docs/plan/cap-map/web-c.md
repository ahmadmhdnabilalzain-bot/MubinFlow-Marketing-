# Capability map: web-c (reactbits, aceternity, overrrides, obys)

Read 2026-12-20 with tools/web.mjs and public page source. Technique only,
never a copy of their work, assets or looks. Nothing bought, no sign-up,
no bot check bypassed. No price here (4ro); UAE only (4fq). Every `ours`
line is checked by `node lab/cap-map/web-c/build.mjs` (log:
lab/cap-map/web-c/probe.txt).

Totals: seen 60  have 34  missing 24  out 2  probe failures 0.

Rival codes: RB reactbits.dev (239 components read), AC
ui.aceternity.com (119), OV overrrides.com (71), OB obys.agency
(19 projects, home, about, page source).

## Summary

| id | state | technique | unit |
| --- | --- | --- | --- |
| TX01 | HAVE | Split text, staggered entrance ( | - |
| TX02 | HAVE | Scroll-bound text reveal (unblur | - |
| TX03 | HAVE | Variable-font axes driven by poi | - |
| TX04 | MISSING | Scramble, decrypt and shuffle ch | capc-text-cycle |
| TX05 | MISSING | Typewriter and typing cadence wi | capc-text-cycle |
| TX06 | MISSING | Rotating phrase swap (3D flip, s | capc-text-swap |
| TX07 | MISSING | Split-flap departure board text | capc-text-swap |
| TX08 | MISSING | Glitch and RGB-split DOM text | capc-text-glyph |
| TX09 | MISSING | Outline draw-on then fill; gradi | capc-text-glyph |
| TX10 | HAVE | Text on a path, spiral or curved | - |
| TX11 | HAVE | Masked line and word reveal | - |
| TX12 | HAVE | Number count-up and odometer | - |
| TX13 | HAVE | Velocity-reactive marquee (text, | - |
| TX14 | MISSING | Animated emphasis marks and word | capc-text-marks |
| TX15 | MISSING | Text through a shader (warp, ASC | capc-text-gl |
| CU01 | HAVE | Custom cursor follower with link | - |
| CU02 | HAVE | Fluid and smoke simulation under | - |
| CU03 | HAVE | Trails, sparks and click bursts | - |
| CU04 | MISSING | Image trail: pictures spawn alon | capc-cursor-image |
| CU05 | HAVE | Magnetic pull and dodge | - |
| CU06 | MISSING | Live visitor cursors (multiplaye | owner:4uo |
| CU07 | MISSING | Pointer spotlight, travelling bo | capc-glow-surfaces |
| CU08 | HAVE | 3D tilt, holographic foil and wo | - |
| CU09 | HAVE | Hover image distortion and revea | - |
| CU10 | MISSING | Cursor burns a halftone or dithe | capc-cursor-image |
| CU11 | HAVE | Lens, magnifier and liquid glass | - |
| BG01 | HAVE | Gradient, aurora, silk and plasm | - |
| BG02 | HAVE | Volumetric light rays, beams and | - |
| BG03 | HAVE | Tunnels, hyperspace and starfiel | - |
| BG04 | HAVE | Particle fields with cursor inte | - |
| BG05 | HAVE | Grid and dot fields reacting to  | - |
| BG06 | HAVE | Contour, wave and thread line fi | - |
| BG07 | MISSING | Retro screens: CRT, radar, termi | capc-bg-retro |
| BG08 | MISSING | Liquid metal, metaballs, ferrofl | capc-bg-liquid |
| BG09 | HAVE | Physics piles, ball pits and thr | - |
| BG10 | MISSING | Lightning and electric arcs | capc-electric |
| BG11 | HAVE | Glass objects and refraction ove | - |
| CP01 | HAVE | 3D carousels, domes, helix and c | - |
| CP02 | HAVE | Pinned scroll stories and scroll | - |
| CP03 | MISSING | SVG path drawn or followed by sc | capc-path-scrub |
| CP04 | MISSING | Dock magnification and morphing  | capc-nav-fx |
| CP05 | MISSING | Masonry, expanding layout and ac | capc-gallery-fx |
| CP06 | MISSING | Tactile micro controls (hold, sl | capc-micro-tactile |
| CP07 | HAVE | Plain form and loader controls | - |
| CP08 | HAVE | Before and after compare slider | - |
| CP09 | MISSING | Globe and dotted world map with  | capc-globe |
| CP10 | MISSING | Hanging 3D prop on a physics rop | capc-lanyard |
| CP11 | MISSING | Paper effects: peel, tear, fold, | capc-paper-fx |
| CP12 | MISSING | Webcam-driven pixel grid and ref | capc-webcam-grid |
| CP13 | MISSING | Scroll progress, hide-on-scroll, | capc-site-utils |
| CP14 | HAVE | Product 3D viewer, camera path a | - |
| CP15 | HAVE | Film grain, noise and chromatic  | - |
| OB01 | HAVE | DOM images synced to one fixed W | - |
| OB02 | HAVE | Shader-masked quad edges, hover  | - |
| OB03 | HAVE | Transform-based virtual scroll o | - |
| OB04 | HAVE | Clip-path curtain page transitio | - |
| OB05 | HAVE | Fluid root scaling and 12-column | - |
| OB06 | HAVE | Difference-blend cursor and logo | - |
| OB07 | OUT | Portrait-only guard on phones | - |
| CP16 | OUT | Developer-only parts (code block | - |

## Seen on Obys, what the page source shows

The page ships `/js/d.js` (about 120 KB) with a WebGL2 context (antialias,
alpha), one textured-quad program (mat4 m4 and v4, uniform z for depth,
uniform of for texture offset, mTB and mLR edge masks, greyscale mix g,
opacity o) and a fixed `#gl` canvas behind absolute pages. CSS holds
clip-path inset tweens with cubic-bezier(.16,1,.3,1), mix-blend-mode
difference and a 12-column grid on a viewport-width root size. The router
uses history.pushState. No three, gsap or lenis names were found in the
file; the code is minified, so that is 'not seen', not 'absent'. Not seen:
audio, video decode, any bot-protected area.

## Technique detail

### TX01 Split text, staggered entrance (chars, words, lines)
- state: HAVE
- rivals: RB split-text, blur-text; AC text-generate-effect
- evidence: RB split-text: 'staggered entrance'; blur-text: 'resolves'
- tools: GSAP SplitText or Motion plus manual split
- ours:
  - packages/site-runtime/src/split-text.ts
  - packages/site-runtime/src/reveal.ts
- proof: probe.txt, lines for TX01

### TX02 Scroll-bound text reveal (unblur, float, fill)
- state: HAVE
- rivals: RB scroll-reveal, scroll-float; AC text-reveal-card
- evidence: RB scroll-reveal: 'unblurs and reveals on scroll'
- tools: GSAP ScrollTrigger scrub, CSS scroll timelines
- ours:
  - packages/site-runtime/src/scroll-timeline/scrub.ts
  - packages/site-runtime/src/scroll/clip-reveal.ts
- proof: probe.txt, lines for TX02

### TX03 Variable-font axes driven by pointer or scroll
- state: HAVE
- rivals: RB variable-proximity, text-pressure; OV variable-wave
- evidence: RB variable-proximity: 'styling changes with distance'
- tools: CSS font-variation-settings, rAF
- ours:
  - packages/site-runtime/src/scroll/kinetic.ts
  - packages/cursor-library/src/cursors
- proof: probe.txt, lines for TX03

### TX04 Scramble, decrypt and shuffle character cycling
- state: MISSING
- rivals: RB decrypted-text, scrambled-text, shuffle; AC encrypted-text,
  evervault-card; OV text-scrambler
- evidence: RB decrypted-text: 'cycling random glyphs until resolving'
- tools: rAF glyph swap, Motion
- ours: MISSING
- unit: capc-text-cycle

### TX05 Typewriter and typing cadence with caret
- state: MISSING
- rivals: RB text-type; AC typewriter-effect, terminal; OV text-typewriter
- evidence: RB text-type: 'blinking cursor, adjustable cadence'
- tools: timers or Motion stagger
- ours: MISSING
- unit: capc-text-cycle

### TX06 Rotating phrase swap (3D flip, slide, roll)
- state: MISSING
- rivals: RB rotating-text, text-loop; AC flip-words, container-text-flip,
  layout-text-flip
- evidence: RB rotating-text: 'cycles phrases with 3D flip'
- tools: Motion AnimatePresence, CSS 3D
- ours: MISSING
- unit: capc-text-swap

### TX07 Split-flap departure board text
- state: MISSING
- rivals: RB split-flap-text; AC text-flipping-board
- evidence: RB split-flap-text: 'clacks through to each new phrase'
- tools: CSS 3D flaps, timers
- ours: MISSING
- unit: capc-text-swap

### TX08 Glitch and RGB-split DOM text
- state: MISSING
- rivals: RB glitch-text, fuzzy-text; OV text-glitch, image-glitch
- evidence: RB glitch-text: 'RGB split and distortion, jitter'
- tools: CSS pseudo-elements, canvas jitter
- ours: MISSING
- unit: capc-text-glyph

### TX09 Outline draw-on then fill; gradient sheen on text
- state: MISSING
- rivals: RB stroke-text, shiny-text, gradient-text; AC colourful-text; OV
  text-stroke, text-aurora, texture-fill
- evidence: RB stroke-text: 'letterforms draw themselves on, then fill'
- tools: SVG stroke-dashoffset, background-clip:text
- ours: MISSING
- unit: capc-text-glyph

### TX10 Text on a path, spiral or curved loop
- state: HAVE
- rivals: RB circular-text, curved-loop, text-loop
- evidence: RB curved-loop: 'looping text along a curve, drag'
- tools: SVG textPath plus startOffset on scroll
- ours:
  - skills/web-developer/library/craft/cap-kinetic.md
  - lab/cap-kinetic/index.html
- proof: probe.txt, lines for TX10
- note: recipe and lab page; a maker hand-builds from the starter

### TX11 Masked line and word reveal
- state: HAVE
- rivals: RB masked-heading; AC svg-mask-effect; OV mask-reveal
- evidence: RB masked-heading: 'revealed word by word'
- tools: clip-path or overflow mask plus translate
- ours:
  - skills/web-developer/library/craft/cap-kinetic.md
  - packages/site-runtime/src/scroll/clip-reveal.ts
- proof: probe.txt, lines for TX11

### TX12 Number count-up and odometer
- state: HAVE
- rivals: RB count-up, counter; OV text-counter, number-formatter
- evidence: RB counter: 'odometer-style number, digits roll'
- tools: rAF tween, Intl.NumberFormat
- ours:
  - packages/site-runtime/src/scroll/counter.ts
- proof: probe.txt, lines for TX12

### TX13 Velocity-reactive marquee (text, logos)
- state: HAVE
- rivals: RB scroll-velocity, logo-loop; AC infinite-moving-cards
- evidence: RB scroll-velocity: 'speed scales with scroll velocity'
- tools: rAF plus scroll delta, CSS marquee
- ours:
  - packages/site-runtime/src/scroll/marquee.ts
- proof: probe.txt, lines for TX13

### TX14 Animated emphasis marks and word focus
- state: MISSING
- rivals: RB true-focus; AC pointer-highlight, hero-highlight; OV
  custom-highlight, styled-underline, styled-strikethrough
- evidence: RB true-focus: 'blur and clarity over words in order'
- tools: SVG path draw, CSS background-size sweep
- ours: MISSING
- unit: capc-text-marks

### TX15 Text through a shader (warp, ASCII, particles)
- state: MISSING
- rivals: RB warp-text, ascii-text, particle-text, falling-text; AC
  placeholders-and-vanish-input, canvas-text
- evidence: RB warp-text: 'WebGL warp bends and refracts text'
- tools: canvas text to texture, OGL or Three, matter-js
- ours: MISSING
- unit: capc-text-gl

### CU01 Custom cursor follower with link states
- state: HAVE
- rivals: RB target-cursor, crosshair, blob-cursor, ghost-cursor; AC
  following-pointer; OV neon-cursor, cursor-highlighter
- evidence: RB target-cursor: 'brackets snap around targets'
- tools: rAF, mix-blend-mode, canvas
- ours:
  - packages/cursor-library/src/catalogue.ts
  - packages/site-runtime/src/interact/cursor.ts
- proof: probe.txt, lines for CU01

### CU02 Fluid and smoke simulation under the pointer
- state: HAVE
- rivals: RB splash-cursor, liquid-ether, swarm-cursor, ghost-cursor
- evidence: RB splash-cursor: 'fluid simulation trails the cursor'
- tools: WebGL stable fluids
- ours:
  - packages/cursor-library/src/sim/fluid.ts
- proof: probe.txt, lines for CU02

### CU03 Trails, sparks and click bursts
- state: HAVE
- rivals: RB click-spark, glow-cursor, ribbons, pixel-trail, cursor-grid; AC
  sparkles
- evidence: RB click-spark: 'bursts of sparks at every click'
- tools: canvas 2D particles
- ours:
  - packages/cursor-library/src/cursors
  - packages/cursor-library/src/cursors
- proof: probe.txt, lines for CU03

### CU04 Image trail: pictures spawn along the pointer path
- state: MISSING
- rivals: RB image-trail; AC following-pointer
- evidence: RB image-trail: 'cursor-based image trail, variants'
- tools: DOM pool plus GSAP, WebGL planes
- ours: MISSING
- unit: capc-cursor-image

### CU05 Magnetic pull and dodge
- state: HAVE
- rivals: RB magnet; AC magnetic-button; OV glow-button
- evidence: RB magnet: 'ease toward cursor, settle with spring'
- tools: rAF spring, Motion
- ours:
  - packages/site-runtime/src/interact/math.ts
  - packages/cursor-library/src/cursors
- proof: probe.txt, lines for CU05

### CU06 Live visitor cursors (multiplayer presence)
- state: MISSING
- rivals: OV multiplayer-cursors
- evidence: OV multiplayer-cursors: 'real time visitor cursors'
- tools: WebSocket or hosted presence service
- ours: MISSING
- unit: owner:4uo
- note: needs a live realtime service and visitor consent; held

### CU07 Pointer spotlight, travelling border light, glare
- state: MISSING
- rivals: RB spotlight-card, border-glow, glare-hover, star-border,
  electric-border; AC card-spotlight, glowing-effect, moving-border,
  hover-border-gradient, comet-card, direction-aware-hover
- evidence: RB border-glow: 'mesh-gradient border follows direction'
- tools: CSS radial and conic gradients, offset-path, Motion
- ours: MISSING
- unit: capc-glow-surfaces

### CU08 3D tilt, holographic foil and wobble cards
- state: HAVE
- rivals: RB tilted-card, holo-card, profile-card; AC 3d-card-effect,
  wobble-card, glare-card; OV card-tilt
- evidence: RB holo-card: 'holographic foil sparkles as it tilts'
- tools: CSS 3D, pointer maths, shader
- ours:
  - packages/site-runtime/src/interact/tilt.ts
  - packages/site-runtime/src/shaders/iridescent.ts
- proof: probe.txt, lines for CU08

### CU09 Hover image distortion and reveal masks
- state: HAVE
- rivals: RB grid-distortion, ripple-distortion, shape-blur; AC
  canvas-reveal-effect; OV mask-reveal
- evidence: RB ripple-distortion: 'displacement, decaying wake'
- tools: WebGL displacement, ripple
- ours:
  - packages/site-runtime/src/interact/hover-distort.ts
  - packages/site-runtime/src/shaders/ripple.ts
- proof: probe.txt, lines for CU09

### CU10 Cursor burns a halftone or dither image to colour
- state: MISSING
- rivals: RB halftone-reveal, dither-veil, chroma-grid
- evidence: RB dither-veil: '1-bit dithered photo burns to colour'
- tools: WebGL mask plus Bayer or halftone shader
- ours: MISSING
- unit: capc-cursor-image

### CU11 Lens, magnifier and liquid glass under the pointer
- state: HAVE
- rivals: RB glass-surface, fluid-glass; AC lens, liquid-glass
- evidence: RB glass-surface: 'Apple-style liquid glass bends behind'
- tools: WebGL refraction, SVG displacement
- ours:
  - packages/cursor-library/src/cursors
  - packages/site-runtime/src/scenes/glass.ts
- proof: probe.txt, lines for CU11

### BG01 Gradient, aurora, silk and plasma shader fields
- state: HAVE
- rivals: RB aurora, soft-aurora, plasma, silk, color-bends, grainient,
  iridescence; AC aurora-background, background-gradient-animation
- evidence: RB aurora: 'soft aurora flows across the top of the page'
- tools: OGL or Three fragment shaders
- ours:
  - packages/shader-library/src/shaders/aurora.ts
  - packages/shader-library/src/shaders/fabric.ts
  - packages/site-runtime/src/shaders/fluid-gradient.ts
- proof: probe.txt, lines for BG01

### BG02 Volumetric light rays, beams and spotlights
- state: HAVE
- rivals: RB light-rays, side-rays, prismatic-burst, light-pillar, beams; AC
  lamp-effect, spotlight, background-beams
- evidence: RB light-rays: 'volumetric rays from any edge, haze'
- tools: raymarched or analytic ray shaders
- ours:
  - packages/shader-library/src/shaders/light.ts
  - packages/site-shaders/src/fx-beams.ts
- proof: probe.txt, lines for BG02

### BG03 Tunnels, hyperspace and starfield flight
- state: HAVE
- rivals: RB hyperspeed, light-tunnel, lightfall, line-spiral, galaxy; AC
  shooting-stars-and-stars-background, vortex
- evidence: RB hyperspeed: 'light trails warp into hyperspace'
- tools: Three instancing, tunnel shaders
- ours:
  - packages/shader-library/src/shaders/vortex.ts
  - packages/shader-library/src/shaders/sky.ts
  - packages/site-shaders/src/fx-tunnel.ts
- proof: probe.txt, lines for BG03

### BG04 Particle fields with cursor interaction
- state: HAVE
- rivals: RB particles, pixel-snow, particle-rays, dot-field; AC meteors,
  sparkles, vortex; OV particle-image
- evidence: RB particles: 'drifting 3D field, constellation lines'
- tools: Three Points, GPGPU FBO
- ours:
  - packages/site-runtime/src/scenes/particles.ts
  - packages/site-runtime/src/gpu/sim.ts
- proof: probe.txt, lines for BG04

### BG05 Grid and dot fields reacting to the pointer
- state: HAVE
- rivals: RB dot-grid, ripple-grid, grid-scan, grid-motion, shape-grid,
  magnet-lines; AC background-boxes, background-cubes-grid
- evidence: RB dot-grid: 'springy dot grid, flicked like jelly'
- tools: canvas 2D, instanced meshes
- ours:
  - packages/site-runtime/src/scenes/grid.ts
  - packages/cursor-library/src/cursors
  - packages/cursor-library/src/cursors
- proof: probe.txt, lines for BG05

### BG06 Contour, wave and thread line fields
- state: HAVE
- rivals: RB topography, line-waves, floating-lines, threads, waves,
  web-threads, flux-lines; AC background-lines, wavy-background
- evidence: RB topography: 'landscape in glowing contour lines'
- tools: line shaders, SVG paths
- ours:
  - packages/shader-library/src/shaders/pattern.ts
  - packages/shader-library/src/shaders/water.ts
- proof: probe.txt, lines for BG06

### BG07 Retro screens: CRT, radar, terminal glyphs, live dither
- state: MISSING
- rivals: RB crt-warp, faulty-terminal, radar, scanner, letter-glitch,
  gradient-ascii, neon-glyphs, dither, pixel-blast; AC dither-shader,
  ascii-art
- evidence: RB crt-warp: 'curved CRT, scanlines, phosphor mask'
- tools: WebGL2 shaders, canvas glyph grids
- ours: MISSING
- unit: capc-bg-retro
- note: image-effects holds still dither and CRT looks, not live

### BG08 Liquid metal, metaballs, ferrofluid, molten fields
- state: MISSING
- rivals: RB liquid-chrome, ferrofluid, meta-balls, molten-metal,
  metallic-paint, balatro, acid-squares, holo-mosaic
- evidence: RB metallic-paint: 'liquid chrome over logo or text'
- tools: SDF raymarch, field shaders
- ours: MISSING
- unit: capc-bg-liquid

### BG09 Physics piles, ball pits and thrown cards
- state: HAVE
- rivals: RB ballpit, falling-text, stack, card-swap, bounce-cards; AC
  draggable-card
- evidence: RB ballpit: 'physics balls you can shove, grab, throw'
- tools: Rapier, matter-js
- ours:
  - lab/cap-physics/01-pile.html
  - skills/web-developer/templates/cap-physics-starter
- proof: probe.txt, lines for BG09
- note: starter plus lab; Rapier is on the site allowlist

### BG10 Lightning and electric arcs
- state: MISSING
- rivals: RB lightning, electric-border, electric-logo, crystalized-ball
- evidence: RB lightning: 'branching bolts bend to the cursor'
- tools: procedural fractal bolt shader or canvas
- ours: MISSING
- unit: capc-electric

### BG11 Glass objects and refraction over content
- state: HAVE
- rivals: RB fluid-glass, glass-icons, strands; AC liquid-glass
- evidence: RB fluid-glass: '3D glass refracts your headline'
- tools: Three transmission, raymarched glass
- ours:
  - packages/site-runtime/src/scenes/glass.ts
  - lab/cap-shaders/04-glass.html
- proof: probe.txt, lines for BG11

### CP01 3D carousels, domes, helix and curved galleries
- state: HAVE
- rivals: RB circular-carousel, depth-carousel, infinite-spiral, dome-gallery,
  flying-posters, circular-gallery; AC 3d-marquee, apple-cards-carousel,
  hero-parallax
- evidence: RB infinite-spiral: 'endless 3D helix of images'
- tools: Three, CSS 3D, Motion
- ours:
  - packages/site-shaders/src/fx-gallery.ts
  - packages/site-shaders/src/fx-helix.ts
  - packages/site-shaders/src/fx-marquee.ts
- proof: probe.txt, lines for CP01

### CP02 Pinned scroll stories and scroll-driven sections
- state: HAVE
- rivals: RB scroll-stack, scroll-expand; AC sticky-scroll-reveal,
  container-scroll-animation, macbook-scroll, parallax-scroll
- evidence: RB scroll-stack: 'cards pin and stack as you scroll'
- tools: GSAP ScrollTrigger, CSS scroll timelines
- ours:
  - packages/site-runtime/src/scroll/pin.ts
  - packages/site-runtime/src/scroll/hscroll.ts
  - packages/site-runtime/src/scroll-timeline/pin.ts
- proof: probe.txt, lines for CP02

### CP03 SVG path drawn or followed by scroll
- state: MISSING
- rivals: AC tracing-beam, google-gemini-effect, timeline
- evidence: AC tracing-beam: 'beam traces the page as you scroll'
- tools: SVG stroke-dashoffset plus scroll progress
- ours: MISSING
- unit: capc-path-scrub

### CP04 Dock magnification and morphing navigation
- state: MISSING
- rivals: RB dock, gooey-nav, pill-nav, flowing-menu, staggered-menu,
  bubble-menu, card-nav; AC floating-dock, navbar-menu, resizable-navbar,
  notch
- evidence: RB dock: 'macOS dock with smooth magnification'
- tools: Motion springs, SVG goo filter
- ours: MISSING
- unit: capc-nav-fx
- note: ui-library nav is static; no morph or magnify

### CP05 Masonry, expanding layout and accordion galleries
- state: MISSING
- rivals: RB masonry, accordion-gallery, magic-bento; AC layout-grid,
  expandable-card, focus-cards, bento-grid
- evidence: RB masonry: 'springs into place, reflows, lightbox'
- tools: Motion layout (FLIP), CSS grid
- ours: MISSING
- unit: capc-gallery-fx
- note: gallery-grid and feature-bento exist; no reflow or expand

### CP06 Tactile micro controls (hold, slide, squish, scrub)
- state: MISSING
- rivals: RB hold-button, slide-commit, squish-switch, rubber-segment,
  scrub-field, pulse-heart, jelly-radio; AC stateful-button; OV confetti
- evidence: RB hold-button: 'liquid fill rises while pressed'
- tools: Motion springs, pointer events
- ours: MISSING
- unit: capc-micro-tactile
- note: ui-library has switch, range, stepper, otp; not these

### CP07 Plain form and loader controls
- state: HAVE
- rivals: RB code-slots, stepper, counter; AC multi-step-loader, signup-form,
  file-upload, tabs
- evidence: RB code-slots: 'one-time code input, SMS autofill'
- tools: React, Motion
- ours:
  - packages/ui-library/src/elements/forms/specs.tsx
  - packages/ui-library/src/elements/forms/loaders.tsx
- proof: probe.txt, lines for CP07

### CP08 Before and after compare slider
- state: HAVE
- rivals: AC compare; OV compare-images
- evidence: OV compare-images: 'visually compare two images'
- tools: pointer drag, clip-path
- ours:
  - packages/ui-library/src/families.ts
- proof: probe.txt, lines for CP08

### CP09 Globe and dotted world map with arcs and pins
- state: MISSING
- rivals: AC 3d-globe, github-globe, world-map; RB pin-cluster
- evidence: AC github-globe: 'dotted globe with arcs'
- tools: Three, D3 geo, Natural Earth data
- ours: MISSING
- unit: capc-globe

### CP10 Hanging 3D prop on a physics rope (lanyard)
- state: MISSING
- rivals: RB lanyard, sticker-peel; AC 3d-pin
- evidence: RB lanyard: 'swinging badge on a band, drag or throw'
- tools: Rapier rope joints, Three, glTF
- ours: MISSING
- unit: capc-lanyard
- note: lab/cap-physics has piles and cards, no joints

### CP11 Paper effects: peel, tear, fold, flip
- state: MISSING
- rivals: RB sticker-peel, folder; OV (none)
- evidence: RB sticker-peel: 'die-cut sticker you can peel'
- tools: CSS clip-path and gradients, Three cloth
- ours: MISSING
- unit: capc-paper-fx

### CP12 Webcam-driven pixel grid and reflection
- state: MISSING
- rivals: AC webcam-pixel-grid; RB reflective-card
- evidence: AC webcam-pixel-grid: 'webcam as a pixel grid'
- tools: getUserMedia, canvas or shader
- ours: MISSING
- unit: capc-webcam-grid

### CP13 Scroll progress, hide-on-scroll, exit and share
- state: MISSING
- rivals: OV scroll-progress-indicator, hide-on-scroll, scroll-to-top,
  page-leave, page-idle, native-sharesheet, keyboard-shortcut,
  right-click-menu, squircle
- evidence: OV hide-on-scroll: 'hide an element while scrolling'
- tools: scroll timelines, Web Share API, key events
- ours: MISSING
- unit: capc-site-utils

### CP14 Product 3D viewer, camera path and scroll camera
- state: HAVE
- rivals: RB model-viewer, orbit-images; AC container-scroll-animation; OB 3D
  project pages
- evidence: OB work list tags 'Web Design/Dev, 3D' on three entries
- tools: Three, drei, Theatre.js
- ours:
  - packages/site-runtime/src/scenes/camera-path.ts
  - lab/cap-camera/01-path.html
- proof: probe.txt, lines for CP14

### CP15 Film grain, noise and chromatic image looks
- state: HAVE
- rivals: RB noise, gradual-blur; AC noise-background, chromatic-image; OV
  image-glitch
- evidence: RB noise: 'film grain overlay, dust, TV static'
- tools: canvas noise, SVG filters
- ours:
  - packages/site-runtime/src/shaders/film.ts
  - packages/image-effects/src/looks.json
- proof: probe.txt, lines for CP15

### OB01 DOM images synced to one fixed WebGL canvas
- state: HAVE
- rivals: OB home and work pages
- evidence: OB /js/d.js: getContext('webgl2'), sampler2D tex, mat4 m4/v4,
  offset uniform 'of', fixed #gl canvas in /css/d.css
- tools: custom WebGL2 (no Three seen), DOM rects per frame
- ours:
  - skills/web-developer/library/craft/cap-domgl.md
  - skills/web-developer/templates/domgl-starter
- proof: probe.txt, lines for OB01

### OB02 Shader-masked quad edges, hover greyscale, per-quad opacity
- state: HAVE
- rivals: OB
- evidence: OB fragment shader: aaStep(fwidth) edges via mTB/mLR, toGray mix,
  opacity uniform
- tools: GLSL fwidth anti-aliased masks
- ours:
  - packages/site-runtime/src/interact/hover-distort.ts
  - packages/site-runtime/src/shaders/reveal-masks.ts
- proof: probe.txt, lines for OB02

### OB03 Transform-based virtual scroll over absolute pages
- state: HAVE
- rivals: OB
- evidence: OB css: main/.page_ absolute, will-change:transform
- tools: custom rAF scroll, Lenis-like
- ours:
  - packages/site-runtime/src/smooth-scroll.ts
- proof: probe.txt, lines for OB03

### OB04 Clip-path curtain page transitions, own router
- state: HAVE
- rivals: OB
- evidence: OB css: clip-path inset tweens, cubic-bezier(.16,1,.3,1); d.js
  uses history.pushState
- tools: history API router, clip-path
- ours:
  - packages/site-runtime/src/interact/page-transition.ts
  - lab/cap-transitions/README.md
- proof: probe.txt, lines for OB04

### OB05 Fluid root scaling and 12-column CSS grid
- state: HAVE
- rivals: OB
- evidence: OB css: html{font-size:.694444vw}, --c 12-column calc
- tools: vw root size, CSS custom properties
- ours:
  - lab/cap-layoutsys/LICENCE.md
  - skills/web-developer/library/craft/layout-tokens.md
- proof: probe.txt, lines for OB05

### OB06 Difference-blend cursor and logo
- state: HAVE
- rivals: OB
- evidence: OB css: mix-blend-mode:difference twice
- tools: CSS blend
- ours:
  - packages/site-runtime/src/interact/cursor.ts
- proof: probe.txt, lines for OB06

### OB07 Portrait-only guard on phones
- state: OUT
- rivals: OB
- evidence: OB d.js: 'Please rotate your device to portrait'
- tools: orientation overlay
- seen, not built: it blocks visitors; we adapt the layout

### CP16 Developer-only parts (code block, CLI, install docs)
- state: OUT
- rivals: AC code-block, terminal, cli, install-*; OV fps-meter,
  website-carbon; RB installation, mcp
- evidence: AC /components/cli and install pages
- tools: docs tooling
- seen, not built: aimed at developers, not UAE clients

## Build units

Each unit is one worker, 2 to 3 hours, in its own new folder under
packages/site-runtime/src/fx/. No unit edits a shared file; capc-wire
registers them all afterwards. Every effect has a reduced-motion form
(site-runtime capabilities Tier), works right to left, and shows a still frame
without WebGL. No unit judges a picture good (4tr). Model or fal use: none
beyond sample pictures, at most USD 2 a unit, stand-ins first (4sm).

### capc-text-cycle: Scramble, decrypt and typewriter text
- closes: TX04, TX05
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/text-cycle/index.ts and one file a part;
  packages/site-runtime/src/fx/text-cycle/*.test.ts
  - lab/cap-map/web-c/text-cycle/index.html
  - scramble.ts, typewriter.ts
- changes: none (registration waits for capc-wire)
- tests: Settles on the exact final string; grapheme-safe; Arabic words
  resolve whole (no letter cycling that breaks joining) via split-text
  hasArabic; reduced motion shows the final text at once.
- live proof: Render a UAE clinic headline in English and Arabic in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-text-cycle.txt (4kg).
- needs: nothing

### capc-text-swap: Rotating phrase flip and split-flap board
- closes: TX06, TX07
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/text-swap/index.ts and one file a part;
  packages/site-runtime/src/fx/text-swap/*.test.ts
  - lab/cap-map/web-c/text-swap/index.html
  - rotate.ts, flap.ts
- changes: none (registration waits for capc-wire)
- tests: Cycle order and timing; aria-live polite with one announcement per
  phrase; RTL flips mirror; reduced motion swaps without motion.
- live proof: Render a three-phrase hero rotator and a six-column flap board
  in Playwright (Chromium, 1440 and 375 wide, plus reduced motion), file
  frames and the run log in docs/verification/capc-text-swap.txt (4kg).
- needs: nothing

### capc-text-glyph: Glitch, draw-on outline and gradient sheen text
- closes: TX08, TX09
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/text-glyph/index.ts and one file a part;
  packages/site-runtime/src/fx/text-glyph/*.test.ts
  - lab/cap-map/web-c/text-glyph/index.html
  - glitch.ts, draw-on.ts, sheen.ts
- changes: none (registration waits for capc-wire)
- tests: Pseudo-layers carry aria-hidden; draw-on length from SVG
  getTotalLength; Arabic uses sheen and fill only (no glyph splitting).
- live proof: Render an English headline drawn on, then filled in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-text-glyph.txt (4kg).
- needs: vector-kit/text.ts

### capc-text-marks: Animated highlighter, underline, strike and word focus
- closes: TX14
- about: 2 hours
- creates:
  - packages/site-runtime/src/fx/text-marks/index.ts and one file a part;
  packages/site-runtime/src/fx/text-marks/*.test.ts
  - lab/cap-map/web-c/text-marks/index.html
  - marks.ts, focus.ts
- changes: none (registration waits for capc-wire)
- tests: Mark follows wrapped lines (one box per line fragment); RTL start
  edge; contrast of the mark against the text at four palettes.
- live proof: Render a paragraph with three marked phrases in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-text-marks.txt (4kg).
- needs: nothing

### capc-text-gl: Text through a shader: warp, ASCII, particle assemble
- closes: TX15
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/text-gl/index.ts and one file a part;
  packages/site-runtime/src/fx/text-gl/*.test.ts
  - lab/cap-map/web-c/text-gl/index.html
  - rasterise.ts, warp.ts, ascii.ts, assemble.ts
- changes: none (registration waits for capc-wire)
- tests: Canvas text raster matches the DOM box; text stays in the DOM for
  readers and search; falls back to plain text without WebGL.
- live proof: Render a short headline warped by the pointer, then assembled
  from points in Playwright (Chromium, 1440 and 375 wide, plus reduced
  motion), file frames and the run log in docs/verification/capc-text-gl.txt
  (4kg).
- needs: site-runtime gpu/ and scenes/

### capc-cursor-image: Image trail and halftone or dither burn-through
- closes: CU04, CU10
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/cursor-image/index.ts and one file a part;
  packages/site-runtime/src/fx/cursor-image/*.test.ts
  - lab/cap-map/web-c/cursor-image/index.html
  - image-trail.ts, burn-through.ts
- changes: none (registration waits for capc-wire)
- tests: Pool never exceeds its cap; touch gets a tap trail; images are the
  client's own (no stock bundled); burn-through mask is cleared on leave;
  reduced motion shows the colour image.
- live proof: Render four generated product pictures trailing, one burnt
  through in Playwright (Chromium, 1440 and 375 wide, plus reduced motion),
  file frames and the run log in docs/verification/capc-cursor-image.txt
  (4kg).
- needs: image-effects dither and halftone engines

### capc-glow-surfaces: Pointer spotlight, travelling border light, glare
- closes: CU07
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/glow-surfaces/index.ts and one file a part;
  packages/site-runtime/src/fx/glow-surfaces/*.test.ts
  - lab/cap-map/web-c/glow-surfaces/index.html
  - spotlight.ts, border-beam.ts, glare.ts
- changes: none (registration waits for capc-wire)
- tests: Pure CSS variables written from pointer events; border light follows
  any radius; contrast holds in dark and light; reduced motion freezes the
  light at one still position.
- live proof: Render a three-card grid in each treatment in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-glow-surfaces.txt (4kg).
- needs: nothing

### capc-bg-retro: Live CRT, radar, glyph-rain and Bayer-dither backgrounds
- closes: BG07
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/bg-retro/index.ts and one file a part;
  packages/site-runtime/src/fx/bg-retro/*.test.ts
  - lab/cap-map/web-c/bg-retro/index.html
  - crt.ts, radar.ts, glyphs.ts, dither.ts
- changes: none (registration waits for capc-wire)
- tests: Each loops cleanly (shader-library LOOP_SECONDS); poster frame
  exported for the still tier; frame cost inside the interact budget.
- live proof: Render four backgrounds behind a UAE trade-shop hero in
  Playwright (Chromium, 1440 and 375 wide, plus reduced motion), file frames
  and the run log in docs/verification/capc-bg-retro.txt (4kg).
- needs: shader-library

### capc-bg-liquid: Metaballs, ferrofluid and liquid-metal paint
- closes: BG08
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/bg-liquid/index.ts and one file a part;
  packages/site-runtime/src/fx/bg-liquid/*.test.ts
  - lab/cap-map/web-c/bg-liquid/index.html
  - metaballs.ts, ferro.ts, metal-paint.ts
- changes: none (registration waits for capc-wire)
- tests: Metal paint masks to a supplied logo or word; pointer force is
  bounded; poster frame for the still tier; no black frames.
- live proof: Render metal paint over an SVG wordmark and a metaball field in
  Playwright (Chromium, 1440 and 375 wide, plus reduced motion), file frames
  and the run log in docs/verification/capc-bg-liquid.txt (4kg).
- needs: vector-kit

### capc-electric: Lightning, electric border and electric outline
- closes: BG10
- about: 2 hours
- creates:
  - packages/site-runtime/src/fx/electric/index.ts and one file a part;
  packages/site-runtime/src/fx/electric/*.test.ts
  - lab/cap-map/web-c/electric/index.html
  - bolt.ts, border.ts, outline.ts
- changes: none (registration waits for capc-wire)
- tests: Seeded bolt gives the same branches for the same seed; flash rate
  stays under three per second (photosensitivity); still tier is a single
  frozen bolt.
- live proof: Render a hero bolt and a framed card in Playwright (Chromium,
  1440 and 375 wide, plus reduced motion), file frames and the run log in
  docs/verification/capc-electric.txt (4kg).
- needs: nothing

### capc-path-scrub: SVG path drawn or followed by scroll
- closes: CP03
- about: 2 hours
- creates:
  - packages/site-runtime/src/fx/path-scrub/index.ts and one file a part;
  packages/site-runtime/src/fx/path-scrub/*.test.ts
  - lab/cap-map/web-c/path-scrub/index.html
  - draw.ts, follow.ts
- changes: none (registration waits for capc-wire)
- tests: Progress equals scroll fraction at five sample scrolls; uses CSS
  scroll timelines when supported, rAF otherwise; RTL mirrors the path origin.
- live proof: Render a timeline page with a drawn beam in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-path-scrub.txt (4kg).
- needs: scroll-timeline

### capc-nav-fx: Dock magnification, gooey nav and flowing menu
- closes: CP04
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/nav-fx/index.ts and one file a part;
  packages/site-runtime/src/fx/nav-fx/*.test.ts
  - lab/cap-map/web-c/nav-fx/index.html
  - dock.ts, gooey.ts, flowing.ts
- changes: none (registration waits for capc-wire)
- tests: Keyboard reaches every item; magnification off for coarse pointers;
  goo filter has a non-filter fallback; RTL order.
- live proof: Render each of the three menus with five items in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-nav-fx.txt (4kg).
- needs: nothing

### capc-gallery-fx: Masonry reflow, expanding layout grid, accordion panels
- closes: CP05
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/gallery-fx/index.ts and one file a part;
  packages/site-runtime/src/fx/gallery-fx/*.test.ts
  - lab/cap-map/web-c/gallery-fx/index.html
  - masonry.ts, expand.ts, panels.ts
- changes: none (registration waits for capc-wire)
- tests: Reflow keeps focus; expand uses FLIP and returns focus; images keep
  alt text; no layout shift above 0.02; RTL column order.
- live proof: Render a twelve-image gallery in each mode in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-gallery-fx.txt (4kg).
- needs: ui-library gallery-grid

### capc-micro-tactile: Hold, slide-to-confirm, squish switch, scrub, confetti
- closes: CP06
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/micro-tactile/index.ts and one file a part;
  packages/site-runtime/src/fx/micro-tactile/*.test.ts
  - lab/cap-map/web-c/micro-tactile/index.html
  - hold.ts, slide.ts, squish.ts, scrub.ts, confetti.ts
- changes: none (registration waits for capc-wire)
- tests: Every control works by keyboard (hold = Enter held, slide = arrow
  keys); success announced to readers; confetti off under reduced motion;
  Arabic numerals in the scrub field.
- live proof: Render five controls on one page in Playwright (Chromium, 1440
  and 375 wide, plus reduced motion), file frames and the run log in
  docs/verification/capc-micro-tactile.txt (4kg).
- needs: ui-library elements/forms

### capc-globe: Dotted globe and UAE map with arcs and pins
- closes: CP09
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/globe/index.ts and one file a part;
  packages/site-runtime/src/fx/globe/*.test.ts
  - lab/cap-map/web-c/globe/index.html
  - globe.ts, dots.ts, arcs.ts, uae-map.ts
- changes: none (registration waits for capc-wire)
- tests: Default scene is the seven emirates with pins; sample copy names no
  other country (4fq); dot data from public-domain Natural Earth, licence
  filed; flat map is the still tier.
- live proof: Render the UAE map with five pins and two arcs in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-globe.txt (4kg).
- needs: field-library map data

### capc-lanyard: Hanging 3D badge on a physics rope
- closes: CP10
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/lanyard/index.ts and one file a part;
  packages/site-runtime/src/fx/lanyard/*.test.ts
  - lab/cap-map/web-c/lanyard/index.html
  - rig.ts, badge.ts
- changes: none (registration waits for capc-wire)
- tests: Rapier rope joint keeps length within 2 percent; throw settles in
  under six seconds; still tier is a posed badge image.
- live proof: Render a badge dragged, thrown and let settle in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-lanyard.txt (4kg).
- needs: Rapier (on allowlist)

### capc-paper-fx: Sticker peel, ticket tear and 3D card flip
- closes: CP11
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/paper-fx/index.ts and one file a part;
  packages/site-runtime/src/fx/paper-fx/*.test.ts
  - lab/cap-map/web-c/paper-fx/index.html
  - peel.ts, tear.ts, flip.ts
- changes: none (registration waits for capc-wire)
- tests: Peel angle follows the drag and rests at release; pieces never leave
  the container; keyboard activates the flip; RTL peels from the start edge.
- live proof: Render each effect once on a sample card in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-paper-fx.txt (4kg).
- needs: nothing

### capc-webcam-grid: Webcam pixel grid with consent
- closes: CP12
- about: 2 hours
- creates:
  - packages/site-runtime/src/fx/webcam-grid/index.ts and one file a part;
  packages/site-runtime/src/fx/webcam-grid/*.test.ts
  - lab/cap-map/web-c/webcam-grid/index.html
  - grid.ts, consent.ts
- changes: none (registration waits for capc-wire)
- tests: No camera call before a clear button press; nothing stored or sent;
  stops tracks on leave; denial shows the still picture.
- live proof: Render granted and denied paths (fake media stream) in
  Playwright (Chromium, 1440 and 375 wide, plus reduced motion), file frames
  and the run log in docs/verification/capc-webcam-grid.txt (4kg).
- needs: site-runtime consent

### capc-site-utils: Scroll progress, hide-on-scroll, share and shortcuts
- closes: CP13
- about: 3 hours
- creates:
  - packages/site-runtime/src/fx/site-utils/index.ts and one file a part;
  packages/site-runtime/src/fx/site-utils/*.test.ts
  - lab/cap-map/web-c/site-utils/index.html
  - progress.ts, hide.ts, share.ts, keys.ts, squircle.ts
- changes: none (registration waits for capc-wire)
- tests: Share falls back to copy link; exit-intent prompt uses the consent
  banner state and never fires before consent; shortcuts never capture keys
  inside inputs; squircle clip passes at four sizes.
- live proof: Render a long page with all five behaviours in Playwright
  (Chromium, 1440 and 375 wide, plus reduced motion), file frames and the run
  log in docs/verification/capc-site-utils.txt (4kg).
- needs: site-runtime consent

### capc-wire: Register the new effects
- closes: all capc units
- about: 2 hours
- creates:
  - docs/verification/capc-wire.txt
- changes: packages/site-runtime/src/index.ts (export lines);
  packages/library-mcp/src/effect-meta.ts (one row each, the catalogue test
  fails until they exist)
- tests: Catalogue test passes with every new effect named; each export
  imports from the package root.
- live proof: Call each effect through library-mcp from a sample order and
  file the result.
- needs: all other capc units merged first

