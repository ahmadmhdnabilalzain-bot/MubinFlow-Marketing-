# Open source: pmndrs drei building blocks (React Three Fiber)

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Written from the source of pmndrs/drei, whose licence file is MIT, so
code can be adapted with credit. Each entry is one component read for
the technique it uses. drei needs React; a vanilla port of several
pieces exists in pmndrs/drei-vanilla (also MIT, not on the install
allowlist: adapt its code). Not seen running: read from source only.

### Transmission glass (https://github.com/pmndrs/drei)
- Sector: product, jewellery, beauty
- Idea: thick glass with blur, chromatic split and wobble on a hero object
- Techniques: glass-refraction, product-turntable, 3d-hero
- Built with: React Three Fiber, drei
- Speed: renders the scene to a local buffer per glass object; set buffer
  resolution and samples low, backside only when needed
- Phone: samples to 3, half-size buffer, no backside; or a static env-map image
- Arabic: the object is centred, so mirror only surrounding layout
- Use for: perfume, watches, drinks, eyewear
- Source: https://github.com/pmndrs/drei, file
  src/core/MeshTransmissionMaterial.tsx, licence MIT, code can be adapted with
  credit
- Key code idea: Patch the standard physical material to sample a copy of the
  scene several times with jittered offsets for roughness blur, add per-channel
  offsets for chromatic split and a time-based distortion.

### Caustics under glass (https://github.com/pmndrs/drei)
- Sector: product, hospitality
- Idea: bright patterns of light fall on the floor below a glass object
- Techniques: glass-refraction, product-turntable
- Built with: React Three Fiber, drei
- Speed: baked for a set number of frames, then stops; run it once for static
  scenes
- Phone: bake once and use the result as a texture
- Arabic: no layout dependency
- Use for: glassware, lighting, pool and spa brands
- Source: https://github.com/pmndrs/drei, file src/core/Caustics.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Render object normals from the light, refract them through the
  glass, and project where rays land as a texture on the ground plane; limit
  frames so it is not run forever.

### Portal windows (https://github.com/pmndrs/drei)
- Sector: real estate, travel, studio
- Idea: a flat frame is a window into another 3D world
- Techniques: 3d-hero, mask-reveal, webgl-image
- Built with: React Three Fiber, drei
- Speed: second scene renders into a buffer only while its window is visible;
  mask resolution trades start-up time
- Phone: fewer windows on screen; smaller buffer
- Arabic: frames are placed by layout, so mirror their order
- Use for: property tours, travel destinations, menus
- Source: https://github.com/pmndrs/drei, file src/core/MeshPortalMaterial.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Draw a signed-distance mask of the frame, render the other
  world into a texture, and blend it through the mask with an edge blur;
  entering the portal blends the scenes by one number.

### Accumulated soft shadows (https://github.com/pmndrs/drei)
- Sector: product, furniture, automotive
- Idea: a studio-soft ground shadow with no hard edges
- Techniques: product-turntable, minimal
- Built with: React Three Fiber, drei
- Speed: renders many jittered-light shadow frames once then stops; can run for
  a set count or forever
- Phone: fewer frames and a smaller plane, or a baked shadow image
- Arabic: no layout dependency
- Use for: furniture, shoes, devices
- Source: https://github.com/pmndrs/drei, file src/core/AccumulativeShadows.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Move the light randomly over a small area each frame, blend
  each shadow render into one plane texture, so average shadow becomes soft;
  stop rendering after enough frames.

### Contact shadows (https://github.com/pmndrs/drei)
- Sector: product
- Idea: a cheap blurred shadow directly under an object
- Techniques: product-turntable, minimal
- Built with: React Three Fiber, drei
- Speed: a depth render from below into a small target, blurred twice; very
  cheap
- Phone: the right choice on phones
- Arabic: no dependency
- Use for: any product on a plain backdrop
- Source: https://github.com/pmndrs/drei, file src/core/ContactShadows.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Render the object depth from below onto a plane, blur it in two
  passes, and fade by distance, an idea from the Three.js contact shadow
  example.

