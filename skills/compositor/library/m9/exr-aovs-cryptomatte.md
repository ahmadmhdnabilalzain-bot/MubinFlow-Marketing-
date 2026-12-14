# EXR, AOVs and Cryptomatte: what to ask a renderer for, and how to read it

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which channels a 3D shot must hand over: "Rule" and "Start".
- Why a matte from a render has clean edges: "Cryptomatte".
- File size and precision: "Numbers that ran here".
- Which route for which brief: "## Choosing".

## What it is

OpenEXR keeps pixels as 16-bit half or 32-bit float. A file has a
display window (the frame that will be seen) and a data window (the
pixels that exist); the data window may be larger, and a blur then has
real pixels to pull from at the edge [S10800]. One file may carry many
named channels (R, G, B, A, depth.Z, N.X) or many parts, each with its
own compression [S10800]. Cryptomatte stores object ids in extra
channels so a matte can be pulled by name, with motion blur,
transparency and defocus kept [S10801].

## Rule: the channel request for a 3D job

Rule: ask the render for beauty, alpha, depth, normals, a position
pass, object ids by Cryptomatte, and the light groups the grade needs.
Start: beauty RGBA half float; depth as 32-bit float (half cannot hold
distance, below); Cryptomatte with 2 ranks (4 ids per pixel) for a
product shot, 3 ranks (6 ids) for a crowded set [S10801].
Depart when: the shot has one object and a flat colour (one alpha
is enough), or the client wants a single flat file (flatten and say so).
Trap: a render handed back with the beauty only; the compositor then
has to roto what the renderer already knew.

Rule: name channels in layers, `layer.channel`, as `depth.Z`,
`N.X`; the viewer groups them by the prefix [S10800].
Trap: a space or a dash in a layer name; tools split it wrongly.

## Cryptomatte, as the specification states it

- Channels `{type}00.r` to `.a` hold id rank 0 and its coverage, id rank 1
  and its coverage; `01` holds ranks 2 and 3 and so on [S10801].
- The id is MurmurHash3_32 of the UTF-8 bytes of the name, copied bit
  for bit into a float, with the exponent forced into 1 to 254 so it is
  never NaN, infinity or a subnormal [S10801].
- The header keys `hash`, `conversion` and optionally a `manifest`
  (name to 8-digit hex) or `manif_file` (a sidecar JSON path relative to
  the EXR) travel with the file [S10801]. A decoder must not rely on
  the manifest to pull a matte; the ids in the pixels are the truth.
- Where a name is shared the ids merge, which is wanted: name a group.
- Coverage per pixel is ranked; ranks beyond the file's count are lost.
  A pixel holding more objects than ranks drops the faintest. Trap: a
  hair-thin or glass object at rank 3 that vanishes from the matte.
- Filtering: Cryptomatte channels must never be resized, graded,
  merged or compressed lossily; a blurred id is a wrong id.
  Use lossless (ZIP, ZIPS, PIZ) for them [S10800].
- Decoders: Nuke 13 and later (native), Fusion (Fuse and Lua module in
  the repository), Blender's compositor, Houdini, Natron (plug-in
  group) [S10801].

## Numbers that ran here

Ran here (OpenEXR 3.5 Python, a 512 x 288 test image with a gradient
and 0.01 noise, written and read back):
- Raw 4-channel half float is 1,179,648 bytes. Written: none 1,184,622;
  ZIPS 531,850; ZIP 485,730; PIZ 532,439; DWAA 219,753 (half).
  The same data as 32-bit float: none 2,364,270; ZIP 1,736,933.
  The noise makes PIZ and ZIP close; clean CG compresses further.
- PIZ read back identical (maximum error 0). DWAA is lossy: maximum
  error 0.078 on values up to 4, mean 0.008. Rule: DWAA for review
  copies, never for a plate, a matte, an id or a depth pass.
- Half-float step at 0.18 is 0.00012; at 1.0 it is 0.00098; at 100
  it is 0.0625; at 4,096 it is 4; the largest value is 65,504. Depth in
  metres or centimetres at 4,096 and beyond would step by whole units:
  keep depth at 32-bit float.
- Hash check: the specification's own example, name "torus", gives
  4,053,562,365 and "равнина" gives 2,518,896,926; both reproduced by
  `../../scripts/exr-id.mjs` [S10801].
- Not run: no renderer wrote a Cryptomatte file here; the decode
  rules are from the specification. Nuke and Fusion decoders not run.

## Choosing

- Fits: a CG product or set job with several objects to regrade or
  matte apart: ask for Cryptomatte plus light groups.
- Fits: a vendor hand-over: write the channel list in the package form
  (`frameworks/vendor-package-form.md`) so the return can be checked.
- Does not fit: a live-action plate with no CG; there is no id to
  read; use `library/h5/matte-craft-2.md` or the AI route.
- Near alternative: object-id passes with flat colour (no filter): quick
  but hard-edged, no motion blur or transparency; fine for a still
  with no blur. Material-ID passes alone: not for hero edges.
- Not a standard for the agency's own delivery: the specification is
  the render-side rule; the profession's practice is the rest.
