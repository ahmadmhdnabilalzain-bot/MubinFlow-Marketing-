# Framework: cinema delivery, EXR and ACEScg

> Advice only: not a service we sell.
> We make no cinema package: films are 1080p at most, 1920 wide, no
> 4K even if asked (5ay). Kept for EXR and ACEScg handling.

Verified: 2026-12-11

## When to use

Only for a job that goes to cinema screens. A social, web or
streaming piece is made at the best upload size of its network
(`delivery-profiles`, [platform specs](../../platform-specs/SKILL.md))
and never at these sizes; our films are made in 1080p or 720p only, so
a 4K package is not made. A trailer that runs in cinema and
online a week later has two deliveries: this one for the screen, the
network's size for the online cut, each made from its own composition.

**Advice only: not a service we sell.** Our films are 1920 wide at most
(5ay), so we make no 2K (1998 or 2048 wide) or 4K container. The sizes
below are what a mastering house works to. A screen owner's 4K file is
their fact: we do not supply it.

## Sizes (read 2026-12-11, DCI containers [S49])

| Format | 2K | 4K (we do not supply it) |
|--------|----|----|
| Scope, 2.39:1 | 2048 x 858 | 4096 x 1716 |
| Flat, 1.85:1 | 1998 x 1080 | 3996 x 2160 |
| Full container | 2048 x 1080 | 4096 x 2160 |

Check the arithmetic: 2048 / 858 = 2.387; 4096 / 1716 = 2.387.
A plate of 1920 x 804 needs 2048 / 1920 = 1.067 for a mastering house's
2K scope. A plate that needs over 1.5 is
regenerated at size; enlargement past 1.5 invents detail
([enlargement](enlargement-and-added-frames.md)).

A plate of 8-bit 4:2:0 H.264 carries chroma at half size each way
(960 x 402 for a 1920 x 804 plate): a key or a matte pulled from it is
soft in colour; say so.

## The working files

- Colour: scene-linear in ACEScg (AP1 primaries, white 0.32168,
  0.33767), stored as 16-bit half float or 32-bit float; values far
  above 1.0 are expected and are not clamped; a negative may be set to
  zero if it must [S47]. Convert once at the start (an sRGB or Rec. 709
  plate through OpenColorIO [S41]); never convert twice.
- File: OpenEXR, half float for colour, full float for depth [S46].
  Lossless compression only for masters: ZIP (16 lines) or PIZ (best
  for grain) preserve every value; DWAA, DWAB, B44, PXR24 and LJ2K are
  lossy and stay out of a master [S46]. Every codec, level and file
  size range: [OpenEXR files](openexr-compression-and-metadata.md).
  Tag the file: `colorInteropID` `lin_ap1_scene`, no chromaticities.
  A file in ACES2065-1 for ST 2065-4 is a different file.
- Alpha: say the type on every layer. OpenEXR's convention is
  premultiplied colour [S46]. Cut-outs are kept straight until the
  last merge ([alpha, colour, bit depth](
  alpha-colour-and-bit-depth.md)); emissive elements (fire, glow,
  sparks) travel premultiplied with alpha at or near zero, which adds
  light correctly. A package that does not state it is rejected.
- Size and rate: 2048 x 858, 24 fps, no scaling in
  the package; the data window equals the display window.
- Name: `<film>_<shot>_<task>_v<nnn>.<frame, 4 digits>.exr`, frames
  numbered as the cut numbers them.

## The chain

1. Plate decoded once, to linear.
2. Elements built or placed at the delivery size, in ACEScg.
3. Merge, finish (grain, halation, lens), view through the viewing
   transform; the transform is for looking, never baked in.
4. Write the EXR sequence per shot. One encode only, for the review
   file (an H.264 proxy, labelled as a proxy).
5. The cinema package (a DCP: JPEG 2000 pictures in XYZ with gamma 2.6,
   24-bit PCM sound [S49]) is made by a mastering house. The bench
   never says it has made one, and never says the result is
   "cinema grade" or "a studio trailer" when plates and effects came
   from 8-bit 1920-wide sources.

## What to say honestly

- Which label the work can carry: festival, online or screen test
  grade, not cinema grade, until a mastering house has the sources
  at size.
- What the plates limit: size, bit depth, chroma, compression history
  ([generation loss](
  phone-and-encode-test.md)).
- Credentials and the AI label stay: [credentials](
  content-credentials-handback.md).

## Tests before hand-off

- Banding at four times contrast on skies and smoke gradients, in the
  16-bit file, then in the 8-bit proxy.
- Peak values: the fire core reads above 1.0 and is not flat at 1.0.
- Grain of plate and elements within 20 per cent.
- File checks: frame count, size, rate, alpha type, colour tag, name.

## Failure modes

- Elements built at 1280 and scaled in the last step.
- An sRGB look baked into the EXR.
- A lossy EXR for a master.
- Writing "DCP ready" from the bench.
