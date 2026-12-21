# Sequencer strip reference

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: every property of every strip type, with default, range and effect:
when a script sets, reads or checks a strip.

Each line is `name` (type; RNA default; hard range) then enum choices after a
bar, then Blender's own description. Defaults are those of a fresh scene in bpy
5.3.1, which can differ from what the interface or an operator sets [S40].

Fits: looking up a property of a strip type: its default, range and effect,
when a script sets, reads or checks a strip.

Not for: cutting a timeline (vse-cutting.md) or effect and modifier parameters
(effect-and-modifier-reference.md).

## Making strips in a script

- `se = scene.sequence_editor_create()` then `se.strips.new_movie`,
  `new_sound`, `new_image`, `new_scene`, `new_clip`, `new_mask`, `new_meta` and
  `new_effect` are the creators; `se.strips_all` includes strips inside metas
  [S40].
- Effect types accepted by `new_effect`: CROSS, ADD, SUBTRACT, ALPHA_OVER,
  ALPHA_UNDER, GAMMA_CROSS, COMPOSITOR, MULTIPLY, WIPE, GLOW, COLOR, SPEED,
  MULTICAM, ADJUSTMENT, GAUSSIAN_BLUR, TEXT, COLORMIX [S40]. There is no
  Transform effect: 5.0 removed it, and the strip's own transform does the same
  job [S12].
- Position: `frame_start` places the strip; `frame_final_start` and
  `left_handle` move the handle, not the content. Setting a handle trims; it
  does not slide the picture [S40].
- Length words: `content_duration` is the source length; `frame_final_duration`
  is what is used after trims; `duration` runs handle to handle.
  `frame_duration` is the old name and still reads in 5.3.1 [S14][S40].
- A transition strip needs `input1` and `input2`; it covers the overlap you
  give it as `frame_start` and `length`. Tested: a CROSS of length 10 at frame
  30 occupies frames 30 to 40 [S40].
- Trap: `new_sound` with a path that does not exist raises no error and returns
  a strip. Check the file on disk before adding it, and check
  `show_missing_media` afterwards [S40].

## Reading the lists below

Trim controls: `content_trim_start` and `content_trim_end` (renamed from
`animation_offset_*` in 5.1) hold frames of the source that are ignored; the
trimmed frames turn into holds [S14][S40]. `blend_type` default is ALPHA_OVER;
`blend_alpha` scales how much the strip covers what is below; channels run 1 to
128 [S40].

## Strip (every strip type has these)

- `select_left_handle` (boolean; default off): Whether the left handle is
  selected
- `select_right_handle` (boolean; default off): Whether the right handle is
  selected
- `lock` (boolean; default off): Lock strip so that it cannot be transformed
- `frame_final_duration` (int; default 0): The length of the contents of this
  strip after the handles are applied
- `duration` (int; default 0): Length of the strip in frames from left handle
  to right handle
- `frame_duration` (int; default 0; range 1..1048574): The length of the
  contents of this strip before the handles are applied
- `content_duration` (int; default 0; range 1..1048574): Length of the
  underlying strip source in frames, excluding handles
- `frame_start` (float; default 0): X position where the strip begins
- `content_start` (float; default 0): Timeline frame where underlying strip
  source begins
- `content_end` (int; default 0): Timeline frame where underlying strip source
  ends
- `frame_final_start` (int; default 0): Start frame displayed in the sequence
  editor after offsets are applied, setting this is equivalent to moving the
  handle, not the actual start frame
- `left_handle` (int; default 0): Timeline frame of the left handle and the
  start frame of the strip
- `frame_final_end` (int; default 0): End frame displayed in the sequence
  editor after offsets are applied
- `right_handle` (int; default 0): Timeline frame of the right handle, which is
  the first frame where the strip no longer contributes to the output
- `frame_offset_start` (float; default 0): Offset from the start of the strip
  in frames
- `left_handle_offset` (float; default 0): Rightward frame offset of the left
  handle from the start of the strip content
- `frame_offset_end` (float; default 0): Offset from the end of the strip in
  frames
- `right_handle_offset` (float; default 0): Leftward frame offset of the right
  handle from the end of the strip content
- `channel` (int; default 0; range 1..128): Vertical position of the strip
- `blend_type` (enum; default ALPHA_OVER) | REPLACE, CROSS, DARKEN, MULTIPLY,
  BURN, LINEAR_BURN, LIGHTEN, SCREEN, DODGE, ADD, OVERLAY, SOFT_LIGHT,
  HARD_LIGHT, VIVID_LIGHT, LINEAR_LIGHT, PIN_LIGHT, DIFFERENCE, EXCLUSION,
  SUBTRACT, HUE, SATURATION, COLOR, VALUE, ALPHA_OVER, ALPHA_UNDER,
  GAMMA_CROSS: Method for controlling how the strip combines with other strips
