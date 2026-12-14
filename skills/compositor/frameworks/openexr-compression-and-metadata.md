# Framework: OpenEXR compression, file size and colour metadata

Verified: 2026-12-14 against OpenEXR 3.5.5 (released 22 November 2026)
[S35600] [S35601].

When you need X, read from the line of Y:
- Which compression for which file: "Rule of choice".
- A figure for a codec: "The codecs".
- What colour tags to write: "Colour header".
- The Nuke ACES switch: "Nuke Write".

## Rule of choice (judgment from the facts below)

1. Master, plate, matte, id, depth: lossless only (ZIP, ZIPS, PIZ,
   ZSTD, HTJ2K). Never B44, B44A, DWAA, DWAB, PXR24 or LJ2K.
2. Vendor hand-off: ZIP or PIZ unless the vendor confirms in writing
   that their tool reads ZSTD or HTJ2K. ZSTD arrived in 3.5.0 (21
   September 2026) and HTJ2K in 3.4.0 (5 September 2025), so a desk
   tool built on an older library cannot open them. Support in Nuke,
   After Effects and Photoshop was not read today: test one frame in
   the receiving tool before a sequence is rendered.
3. Review copy only: DWAA, DWAB or B44 may be used, labelled
   "review, lossy" in the name. Never the file a vendor builds on.
4. Grainy film or generated plates: PIZ. Clean CG: ZIP. Many small
   tiles: not PIZ (see below).
5. One version of the library for reading and writing: use the latest
   patch of the series (3.5.5, 3.4.19 or 3.3.17 on 22 November 2026);
   the 3.5.x notes list decoder fixes for DWA, PXR24 and HTJ2K files.

## The codecs [S35600]

Lossless: output equals input to the bit.
- NO: none. Fastest on a fast disk, largest.
- RLE: horizontal differences run-length coded. Photographic images
  reach 60 to 75 per cent of raw size. Good for flat areas.
- ZIPS: deflate, one scan line at a time.
- ZIP: deflate on horizontal differences, blocks of 16 scan lines.
  Photographic images reach 45 to 55 per cent. Faster to decode than
  PIZ. Default level 4 since 3.1.3 (before, 6; level 4 halved the
  time for a tiny loss in ratio). The range of levels is not given on
  the pages read today; do not state one.
- PIZ: wavelet plus Huffman. Film-grain images reach 35 to 55 per
  cent, usually the smallest lossless file. Works on scan lines and on
  large tiles; small tiles hardly shrink, because its header is long.
- ZSTD (3.5.0): zstd, one scan line at a time, level 1 to 22,
  default 5. Flat images: about the size of ZIPS, a little faster to
  write and read. Deep images: 20 to 30 per cent smaller than ZIPS
  (best on deep alpha and deep id). Works on every channel type.
- HTJ2K256 and HTJ2K32 (3.4.0): lossless JPEG 2000 Part 15 (ITU-T
  T.814, ISO/IEC 15444-15), HALF, FLOAT and UINT. 256 lines per block
  gives slightly smaller files; 32 lines is better for threads and
  decodes 4 to 6 times faster in some cases, at a slight size cost.

Lossy: pixel values change; never for a master.
- PXR24: float is cut to 24 bits (relative error about 3e-5 for
  FLOAT); HALF and UINT are exact. Meant for depth.
- B44: only HALF channels, in 4 x 4 blocks of 32 bytes packed into 14:
  44 per cent of raw size, fixed. UINT and FLOAT channels are left
  uncompressed, so a file with a float depth pass is larger than 44
  per cent. With luminance and chroma encoding (RY, BY channels at
  half size) about 22 per cent. Size depends on resolution and channel
  set, never on content: handy for predictable real-time playback.
- B44A: as B44, but a block with one value is stored in 3 bytes.
- DWAA (32 lines) and DWAB (256 lines): DCT quantised. DWAB is smaller
  and faster for full frames; DWAA is better for partial reads. The
  level attribute `dwaCompressionLevel` is deprecated; its default was
  not read today.
- LJ2K (3.5.0): lossy HTJ2K, 256 lines, quality 1 to 150, applies to
  RGB only; other channels stay lossless. Smaller and faster than DWA.
  Files written by 3.5.0 and 3.5.1 lack the transfer-function table:
  regenerate them; 3.5.2 reads them by a fallback only.
- Not supported in deep files: PXR24, B44, B44A.

Numbers that ran here for the same test image: `../library/m9/`
`exr-aovs-cryptomatte.md`.

