# Questions: compositing, unit M9 (ids, colour, repair, glow, capture, tools)

Technical questions with keys (4gs). Core first, then expert; the
selection questions give a brief and ask which approach and why not the
others (4gx). Files are in `skills/compositing/library/m9/`.

### CM1 (core)
How many 8-bit levels does a straight ramp from 0.20 to 0.30 across 1,920
pixels hold, and how wide is each band?

Expected answer: 26 levels, bands about 74 px wide (25 steps). Run here with
`scripts/exr-id.mjs` (`bandRun`) and the FFmpeg ramp test. File:
`library/m9/film-defects-repair.md`.

### CM2 (core)
What does half float step by at 1.0, at 100 and at 4,096, and what follows for
a depth pass?

Expected answer: 0.00098 at 1.0, 0.0625 at 100, 4 at 4,096; the largest value
is 65,504. A depth pass in whole units above a few thousand steps by whole
units, so keep depth at 32-bit float. [S10800] File:
`library/m9/exr-aovs-cryptomatte.md`.

### CM3 (core)
What are the display window and the data window of an EXR, and why ask for a
data window larger than the frame?

Expected answer: The display window is the frame to be seen; the data window
holds the pixels that exist. A larger data window gives a blur or a move real
pixels at the edge. [S10800] File: `library/m9/exr-aovs-cryptomatte.md`.

### CM4 (core)
In which space are data files (matte, depth, ids) read, and why?

Expected answer: As Raw (the data role): no transform. Reading a matte or depth
as sRGB bends the values silently. [S10802] File:
`library/m9/compositing-colour-viewing.md`.

### CM5 (core)
What does the Cryptomatte id contain, and what is the manifest for?

Expected answer: A MurmurHash3_32 hash of the name's UTF-8 bytes, copied into a
float with the exponent kept in 1 to 254. The manifest maps names to hex ids
for the artist's convenience; a decoder must not rely on it to pull a matte.
[S10801] File: `library/m9/exr-aovs-cryptomatte.md`.

### CM6 (core)
What is the first cure for dust on a moving held-camera shot, and what is the
trap?

Expected answer: The median of the frames either side, inside a mask round the
fault. The trap is a median over the whole frame: it removes grain and makes
the patch differ from its surroundings. File:
`library/m9/film-defects-repair.md`.

### CM7 (core)
In which space is bloom made, and from which part of the picture?

Expected answer: In scene-linear, from the part above a threshold (start at
1.0), blurred and added back at low gain. Never from the display image. File:
`library/m9/glow-bloom-flare.md`.

### CM8 (core)
What does Nuke Non-commercial limit that matters to a paid job?

Expected answer: Output to HD, no H.264 or MPEG-4 formats, no third-party
plug-ins, limited Python, encrypted project files, and a non-commercial
licence. [S10804] File: `library/m9/tools-scripts-and-expressions.md`.

### CM9 (core)
Which licence does the original Gaussian-Splatting code carry, and what does
that mean for a client job?

Expected answer: Research and evaluation, non-commercial use only. It is not
used on a client job; the Apache-licensed libraries (gsplat, nerfstudio) or the
owner's decision. [S10808] File: `library/m9/capture-to-comp.md`.

### CM10 (core)
What must a composite pass list beside the chosen route?

Expected answer: Two nearest rejected routes each with a checkable fact and
whether it was tried, and a reopen condition. File:
`library/m9/alternatives-rejected.md`.

### CM11 (expert)
A test render holds Cryptomatte with 2 ranks (4 ids). A glass rim vanishes from
the matte of a crowded frame. Why, and what is the fix?

Expected answer: A pixel that holds more objects than ranks drops the faintest
coverage; a thin glass rim sits at rank 3 or beyond. Ask for 3 ranks (6 ids) or
give the glass its own pass. [S10801] File:
`library/m9/exr-aovs-cryptomatte.md`.

### CM12 (expert)
A vendor returns the Cryptomatte layers as DWAA-compressed EXR to save space.
What goes wrong?

Expected answer: DWAA is lossy (run here: maximum error 0.078 on values to 4);
an id is a float bit pattern, so any change makes a different or invalid id and
the matte breaks. Use ZIP, ZIPS or PIZ for ids, mattes and depth. File:
`library/m9/exr-aovs-cryptomatte.md`.

### CM13 (expert)
The tone-mapped view shows a highlight at 0.90 and the un-tone-mapped view at
1.82. The client says it is clipped. What do you check?

Expected answer: The view, not the data: ACEScg 4.0 gives 0.900 through the
ACES 2.0 SDR view and 1.825 through the un-tone-mapped view (run here). Check
through the delivery's named view before changing the grade. File:
`library/m9/compositing-colour-viewing.md`.

### CM14 (expert)
A key is pulled on the viewed image and applied to linear data; the edge sits
wrong. Why?

Expected answer: The key was judged in display space and used in linear: the
same value means a different light level. Pull and judge in the same space,
then view. File: `library/m9/compositing-colour-viewing.md`.

### CM15 (expert)
You add grain before the final 8-bit write and the banding returns on the phone
after upload. Why?

Expected answer: The platform's lossy encode removes the fine dither and the
bands come back (the FFmpeg manual says gradfun is for playback only and not
before lossy compression). Test after the encode and add noise knowing the
encode. [S10807] File: `library/m9/film-defects-repair.md`.

### CM16 (expert)
A deband filter with range 16 leaves bands 75 px wide almost unchanged. What
does the run show and what is the lesson?

