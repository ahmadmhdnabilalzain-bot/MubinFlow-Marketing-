# Compositor nodes: colour

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: colour-adjust nodes and their parameters, defaults and choices.

In 5.3 most node settings are input sockets, not properties: set
`node.inputs['Threshold'].default_value`; menu choices are string sockets that
accept the display name and list the valid choices in the error when wrong
[S40]. Defaults below are the socket defaults of a new node; the list after
`of` is the choice set [S40].

Fits: colour-adjust nodes and their parameters, defaults and choices.

Not for: alpha, maths and filter nodes, input and output nodes, or keying and
transform nodes, which have their own compositor-nodes files.

## Order of a grade

- Convert the plate into the working space first (Convert Colorspace names
  every colour space in the bundled configuration, including ACEScg, ACEScc,
  ACEScct, ARRI LogC3 and LogC4, Apple Log, CanonLog2 and 3, D-Log, DaVinci
  Intermediate and Khronos PBR Neutral) [S40].
- Exposure, white balance and contrast, then colour balance, then curves, then
  the look; grain after.
- Convert to Display bakes a view and display transform into the image; use it
  only at the end, never in the middle of a chain [S40][judgment].
- The engine's grade nodes are CDL, contrast, saturation and a look table; the
  nodes here are for separate passes (engine-support.md).

## Nodes

### Brightness/Contrast (`BrightContrast`)

Inputs: Image (1,1,1,1); Brightness 0; Contrast 0
Outputs: Image

### Color Balance (`ColorBalance`)

Inputs: Image (1,1,1,1); Factor 1; Type 'Lift/Gamma/Gain' of [Lift/Gamma/Gain,
  Offset/Power/Slope (ASC-CDL), White Point]; Lift 0; Lift (1,1,1,1); Gamma 1;
  Gamma (1,1,1,1); Gain 1; Gain (1,1,1,1); Offset 0; Offset (0,0,0,1); Power 1;
  Power (1,1,1,1); Slope 1; Slope (1,1,1,1); Temperature 6500; Tint 10;
  Temperature 6500; Tint 10
Outputs: Image
- `input_whitepoint` (float; default (0,0,0)): The color which gets mapped to
  white (automatically converted to/from temperature and tint)
- `output_whitepoint` (float; default (0,0,0)): The color which gets white gets
  mapped to (automatically converted to/from temperature and tint)

### Color Correction (`ColorCorrection`)

Inputs: Image (1,1,1,1); Mask 1; Saturation 1; Contrast 1; Gamma 1; Gain 1;
  Offset 0; Saturation 1; Contrast 1; Gamma 1; Gain 1; Offset 0; Saturation 1;
  Contrast 1; Gamma 1; Gain 1; Offset 0; Saturation 1; Contrast 1; Gamma 1;
  Gain 1; Offset 0; Midtones Start 0.2; Midtones End 0.7; Red True; Green True;
  Blue True
Outputs: Image

### RGB Curves (`CurveRGB`)

Inputs: Image (1,1,1,1); Factor 1; Black Level (0,0,0,1); White Level (1,1,1,1)
Outputs: Image
- `mapping` (pointer)

### Hue Correct (`HueCorrect`)

Inputs: Image (1,1,1,1); Factor 1
Outputs: Image
- `mapping` (pointer)

### Hue/Saturation/Value (`HueSat`)

Inputs: Image (1,1,1,1); Hue 0.5; Saturation 1; Value 1; Factor 1
Outputs: Image

### Invert Color (`Invert`)

Inputs: Color (1,1,1,1); Factor 1; Invert Color True; Invert Alpha False
Outputs: Color

### Exposure (`Exposure`)

Inputs: Image (1,1,1,1); Exposure 0
Outputs: Image

### Posterize (`Posterize`)

Inputs: Image (1,1,1,1); Steps 8
Outputs: Image

### Tonemap (`Tonemap`)

Inputs: Image (1,1,1,1); Type 'R/D Photoreceptor' of [R/D Photoreceptor, Rh
  Simple]; Key 0.18; Balance 1; Gamma 1; Intensity 0; Contrast 0; Light
  Adaptation 0; Chromatic Adaptation 0
Outputs: Image

### Convert Colorspace (`ConvertColorSpace`)

