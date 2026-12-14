# Questions: depth wave D20, part five

Additions of 2026-12-14 to the Blender pack (continues part four).
Types: expert (E), selection (S), factual (F).

### E121
(S) Matte pack, glass and a label?

Expected answer: Roughness 0.4 to 0.6, Metallic 0; Cycles with thickness and
Transmission Weight 1; a 4K label texture.
File: `three-d-materials.md`

### E122
(E) Brand colour exactness?

Expected answer: Base Color from the brand sheet under Standard, swatch checked.
File: `three-d-materials.md`

### E123
(S) A common surface such as wood?

Expected answer: A CC0 shader from Poly Haven or ambientCG.
File: `three-d-materials.md`

### E124
(S) A hero turn that loops?

Expected answer: A seamless turntable with the seam check; not a jump at N.
File: `three-d-marketing.md`

### E125
(S) 3D type or a logo?

Expected answer: Extrude the client's vector; not a re-drawn logo.
File: `three-d-marketing.md`

### E126
(S) Stylised 3D?

Expected answer: Toon shading or Grease Pencil; not photoreal with outlines.
File: `three-d-marketing.md`

### E127
(S) Annotations that move with a product?

Expected answer: Grease Pencil strokes from points, parented to the product.
File: `three-d-grease-pencil.md`

### E128
(E) The logo as strokes?

Expected answer: Never; curves or an image plate.
File: `three-d-grease-pencil.md`

### E129
(S) A hand-drawn 2D character?

Expected answer: The characters library, not a prop annotation workflow.
File: `three-d-grease-pencil.md`

### E130
(S) Lens and aperture for a product hero and an interior?

Expected answer: 85 to 135 mm at f/5.6 to f/11 with a large soft key;
16 to 24 mm level for the interior.
File: `three-d-lighting-camera-choosing.md`

### E131
(E) A window that clips?

Expected answer: Expose for the room and grade the window in the compositor.
File: `three-d-lighting-camera-choosing.md`

### E132
(E) Camera match to a plate?

Expected answer: Copy lens, sensor and shift and check by projecting a known
point.
File: `three-d-lighting-camera-choosing.md`

### E133
(S) A turn on a prop and a camera path?

Expected answer: Keyframes with layered actions; a curve with Follow Path and a
tracked target; not a rig.
File: `three-d-animation-rigging.md`

### E134
(S) A character?

Expected answer: Rigify or a supplied rig; not bones built for one
shot.
File: `three-d-animation-rigging.md`

### E135
(E) Many objects with the same motion?

Expected answer: Drivers or geometry nodes; not copied keyframes.
File: `three-d-animation-rigging.md`

### E136
(S) Arabic in a final film and a draft?

Expected answer: Shaped outlines to curves; the reshaper route for drafts only.
File: `three-d-arabic-text.md`

### E137
(E) A supplied lockup?

Expected answer: Import as curves; do not retype.
File: `three-d-arabic-text.md`

### E138
(E) Who clears the Arabic?

Expected answer: The Arabic editor, before it ships.
File: `three-d-arabic-text.md`

### E139
(S) A product into a live plate?

Expected answer: Shadow catcher, passes, camera match, composite; not a flat
layer.
File: `three-d-compositor-handoffs.md`

### E140
(E) Passes you may adjust?

Expected answer: A multi-layer EXR with every pass.
File: `three-d-compositor-handoffs.md`

### E141
(S) A flat logo bug?

Expected answer: FFmpeg `overlay`; no 3D integration needed.
File: `three-d-compositor-handoffs.md`

### E142
(E) A GPL add-on run as a tool?

Expected answer: Use it; never copy or ship its code.
File: `repos-b4.md`

### E143
(S) A repository with no licence?

Expected answer: Study the method and write our own.
File: `repos-b4.md`

### E144
(E) Paid libraries?

Expected answer: Not assumed: "needs the owner".
File: `repos-b4.md`

### E145
(E) Which 5.3 compositor trap breaks a script that expects a Render Layers
node?

Expected answer: The default tree is a group input to a group output with no
Render Layers node.
File: `compositor-nodes-io.md`

### E146
(E) What did the Blender-built H.264 show against FFmpeg on keyframes and
index?

Expected answer: GOP of 15 frames (0.6 s) and the index at the end; no
faststart.
File: `delivery-and-export.md`

### E147
(S) Lip-sync tool with a custom licence that says MIT and user-owned output?

Expected answer: Run the Rhubarb command line; not a wrapper with no licence on
its repository.
File: `repos-b3.md`

### E148
(E) Which licence do the rig tool Rigacar and the fluid add-on FLIP Fluids
carry, and how are they used?

Expected answer: GPL-3.0 both; used as tools in a job, never copied or
shipped.
File: `repos-vehicles-action.md`

### E149
(S) Which Cycles setting do you change first for a many-frame city film?

Expected answer: The noise threshold (0.02 to 0.03) and max samples 256 with
denoise; not the 4,096 default.
File: `cycles-settings.md`

### E150
(S) Feet slide in a retarget?

Expected answer: IK on feet with the foot lock; correct the rest-pose offset
before baking.
File: `character-mocap-retarget.md`

### E151
(E) Why does an outline shell need Flip Normals on?

Expected answer: With it off, the shell sits inside and no outline showed.
File: `character-looks-toon-npr.md`

### E152
(S) A long Line Art shot?

Expected answer: Bake the lines on a copy so occlusion is not recomputed per
frame.
File: `character-grease-pencil-2d.md`

### E153
(E) The Line Art default radius?

Expected answer: Too thin for a small render; raise it (the toon file).
File: `character-grease-pencil-2d.md`

### E154
(S) A cut-out character with pops?

Expected answer: Fix pivots; add a contact shadow so it does not float.
File: `playbook-char-2d-mixed.md`

### E155
(E) An edge fringe on a 2D character?

Expected answer: Alpha premultiplication: try straight alpha and check with
a premultiply round trip.
File: `playbook-char-2d-mixed.md`
