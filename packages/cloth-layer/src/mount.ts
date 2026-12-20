// Puts the cloth on a canvas. The sheet runs on requestAnimationFrame;
// under reduced motion it is drawn once, settled, and never moves.
import { toRgba8 } from "./tex";
import { createCloth, settle, stepCloth } from "./sim";
import { renderCloth } from "./raster";
import type {
  Cloth, ClothOptions, Look, PointerInput, RenderOptions, TextureSource,
} from "./types";

export interface MountOptions {
  cloth: ClothOptions;
  look?: Look;
  /** Overrides the browser's reduced-motion setting (for tests). */
  reducedMotion?: boolean;
  /** Seconds of settling before the first frame. */
  warm?: number;
  render?: Partial<RenderOptions>;
}

export interface ClothLayer {
  mode: "live" | "still";
  cloth: Cloth;
  setLook(l: Look): void;
  setTexture(t: TextureSource): void;
  setPointer(p: PointerInput | undefined): void;
  /** Draws the current state once and returns the frame count so far. */
  draw(): number;
  frames(): number;
  stop(): void;
}

const prefersStill = (o: MountOptions): boolean => o.reducedMotion
  ?? (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")
    .matches ?? false);

/** Draws `texture` on a hanging sheet over `canvas`. */
export function mountCloth(canvas: HTMLCanvasElement,
  texture: TextureSource, o: MountOptions): ClothLayer {
  const cloth = createCloth(o.cloth);
  canvas.width = Math.round(cloth.width * 1.2);
  canvas.height = Math.round(cloth.height * 1.2);
  const ctx = canvas.getContext("2d")!;
  let look = o.look ?? "solid", tex = texture, ptr: PointerInput | undefined;
  let raf = 0, last = 0, drawn = 0;
  const draw = (): number => {
    const img = renderCloth(cloth, tex, { width: canvas.width,
      height: canvas.height, look, ...o.render }, cloth.time);
    ctx.putImageData(new ImageData(toRgba8(img), img.width,
      img.height), 0, 0);
    return ++drawn;
  };
  const still = prefersStill(o);
  settle(cloth, o.warm ?? 2, 60);
  draw();
  const tick = (now: number) => {
    stepCloth(cloth, last ? (now - last) / 1000 : 1 / 60, ptr);
    last = now; draw(); raf = requestAnimationFrame(tick);
  };
  if (!still) raf = requestAnimationFrame(tick);
  return { mode: still ? "still" : "live", cloth,
    setLook(l) { look = l; draw(); },
    setTexture(t) { tex = t; draw(); },
    setPointer(p) { ptr = p; }, draw, frames: () => drawn,
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; } };
}

/** Follows the pointer over `target`, in layer units with its speed;
 * does nothing under reduced motion. Returns a function that stops it. */
export function trackPointer(target: HTMLElement, layer: ClothLayer,
  o: { radius?: number; push?: number } = {}): () => void {
  if (layer.mode === "still") return () => undefined;
  let prev: { x: number; y: number; t: number } | undefined;
  const move = (e: PointerEvent) => {
    const b = target.getBoundingClientRect();
    const sx = (layer.cloth.width * 1.2) / b.width;
    const x = (e.clientX - b.left) * sx - layer.cloth.width * 0.1;
    const y = (e.clientY - b.top) * sx - layer.cloth.height * 0.1;
    const dt = prev ? Math.max(0.001, (e.timeStamp - prev.t) / 1000) : 1;
    layer.setPointer({ x, y, vx: prev ? (x - prev.x) / dt : 0,
      vy: prev ? (y - prev.y) / dt : 0,
      radius: o.radius ?? layer.cloth.width * 0.18, push: o.push ?? 6 });
    prev = { x, y, t: e.timeStamp };
  };
  const leave = () => { layer.setPointer(undefined); prev = undefined; };
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerleave", leave);
  return () => { target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerleave", leave); };
}
