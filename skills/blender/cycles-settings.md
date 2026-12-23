# Cycles settings: every parameter

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: every Cycles scene setting with default, range and effect.

Each line is `name` (type; RNA default; hard range) then enum choices after a
bar, then Blender's own description. Defaults are those of a fresh scene in bpy
5.3.1, which can differ from what the interface or an operator sets [S40].

Fits: looking up a Cycles scene setting with its default, range and effect.

Not for: choosing a setting for a brief, which is cycles-settings-measured.md.

## Defaults that matter (read from a fresh scene)

- Samples 4096 with adaptive sampling on at threshold 0.01; the denoiser is
  Open Image Denoise with RGB, albedo and normal as input, prefilter Accurate
  and quality High; tiles are automatic with a 2048 tile size; time limit 0
  means none [S40].
- Device is CPU or GPU; the GPU choice also needs a compute type in the add-on
  preferences (none, CUDA, OptiX, HIP, oneAPI or Metal) [S2][S40]. On a machine
  without a GPU the list holds only the CPU (tested) [S40].
- Measured here for scale, not for planning: Suzanne at 1920 x 1080, 64
  samples, denoised, 4 CPU cores: 17.7 seconds [S40]. A rented GPU is far
  faster; time your own scene (render-engines-and-cost.md).
- Enum defaults printed as warnings by the introspection are unreliable for
  `denoiser`, `preview_denoiser` and `sampling_pattern`; the values above were
  read from a scene [S40].

## Scene settings

- `device` (enum; default CPU) | CPU, GPU: Device to use for rendering
- `shading_system` (boolean; default off): Use Open Shading Language
- `preview_pause` (boolean; default off): Deprecated, this has no effect
  anymore. Use RegionView3D.pause_render instead
- `use_denoising` (boolean; default on): Denoise the rendered image
- `denoiser` (enum) | : Denoise the image with the selected denoiser. For
  denoising the image after rendering
- `denoising_prefilter` (enum; default ACCURATE) | NONE, FAST, ACCURATE:
  Prefilter noisy guiding (albedo and normal) passes to improve denoising
  quality when using OpenImageDenoise
- `denoising_quality` (enum; default HIGH) | HIGH, BALANCED, FAST: Overall
  denoising quality when using OpenImageDenoise
- `denoising_input_passes` (enum; default RGB_ALBEDO_NORMAL) | RGB, RGB_ALBEDO,
  RGB_ALBEDO_NORMAL: Passes used by the denoiser to distinguish noise from
  shader and geometry detail
- `denoising_use_gpu` (boolean; default off): Perform denoising on GPU devices
  configured in the system tab in the user preferences. This is significantly
  faster than on CPU, but requires additional GPU memory. When large scenes
  need more GPU memory, this option can be disabled
- `use_preview_denoising` (boolean; default off): Denoise the image in the 3D
  viewport
- `preview_denoiser` (enum) | : Denoise the image after each preview update
  with the selected denoiser
- `preview_denoising_prefilter` (enum; default FAST) | NONE, FAST, ACCURATE:
  Prefilter noisy guiding (albedo and normal) passes to improve denoising
  quality when using OpenImageDenoise
- `preview_denoising_quality` (enum; default BALANCED) | HIGH, BALANCED, FAST:
  Overall denoising quality when using OpenImageDenoise
- `preview_denoising_input_passes` (enum; default RGB_ALBEDO) | RGB,
  RGB_ALBEDO, RGB_ALBEDO_NORMAL: Passes used by the denoiser to distinguish
  noise from shader and geometry detail
- `preview_denoising_start_sample` (int; default 1; range 0..16777216): Sample
  to start denoising the preview at
- `preview_denoising_use_gpu` (boolean; default on): Perform denoising on GPU
  devices configured in the system tab in the user preferences. This is
  significantly faster than on CPU, but requires additional GPU memory. When
  large scenes need more GPU memory, this option can be disabled
- `preview_denoising_upscale_quality` (enum; default BALANCED) | NONE, QUALITY,
  BALANCED, PERFORMANCE, ULTRA_PERFORMANCE: Overall upscale factor and
  denoising quality when using DLSS
- `samples` (int; default 4096; range 1..16777216): Number of samples to render
  for each pixel
- `preview_samples` (int; default 1024; range 0..16777216): Number of samples
  to render in the viewport, unlimited if 0
- `use_sample_subset` (boolean; default off): Render a subset of the specified
  max samples. Typically used for distributed rendering across multiple devices
