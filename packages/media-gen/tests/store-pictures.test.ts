// A call of several pictures stores each, in order, and answers one
// ref per picture; a call of one is as before. Scripted fal answers;
// no call is made to fal.
import { beforeAll, describe, expect, it } from "vitest";
import { createGeneratingMedia } from "../src";
import {
  CLIENT, falQueue, PNG, request, rig, sheet,
} from "./kit";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

async function four(http: any, wrap?: (put: any) => any) {
  const r = await rig({ http, mayLeave: async () => true });
  const ref = await sheet(r, { kind: "image", prompt: "four takes",
    images: 4 });
  const files: any = wrap ? { ...r.files, put: wrap(r.files.put
    .bind(r.files)) } : r.files;
  const media = createGeneratingMedia({ ...r.opts, files });
  const out: any = await media.generate(CLIENT, request("image", {
    requestSheet: ref, model: "nano_banana_3", asked: { width: 1024,
      height: 1024, format: "png" } } as any));
  return { r, out };
}

describe("storing several pictures", () => {
  it("stores four pictures in order, one ref each, one cost", async () => {
    const s = falQueue("image", (i) => new Uint8Array([137, 80, i]), 3);
    const { r, out } = await four(s.http);
    expect(out.ok).toBe(true);
    expect(out.pictures.map((p: any) => p.mime)).toEqual(
      Array(4).fill("image/png"));
    expect(out.result).toBe(out.pictures[0].ref);
    expect(new Set(out.pictures.map((p: any) => p.ref)).size).toBe(4);
    const bytes = await Promise.all(out.pictures.map(async (p: any) =>
      ((await r.files.read(CLIENT, p.ref)) as any).bytes));
    expect(bytes.map((b: Uint8Array) => b[0])).toEqual([137, 137, 137, 137]);
    expect(JSON.parse(s.seen[0]!.body!).num_images).toBe(4);
    // four pictures at 1120 image tokens, 2000 text tokens, 3 input.
    // each part is rounded up: 158,118 + 17,640 + 6.
    expect(out.actualCost).toBe(175_764);
  });
  it("answers a failure that names the picture, never part success",
    async () => {
      const s = falQueue("image", PNG, 3);
      let n = 0;
      const { out } = await four(s.http, (put: any) =>
        (c: string, i: any) => i.purpose === "media" && n++ === 2
          ? Promise.resolve({ ok: false, code: "invalid-input",
            message: "full" }) : put(c, i));
      expect(out.ok).toBe(false);
      expect(out.message).toContain("layer 2");
      expect(out.charged.cost).toBeGreaterThan(0);
      expect(out.pictures).toBeUndefined();
    });
  it("leaves a single picture as it was", async () => {
    const s = falQueue();
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const out: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(out.ok).toBe(true);
    expect(out.pictures).toBeUndefined();
    expect(typeof out.result).toBe("string");
  });
});
