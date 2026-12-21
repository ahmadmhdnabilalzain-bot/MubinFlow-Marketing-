// The page script: mounts the real module in the mode named by ?mode=.
import { mountGalleryFx, type GalleryFxMode } from "../src/fx/gallery-fx";

const root = document.querySelector<HTMLElement>("[data-fx-root]")!;
const mode = (root.dataset.fxMode ?? "masonry") as GalleryFxMode;
const env = { reducedMotion:
  matchMedia("(prefers-reduced-motion: reduce)").matches };
const api = mountGalleryFx(root, mode as never, env,
  mode === "masonry" ? { extra: 28 } as never : undefined);
(window as unknown as { __fx: unknown }).__fx = { mode, api };
