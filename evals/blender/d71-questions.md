# Questions: depth wave D71

Additions of 2026-12-14 to the Blender pack (modelling, loops, logo,
product playbook, lip-sync, mocap, destruction).
Types: expert (E), selection (S), factual (F).

### E701
(E) A bottle's evaluated size is 0.5 mm under the sheet. Fault?

Expected answer: Catmull-Clark subdivision pulls corners in; compare
the evaluated size with a 1 mm tolerance, not zero.
File: `three-d-modelling.md`

### E702
(S) A recess cut in a closed bottle, once, on a messy mesh?

Expected answer: Boolean Exact; Manifold only when the mesh is closed
and the cut repeats; Float is for a preview and cannot Intersect.
File: `three-d-modelling.md`

### E703
(E) Glass walls come out uneven on a scaled object?

Expected answer: Solidify thickness uses local coordinates, so a
non-uniform object scale gives uneven walls; apply the scale first.
File: `three-d-modelling.md`

### E704
(F) Which bevel Width Type did the 5.3 manual add to the old four?

Expected answer: Absolute, the exact distance along adjacent edges.
File: `three-d-modelling.md`

### E705
(E) A ProRes 4444 alpha file probes as yuva444p12le, not 10 bit?

Expected answer: FFmpeg 6.1.1 chose 12 bits; not a fault. Check the
alpha by decoding, not by the format name.
File: `b4-logo-and-type-3d.md`

### E706
(E) WebM alpha probes as yuv420p. Is the alpha lost?

Expected answer: No; alpha sits in a side channel (stream tag
alpha_mode=1). Decode with libvpx-vp9 to check it.
File: `b4-logo-and-type-3d.md`

### E707
(S) Joining two product shots with a 0.3 s dissolve?

Expected answer: xfade; both inputs need the same size, pixel format
and constant frame rate; duration runs 0 to 60 s.
File: `b4-playbook-product.md`

### E708
(S) A hard cut or a dissolve from hero to macro?

Expected answer: A hard cut when the scale changes; a dissolve when
the product stays the same.
File: `b4-playbook-product.md`

### E709
(E) The loop stalls at the seam; which F-curve modifier fixes it?

Expected answer: The Cycles modifier (type CYCLES) or linear keys.
File: `b4-abstract-loops.md`

### E710
(F) Which outputs does String to Curves have on 5.3.1?

Expected answer: Curve Instances, Remainder, Line, Word, Pivot Point.
File: `b4-logo-and-type-3d.md`

### E711
(E) May a paid job use SMPL-based body lifters?

Expected answer: No; the licence allows non-commercial research,
education and art only; commercial use needs a separate licence.
File: `library/characters/character-mocap-retarget.md`

### E712
(S) Arabic dialog for Rhubarb?

Expected answer: Recogniser phonetic; dialog file in UTF-8; test one
line, since the README does not say the phonetic one uses the file.
File: `library/characters/character-lipsync.md`

### E713
(E) Film grain on a skin gradient in FFmpeg?

Expected answer: noise=alls=6:allf=t; strength runs 0 to 100, flag t
changes the pattern each frame.
File: `library/characters/character-looks-photoreal.md`

### E714
(F) Cell Fracture's Source Limit range and default?

Expected answer: 0 to 5000, default 100; 0 is unlimited.
File: `library/vehicles-action/destruction.md`

### E715
(E) Why was Cell Fracture not run in the pack's tests?

Expected answer: Its code is third-party; the pack read the source
and did not execute it.
File: `library/vehicles-action/destruction.md`

### E716
(E) Flashes in a shooter-style spot?

Expected answer: No more than three flashes in any one second
(WCAG 2.3.1), full screen.
File: `library/vehicles-action/playbook-shooter-style.md`

### E717
(F) Soft size of a new light in bpy 5.3.1?

Expected answer: 0 m; set it to the lamp head size.
File: `city-sky-light-atmosphere.md`
