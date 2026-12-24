# Open source: Three.js official examples (part 4)

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Written from the source of the examples in mrdoob/three.js, whose
licence file is MIT, so code can be adapted with credit (some example
models and textures carry their own licences, which must be checked
before reuse). Each entry is one example read for the technique it
shows and how it ships. Not seen running: read from source only.

### Batched mesh with LOD (https://github.com/mrdoob/three.js)
- Sector: cities, data
- Idea: half a million objects with levels of detail
- Techniques: instanced-grid, glb-model
- Built with: Three.js BatchedMesh with a BVH
- Speed: one draw call, sorted and culled
- Phone: fewer instances
- Arabic: no dependency
- Use for: map and city sites
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_batch_lod_bvh.html, licence MIT, code can be adapted with
  credit
- Key code idea: Batch different geometries into one mesh, cull by BVH and pick
  levels by screen error.

### Batched mesh (https://github.com/mrdoob/three.js)
- Sector: data
- Idea: many different shapes in one draw call
- Techniques: instanced-grid
- Built with: Three.js BatchedMesh
- Speed: radix sort for transparency
- Phone: fewer
- Arabic: no dependency
- Use for: varied object fields
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_mesh_batch.html, licence MIT, code can be adapted with credit
- Key code idea: Reserve vertex and index space, add geometries, then set a
  matrix per instance.

### Stencil-clipped solid (https://github.com/mrdoob/three.js)
- Sector: engineering, product
- Idea: cut a model open and see a solid cross-section
- Techniques: configurator, mask-reveal
- Built with: Three.js clip planes with stencil
- Speed: extra stencil passes
- Phone: unchanged
- Arabic: no dependency
- Use for: cutaways
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_clipping_stencil.html, licence MIT, code can be adapted with
  credit
- Key code idea: Count back and front faces in the stencil buffer to draw a cap
  where the cut passes through solid.

### Lottie as a texture (https://github.com/mrdoob/three.js)
- Sector: app, product
- Idea: a vector animation on a 3D surface
- Techniques: lottie, 3d-hero
- Built with: Three.js canvas texture from lottie-web
- Speed: redraws a canvas each frame; keep it small
- Phone: a still image
- Arabic: outline Arabic text in lottie from a browser-shaped source and set
  the same words as real text on the page
- Use for: app promos
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_texture_lottie.html, licence MIT, code can be adapted
  with credit
- Key code idea: Play the animation into a canvas and mark the texture for an
  update each frame.

### GPU flocking (https://github.com/mrdoob/three.js)
- Sector: nature, tech
- Idea: a flock reacts to the pointer
- Techniques: particles, physics
- Built with: Three.js GPUComputationRenderer
- Speed: positions and velocities live in textures; thousands run at 60 fps
- Phone: a third of the count
- Arabic: no dependency
- Use for: living-background heroes
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_gpgpu_birds.html, licence MIT, code can be adapted with credit
- Key code idea: Store position and velocity in float textures and update them
  with fragment shaders each frame.

### GPU debris field (https://github.com/mrdoob/three.js)
- Sector: space
- Idea: orbiting debris with gravity from a core
- Techniques: particles, physics
- Built with: Three.js GPUComputationRenderer
- Speed: texture size sets the count
- Phone: smaller texture
- Arabic: no dependency
- Use for: space and science
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_gpgpu_protoplanet.html, licence MIT, code can be adapted with
  credit
- Key code idea: Integrate gravity in a compute texture and read it in the
  vertex shader of a points object.

### Volume cloud (https://github.com/mrdoob/three.js)
- Sector: weather, travel
- Idea: a soft cloud rendered by ray marching a 3D texture
- Techniques: shader-background
- Built with: Three.js 3D data texture, ray-march shader
- Speed: a generated 3D texture; fill rate bound
- Phone: fewer steps
- Arabic: no dependency
- Use for: sky scenes
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_volume_cloud.html, licence MIT, code can be adapted with credit
- Key code idea: Fill a three-dimensional red texture with noise and march a ray
  through it, adding density per step.

### Material patch hook (https://github.com/mrdoob/three.js)
- Sector: any
- Idea: keep standard lighting and add a custom vertex effect
- Techniques: shader-background
- Built with: Three.js onBeforeCompile
- Speed: no new material class
- Phone: unchanged
- Arabic: no dependency
- Use for: custom effects on lit models
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_modified.html, licence MIT, code can be adapted with
  credit
- Key code idea: Insert your own lines into the stock shader source so lighting
  and shadows still work.

### GPU picking (https://github.com/mrdoob/three.js)
- Sector: configurator
- Idea: pick one of thousands of objects with one pixel read
- Techniques: configurator, instanced-grid
- Built with: Three.js render target picking
- Speed: render ids to a one-pixel target
- Phone: tap to pick
- Arabic: no dependency
- Use for: dense scenes
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_interactive_cubes_gpu.html, licence MIT, code can be adapted
  with credit
- Key code idea: Draw each object with an id colour into a tiny target at the
  pointer, then read that pixel.

### Fluid billboards (https://github.com/mrdoob/three.js)
- Sector: tech
- Idea: instanced camera-facing discs with per-instance colour
- Techniques: particles, instanced-grid
- Built with: Three.js instanced buffer geometry
- Speed: one draw call; per-instance attributes
- Phone: fewer
- Arabic: no dependency
- Use for: ambient backgrounds
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_buffergeometry_instancing_billboards.html, licence MIT, code
  can be adapted with credit
- Key code idea: Store offset, colour and rotation as instanced attributes and
  expand a quad in the vertex shader.
