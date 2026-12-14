# Questions: depth wave D20, part two

Additions of 2026-12-14 to the Blender pack (continues part one).
Types: expert (E), selection (S), factual (F).

### E31
(E) A recipe fails on the rented machine on its first sequencer line.
Likely cause?

Expected answer: Tested on the older distro Blender: `sequences_all` is gone
in 5.x. Test on the job's version.
File: `python-recipes.md`

### E32
(E) Which lipsync cue fields does the ElevenLabs timestamps reply carry?

Expected answer: `alignment` with `characters`,
`character_start_times_seconds`, `character_end_times_seconds`; also
`normalized_alignment`.
File: `character-lipsync.md`

### E33
(E) Which Blender operator bakes sound to curves, and was it run?

Expected answer: `graph.sound_to_samples`; present in 5.3.1; not run (needs a
Graph Editor context).
File: `character-lipsync.md`

### E34
(S) Lip sync for a short mascot line and for a hero line?

Expected answer: Rhubarb phonetic then edit by eye; character timings through
the alignment script and then edit.
File: `character-lipsync.md`

### E35
(E) Which operator fixes Euler flips and was it run?

Expected answer: `graph.euler_filter`; exists in 5.3.1; not run.
File: `character-mocap-retarget.md`

### E36
(S) Mocap from video and a licence concern?

Expected answer: Permissive pose model with own retarget; read SMPL terms
before commercial use; not an AGPL stack inside a client product.
File: `character-mocap-retarget.md`

### E37
(E) Which toon finish line was run and what did it give?

Expected answer: `blend=all_mode=multiply:all_opacity=0.25` on a
1080p, 2 s clip: 50 frames, no error.
File: `character-looks-toon-npr.md`

### E38
(S) Outline method that was run in Cycles?

Expected answer: Solidify 0.08, offset 1.0, flip normals on, with a backface
emission trick; EEVEE would use back-face culling (not run).
File: `character-looks-toon-npr.md`

### E39
(E) Line Art bake operator?

Expected answer: `object.lineart_bake_strokes` exists in 5.3.1; not run.
File: `character-grease-pencil-2d.md`

### E40
(S) A 2D character over a plate?

Expected answer: Straight alpha overlay in FFmpeg with a premultiply check;
not a layer with a fringe.
File: `playbook-char-2d-mixed.md`

### E41
(E) Which compositor node names were checked and how many unknown?

Expected answer: Colour 9, I/O 18, alpha-math 19, matte-transform 18: none
unknown against `bpy` 5.3.1.
File: `compositor-nodes-color.md`

### E42
(S) A plate in a camera log space?

Expected answer: Convert Colorspace first; exposure, white balance, contrast,
then balance, curves, look; Convert to Display last.
File: `compositor-nodes-color.md`

### E43
(E) Why not Convert to Display mid-chain?

Expected answer: It bakes the view transform; a later transform doubles it.
File: `compositor-nodes-color.md`

### E44
(S) Layering a subject and a depth-following blur?

Expected answer: Alpha Over with the mask blurred first; Defocus from
the Z pass; not Mix or a flat Blur.
File: `compositor-nodes-alpha-math-filters.md`

### E45
(E) Where do plain 2D operations belong?

Expected answer: FFmpeg; cheaper than starting Blender.
File: `compositor-nodes-alpha-math-filters.md`

### E46
(E) A fringe at an edge?

Expected answer: Fix by the matte's convention and view on black and white.
File: `compositor-nodes-alpha-math-filters.md`

### E47
(S) Moving or scaling a layer repeatedly?

Expected answer: One Transform with the filter set; not repeated transforms,
which soften.
File: `compositor-nodes-matte-transform.md`

### E48
(S) A camera or object track?

Expected answer: Tracking nodes and clip tools; not hand-keyed position.
File: `compositor-nodes-matte-transform.md`

### E49
(E) Which EEVEE-and-layer names were not found in `bpy.types`, and why?

Expected answer: 10 of 67 (the `use_pass_volume_*` family and others): they are
Cycles view-layer settings that exist with the add-on.
File: `eevee-and-layer-settings.md`

### E50
(S) Glass and caustics, and layout blocking?

Expected answer: Cycles; EEVEE on a GPU machine, not a container without
one (exit 134).
File: `eevee-and-layer-settings.md`

### E51
(E) When to enable a pass?

Expected answer: At the first render (shadow catcher, volume, cryptomatte);
not after.
File: `eevee-and-layer-settings.md`

### E52
(S) Cross against Gamma Cross?

Expected answer: Cross for speed; Gamma Cross when the mid-transition dip in
brightness shows; not Wipe for calm work.
File: `effect-and-modifier-reference.md`

### E53
(S) A grade across many strips?

Expected answer: An Adjustment strip with modifiers; not one on each strip.
File: `effect-and-modifier-reference.md`

### E54
(E) How many names were checked?

Expected answer: 81, none unknown.
File: `effect-and-modifier-reference.md`

### E55
(S) Brand colour exactness?

Expected answer: Standard view transform and a swatch check; not a filmic
transform.
File: `encoding-and-colour-settings.md`

### E56
(E) Codec lists on 5.3.1 and 4.0.2?

Expected answer: They differ (5.3.1 lists AV1 and H265); read the enum on the
installed build.
File: `encoding-and-colour-settings.md`

### E57
(S) A delivery file?

Expected answer: Render frames, encode in FFmpeg; not the built-in encoder
when tags and index matter.
File: `encoding-and-colour-settings.md`

### E58
(E) The 5.x name for all strips in a script?

Expected answer: `strips_all`; `sequences_all` raised AttributeError.
File: `strip-reference.md`

### E59
(S) Placing clips by script?

Expected answer: `strips.new_movie` with plan frames; not operators.
File: `strip-reference.md`

### E60
(E) Interchange with Resolve?

Expected answer: OpenTimelineIO, built into the 5.3 Python API.
File: `strip-reference.md`
