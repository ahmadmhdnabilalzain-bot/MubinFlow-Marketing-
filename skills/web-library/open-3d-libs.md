# Open source: libraries that build site-level 3D techniques

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Written from each repository's licence file and README, with the file
list read for structure. Licence is stated per entry; "technique only"
means no code may be taken. Not seen running.

### DOM-synced WebGL scroll rig (https://github.com/14islands/r3f-scroll-rig)
- Its inertia scroll (Lenis) is studied only; keep native scroll.
- Sector: agency, portfolio
- Idea: real page images and text are replaced by WebGL planes that scroll in
  lockstep
- Techniques: webgl-image, smooth-scroll, scroll-scrub, image-distortion
- Built with: React Three Fiber, Lenis
- Speed: one shared canvas; bounds read once then tracked with observers; the
  page stays real HTML first
- Phone: keep the DOM image as the fallback; skip WebGL on weak devices
- Arabic: text stays HTML so Arabic shaping holds; planes follow DOM boxes so
  mirroring is free
- Use for: any editorial or portfolio site wanting image effects
- Source: https://github.com/14islands/r3f-scroll-rig, licence MIT, code can be
  adapted with credit
- Key code idea: Track a proxy element in normal flow, copy its box to a WebGL
  object each frame, and draw nothing where the DOM would, so the page degrades
  gracefully.

### Shader mixins (https://github.com/FarazzShaikh/THREE-CustomShaderMaterial)
- Sector: any
- Idea: add vertex and fragment code to a lit standard material without
  rewriting it
- Techniques: shader-background, image-distortion
- Built with: Three.js
- Speed: keeps lighting, shadows and fog from the base material
- Phone: unchanged
- Arabic: no dependency
- Use for: waves, displacement, wind on lit models
- Source: https://github.com/FarazzShaikh/THREE-CustomShaderMaterial, licence
  MIT, code can be adapted with credit
- Key code idea: Wrap a base material and splice your own main functions with
  named outputs, so you set position or colour and the stock pipeline continues.

### GLSL noise library (https://github.com/FarazzShaikh/glNoise)
- Sector: any
- Idea: a set of ready noise functions for shaders
- Techniques: shader-background, particles
- Built with: GLSL chunks for Three.js
- Speed: pick the cheap noise (value) on phones, gradient noise on desktop
- Phone: fewer octaves
- Arabic: no dependency
- Use for: backgrounds, terrain, water
- Source: https://github.com/FarazzShaikh/glNoise, licence MIT, code can be
  adapted with credit
- Key code idea: Keep noise as importable shader chunks with one call style, so
  effects share the same maths.

### Smooth scroll core (https://github.com/darkroomengineering/lenis)
- Studied only: our builds keep native scroll and never use it (4sh
  item 103).
- Sector: any
- Idea: inertia scrolling that keeps native behaviour
- Techniques: smooth-scroll, scroll-scrub
- Built with: plain JavaScript
- Speed: a few KB; keeps native scrollbars, find-in-page and anchors
- Phone: native touch kept by default
- Arabic: horizontal mode needs a sign flip for right-to-left
- Use for: reference only; our builds keep native scroll
- Source: https://github.com/darkroomengineering/lenis, licence MIT, code can be
  adapted with credit
- Key code idea: Lerp a virtual scroll toward the native target each frame and
  call back, so animation libraries read one smooth number.

### Fast raycasting with BVH (https://github.com/gkjohnson/three-mesh-bvh)
- Sector: configurator, games
- Idea: pointer picking on very dense meshes stays at 60 fps
- Techniques: configurator, glb-model
- Built with: Three.js
- Speed: builds a tree once, can be built in a worker
- Phone: important on phones
- Arabic: no dependency
- Use for: scans and detailed product models
- Source: https://github.com/gkjohnson/three-mesh-bvh, licence MIT, code can be
  adapted with credit
- Key code idea: Build a bounding-volume tree over triangles so a ray tests only
  a few of them.

### GPU path tracer (https://github.com/gkjohnson/three-gpu-pathtracer)
- Sector: architecture, product
- Idea: photoreal still renders that converge over seconds
- Techniques: product-turntable, glb-model
- Built with: Three.js, WebGPU compute
- Speed: heavy; show a pre-rendered image first and refine only on desktop
- Phone: static render images
- Arabic: no dependency
- Use for: luxury product and interior hero stills
- Source: https://github.com/gkjohnson/three-gpu-pathtracer, licence MIT, code
  can be adapted with credit
- Key code idea: Accumulate many random light paths per pixel using a BVH on the
  GPU, and show the running average.