Inputs: Image (1,1,1,1)
Outputs: Image
- `from_color_space` (enum; default NONE) | ACES 1.3 sRGB, ACES 2.0 sRGB,
  ACES2065-1, ACEScc, ACEScct, ACEScg, ADX10, ADX16, ARRI LogC3 (EI800), ARRI
  LogC4, AgX Base sRGB, AgX Log, Apple Log, Apple Log 2, BMDFilm WideGamut
  Gen5, CanonLog2 CinemaGamut D55, CanonLog3 CinemaGamut D55, D-Log D-Gamut,
  DaVinci Intermediate WideGamut, Display P3, Filmic Log, Filmic sRGB, Gamma
  1.8 Encoded Rec.709, Gamma 2.2 Encoded AP1, Gamma 2.2 Encoded AdobeRGB, Gamma
  2.2 Encoded Rec.709, Gamma 2.4 Encoded Rec.709, Khronos PBR Neutral sRGB,
  Linear ARRI Wide Gamut 3, Linear ARRI Wide Gamut 4, Linear Adobe RGB, Linear
  Apple Wide Gamut, Linear BMD WideGamut Gen5, Linear CIE-XYZ D65, Linear
  CIE-XYZ E, Linear CinemaGamut D55, Linear D-Gamut, Linear DCI-P3 D65, Linear
  DaVinci WideGamut, Linear FilmLight E-Gamut, Linear REDWideGamutRGB, Linear
  Rec.2020, Linear Rec.709, Linear S-Gamut3, Linear S-Gamut3.Cine, Linear
  V-Gamut, Linear Venice S-Gamut3, Linear Venice S-Gamut3.Cine, Log3G10
  REDWideGamutRGB, Non-Color, Rec.1886, Rec.2020, Rec.2100-HLG, Rec.2100-PQ,
  Rec.709-A, S-Log3 S-Gamut3, S-Log3 S-Gamut3.Cine, S-Log3 Venice S-Gamut3,
  S-Log3 Venice S-Gamut3.Cine, V-Log V-Gamut, sRGB, sRGB Encoded AP1, sRGB
  Encoded P3-D65, scene_linear: Color space of the input image
- `from_interop_id` (enum; default NONE) | NONE, blender:agxlog_rec2020_scene,
  blender:filmiclog_rec709_scene, blender:g1961_rec709_display,
  blender:g24_rec2020_display, blender:lin_ciexyze_scene,
  blender:lin_egamut_scene, data, g18_rec709_scene, g22_adobergb_scene,
  g22_ap1_scene, g22_rec709_scene, g24_rec709_display, g24_rec709_scene,
  hlg_rec2020_display, lin_adobergb_scene, lin_ap0_scene, lin_ap1_scene,
  lin_ciexyzd65_scene, lin_p3d65_scene, lin_rec2020_scene, lin_rec709_scene,
  ocio:acescc_ap1_scene, ocio:acescct_ap1_scene, ocio:adx10_apd_scene,
  ocio:adx16_apd_scene, ocio:applelog_applewg_scene,
  ocio:applelog_rec2020_scene, ocio:arrilogc3_awg3_scene,
  ocio:arrilogc4_awg4_scene, ocio:bmdfilm5_wg5_scene,
  ocio:canonlog2_cgamutd55_scene, ocio:canonlog3_cgamutd55_scene,
  ocio:davinci_dwg_scene, ocio:djilog_dgamut_scene, ocio:lin_awg3_scene,
  ocio:lin_awg4_scene, ocio:lin_bmdwg5_scene, ocio:lin_cgamutd55_scene,
  ocio:lin_dgamut_scene, ocio:lin_dwg_scene, ocio:lin_rwg_scene,
  ocio:lin_sgamut3_scene, ocio:lin_sgamut3cine_scene,
  ocio:lin_sgamut3cinevenice_scene, ocio:lin_sgamut3venice_scene,
  ocio:lin_vgamut_scene, ocio:linear_applewg_scene, ocio:redlog3g10_rwg_scene,
  ocio:slog3_sgamut3_scene, ocio:slog3_sgamut3cine_scene,
  ocio:slog3_sgamut3cinevenice_scene, ocio:slog3_sgamut3venice_scene,
  ocio:vlog_vgamut_scene, pq_rec2020_display, srgb_ap1_scene,
  srgb_p3d65_display, srgb_p3d65_scene, srgb_rec709_display,
  g22_rec709_display, lin_p3d65_display, lin_rec2020_display,
  lin_rec709_display, srgb_rec709_scene: Interop ID of the input color space
