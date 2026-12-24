# Open source: Codrops demos and open portfolio sites (WebGL)

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land, tree, object or particle field (5bc, 5bd).

Each entry was written from published source read file by file, with
the licence file read first. "Code can be adapted with credit" applies
only to the MIT, ISC, BSD and Apache-2.0 repositories named. Not seen
running: read from source only.

### Noise blobs (https://github.com/codrops/WebGLBlobs)
- Sector: studio, fintech, wellness
- Idea: soft colour blobs wobble and twist like liquid behind the page text
- Techniques: shader-background, 3d-hero, minimal
- Built with: Three.js ShaderMaterial on a high-detail icosahedron
- Speed: one mesh per blob, vertex noise only; 64-subdivision sphere is the cost
- Phone: drop subdivisions to 24 and cap pixel ratio at 1.5
- Arabic: blobs sit behind text so layout mirrors with no change
- Use for: study of the technique only; our hero uses a real or generated
  picture, film or model (5bc)
- Source: https://github.com/codrops/WebGLBlobs, licence MIT, code can be
  adapted with credit
- Key code idea: Push each vertex along its normal by periodic 3D noise over
  time, twist it around Y by a sine of its height, and pulse the scale; colour
  from the distortion amount.

### Hover ripple (https://github.com/akella/webgl-mouseover-effects)
- Sector: portfolio, editorial
- Idea: images stay still until the pointer passes, then ripple or smear where
  it moved
- Techniques: webgl-image, image-distortion, hover-reveal
- Built with: Three.js, a post-processing pass fed by pointer position and speed
- Speed: the scene renders to a texture then one ShaderPass distorts it, so cost
  does not grow with image count
- Phone: no hover: trigger the effect from touch drag or on scroll speed
- Arabic: effect is radial, so direction does not matter; keep captions in HTML
- Use for: photographers, galleries, lookbooks
- Source: https://github.com/akella/webgl-mouseover-effects, licence MIT, code
  can be adapted with credit
- Key code idea: Smooth the pointer toward its target, clamp its speed, and pass
  position and speed to a full-screen pass that offsets the texture lookup
  inside a soft circle.

### Lens refraction (https://github.com/14islands/codrops-scroll-rig-tutorial)
- Sector: studio, product
- Idea: a glass lens follows the pointer and bends the page behind it
- Techniques: glass-refraction, webgl-image, custom-cursor
- Built with: React Three Fiber, drei transmission material, a frame buffer
- Speed: content renders once into a buffer reused by lens and background; the
  lens model is small
- Phone: no pointer: fix the lens or drop it; use a static blur
- Arabic: lens follows the pointer in both directions; content stays real HTML
- Use for: agencies, jewellery, optical brands
- Source: https://github.com/14islands/codrops-scroll-rig-tutorial, licence MIT,
  code can be adapted with credit
- Key code idea: Render the children into a separate scene buffer, show it as a
  full-screen plane, and give the lens a transmission material that samples the
  same buffer, so lens and page stay in sync.

### Displacement sphere hero (https://github.com/HamishMW/portfolio)
- Sector: portfolio, developer
- Idea: a large noise-displaced sphere sits half off-screen and leans toward the
  pointer
- Techniques: 3d-hero, shader-background, dark-ui
- Built with: Three.js, a patched Phong material with 3D noise, Framer Motion
  springs
- Speed: pixel ratio pinned to 1, rendering paused when the hero is off-screen,
  128 by 128 sphere
- Phone: position shifts for each breakpoint; sphere is smaller and tucked right
- Arabic: mirror the sphere to the left in right-to-left
- Use for: study of the technique only; our hero uses a real or generated
  picture, film or model (5bc)
- Source: https://github.com/HamishMW/portfolio, licence MIT, code can be
  adapted with credit
- Key code idea: Patch the stock Phong shader at compile time to add noise
  displacement, keep time as a uniform, spring the rotation toward the pointer,
  and stop the loop when not visible or when reduced motion is on.

### Displacement carousel (https://github.com/HamishMW/portfolio)
- Sector: portfolio, product
- Idea: slides melt into each other by pushing pixels in the direction of travel
- Techniques: webgl-image, image-distortion, drag
- Built with: Three.js, a plane shader, drag and spring tween
- Speed: textures preloaded and uploaded to the GPU ahead of time; mipmaps off
- Phone: swipe drives the same progress value
- Arabic: direction value flips so right-to-left swipes advance
- Use for: case-study galleries
- Source: https://github.com/HamishMW/portfolio, licence MIT, code can be
  adapted with credit