- `blend_alpha` (float; default 1; range 0..1): Percentage of how much the
  strip's colors affect other strips
- `effect_fader` (float; default 0; range 0..1): Custom fade value
- `use_default_fade` (boolean; default off): Fade effect using the built-in
  default (usually makes the transition as long as the effect strip)
- `color_tag` (enum; default COLOR_01) | NONE, COLOR_01, COLOR_02, COLOR_03,
  COLOR_04, COLOR_05, COLOR_06, COLOR_07, COLOR_08, COLOR_09: Color tag for a
  strip
- `show_retiming_keys` (boolean; default off): Show retiming keys, so they can
  be moved

## Content strips

### MovieStrip

Sequence strip to load a video

- `stream_index` (int; default 0; range 0..20): For files with several movie
  streams, use the stream with the given index
- `filepath` (string)
- `use_multiview` (boolean; default off): Use Multiple Views (when available)
- `views_format` (enum; default INDIVIDUAL) | INDIVIDUAL, STEREO_3D: Mode to
  load movie views
- `stereo_3d_format` (pointer): Settings for stereo 3D
- `use_deinterlace` (boolean; default off): Remove fields from video movies
- `alpha_mode` (enum; default STRAIGHT) | STRAIGHT, PREMUL: Representation of
  alpha information in the RGBA pixels
- `use_flip_x` (boolean; default off): Flip on the X axis
- `use_flip_y` (boolean; default off): Flip on the Y axis
- `use_float` (boolean; default off): Convert input to float data
- `use_reverse_frames` (boolean; default off): Reverse frame order
- `color_multiply` (float; default 1; range 0..20)
- `multiply_alpha` (boolean; default off): Multiply alpha along with color
  channels
- `color_saturation` (float; default 1; range 0..20): Adjust the intensity of
  the input's color
- `strobe` (float; default 0; range 1..30): Only display every nth frame
- `transform` (pointer)
- `crop` (pointer)
- `use_proxy` (boolean; default off): Use a preview proxy for this strip
- `proxy` (pointer)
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
- `colorspace_settings` (pointer): Input color space settings
- `fps` (float; default 0): Frames per second

### ImageStrip

Sequence strip to load one or more images

- `directory` (string)
- Also: `use_multiview`, `views_format`, `stereo_3d_format`, `use_deinterlace`,
  `alpha_mode`, `use_flip_x`, `use_flip_y`, `use_float`, `use_reverse_frames`,
  `color_multiply`, `multiply_alpha`, `color_saturation`, `strobe`,
  `transform`, `crop`, `use_proxy`, `proxy`, `animation_offset_start`,
  `content_trim_start`, `animation_offset_end`, `content_trim_end`,
  `colorspace_settings`

### SoundStrip

Sequence strip defining a sound to be played over a period of time

- `sound` (pointer): Sound data-block used by this strip
- `volume` (float; default 1; range 0..100): Playback volume of the sound
- `pan` (float; default 0): Playback panning of the sound (only for Mono
  sources)
- `sound_offset` (float; default 0): Subframe offset of the sound source start
  expressed in seconds
- `show_waveform` (boolean; default off): Display the audio waveform inside the
  strip
- `pitch_correction` (boolean; default off): Maintain the original pitch of the
  audio when changing playback speed
- Also: `animation_offset_start`, `content_trim_start`, `animation_offset_end`,
  `content_trim_end`

### SceneStrip

Sequence strip using the rendered image of a scene

- `scene` (pointer): Scene that this strip uses
- `scene_camera` (pointer): Override the scene's active camera
- `view_layer` (pointer): View Layer of the scene to render (uses the default
  if unset)
- `scene_input` (enum; default CAMERA) | CAMERA, SEQUENCER: Input type to use
  for the Scene strip
- `use_annotations` (boolean; default on): Show Annotations in OpenGL previews
- Also: `volume`, `use_deinterlace`, `alpha_mode`, `use_flip_x`, `use_flip_y`,
  `use_float`, `use_reverse_frames`, `color_multiply`, `multiply_alpha`,
  `color_saturation`, `strobe`, `transform`, `crop`, `use_proxy`, `proxy`,
  `animation_offset_start`, `content_trim_start`, `animation_offset_end`,
  `content_trim_end`, `fps`

### MovieClipStrip

Sequence strip to load a video from the clip editor

- `clip` (pointer): Movie clip that this strip uses
- `undistort` (boolean; default off): Use the undistorted version of the clip
- `stabilize2d` (boolean; default off): Use the 2D stabilized version of the
  clip