### Planar reflections (https://github.com/pmndrs/drei)
- Sector: automotive, real estate, fashion
- Idea: a glossy floor reflects the scene with blur and roughness
- Techniques: product-turntable, glass-refraction
- Built with: React Three Fiber, drei
- Speed: a second render of the scene each frame; mirror resolution is the cost
  lever
- Phone: half-size mirror or a fake gradient reflection
- Arabic: no dependency
- Use for: showrooms, cars, gallery floors
- Source: https://github.com/pmndrs/drei, file
  src/core/MeshReflectorMaterial.tsx, licence MIT, code can be adapted with
  credit
- Key code idea: Render the scene from a mirrored camera with an oblique
  near-plane clip so nothing under the floor shows, then blur that texture by
  roughness inside the floor material.

### Diamond refraction (https://github.com/pmndrs/drei)
- Sector: jewellery, luxury
- Idea: gem facets bounce light inside with a rainbow shift
- Techniques: glass-refraction, product-turntable
- Built with: React Three Fiber, drei
- Speed: bounces and chromatic shift are the cost; two bounces, shift off on
  phones
- Phone: bounces to 1; static env map
- Arabic: no dependency
- Use for: jewellers, perfume, watches
- Source: https://github.com/pmndrs/drei, file
  src/core/MeshRefractionMaterial.tsx, licence MIT, code can be adapted with
  credit
- Key code idea: In the shader trace a ray into the object over a few bounces
  through an env map with an index of refraction, and optionally split red green
  blue for dispersion.

### Fluid blob metaballs (https://github.com/pmndrs/drei)
- Sector: wellness, tech, studio
- Idea: balls merge and split like liquid mercury
- Techniques: shader-background, 3d-hero, physics
- Built with: React Three Fiber, drei
- Speed: marching cubes on CPU: keep the grid at 28 to 40 cells
- Phone: resolution 24 or a 2D canvas metaball
- Arabic: no dependency
- Use for: beauty, drinks, abstract brand heroes
- Source: https://github.com/pmndrs/drei, file src/core/MarchingCubes.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: A grid field is summed from ball strengths, and the surface is
  extracted at a threshold, so the shape updates as balls move.

### Sparkle particles (https://github.com/pmndrs/drei)
- Sector: luxury, event
- Idea: tiny floating lights around a product or headline
- Techniques: particles, minimal
- Built with: React Three Fiber, drei
- Speed: one points object, per-point size, speed, opacity and noise attributes;
  motion in the vertex shader
- Phone: count down to 40; pixel ratio uniform keeps size sharp
- Arabic: no dependency
- Use for: jewellery, festive campaigns, beauty
- Source: https://github.com/pmndrs/drei, file src/core/Sparkles.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Per-point attributes for size, speed, noise phase and colour
  let one vertex shader float every point by time, with pixel ratio as a
  uniform.

### Float (idle drift) (https://github.com/pmndrs/drei)
- Sector: product
- Idea: an object bobs and tilts as if weightless
- Techniques: product-turntable, minimal
- Built with: React Three Fiber, drei
- Speed: a few trig lines per frame; free
- Phone: unchanged
- Arabic: no dependency
- Use for: any hero object
- Source: https://github.com/pmndrs/drei, file src/core/Float.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Add small sine and cosine offsets to rotation and height, at
  different rates per axis so the motion never repeats visibly.

### Scroll-bound 3D scene (https://github.com/pmndrs/drei)
- Sector: storytelling, product
- Idea: real page scroll drives a 3D timeline, with HTML over the canvas
- Techniques: scroll-scrub, camera-path, smooth-scroll
- Built with: React Three Fiber, drei
- Speed: a hidden native scroll container sets the length, damped on read; no
  scroll hijacking
- Phone: native touch scroll works; lower damping
- Arabic: horizontal mode must reverse its sign in right-to-left
- Use for: launch stories, configurators
- Source: https://github.com/pmndrs/drei, file src/web/ScrollControls.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Keep a real overflow container as the source of truth, read its
  offset, damp toward it each frame, and expose range helpers that map a slice
  of the scroll to zero-to-one.