- `to_color_space` (enum; default NONE) | ACES 1.3 sRGB, ACES 2.0 sRGB,
  ACES2065-1, ACEScc, ACEScct, ACEScg, ADX10, ADX16, ARRI LogC3 (EI800), ARRI
  LogC4, AgX Base sRGB, AgX Log, Apple Log, Apple Log 2, BMDFilm WideGamut
  Gen5, CanonLog2 CinemaGamut D55, CanonLog3 CinemaGamut D55, D-Log D-Gamut,
  DaVinci Intermediate WideGamut, Display P3, Filmic Log, Filmic sRGB, Gamma
  1.8 Encoded Rec.709, Gamma 2.2 Encoded AP1, Gamma 2.2 Encoded AdobeRGB, Gamma
  2.2 Encoded Rec.709, Gamma 2.4 Encoded Rec.709, Khronos PBR Neutral sRGB,
  Linear ARRI Wide Gamut 3, Linear ARRI Wide Gamut 4, Linear Adobe RGB, Linear
  Apple Wide Gamut, Linear BMD WideGamut Gen5, Linear CIE-XYZ D65, Linear
  CIE-XYZ E, Linear CinemaGamut D55, Linear D-Gamut, Linear DCI-P3 D65, Linear
  DaVinci WideGamut, Linear FilmLight E-Gamut, Linear REDWideGamutRGB, Linear
  Rec.2020, Linear Rec.709, Linear S-Gamut3, Linear S-Gamut3.Cine, Linear
  V-Gamut, Linear Venice S-Gamut3, Linear Venice S-Gamut3.Cine, Log3G10
  REDWideGamutRGB, Non-Color, Rec.1886, Rec.2020, Rec.2100-HLG, Rec.2100-PQ,
  Rec.709-A, S-Log3 S-Gamut3, S-Log3 S-Gamut3.Cine, S-Log3 Venice S-Gamut3,
  S-Log3 Venice S-Gamut3.Cine, V-Log V-Gamut, sRGB, sRGB Encoded AP1, sRGB
  Encoded P3-D65, scene_linear: Color space of the output image
- `to_interop_id` (enum; default NONE) | NONE, blender:agxlog_rec2020_scene,
  blender:filmiclog_rec709_scene, blender:g1961_rec709_display,
  blender:g24_rec2020_display, blender:lin_ciexyze_scene,
  blender:lin_egamut_scene, data, g18_rec709_scene, g22_adobergb_scene,
  g22_ap1_scene, g22_rec709_scene, g24_rec709_display, g24_rec709_scene,
  hlg_rec2020_display, lin_adobergb_scene, lin_ap0_scene, lin_ap1_scene,
  lin_ciexyzd65_scene, lin_p3d65_scene, lin_rec2020_scene, lin_rec709_scene,
  ocio:acescc_ap1_scene, ocio:acescct_ap1_scene, ocio:adx10_apd_scene,
  ocio:adx16_apd_scene, ocio:applelog_applewg_scene,
  ocio:applelog_rec2020_scene, ocio:arrilogc3_awg3_scene,
  ocio:arrilogc4_awg4_scene, ocio:bmdfilm5_wg5_scene,
  ocio:canonlog2_cgamutd55_scene, ocio:canonlog3_cgamutd55_scene,
  ocio:davinci_dwg_scene, ocio:djilog_dgamut_scene, ocio:lin_awg3_scene,
  ocio:lin_awg4_scene, ocio:lin_bmdwg5_scene, ocio:lin_cgamutd55_scene,
  ocio:lin_dgamut_scene, ocio:lin_dwg_scene, ocio:lin_rwg_scene,
  ocio:lin_sgamut3_scene, ocio:lin_sgamut3cine_scene,
  ocio:lin_sgamut3cinevenice_scene, ocio:lin_sgamut3venice_scene,
  ocio:lin_vgamut_scene, ocio:linear_applewg_scene, ocio:redlog3g10_rwg_scene,
  ocio:slog3_sgamut3_scene, ocio:slog3_sgamut3cine_scene,
  ocio:slog3_sgamut3cinevenice_scene, ocio:slog3_sgamut3venice_scene,
  ocio:vlog_vgamut_scene, pq_rec2020_display, srgb_ap1_scene,
  srgb_p3d65_display, srgb_p3d65_scene, srgb_rec709_display,
  g22_rec709_display, lin_p3d65_display, lin_rec2020_display,
  lin_rec709_display, srgb_rec709_scene: Interop ID of the output color space

### Convert to Display (`ConvertToDisplay`)

Inputs: Image (1,1,1,1); Invert False
Outputs: Image
- `view_settings` (pointer): Color management view transform settings
- `display_settings` (pointer): Color management display device settings

## Choosing

Re-read 2026-12-14: every node name in this file was checked
against the identifiers of `bpy` 5.3.1 (0 unknown of 9 listed)
[S13921].

- A plate in a camera log space: Convert Colorspace to the working
  space first; not a grade on the raw log values.
- A balance of exposure, white and contrast: do it before colour
  balance and curves; not curves first.
- A look from the grade pass: a look table (OCIO file transform);
  not hand-matched sliders.
- A finished frame for a file: Convert to Display at the very end;
  never mid-chain, which bakes the view twice.
- Near alternative: the finishing engine's own grade (CDL, contrast,
  saturation, look table, engine-support.md) for a whole-clip grade;
  these nodes are for passes the engine refuses.
