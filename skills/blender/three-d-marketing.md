# 3D for marketing

Verified: 2026-12-10 (Blender 5.3).

Read for: product shots, 3D type, packshots and turntables built in
Blender. Engine choice and cost are in render-engines-and-cost.md;
brand colour handling in colour-ocio-aces.md. A client's own product
is shown as it is: see [compliance](../compliance/SKILL.md).

Detail by topic: three-d-modelling.md, three-d-materials.md,
three-d-lighting-camera.md, three-d-animation-rigging.md,
three-d-geometry-nodes.md, three-d-simulations.md,
three-d-grease-pencil.md, three-d-arabic-text.md and
three-d-compositor-handoffs.md.

Fits: product shots, 3D type, packshots and turntables built in Blender.

Not for: engine choice and cost (render-engines-and-cost.md) or brand colour
handling (colour-ocio-aces.md); a client's own product is shown as it is.

## Product shot, step by step

1. **Get the truth**: dimensions, finish, colour values from the
   brand sheet, label artwork at 300 dpi or vector, a reference
   photo. Done when every material has a named reference.
2. **Set the model to real scale** in metres (supplied, scanned or
   generated, never built from shapes: 5bd); bevel hard edges a little
   (0.2 to 0.5 mm catches light); real products have no perfectly
   sharp edge. [judgment]
3. **Materials**: Principled BSDF; set roughness from the reference,
   not from taste. Glass: transmission with real thickness; a gem or
   thick glass can use dispersion (5.3) [S7].
4. **Light**: a large soft key (a softbox), a strip rim light on each
   edge, a white card fill; reflections are the shape of a glossy
   product, so light the reflections, not the object. Use a gradient
   world for gloss; HDRIs for realism of environment.
5. **Camera**: 85 to 135 mm equivalent for a hero; 50 mm for a
   lifestyle context; a low angle for stature. Focus plane on the
   label; aperture so the whole product is sharp unless the idea
   needs separation.
6. **View transform**: Khronos PBR Neutral for brand colour fidelity
   [S10]; AgX if highlights are intense and brand colour is not
   critical.
7. **Render**: Cycles for glass, gloss and liquid; EEVEE for matte
   and stylised work; 3 test frames, then the film.
8. **Check**: sample the brand colour on the render and compare to
   the sheet; read the label at 100% for legibility and correct
   spelling; compare the silhouette to the reference photo.

## Turntable and packshot animation

- A seamless loop: frame count = seconds x fps; the last frame is the
  frame before the first, not equal to it; a 360-degree turn over
  a whole number of frames. [judgment]
- Speed: a full turn in 8 to 12 seconds for a hero; faster turns
  look cheap. Use ease only at start and end of a non-looping move.
- Camera moves: slow push of 3 to 6% over 5 seconds adds life.
  Fast moves need motion blur (lens-and-finish-effects.md).
- Reveals: light sweeps across a surface (a moving key light) are
  cheaper and better than a spin.
- For a table of shots: 1 hero, 2 detail macros, 1 context and 1 end
  frame with the pack and logo is one cheap shape; each shot still
  comes from the script: whom it is for and what it must change.

## 3D type

- Text objects extrude and bevel; set the bevel above the
  rendering resolution's pixel size, so highlights show on edges.
- Fonts: confirm the licence allows embedding in film
  (compliance `licence-record.md` via the compliance pack).
- **Arabic**: Blender's 3D text does not join or order Arabic
  letters; it draws isolated forms left to right [S21][S22]. Never
  extrude Arabic typed into Blender; shape the lettering outside
  and bring in curves or a plate (arabic-and-uae.md).
- Material: the brand's own finish; avoid chrome type unless the
  brand is chrome; matte or satin is safer and more current.
  [judgment]
- Legibility: type must hold for 1 second at phone size; check
  at 360 px wide.

## Stylised and illustrated 3D

- Flat shading with rim light and subtle noise; keep the palette to
  the brand colours; use EEVEE.
- Cheap tells: default material, no bevels, default sky, hard
  perfect geometry, uniform lighting, a floating object with no
  contact shadow.

## Cost control

One Cycles hero frame at final size costs more than a stylised
10-second EEVEE clip. Build the scene once, render stills of the
hero frames first, approve, then animate. Cache the denoised plate.

## Failure modes

- Product too bright: exposure not set; white label clipping. Check
  with False Color [S10].
- Label unreadable: texture too small or aliased; use 4K label maps.
- Fireflies on gloss: clamp indirect, lower light bounces.
- Colour off-brand: wrong view transform or an RGB hue shift; use
  PBR Neutral and measure.
- Plastic look: roughness too even; add a subtle roughness map.

## Checks the agent can run

- Brand-colour delta on the label between render and sheet.
- Render time per frame within budget.
- Alpha cleanliness for packshots on transparent ground.
- Whether the render "feels real" is `viewer-or-check`.

## Choosing

Deepened 2026-12-14.

- A product that exists and has a model: build in 3D from the
  client's model; not a picture-based guess.
- A hero turn that must loop: a seamless turntable with the seam
  check (b4-playbook-product.md); not a spin that jumps at frame N.
- 3D type or a logo: extrude the client's vector (b4-playbook-
  logo.md); not a re-drawn logo.
- Stylised or illustrated 3D: toon shading or Grease Pencil
  (three-d-grease-pencil.md); not photoreal materials with outlines.
- Near alternative: photographed packshots with a motion move, when
  the budget is small and the product exists.
