# Open source: Three.js official examples (part 3)

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Written from the source of the examples in mrdoob/three.js, whose
licence file is MIT, so code can be adapted with credit (some example
models and textures carry their own licences, which must be checked
before reuse). Each entry is one example read for the technique it
shows and how it ships. Not seen running: read from source only.

### Displacement and normal maps (https://github.com/mrdoob/three.js)
- Sector: gaming, art
- Idea: detail from maps on a low-poly head
- Techniques: glb-model
- Built with: Three.js standard material with maps
- Speed: maps replace polygons; keep maps compressed
- Phone: drop displacement, keep normals
- Arabic: no dependency
- Use for: character reveals
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_displacementmap.html, licence MIT, code can be
  adapted with credit
- Key code idea: Use normal for fine lighting and displacement for large shape,
  on a mesh with enough vertices.

### Fast subsurface scattering (https://github.com/mrdoob/three.js)
- Sector: beauty, medical
- Idea: light glows through a thin object like skin or wax
- Techniques: shader-background, glb-model
- Built with: Three.js custom shader
- Speed: thickness map plus shader; one pass
- Phone: unchanged
- Arabic: no dependency
- Use for: cosmetics, candles
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_subsurface_scattering.html, licence MIT, code can be
  adapted with credit
- Key code idea: Add a back-lit term driven by a thickness map to a Blinn-Phong
  shader instead of real scattering.

### Clearcoat paint (https://github.com/mrdoob/three.js)
- Sector: automotive
- Idea: metallic flakes under a glossy lacquer
- Techniques: product-turntable
- Built with: Three.js physical material, flakes texture
- Speed: a generated texture, so no download
- Phone: unchanged
- Arabic: no dependency
- Use for: cars, bikes, gadgets
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_physical_clearcoat.html, licence MIT, code can be
  adapted with credit
- Key code idea: Set clearcoat to one and give the base layer a procedural flake
  normal map.

### Car materials (https://github.com/mrdoob/three.js)
- Sector: automotive
- Idea: body colour, glass, wheels and details switch live
- Techniques: configurator, product-turntable, glb-model
- Built with: Three.js glTF with Draco, HDR environment
- Speed: Draco model and a single HDR
- Phone: half texture sizes
- Arabic: swatches mirror
- Use for: car and bike configurators
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_car.html, licence MIT, code can be adapted with
  credit
- Key code idea: Find meshes by name in the loaded model and change their
  material colours from the UI.

### Contact shadow rig (https://github.com/mrdoob/three.js)
- Sector: product
- Idea: a cheap shadow under a bouncing object
- Techniques: product-turntable, minimal
- Built with: Three.js depth material and blur passes
- Speed: small render targets; cheap
- Phone: ideal for phones
- Arabic: no dependency
- Use for: any floating product
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_shadow_contact.html, licence MIT, code can be adapted with
  credit
- Key code idea: Render depth from below into a target, blur horizontally then
  vertically, and show it on a plane.

### Rectangle area lights (https://github.com/mrdoob/three.js)
- Sector: product, interiors
- Idea: soft box lighting like a photo studio
- Techniques: product-turntable
- Built with: Three.js RectAreaLight
- Speed: no shadows; area lights cost shading time
- Phone: use a baked light card map
- Arabic: no dependency
- Use for: studio looks
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_lights_rectarealight.html, licence MIT, code can be adapted
  with credit
- Key code idea: Use rectangular lights with uniform data loaded once, which
  shade physical materials with soft highlights.

### Lens flare (https://github.com/mrdoob/three.js)
- Sector: film, automotive
- Idea: flares that follow a light source
- Techniques: shader-background
- Built with: Three.js Lensflare objects
- Speed: sprites with occlusion query
- Phone: skip
- Arabic: no dependency
- Use for: cinematic
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_lensflares.html, licence MIT, code can be adapted with credit
- Key code idea: Draw flare elements as sprites on a line through the light and
  screen centre, hidden when the light is occluded.

### Decal splatter (https://github.com/mrdoob/three.js)
- Sector: game-like, art
- Idea: click to leave paint marks that follow the model surface
- Techniques: game-like, glb-model
- Built with: Three.js DecalGeometry, Raycaster
- Speed: cuts geometry per click; cap the number
- Phone: tap to splat
- Arabic: no dependency
- Use for: playful brand pages
- Source: https://github.com/mrdoob/three.js, file examples/webgl_decals.html,
  licence MIT, code can be adapted with credit
- Key code idea: Ray cast from the pointer, then clip the mesh against a box at
  the hit to make a new surface-hugging mesh.

