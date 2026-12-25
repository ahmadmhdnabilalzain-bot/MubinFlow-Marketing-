// The picture road (the owner's word: top quality): how long Nano
// Banana 3 thinks, what that is priced at, and a transparent cut-out
// whose alpha is read before it is taken. No call is made.
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { encodePng } from "../../../tools/lib/texture/png.mjs";
import { planFal } from "../src";
import { FAL_PRICES } from "../src/prices-fal";
import { CLIENT, falQueue, request, rig, sheet } from "./kit";

const plan = (more: object, model = "nano_banana_3") => planFal(
  request("image", { model, requestSheet: "unused",
    asked: { width: 1024, height: 1024, format: "png" }, ...more }),
  { sheet: 1 as const, kind: "image" as const, prompt: "a loaf" },
  [], []);
const ok = (p: ReturnType<typeof plan>) => {
  if (!("body" in p)) throw new Error(p.message);
  return p;
};
const why = (p: ReturnType<typeof plan>) =>
  "body" in p ? "planned" : p.message;

beforeAll(() => injectGate(openGate()));

describe("how long Nano Banana 3 thinks", () => {
  it("is medium unless the request says otherwise", () => {
    expect(ok(plan({})).body.thinking_level).toBe("medium");
    expect(ok(plan({ thinking: "high" })).body.thinking_level)
      .toBe("high");
  });
  it("prices high thinking at the text rate, 10,000 tokens more", () => {
    const more = ok(plan({ thinking: "high" })).cost - ok(plan({})).cost;
    expect(more).toBe(10_000
      * FAL_PRICES.rows["google/nano-banana-3:out-text"]!.micros);
  });
});

describe("a transparent cut-out", () => {
  it("is asked for as png with a transparent background", () => {
    expect(ok(plan({ background: "transparent" })).body).toMatchObject({
      background: "transparent", output_format: "png" });
    expect(ok(plan({})).body).not.toHaveProperty("background");
  });
  it("is refused as a jpg, and on a model that cannot make it", () => {
    expect(why(plan({ background: "transparent",
      asked: { width: 1024, height: 1024, format: "jpg" } })))
      .toMatch(/png/);
    expect(why(plan({ background: "transparent" }, "muse_image_2")))
      .toMatch(/transparent/);
  });

  const png = (alphas: number[]) => new Uint8Array(encodePng(
    Buffer.from(alphas.flatMap((a) => [9, 9, 9, a])), alphas.length, 1, 4));
  const make = async (bytes: Uint8Array) => {
    const s = falQueue("image", bytes);
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    return await r.media.generate(CLIENT, request("image", {
      requestSheet: ref, provider: "fal", model: "nano_banana_3",
      background: "transparent" })) as
      { ok: boolean; message?: string };
  };
  it("is taken when part is clear and part is not", async () => {
    expect((await make(png([0, 255]))).ok).toBe(true);
  });
  it("is refused when nothing is clear, or everything is", async () => {
    for (const a of [[255, 255], [0, 8]]) {
      const g = await make(png(a));
      expect(g.ok).toBe(false);
      expect(g.message).toMatch(/alpha/);
    }
  });
  it("is refused when the file has no alpha channel", async () => {
    const rgb = new Uint8Array(encodePng(Buffer.from([9, 9, 9]), 1, 1, 3));
    expect((await make(rgb)).message).toMatch(/alpha/);
  });
});
