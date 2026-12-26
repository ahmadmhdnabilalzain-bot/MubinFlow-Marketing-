# Framework: ACES Reference Gamut Compression in a composite

Verified: 2026-12-14 [S35604] [S35605].

## What it is

A per-pixel technical fix, not a look. It "heals" pixels outside the
AP1 gamut (negative ACEScg components from saturated LED sources and
bright blue lights), which break keys, blurs and scales [S35604].
It replaces the deprecated Blue Light Artifact LMT, which touched
every pixel; the RGC leaves colours inside a zone of trust alone.

Fixed constants [S35605]: threshold t = 0.815 (cyan), 0.803 (magenta),
0.880 (yellow); limit l = 1.147, 1.264, 1.312; power p = 1.2. The
thresholds keep the ColorChecker Classic 24 unchanged. The limits
bring the gamuts of every camera with an official ACES IDT (ARRI,
RED, Canon, Sony, Panasonic) inside AP1, so ACEScg stays positive.
A value at the limit is compressed to 1.0, so values beyond a limit
stay outside AP1.

Transform ID: `urn:ampas:aces:transformId:v2.0:Look.Academy.`
`ReferenceGamutCompress.a2.v1` (one string, no break) [S35605].
It is a look transform that goes first, straight after the IDT, not
last before the output transform.

## Where it is applied, where it is not

1. VFX pulls arrive in AP0 without it. Do not ask a grading artist or
   lab to bake it into a pull [S35604].
2. Apply it in the comp where the whole chain benefits: usually the
   first node. Do a despill on a screen before it, on the original
   values, because the compression changes edge colour; keep both
   versions in the graph and choose per operation [S35604].
3. Deliver with it applied. Everything returned to finishing is
   marked "RGC applied" in the return note, so nobody applies it twice.
4. Order matters: scaling before or after it gives different pixels.
   Apply before any scale, grade or blur [S35604].

## What is not baked and not inverted

- Not baked into the pulls sent out [S35604].
- Not inverted before delivery [S35604]. Think of it as a despill
  that is part of the comp. Inverting can send extreme values from
  elements that never had it (CG built in ACEScg).
- Not in a 3D LUT if the work must be reversed: a LUT version is
  non-invertible, because interpolation error at the boundary stops
  an accurate inverse, even at 65 x 65 x 65 with tetrahedral
  interpolation [S35604] [S35605].
- A LUT input shaper must cover negative values. ACEScct and a log2
  shaper do not [S35604] [S35605].
- A parametric version is a creative tool outside published ACES
  workflows: track it by hand [S35604].

An inverse exists (Equation 4b) for edge cases only [S35605].

## The return note

Write in the pass, per shot: pull colour space; RGC applied by us at
node name, yes or no; despill before or after; working space; file
colour tag (see [OpenEXR](openexr-compression-and-metadata.md)).
Worked case: a Ramadan plate has a neon sign (blue LED) in it.
A key fringes blue-magenta. The composite pass pulls in AP0, applies the
RGC at the top of the graph, despills the green screen from the
untouched copy, then merges. The return note says "RGC applied, not
inverted"; the grade pass then skips it for this shot
(`../../colour-grading/SKILL.md`, ACES output transforms and VFX returns).

## Failure modes

- Applied twice (once by us, once in finishing).
- Inverted "to give back the pull".
- A despill after the RGC that shifts the edge.
- A parametric version used and not recorded.
