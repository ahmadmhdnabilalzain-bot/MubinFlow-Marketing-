# Open source: Three.js official examples (part 2)

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Written from the source of the examples in mrdoob/three.js, whose
licence file is MIT, so code can be adapted with credit (some example
models and textures carry their own licences, which must be checked
before reuse). Each entry is one example read for the technique it
shows and how it ships. Not seen running: read from source only.

### Pixelation pass (https://github.com/mrdoob/three.js)
- Sector: gaming, retro
- Idea: the scene is rendered chunky, with single-pixel outlines
- Techniques: shader-background, game-like
- Built with: Three.js RenderPixelatedPass
- Speed: renders at lower resolution, so it is cheaper
- Phone: faster than normal
- Arabic: no dependency
- Use for: retro games, indie brands
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_pixel.html, licence MIT, code can be adapted
  with credit
- Key code idea: Render at a fraction of the size with nearest sampling, and
  detect depth and normal edges for outlines.

### Screen-space ambient occlusion (https://github.com/mrdoob/three.js)
- Sector: architecture, product
- Idea: soft contact darkening in corners
- Techniques: shader-background, minimal
- Built with: Three.js SSAOPass
- Speed: depth and normal buffers plus a blur; costly
- Phone: bake occlusion into textures instead
- Arabic: no dependency
- Use for: interiors, furniture
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_ssao.html, licence MIT, code can be adapted with
  credit
- Key code idea: Sample points around each pixel in view space, compare depths,
  and darken where neighbours are in front.

### Outline selection (https://github.com/mrdoob/three.js)
- Sector: configurator
- Idea: a hovered part glows with an outline
- Techniques: configurator, hover-reveal
- Built with: Three.js OutlinePass, FXAA
- Speed: extra mask render per selection; limit to one object
- Phone: tap to select
- Arabic: no dependency
- Use for: configurators, tours
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_outline.html, licence MIT, code can be adapted
  with credit
- Key code idea: Render the selected object to a mask, edge-detect it, and blend
  a pulsing colour over the scene.

### Scene masking (https://github.com/mrdoob/three.js)
- Sector: studio
- Idea: two scenes live inside shapes of each other
- Techniques: mask-reveal, 3d-hero
- Built with: Three.js MaskPass, effect composer
- Speed: stencil passes; moderate
- Phone: unchanged
- Arabic: mirror the mask shapes
- Use for: split-concept pages
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_masking.html, licence MIT, code can be adapted
  with credit
- Key code idea: Use a stencil mask for each scene and clear it between, so the
  output shows one scene inside each shape.

### Sobel edge look (https://github.com/mrdoob/three.js)
- Sector: art, tech
- Idea: the scene turned into drawn edges
- Techniques: shader-background
- Built with: Three.js Sobel operator shader
- Speed: one pass over a greyscale copy
- Phone: unchanged
- Arabic: no dependency
- Use for: technical and sketch looks
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_sobel.html, licence MIT, code can be adapted
  with credit
- Key code idea: Convert to luminance, then compute gradients with a
  three-by-three kernel and show their size.

### 3D LUT colour grading (https://github.com/mrdoob/three.js)
- Sector: film, product
- Idea: brand-coloured grading from a lookup table
- Techniques: shader-background, glb-model
- Built with: Three.js LUTPass with cube, 3dl and image loaders
- Speed: a small 3D texture; one pass
- Phone: cheap; use it on phones too
- Arabic: no dependency
- Use for: any film-look hero
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_3dlut.html, licence MIT, code can be adapted
  with credit
- Key code idea: Map each rendered colour through a 3D lookup texture; swap the
  file to change the grade.

### Render transition between scenes (https://github.com/mrdoob/three.js)
- Sector: storytelling
- Idea: one 3D scene wipes into another by a pattern
- Techniques: page-transition, 3d-hero
- Built with: Three.js RenderTransitionPass
- Speed: both scenes render during the move; pause one at the end
- Phone: skip, cut
- Arabic: wipe direction mirrors
- Use for: chapter changes in 3D stories
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_postprocessing_transition.html, licence MIT, code can be
  adapted with credit
- Key code idea: Render two scenes to targets and mix them in a shader driven by
  a progress number and a mask texture.

### Fragment shader canvas (https://github.com/mrdoob/three.js)
- Sector: studio
- Idea: a full-screen shader pattern as the background
- Techniques: shader-background, minimal
- Built with: Three.js ShaderMaterial on a plane
- Speed: no assets; cost is shader maths
- Phone: render at lower resolution
- Arabic: no dependency
- Use for: abstract heroes
- Source: https://github.com/mrdoob/three.js, file examples/webgl_shader.html,
  licence MIT, code can be adapted with credit
- Key code idea: A quad with uniforms for time and resolution and one fragment
  function is enough for a whole background.

