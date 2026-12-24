# Render and output settings

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: every `scene.render` and image-format setting, including the
compositor and sequencer switches.

Each line is `name` (type; RNA default; hard range) then enum choices after a
bar, then Blender's own description. Defaults are those of a fresh scene in bpy
5.3.1, which can differ from what the interface or an operator sets [S40].

Fits: looking up a `scene.render` or image-format setting, including the
compositor and sequencer switches.

Not for: choosing a delivery spec, which is delivery-and-export.md.

## Notes

- `use_compositing` and `use_sequencer` default on: a render runs the
  compositor and then the sequencer if strips exist [S40].
- `compositor_device` defaults to GPU. With no GPU context the process aborted
  (exit 134, `libEGL.so.1` missing); setting `compositor_device = 'CPU'` before
  the render made the compositor run and change the image (tested) [S40].
  Always set it when the device report shows no GPU.
- `compositor_precision` is AUTO or FULL; use FULL for gradients and wide-gamut
  work; `compositor_denoise_device` and the preview and final quality fields
  steer the Denoise node [S40].
- Set `image_settings.media_type` to VIDEO before choosing the FFMPEG file
  format; with media type IMAGE, FFMPEG is not in the list and the assignment
  raises TypeError (tested) [S40][S11].

## Render

- `image_settings` (pointer)
- `resolution_x` (int; default 1920; range 4..65536): Number of horizontal
  pixels in the rendered image
- `resolution_y` (int; default 1080; range 4..65536): Number of vertical pixels
  in the rendered image
- `resolution_percentage` (int; default 100; range 1..32767): Percentage scale
  for render resolution
- `preview_pixel_size` (enum; default AUTO) | AUTO, 1, 2, 4, 8: Pixel size for
  viewport rendering
- `pixel_aspect_x` (float; default 1; range 1..200): Horizontal aspect ratio -
  for anamorphic or non-square pixel output
- `pixel_aspect_y` (float; default 1; range 1..200): Vertical aspect ratio -
  for anamorphic or non-square pixel output
- `ppm_factor` (float; default 72; range 1e-05..1e+06): The pixel density
  meta-data written to supported image formats. This value is multiplied by the
  PPM-base which defines the unit (typically inches or meters)
- `ppm_base` (float; default 0.0254; range 1e-05..1e+06): The base unit for
  pixels per meter
- `ffmpeg` (pointer): FFmpeg related settings for the scene
- `fps` (int; default 24; range 1..32767): Framerate, expressed in frames per
  second
- `fps_base` (float; default 1; range 1e-05..1e+06): Framerate base
- `frame_map_old` (int; default 100; range 1..900): Old mapping value in frames
- `frame_map_new` (int; default 100; range 1..900): How many frames the Map Old
  will last
- `dither_intensity` (float; default 1; range 0..-): Amount of dithering noise
  added to the rendered image to break up banding
- `filter_size` (float; default 1.5; range 0..500): Width over which the
  reconstruction filter combines samples
- `film_transparent` (boolean; default off): World background is transparent,
  for compositing the render over another background
- `use_freestyle` (boolean; default off): Draw stylized strokes using Freestyle
- `threads` (int; default 1; range 1..1024): Maximum number of CPU cores to use
  simultaneously while rendering (for multi-core/CPU systems)
- `threads_mode` (enum; default AUTO) | AUTO, FIXED: Determine the amount of
  render threads used
- `use_motion_blur` (boolean; default off): Use multi-sampled 3D scene motion
  blur
- `motion_blur_shutter` (float; default 0.5; range 0..-): Time taken in frames
  between shutter open and close
- `motion_blur_position` (enum; default CENTER) | START, CENTER, END: Offset
  for the shutter's time interval, allows to change the motion blur trails
- `motion_blur_shutter_curve` (pointer): Curve defining the shutter's openness
  over time
- `hair_type` (enum; default STRAND) | STRAND, STRIP, CYLINDER: Curves shape
  type
