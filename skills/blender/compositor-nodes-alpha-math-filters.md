# Compositor nodes: alpha, maths, filters and blurs

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: alpha handling, shared maths nodes, blurs, glare, defocus, denoise.

In 5.3 most node settings are input sockets, not properties: set
`node.inputs['Threshold'].default_value`; menu choices are string sockets that
accept the display name and list the valid choices in the error when wrong
[S40]. Defaults below are the socket defaults of a new node; the list after
`of` is the choice set [S40].

## Notes

- Mix, Math, Map Range, Clamp, Color Ramp, RGB Curves and Gamma are shader-type
  nodes shared with the compositor; add them with their `ShaderNode` ids [S40].
- Glare: Type is Bloom, Ghosts, Streaks, Fog Glow, Simple Star, Sun Beams or
  Kernel; Threshold above 1 keeps it to true highlights in scene-linear
  [S40][S31].
- Denoise: give Albedo and Normal for detail; Prefilter Accurate is sharper and
  slower than Fast [S40][S32]. `render.compositor_denoise_device` and the
  quality settings pick where and how it runs (render-output-settings.md)
  [S40].
- Defocus: post-process DoF from a Z input; `f_stop` 128 is no blur and half
  the value doubles the blur radius [S40][S29].

## Alpha, maths and switches

### Alpha Over (`AlphaOver`)

Inputs: Background (1,1,1,1); Foreground (1,1,1,1); Factor 1; Type 'Over' of
  [Over, Disjoint Over, Conjoint Over]; Straight Alpha False
Outputs: Image

### Depth Combine (`Zcombine`)

Inputs: A (1,1,1,1); Depth A 1; B (1,1,1,1); Depth B 1; Use Alpha False; Anti-
  Alias True
Outputs: Result, Depth

### Set Alpha (`SetAlpha`)

Inputs: Image (1,1,1,1); Alpha 1; Type 'Apply Mask' of [Apply Mask, Replace
  Alpha]
Outputs: Image

### Alpha Convert (`PremulKey`)

Inputs: Image (1,1,1,1); Type 'To Premultiplied' of [To Premultiplied, To
  Straight]
Outputs: Image

### RGB to BW (`RGBToBW`)

Inputs: Image (0.8,0.8,0.8,1)
Outputs: Val

### Levels (`Levels`)

Inputs: Image (0,0,0,1); Channel 'Combined' of [Combined, Red, Green, Blue,
  Luminance]
Outputs: Mean, Standard Deviation, Minimum, Maximum

### Normalize (`Normalize`)

Inputs: Value 1
Outputs: Value

### Normal (`Normal`)

Outputs: Normal

### Combine Color (`CombineColor`)

Inputs: Red 0; Green 0; Blue 0; Alpha 1
Outputs: Image
- `mode` (enum; default RGB) | RGB, HSV, HSL, YCC, YUV: Mode of color
  processing
- `ycc_mode` (enum; default ITUBT709) | ITUBT601, ITUBT709, JFIF: Color space
  used for YCbCrA processing

### Separate Color (`SeparateColor`)

Inputs: Image (1,1,1,1)
Outputs: Red, Green, Blue, Alpha
- `mode` (enum; default RGB) | RGB, HSV, HSL, YCC, YUV: Mode of color
  processing
- `ycc_mode` (enum; default ITUBT709) | ITUBT601, ITUBT709, JFIF: Color space
  used for YCbCrA processing

### Switch (`Switch`)

Inputs: Switch False; Off (0.8,0.8,0.8,1); On (0.8,0.8,0.8,1)
Outputs: Image

### Switch View (`SwitchView`)

Inputs: left (0,0,0,1); right (0,0,0,1)
Outputs: Image

### Mix (`ShaderNodeMix`)

Inputs: Factor 1; Factor (0.5,0.5,0.5); A 0; B 0; A (0,0,0); B (0,0,0); A
  (0.5,0.5,0.5,1); B (0.5,0.5,0.5,1); A (0,0,0); B (0,0,0)
Outputs: Result, Result, Result, Result
- `data_type` (enum; default FLOAT) | FLOAT, VECTOR, RGBA, ROTATION
- `factor_mode` (enum; default UNIFORM) | UNIFORM, NON_UNIFORM
- `blend_type` (enum; default MIX) | MIX, DARKEN, MULTIPLY, BURN, LIGHTEN,
  SCREEN, DODGE, ADD, OVERLAY, SOFT_LIGHT, LINEAR_LIGHT, DIFFERENCE, EXCLUSION,
  SUBTRACT, DIVIDE, HUE, SATURATION, COLOR, VALUE
- `clamp_factor` (boolean; default on): Clamp the factor to [0,1] range
- `clamp_result` (boolean; default off): Clamp the result to [0,1] range

