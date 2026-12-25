# Questions: compositing, OpenEXR and ACES set (F-EXR)

Technical questions with keys (4gs); a third are selection questions.
Answers use only what the named compositing files say.

### FX1 (core)
A vendor will build on your matte and depth sequence. Which compression
families may you write, and which never?

Expected answer: Lossless only: ZIP, ZIPS, PIZ, ZSTD or HTJ2K. Never B44,
B44A, DWAA, DWAB, PXR24 or LJ2K for a master, plate, matte, id or depth.
File: `frameworks/openexr-compression-and-metadata.md`.

### FX2 (selection)
Grainy film plates go to a vendor whose tool version is unknown. ZIP, PIZ
or ZSTD? Why not the others?

Expected answer: PIZ for grainy plates (smallest lossless, wavelet).
Hand-off is ZIP or PIZ unless the vendor confirms in writing that the tool
reads ZSTD (3.5.0) or HTJ2K (3.4.0); an older library cannot open them.
Test one frame in the receiving tool. File:
`frameworks/openexr-compression-and-metadata.md`.

### FX3 (core)
A file with a FLOAT depth pass is written as B44. The producer expects 44
per cent of raw size. Is that right?

Expected answer: No. B44 packs only HALF channels; UINT and FLOAT channels
stay uncompressed, so the file is larger than 44 per cent. B44 is also
lossy and never for the file a vendor builds on. File:
`frameworks/openexr-compression-and-metadata.md`.

### FX4 (core)
Which header field says what colour space the RGB is in, and what do you
write when you do not know?

Expected answer: `colorInteropID` (since 3.4). Unknown: omit it or write
`unknown`; never guess `lin_rec709_scene`. Data-only files (normals, ids,
depth) take `data`. File: `frameworks/openexr-compression-and-metadata.md`.

### FX5 (expert)
An ACEScg working file is written with `acesImageContainerFlag` = 1.
Right or wrong?

Expected answer: Wrong. The flag says the file follows SMPTE ST 2065-4,
which is for ACES2065-1 (AP0) files only, with `lin_ap0_scene` and the
chromaticities. ACEScg is AP1 (`lin_ap1_scene`): no flag, and leave
`chromaticities` off when the ID is set. File:
`frameworks/openexr-compression-and-metadata.md`.

### FX6 (core)
You switch on Nuke's `write ACES compliant EXR`. What is locked, and what
cannot go in that file?

Expected answer: Datatype and compression are locked (16-bit half, no
compression), so files are large (about 14 MB a frame at 2048 x 858 RGBA);
`chromaticities` is written; single-layer RGB or RGBA only, so no AOVs,
cryptomatte or depth (send those as a second lossless EXR). It does not
convert colour: put the sequence in ACES2065-1 first. File:
`frameworks/openexr-compression-and-metadata.md`.

### FX7 (core)
Where in the graph does the ACES Reference Gamut Compression go, and what
must you not do with it?

Expected answer: First, straight after the IDT, before any scale, grade or
blur; despill a screen before it from the original values. Do not bake it
into pulls sent out and do not invert it before delivery; mark returns
"RGC applied". File: `frameworks/aces-gamut-compression-in-comp.md`.

### FX8 (selection)
The work must be reversible later. Put the gamut compression in a 3D LUT
or keep the transform? Why?

Expected answer: Keep the transform. A LUT version is non-invertible
because interpolation error at the boundary stops an accurate inverse,
even at 65 x 65 x 65 with tetrahedral interpolation; a LUT input shaper
must also cover negative values (ACEScct and log2 shapers do not). File:
`frameworks/aces-gamut-compression-in-comp.md`.