### Lava shader with bloom (https://github.com/mrdoob/three.js)
- Sector: energy, gaming
- Idea: a flowing lava texture on a model with bloom
- Techniques: shader-background
- Built with: Three.js ShaderMaterial, bloom
- Speed: noise textures small; bloom at half size
- Phone: drop bloom
- Arabic: no dependency
- Use for: energy, spicy food
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_shader_lava.html, licence MIT, code can be adapted with credit
- Key code idea: Scroll two noise textures at different speeds and use one to
  warp the other, then colour by brightness.

### Ocean and sky (https://github.com/mrdoob/three.js)
- Sector: travel, yachts, hospitality
- Idea: a procedural sea under a physical sky
- Techniques: shader-background, 3d-hero
- Built with: Three.js Water and Sky objects
- Speed: one normal-map texture, no models
- Phone: lower mesh detail
- Arabic: no dependency
- Use for: marine, resorts, travel
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_shaders_ocean.html, licence MIT, code can be adapted with
  credit
- Key code idea: Use a reflective water plane with a scrolling normal map and
  tint it by the sky; the sky shader computes sun scatter from a few numbers.

### Physical sky (https://github.com/mrdoob/three.js)
- Sector: travel, architecture
- Idea: a time-of-day sky with a sun disc
- Techniques: shader-background, 3d-hero
- Built with: Three.js Sky object, cube camera
- Speed: no textures; the sky is maths
- Phone: static cube map
- Arabic: no dependency
- Use for: real estate, outdoor
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_shaders_sky.html, licence MIT, code can be adapted with credit
- Key code idea: Drive the sky from turbidity, Rayleigh and sun elevation, and
  bake it once into a cube map for reflections.

### Refractor water (https://github.com/mrdoob/three.js)
- Sector: wellness, hospitality
- Idea: a pool surface that bends what is under it
- Techniques: glass-refraction
- Built with: Three.js Refractor
- Speed: extra scene render; use low resolution
- Phone: static image
- Arabic: no dependency
- Use for: spas, pools, drinks
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_refraction.html, licence MIT, code can be adapted with credit
- Key code idea: Render the scene from a refracted camera into a texture and
  distort it by a scrolling normal map.

### Planar mirror (https://github.com/mrdoob/three.js)
- Sector: fashion, real estate
- Idea: a real mirror that shows the scene
- Techniques: glass-refraction
- Built with: Three.js Reflector
- Speed: one extra render of the scene
- Phone: cut mirror resolution
- Arabic: no dependency
- Use for: showrooms
- Source: https://github.com/mrdoob/three.js, file examples/webgl_mirror.html,
  licence MIT, code can be adapted with credit
- Key code idea: Render from a camera mirrored in the plane and use the result
  as the mirror texture.

### Portals between rooms (https://github.com/mrdoob/three.js)
- Sector: real estate, travel
- Idea: two doorways that show the other room live
- Techniques: camera-path, mask-reveal
- Built with: Three.js render targets, camera utilities
- Speed: two small 256 targets; cheap
- Phone: unchanged
- Arabic: no dependency
- Use for: tours, hotels
- Source: https://github.com/mrdoob/three.js, file examples/webgl_portal.html,
  licence MIT, code can be adapted with credit
- Key code idea: Place a virtual camera behind each door, aim its frustum
  through the frame, and show its render on the other door.

### Cube-map refraction (https://github.com/mrdoob/three.js)
- Sector: sculpture, gifts
- Idea: a scanned figure looks like glass
- Techniques: glass-refraction, glb-model
- Built with: Three.js cube texture with refraction mapping
- Speed: one cube map and a mesh; no extra render pass
- Phone: a cheap fake of real glass
- Arabic: no dependency
- Use for: gifts, art
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_cubemap_refraction.html, licence MIT, code can be
  adapted with credit
- Key code idea: Use a refraction mapping on an environment cube texture, so the
  glass look costs no extra pass.

### Ground-projected environment (https://github.com/mrdoob/three.js)
- Sector: automotive
- Idea: a car sits on the ground of an HDR scene
- Techniques: product-turntable, glb-model
- Built with: Three.js GroundedSkybox, Draco, HDR
- Speed: one HDR; model with Draco
- Phone: a smaller HDR
- Arabic: no dependency
- Use for: cars, bikes, outdoor gear
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_envmaps_groundprojected.html, licence MIT, code can
  be adapted with credit
- Key code idea: Project the sky image onto a dome that flattens to a floor, so
  a model stands on the image ground.

### Matcap materials (https://github.com/mrdoob/three.js)
- Sector: sculpture, studio
- Idea: a baked sphere image fakes the whole lighting
- Techniques: glb-model, minimal
- Built with: Three.js MeshMatcapMaterial
- Speed: a single small image, no lights; the cheapest good-looking shading
- Phone: the best phone option
- Arabic: no dependency
- Use for: sculptural, toy and clay looks
- Source: https://github.com/mrdoob/three.js, file
  examples/webgl_materials_matcap.html, licence MIT, code can be adapted with
  credit
- Key code idea: Look up colour from an image by the view-space normal, so
  shading is a texture fetch.
