# Alpha, colour and bit depth

Verified: 2026-12-06

## When to use

Whenever a matte, a cut-out or a layer passes between tools, or when a
glow, a shadow or a blend is made. Prevents the edge faults that look
like matte faults but are file faults.

## Alpha: two ways to store it

- **Straight (unassociated)**: colour at full strength; the alpha is
  applied when compositing. `out = fg x a + bg x (1 - a)`.
- **Premultiplied (associated)**: colour is already multiplied by the
  alpha; the over operator is `out = fg + bg x (1 - a)` [S1].

Reading one as the other gives a dark fringe (premultiplied read as
straight keeps the dark) or a bright one (the reverse). Every hand-off
of an alpha file states which it is; if the file does not say, test on
a white and a black background and look at the half-transparent edge.
FFmpeg has filters to apply or remove the multiply, and to merge or
extract an alpha plane [S7].

Containers: not every video format carries alpha; a cut-out passes as an
image sequence with alpha, or as a colour clip and a matching matte clip
that are merged again later (the matte as a grey clip).

## Colour spaces and blends

- A picture is stored in an encoded (non-linear) form: a power law
  maps light to code values [S18]. Blends and blurs made on encoded
  values darken glows and shadows compared with the same blend made on
  linear light. A product shot's soft shadow done on encoded values
  looks harder at its edge. Note which space each step used.
- HD video is described by the BT.709 primaries [S25]; keep every layer
  in one space and convert on purpose; the grade's colour management is
  the grade pass's, so state your working space in the pass.
- Chroma subsampling (4:2:0) halves colour resolution in each
  direction [S27]. A key or a matte pulled from such footage has a
  soft colour edge; pull edges from luma, or work from a better source.

## Order of operations, range and transfer function

- Colour-correct an element on straight (unassociated) colour; blur,
  scale and transform it premultiplied. A grade applied to
  premultiplied colour tints the edge; a blur on straight colour
  spreads the old background into it. [judgment]
- Video is usually limited range: in 8 bits black is 16 and white 235,
  in 10 bits 64 and 940 [S25]. A photograph or a cut-out is usually
  full range, 0 to 255. Laid together without a conversion the insert
  looks crushed or washed beside the plate. Name the range of every
  input and convert once, on purpose. [judgment]
- sRGB (stills, the web) shares BT.709's primaries but not its
  transfer function [S31]; a supplied photograph is sRGB and a Rec.
  709 plate is not, so a mismatch shifts the insert's midtones.
  Tag each file's colour space; where a file has no tag, say which was
  assumed in the pass.
- Every lossy re-encode loses detail [S33]. Keep intermediates between
  steps in a high-quality or lossless form, encode once at the end,
  and never re-encode a generated plate more times than the pass
  needs.

## Bit depth and banding

- 8 bits give 256 steps a channel; a slow gradient across a 1080
  wide frame needs more steps than that to look smooth, and shows
  bands [S14]. Work at 10 bits or higher where possible.
- Add 0.5 to 1 per cent noise or dither before an 8-bit output [S15]
  [judgment]. Dither once, at the end.
- Glow and add blends clip at white: lower opacity, or render the glow
  once at a higher bit depth and share it.

## Tests

1. White and black background test for every alpha file.
2. A range check: read the insert's black and white patches in the
   same code space as the plate's; they must sit inside 16 to 235.
3. A gradient test strip: a flat ramp through the shot's shadow
   region at 400 per cent contrast; steps show as bands.
4. A composite in linear and in encoded form on one shadow; the one that
   matches the plate's own shadow falloff wins.

## When the standard move is wrong

- Linear light blends are not always better: a look built in an
  encoded space (a client's template) must be kept; convert only for
  the steps that need it and say so.
- Dither on a clip that goes through a heavy platform encode may be
  smoothed away; check the final render, not the master.
- A flat 0 to 255 test strip proves nothing about a limited-range
  chain: test with a ramp that carries black at 16 and white at 235.

## Failure modes

- A dark halo from a premultiplied file read as straight.
- A glow that clips to flat white.
- A cut-out exported through a format with no alpha.
- Banding in a sky only on the phone: the platform encoder, not the
  file; add noise and test the platform's re-encode.
