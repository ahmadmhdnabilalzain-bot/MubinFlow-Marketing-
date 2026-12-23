// What the three made-layer components may ask for. The names are shared
// with the order's layer maker (tools/lib/social-layers.mjs), which makes
// the frames each component then plays; nothing here needs a browser.
export const LIQUID_LOOKS = ['mercury-pool', 'oil-film', 'lava-lamp',
  'ink-marble'] as const;
/** Models made in code (packages/asset-pipe), extruded type, or the
 * client's own GLB (`file`, kept with the order). */
export const SUBJECTS_3D = ['bottle', 'sculpture', 'block', 'text',
  'file'] as const;
export const FLIGHTS_3D = ['orbit', 'push', 'spline', 'still'] as const;
export const DRIFTS = ['left', 'right', 'up', 'down', 'push'] as const;
export const BLENDS = ['normal', 'screen', 'soft-light', 'multiply'] as const;
/** The source ids the order's layer maker fills. */
export const LAYER_ID = 'layer';
export const FOOTAGE_ID = 'footage';