### Mix (Legacy) (`ShaderNodeMixRGB`)

Inputs: Factor 0.5; Color1 (0.5,0.5,0.5,1); Color2 (0.5,0.5,0.5,1)
Outputs: Color
- `blend_type` (enum; default MIX) | MIX, DARKEN, MULTIPLY, BURN, LIGHTEN,
  SCREEN, DODGE, ADD, OVERLAY, SOFT_LIGHT, LINEAR_LIGHT, DIFFERENCE, EXCLUSION,
  SUBTRACT, DIVIDE, HUE, SATURATION, COLOR, VALUE
- `use_alpha` (boolean; default off): Include alpha of second input in this
  operation
- `use_clamp` (boolean; default off): Clamp result of the node to 0.0 to 1.0
  range

### Math (`ShaderNodeMath`)

Inputs: Value 0.5; Value 0.5; Value 0.5
Outputs: Value
- `operation` (enum; default ADD) | ADD, SUBTRACT, MULTIPLY, DIVIDE,
  MULTIPLY_ADD, POWER, LOGARITHM, SQRT, INVERSE_SQRT, ABSOLUTE, EXPONENT,
  MINIMUM, MAXIMUM, LESS_THAN, GREATER_THAN, SIGN, COMPARE, SMOOTH_MIN,
  SMOOTH_MAX, ROUND, FLOOR, CEIL, TRUNC, FRACT, MODULO, FLOORED_MODULO, WRAP,
  SNAP, PINGPONG, SINE, COSINE, TANGENT, ARCSINE, ARCCOSINE, ARCTANGENT,
  ARCTAN2, SINH, COSH, TANH, RADIANS, DEGREES
- `use_clamp` (boolean; default off): Clamp result of the node to 0.0 to 1.0
  range

### Map Range (`ShaderNodeMapRange`)

Inputs: Value 1; From Min 0; From Max 1; To Min 0; To Max 1; Steps 4; Vector
  (0,0,0); From Min (0,0,0); From Max (1,1,1); To Min (0,0,0); To Max (1,1,1);
  Steps (4,4,4)
Outputs: Result, Vector
- `clamp` (boolean; default on): Clamp the result to the target range [To Min,
  To Max]
- `interpolation_type` (enum; default LINEAR) | LINEAR, STEPPED, SMOOTHSTEP,
  SMOOTHERSTEP
- `data_type` (enum; default FLOAT) | FLOAT, FLOAT_VECTOR

### Clamp (`ShaderNodeClamp`)

Inputs: Value 1; Min 0; Max 1
Outputs: Result
- `clamp_type` (enum; default MINMAX) | MINMAX, RANGE

### Color Ramp (`ShaderNodeValToRGB`)

Inputs: Factor 0.5
Outputs: Color, Alpha

### RGB Curves (`ShaderNodeRGBCurve`)

Inputs: Factor 1; Color (1,1,1,1)
Outputs: Color

### Gamma (`ShaderNodeGamma`)

Inputs: Color (1,1,1,1); Gamma 1
Outputs: Color

## Filters and blurs

### Blur (`Blur`)

Inputs: Image (1,1,1,1); Size (0,0); Type 'Gaussian' of [Flat, Tent, Quadratic,
  Cubic, Gaussian, Fast Gaussian, Catrom, Mitch]; Extend Bounds False;
  Separable True
Outputs: Image

### Bokeh Blur (`BokehBlur`)

Inputs: Image (0.8,0.8,0.8,1); Bokeh (1,1,1,1); Size 0; Mask 1; Extend Bounds
  False
Outputs: Image

### Bilateral Blur (`Bilateralblur`)

Inputs: Image (1,1,1,1); Determinator (1,1,1,1); Size 0; Threshold 0.1
Outputs: Image

### Directional Blur (`DBlur`)

Inputs: Image (1,1,1,1); Samples 1; Center (0.5,0.5); Rotation 0; Scale 1;
  Amount 0; Direction 0
Outputs: Image

### Defocus (`Defocus`)

Inputs: Image (1,1,1,1); Z 1
Outputs: Image
- `bokeh` (enum; default CIRCLE) | OCTAGON, HEPTAGON, HEXAGON, PENTAGON,
  SQUARE, TRIANGLE, CIRCLE
- `angle` (float; default 0; range 0..1.571): Bokeh shape rotation offset
- `f_stop` (float; default 128; range 0..128): Amount of focal blur, 128
  (infinity) is perfect focus, half the value doubles the blur radius
- `blur_max` (float; default 16; range 0..1e+04): Blur limit, maximum CoC
  radius
