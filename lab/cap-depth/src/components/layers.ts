// Shared layer table for the R3F scene. z is world depth (camera starts
// at +REST_Z and looks down -z). `cut` planes write depth (alphaTest) so
// depth of field can read them; `soft` planes are translucent glows.
export type Mode = 'sky' | 'cut' | 'soft';
export interface Layer { name: string; z: number; mode: Mode }

export const REST_Z = 8; // camera z at scroll 0
export const END_Z = 4.2; // camera z at scroll 1
export const FOV = 38;
export const ART_RATIO = 16 / 9;
// Sun sits right of centre in the art; portrait crops shift to it.
export const PORTRAIT_SHIFT = -0.13;

export const LAYERS: Layer[] = [
  { name: 'sky', z: -40, mode: 'sky' },
  { name: 'sun', z: -36, mode: 'soft' },
  { name: 'far', z: -26, mode: 'cut' },
  { name: 'city', z: -21, mode: 'cut' },
  { name: 'haze', z: -16, mode: 'soft' },
  { name: 'mid', z: -12, mode: 'cut' },
  { name: 'near', z: -6, mode: 'cut' },
  { name: 'fore', z: -1, mode: 'cut' },
];

// Which plane the focus sits on at scroll 0 and 1 (rack focus).
export const FOCUS_Z = { from: -21, to: -9 };
