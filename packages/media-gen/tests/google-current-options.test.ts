// The Nano Banana 3 options the adapter now passes: thinking,
// background, upscale, layer split, layered svg, extra references
// beside a mask, and an answer of several pictures. Hand-written
// bodies; no call is made to Google.
import { describe, expect, it } from "vitest";
import {
  googleNanoBanana3, nb3Body, nb3Images, nb3Outputs, nb3Refusal,
} from "../src";
import { b64, json, PNG, request, scripted } from "./kit";

const sheet = { prompt: "split it" } as any;
const env = { delivery: "inline", ceilings: {} } as any;
const ctx = (http: any, refs: any[] = [], over: object = {}) => ({
  client: "c", key: "test-key-0000", http, timeoutMs: 600_000,
  filmDelivery: "inline", ceilings: {}, sleep: async () => {},
  references: refs, ...over }) as any;
const ask = (more: object = {}, w = 1024, h = 1024) => request("image", {
  requestSheet: "x", model: "gemini-nano-banana-3",
  asked: { width: w, height: h, format: "png" }, ...more });
const pic = (role?: string) => ({ mime: "image/png", data: "A",
  ...(role ? { role } : {}) });
const blocks = (...mimes: string[]) => mimes.map((m) => ({ type: "image",
  mime_type: m, data: b64(PNG) }));
const answer = (...mimes: string[]) => json(200, { id: "i1",
  status: "completed", steps: [{ type: "model_output",
    content: blocks(...mimes) }],
  usage: { total_input_tokens: 10, output_tokens_by_modality: [
    { modality: "image", tokens: 1120 * mimes.length }] } });
const sent = (s: any) => JSON.parse(s.seen[0].body);

describe("thinking and background pass through", () => {
  it("sends the level and background the request carries", async () => {
    const s = scripted(() => answer("image/png"));
    const g: any = await googleNanoBanana3.generate(ctx(s.http),
      ask({ thinking: "high", background: "transparent" }), sheet);
    expect(g.ok).toBe(true);
    const b = sent(s);
    expect(b.generation_config).toEqual({ thinking_level: "high" });
    expect(b.response_format.background).toBe("transparent");
    expect(g.made.images).toBeUndefined();
  });
  it("refuses a transparent jpeg before any call", async () => {
    const s = scripted(() => answer("image/png"));
    const g: any = await googleNanoBanana3.generate(ctx(s.http),
      ask({ background: "transparent",
        asked: { width: 1024, height: 1024, format: "jpg" } }), sheet);
    expect(g.message).toContain("png");
    expect(s.seen).toHaveLength(0);
  });
});

describe("upscale", () => {
  it("sends the task, no ratio, no words, and bills each picture",
    async () => {
      const s = scripted(() => answer("image/png", "image/png"));
      const refs = [pic(), pic()];
      const g: any = await googleNanoBanana3.generate(ctx(s.http, refs),
        ask({ task: "upscale", asked: { width: 2000, height: 2000,
          format: "png" } }), { prompt: "" } as any);
      expect(g.ok).toBe(true);
      const b = sent(s);
      expect(b.generation_config).toEqual(
        { image_config: { task: "upscale" } });
      expect(b.response_format.aspect_ratio).toBeUndefined();
      expect(b.input).toHaveLength(2);
      expect(g.made.images).toHaveLength(2);
      const one: any = googleNanoBanana3.estimate(
        ask({ task: "upscale" }, 2000, 2000), { prompt: "" } as any, 1, env);
      const two: any = googleNanoBanana3.estimate(
        ask({ task: "upscale" }, 2000, 2000), { prompt: "" } as any, 2, env);
      expect(two.estimate - one.estimate).toBe(1680 * 30 + 1120 * 1.5);
    });
  it("refuses thinking on an upscale, and words", () => {
    expect(nb3Refusal({ prompt: "", task: "upscale", thinking: "high",
      tier: "2K", refs: [pic()] })).toContain("no effect");
    expect(nb3Refusal({ prompt: "x", task: "upscale", tier: "2K",
      refs: [pic()] })).toContain("no words");
  });
});

