# EEVEE and Cycles view-layer settings

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: every EEVEE scene setting and Cycles view-layer pass setting.

Each line is `name` (type; RNA default; hard range) then enum choices after a
bar, then Blender's own description. Defaults are those of a fresh scene in bpy
5.3.1, which can differ from what the interface or an operator sets [S40].

## Notes

- EEVEE and anything that needs a GPU context abort without one: in a container
  with no `libEGL.so.1` the process died with exit code 134 at render, with
  Vulkan 1.1 instance creation also failing (tested) [S40]. A sequencer-only
  render needs none of this (python-headless.md).
- EEVEE limits to remember: screen-space effects see only what is in view and
  one depth layer, blended materials do not raytrace, one refraction event is
  right, thin objects leak shadow [S25].

## EEVEE

- `gi_diffuse_bounces` (int; default 3; range 0..-): Number of times the light
  is reinjected inside light grids, 0 disable indirect diffuse light
- `gi_cubemap_resolution` (enum; default 512) | 128, 256, 512, 1024, 2048,
  4096: Size of every cubemaps
- `gi_visibility_resolution` (enum; default 32) | 8, 16, 32, 64: Size of the
  shadow map applied to each irradiance sample
- `gi_glossy_clamp` (float; default 0; range 0..-): Clamp pixel intensity to
  reduce noise inside glossy reflections from reflection cubemaps (0 to
  disable)
- `gi_irradiance_pool_size` (enum; default 16) | 16, 32, 64, 128, 256, 512,
  1024: Size of the irradiance pool, a bigger pool size allows for more
  irradiance grid in the scene but might not fit into GPU memory and decrease
  performance
- `taa_samples` (int; default 16; range 0..-): Number of samples, unlimited if
  0
- `taa_render_samples` (int; default 64; range 1..-): Number of samples per
  pixel for rendering
- `use_taa_reprojection` (boolean; default on): Denoise image using temporal
  reprojection (can leave some ghosting)
- `ray_tracing_method` (enum; default SCREEN) | PROBE, SCREEN: Select the
  tracing method used to find scene-ray intersections
- `use_shadow_jitter_viewport` (boolean; default off): Enable jittered shadows
  on the viewport. (Jittered shadows are always enabled for final renders)
- `time_limit` (float; default 0; range 0..-): Limit the render time. Zero
  disables the limit
- `clamp_surface_direct` (float; default 0; range 0..-): If non-zero, the
  maximum value for lights contribution on a surface. Higher values will be
  scaled down to avoid too much noise and slow convergence at the cost of
  accuracy. Used by light objects
- `clamp_surface_indirect` (float; default 10; range 0..-): If non-zero, the
  maximum value for indirect lighting on surface. Higher values will be scaled
  down to avoid too much noise and slow convergence at the cost of accuracy.
  Used by ray-tracing and light-probes
- `clamp_volume_direct` (float; default 0; range 0..-): If non-zero, the
  maximum value for lights contribution in volumes. Higher values will be
  scaled down to avoid too much noise and slow convergence at the cost of
  accuracy. Used by light objects
- `clamp_volume_indirect` (float; default 0; range 0..-): If non-zero, the
  maximum value for indirect lighting in volumes. Higher values will be scaled
  down to avoid too much noise and slow convergence at the cost of accuracy.
  Used by light-probes
- `direct_light_intensity` (float; default 1; range 0..-): Scale the
  contribution of direct lighting
- `indirect_light_intensity` (float; default 1; range 0..-): Scale the
  contribution of indirect lighting
- `volumetric_start` (float; default 0.1; range 1e-06..-): Start distance of
  the volumetric effect
- `volumetric_end` (float; default 100; range 1e-06..-): End distance of the
  volumetric effect
- `volumetric_tile_size` (enum; default 8) | 1, 2, 4, 8, 16: Control the
  quality of the volumetric effects. Higher resolution uses more memory
- `volumetric_samples` (int; default 64; range 1..256): Number of steps to
  compute volumetric effects. Higher step count increase VRAM usage and quality
- `volumetric_sample_distribution` (float; default 0.8; range 0..1): Distribute
  more samples closer to the camera
- `volumetric_ray_depth` (int; default 16; range 1..16): Maximum surface
  intersection count used by the accurate volume intersection method. Will
  create artifact if it is exceeded. Higher count increases VRAM usage
- `volumetric_light_clamp` (float; default 0; range 0..-): Maximum light
  contribution, reducing noise
- `use_volumetric_shadows` (boolean; default off): Cast shadows from volumetric
  materials onto volumetric materials (Very expensive)
- `volumetric_shadow_samples` (int; default 16; range 1..128): Number of
  samples to compute volumetric shadowing
- `use_volume_custom_range` (boolean; default off): Enable custom start and end
  clip distances for volume computation
- `use_fast_gi` (boolean; default off): Use faster global illumination
  technique for high roughness surfaces
- `fast_gi_thickness_near` (float; default 0.1; range 0..1e+05): Geometric
  thickness of the surfaces when computing fast GI and ambient occlusion.
  Reduces light leaking and missing contact occlusion
- `fast_gi_quality` (float; default 0.25; range 0..1): Precision of the fast GI
  ray marching
- `fast_gi_step_count` (int; default 8; range 1..64): Amount of screen sample
  per GI ray
