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

/** The scene a layer names; the code for it is in the page only when
 * a layer asks for one (stack-scenes.ts, added by the build). */
export async function sceneOf(l: any, width: number, height: number,
  still: boolean): Promise<Scene> {
  const f = (globalThis as any).__mfScenes;
  if (!f) throw new Error("this page carries no scene layers");
  return f(l, width, height, still);
}
