// The current OpenAI picture path against a scripted stand-in.
import { describe, expect, it } from "vitest";
import { OPENAI_GAPS } from "../src/openai-current-gaps";
import { currentBody } from "../src/openai-current-body";
import { CurrentInput, currentRefusal } from "../src/openai-current-spec";
import {
  currentEstimate, readCurrent, runCurrent, type CurrentEnv,
} from "../src/openai-current-run";
import { b64, json, PNG, rig, scripted } from "./kit";

const base = { model: "gpt-image-2.6-sunburst", prompt: "a loaf" };
const parse = (o: object) => CurrentInput.parse({ ...base, ...o });
const why = (o: object) => currentRefusal(parse(o));
// A 1x1 RGBA png header: the width, height and alpha are what is read.
const png = (w: number, h: number, type = 6) => {
  const b = new Uint8Array(33);
  b.set([137, 80, 78, 71, 13, 10, 26, 10]);
  const dv = new DataView(b.buffer);
  dv.setUint32(16, w); dv.setUint32(20, h); b[24] = 8; b[25] = type;
  return { mime: "image/png" as const, data: b64(b) };
};
const answer = (n = 1) => json(200, { created: 1,
  data: Array.from({ length: n }, () => ({ b64_json: b64(PNG) })),
  usage: { input_tokens_details: { text_tokens: 10, image_tokens: 0 },
    output_tokens: 1000 } });

describe("the current OpenAI input", () => {
  it("takes a plain call and leaves unset fields out", () => {
    expect(why({})).toBeUndefined();
    expect(JSON.parse(currentBody(parse({})))).toEqual({
      model: base.model, prompt: "a loaf", n: 1, size: "auto",
      output_format: "png" });
  });
  it("sends the new fields under the page's names", () => {
    const o = JSON.parse(currentBody(parse({ quality: "max",
      complexity: "low", background: "transparent", moderation: "low",
      outputFormat: "webp", outputCompression: 40, n: 3,
      safetyIdentifier: "h", size: "1536x864" })));
    expect(o).toMatchObject({ quality: "max", complexity: "low",
      background: "transparent", moderation: "low",
      output_format: "webp", output_compression: 40, n: 3,
      safety_identifier: "h", size: "1536x864" });
  });
  it("refuses what the pages rule out", () => {
    expect(why({ background: "transparent", outputFormat: "jpeg" }))
      .toContain("png or webp");
    expect(why({ outputCompression: 5 })).toContain("jpeg and webp");
    expect(why({ frameCount: 4 })).toContain("gif");
    expect(why({ outputFormat: "svg", n: 2 })).toContain("n of 1");
    expect(why({ svg: { model: "x" } })).toContain("svg output");
    expect(why({ size: "1000x1000" })).toContain("multiples of 16");
    expect(why({ size: "3840x1024" })).toContain("ratio");
    expect(why({ size: "3840x2160" })).toContain("4K");
    expect(why({ size: "3840x2160", fourK: true })).toBeUndefined();
    expect(why({ size: "256x256" })).toContain("pixels");
    expect(why({ model: "gpt-image-2.5-flare", size: "3200x1600",
      fourK: true })).toContain("experimental");
    expect(() => parse({ n: 11 })).toThrow();
    expect(() => parse({ frameDurationMs: 10 })).toThrow();
    expect(() => parse({ safetyIdentifier: "x".repeat(129) })).toThrow();
  });
  it("lets a gif size skip the pixel floor", () => {
    expect(why({ outputFormat: "gif", size: "256x256", frameCount: 9,
      frameDurationMs: 200 })).toBeUndefined();
    expect(why({ outputFormat: "gif", mask: png(2, 2),
      pictures: [png(2, 2)] })).toContain("no mask");
  });
  it("checks markup and masks against the first picture", () => {
    const p = [png(4, 4)];
    expect(why({ pictures: p, markup: png(4, 4) })).toBeUndefined();
    expect(why({ pictures: p, markup: png(8, 4) })).toContain("size");
    expect(why({ pictures: p, markup: png(4, 4, 2) }))
      .toContain("transparent");
    expect(why({ pictures: p, markup: png(4, 4), mask: png(4, 4) }))
      .toContain("mask");
    expect(why({ markup: png(4, 4) })).toContain("picture to edit");
    expect(why({ pictures: p, mask: png(4, 4, 2) }))
      .toContain("alpha");
  });
  it("sends edit pictures, markup and mask as data urls", () => {
    const o = JSON.parse(currentBody(parse({ pictures: [png(4, 4)],
      markup: png(4, 4) })));
    expect(o.images[0].image_url).toMatch(/^data:image\/png;base64,/);
    expect(o.markup.image_url).toMatch(/^data:image\/png;base64,/);
    expect(o.mask).toBeUndefined();
    expect(JSON.stringify(o)).not.toContain("input_fidelity");
  });
  it("refuses a data url above the page's length", () => {
    const big = { mime: "image/png" as const,
      data: "A".repeat(20_971_520) };
    expect(why({ pictures: [big] })).toContain("20,971,520");
  });
  it("sends svg settings under svg.reasoning", () => {
    const o = JSON.parse(currentBody(parse({ outputFormat: "svg",
      svg: { model: "m", effort: "low" } })));
    expect(o.svg).toEqual({ model: "m", reasoning: { effort: "low" } });
  });
});