- `hair_subdiv` (int; default 0; range 0..3): Additional subdivision along the
  curves
- `use_high_quality_normals` (boolean; default off): Use high quality tangent
  space at the cost of lower performance
- `anisotropic_filter` (enum; default FILTER_2) | FILTER_0, FILTER_2, FILTER_4,
  FILTER_8, FILTER_16: Quality of anisotropic filtering in materials
- `use_border` (boolean; default off): Render a user-defined render region,
  within the frame size
- `border_min_x` (float; default 0; range 0..1): Minimum X value for the render
  region
- `border_min_y` (float; default 0; range 0..1): Minimum Y value for the render
  region
- `border_max_x` (float; default 1; range 0..1): Maximum X value for the render
  region
- `border_max_y` (float; default 1; range 0..1): Maximum Y value for the render
  region
- `use_crop_to_border` (boolean; default off): Crop the rendered frame to the
  defined render region size
- `use_placeholder` (boolean; default off): Create empty placeholder files
  while rendering frames (similar to Unix 'touch')
- `use_overwrite` (boolean; default on): Overwrite existing files while
  rendering
- `save_output` (boolean; default on): Write frames to disk for animation
  renders
- `use_compositing` (boolean; default on): Process the render result through
  the compositing pipeline, if a compositing node group is assigned to the
  scene
- `use_sequencer` (boolean; default on): Process the render (and composited)
  result through the video sequence editor pipeline, if sequencer strips exist
- `use_file_extension` (boolean; default on): Add the file format extensions to
  the rendered file name (eg: filename + .jpg)
- `file_extension` (string): The file extension used for saving renders
- `is_movie_format` (boolean; default off): When true the format is a movie
- `use_lock_interface` (boolean; default off): Lock interface during rendering
  in favor of giving more memory to the renderer
- `filepath` (string; default '//'): Directory/name to save animations, #
  characters define the position and padding of frame numbers
- `use_render_cache` (boolean; default off): Save render cache to EXR files
  (useful for heavy compositing, Note: affects indirectly rendered scenes)
- `use_stamp_time` (boolean; default on): Include the rendered frame timecode
  as HH:MM:SS.FF in image metadata
- `use_stamp_date` (boolean; default on): Include the current date in
  image/video metadata
- `use_stamp_frame` (boolean; default on): Include the frame number in image
  metadata
- `use_stamp_frame_range` (boolean; default off): Include the rendered frame
  range in image/video metadata
- `use_stamp_camera` (boolean; default on): Include the name of the active
  camera in image metadata
- `use_stamp_lens` (boolean; default off): Include the active camera's lens in
  image metadata
- `use_stamp_scene` (boolean; default on): Include the name of the active scene
  in image/video metadata
- `use_stamp_note` (boolean; default off): Include a custom note in image/video
  metadata
- `use_stamp_marker` (boolean; default off): Include the name of the last
  marker in image metadata
- `use_stamp_filename` (boolean; default on): Include the .blend filename in
  image/video metadata
- `use_stamp_sequencer_strip` (boolean; default off): Include the name of the
  foreground sequence strip in image metadata
- `use_stamp_render_time` (boolean; default on): Include the render time in
  image metadata
- `stamp_note_text` (string): Custom text to appear in the stamp note
- `use_stamp` (boolean; default off): Render the stamp info text in the
  rendered image
- `use_stamp_labels` (boolean; default on): Display stamp labels ("Camera" in
  front of camera name, etc.)
- `metadata_input` (enum; default SCENE) | SCENE, STRIPS: Where to take the
  metadata from
- `use_stamp_memory` (boolean; default on): Include the peak memory usage in
  image metadata
- `use_stamp_hostname` (boolean; default off): Include the hostname of the
  machine that rendered the frame
- `stamp_font_size` (int; default 12; range 8..64): Size of the font used when
  rendering stamp text