- `use_zbuffer` (boolean; default off): Disable when using an image as input
  instead of actual z-buffer (auto enabled if node not image based, eg. time
  node)
- `z_scale` (float; default 1; range 0..1000): Scale the Z input when not using
  a z-buffer, controls maximum blur designated by the color white or input
  value 1

### Denoise (`Denoise`)

Inputs: Image (1,1,1,1); Albedo (1,1,1,1); Normal (0,0,0); HDR True; Prefilter
  'Accurate' of [None, Fast, Accurate]; Quality 'Follow Scene' of [Follow
  Scene, High, Balanced, Fast]
Outputs: Image

### Despeckle (`Despeckle`)

Inputs: Image (1,1,1,1); Factor 1; Color Threshold 0.5; Neighbor Threshold 0.5
Outputs: Image

### Dilate/Erode (`DilateErode`)

Inputs: Mask 0; Size 0; Type 'Steps' of [Steps, Threshold, Distance, Feather];
  Falloff Size 0; Falloff 'Smooth' of [Smooth, Sphere, Root, Inverse Square,
  Sharp, Linear]
Outputs: Mask

### Filter (`Filter`)

Inputs: Image (1,1,1,1); Factor 1; Type 'Soften' of [Soften, Box Sharpen,
  Diamond Sharpen, Laplace, Sobel, Prewitt, Kirsch, Shadow]
Outputs: Image

### Glare (`Glare`)

Inputs: Image (1,1,1,1); Type 'Streaks' of [Bloom, Ghosts, Streaks, Fog Glow,
  Simple Star, Sun Beams, Kernel]; Quality 'Medium' of [High, Medium, Low];
  Threshold 1; Smoothness 0.1; Clamp False; Maximum 10; Strength 1; Saturation
  1; Tint (1,1,1,1); Size 0.5; Streaks 4; Streaks Angle 0; Iterations 3; Fade
  0.9; Color Modulation 0.25; Diagonal True; Sun Position (0.5,0.5); Jitter 0;
  Kernel Data Type 'Float' of [Float, Color]; Kernel 0; Kernel (0.8,0.8,0.8,1)
Outputs: Image, Glare, Highlights

### Inpaint (`Inpaint`)

Inputs: Image (1,1,1,1); Size 0
Outputs: Image

### Kuwahara (`Kuwahara`)

Inputs: Image (1,1,1,1); Size 6; Type 'Anisotropic' of [Classic, Anisotropic];
  Uniformity 4; Sharpness 1; Eccentricity 1; High Precision False
Outputs: Image

### Pixelate (`Pixelate`)

Inputs: Color (0.8,0.8,0.8,1); Size 1
Outputs: Color

### Vector Blur (`VecBlur`)

Inputs: Image (1,1,1,1); Speed (0,0,0,0); Depth 0; Samples 32; Shutter 0.5
Outputs: Image

### Anti-Aliasing (`AntiAliasing`)

Inputs: Image (1,1,1,1); Threshold 0.2; Contrast Limit 2; Corner Rounding 0.25
Outputs: Image

### Convolve (`Convolve`)

Inputs: Image (0.8,0.8,0.8,1); Kernel Data Type 'Float' of [Float, Color];
  Kernel 0; Kernel (0.8,0.8,0.8,1); Normalize Kernel True
Outputs: Image

### Displace (`Displace`)

Inputs: Image (1,1,1,1); Displacement (0,0); Interpolation 'Bilinear' of
  [Nearest, Bilinear, Bicubic, Anisotropic]; Extension X 'Clip' of [Clip,
  Extend, Repeat]; Extension Y 'Clip' of [Clip, Extend, Repeat]
Outputs: Image

### Map UV (`MapUV`)

Inputs: Image (1,1,1,1); UV (1,0,0); Interpolation 'Bilinear' of [Nearest,
  Bilinear, Bicubic, Anisotropic]; Extension X 'Clip' of [Clip, Extend,
  Repeat]; Extension Y 'Clip' of [Clip, Extend, Repeat]
Outputs: Image

## Choosing

Re-read 2026-12-14: node names checked against `bpy` 5.3.1 (0
unknown of 19 listed) [S13921].

- Layering a subject over a plate: Alpha Over with straight alpha;
  not Mix, which does not keep alpha.
- Softening a mask edge: a small blur on the mask before use; not a
  blur on the finished picture.
- A blur that must follow depth: Defocus from the Z pass or the
  camera's depth of field; not a flat Blur node.
- A fringe at the edge: Set Alpha or premultiply fixes by the
  matte's convention; check by viewing on black and white.
- Near alternative: FFmpeg `overlay`, `blur` and `alphaextract`
  (the ffmpeg pack's alpha-and-sequences.md) for plain 2D work.