const env = async (more: Partial<CurrentEnv> = {}, http = scripted(
  () => answer()).http): Promise<{ e: CurrentEnv; key: string }> => {
  const r = await rig();
  return { key: r.key.openai, e: { keys: r.opts.keys, http, now: "2026-12-11",
  ceilings: { openaiImageOutputTokens: 4000, openaiImageInputTokens: 500 },
  ...more } };
};

describe("pricing and the call", () => {
  it("refuses an estimate without the ceilings, gif and svg", async () => {
    const { e } = await env({ ceilings: {} });
    expect(currentEstimate(base, e)).toMatchObject({ ok: false });
    const { e: e2 } = await env();
    expect(currentEstimate({ ...base, outputFormat: "gif" }, e2))
      .toMatchObject({ ok: false });
    expect(currentEstimate({ ...base, outputFormat: "svg" }, e2))
      .toMatchObject({ ok: false });
    expect(currentEstimate({ ...base, pictures: [png(4, 4)] },
      (await env({ ceilings: { openaiImageOutputTokens: 4000 } })).e))
      .toMatchObject({ ok: false });
  });
  it("refuses an old table", async () => {
    const { e } = await env({ now: "2027-03-01" });
    expect(currentEstimate(base, e)).toMatchObject({ ok: false });
  });
  it("multiplies the output ceiling by n", async () => {
    const { e } = await env();
    expect(currentEstimate({ ...base, n: 2 }, e)).toEqual(
      { ok: true, estimate: 4000 * 2 * 30 + 6 * 5 });
  });
  it("calls once and shares the usage cost over the pictures",
    async () => {
      const s = scripted(() => answer(2));
      const { e, key } = await env({}, s.http);
      const r: any = await runCurrent({ ...base, n: 2 }, e);
      expect(r.ok).toBe(true);
      expect(s.seen).toHaveLength(1);
      expect(s.seen[0]!.url).toBe(
        "https://api.openai.com/v1/images/generations");
      expect(s.seen[0]!.headers.authorization).toBe(`Bearer ${key}`);
      expect(r.made).toHaveLength(2);
      expect(r.made[0]).toMatchObject({ cost: 15_025, extension: "png",
        costBasis: "usage" });
    });
  it("goes to the edits endpoint with pictures", async () => {
    const s = scripted(() => answer());
    const { e } = await env({}, s.http);
    await runCurrent({ ...base, pictures: [png(4, 4)] }, e);
    expect(s.seen[0]!.url).toBe("https://api.openai.com/v1/images/edits");
  });
  it("makes no call when the key is missing or the input is bad",
    async () => {
      const s = scripted(() => answer());
      const { e } = await env({}, s.http);
      expect(await runCurrent({ ...base, n: 99 }, e))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(s.seen).toHaveLength(0);
    });
  it("says money may be taken when no answer comes", async () => {
    const { e } = await env({}, async () => { throw new Error("x"); });
    expect(await runCurrent(base, e)).toMatchObject(
      { ok: false, chargeUnknown: true });
  });
  it("reads a bad input in words", () => {
    expect(readCurrent({ ...base, size: "wide" })).toMatchObject(
      { ok: false, code: "invalid-input" });
  });
  it("names what the old adapter lacks, and what is not found", () => {
    expect(OPENAI_GAPS.filter((g) => g.state === "built").length)
      .toBeGreaterThan(8);
    expect(OPENAI_GAPS.some((g) => g.state === "not found")).toBe(true);
  });
});
