// Gallery effects: a masonry that reflows, pictures that expand with
// FLIP, and accordion panels. Pure DOM and Web Animations: no WebGL,
// no library. Every mount takes the visitor's motion setting and
// returns something that can be disposed.
import { mountExpand, type Expand, type ExpandOptions } from "./expand";
import { mountMasonry, type Masonry, type MasonryOptions } from "./masonry";
import { mountPanels, type Panels, type PanelsOptions } from "./panels";

export * from "./masonry";
export * from "./expand";
export * from "./panels";
export { reserve } from "./reserve";

export const GALLERY_FX_MODES = ["masonry", "expand", "panels"] as const;
export type GalleryFxMode = (typeof GALLERY_FX_MODES)[number];
export interface GalleryFxEnv { reducedMotion: boolean }

export function mountGalleryFx(root: HTMLElement, mode: "masonry",
  env: GalleryFxEnv, o?: MasonryOptions): Masonry;
export function mountGalleryFx(root: HTMLElement, mode: "expand",
  env: GalleryFxEnv, o?: ExpandOptions): Expand;
export function mountGalleryFx(root: HTMLElement, mode: "panels",
  env: GalleryFxEnv, o?: PanelsOptions): Panels;
export function mountGalleryFx(root: HTMLElement, mode: GalleryFxMode,
  env: GalleryFxEnv, o: object = {}): Masonry | Expand | Panels {
  if (mode === "masonry") return mountMasonry(root, env, o);
  if (mode === "expand") return mountExpand(root, env, o);
  return mountPanels(root, env, o);
}
