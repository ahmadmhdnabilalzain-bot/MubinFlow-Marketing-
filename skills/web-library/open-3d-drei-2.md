# Open source: pmndrs drei building blocks (React Three Fiber) (part 2)

Our version of anything studied here uses a real or generated picture,
film or model, or a plain ground: code draws no background, liquid,
smoke, sky, land or particle field (5bc).

Written from the source of pmndrs/drei, whose licence file is MIT, so
code can be adapted with credit. Each entry is one component read for
the technique it uses. drei needs React; a vanilla port of several
pieces exists in pmndrs/drei-vanilla (also MIT, not on the install
allowlist: adapt its code). Not seen running: read from source only.

### Gaussian splat scenes (https://github.com/pmndrs/drei)
- Sector: real estate, culture
- Idea: a photographed place shown as a cloud of coloured splats
- Techniques: camera-path, glb-model
- Built with: React Three Fiber, drei
- Speed: the splat file is large; sort in a worker and stream it
- Phone: a trimmed splat or a looping video
- Arabic: no dependency
- Use for: property and heritage tours
- Source: https://github.com/pmndrs/drei, file src/core/Splat.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Each point is a camera-facing oval with a covariance; the
  points are depth-sorted so alpha blends front to back; adapted from public
  splat viewers.

### Mask-based reveals (https://github.com/pmndrs/drei)
- Sector: studio, product
- Idea: a shape cuts a hole in the scene to reveal another layer
- Techniques: mask-reveal, 3d-hero
- Built with: React Three Fiber, drei
- Speed: stencil buffer test only
- Phone: unchanged
- Arabic: mirror the mask shape
- Use for: before and after, layered stories
- Source: https://github.com/pmndrs/drei, file src/core/Mask.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Write masks into the stencil buffer by id, then render other
  objects with a stencil test against that id so they only show inside.

### Fisheye lens view (https://github.com/pmndrs/drei)
- Sector: sport, music, studio
- Idea: the scene bulges through a fisheye lens
- Techniques: shader-background, glass-refraction
- Built with: React Three Fiber, drei
- Speed: six cube-face renders per frame, so use a small cube resolution
- Phone: resolution 512 or skip
- Arabic: no dependency
- Use for: action sport, music videos
- Source: https://github.com/pmndrs/drei, file src/core/Fisheye.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Film the scene with a cube camera into an environment map of a
  sphere, and look at the sphere with a fixed orthographic camera.

### Outline edges (https://github.com/pmndrs/drei)
- Sector: kids, games, editorial
- Idea: a hand-drawn thick outline around a model
- Techniques: minimal, game-like
- Built with: React Three Fiber, drei
- Speed: one extra back-face mesh; very cheap
- Phone: unchanged
- Arabic: no dependency
- Use for: playful brands
- Source: https://github.com/pmndrs/drei, file src/core/Outlines.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Duplicate the mesh as a slightly pushed-out back-face in a flat
  colour, with a crease angle to avoid gaps at hard edges.

### Lightformers and env studio (https://github.com/pmndrs/drei)
- Sector: product
- Idea: rectangular light cards inside an environment make studio reflections
- Techniques: product-turntable, glass-refraction
- Built with: React Three Fiber, drei
- Speed: one cube render of the cards; no HDR download
- Phone: cheap; keep this over a heavy HDR
- Arabic: no dependency
- Use for: any hero product
- Source: https://github.com/pmndrs/drei, file src/core/Lightformer.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Build the reflection environment from emissive planes you place
  like photographer softboxes, so no big image file is downloaded.

### Render into a texture (https://github.com/pmndrs/drei)
- Sector: product, studio
- Idea: a whole 3D scene plays on a screen or label of another object
- Techniques: webgl-image, 3d-hero
- Built with: React Three Fiber, drei
- Speed: set a frame count of 1 for static content; samples and depth optional
- Phone: smaller texture
- Arabic: no dependency
- Use for: device screens, TVs, in-world signs
- Source: https://github.com/pmndrs/drei, file src/core/RenderTexture.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Render a nested scene into an offscreen target and use its
  texture as a map; give it a frame count to stop when static.

### Studio stage preset (https://github.com/pmndrs/drei)
- Sector: product
- Idea: one wrapper gives light, shadow and centring in a studio feel
- Techniques: product-turntable, minimal
- Built with: React Three Fiber, drei
- Speed: a preset of known-cheap pieces
- Phone: use contact shadows, not accumulative
- Arabic: no dependency
- Use for: quick product pages
- Source: https://github.com/pmndrs/drei, file src/core/Stage.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Bundle a named light rig, a shadow style, a preset environment
  and auto-fit of the model, so a model drops in looking lit.

### Camera fit on click (https://github.com/pmndrs/drei)
- Sector: configurator, real estate
- Idea: the camera glides to frame the clicked part
- Techniques: camera-path, configurator
- Built with: React Three Fiber, drei
- Speed: damped camera animation only
- Phone: bigger tap targets
- Arabic: no dependency
- Use for: configurators, tours
- Source: https://github.com/pmndrs/drei, file src/core/Bounds.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Compute a bounding box, transform its corners to camera space,
  then damp the camera position and zoom to fit it with a margin.