## Half and float [S35600]

- HALF: 1 sign, 5 exponent, 10 mantissa bits; range about 6.0e-8 to
  6.5e4 (largest 65,504); under 6.1e-5 denormal; 1,024 steps a stop,
  30 stops. 18.5 stops above middle grey (0.18).
- 1.0 is a 100 per cent reflector, not a clamp. Fire and highlights
  go well above it.
- Keep depth and any id value in FLOAT (32-bit).

## Colour header [S35601] [S35602]

- `colorInteropID` (string, since 3.4): the way to say what space the
  RGB is in. It replaces `chromaticities` for most uses, because
  writers tagged Rec. 709 chromaticities on files that were not.
- Write it only when sure. Unknown: omit it or write `unknown`. Never
  guess `lin_rec709_scene`.
- Data only (normals, ids, depth): `data`. Colour tools then leave the
  channels alone. Never name a data channel R, G or B.
- Copying a header from a source: do not forward the ID, the
  `chromaticities` or `acesImageContainerFlag` if the processing
  changed the space.
- Interop IDs and their chromaticities (tolerance 0.001 in x and y):
  `lin_rec709_scene` white 0.3127, 0.3290; `lin_ap1_scene` (ACEScg)
  red 0.713, 0.293, green 0.165, 0.830, blue 0.128, 0.044, white
  0.32168, 0.33767; `lin_ap0_scene` (ACES2065-1) red 0.7347, 0.2653,
  green 0.000, 1.000, blue 0.0001, -0.0770, same white;
  `lin_p3d65_scene`; `lin_rec2020_scene`.
- `acesImageContainerFlag` = 1 says the file follows SMPTE ST 2065-4.
  Only for ACES2065-1 (AP0) files. Then write `colorInteropID` =
  `lin_ap0_scene` as well, plus the metadata ST 2065-4 requires,
  which includes the chromaticities. In every other file leave
  `chromaticities` off when `colorInteropID` is set.
- A reader treats the container flag as `lin_ap0_scene`, ahead of any
  ID. An ACEScg working file is AP1 (`lin_ap1_scene`): it never
  carries the flag [inference: ST 2065-4 is the ACES2065-1 layout].
- `whiteLuminance` (nits of RGB 1,1,1) and `adoptedNeutral` are
  optional; leave them off unless known.
- The preview thumbnail in a header is 8-bit gamma: not the file's
  space.
- Multi-part: set the ID in the first header only; a part of pure data
  may say `data`.

## Nuke Write, ACES compliant [S35603]

With `write ACES compliant EXR` on (off by default; read in the Nuke
17.1 documentation):
- datatype and compression are locked: 16-bit half float, no
  compression. Files are large: raw, 2048 x 858 RGBA half is about
  14 MB a frame (2048 x 858 x 4 x 2 bytes; arithmetic).
- the `chromaticities` attribute is written.
- ACES allows single-layer RGB or RGBA only: no AOV layers, no
  cryptomatte, no depth in that file. Send those as a second,
  lossless, ordinary EXR.
- It does not convert colour: put the sequence in ACES2065-1 first.
  A Write in ACEScg with the switch on is mislabelled [judgment].

With the switch off the datatype is 16-bit half (default) or 32-bit
float, and the compression menu applies [S35603].

Check on return: `exrinfo` (it prints warnings for inconsistent colour
metadata since 3.4) shows compression, channels and colour
attributes; reject a file whose ID does not match the package.

## Related

- ProRes delivery rates for a proxy or a review file: platform-specs
  ([SKILL.md](../../platform-specs/SKILL.md), video delivery).
- Content Credentials on a file that left the bench: compliance
  ([SKILL.md](../../compliance/SKILL.md), C2PA) and
  [credentials](content-credentials-handback.md). An EXR sequence
  carries none; the credential goes on the encoded deliverable.
- Gamut compression on a pull: [ACES gamut](
  aces-gamut-compression-in-comp.md). Nuke merges: [merge](
  merge-filters-and-app-limits.md).

## Failure modes

- A master written with a lossy codec because the tool's default was.
- `lin_rec709_scene` written by habit on an ACEScg file.
- ST 2065-4 flag on an ACEScg file.
- A B44 file expected at 44 per cent with float depth inside.
- LJ2K sequences from 3.5.0 or 3.5.1 sent on.
- A ZSTD or HTJ2K sequence that the vendor cannot open on the due day.