- Key code idea: Sample each image at a position shifted by the other image
  brightness times progress, in opposite directions, then mix; with reduced
  motion the shader falls back to a plain mix.

### Device mock-ups (https://github.com/HamishMW/portfolio)
- Sector: software studio
- Idea: phone and laptop models show a project screen and tilt with the pointer
- Techniques: glb-model, product-turntable, tilt
- Built with: Three.js GLTF loader, Framer Motion springs
- Speed: a low-res placeholder texture shows first, the full image swaps in
  after load, in parallel with the model
- Phone: models scale down; tilt follows device motion or is off
- Arabic: device screens must show an Arabic screenshot; tilt direction mirrors
- Use for: app and SaaS case studies
- Source: https://github.com/HamishMW/portfolio, licence MIT, code can be
  adapted with credit
- Key code idea: Load placeholder and model together, put the placeholder on the
  screen mesh at once, then replace it with the full image when it arrives, and
  animate a spring-up entrance.

### Decoder text reveal (https://github.com/HamishMW/portfolio)
- Sector: developer, tech
- Idea: headings scramble through random glyphs and settle left to right
- Techniques: kinetic-type, split-text
- Built with: React, a spring value, plain DOM spans
- Speed: no assets; one spring per heading
- Phone: unchanged
- Arabic: do not scramble joined Arabic letters; reveal whole words in a
  right-to-left order and keep a visually hidden full text
- Use for: tech and security brands
- Source: https://github.com/HamishMW/portfolio, licence MIT, code can be
  adapted with credit
- Key code idea: A spring runs from zero to the string length; letters before it
  show real, the next ones flip between random glyphs on half-steps, and a
  hidden copy keeps the heading readable to screen readers.

### Fresnel fake glow (https://github.com/ektogamat/fake-glow-material-threejs)
- Sector: product, tech
- Idea: a soft halo around an object with no post-processing
- Techniques: shader-background, glass-refraction, dark-ui
- Built with: Three.js ShaderMaterial with additive blending
- Speed: one extra mesh, no bloom pass, so it is cheap on phones
- Phone: works as is, the best glow tactic for mid-range phones
- Arabic: no direction dependency
- Use for: AI, gaming and hardware heroes
- Source: https://github.com/ektogamat/fake-glow-material-threejs, licence MIT,
  code can be adapted with credit
- Key code idea: Use how directly each surface faces the camera, raised to a
  power, as alpha and colour strength, and flip the normal on back faces so a
  shell around the object glows evenly.

### GPU galaxy (https://github.com/dgreenheck/webgpu-galaxy)
- Sector: space, gaming, tech
- Idea: hundreds of thousands of stars and dust clouds orbit and react to the
  pointer
- Techniques: particles, 3d-hero, dark-ui
- Built with: Three.js WebGPURenderer, TSL compute shaders
- Speed: physics and positions live in GPU buffers; WebGPU only, so a static
  fallback is required
- Phone: cut the count to a tenth; fall back to a still render when no WebGPU
- Arabic: orbit direction is cosmetic; mirror layout only
- Use for: launches that justify heavy visuals on desktop
- Source: https://github.com/dgreenheck/webgpu-galaxy, licence MIT, code can be
  adapted with credit
- Key code idea: Seed each star on a spiral arm from hashes, store spawn and
  velocity in storage buffers, and run a compute step for differential rotation,
  a pointer force and a spring back to the spawn point.

### Procedural wind trees (https://github.com/dgreenheck/ez-tree)
- Sector: games, environment
- Idea: generated trees sway with a wind field instead of baked models
- Techniques: shader-background, glb-model, game-like
- Built with: Three.js, a material patched to add wind to vertices
- Speed: no model download; geometry generated from a seed and options
- Phone: lower leaf and branch counts
- Arabic: no text dependency
- Use for: sustainability and outdoor brands
- Source: https://github.com/dgreenheck/ez-tree, licence MIT, code can be
  adapted with credit
- Key code idea: Patch the stock material to bend vertices by a noise wind field
  driven by strength, frequency and scale uniforms, and keep generation seeded
  so the same tree can be rebuilt.
