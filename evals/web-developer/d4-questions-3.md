# Depth questions (D4, third set): web-developer

All from files read in the session; selection questions give a brief.

### Q45 [Expert]
A phone-tier scene is over the frame budget. Which effect goes first, and what
  replaces it?

Expected: Depth of field or screen-space passes go first; a baked glow in the
  texture replaces bloom cost; adaptive resolution lowers render size before
  frame rate falls.
File: library/w1/3d-post-and-budgets.md

### Q46 [Expert] [Selection]
A hero bottle needs a premium look on phones and laptops. Which post effects?

Expected: Bloom and tone mapping only on the hero, adaptive resolution always;
  no DoF on phones; baked glow as the phone fallback.
File: library/w1/3d-post-and-budgets.md

### Q47 [Selection]
Eight shelf items repeat one shape. Instancing?

Expected: No: ten objects or fewer saves nothing and adds code; instancing
  pays for dozens or more.
File: library/w1/3d-post-and-budgets.md

### Q48 [Expert]
When do you patch a standard material instead of writing a ShaderMaterial?

Expected: When the effect must stay lit and shadowed (a reveal or dissolve);
  ShaderMaterial loses the lighting you already pay for and suits unlit glow
  or backgrounds.
File: library/w1/3d-shaders-glsl-tsl.md

### Q49 [Expert] [Selection]
A page's only 3D is a turntable. Add a shader?

Expected: No: a baked animation or video says it already; a shader adds cost
  with no gain.
File: library/w1/3d-shaders-glsl-tsl.md

### Q50 [Selection]
Team wants one shader source for WebGPU and WebGL. Choice and risk?

Expected: TSL; risk is older browsers, so keep a GLSL patch or poster fallback
  for them.
File: library/w1/3d-shaders-glsl-tsl.md

### Q51 [Expert]
A shop does made-to-order work with no fixed options. Configurator?

Expected: No: a gallery plus enquiry form; a configurator would promise what
  the shop cannot deliver.
File: library/w1/3d-configurator-site.md

### Q52 [Expert] [Selection]
Fixed angles and five options versus 90 options with a free camera: which
  route each?

Expected: Images for the first; real-time with stills on phones for the
  second.
File: library/w1/3d-configurator-site.md

### Q53 [Selection]
A dealer's stock changes daily. Configurator or photographs?

Expected: Photographs of stock; the option list is not fixed.
File: library/w1/3d-configurator-site.md

### Q54 [Expert]
A 60-item menu asks for a 3D menu. What do you build?

Expected: A list with a viewer for hero dishes; 3D for all 60 multiplies cost
  and weight.
File: library/w1/3d-menu-site.md

### Q55 [Expert] [Selection]
A cafe's drinks all look alike. 3D or photos?

Expected: Photo menu with a short loop; turning the dish shows nothing a photo
  hides.
File: library/w1/3d-menu-site.md

### Q56 [Selection]
Dish needs motion, not choice, on weak phones. Option?

Expected: Turntable video: cheaper than a live model and plays everywhere.
File: library/w1/3d-menu-site.md

### Q57 [Expert]
Why not ease a scroll-scrubbed move?

Expected: Easing a scrub fights the visitor's hand; scrubs stay linear.
File: library/w2/timing-easing.md

### Q58 [Expert] [Selection]
A bottom sheet and a pricing button both need motion. Which gets a spring?

Expected: The sheet; springs on buttons or text wobble meaning. Button: ease-
  out 150 to 300 ms.
File: library/w2/timing-easing.md

### Q59 [Selection]
A hero entrance of 800 ms on a booking form page?

Expected: No: long entrances only on a brand hero, never forms or pricing.
File: library/w2/timing-easing.md

### Q60 [Expert]
Maximum frame count for a canvas sequence, and what if the visitor must rotate
  by hand?

Expected: 60 frames or fewer; hand rotation needs live 3D.
File: library/w2/scroll-sequence.md

### Q61 [Expert] [Selection]
A long product film under scroll. Sequence or scrubbed video?

Expected: Scrubbed video for a long film; the sequence suits short paced
  moves.
File: library/w2/scroll-sequence.md

### Q62 [Selection]
Phones with a tight image budget. Fallback?

Expected: Poster plus looped video.
File: library/w2/scroll-sequence.md

### Q63 [Expert]
When do you move from plain three.js to React Three Fiber?

Expected: When price, basket or language state drives the scene; one canvas
  with no shared state stays plain.
File: library/w1/3d-three-core.md

### Q64 [Expert] [Selection]
A menu of many dishes wants transmission glass. Yes?

Expected: No: one hero on a laptop tier only, never many dishes or phones.
File: library/w1/3d-three-core.md

### Q65 [Expert]
Real-time shadows on a phone tier?

Expected: Bake first; one real shadow map only on a laptop tier with a single
  object.
File: library/w1/3d-three-core.md

### Q66 [Expert]
Why must you call `scene.updateMatrixWorld()` before an early raycast?

Expected: World matrices are identity until the first render, so the ray finds
  nothing.
File: library/w1/3d-camera-and-picking.md

### Q67 [Selection]
A long reading page with a 3D hero. Scroll-owned camera?

Expected: Tie only the hero to the rail; the rest scrolls normally.
File: library/w1/3d-camera-and-picking.md

### Q68 [Selection]
A 268,000-triangle model with hover. Picking method?

Expected: BVH (three-mesh-bvh): about 3.8 ms a ray without, 0.05 ms with in
  the measured run; proxy meshes where parts are known.
File: library/w1/3d-camera-and-picking.md