describe("layer split", () => {
  const split = (more: object = {}) => ask({ task: "layer_split",
    layers: 4, thinking: "high", ...more });
  it("is a request of words: no task field, png, ratio matched",
    async () => {
      const s = scripted(() => answer("image/png", "image/png",
        "image/png", "image/png"));
      const g: any = await googleNanoBanana3.generate(
        ctx(s.http, [pic()]), split(), sheet);
      expect(g.ok).toBe(true);
      const b = sent(s);
      expect(b.generation_config).toEqual({ thinking_level: "high" });
      expect(b.response_format).toEqual({ type: "image",
        aspect_ratio: "1:1", image_size: "1K", mime_type: "image/png" });
      expect(g.made.images).toHaveLength(4);
      expect(g.made.cost).toBe(Math.ceil(10 * 1.5 + 4480 * 30));
    });
  it("estimates one picture for each layer", () => {
    const e = (n: number) => (googleNanoBanana3.estimate(split(
      { layers: n }), sheet, 1, env) as any).estimate;
    expect(e(4) - e(3)).toBe(1120 * 30);
  });
  it("refuses what the page does not give", async () => {
    const s = scripted(() => answer("image/png"));
    const run = async (more: object, refs = [pic()], over = {}) =>
      ((await googleNanoBanana3.generate(ctx(s.http, refs, over),
        split(more), sheet)) as any).message;
    expect(await run({ layers: 2 })).toContain("3 to 6");
    expect(await run({ layers: undefined })).toContain("3 to 6");
    expect(await run({ background: "transparent" })).toContain("auto");
    expect(await run({}, [pic(), pic()])).toContain("one source");
    expect(await run({}, [pic()], { timeoutMs: 100_000 }))
      .toContain("300 seconds");
    expect(await run({ asked: { width: 1024, height: 1024,
      format: "jpg" } })).toContain("png");
    expect(s.seen).toHaveLength(0);
  });
});

describe("layered svg", () => {
  it("sends the task from words alone and returns svg then png",
    async () => {
      const s = scripted(() => answer("image/svg+xml", "image/png"));
      const g: any = await googleNanoBanana3.generate(ctx(s.http),
        ask({ task: "svg_layering", layers: 1 }), sheet);
      expect(g.ok).toBe(true);
      expect(sent(s).generation_config.image_config)
        .toEqual({ task: "svg_layering" });
      expect(g.made.extension).toBe("svg");
      expect(g.made.images.map((x: any) => x.mime))
        .toEqual(["image/svg+xml", "image/png"]);
    });
  it("refuses a picture, 4K and an unstated layer count", () => {
    expect(nb3Refusal({ prompt: "x", task: "svg_layering", layers: 1,
      refs: [pic()] })).toContain("words alone");
    expect(nb3Refusal({ prompt: "x", task: "svg_layering", layers: 1,
      tier: "4K", refs: [] })).toContain("1K or 2K");
    expect(nb3Refusal({ prompt: "x", task: "svg_layering", refs: [] }))
      .toContain("how many");
  });
});

describe("a mask with other references", () => {
  it("tags the base alone; the others stay untagged", () => {
    const b: any = nb3Body({ prompt: "swap", refs: [pic("style"),
      pic("base"), pic("mask"), pic()] });
    expect(b.input.map((x: any) => x.annotations?.[0].reference_type))
      .toEqual([undefined, "base_image", "mask", undefined, undefined]);
  });
  it("takes the first picture as base when none is named", () => {
    const b: any = nb3Body({ prompt: "swap", refs: [pic(), pic(),
      pic("mask")] });
    expect(b.input.map((x: any) => x.annotations?.[0].reference_type))
      .toEqual(["base_image", undefined, "mask", undefined]);
  });
  it("refuses two masks, two bases, a task, 4K and a jpeg mask", () => {
    const r = (o: object, refs: any[]) => nb3Refusal({ prompt: "x",
      refs, ...o });
    expect(r({}, [pic(), pic("mask"), pic("mask")])).toContain("one mask");
    expect(r({}, [pic("base"), pic("base"), pic("mask")]))
      .toContain("one base");
    expect(r({ task: "layer_split", layers: 3, mime: "image/png" },
      [pic(), pic("mask")])).toContain("joins no task");
    expect(r({ tier: "4K" }, [pic(), pic("mask")])).toContain("2K at most");
    expect(r({}, [pic(), { ...pic("mask"), mime: "image/jpeg" }]))
      .toContain("png");
    expect(r({}, [pic(), pic("mask")])).toBeNull();
  });
});

describe("answers of several pictures", () => {
  it("lists every picture in order with its mime type", () => {
    const j = { steps: [{ type: "model_output", content: [
      ...blocks("image/png", "image/jpeg"), { type: "text", text: "hi" }] },
    { type: "model_output", content: blocks("image/webp") }] };
    expect(nb3Images(j).map((x) => [x.mime, x.extension])).toEqual([
      ["image/png", "png"], ["image/jpeg", "jpg"], ["image/webp", "webp"]]);
    expect(nb3Images({})).toEqual([]);
  });
  it("counts the pictures a task asks for", () => {
    expect(nb3Outputs({ refs: [] })).toBe(1);
    expect(nb3Outputs({ task: "upscale", refs: [pic(), pic()] })).toBe(2);
    expect(nb3Outputs({ task: "layer_split", layers: 5, refs: [] })).toBe(5);
  });
});