### Camera on a curve (https://github.com/pmndrs/drei)
- Sector: storytelling, real estate
- Idea: the camera travels along a spline through the scene
- Techniques: camera-path, scroll-scrub
- Built with: React Three Fiber, drei
- Speed: curves only
- Phone: unchanged; drive by scroll
- Arabic: reverse the path progress for right-to-left
- Use for: story and tour sites
- Source: https://github.com/pmndrs/drei, file src/core/MotionPathControls.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Pass curves, give the target a position between 0 and 1 by
  scroll, optionally look at a second object, and damp so the move eases.

### Adaptive performance (https://github.com/pmndrs/drei)
- Sector: any 3D site
- Idea: quality moves up or down as the frame rate shows
- Techniques: configurator
- Built with: React Three Fiber, drei
- Speed: the rule that keeps the first minute smooth: sample fps and step a
  factor between 0 and 1
- Phone: the main phone safeguard
- Arabic: no dependency
- Use for: every WebGL page
- Source: https://github.com/pmndrs/drei, file src/core/PerformanceMonitor.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Average frame rates over rounds, compare with bounds based on
  the device refresh rate, then move a quality factor up or down and call
  fall-back after too many flips.

### Adaptive pixel ratio (https://github.com/pmndrs/drei)
- Sector: any 3D site
- Idea: resolution drops while the camera moves and returns when still
- Techniques: scroll-scrub
- Built with: React Three Fiber, drei
- Speed: quick win for fill-rate-bound scenes
- Phone: on by default for phones
- Arabic: no dependency
- Use for: every WebGL page
- Source: https://github.com/pmndrs/drei, file src/core/AdaptiveDpr.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Lower the renderer pixel ratio while regress is active, restore
  the original on unmount.

### Preload shaders (https://github.com/pmndrs/drei)
- Sector: any 3D site
- Idea: hidden objects are compiled before the visitor sees them
- Techniques: preloader
- Built with: React Three Fiber, drei
- Speed: avoids stutter when something first appears
- Phone: avoid preloading large hidden scenes
- Arabic: no dependency
- Use for: story sites with hidden scenes
- Source: https://github.com/pmndrs/drei, file src/core/Preload.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Make every invisible object visible for one compile, render
  with a cube camera, then flip them back.

### Instances with events (https://github.com/pmndrs/drei)
- Sector: catalogue, data
- Idea: thousands of repeated meshes where each one reacts to the pointer
- Techniques: instanced-grid, hover-reveal
- Built with: React Three Fiber, drei
- Speed: one draw call; per-instance raycast against the instance matrices
- Phone: fewer instances; touch uses taps
- Arabic: no dependency
- Use for: data walls, product grids
- Source: https://github.com/pmndrs/drei, file src/core/Instances.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Give each virtual instance a bounds and its own matrix so the
  pointer ray tests each instance inside the one InstancedMesh.

### Pointer trail texture (https://github.com/pmndrs/drei)
- Sector: studio, music
- Idea: a fading smear of where the pointer has been, used to drive effects
- Techniques: cursor-trail, image-distortion
- Built with: React Three Fiber, drei
- Speed: a small 2D canvas as texture, 256 square
- Phone: use touch moves; shorter age
- Arabic: no dependency
- Use for: image hover effects, fluid backgrounds
- Source: https://github.com/pmndrs/drei, file src/core/TrailTexture.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Draw pointer points into a small canvas that fades by age and
  force; feed the canvas as a displacement texture into any shader.

### Sprite sheet animation (https://github.com/pmndrs/drei)
- Sector: games, mascots
- Idea: a flip-book sprite plays inside 3D
- Techniques: scroll-sequence, game-like
- Built with: React Three Fiber, drei
- Speed: one atlas texture; named animations from a JSON
- Phone: unchanged
- Arabic: no dependency
- Use for: mascots, explainers
- Source: https://github.com/pmndrs/drei, file src/core/SpriteAnimator.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Step a texture offset over a grid or JSON frame list at a set
  frames per second, with named loops.

### Visibility-aware rendering (https://github.com/pmndrs/drei)
- Sector: any 3D site
- Idea: an object knows whether the camera sees it
- Techniques: scroll-scrub
- Built with: React Three Fiber, drei
- Speed: lets you pause costly work off-screen
- Phone: critical on phones
- Arabic: no dependency
- Use for: long pages with many scenes
- Source: https://github.com/pmndrs/drei, file src/core/useIntersect.tsx,
  licence MIT, code can be adapted with credit
- Key code idea: Use the frustum check three already runs to flip a state flag
  only when visibility changes.

### HUD overlay scene (https://github.com/pmndrs/drei)
- Sector: game-like, product
- Idea: a second scene with its own camera draws over the main one
- Techniques: configurator, game-like
- Built with: React Three Fiber, drei
- Speed: second pass; keep it simple
- Phone: unchanged
- Arabic: mirror the HUD placement
- Use for: configurator tools, gauges
- Source: https://github.com/pmndrs/drei, file src/core/Hud.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Render the main scene, turn off clearing, then render the HUD
  scene with its own camera on top.