### Marching cubes (https://github.com/mrdoob/three.js)
- Sector: wellness, science
- Idea: blobs that merge like liquid
- Techniques: physics, shader-background
- Built with: Three.js MarchingCubes, toon shaders
- Speed: CPU surface extraction; keep resolution at 28 to 40
- Phone: smaller grid
- Arabic: no dependency
- Use for: abstract heroes
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_marchingcubes.html, licence MIT, code can be adapted with
  credit
- Key code idea: Add ball strengths to a field and extract the surface at a
  threshold.

### Instanced text along a curve (https://github.com/mrdoob/three.js)
- Sector: studio
- Idea: many copies of a word flow along a path
- Techniques: kinetic-type, camera-path
- Built with: Three.js InstancedFlow, TextGeometry
- Speed: one draw call; font file is the cost
- Phone: fewer copies
- Arabic: TextGeometry does not shape Arabic; use real HTML text, or a
  canvas the browser draws with the same words as real text
- Use for: type-led art
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_modifier_curve_instanced.html, licence MIT, code can be adapted
  with credit
- Key code idea: Bend instanced geometry along a curve by writing the path into
  a data texture the vertex shader reads.

### Many canvases from one (https://github.com/mrdoob/three.js)
- Sector: portfolio, catalogue
- Idea: several 3D thumbnails inside normal page flow
- Techniques: webgl-image, scroll-scrub
- Built with: Three.js scissor views, one renderer
- Speed: one context; render only what is on screen
- Phone: limit views
- Arabic: layout mirrors with HTML
- Use for: catalogues, case studies
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_multiple_elements.html, licence MIT, code can be adapted with
  credit
- Key code idea: Keep one fixed canvas moved with the scroll and render each
  element scene into its screen rectangle with a scissor test.

### Multiple views (https://github.com/mrdoob/three.js)
- Sector: configurator, architecture
- Idea: several cameras on one scene in split panes
- Techniques: configurator
- Built with: Three.js viewport and scissor
- Speed: each pane costs a full render
- Phone: one pane
- Arabic: panes mirror
- Use for: architecture, CAD previews
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_multiple_views.html, licence MIT, code can be adapted with
  credit
- Key code idea: Set viewport and scissor per pane and render with a
  pane-specific camera.

### Tone mapping options (https://github.com/mrdoob/three.js)
- Sector: product
- Idea: compare ACES, Neutral and other curves on a model
- Techniques: product-turntable, glb-model
- Built with: Three.js renderer tone mapping
- Speed: free
- Phone: unchanged
- Arabic: no dependency
- Use for: colour-critical products
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_tonemapping.html, licence MIT, code can be adapted with credit
- Key code idea: Use the Neutral curve when brand colours must stay true; ACES
  for a filmic look.

### ASCII render (https://github.com/mrdoob/three.js)
- Sector: developer, art
- Idea: the 3D scene is drawn as text characters
- Techniques: shader-background, minimal
- Built with: Three.js AsciiEffect
- Speed: reads pixels to DOM text; keep it small
- Phone: lower resolution
- Arabic: Latin characters only, so it suits English panels
- Use for: developer brands
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_effects_ascii.html, licence MIT, code can be adapted with
  credit
- Key code idea: Render small, map brightness to a character ramp, and print the
  rows as text.

### Fat lines (https://github.com/mrdoob/three.js)
- Sector: data, maps
- Idea: thick lines with real width on all browsers
- Techniques: svg-draw, camera-path
- Built with: Three.js Line2, LineMaterial
- Speed: wide lines are triangles; fine for hundreds
- Phone: unchanged
- Arabic: no dependency
- Use for: routes, flight paths
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_lines_fat.html, licence MIT, code can be adapted with credit
- Key code idea: Expand each segment into a screen-space quad so line width is
  in pixels.

### Progressive glTF loading (https://github.com/mrdoob/three.js)
- Sector: product, heritage
- Idea: a low-detail model appears first, the full one streams in
- Techniques: glb-model, preloader
- Built with: Three.js glTF loader with a progressive plugin
- Speed: the best first-paint tactic for big models
- Phone: cap the top level on phones
- Arabic: no dependency
- Use for: detailed hero models
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_loader_gltf_progressive_lod.html, licence MIT, code can be
  adapted with credit
- Key code idea: Ship small versions of meshes and textures first, and swap in
  larger ones as the camera nears or time passes.

### Level of detail (https://github.com/mrdoob/three.js)
- Sector: games, maps
- Idea: meshes swap for simpler ones with distance
- Techniques: glb-model
- Built with: Three.js LOD
- Speed: less geometry far away
- Phone: start one level lower
- Arabic: no dependency
- Use for: large scenes
- Source: https://github.com/mrdoob/three.js, file examples/webgl_lod.html,
  licence MIT, code can be adapted with credit
- Key code idea: Add several meshes with a distance each; the renderer picks one
  per frame.