- `sample_offset` (int; default 0; range 0..16777216): 0-based index of sample
  to start rendering from
- `sample_subset_length` (int; default 2048; range 1..16777216): The number of
  samples to render in this subset
- `time_limit` (float; default 0; range 0..-): Limit the render time (excluding
  synchronization time). Zero disables the limit
- `sampling_pattern` (enum) | : Random sampling pattern used by the integrator
- `scrambling_distance` (float; default 1; range 0..-): Reduce randomization
  between pixels to improve GPU rendering performance, at the cost of possible
  rendering artifacts if set too low
- `preview_scrambling_distance` (boolean; default off): Uses the Scrambling
  Distance value for the viewport. Faster but may flicker
- `auto_scrambling_distance` (boolean; default off): Automatically reduce the
  randomization between pixels to improve GPU rendering performance, at the
  cost of possible rendering artifacts
- `use_layer_samples` (enum; default USE) | USE, BOUNDED, IGNORE: How to use
  per view layer sample settings
- `light_sampling_threshold` (float; default 0.01; range 0..1):
  Probabilistically terminate light samples when the light contribution is
  below this threshold (more noise but faster rendering). Zero disables the
  test and never ignores lights
- `use_adaptive_sampling` (boolean; default on): Automatically reduce the
  number of samples per pixel based on estimated noise level
- `adaptive_threshold` (float; default 0.01; range 0..1): Noise level step to
  stop sampling at, lower values reduce noise at the cost of render time. Zero
  for automatic setting based on number of AA samples
- `adaptive_min_samples` (int; default 0; range 0..4096): Minimum AA samples
  for adaptive sampling, to discover noisy features before stopping sampling.
  Zero for automatic setting based on noise threshold
- `use_preview_adaptive_sampling` (boolean; default on): Automatically reduce
  the number of samples per pixel based on estimated noise level, for viewport
  renders
- `preview_adaptive_threshold` (float; default 0.1; range 0..1): Noise level
  step to stop sampling at, lower values reduce noise at the cost of render
  time. Zero for automatic setting based on number of AA samples, for viewport
  renders
- `preview_adaptive_min_samples` (int; default 0; range 0..4096): Minimum AA
  samples for adaptive sampling, to discover noisy features before stopping
  sampling. Zero for automatic setting based on noise threshold, for viewport
  renders
- `direct_light_sampling_type` (enum; default MULTIPLE_IMPORTANCE_SAMPLING) |
  MULTIPLE_IMPORTANCE_SAMPLING, FORWARD_PATH_TRACING, NEXT_EVENT_ESTIMATION:
  The type of strategy used for sampling direct light contributions
- `use_light_tree` (boolean; default on): Sample multiple lights more
  efficiently based on estimated contribution at every shading point
- `min_light_bounces` (int; default 0; range 0..1024): Minimum number of light
  bounces. Setting this higher reduces noise in the first bounces, but can also
  be less efficient for more complex geometry like curves and volumes
- `min_transparent_bounces` (int; default 0; range 0..1024): Minimum number of
  transparent bounces. Setting this higher reduces noise in the first bounces,
  but can also be less efficient for more complex geometry like curves and
  volumes
- `caustics_reflective` (boolean; default on): Use reflective caustics,
  resulting in a brighter image (more noise but added realism)
- `caustics_refractive` (boolean; default on): Use refractive caustics,
  resulting in a brighter image (more noise but added realism)
- `blur_glossy` (float; default 1; range 0..10): Adaptively blur glossy shaders
  and image textures after blurry bounces, to reduce noise and improve texture
  cache efficiency at the cost of accuracy. Lower this value to render caustics
- `use_guiding` (boolean; default off): Use path guiding for sampling paths.
  Path guiding incrementally learns the light distribution of the scene and
  guides path into directions with high direct and indirect light contributions
- `use_deterministic_guiding` (boolean; default on): Makes path guiding
  deterministic which means renderings will be reproducible with the same pixel
  values every time. This feature slows down training
- `guiding_distribution_type` (enum; default PARALLAX_AWARE_VMM) |
  PARALLAX_AWARE_VMM, DIRECTIONAL_QUAD_TREE, VMM: Type of representation for
  the guiding distribution
- `guiding_directional_sampling_type` (enum; default RIS) | MIS, RIS,
  ROUGHNESS: Type of the directional sampling used for guiding
