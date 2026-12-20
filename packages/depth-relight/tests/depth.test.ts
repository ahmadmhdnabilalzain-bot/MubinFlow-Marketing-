// The depth port: a model answers a depth map for a photo; the port
// checks it, resamples it and records which model made it.
import { describe, expect, it } from "vitest";
import {
  estimateDepth, falDepthModel, planDepthOp, standInDepth,
  type DepthMap, type DepthModel,
} from "../src/index";
import { depthOf, grey, pictureOf } from "./helpers";

const photo = pictureOf((x, y) => grey(0.2 + (x + y) / 200), 16, 12);
const model = (run: DepthModel["run"], standIn = false): DepthModel =>
  ({ id: "test-model", standIn, run });

describe("estimateDepth", () => {
  it("asks the model once, with the photo, and records who made it",
    async () => {
    const seen: unknown[] = [];
    const r = await estimateDepth(photo, model(async (img) => {
      seen.push(img);
      return depthOf((x) => x / 15, 16, 12);
    }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(seen).toEqual([photo]);
    expect(r.model).toBe("test-model");
    expect(r.standIn).toBe(false);
    expect(r.depth.width).toBe(16);
  });

  it("resamples an answer of another size to the photo's size",
    async () => {
    const r = await estimateDepth(photo, model(async () =>
      depthOf((x) => x / 7, 8, 6)));
    if (!r.ok) throw new Error(r.message);
    expect(r.depth.width).toBe(16);
    expect(r.depth.height).toBe(12);
    expect(r.depth.data[0]).toBeLessThan(r.depth.data[15]!);
  });

  it("scales any range to 0..1 and can flip it", async () => {
    const raw = async () => depthOf((x) => 40 + x * 10, 16, 12);
    const a = await estimateDepth(photo, model(raw));
    const b = await estimateDepth(photo, model(raw), { invert: true });
    if (!a.ok || !b.ok) throw new Error("refused");
    expect(Math.min(...a.depth.data)).toBe(0);
    expect(Math.max(...a.depth.data)).toBe(1);
    expect(b.depth.data[0]).toBe(1);
    expect(b.depth.data[15]).toBe(0);
  });

  it("refuses a flat, empty or non-finite answer", async () => {
    const flat = await estimateDepth(photo, model(async () =>
      depthOf(() => 0.5, 16, 12)));
    const nan = await estimateDepth(photo, model(async () =>
      depthOf((x) => (x === 3 ? NaN : x), 16, 12)));
    const none = await estimateDepth(photo, model(async () =>
      ({ width: 0, height: 0, data: new Float32Array(0) })));
    for (const r of [flat, nan, none]) {
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.code).toBe("depth-bad");
    }
  });

  it("turns a throwing model into a refusal, not a crash", async () => {
    const r = await estimateDepth(photo, model(async () => {
      throw new Error("offline");
    }));
    expect(r).toMatchObject({ ok: false, code: "depth-model" });
  });
});

describe("standInDepth (the recorded stand-in)", () => {
  const plain = pictureOf(() => grey(0.5), 32, 24);
  const a = standInDepth.run(plain);
  it("is marked as a stand-in", () => {
    expect(standInDepth.standIn).toBe(true);
    expect(standInDepth.id).toMatch(/stand-in/);
  });
  it("is the same every time and covers the photo", async () => {
    const x = await a, y = await standInDepth.run(plain);
    expect(Array.from(x.data)).toEqual(Array.from(y.data));
    expect(x.width).toBe(32);
    expect(x.height).toBe(24);
    for (const v of x.data) expect(v >= 0 && v <= 1).toBe(true);
  });
  it("puts the centre and the lower part nearer than the top corner",
    async () => {
    const d: DepthMap = await a;
    const at = (x: number, y: number) => d.data[y * d.width + x]!;
    expect(at(16, 18)).toBeGreaterThan(at(1, 1));
  });
  it("passes the port's own checks", async () => {
    const r = await estimateDepth(plain, standInDepth);
    expect(r.ok).toBe(true);
  });
});

describe("the fal depth call", () => {
  const url = "data:image/png;base64,iVBORw0KGgo=";
  it("is planned on the allowed model, priced, and sends nothing", () => {
    const op = planDepthOp({ imageUrl: url });
    if ("ok" in op) throw new Error(op.message);
    expect(op.endpoint).toBe("google/nano-banana-3/dense-perception");
    expect(op.body["task"]).toBe("metric_depth");
    expect(op.body["image_url"]).toBe(url);
    expect(op.cost).toBeGreaterThan(0);
    expect(op.cost).toBeLessThan(1_000_000);
  });
  it("refuses a missing picture", () => {
    const op = planDepthOp({ imageUrl: "" });
    expect("ok" in op && op.ok === false).toBe(true);
  });
  it("runs through the sender it is given and decodes the file",
    async () => {
    const sent: unknown[] = [];
    const m = falDepthModel({ imageUrl: url,
      send: async (op) => { sent.push(op.endpoint);
        return { ok: true, files: [new Uint8Array([1, 2, 3])],
          id: "job-1", cost: op.cost, uploads: [] }; },
      decode: async (bytes) => {
        expect(Array.from(bytes)).toEqual([1, 2, 3]);
        return depthOf((x) => x, 16, 12);
      } });
    expect(m.standIn).toBe(false);
    const r = await estimateDepth(photo, m);
    expect(r.ok).toBe(true);
    expect(sent).toEqual(["google/nano-banana-3/dense-perception"]);
  });
  it("passes a refusal from fal up as a refusal", async () => {
    const m = falDepthModel({ imageUrl: url, decode: async () =>
      depthOf((x) => x, 16, 12),
    send: async () => ({ ok: false, code: "render-refused",
      message: "no" }) });
    const r = await estimateDepth(photo, m);
    expect(r).toMatchObject({ ok: false, code: "depth-model" });
  });
});
