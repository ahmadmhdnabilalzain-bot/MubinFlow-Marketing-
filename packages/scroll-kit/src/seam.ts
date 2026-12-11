// The seam check: where one leg of a journey ends and the next
// begins, the last frame of the first and the first frame of the
// second should be the same picture (position, scale, light). The
// comparison is symmetric, so a seam played backward reads the same.
// Source for the rule: pack file motion-design/repo-patterns.md
// section 5 ("check each seam played forward and backward for
// position, scale, light and direction"), read 2026-12-10. The
// default limits are judgment, to be tuned on real legs.
import path from "node:path";
import { nodeRun, type Run } from "./run";
import { no, type Manifest, type Result } from "./types";

export type Pixels = { w: number; h: number; rgb: Uint8Array };
export type SeamLimits = { meanDiff: number; lumaDelta: number;
  gridDiff: number };
export const SEAM_LIMITS: SeamLimits = { meanDiff: 0.1, lumaDelta: 0.05,
  gridDiff: 0.08 };
export type SeamReport = { ok: boolean; meanDiff: number;
  lumaDelta: number; gridDiff: number; issues: string[] };

const SIZE = { w: 64, h: 36 };

export async function decodeFrame(file: string, run: Run = nodeRun):
  Promise<Result<Pixels>> {
  const r = await run("ffmpeg", ["-v", "error", "-i", file, "-vf",
    `scale=${SIZE.w}:${SIZE.h}:flags=area`, "-frames:v", "1",
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  if (r.code === 127) return no("tool-missing", "ffmpeg is not installed");
  if (r.code !== 0 || r.out.length !== SIZE.w * SIZE.h * 3)
    return no("tool-failed", `cannot read ${path.basename(file)}`);
  return { ok: true, value: { ...SIZE, rgb: new Uint8Array(r.out) } };
}

function luma(p: Pixels): Float64Array {
  const y = new Float64Array(p.w * p.h);
  for (let i = 0; i < y.length; i++)
    y[i] = 0.2126 * p.rgb[i * 3]! + 0.7152 * p.rgb[i * 3 + 1]!
      + 0.0722 * p.rgb[i * 3 + 2]!;
  return y;
}

function blocks(y: Float64Array, w: number, h: number, n = 8): number[] {
  const out: number[] = [];
  for (let by = 0; by < n; by++) for (let bx = 0; bx < n; bx++) {
    let sum = 0, c = 0;
    for (let yy = Math.floor(by * h / n); yy < Math.floor((by + 1) * h / n);
      yy++) for (let xx = Math.floor(bx * w / n);
      xx < Math.floor((bx + 1) * w / n); xx++) { sum += y[yy * w + xx]!; c++; }
    out.push(sum / c);
  }
  return out;
}

const mean = (v: ArrayLike<number>) =>
  Array.from(v).reduce((a, b) => a + b, 0) / v.length;

export function compareFrames(a: Pixels, b: Pixels,
  lim: SeamLimits = SEAM_LIMITS): SeamReport {
  let sum = 0;
  for (let i = 0; i < a.rgb.length; i++) sum += Math.abs(a.rgb[i]! - b.rgb[i]!);
  const ya = luma(a), yb = luma(b);
  const ga = blocks(ya, a.w, a.h), gb = blocks(yb, b.w, b.h);
  const r = { meanDiff: sum / a.rgb.length / 255,
    lumaDelta: Math.abs(mean(ya) - mean(yb)) / 255,
    gridDiff: mean(ga.map((v, i) => Math.abs(v - gb[i]!))) / 255 };
  const issues: string[] = [];
  if (r.meanDiff > lim.meanDiff) issues.push("picture differs");
  if (r.lumaDelta > lim.lumaDelta) issues.push("light differs");
  if (r.gridDiff > lim.gridDiff) issues.push("position or scale differs");
  return { ok: issues.length === 0, ...r, issues };
}

/** The last frame of leg A against the first of leg B. */
export async function seamCheck(a: { dir: string; manifest: Manifest },
  b: { dir: string; manifest: Manifest }, lim: SeamLimits = SEAM_LIMITS,
  run: Run = nodeRun): Promise<Result<SeamReport>> {
  const fa = a.manifest.frames, fb = b.manifest.frames;
  if (fa.width !== fb.width || fa.height !== fb.height)
    return no("mismatch", "the two legs are not the same size");
  const last = a.manifest.files[a.manifest.files.length - 1]!.name;
  const first = b.manifest.files[0]!.name;
  const x = await decodeFrame(path.join(a.dir, last), run);
  if (!x.ok) return x;
  const y = await decodeFrame(path.join(b.dir, first), run);
  if (!y.ok) return y;
  return { ok: true, value: compareFrames(x.value, y.value, lim) };
}