- `fast_gi_ray_count` (int; default 2; range 1..16): Amount of GI ray to trace
  for each pixel
- `fast_gi_method` (enum; default GLOBAL_ILLUMINATION) |
  AMBIENT_OCCLUSION_ONLY, GLOBAL_ILLUMINATION: Fast GI approximation method
- `fast_gi_distance` (float; default 0; range 0..1e+05): If non-zero, the
  maximum distance at which other surfaces will contribute to the fast GI
  approximation
- `fast_gi_bias` (float; default 0.05; range 0..1): Bias the shading normal to
  reduce self intersection artifacts
- `fast_gi_resolution` (enum; default 2) | 1, 2, 4, 8, 16: Control the quality
  of the fast GI lighting. Higher resolution uses more memory
- `bokeh_max_size` (float; default 100; range 0..2000): Max size of the bokeh
  shape for the depth of field (lower is faster)
- `bokeh_threshold` (float; default 1; range 0..1e+05): Brightness threshold
  for using sprite base depth of field
- `bokeh_neighbor_max` (float; default 10; range 0..1e+05): Maximum brightness
  to consider when rejecting bokeh sprites based on neighborhood (lower is
  faster)
- `use_bokeh_jittered` (boolean; default off): Jitter camera position to create
  accurate blurring using render samples (only for final render)
- `bokeh_overblur` (float; default 5; range 0..100): Apply blur to each
  jittered sample to reduce under-sampling artifacts
- `motion_blur_depth_scale` (float; default 100; range 0..-): Lower values will
  reduce background bleeding onto foreground elements
- `motion_blur_max` (int; default 32; range 0..2048): Maximum blur distance a
  pixel can spread over
- `motion_blur_steps` (int; default 1; range 1..-): Controls accuracy of motion
  blur, more steps means longer render time
- `use_shadows` (boolean; default on): Enable shadow casting from lights
- `shadow_pool_size` (enum; default 512) | 16, 32, 64, 128, 256, 512, 1024,
  1536, 2048: Size of the shadow pool, a bigger pool size allows for more
  shadows in the scene but might not fit into GPU memory
- `shadow_ray_count` (int; default 1; range 1..4): Amount of shadow ray to
  trace for each light
- `shadow_step_count` (int; default 6; range 1..16): Amount of shadow map
  sample per shadow ray
- `light_threshold` (float; default 0.01; range 0..-): Minimum light intensity
  for a light to contribute to the lighting
- `use_overscan` (boolean; default off): Internally render past the image
  border to avoid screen-space effects disappearing
- `overscan_size` (float; default 3; range 0..50): Percentage of render size to
  add as overscan to the internal render buffers
- `ray_tracing_options` (pointer): EEVEE settings for tracing reflections
- `use_raytracing` (boolean; default off): Enable the ray-tracing module
- `shadow_resolution_scale` (float; default 1; range 0..1): Resolution
  percentage of shadow maps

## Cycles view layer

- `pass_debug_sample_count` (boolean; default off): Number of samples per pixel
  taken, divided by the maximum number of samples. To analyze adaptive sampling
- `pass_render_time` (boolean; default off): Reports time per pixel in
  milliseconds. Supported only on CPU render devices
- `use_pass_volume_direct` (boolean; default off): Deliver direct volumetric
  scattering pass
- `use_pass_volume_indirect` (boolean; default off): Deliver indirect
  volumetric scattering pass
- `use_pass_volume_scatter` (boolean; default off): Contribution of paths that
  scattered in the volume at the primary ray
- `use_pass_volume_transmit` (boolean; default off): Contribution of paths that
  transmitted through the volume at the primary ray
- `use_pass_volume_majorant` (boolean; default off): Majorant transmittance of
  the volume
- `use_pass_shadow_catcher` (boolean; default off): Pass containing shadows and
  light which is to be multiplied into backdrop
- `use_denoising` (boolean; default on): Denoise the rendered image
- `denoising_store_passes` (boolean; default off): Store the denoising feature
  passes and the noisy image. The passes adapt to the denoiser selected for
  rendering
- `denoising_store_motion_passes` (boolean; default off): Store the denoising
  motion passes, for temporal denoisers
- `denoising_pass_follow_reflections` (boolean; default on): Follow reflections
  for the denoising feature passes
- `denoising_pass_use_albedo_roughness_weighting` (boolean; default on): Use
  roughness-based weighting of the albedo for the denoising feature passes

## Choosing

Re-read 2026-12-14: 57 of 67 names matched the `bpy.types`
identifiers of 5.3.1; the 10 not found (`use_pass_volume_*`,
`pass_debug_sample_count`, `denoising_store_motion_passes` and
others) are the Cycles view-layer settings that exist under the
Cycles add-on and appear only when it is enabled [S13921].

- A hero frame with glass, caustics or reflections of what is off
  screen: Cycles; not EEVEE.
- Layout, blocking and a far layer: EEVEE on a machine with a GPU
  context, or in software once the Mesa packages are installed
  (headless-troubleshooting.md, far slower); without either it
  aborted with exit 134.
- A pass you may need later (shadow catcher, volume direct,
  cryptomatte): turn it on at the first render; not a re-render.
- Near alternative: the Workbench engine for a layout preview with
  no light, on any machine.
