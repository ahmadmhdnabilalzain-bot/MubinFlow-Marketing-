// The two layer sources of a stack that are not a picture or words
// (R2B): a clip of the order, and a 3D scene drawn in the same mount.
// Each is a source the stack reads again at every frame.
import type { SourceSpec } from "@pk/layer-stack";

const LOAD_MS = 4000;

/** A muted, looping clip of an order file, ready to show a frame. */
export function clipOf(src: string): Promise<HTMLVideoElement> {
  return new Promise((ok, bad) => {
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true;
    v.preload = "auto";
    const stop = setTimeout(() => bad(new Error(
      `the clip ${src} did not load`)), LOAD_MS);
    v.onloadeddata = () => { clearTimeout(stop); ok(v); };
    v.onerror = () => { clearTimeout(stop);
      bad(new Error(`the clip ${src} did not load`)); };
    v.src = src;
  });
}

export type Scene = { source: SourceSpec; dispose: () => void };

/** The scene a layer names, drawn on its own canvas that the stack
 * reads each frame. env-scene is three.js; sdf-solid is one shader. */
export async function sceneOf(l: any, width: number, height: number,
  still: boolean): Promise<Scene> {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  if (l.scene === "env-scene") {
    const T = await import("three");
    const { envRenderer } = await import("@src/env-scenes/src/render");
    const r = envRenderer(T as any, canvas, l.family ?? "sky", {
      time: "noon", form: still ? "still" : "desktop" });
    r.resize(width, height, 1);
    return { dispose: () => r.dispose(), source: { kind: "canvas", canvas,
      paint: (t) => r.frame(t, 0) } };
  }
  const { solidRenderer } = await import("@src/sdf-solids/src/render");
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: false,
    preserveDrawingBuffer: true });
  if (!gl) throw new Error("WebGL2 is not available for the scene layer");
  const r = solidRenderer(gl);
  const set = { shape: l.shape ?? "gem", material: l.material ?? "glass" };
  r.draw(0, set);
  return { dispose: () => r.dispose(), source: { kind: "canvas", canvas,
    paint: (t) => r.draw(t, set) } };
}
