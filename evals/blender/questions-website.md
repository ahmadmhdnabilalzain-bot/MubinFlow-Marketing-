# Questions (website product hero): blender

Answer from the pack alone. Each shows the expected answer and file.

### QW1
The headline sits on the product in the clay render. Do you rotate the
camera or shift the lens, and why?

Expected answer: shift the lens. Shift keeps vertical lines straight and
equals rendering a larger view and cropping it off centre; rotating the
camera skews them [S20201]. The text-safe box must be empty in the clay
render.
File: `website-product-hero-scene.md`

### QW2
How many cameras does one hero need, and what is the Arabic edition's
change?

Expected answer: one per slot from the same scene: a wide (16:9 or 21:9)
and a tall (4:5 or 9:16), the tall one framing the subject larger, not a
crop. Arabic flips the shift sign so the text side is the right; the
product itself is not mirrored.
File: `website-product-hero-scene.md`

### QW3
What does the scene builder hand to the Generation Specialist?

Expected answer: the pass manifest, the slot table (ratio, text side,
text-safe box) and the stable object names the prompt will use.
File: `website-product-hero-scene.md`

### QW4
The site also shows the live 3D scene. What is exported, and what is
done to it before the page loads it?

Expected answer: one `.glb` (single binary), +Y up, modifiers applied,
optional Draco compression [S20202]; the Web Developer's build then
prunes unused data, removes duplicates, compresses the mesh and turns
textures to WebP [S20203]. A poster still from the same camera is the
fallback; the weight budget is the Web Developer's (`LEDGER.md` 4gv).
File: `website-product-hero-scene.md`

### QW5
Name three failure modes of a hero scene built for a page.

Expected answer: any three of: the subject centred so the headline lands
on it; the camera rotated so verticals lean; one wide render cropped for
the phone; a `.glb` with every texture at full size; a live scene that
does not match the pictures.
File: `website-product-hero-scene.md`
