# Encoding and colour settings

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: FFmpeg encoding choices and colour-management settings with their
choices.

Each line is `name` (type; RNA default; hard range) then enum choices after a
bar, then Blender's own description. Defaults are those of a fresh scene in bpy
5.3.1, which can differ from what the interface or an operator sets [S40].

Fits: looking up FFmpeg encoding choices and colour-management settings with
their choices.

Not for: deciding a delivery spec (delivery-and-export.md) or the colour
pipeline (colour-ocio-aces.md).

## Choices read from Blender 5.3.1 [S40]

- Containers: MPEG4, MKV, WEBM, AVI, DV, FLASH, MPEG1, MPEG2, OGG, QUICKTIME.
- Video codecs: NONE, AV1, H264, H265, WEBM, DNXHD, DV, FFV1, FLASH, HUFFYUV,
  MPEG1, MPEG2, MPEG4, PNG, PRORES, QTRLE, THEORA.
- Audio codecs: NONE, AAC, AC3, FLAC, MP2, MP3, OPUS, PCM, VORBIS.
- Quality presets (`constant_rate_factor`): NONE, LOSSLESS, PERC_LOSSLESS,
  HIGH, MEDIUM, LOW, VERYLOW, LOWEST, CUSTOM.
- Speed presets: BEST, GOOD, REALTIME. GOP default 25, range 0 to 500; max
  B-frames default 0, range 0 to 16; audio sample rate default 48000, range
  8000 to 192000; audio bitrate default 192, range 32 to 2048; channels from
  mono to 7.1.
- Media types: IMAGE, MULTI_LAYER_IMAGE, VIDEO; video file formats include
  FFMPEG, OPEN_EXR, OPEN_EXR_MULTILAYER, PNG, TIFF, DPX.
- Views accepted by name: Standard, AgX, ACES 1.3, ACES 2.0, Khronos PBR
  Neutral, Filmic, Raw, False Color. The new-scene view is AgX, display sRGB,
  sequencer colour space sRGB.

## Encoding

- `format` (enum; default MKV) | MPEG4, MKV, WEBM, AVI, DV, FLASH, MPEG1,
  MPEG2, OGG, QUICKTIME: Output file container
- `codec` (enum; default H264) | NONE, AV1, H264, H265, WEBM, DNXHD, DV, FFV1,
  FLASH, HUFFYUV, MPEG1, MPEG2, MPEG4, PNG, PRORES, QTRLE, THEORA: FFmpeg codec
  to use for video output
- `video_bitrate` (int; default 0): Video bitrate (kbit/s)
- `minrate` (int; default 0): Rate control: min rate (kbit/s)
- `maxrate` (int; default 0): Rate control: max rate (kbit/s)
- `muxrate` (int; default 0; range 0..100000000): Mux rate (bits/second)
- `gopsize` (int; default 25; range 0..500): Distance between key frames, also
  known as GOP size; influences file size and seekability
- `max_b_frames` (int; default 0; range 0..16): Maximum number of B-frames
  between non-B-frames; influences file size and seekability
- `use_max_b_frames` (boolean; default off): Set a maximum number of B-frames
- `buffersize` (int; default 0; range 0..2000): Rate control: buffer size (kb)
- `packetsize` (int; default 0; range 0..16384): Mux packet size (byte)
- `constant_rate_factor` (enum; default MEDIUM) | NONE, LOSSLESS,
  PERC_LOSSLESS, HIGH, MEDIUM, LOW, VERYLOW, LOWEST, CUSTOM: Constant Rate
  Factor (CRF); tradeoff between video quality and file size
- `custom_constant_rate_factor` (int; default 23; range 0..63): A smaller
  Constant Rate Factor (CRF) results in better video quality but larger file
  size. The range of allowed CRF values is dependent on the codec
- `ffmpeg_preset` (enum; default GOOD) | BEST, GOOD, REALTIME: Tradeoff between
  encoding speed and compression ratio