- `use_surface_guiding` (boolean; default on): Use guiding when sampling
  directions on a surface
- `surface_guiding_probability` (float; default 0.5; range 0..1): The
  probability of guiding a direction on a surface
- `use_volume_guiding` (boolean; default on): Use guiding when sampling
  directions inside a volume
- `guiding_training_samples` (int; default 128; range 0..-): The maximum number
  of samples used for training path guiding. Higher samples lead to more
  accurate guiding, however may also unnecessarily slow down rendering once
  guiding is accurate enough. A value of 0 will continue training until the
  last sample
- `volume_guiding_probability` (float; default 0.5; range 0..1): The
  probability of guiding a direction inside a volume
- `use_guiding_direct_light` (boolean; default on): Consider the contribution
  of directly visible light sources during guiding
- `use_guiding_mis_weights` (boolean; default on): Use the MIS weight to weight
  the contribution of directly visible light sources during guiding
- `guiding_roughness_threshold` (float; default 0.05; range 0..1): The minimal
  roughness value of a material to apply guiding
- `max_bounces` (int; default 12; range 0..1024): Total maximum number of
  bounces
- `diffuse_bounces` (int; default 4; range 0..1024): Maximum number of diffuse
  reflection bounces, bounded by total maximum
- `glossy_bounces` (int; default 4; range 0..1024): Maximum number of glossy
  reflection bounces, bounded by total maximum
- `transmission_bounces` (int; default 12; range 0..1024): Maximum number of
  transmission bounces, bounded by total maximum
- `volume_bounces` (int; default 0; range 0..1024): Maximum number of
  volumetric scattering events
- `transparent_max_bounces` (int; default 8; range 0..1024): Maximum number of
  transparent bounces. This is independent of maximum number of other bounces
- `volume_step_rate` (float; default 1; range 0.01..100): Globally adjust
  detail for volume rendering, on top of automatically estimated step size.
  Higher values reduce render time, lower values render with more detail
- `volume_preview_step_rate` (float; default 1; range 0.01..100): Globally
  adjust detail for volume rendering, on top of automatically estimated step
  size. Higher values reduce render time, lower values render with more detail
- `volume_max_steps` (int; default 1024; range 2..65536): Maximum number of
  steps through the volume before giving up, to avoid extremely long render
  times with big objects or small step sizes
- `volume_biased` (boolean; default off): Default volume rendering uses null
  scattering, which is unbiased and has less artifacts, but could be noisier.
  Biased option uses ray marching, with controls for steps size and max steps
- `dicing_rate` (float; default 1; range 0.1..1000): Multiplier for per object
  adaptive subdivision size
- `preview_dicing_rate` (float; default 8; range 0.1..1000): Multiplier for per
  object adaptive subdivision size in the viewport
- `max_subdivisions` (int; default 12; range 0..16): Stop subdividing when this
  level is reached even if the dicing rate would produce finer tessellation
- `dicing_camera` (pointer): Camera to use as reference point when subdividing
  geometry, useful to avoid crawling artifacts in animations when the scene
  camera is moving
- `offscreen_dicing_scale` (float; default 4; range 1..-): Multiplier for
  dicing rate of geometry outside of the camera view. The dicing rate of
  objects is gradually increased the further they are outside the camera view.
  Lower values provide higher quality reflections and shadows for off screen
  objects, while higher values use less memory
- `film_exposure` (float; default 1; range 0..-): Image brightness scale
- `film_transparent_glass` (boolean; default off): Render transmissive surfaces
  as transparent, for compositing glass over another background
- `film_transparent_roughness` (float; default 0.1; range 0..1): For
  transparent transmission, keep surfaces with roughness above the threshold
  opaque
- `pixel_filter_type` (enum; default BLACKMAN_HARRIS) | BOX, GAUSSIAN,
  BLACKMAN_HARRIS: Pixel filter type
- `filter_width` (float; default 1.5; range 0.01..10): Pixel filter width
- `use_pixel_jitter` (boolean; default off)
- `seed` (int; default 0; range 0..-): Seed value for integrator to get
  different noise patterns
- `use_animated_seed` (boolean; default off): Use different seed values (and
  hence noise patterns) at different frames
- `sample_clamp_direct` (float; default 0; range 0..1e+08): If non-zero, the
  maximum value for a direct sample, higher values will be scaled down to avoid
  too much noise and slow convergence at the cost of accuracy
