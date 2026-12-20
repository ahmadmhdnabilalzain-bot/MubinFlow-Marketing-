// The browser side of the tests and the live run: the real renderer
// (envRenderer over three.js) on a canvas, with readbacks measured.
import * as THREE from "three";
import { envRenderer } from "../src/render";
import type { EnvOptions, FamilyId } from "../src/types";

type Spec = { family: FamilyId; w: number; h: number; dpr?: number;
  options?: EnvOptions; seconds?: number; progress?: number;
  type?: string };

function frame(s: Spec) {
  const canvas = document.createElement("canvas");
  const r = envRenderer(THREE, canvas, s.family, s.options ?? {});
  r.resize(s.w, s.h, s.dpr ?? 1);
  r.frame(s.seconds ?? 0, s.progress ?? 0);
  const c2 = document.createElement("canvas");
  c2.width = canvas.width; c2.height = canvas.height;
  const x = c2.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(canvas, 0, 0);
  const px = x.getImageData(0, 0, c2.width, c2.height).data;
  const stats = measure(px);
  const triangles = r.scene.triangles();
  const url = s.type ? c2.toDataURL(s.type, 0.92) : "";
  r.dispose();
  return { width: c2.width, height: c2.height, triangles, url, ...stats };
}

function measure(px: Uint8ClampedArray) {
  const seen = new Set<number>();
  let sum = 0, sq = 0, n = 0, h = 2166136261;
  for (let i = 0; i < px.length; i += 4) {
    const y = 0.2126 * px[i]! + 0.7152 * px[i + 1]! + 0.0722 * px[i + 2]!;
    sum += y; sq += y * y; n++;
    seen.add((px[i]! >> 3) << 10 | (px[i + 1]! >> 3) << 5 | px[i + 2]! >> 3);
    if (i % 64 === 0) h = Math.imul(h ^ px[i]!, 16777619) >>> 0;
  }
  const mean = sum / n;
  return { mean, std: Math.sqrt(Math.max(0, sq / n - mean * mean)),
    colours: seen.size, hash: h };
}

/** Milliseconds each of `n` frames takes, drawn and forced to finish. */
function timing(s: Spec, n: number): number[] {
  const canvas = document.createElement("canvas");
  const r = envRenderer(THREE, canvas, s.family, s.options ?? {});
  r.resize(s.w, s.h, s.dpr ?? 1);
  const gl = canvas.getContext("webgl2")!;
  const one = new Uint8Array(4), out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = performance.now();
    r.frame(i / 24, i / n);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
    out.push(performance.now() - a);
  }
  r.dispose();
  return out;
}

let open: { r: ReturnType<typeof envRenderer>; c: HTMLCanvasElement }
  | null = null;

/** Keeps one renderer open so a clip's frames share a compile. */
function clipOpen(s: Spec): { width: number; height: number } {
  const c = document.createElement("canvas");
  const r = envRenderer(THREE, c, s.family, s.options ?? {});
  r.resize(s.w, s.h, s.dpr ?? 1);
  open = { r, c };
  return { width: c.width, height: c.height };
}
const clipFrame = (seconds: number, progress: number, type: string) => {
  open!.r.frame(seconds, progress);
  return open!.c.toDataURL(type, 0.9);
};
const clipClose = (): number => {
  const tri = open!.r.scene.triangles();
  open!.r.dispose(); open = null;
  return tri;
};

Object.assign(globalThis, { LIVE: { frame, timing, clipOpen, clipFrame,
  clipClose } });