### Device tier detection (https://github.com/pmndrs/detect-gpu)
- Sector: any 3D site
- Idea: choose quality by the real GPU, not the screen size
- Techniques: preloader
- Built with: plain JavaScript with benchmark data
- Speed: a small lookup; run it before loading heavy assets
- Phone: the phone gate
- Arabic: no dependency
- Use for: every WebGL page
- Source: https://github.com/pmndrs/detect-gpu, licence MIT, code can be adapted
  with credit
- Key code idea: Match the renderer string to benchmark scores and return a tier
  plus a mobile flag, so a site chooses a form before loading.

### Post effects library (https://github.com/pmndrs/postprocessing)
- Sector: any 3D site
- Idea: merge many effects into fewer full-screen passes
- Techniques: shader-background, glass-refraction
- Built with: Three.js
- Speed: effects are merged into one shader pass, so adding more costs less
- Phone: fewer effects
- Arabic: no dependency
- Use for: bloom, depth of field, grain
- Source: https://github.com/pmndrs/postprocessing, licence Zlib, technique only
- Key code idea: Describe each effect as a shader fragment and compile all of
  them into one pass, in place of one pass per effect.

### Math and easing helpers (https://github.com/pmndrs/maath)
- Sector: any
- Idea: damping, easing, noise, seeded random and geometry in small functions
- Techniques: particles, scroll-scrub
- Built with: plain JavaScript
- Speed: tree-shakable and allocation-free
- Phone: unchanged
- Arabic: no dependency
- Use for: smooth camera and cursor motion
- Source: https://github.com/pmndrs/maath, licence MIT, code can be adapted with
  credit
- Key code idea: Damp values toward targets with frame-rate independent
  functions so motion feels the same at any refresh rate.

### Model viewer component (https://github.com/google/model-viewer)
- Sector: retail, furniture
- Idea: one HTML tag shows a 3D model with AR on phones
- Techniques: glb-model, product-turntable, configurator
- Built with: web component on Three.js
- Speed: poster image first, lazy model, reveal on interaction
- Phone: AR launch on phones
- Arabic: labels are HTML, so Arabic works with direction attributes
- Use for: shops needing a quick 3D viewer
- Source: https://github.com/google/model-viewer, licence Apache-2.0, code can
  be adapted with credit
- Key code idea: Wrap rendering in a web component with poster, loading and
  reveal attributes, so a page needs no scene code.

### glTF optimisation toolkit (https://github.com/donmccurdy/glTF-Transform)
- Sector: any 3D site
- Idea: shrink models before they ship
- Techniques: glb-model
- Built with: Node and command line
- Speed: the build step that compresses geometry, textures and prunes unused
  data
- Phone: keeps phones in budget
- Arabic: no dependency
- Use for: every model-led site
- Source: https://github.com/donmccurdy/glTF-Transform, licence MIT, code can be
  adapted with credit
- Key code idea: Script a chain of functions: dedupe, prune, resize textures,
  then compress geometry with Meshopt or Draco and textures to KTX2.

### Globe data visualisation (https://github.com/vasturiano/three-globe)
- Sector: logistics, travel, fintech
- Idea: arcs, points and country shapes on a spinning globe
- Techniques: 3d-hero, particles
- Built with: Three.js
- Speed: texture and polygon counts set cost; merge geometry
- Phone: static image on weak devices
- Arabic: labels in HTML for Arabic place names
- Use for: global reach stories
- Source: https://github.com/vasturiano/three-globe, licence MIT, code can be
  adapted with credit
- Key code idea: Place layered data on a sphere with points, arcs and polygons
  as separate batched layers.

### Text rendering for WebGL (https://github.com/protectwise/troika)
- Sector: studio
- Idea: sharp text inside scenes through signed distance fields
- Techniques: type-hero, kinetic-type
- Built with: troika-three-text
- Speed: glyph atlas built in a worker; preload characters
- Phone: unchanged
- Arabic: not shaped by the browser; set Arabic as real HTML text over the
  canvas
- Use for: text in 3D
- Source: https://github.com/protectwise/troika, licence MIT, code can be
  adapted with credit
- Key code idea: Generate a distance-field atlas for glyphs on demand in a
  worker and draw them as one mesh.

### App starter (https://github.com/marcofugaro/threejs-modern-app)
- Sector: any
- Idea: a fullscreen scene starter with components, preloading and a debug flag
- Techniques: preloader
- Built with: Three.js, ES modules
- Speed: asset manager preloads and uploads textures ahead of use
- Phone: unchanged
- Arabic: no dependency
- Use for: any bespoke 3D page
- Source: https://github.com/marcofugaro/threejs-modern-app, licence MIT, code
  can be adapted with credit
- Key code idea: Make each scene part a class extending a group with update and
  resize hooks, and load every asset through one manager.
