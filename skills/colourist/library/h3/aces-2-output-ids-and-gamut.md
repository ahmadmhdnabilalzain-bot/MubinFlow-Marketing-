# ACES 2.0 output transforms, IDs, gamut compression, looks

Verified: 2026-12-14 [S35803][S35804][S35805]

Read to name an ACES 2.0 output transform in a pass or an AMF, to
handle VFX pulls and returns, or to replace a legacy look. Encodings
and the 1.3 against 2.0 run are in `aces-transforms.md`; the Resolve
set-up is `../../playbooks/resolve-node-finishing.md`. EXR files and
their delivery form belong to the compositor pack:
the compositor pack's `SKILL.md` (cinema delivery EXR in ACEScg).

## Transform ID, the format

`urn:ampas:aces:transformId:v2.0:` then
`TransformType.Namespace.Name.a2.vN` [S35803]:

- TransformType: `Output`, `InvOutput`, `Look`, `InvLook`, `CSC`,
  `Input`, `Lib`, `Util`. `Output` replaces the ACES 1 `RRTODT`
  token [S35803].
- Namespace `Academy` is reserved for Academy transforms [S35803].
- `a2` is the ACES major version; `v1`, `v2` the transform's own
  version [S35803].
- Previous URN: `urn:ampas:aces:transformId:v1.5:` [S35803].
- Output names read `LimitingPrimaries-White_###nit_in_
  EncodingPrimaries-White_TransferFunction` [S35803].
- The user-facing name is separate (`ACESuserName`) and is what
  menus show; the ID is what an AMF and a grade-pass record
  [S35803].

## Output transforms in the OCIO ACES 2.0 config

`cg-config-v4.0.0_aces-v2.0_ocio-v2.5` carries these IDs
(`Output.Academy.` prefix, `.a2.v1` suffix, after the URN) [S35805]:

- SDR: `Rec709-D65_100nit_in_Rec709-D65_BT1886`;
  `Rec709-D65_100nit_in_Rec709-D65_sRGB-Piecewise`;
  `Rec709-D65_100nit_in_Rec709-D65_Gamma2pt2`;
  `P3-D65_100nit_in_P3-D65_sRGB-Piecewise`.
- Cinema: `P3-D65_48nit_in_P3-D65_Gamma2pt6`;
  `P3-D65_48nit_in_XYZ-E_Gamma2pt6`.
- HDR PQ: `P3-D65_1000nit_in_P3-D65_ST2084`;
  `P3-D65_1000nit_in_Rec2100-D65_ST2084`;
  `Rec2100-D65_1000nit_in_Rec2100-D65_ST2084`; also 500, 2 000 and
  4 000 nit versions of both families, and `P3-D65_108nit_in_
  P3-D65_ST2084`.
- HDR HLG: `P3-D65_1000nit_in_Rec2100-D65_HLG`.
- SDR inside an HDR container: `Rec709-D65_100nit_in_Rec2100-D65_
  ST2084` and `Rec709-D65_100nit_in_P3-D65_ST2084`.
- The config's views: "ACES 2.0 - SDR 100 nits (Rec.709)", "(P3 D65)",
  "HDR 1000 nits (P3 D65)" and "(Rec.2020)" [S35805].

Preset ranges [S35803]: Rec.709 at 48 or 100 nit; P3 at 48, 100, 108,
300, 500, 1 000, 2 000 or 4 000 nit; Rec.2020 at 500, 1 000, 2 000 or
4 000 nit; each with a D65 or ACES (about D60) creative white. Encoding
primaries: Rec.709 or sRGB, P3, Rec.2100, XYZ. Inverse EOTFs: linear,
ST 2084, HLG, gamma 2.6, BT.1886 (gamma 2.4), gamma 2.2, sRGB
piecewise. Not every combination exists as a file: choose from the
config's list and copy the ID exactly.

Rule: the ID goes in the grade-pass beside the view name; "ACES 2.0
SDR" alone is not a hand-off: three IDs share the Rec.709, 100 nit
limit and differ only in encoding (BT.1886, gamma 2.2, sRGB).

## What changed inside an output transform

ACES 2 translates ACES RGB to a JMh space (a simplified Hellwig 2022
colour appearance model): tone scale on J only, chroma compression on
M only, then gamut compression on J and M, then JMh to the limiting
RGB [S35803]. ACES 1 applied tone mapping to AP1 RGB channels
[S35803]. So gamut compression is inside the ACES 2 rendering; an
extra display compression step in the grade is a second pass.

## VFX pulls and returns (Reference Gamut Compression)

The Reference Gamut Compression (RGC), from ACES 1.3, heals out-of-
gamut values (bright saturated LED sources): a technical correction
with fixed thresholds, not a look [S35804]. In the OCIO config it is
`Look.Academy.ReferenceGamutCompress.a2.v1` with an `InvLook` form
[S35805]. Rules [S35804]:

1. Apply it directly after the input transform, before scaling,
   grading or other finishing.
2. Frame pulls for VFX are not baked with it and are debayered to
   AP0; VFX apply it where their node tree needs.
3. Returns from VFX have it baked in: mark them, and never apply it
   a second time on the finishing timeline.
4. Do not invert it for delivery: CGI made in ACEScg and never
   compressed can produce extreme values on inversion.
5. Editorial proxies carry it, as on set, so they match dailies.
6. Track it in an AMF where the tools read it; incorrect metadata is
   worse than none, so also write it in the shot list.

Worked case: 40 shots return from VFX; 6 are new, 34 are plates with
the RGC baked in. The finishing timeline has it on at project level.
Step: switch it off per clip on the 34 returns, keep it on for the
6 untouched plates, list the 34 in the pass. Done when a reviewer can
tell, for every shot, whether the compression was applied once.

## Replacing legacy looks

The "blue light artifact" LMT was a temporary fix that changed every
pixel; the RGC replaces and deprecates it because it alters only the
problem pixels [S35804]. A Look Transform (LMT) is a preset
full-frame modification carried in the Common LUT Format; it sits
after the grade and before the output transform, and a CDL written
over a look is valid only with that look [S35804].

Replacement steps:
1. Find the legacy LMT in the project (a file or an AMF entry) and
   its use (artifact fix or creative look).
2. Artifact fix: remove it, apply the RGC after the input transform,
   then re-read the same frames (bright LED, police lights).
3. Creative look: keep it, but state it is a look and keep it out of
   technical correction; protect its input range (no strong CDL power
   before it, which distorts the values it expects) [S35804].
4. Archive every look in the project: a look cannot be rebuilt from the
   output [S35804].
5. Write both IDs, old and new, in the pass.

## Checks

1. Output ID copied from the config, with view name.
2. Gamut compression once, and where (after the input transform).
3. Pulls not baked; returns marked; no double application.
4. No inversion of the RGC for delivery.
5. Every look is archived, and CDLs name the look they sit on.
