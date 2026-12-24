# Open source: Three.js official examples

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Written from the source of the examples in mrdoob/three.js, whose
licence file is MIT, so code can be adapted with credit (some example
models and textures carry their own licences, which must be checked
before reuse). Each entry is one example read for the technique it
shows and how it ships. Not seen running: read from source only.

### Physical transmission glass (https://github.com/mrdoob/three.js)
- Sector: product, beauty
- Idea: real glass: refraction, thickness and index change live
- Techniques: glass-refraction, product-turntable
- Built with: Three.js physical material, Ultra HDR environment
- Speed: transmission renders the scene once more per frame; a resolution scale
  cuts the cost
- Phone: resolution scale 0.5, no transparent stacking
- Arabic: no dependency
- Use for: glassware, perfume, eyewear
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_physical_transmission.html, licence MIT, code can be
  adapted with credit
- Key code idea: Set transmission to one with index of refraction and thickness
  on the stock physical material; the renderer samples a blurred copy of the
  opaque scene behind it.

### Dispersion in glTF (https://github.com/mrdoob/three.js)
- Sector: jewellery
- Idea: rainbow edges through a gem from a standard glTF extension
- Techniques: glass-refraction, glb-model
- Built with: Three.js glTF loader, room environment
- Speed: the extension travels inside the model, so no extra shader
- Phone: keep model polygon count low
- Arabic: no dependency
- Use for: jewellers, premium launches
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_gltf_dispersion.html, licence MIT, code can be adapted
  with credit
- Key code idea: The model carries a dispersion value on its material; the
  loader maps it, and the renderer splits refraction per colour channel.

### Iridescent lamp (https://github.com/mrdoob/three.js)
- Sector: product, fashion
- Idea: a thin-film shimmer that shifts colour with the view angle
- Techniques: glb-model, product-turntable
- Built with: Three.js glTF loader, HDR environment
- Speed: material extension in the file; HDR environment is the larger download
- Phone: a smaller HDR
- Arabic: no dependency
- Use for: cosmetics, tech accessories
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_gltf_iridescence.html, licence MIT, code can be adapted
  with credit
- Key code idea: Use the glTF iridescence extension so thickness and index
  describe a coating; the shader does the colour change.

### Shoe material variants (https://github.com/mrdoob/three.js)
- Sector: retail, configurator
- Idea: one model, many colourways switched with a click
- Techniques: configurator, glb-model, product-turntable
- Built with: Three.js glTF loader with the variants extension
- Speed: one file holds every variant, so a switch needs no download
- Phone: works as is
- Arabic: swatches in a right-to-left row
- Use for: shoes, bags, cars
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_gltf_variants.html, licence MIT, code can be adapted
  with credit
- Key code idea: The file lists material variants; the loader exposes names and
  a function switches the active one.

### Compressed model and textures (https://github.com/mrdoob/three.js)
- Sector: any 3D site
- Idea: a product model shipped small with mesh and texture compression
- Techniques: glb-model
- Built with: Three.js glTF loader with Meshopt and KTX2
- Speed: meshopt shrinks geometry, KTX2 shrinks textures on the GPU; the base
  for fast first paint
- Phone: the phone default
- Arabic: no dependency
- Use for: every model-led page
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_gltf_compressed.html, licence MIT, code can be adapted
  with credit
- Key code idea: Pass a KTX2 loader and a Meshopt decoder to the glTF loader, so
  decoding happens in workers.

### Draco geometry (https://github.com/mrdoob/three.js)
- Sector: any 3D site
- Idea: scan-heavy geometry delivered tiny
- Techniques: glb-model
- Built with: Three.js Draco loader
- Speed: decoder is a separate wasm file, so host it and preload it
- Phone: works; decode in a worker
- Arabic: no dependency
- Use for: scans, heritage, products
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_draco.html, licence MIT, code can be adapted with credit
- Key code idea: Point the loader at a decoder folder and load the compressed
  geometry as a normal buffer geometry.

### KTX2 textures (https://github.com/mrdoob/three.js)
- Sector: any 3D site
- Idea: GPU-compressed textures that pick a format by device
- Techniques: glb-model
- Built with: Three.js KTX2 loader
- Speed: transcodes to the format the GPU supports, so memory stays low
- Phone: a main phone memory win
- Arabic: no dependency
- Use for: all 3D sites
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_texture_ktx2.html, licence MIT, code can be adapted with
  credit
- Key code idea: A Basis-encoded file is transcoded at load to whichever
  block-compressed format the device supports.

### Dancing instanced cubes (https://github.com/mrdoob/three.js)
- Sector: tech, data
- Idea: thousands of cubes in one draw call, moved each frame
- Techniques: instanced-grid, camera-path
- Built with: Three.js InstancedMesh
- Speed: one draw call; per-frame matrix writes are the cost
- Phone: cut instance count to a fifth
- Arabic: no dependency
- Use for: data walls, ambient backgrounds
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_instancing_dynamic.html, licence MIT, code can be adapted with
  credit
- Key code idea: Keep a dummy object, set its position and rotation per index,
  write its matrix into the instance and mark the matrices as needing an update.

