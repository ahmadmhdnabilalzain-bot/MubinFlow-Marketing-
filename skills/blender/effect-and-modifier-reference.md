# Effect strips and strip modifiers: reference

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: every parameter of an effect strip, a transition and a modifier.

Each line is `name` (type; RNA default; hard range) then enum choices after a
bar, then Blender's own description. Defaults are those of a fresh scene in bpy
5.3.1, which can differ from what the interface or an operator sets [S40].

Fits: looking up a parameter of an effect strip, a transition or a modifier.

Not for: cutting craft or deciding which effect to use, which are in vse-
cutting.md and the playbooks.

## What each effect is for

- Add, Subtract, Multiply: pixel arithmetic of two inputs; Add gives light-leak
  and flash looks.
- Alpha Over and Alpha Under: layer one input over the other with its alpha;
  the engine's layers use alpha over [S40].
- Cross and Gamma Cross: dissolves; Gamma Cross mixes in gamma space and avoids
  the dip in mid-transition brightness [judgment].
- Wipe: single, double, iris, clock; blur width and angle.
- Glow, Gaussian Blur, Color Mix: look effects on one input.
- Speed: stretch, multiply, frame number or length control.
- Multicam: a selector over a source channel (vse-cutting.md).
- Adjustment: applies modifiers to everything below its channel.
- Compositor: runs a node group as an effect; 5.3 lets node group inputs show
  in the properties panel [S4].

## Modifier types

`strips.modifiers.new` accepts BRIGHT_CONTRAST, COLOR_BALANCE, COMPOSITOR,
CURVES, HUE_CORRECT, MASK, TONEMAP, WHITE_BALANCE, SOUND_EQUALIZER, PITCH and
ECHO [S40]. Since 5.0, modifiers run before the strip transform, which can
change the look of scaled strips; the Compositor modifier always uses the CPU
compositor [S12].

## Effect strips

### AddStrip

Add Strip

- `input_count` (int; default 0; range 0..-)
- `input_1` (pointer): First input for the effect strip
- `input_2` (pointer): Second input for the effect strip

### SubtractStrip

Subtract Strip

- Also: `input_count`, `input_1`, `input_2`

### MultiplyStrip

Multiply Strip

- Also: `input_count`, `input_1`, `input_2`

### AlphaOverStrip

Alpha Over Strip

- Also: `input_count`, `input_1`, `input_2`

### AlphaUnderStrip

Alpha Under Strip

- Also: `input_count`, `input_1`, `input_2`

### CrossStrip

Crossfade Strip

- Also: `input_count`, `input_1`, `input_2`

### GammaCrossStrip

Gamma Crossfade Strip

- Also: `input_count`, `input_1`, `input_2`

### WipeStrip

Sequence strip creating a wipe transition

- `blur_width` (float; default 0; range 0..1): Width of the blur for the
  transition, in percentage relative to the image size
- `angle` (float; default 0; range -1.571..1.571): Angle of the transition
- `direction` (enum; default OUT) | OUT, IN: Whether to fade in or out
- `transition_type` (enum; default SINGLE) | SINGLE, DOUBLE, IRIS, CLOCK
- Also: `input_count`, `input_1`, `input_2`

### GlowStrip

Sequence strip creating a glow effect

- `threshold` (float; default 0; range 0..1): Minimum intensity to trigger a
  glow
- `clamp` (float; default 0; range 0..1): Brightness limit of intensity
- `boost_factor` (float; default 0; range 0..10): Brightness multiplier
- `blur_radius` (float; default 0; range 0.5..20): Radius of glow effect
- `quality` (int; default 0; range 1..5): Accuracy of the blur effect
- `use_only_boost` (boolean; default off): Show the glow buffer only
- Also: `input_count`, `input_1`

### GaussianBlurStrip

Sequence strip creating a gaussian blur

- `size_x` (float; default 0; range 0..-): Size of the blur along X axis
- `size_y` (float; default 0; range 0..-): Size of the blur along Y axis
- Also: `input_count`, `input_1`

### ColorMixStrip

Color Mix Strip

- `blend_effect` (enum; default DARKEN) | DARKEN, MULTIPLY, BURN, LINEAR_BURN,
  LIGHTEN, SCREEN, DODGE, ADD, OVERLAY, SOFT_LIGHT, HARD_LIGHT, VIVID_LIGHT,
  LINEAR_LIGHT, PIN_LIGHT, DIFFERENCE, EXCLUSION, SUBTRACT, HUE, SATURATION,
  COLOR, VALUE: Method for controlling how the strip combines with other strips
- `factor` (float; default 0; range 0..1): Percentage of how much the strip's
  colors affect other strips
- Also: `input_count`, `input_1`, `input_2`

### SpeedControlStrip

Sequence strip to control the speed of other strips

- `speed_control` (enum; default STRETCH) | STRETCH, MULTIPLY, FRAME_NUMBER,
  LENGTH: Speed control method
- `speed_factor` (float; default 0): Multiply the current speed of the strip
  with this number or remap current frame to this frame
- `speed_frame_number` (float; default 0): Frame number of input strip
- `speed_length` (float; default 0): Percentage of input strip length
- `use_frame_interpolate` (boolean; default off): Do crossfade blending between
  current and next frame
- Also: `input_count`, `input_1`

### MulticamStrip

Sequence strip to perform multicam editing

- `multicam_source` (int; default 0; range 0..127)
- `animation_offset_start` (int; default 0; range 0..-): Animation start offset
  (trim start)
- `content_trim_start` (int; default 0; range 0..-): Number of frames to ignore
  from the start of the underlying source. The source content is trimmed, and
  previous frames are turned into holds
- `animation_offset_end` (int; default 0; range 0..-): Animation end offset
  (trim end)
