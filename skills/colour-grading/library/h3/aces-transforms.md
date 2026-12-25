# ACES by transform: IDT, working spaces, output transform

Verified: 2026-12-14

When you need X, read from the line of Y:
- What each ACES encoding is for: "The encodings".
- What the input and output transforms do: "Transforms".
- ACES 1.3 against ACES 2.0 on a real value: "Ran here".
- Whether to use ACES at all for a brief: "Choosing".

## When to use

Use when a project needs a scene-referred pipeline across cameras, CG
and generated plates, or a cinema or HDR master with several outputs.
Blender's side is `../../../blender/SKILL.md`; the pack's own
pipeline text is `frameworks/colour-pipeline.md`.

## The encodings

- ACES2065-1: linear, AP0 primaries (they enclose the whole visible
  locus), white point x 0.32168, y 0.33767; the interchange and
  archive form [S7007].
- ACEScg: linear on AP1 primaries, 16-bit or 32-bit float, negatives
  allowed; the working space for CG rendering and compositing
  [S7004].
- ACEScct: log-like with a toe, AP1, break point 0.0078125; for
  grading controls, transient, never a delivery or archive file
  [S7003]. Above the break it equals ACEScc; below it the toe makes
  lifted shadows "milk" more like a film scan, which colourists asked
  for [S7003]. The ACEScct value of mid grey is 0.4136 (checked below).
- ACEScc: pure log, no toe; use where a system needs it. Resolve
  offers both ACEScc and ACEScct as grading spaces [S7010].

Rule: render and composite in ACEScg, grade in ACEScct, archive in
ACES2065-1 half-float EXR. Start: set one working space per project
and write it in the grade pass. Depart when: the client is SDR-only
and nothing leaves the pack's two engines; then a display-referred
Rec. 709 route (`two-engines.md`) is less work and loses nothing.

## Transforms

- Input transform (IDT): linearises, white balances, clips, and
  encodes camera RGB as ACES relative exposure [S7006]. Resolve lists
  IDTs by camera family, plus P3, Rec. 2020, PQ and HLG variants and
  a Rec. 709 IDT [S7010].
- Output transform: a Rendering Transform (tone and gamut mapping for
  a peak luminance and limiting gamut) plus a Display Encoding
  Transform [S7005]. ACES 2.0 is selectable in Resolve beside 1.0.3,
  1.1, 1.2 and 1.3 [S7010].
- AMF: for ACES 1.3 and later Resolve can take an ACES metadata file so
  the transform choices travel with the project [S7010].

Rule: the output transform decides how highlights and saturated
colour are treated; it is not a neutral step. Changing the version
changes every graded frame (see the run below), so freeze the version
in the grade pass and in the brief.

## Ran here

Environment: Python 3.13, opencolorio 2.6.0 (PyPI), whose built-in
configs `cg-config-v2.2.0_aces-v1.3_ocio-v2.4` (ACES 1.3) and
`cg-config-v4.0.0_aces-v2.0_ocio-v2.5` (ACES 2.0) load by name [S7008].

    import PyOpenColorIO as ocio
    c = ocio.Config.CreateFromFile("ocio://cg-config-v2.2.0_aces-v1.3"
                                   "_ocio-v2.4")
    p = c.getProcessor("ACEScg", "ACEScct").getDefaultCPUProcessor()
    print(p.applyRGB([0.18, 0.18, 0.18]))   # 0.4136 each

Results:
- ACEScg 0.18 gives ACEScct 0.4136 and back to 0.18 in both configs.
- Pure Rec. 709 red (1, 0, 0) is ACEScg (0.6131, 0.0702, 0.0206).
- Through the sRGB display and the default SDR view, ACEScg grey 0.18
  becomes 0.356 (ACES 1.3) and 0.349 (ACES 2.0); grey 1.0 becomes
  0.812 and 0.707; grey 16.0 becomes 0.9997 and 0.975.
- A saturated ACEScg red (0.6, 0.02, 0.02) leaves ACES 1.3 as
  (0.799, -0.412, 0.038): a negative green, an out-of-gamut value. In
  ACES 2.0 it leaves as (0.721, 0.006, 0.135): inside the gamut.
- Baked with the OCIO baker, ACEScct to the Rec. 1886 Rec. 709
  display, 33-point cube: 35,938 lines, a valid `.cube` for a tool
  that cannot run OCIO [S7009]. Black stays 0.0, 0.0, 0.0.

What it means: ACES 2.0 renders highlights slightly lower and keeps
saturated colour inside the display gamut; a brand red pushed hard in
ACES 1.3 can clip a channel, in ACES 2.0 it bends. Neither is the
"true" colour; both are renderings.

## Choosing

- Mixed sources (cinema camera, phone log, Blender renders, generated
  plates) and more than one deliverable (SDR, HDR, cinema): ACES in
  ACEScg plus ACEScct, with ACES 2.0 for new work and the project's
  version frozen.
- A project that must match grades made earlier in ACES 1.3: stay in
  1.3; do not upgrade mid-series.
- One phone clip for a social post: not ACES. Resolve's own colour
  management (`resolve-colour-management.md`) or a plain Rec. 709
  route is quicker and equal in result.
- Not suited: ACEScct as a delivery format (it is transient) [S7003],
  or an ACES output transform used as a "look".

Trap: stacking a display LUT on an ACES output transform: the image is
rendered twice, shadows crush and saturation runs high.

Needs the owner: nothing; ACES and OpenColorIO are free. Resolve
Studio features named elsewhere in this folder are a separate call.
