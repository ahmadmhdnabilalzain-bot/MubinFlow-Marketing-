// The only file most projects edit: the depth plates and their depths.
// name: file in /public/art (WebP, same 16:9 frame, transparent above the
//       land for every plate except the sky).
// z:    distance behind the rest camera; bigger negative = further away.
// Plates must be rendered from ONE camera so they line up.
export const PLATES = [
  { name: 'sky', z: -42, solid: true },
  { name: 'mount', z: -32 },
  { name: 'far', z: -23 },
  { name: 'mid', z: -14 },
  { name: 'near', z: -6.5 },
  { name: 'fore', z: -2 },
];

export const CAMERA = { fov: 38, restZ: 8, endZ: 4.2, aim: -20 };
export const ART_RATIO = 16 / 9;
// Focus slides from `from` to `to` (world z) as the page scrolls.
export const FOCUS = { from: -23, to: -9, range: 9, blur: 3.2 };