- `content_trim_end` (int; default 0; range 0..-): Number of frames to ignore
  from the end of the underlying source. The source content is trimmed, and
  future frames are turned into holds
- Also: `input_count`

### AdjustmentStrip

Sequence strip to perform filter adjustments to layers below

- Also: `input_count`, `animation_offset_start`, `content_trim_start`,
  `animation_offset_end`, `content_trim_end`

### CompositorStrip

Compositor Strip

- `node_group` (pointer): Node group that controls what this effect does
- `properties` (pointer)
- Also: `input_count`, `input_1`, `input_2`

## Modifiers

## StripModifier (all modifiers)

- `enable` (boolean; default on): Use modifier during render
- `show_expanded` (boolean; default off): Mute expanded settings for the
  modifier
- `input_mask_type` (enum; default STRIP) | STRIP, ID: Type of input data used
  for mask
- `mask_time` (enum; default RELATIVE) | RELATIVE, ABSOLUTE: Time to use for
  the Mask animation
- `input_mask_strip` (pointer): Strip used as mask input for the modifier
- `input_mask_id` (pointer): Mask ID used as mask input for the modifier
- `is_active` (boolean; default off): This modifier is active

### MaskStripModifier

Mask modifier for sequence strip


### SequencerCompositorModifierData

Compositor Modifier

- `node_group` (pointer): Node group that controls what this modifier does
- `show_group_selector` (boolean; default off)
- `open_mask_input_panel` (boolean; default off)
- `properties` (pointer)

### SequencerTonemapModifierData

Tone mapping modifier

- `tonemap_type` (enum; default RD_PHOTORECEPTOR) | RD_PHOTORECEPTOR,
  RH_SIMPLE: Tone mapping algorithm
- `key` (float; default 0.18; range 0..1): The value the average luminance is
  mapped to
- `offset` (float; default 1; range 0.001..10): Normally always 1, but can be
  used as an extra control to alter the brightness curve
- `gamma` (float; default 1; range 0.001..3): If not used, set to 1
- `intensity` (float; default 0; range -8..8): If less than zero, darkens
  image; otherwise, makes it brighter
- `contrast` (float; default 0; range 0..1): Set to 0 to use estimate from
  input image
- `adaptation` (float; default 1; range 0..1): If 0, global; if 1, based on
  pixel intensity
- `correction` (float; default 0; range 0..1): If 0, same for all channels; if
  1, each independent
- Also: `open_mask_input_panel`

### StripTransform

- `scale_x` (float; default 1; range 0..-): Scale along X axis
- `scale_y` (float; default 1; range 0..-): Scale along Y axis
- `offset_x` (float; default 0): Move along X axis
- `offset_y` (float; default 0): Move along Y axis
- `rotation` (float; default 0): Rotate around image center
- `origin` (float; default (0,0)): Origin of image for transformation
- `filter` (enum; default AUTO) | AUTO, NEAREST, BILINEAR, CUBIC_MITCHELL,
  CUBIC_BSPLINE, BOX: Type of filter to use for image transformation

### StripCrop

- `max_y` (int; default 0): Number of pixels to crop from the top
- `min_y` (int; default 0): Number of pixels to crop from the bottom
- `min_x` (int; default 0): Number of pixels to crop from the left side
- `max_x` (int; default 0): Number of pixels to crop from the right side

### StripProxy

- `directory` (string): Location to store the proxy files
- `filepath` (string): Location of custom proxy file
- `use_overwrite` (boolean; default off): Overwrite existing proxy files when
  building
- `build_25` (boolean; default off): Build 25% proxy resolution
- `build_50` (boolean; default off): Build 50% proxy resolution
- `build_75` (boolean; default off): Build 75% proxy resolution
- `build_100` (boolean; default off): Build 100% proxy resolution
- `quality` (int; default 0; range 0..32767): Quality of proxies to build
- `use_proxy_custom_directory` (boolean; default off): Use a custom directory
  to store data
- `use_proxy_custom_file` (boolean; default off): Use a custom file to read
  proxy data from

### StripColorBalance

- `correction_method` (enum; default LIFT_GAMMA_GAIN) | LIFT_GAMMA_GAIN,
  OFFSET_POWER_SLOPE
- `lift` (float; default (1,1,1)): Color balance lift (shadows)
- `gamma` (float; default (1,1,1)): Color balance gamma (midtones)
- `gain` (float; default (1,1,1)): Color balance gain (highlights)
- `slope` (float; default (1,1,1)): Correction for highlights
- `offset` (float; default (1,1,1)): Correction for entire tonal range
- `power` (float; default (1,1,1)): Correction for midtones
- `invert_lift` (boolean; default off): Invert the lift color
- `invert_gamma` (boolean; default off): Invert the gamma color
- `invert_gain` (boolean; default off): Invert the gain color
- `invert_slope` (boolean; default off): Invert the slope color
- `invert_offset` (boolean; default off): Invert the offset color
- `invert_power` (boolean; default off): Invert the power color

### StripElement

- `filename` (string): Name of the source file
- `orig_width` (int; default 0): Original image width
- `orig_height` (int; default 0): Original image height
- `orig_fps` (float; default 0): Original frames per second

## Choosing

Re-read 2026-12-14: every listed name checked against `bpy` 5.3.1
(0 unknown of 81) [S13921].

- A soft join between two clips: Cross for speed, Gamma Cross when
  the mid-transition brightness dips (the pairing above); not Wipe,
  which draws attention.
- A flash or light leak: Add with a bright still or a pass; not
  Glow on a plain frame.
- A grade across many strips: an Adjustment strip with modifiers;
  not one modifier on each strip.
- A pass from a node group: Compositor effect strip (5.x); not a
  separate render.
- Near alternative: the finishing engine's eight join kinds
  (engine-support.md) when the film goes through it.