### Many views, one canvas (https://github.com/pmndrs/drei)
- Sector: portfolio, catalogue
- Idea: many separate 3D thumbnails in a normal HTML page share one canvas
- Techniques: webgl-image, product-turntable, 3d-hero
- Built with: React Three Fiber, drei
- Speed: one renderer and context instead of dozens; scissor and viewport per
  element
- Phone: render only views in the viewport; cap at a handful
- Arabic: the HTML layout carries direction; views follow their elements
- Use for: catalogues, case-study grids, configurators
- Source: https://github.com/pmndrs/drei, file src/web/View.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: For each tracked element read its screen rectangle, set the
  scissor and viewport to it, render that scene, then restore, so the canvas
  draws everywhere the page asks.

### Drag-to-rotate presentation (https://github.com/pmndrs/drei)
- Sector: product
- Idea: drag to turn an object, release and it springs back
- Techniques: drag, product-turntable, tilt
- Built with: React Three Fiber, drei
- Speed: no extra assets
- Phone: works with touch; limit the angles
- Arabic: drag direction is not mirrored but the hint text is
- Use for: product pages
- Source: https://github.com/pmndrs/drei, file src/web/PresentationControls.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Clamp polar and azimuth ranges, spring back on release, so
  visitors cannot see the unfinished back.

### HTML anchored in 3D (https://github.com/pmndrs/drei)
- Sector: storytelling, real estate
- Idea: real HTML labels sit on 3D points and hide behind objects
- Techniques: camera-path, configurator
- Built with: React Three Fiber, drei
- Speed: DOM transforms updated each frame; occlusion by ray cast
- Phone: cap labels; large tap targets
- Arabic: real text keeps Arabic shaping and right-to-left
- Use for: hotspots, tours, spec callouts
- Source: https://github.com/pmndrs/drei, file src/web/Html.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Project a 3D position to the screen each frame and apply it as
  a CSS transform on a real element, optionally testing occlusion against scene
  objects.

### Crisp 3D text (troika) (https://github.com/pmndrs/drei)
- Sector: studio, brand
- Idea: crisp 3D-scene text that scales without blur
- Techniques: type-hero, kinetic-type
- Built with: React Three Fiber, drei, troika-three-text
- Speed: signed distance fields built in a worker; preload the fonts and
  characters
- Phone: unchanged
- Arabic: this engine is not the browser shaper, so set Arabic as real HTML
  text over the canvas
- Use for: type-led brand heroes
- Source: https://github.com/pmndrs/drei, file src/core/Text.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Glyphs become signed distance fields in a worker, so edges stay
  sharp at any scale, and the text mesh is synced once per change.

### Image plane with zoom and radius (https://github.com/pmndrs/drei)
- Sector: portfolio, editorial
- Idea: a photo with cover-fit, rounded corners, zoom and grayscale uniforms
- Techniques: webgl-image, hover-reveal
- Built with: React Three Fiber, drei
- Speed: one texture; cover fit done in the shader so any aspect works
- Phone: unchanged
- Arabic: no dependency
- Use for: galleries, lookbooks
- Source: https://github.com/pmndrs/drei, file src/core/Image.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: A tiny shader fits the texture to the plane like object-fit
  cover and exposes zoom, radius and grayscale as props, a base for hover
  effects.

### Volumetric clouds (https://github.com/pmndrs/drei)
- Sector: travel, weather, hospitality
- Idea: soft cloud puffs drift in a layer
- Techniques: particles, instanced-grid
- Built with: React Three Fiber, drei
- Speed: one instanced mesh of textured sprites with per-instance opacity
- Phone: limit instances to 40
- Arabic: no dependency
- Use for: airlines, holidays, outdoor
- Source: https://github.com/pmndrs/drei, file src/core/Cloud.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Scatter instances of a puff texture in a range, patch the
  material to read a per-instance opacity attribute, and rotate them slowly.