Expected answer: Range 16 cut the mean band to 16 px (113 steps against 25) but
the mean error against the ideal ramp stayed 0.256 against 0.250; it turns hard
steps into fine ones without making a true gradient. Fix the bit depth and add
noise at source. File: `library/m9/film-defects-repair.md`.

### CM17 (expert)
A wide bloom (sigma 64) leaves the disc's peak at 8.1, against 10.5 for sigma
4. Does the wide blur add more light?

Expected answer: No. The thresholded energy is conserved by the blur (ratio
1.00); gain and threshold set the total light. The wide blur only spreads it
and leaks light far from the source (0.105 at 100 px). File:
`library/m9/glow-bloom-flare.md`.

### CM18 (expert)
A trained splat shows a clean product from every angle in the review. Why must
the hand-in not show angles the capture did not see?

Expected answer: A splat renders the photographs; from an unshot angle it shows
fog and floaters, and it does not take light, so it cannot be relit or cast
shadows like a mesh. File: `library/m9/capture-to-comp.md`.

### CM19 (expert)
Why is a ComfyUI inpaint of a whole frame with a small hole a mistake, and what
replaces it?

Expected answer: The model re-encodes everything; grain, colour and sharpness
shift. Cut the result back in through the mask only, grown 8 to 24 px and
feathered 4 to 8 px at 2K. File: `library/m9/comfyui-repair.md`.

### CM20 (expert)
A Nuke script arrives from a vendor. What do you do before any seat opens it?

Expected answer: Read it as text if it is a commercial script (a Non-commercial
one is encrypted and unreadable); scan for file and shell calls in any Python;
run the review list (colour spaces, merge operations, premultiplication, Write
settings, paths, frame range). Never run code from a source you cannot name.
[S10804] [S10805] File: `library/m9/tools-scripts-and-expressions.md`.

### CM21 (selection)
Brief: a 3D bottle on a studio table, ten objects, the client wants three of
them regraded after approval. Which approach to the render, and why not the
others?

Expected answer: Cryptomatte (2 to 3 ranks) with light groups: names pull exact
mattes with blur and transparency kept. Not flat colour id passes (hard edges,
no blur), not roto afterwards (slow, drifts), not a re-render per change
(cost). File: `library/m9/exr-aovs-cryptomatte.md`.

### CM22 (selection)
Brief: a phone-shot kitchen plate with a smooth wall; the wall bands after
upload. Which cure, and why not the others?

Expected answer: Work in half float, add fine noise after you know the encode,
and test on a phone. Not a blur (softens the picture), not deband alone (turns
steps into fine steps), not gradfun before the encode (the manual forbids it).
File: `library/m9/film-defects-repair.md`.

### CM23 (selection)
Brief: a held-camera archive film with dust on the faces of a moving crowd.
Which repair, and why not the others?

Expected answer: Stabilise the patch by track, then temporal median inside a
mask; cut or change the shot where it ghosts. Not a whole-frame median (ghosts
and grain
loss), not a model restorer on faces (invents teeth and lines), not a blur.
File: `library/m9/film-defects-repair.md`.

### CM24 (selection)
Brief: a clean white packshot of a pharmacy bottle. Bloom and flare requested
by a junior. Which treatment?

Expected answer: None, or a faint rim light made by lighting; a clinical look
and true colour are the brief. Not a lens-flare plug-in, not a bloom on the
highlights. File: `library/m9/glow-bloom-flare.md`.

### CM25 (selection)
Brief: a 12 s social cut from phone footage, one sky replacement, no CG. Which
colour setup?

Expected answer: A display-referred sRGB comp is enough; state it in the pass.
Not an ACES pipeline with a config nobody on the job holds. File:
`library/m9/compositing-colour-viewing.md`.

### CM26 (selection)
Brief: a client wants a hero jar turned into a turntable; the jar is frosted
glass with a gold lid. Capture or model?

Expected answer: Model it from the client's CAD or from measurements, with a
hero finish. Not photogrammetry (gloss and glass fail the solver), not a splat
(no relight). File: `library/m9/capture-to-comp.md`.

### CM27 (selection)
Brief: a small cable removed from a wall in one still; no GPU, no weights.
Which tool?

Expected answer: OpenCV `inpaint` or a hand clone patch; ran here: error 0.8
grey levels on a smooth gradient against 72.1 unrepaired. Not a diffusion model
(licence and GPU for a tiny hole). File: `library/m9/film-defects-repair.md`.

### CM28 (selection)
Brief: a vendor returns a Fusion project; the studio has no Resolve Studio.
What do you check?

Expected answer: The free version's limits on the day (format, frame rate,
resolution; Fusion page limits by version) and the bit depth and colour space
written. Not that the free tool matches the paid feature list. [S10814] File:
`library/m9/tools-fusion-and-natron-notes.md`.

### CM29 (selection)
Brief: a long 3D shot with Cryptomatte, deep passes and a studio that owns
Nuke. Which route?

Expected answer: Nuke at the studio, with the script returned and read. Not
Natron or Fusion free (Cryptomatte and deep support must be checked per
version), not a social-clip route. File:
`library/m9/tools-scripts-and-expressions.md`.

### CM30 (selection)
Brief: a pass lists only the chosen route. A reviewer asks why not
regeneration. What was missing?

Expected answer: The rejected routes block: two routes with a checkable fact
and a tried flag, and the reopen condition. File:
`library/m9/alternatives-rejected.md`.