- `stamp_foreground` (float; default (0.8,0.8,0.8,1)): Color to use for stamp
  text
- `stamp_background` (float; default (0,0,0,0.25)): Color to use behind stamp
  text
- `sequencer_gl_preview` (enum; default SOLID) | WIREFRAME, SOLID, MATERIAL,
  RENDERED: Display method used in the sequencer view
- `use_sequencer_override_scene_strip` (boolean; default off): Use Workbench
  render and world settings from the sequencer scene, instead of each strip's
  scene
- `use_single_layer` (boolean; default off): Only render the active layer. Only
  affects rendering from the interface, ignored for rendering from command line
- `use_multiview` (boolean; default off): Use multiple views in the scene
- `views_format` (enum; default STEREO_3D) | STEREO_3D, MULTIVIEW
- `engine` (enum; default BLENDER_EEVEE) | BLENDER_EEVEE: Engine to use for
  rendering
- `has_multiple_engines` (boolean; default off): More than one rendering engine
  is available
- `use_spherical_stereo` (boolean; default off): Active render engine supports
  spherical stereo rendering
- `use_simplify` (boolean; default off): Enable simplification of scene for
  quicker preview renders
- `simplify_subdivision` (int; default 6; range 0..32767): Global maximum
  subdivision level
- `simplify_child_particles` (float; default 1; range 0..1): Global child
  particles percentage
- `simplify_subdivision_render` (int; default 0; range 0..32767): Global
  maximum subdivision level during rendering
- `simplify_child_particles_render` (float; default 0; range 0..1): Global
  child particles percentage during rendering
- `simplify_volumes` (float; default 1; range 0..1): Resolution percentage of
  volume objects in viewport
- `use_simplify_normals` (boolean; default off): Skip computing custom normals
  and face corner normals for displaying meshes in the viewport
- `use_texture_cache` (boolean; default on): Load texture tiles at appropriate
  resolution on demand to reduce memory usage. This avoids loading all textures
  into memory, at the cost of extra disk space and some performance
- `use_auto_generate_texture_cache` (boolean; default off): Automatically
  create tx files from image files when rendering, if the files do not exist or
  are outdated. The path to store the texture cache files is configured in the
  preferences
- `simplify_gpencil` (boolean; default off): Simplify Grease Pencil drawing
- `simplify_gpencil_onplay` (boolean; default off): Simplify Grease Pencil only
  during animation playback
- `simplify_gpencil_antialiasing` (boolean; default on): Use Antialiasing to
  smooth stroke edges
- `simplify_gpencil_view_fill` (boolean; default on): Display fill strokes in
  the viewport
- `simplify_gpencil_modifier` (boolean; default on): Display modifiers
- `simplify_gpencil_shader_fx` (boolean; default on): Display Shader Effects
- `simplify_gpencil_tint` (boolean; default on): Display layer tint
- `use_persistent_data` (boolean; default off): Keep render data around for
  faster re-renders and animation renders, at the cost of increased memory
  usage
- `line_thickness_mode` (enum; default ABSOLUTE) | ABSOLUTE, RELATIVE: Line
  thickness mode for Freestyle line drawing
- `line_thickness` (float; default 1; range 0..1e+04): Line thickness in pixels
- `bake` (pointer)
- `compositor_device` (enum; default GPU) | CPU, GPU: Set how compositing is
  executed
- `use_compositor_frames_cache` (boolean; default off): Cache the result of the
  interactive compositor across frames
- `compositor_precision` (enum; default AUTO) | AUTO, FULL: The precision of
  compositor intermediate result
- `compositor_denoise_device` (enum; default AUTO) | AUTO, CPU, GPU: The device
  to use to process the denoise nodes in the compositor
- `compositor_denoise_preview_quality` (enum; default BALANCED) | HIGH,
  BALANCED, FAST: The quality used by denoise nodes during viewport and
  interactive compositing if the nodes' quality option is set to Follow Scene
