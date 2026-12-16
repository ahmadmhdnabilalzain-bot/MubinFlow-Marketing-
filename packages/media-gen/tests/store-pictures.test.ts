// A call of several pictures stores each, in order, and answers one
// ref per picture; a call of one is as before. Scripted Google
// answers; no call is made to Google.
import { describe, expect, it } from "vitest";
import { createGeneratingMedia } from "../src";
import {
  b64, CLIENT, imageAnswer, json, PNG, request, rig, scripted, sheet,
} from "./kit";

const JPG = new Uint8Array([255, 216, 255, 224, 4, 4]);
const layers = (...mimes: string[]) => json(200, { id: "i1",
  status: "completed", steps: [{ type: "model_output",
    content: mimes.map((m, i) => ({ type: "image", mime_type: m,
      data: b64(i === 2 ? JPG : new Uint8Array([137, 80, i])) })) }],
  usage: { total_input_tokens: 10, output_tokens_by_modality: [
    { modality: "image", tokens: 1120 * mimes.length }] } });

async function split(http: any, wrap?: (put: any) => any) {
  const r = await rig({ http, mayLeave: async () => true });
  const pic: any = await r.files.put(CLIENT, { purpose: "logo",
    bytes: PNG, extension: "png" });
  const ref = await sheet(r, { kind: "image", prompt: "split it into four",
    references: [{ file: pic.ref }] });
  const files: any = wrap ? { ...r.files, put: wrap(r.files.put
    .bind(r.files)) } : r.files;
  const media = createGeneratingMedia({ ...r.opts, files });
  const out: any = await media.generate(CLIENT, request("image", {
    requestSheet: ref, model: "gemini-nano-banana-3",
    task: "layer_split", layers: 4, asked: { width: 1024, height: 1024,
      format: "png" } } as any));
  return { r, out };
}

describe("storing several pictures", () => {
  it("stores four layers in order, one ref each, one cost", async () => {
    const s = scripted(() => layers("image/png", "image/png",
      "image/jpeg", "image/png"));
    const { r, out } = await split(s.http);
    expect(out.ok).toBe(true);
    expect(out.pictures.map((p: any) => p.mime)).toEqual(["image/png",
      "image/png", "image/jpeg", "image/png"]);
    expect(out.result).toBe(out.pictures[0].ref);
    expect(new Set(out.pictures.map((p: any) => p.ref)).size).toBe(4);
    const bytes = await Promise.all(out.pictures.map(async (p: any) =>
      ((await r.files.read(CLIENT, p.ref)) as any).bytes));
    expect(bytes.map((b: Uint8Array) => b[0])).toEqual([137, 137, 255, 137]);
    // 10 input characters at 1.5, four pictures at 30 a token.
    expect(out.actualCost).toBe(Math.ceil(10 * 1.5 + 4480 * 30));
  });
  it("answers a failure that names the layer, never part success",
    async () => {
      const s = scripted(() => layers("image/png", "image/png",
        "image/jpeg", "image/png"));
      let n = 0;
      const { out } = await split(s.http, (put: any) =>
        (c: string, i: any) => i.purpose === "media" && n++ === 2
          ? Promise.resolve({ ok: false, code: "invalid-input",
            message: "full" }) : put(c, i));
      expect(out.ok).toBe(false);
      expect(out.message).toContain("layer 2");
      expect(out.charged.cost).toBeGreaterThan(0);
      expect(out.pictures).toBeUndefined();
    });
  it("leaves a single picture as it was", async () => {
    const s = scripted(() => imageAnswer());
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const out: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(out.ok).toBe(true);
    expect(out.pictures).toBeUndefined();
    expect(typeof out.result).toBe("string");
  });
});
