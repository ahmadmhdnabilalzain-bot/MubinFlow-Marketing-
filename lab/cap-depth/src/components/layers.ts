// Shared layer table for the R3F scene. z is world depth (camera starts
// at +REST_Z and looks down -z). `cut` planes write depth (alphaTest) so
// depth of field can read them; `soft` planes are translucent glows.
export type Mode = 'sky' | 'cut' | 'soft';
export interface Layer { name: string; z: number; mode: Mode }

export const REST_Z = 8; // camera z at scroll 0
export const END_Z = 4.2; // camera z at scroll 1
export const FOV = 38;
export const ART_RATIO = 16 / 9;
// Portrait crops shift toward the lit side of the render.
export const PORTRAIT_SHIFT = -0.1;

export const LAYERS: Layer[] = [
  { name: 'sky', z: -42, mode: 'sky' },
  { name: 'mount', z: -32, mode: 'cut' },
  { name: 'far', z: -23, mode: 'cut' },
  { name: 'mid', z: -14, mode: 'cut' },
  { name: 'near', z: -6.5, mode: 'cut' },
  { name: 'fore', z: -2, mode: 'cut' },
];

// Which plane the focus sits on at scroll 0 and 1 (rack focus).
export const FOCUS_Z = { from: -23, to: -9 };
