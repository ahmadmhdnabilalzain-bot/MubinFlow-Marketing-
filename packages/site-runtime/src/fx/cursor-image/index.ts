// Cursor image effects: a picture trail along the pointer, and a
// halftone or dithered picture the pointer burns through to colour.
// The pictures are always the client's own (client-images.ts).
export { makePool, type Pool } from "./pool";
export {
  checkClientImages, MAX_TRAIL_IMAGES, type ImageCheck,
} from "./client-images";
export {
  makeTrail, mountImageTrail, trailMode, type ImageTrail, type Spawn,
  type Trail, type TrailMode, type TrailOptions,
} from "./image-trail";
export {
  renderVeil, paperShare, type Raster, type VeilMode, type VeilOptions,
} from "./veil";
export { blendBurn, makeBurnMask, type BurnMask } from "./burn-mask";
export {
  burnWanted, mountBurnThrough, type BurnOptions, type BurnThrough,
} from "./burn-through";