- `ffmpeg_prores_profile` (enum; default 422_STD) | 422_PROXY, 422_LT, 422_STD,
  422_HQ, 4444, 4444_XQ: ProRes Profile
- `use_autosplit` (boolean; default off): Autosplit output at 2GB boundary
- `use_lossless_output` (boolean; default off): Use lossless output for video
  streams
- `audio_codec` (enum; default NONE) | NONE, AAC, AC3, FLAC, MP2, MP3, OPUS,
  PCM, VORBIS: FFmpeg audio codec to use
- `audio_bitrate` (int; default 192; range 32..2048): Audio bitrate (kb/s)
- `audio_volume` (float; default 1; range 0..1): Audio volume
- `audio_mixrate` (int; default 48000; range 8000..192000): Audio sample rate
  (samples/s)
- `audio_channels` (enum; default STEREO) | MONO, STEREO, SURROUND4,
  SURROUND51, SURROUND71: Audio channel count

## Colour management

## View settings (`scene.view_settings`)

- `look` (enum; default NONE) | NONE: Additional transform applied before view
  transform for artistic needs
- `view_transform` (enum; default NONE) | NONE: View used when converting image
  to a display space
- `exposure` (float; default 0; range -32..32): Exposure (stops) applied before
  display transform, multiplying by 2^exposure
- `gamma` (float; default 1; range 0..5): Additional gamma encoding after
  display transform, for output with custom gamma
- `curve_mapping` (pointer): Color curve mapping applied before display
  transform
- `use_curve_mapping` (boolean; default off): Use RGB curved for pre-display
  transformation
- `use_white_balance` (boolean; default off): Perform chromatic adaption from a
  different white point
- `white_balance_temperature` (float; default 6500; range 1800..1e+05): Color
  temperature of the scene's white point
- `white_balance_tint` (float; default 10; range -500..500): Color tint of the
  scene's white point (the default of 10 matches daylight)
- `white_balance_whitepoint` (float; default (0,0,0)): The color which gets
  mapped to white (automatically converted to/from temperature and tint)
- `is_hdr` (boolean; default off): The display and view transform supports high
  dynamic range colors
- `support_emulation` (boolean; default off): The display and view transform
  supports automatic emulation for another display device, using the display
  color spaces mechanism in OpenColorIO v2 configurations

## Display settings (`scene.display_settings`)

- `display_device` (enum; default NONE) | NONE: Display name. For viewing, this
  is the display device that will be emulated by limiting the gamut and HDR
  colors. For image and video output, this is the display space used for
  writing
- `emulation` (enum; default AUTO) | OFF, AUTO: Control how images in the
  chosen display are mapped to the physical display

## Sequencer colour space (`scene.sequencer_colorspace_settings`)

- `interop_id` (enum; default NONE) | NONE, blender:agxlog_rec2020_scene,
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
  lin_rec709_display, srgb_rec709_scene: Identifier of the color space that
  works across OpenColorIO configurations, as defined by the ASWF Color Interop
  Forum

## Choosing

Re-read 2026-12-14: 0 unknown of 37 names against `bpy` 5.3.1
[S13921]. In this build the FFMPEG codec list for 5.3.1 includes
`AV1`, `H265` and `H264`; Blender 4.0.2 offered a different set
(python-headless.md): read the enum on the installed build.

- A graded still or an SDR film: AgX or Standard with the display
  and sequencer spaces set explicitly; not the factory default
  untested.
- Brand colour exactness: Standard view transform and a swatch
  check (three-d-materials.md); not a filmic transform that moves
  hues.
- A delivery file: render PNG or EXR frames and encode in FFmpeg
  (the ffmpeg pack); not Blender's built-in encoder when
  tags and rate control matter.
- Near alternative: ACES through OCIO (colour-ocio-aces.md) when
  a studio asks for it by name.