### Scatter on a surface (https://github.com/mrdoob/three.js)
- Sector: nature, wellness
- Idea: flowers sampled across a model surface
- Techniques: instanced-grid, glb-model
- Built with: Three.js MeshSurfaceSampler, InstancedMesh
- Speed: two instanced meshes; sample once at start
- Phone: fewer instances
- Arabic: no dependency
- Use for: garden, spa, food brands
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_instancing_scatter.html, licence MIT, code can be adapted with
  credit
- Key code idea: Sample random points and normals on a mesh with the surface
  sampler and write them as instance matrices.

### Instanced morph animation (https://github.com/mrdoob/three.js)
- Sector: games, crowds
- Idea: a crowd of animated figures with morph targets
- Techniques: instanced-grid, game-like
- Built with: Three.js InstancedMesh with morph targets
- Speed: one draw call for 1024 figures
- Phone: a quarter of the crowd
- Arabic: no dependency
- Use for: stadium and event brands
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_instancing_morph.html, licence MIT, code can be adapted with
  credit
- Key code idea: Instance a morph-target mesh and give each instance its own
  morph weights, so crowds animate cheaply.

### Particle wave grid (https://github.com/mrdoob/three.js)
- Sector: tech, music
- Idea: a grid of points rolls in a sine wave
- Techniques: particles, shader-background
- Built with: Three.js Points with ShaderMaterial
- Speed: one buffer; the wave is computed per frame
- Phone: a lower grid
- Arabic: no dependency
- Use for: audio and ocean-themed heroes
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_points_waves.html, licence MIT, code can be adapted with credit
- Key code idea: Write each point height and scale from two sine terms of its
  grid index plus time, and size the point sprite from the scale attribute.

### Dynamic particles with post effects (https://github.com/mrdoob/three.js)
- Sector: film, music
- Idea: a head made of particles with bloom, film grain and focus
- Techniques: particles, shader-background
- Built with: Three.js effect composer, Bloom, Film and Focus passes
- Speed: four passes at full resolution is heavy; render passes at half size
- Phone: drop the film and focus passes
- Arabic: no dependency
- Use for: dramatic launch pages
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_points_dynamic.html, licence MIT, code can be adapted with
  credit
- Key code idea: Turn a mesh into points, then run bloom, film and focus passes
  before the output pass.

### Pointer-picked particles (https://github.com/mrdoob/three.js)
- Sector: data, tech
- Idea: points grow and glow where the pointer ray hits
- Techniques: particles, instanced-grid
- Built with: Three.js Points, Raycaster
- Speed: ray tests thousands of points; use a threshold radius
- Phone: tap to pick
- Arabic: no dependency
- Use for: data stories
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_interactive_points.html, licence MIT, code can be adapted with
  credit
- Key code idea: Cast a ray from the pointer, find the nearest point under a
  threshold and write its index into a uniform for the shader to enlarge.

### Unreal bloom (https://github.com/mrdoob/three.js)
- Sector: tech, gaming
- Idea: bright areas glow like a lit engine
- Techniques: shader-background, dark-ui
- Built with: Three.js UnrealBloomPass, effect composer
- Speed: a multi-mip blur chain; render at half size
- Phone: skip, or use fake glow
- Arabic: no dependency
- Use for: sci-fi, gaming, energy
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_unreal_bloom.html, licence MIT, code can be
  adapted with credit
- Key code idea: Threshold bright pixels, blur across a mip chain, add back by
  strength and radius, then run the output pass for tone mapping.

### Digital glitch (https://github.com/mrdoob/three.js)
- Sector: music, gaming
- Idea: random scan-line tears and colour splits
- Techniques: shader-background, dark-ui
- Built with: Three.js GlitchPass
- Speed: one pass; trigger sparsely
- Phone: unchanged
- Arabic: no dependency
- Use for: club and gaming launches
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_glitch.html, licence MIT, code can be adapted
  with credit
- Key code idea: Displace image rows by a random lookup texture and split
  channels in short bursts.

### Depth of field bokeh (https://github.com/mrdoob/three.js)
- Sector: product, film
- Idea: only the focus plane is sharp; click sets the focus
- Techniques: shader-background, product-turntable
- Built with: Three.js Bokeh shader with a depth pass
- Speed: depth render plus blur loops; disable on phones
- Phone: skip, use a CSS blur on background plates
- Arabic: no dependency
- Use for: cinematic hero scenes
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_dof2.html, licence MIT, code can be adapted with
  credit
- Key code idea: Render depth separately, then blur each pixel by its distance
  from the focus depth with a bokeh kernel.

### Afterimage trails (https://github.com/mrdoob/three.js)
- Sector: music, art
- Idea: moving objects leave ghost trails
- Techniques: shader-background, cursor-trail
- Built with: Three.js AfterimagePass
- Speed: one accumulation buffer
- Phone: unchanged
- Arabic: no dependency
- Use for: dance, music, art
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_afterimage.html, licence MIT, code can be
  adapted with credit
- Key code idea: Blend the new frame over a decayed copy of the previous one, so
  old positions fade.