- `compositor_denoise_final_quality` (enum; default HIGH) | HIGH, BALANCED,
  FAST: The quality used by denoise nodes during the compositing of final
  renders if the nodes' quality option is set to Follow Scene

## Image format

- `media_type` (enum; default IMAGE) | IMAGE, MULTI_LAYER_IMAGE, VIDEO: The
  type of media to save
- `file_format` (enum; default PNG) | AVIF, JPEG, OPEN_EXR, PNG, WEBP, BMP,
  CINEON, DPX, IRIS, JPEG2000, HDR, TARGA, TARGA_RAW, TIFF,
  OPEN_EXR_MULTILAYER, FFMPEG: File format to save the rendered images as
- `color_mode` (enum; default RGBA) | BW, RGB, RGBA: Choose BW for saving
  grayscale images, RGB for saving red, green and blue channels, and RGBA for
  saving red, green, blue and alpha channels
- `color_depth` (enum; default 8) | 8, 10, 12, 16, 32: Bit depth per channel
- `quality` (int; default 90; range 0..100): Quality for image formats that
  support lossy compression
- `compression` (int; default 15; range 0..100): Amount of time to determine
  best compression: 0 = no compression with fast file output, 100 = maximum
  lossless compression with slow file output
- `use_preview` (boolean; default off): When rendering animations, save JPG
  preview images in same directory
- `exr_codec` (enum; default NONE) | NONE, ZIP, PIZ, DWAA, DWAB, HTJ2K, ZIPS,
  RLE, PXR24, B44, B44A: Compression codec settings for OpenEXR
- `use_exr_interleave` (boolean; default off): Use legacy interleaved storage
  of views, layers and passes for compatibility with applications that do not
  support more efficient multi-part OpenEXR files
- `use_jpeg2k_ycc` (boolean; default off): Save
  luminance-chrominance-chrominance channels instead of RGB colors
- `use_jpeg2k_cinema_preset` (boolean; default off): Use OpenJPEG Cinema Preset
- `use_jpeg2k_cinema_48` (boolean; default off): Use OpenJPEG Cinema Preset
  (48fps)
- `jpeg2k_codec` (enum; default JP2) | JP2, J2K: Codec settings for JPEG 2000
- `tiff_codec` (enum; default DEFLATE) | NONE, DEFLATE, LZW, PACKBITS:
  Compression mode for TIFF
- `use_cineon_log` (boolean; default off): Convert to logarithmic color space
- `cineon_black` (int; default 0; range 0..1024): Log conversion reference
  blackpoint
- `cineon_white` (int; default 0; range 0..1024): Log conversion reference
  whitepoint
- `cineon_gamma` (float; default 0; range 0..10): Log conversion gamma
- `views_format` (enum; default INDIVIDUAL) | INDIVIDUAL, STEREO_3D, MULTIVIEW:
  Format of multiview media
- `stereo_3d_format` (pointer): Settings for stereo 3D
- `color_management` (enum; default FOLLOW_SCENE) | FOLLOW_SCENE, OVERRIDE:
  Which color management settings to use for file saving
- `view_settings` (pointer): Color management settings applied on image before
  saving
- `display_settings` (pointer): Settings of device saved image would be
  displayed on
- `linear_colorspace_settings` (pointer): Output color space settings
- `has_linear_colorspace` (boolean; default off): File format expects linear
  color space

## Choosing

Re-read 2026-12-14: 0 unknown of 124 names against `bpy` 5.3.1
[S13921].

- A frame sequence for FFmpeg to encode: PNG 16-bit or EXR; not an
  8-bit JPEG.
- A direct file: set `media_type` to VIDEO first, then FFMPEG
  (the notes above); not FFMPEG on an image media type.
- A machine with no GPU context: `compositor_device = 'CPU'`; not
  the default GPU, which aborted here with exit 134.
- Resolution: the destination's size; a film is 1080p or 720p only, a
  still may be larger when print or a crop needs it.