- `sample_clamp_indirect` (float; default 10; range 0..1e+08): If non-zero, the
  maximum value for an indirect sample, higher values will be scaled down to
  avoid too much noise and slow convergence at the cost of accuracy
- `debug_bvh_type` (enum; default DYNAMIC_BVH) | DYNAMIC_BVH, STATIC_BVH:
  Choose between faster updates, or faster render
- `debug_use_spatial_splits` (boolean; default off): Use BVH spatial splits:
  longer builder time, faster render
- `debug_use_hair_bvh` (boolean; default on): Use special type BVH optimized
  for curves (uses more ram but renders faster)
- `debug_use_compact_bvh` (boolean; default off): Use compact BVH structure
  (uses less ram but renders slower)
- `debug_bvh_time_steps` (int; default 0; range 0..16): Split BVH primitives by
  this number of time steps to speed up render time in cost of memory
- `bake_type` (enum; default COMBINED) | COMBINED, AO, SHADOW, POSITION,
  NORMAL, UV, ROUGHNESS, EMIT, ENVIRONMENT, DIFFUSE, GLOSSY, TRANSMISSION: Type
  of pass to bake
- `use_camera_cull` (boolean; default off): Allow objects to be culled based on
  the camera frustum
- `camera_cull_margin` (float; default 0.1; range 0..5): Margin for the camera
  space culling
- `use_distance_cull` (boolean; default off): Allow objects to be culled based
  on the distance from camera
- `distance_cull_margin` (float; default 50; range 0..-): Cull objects which
  are further away from camera than this distance
- `rolling_shutter_type` (enum; default NONE) | NONE, TOP: Type of rolling
  shutter effect matching CMOS-based cameras
- `rolling_shutter_duration` (float; default 0.1; range 0..1): Scanline
  "exposure" time for the rolling shutter effect
- `texture_resolution` (float; default 1; range 1e-05..1): Scale factor for
  texture resolution used by viewport rendering
- `texture_resolution_render` (float; default 1; range 1e-05..1): Scale factor
  for texture resolution used by final rendering
- `texture_limit` (enum; default OFF) | OFF, 128, 256, 512, 1024, 2048, 4096,
  8192: Limit texture size used by viewport rendering
- `texture_limit_render` (enum; default OFF) | OFF, 128, 256, 512, 1024, 2048,
  4096, 8192: Limit texture size used by final rendering
- `use_fast_gi` (boolean; default off): Approximate diffuse indirect light with
  background tinted ambient occlusion. This provides fast alternative to full
  global illumination, for interactive viewport rendering or final renders with
  reduced quality
- `fast_gi_method` (enum; default REPLACE) | REPLACE, ADD: Fast GI
  approximation method
- `ao_bounces` (int; default 1; range 0..1024): After this number of light
  bounces, use approximate global illumination. 0 disables this feature
- `ao_bounces_render` (int; default 1; range 0..1024): After this number of
  light bounces, use approximate global illumination. 0 disables this feature
- `use_auto_tile` (boolean; default on): Deprecated, tiling is always enabled
- `tile_size` (int; default 2048; range 8..8192): Render high resolution images
  in tiles of this size, to reduce memory usage. Tiles are cached to disk while
  rendering to save memory
- `debug_use_cpu_avx2` (boolean; default on)
- `debug_use_cpu_sse42` (boolean; default on)
- `debug_bvh_layout` (enum; default EMBREE) | BVH2, EMBREE
- `debug_use_cuda_adaptive_compile` (boolean; default off): Compile the Cycles
  GPU kernel with only the feature set required for the current scene
- `debug_use_optix_debug` (boolean; default off): Load OptiX module in debug
  mode: lower logging verbosity level, enable validations, and lower
  optimization level
- `debug_use_hip_adaptive_compile` (boolean; default off): Compile the Cycles
  GPU kernel with only the feature set required for the current scene
- `debug_use_metal_adaptive_compile` (boolean; default off): Compile the Cycles
  GPU kernel with only the feature set required for the current scene
- `debug_use_texture_cache_eviction` (boolean; default on): Evict unused tiles
  from the texture cache to free up memory
- `debug_texture_cache_preserve_unused` (int; default 0; range 0..-): Preserve
  unused texture cache data, up to this amount of memory

## Measured trade-offs and choosing

All 110 settings above were compared with `bpy` 5.3.1 on 2026-12-14
and matched [S13921]. What the settings cost and buy, measured, and
which to choose by brief:
[cycles-settings-measured.md](cycles-settings-measured.md).