- Also: `use_deinterlace`, `alpha_mode`, `use_flip_x`, `use_flip_y`,
  `use_float`, `use_reverse_frames`, `color_multiply`, `multiply_alpha`,
  `color_saturation`, `strobe`, `transform`, `crop`, `animation_offset_start`,
  `content_trim_start`, `animation_offset_end`, `content_trim_end`, `fps`

### MaskStrip

Sequence strip to load a video from a mask

- `mask` (pointer): Mask that this strip uses
- Also: `use_deinterlace`, `alpha_mode`, `use_flip_x`, `use_flip_y`,
  `use_float`, `use_reverse_frames`, `color_multiply`, `multiply_alpha`,
  `color_saturation`, `strobe`, `transform`, `crop`, `animation_offset_start`,
  `content_trim_start`, `animation_offset_end`, `content_trim_end`

### ColorStrip

Sequence strip creating an image filled with a single color

- `input_count` (int; default 0; range 0..-)
- Also: `use_deinterlace`, `alpha_mode`, `use_flip_x`, `use_flip_y`,
  `use_float`, `use_reverse_frames`, `color_multiply`, `multiply_alpha`,
  `color_saturation`, `strobe`, `transform`, `crop`, `use_proxy`, `proxy`

### TextStrip

Sequence strip creating text

- `font` (pointer): Font of the text. Falls back to the UI font by default
- `font_size` (float; default 0; range 0..2000): Size of the text
- `space_line` (float; default 1; range 0..50): Distance between lines of text
  in proportion to text size
- `abs_space_line` (float; default 1; range 0..5000): Distance between lines of
  text in pixels
- `use_absolute_line_spacing` (boolean; default off): Define spacing using
  pixel values instead of relative scaling based on font size
- `shadow_color` (float; default (0,0,0,0))
- `shadow_angle` (float; default 1.134; range 0..6.283)
- `shadow_offset` (float; default 0.04; range 0..1)
- `shadow_blur` (float; default 0; range 0..1)
- `outline_color` (float; default (0,0,0,0))
- `outline_width` (float; default 0.05; range 0..1)
- `box_color` (float; default (0,0,0,0))
- `wrap_width` (float; default 0; range 0..-): Word wrap width as factor, zero
  disables
- `box_margin` (float; default 0.01; range 0..1): Box margin as factor of image
  width
- `box_roundness` (float; default 0; range 0..1): Box corner radius as a factor
  of box height
- `alignment_x` (enum; default LEFT) | LEFT, CENTER, RIGHT: Horizontal text
  alignment
- `anchor_x` (enum; default LEFT) | LEFT, CENTER, RIGHT: Horizontal position of
  the text box relative to Location
- `anchor_y` (enum; default TOP) | TOP, CENTER, BOTTOM: Vertical position of
  the text box relative to Location
- `text` (string): Text that will be displayed
- `use_shadow` (boolean; default off): Display shadow behind text
- `use_outline` (boolean; default off): Display outline around text
- `use_box` (boolean; default off): Display colored box behind text
- `use_bold` (boolean; default off): Display text as bold
- `use_italic` (boolean; default off): Display text as italic
- `textbox_state` (pointer): Textbox state in the UI
- Also: `use_deinterlace`, `alpha_mode`, `use_flip_x`, `use_flip_y`,
  `use_float`, `use_reverse_frames`, `color_multiply`, `multiply_alpha`,
  `color_saturation`, `strobe`, `transform`, `crop`, `use_proxy`, `proxy`,
  `input_count`

### MetaStrip

Sequence strip to group other strips as a single sequence strip

- Also: `volume`, `use_deinterlace`, `alpha_mode`, `use_flip_x`, `use_flip_y`,
  `use_float`, `use_reverse_frames`, `color_multiply`, `multiply_alpha`,
  `color_saturation`, `strobe`, `transform`, `crop`, `use_proxy`, `proxy`,
  `animation_offset_start`, `content_trim_start`, `animation_offset_end`,
  `content_trim_end`

## Choosing

Re-read 2026-12-14: 0 unknown of 92 listed names against `bpy`
5.3.1 [S13921]. Use `strips_all` (5.x): `sequences_all` raised
`AttributeError` here (python-headless.md).

- Placing clips by script: `strips.new_movie` and friends with
  frame numbers from the plan; not the operators, which need a
  window.
- Strip time: the 5.1 names (`content_duration`,
  `content_trim_start`); not the removed old ones.
- A scene as a clip: a Scene strip; not a pre-render when the scene
  is small and the render runs once anyway.
- Near alternative: an OpenTimelineIO file (built into the 5.3
  Python API) for an interchange with Resolve.
