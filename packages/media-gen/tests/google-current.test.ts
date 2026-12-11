// The current Google adapters against a scripted stand-in. No call is
// made to Google; the key is made up at run time.
import { describe, expect, it } from "vitest";
import {
  googleNanoBanana3, nb3Body, nb3Refusal, pickNb3Size, veoRefusal,
} from "../src";
import { b64, json, PNG, request, scripted } from "./kit";

const KEY = "test-key-0000";
const sheet = { prompt: "a loaf" } as any;
const ctx = (http: any, over: object = {}) => ({ client: "c", key: KEY,
  http, timeoutMs: 600_000, filmDelivery: "inline", ceilings: {},
  sleep: async () => {}, references: [], ...over }) as any;
const ask = (w: number, h: number, more: object = {}) => request("image", {
  requestSheet: "x", model: "gemini-nano-banana-3",
  asked: { width: w, height: h, format: "png" }, ...more });
const answer = (usage: object | null = { total_input_tokens: 20,
  total_output_tokens: 1120, output_tokens_by_modality: [
    { modality: "image", tokens: 1120 }] }) => json(200, { id: "i1",
  status: "completed", model: "gemini-nano-banana-3",
  steps: [{ type: "model_output", content: [{ type: "image",
    mime_type: "image/png", data: b64(PNG) }] }],
  ...(usage ? { usage } : {}) });

describe("sizes", () => {
  it("picks the ratio and the smallest tier that holds the ask", () => {
    expect(pickNb3Size(1080, 1350)).toEqual({ ratio: "4:5", tier: "2K" });
    expect(pickNb3Size(1000, 1000)).toEqual({ ratio: "1:1", tier: "1K" });
    expect(pickNb3Size(1000, 777)).toBeNull();
  });
});

describe("a picture from Nano Banana 3", () => {
  it("estimates from the table: image, text allowance, input", () => {
    const e: any = googleNanoBanana3.estimate(ask(1024, 1024), sheet, 0,
      { delivery: "inline", ceilings: {} });
    // 1120 at 30, 2000 at 7.5, 6 characters at 1.5.
    expect(e).toEqual({ ok: true, estimate: 33_600 + 15_000 + 9 });
  });
  it("sends one call with the page's fields, key in one header",
    async () => {
      const s = scripted(() => answer());
      const g: any = await googleNanoBanana3.generate(ctx(s.http),
        ask(1024, 1024), sheet);
      expect(g.ok).toBe(true);
      expect(s.seen).toHaveLength(1);
      const b = JSON.parse(s.seen[0]!.body!);
      expect(b).toEqual({ model: "gemini-nano-banana-3",
        input: [{ type: "text", text: "a loaf" }],
        response_format: { type: "image", aspect_ratio: "1:1",
          image_size: "1K" },
        generation_config: { thinking_level: "minimal" },
        store: false, stream: false, background: false });
      expect(s.seen[0]!.headers["x-goog-api-key"]).toBe(KEY);
      expect(JSON.stringify(b)).not.toContain(KEY);
      expect(g.made).toMatchObject({ cost: 30 + 33_600, costBasis: "usage" });
    });
  it("says 'by table' when the answer carries no usage", async () => {
    const s = scripted(() => answer(null));
    const g: any = await googleNanoBanana3.generate(ctx(s.http),
      ask(1024, 1024), sheet);
    expect(g.made).toMatchObject({ cost: 48_609, costBasis: "by table" });
  });
  it("refuses 4K without the brief, and 4K on a short time limit",
    async () => {
      const s = scripted(() => answer());
      const a: any = await googleNanoBanana3.generate(ctx(s.http),
        ask(3000, 3000), sheet);
      expect(a.message).toContain("in writing");
      const b: any = await googleNanoBanana3.generate(
        ctx(s.http, { timeoutMs: 100_000 }),
        ask(3000, 3000, { fourK: true }), sheet);
      expect(b.message).toContain("300 seconds");
      expect(s.seen).toHaveLength(0);
    });
  it("tags a base picture and a mask for a hard-mask edit", () => {
    const b: any = nb3Body({ prompt: "swap", refs: [
      { mime: "image/png", data: "A" },
      { mime: "image/png", data: "B", role: "mask" }] });
    expect(b.input.map((x: any) => x.annotations?.[0].reference_type))
      .toEqual(["base_image", "mask", undefined]);
  });
  it("shapes the alpha and upscale requests as the page shows", () => {
    const t: any = nb3Body({ prompt: "icon", background: "transparent",
      tier: "2K", ratio: "1:1", refs: [] });
    expect(t.response_format.background).toBe("transparent");
    const u: any = nb3Body({ prompt: "", task: "upscale", tier: "4K",
      refs: [{ mime: "image/png", data: "A" }] });
    expect(u.generation_config).toEqual({ image_config: { task: "upscale" } });
    expect(u.response_format.aspect_ratio).toBeUndefined();
  });
  it("refuses what the page refuses, before any call", () => {
    const one = [{ mime: "image/png", data: "A" }];
    expect(nb3Refusal({ prompt: "x", background: "transparent",
      mime: "image/jpeg", refs: [] })).toContain("png");
    expect(nb3Refusal({ prompt: "words", task: "upscale", refs: one }))
      .toContain("no words");
    expect(nb3Refusal({ prompt: "", task: "upscale", ratio: "1:1",
      refs: one })).toContain("ratio");
    expect(nb3Refusal({ prompt: "x", refs: Array(15).fill(one[0]) }))
      .toContain("14");
    expect(nb3Refusal({ prompt: "x", refs: one })).toBeNull();
  });
});

describe("Veo 3.1", () => {
  const ok = { model: "veo-3.1-generate-001", seconds: 8, ratio: "16:9",
    output: "1080p" };
  it("says the preview models are shut down and names the successor",
    () => {
      const f: any = veoRefusal({ ...ok, model: "veo-3.1-generate-preview" });
      expect(f.message).toContain("22 October 2026");
      expect(f.message).toContain("gemini-omni-1.2-flash");
    });
  it("checks length, ratio, output and references before refusing",
    () => {
      const w = (o: object) => (veoRefusal({ ...ok, ...o }) as any).message;
      expect(w({ seconds: 5 })).toContain("4, 6 or 8");
      expect(w({ ratio: "1:1" })).toContain("16:9 and 9:16");
      expect(w({ model: "veo-3.1-fast-generate-001", output: "4k" }))
        .toContain("720p, 1080p");
      expect(w({ model: "veo-3.1-lite-generate-001", references: 1 }))
        .toContain("no reference");
      expect(w({ references: 2, seconds: 6 })).toContain("8 seconds");
      expect(w({})).toContain("cloud account");
    });
});
