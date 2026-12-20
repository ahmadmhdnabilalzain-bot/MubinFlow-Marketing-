// The depth port. A model answers a depth map for a photo; the port
// refuses a bad answer, scales it to 0..1 (1 near), fits it to the
// photo and records which model made it. The stand-in is a recorded,
// model-free answer, the same every run, for tests and offline work.
import { clamp, colourAt, depthAt } from "./field";
import type { DepthMap, Failure, MarketingRaster } from "./types";

export interface DepthModel {
  id: string;
  /** True for a recorded stand-in, false for a real model. */
  standIn: boolean;
  run(image: MarketingRaster): Promise<DepthMap>;
}

export type Estimated = { ok: true; depth: DepthMap; model: string;
  standIn: boolean };

const bad = (message: string): Failure =>
  ({ ok: false, code: "depth-bad", message });

function checked(m: DepthMap): string | null {
  if (m.width < 1 || m.height < 1) return "the depth map is empty";
  if (m.data.length !== m.width * m.height)
    return "the depth map's size and data disagree";
  for (const v of m.data)
    if (!Number.isFinite(v)) return "the depth map has a non-number";
  return null;
}

function scaled(m: DepthMap, invert: boolean): DepthMap | null {
  let lo = Infinity, hi = -Infinity;
  for (const v of m.data) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  if (hi - lo < 1e-6) return null;
  const data = m.data.map((v) =>
    invert ? 1 - (v - lo) / (hi - lo) : (v - lo) / (hi - lo));
  return { width: m.width, height: m.height, data };
}

function fitted(m: DepthMap, w: number, h: number): DepthMap {
  if (m.width === w && m.height === h) return m;
  const data = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      data[y * w + x] = depthAt(m, (x + 0.5) / w, (y + 0.5) / h);
  return { width: w, height: h, data };
}

/** Asks the model for the photo's depth and checks the answer. */
export async function estimateDepth(image: MarketingRaster,
  model: DepthModel, o: { invert?: boolean } = {}):
Promise<Estimated | Failure> {
  let raw: DepthMap;
  try { raw = await model.run(image); } catch (e) {
    return { ok: false, code: "depth-model",
      message: `${model.id}: ${(e as Error).message}` };
  }
  const why = checked(raw);
  if (why) return bad(`${model.id}: ${why}`);
  const s = scaled(raw, o.invert === true);
  if (!s) return bad(`${model.id}: the depth map is flat, so there is `
    + "nothing to move or light");
  return { ok: true, depth: fitted(s, image.width, image.height),
    model: model.id, standIn: model.standIn };
}

const luma = (r: MarketingRaster, u: number, v: number): number => {
  const c = colourAt(r, u, v);
  return (c[0]! * 0.2126 + c[1]! * 0.7152 + c[2]! * 0.0722);
};

/** A recorded stand-in: the middle of the frame and its lower part
 * read as near, bright areas a little nearer. No model, no network. */
export const standInDepth: DepthModel = {
  id: "stand-in-centre-low", standIn: true,
  async run(image) {
    const { width: w, height: h } = image;
    const data = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const u = (x + 0.5) / w, v = (y + 0.5) / h;
        const centre = 1 - Math.hypot((u - 0.5) / 0.5, (v - 0.55) / 0.55);
        data[y * w + x] = clamp(0.5 * clamp(centre) + 0.2 * luma(image, u, v)
          + 0.3 * v);
      }
    return { width: w, height: h, data };
  },
};
