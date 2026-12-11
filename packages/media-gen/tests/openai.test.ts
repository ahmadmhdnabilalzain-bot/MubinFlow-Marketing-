// The OpenAI picture adapter against a scripted stand-in. No live call.
import { describe, expect, it } from "vitest";
import { openaiImage } from "../src/openai-image";
import { jpegSize, pngInfo } from "../src/openai-edit";
import {
  b64, CLIENT, json, PNG, request, rig, scripted, sheet,
} from "./kit";

const req = (ref: string, o: object = {}) => request("image", {
  requestSheet: ref, provider: "openai", model: "gpt-image-2.6-sunburst",
  ...o });
const answer = (usage: object | null = { input_tokens: 10,
  input_tokens_details: { text_tokens: 10, image_tokens: 0 },
  output_tokens: 1000, total_tokens: 1010 }) => json(200, {
  created: 1, output_format: "png", data: [{ b64_json: b64(PNG) }],
  ...(usage ? { usage } : {}) });
const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");

describe("a picture from OpenAI GPT Image", () => {
  it("refuses an estimate until the host sets a token ceiling",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
      const e: any = await r.media.estimate(CLIENT, req(ref));
      expect(e).toMatchObject({ ok: false, code: "invalid-input" });
      expect(e.message).toContain("not found");
      const g = await r.media.generate(CLIENT, req(ref));
      expect(g).toMatchObject({ ok: false, code: "invalid-input" });
    });
  it("estimates the ceiling at the table's rate, rounded up", async () => {
    const r = await rig({ ceilings: { openaiImageOutputTokens: 4000 } });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    // 4000 x 30 + 6 characters x 5.
    expect(await r.media.estimate(CLIENT, req(ref))).toEqual(
      { ok: true, estimate: 120_030 });
  });
  it("sends one call with the key in the header, size rounded up to 16",
    async () => {
      const s = scripted(() => answer());
      const r = await rig({ http: s.http,
        ceilings: { openaiImageOutputTokens: 4000 } });
      const ref = await sheet(r, { kind: "image", prompt: "a loaf",
        purpose: "draft" });
      const g: any = await r.media.generate(CLIENT, req(ref,
        { asked: { width: 1080, height: 1350, format: "png" } }));
      expect(s.seen).toHaveLength(1);
      expect(s.seen[0]!.url).toBe(
        "https://api.openai.com/v1/images/generations");
      expect(s.seen[0]!.headers.authorization).toBe(
        `Bearer ${r.key.openai}`);
      expect(body(s.seen[0]!)).toEqual({ model: "gpt-image-2.6-sunburst",
        prompt: "a loaf", n: 1, size: "1088x1360", quality: "low",
        output_format: "png" });
      expect(JSON.stringify(s.seen[0]).split(r.key.openai)).toHaveLength(2);
      // 10 text at 5 and 1000 output at 30.
      expect(g).toMatchObject({ ok: true, actualCost: 50 + 30_000,
        costBasis: "usage" });
    });
  it("costs the ceiling by table when no usage comes back", async () => {
    const r = await rig({ http: scripted(() => answer(null)).http,
      ceilings: { openaiImageOutputTokens: 4000 } });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    expect(await r.media.generate(CLIENT, req(ref))).toMatchObject({
      ok: true, actualCost: 120_030, costBasis: "by table" });
  });
  it("refuses sizes and references it cannot make, and 2.5 above 1440p",
    async () => {
      const r = await rig({ ceilings: { openaiImageOutputTokens: 4000 },
        mayLeave: async () => true });
      const ref = await sheet(r, { kind: "image", prompt: "x" });
      const ask = (o: object) => r.media.estimate(CLIENT, req(ref, o));
      for (const a of [{ width: 4000, height: 1000, format: "png" },
        { width: 3840, height: 2160, format: "png" }]) {
        const m = a.width === 3840 ? "gpt-image-2.5-flare"
          : "gpt-image-2.6-flare";
        expect(await ask({ asked: a, model: m })).toMatchObject(
          { ok: false });
      }
      const pic: any = await r.files.put(CLIENT, { purpose: "logo",
        bytes: PNG, extension: "png" });
      const withRef = await sheet(r, { kind: "image", prompt: "x",
        references: [{ file: pic.ref }] });
      expect(await r.media.estimate(CLIENT, req(withRef)))
        .toMatchObject({ ok: false });
    });
  it("passes OpenAI's words for a blocked prompt", async () => {
    const s = scripted(() => json(400, { error: { type:
      "image_generation_user_error", code: "moderation_blocked",
      message: "blocked" } }));
    const r = await rig({ http: s.http,
      ceilings: { openaiImageOutputTokens: 4000 } });
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g).toMatchObject({ ok: false, code: "render-refused" });
    expect(g.message).toContain("moderation_blocked");
  });

  it("keeps the 4K refusal when pictures are listed", async () => {
    const s = scripted(() => answer());
    const r = await rig({ http: s.http, mayLeave: async () => true,
      ceilings: { openaiImageOutputTokens: 4000,
        openaiImageInputTokens: 2000 } });
    const pic: any = await r.files.put(CLIENT, { purpose: "logo",
      bytes: PNG, extension: "png" });
    const ref = await sheet(r, { kind: "image", prompt: "x",
      references: [{ file: pic.ref, role: "subject" }] });
    const g: any = await r.media.generate(CLIENT, req(ref,
      { asked: { width: 3840, height: 2160, format: "png" } }));
    expect(g).toMatchObject({ ok: false, code: "invalid-input" });
    expect(g.message).toContain("4K");
    expect(s.seen).toHaveLength(0);
  });
});

// A real product photograph goes by the edits endpoint.
const png = (w: number, h: number, colour = 6) => {
  const b = new Uint8Array(33);
  b.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  new DataView(b.buffer).setUint32(16, w);
  new DataView(b.buffer).setUint32(20, h);
  b[24] = 8; b[25] = colour;
  return b;
};
const pic = (bytes: Uint8Array, role?: string, mime = "image/png") =>
  ({ mime, data: b64(bytes), ...(role ? { role } : {}) });
const ctx = (references: object[], http: any, more: object = {}) => ({
  client: CLIENT, key: "k-test", http, timeoutMs: 1000, filmDelivery:
    "inline", sleep: async () => {}, references,
  ceilings: { openaiImageOutputTokens: 4000, openaiImageInputTokens: 2000,
    ...more } }) as any;
const SHEET = { sheet: 1, kind: "image", prompt: "a loaf on a table",
  purpose: "finished" } as any;
const asked = req("x", { asked: { width: 1024, height: 1024,
  format: "png" } });

describe("GPT Image edits with reference pictures", () => {
  it("sends the pictures as data URLs to the edits endpoint", async () => {
    const s = scripted(() => answer());
    const r = await rig({ http: s.http, mayLeave: async () => true,
      ceilings: { openaiImageOutputTokens: 4000,
        openaiImageInputTokens: 2000 } });
    const f: any = await r.files.put(CLIENT, { purpose: "logo",
      bytes: PNG, extension: "png" });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf",
      references: [{ file: f.ref, role: "subject" }] });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(s.seen).toHaveLength(1);
    expect(s.seen[0]!.url).toBe("https://api.openai.com/v1/images/edits");
    expect(s.seen[0]!.headers.authorization).toBe(
      `Bearer ${r.key.openai}`);
    const j = body(s.seen[0]!);
    expect(j.images).toEqual([{ image_url:
      `data:image/png;base64,${b64(PNG)}` }]);
    expect(j).toMatchObject({ model: "gpt-image-2.6-sunburst",
      prompt: "a loaf", n: 1, size: "1024x1024", quality: "high" });
    expect(j.mask).toBeUndefined();
    expect(j.input_fidelity).toBeUndefined();
    expect(JSON.stringify(s.seen[0]).split(r.key.openai)).toHaveLength(2);
    expect(g).toMatchObject({ ok: true, costBasis: "usage" });
  });
  it("estimates the pictures only with an input ceiling", async () => {
    const f = async (c: object) => {
      const r = await rig({ ceilings: c, mayLeave: async () => true });
      const p: any = await r.files.put(CLIENT, { purpose: "logo",
        bytes: PNG, extension: "png" });
      const ref = await sheet(r, { kind: "image", prompt: "a loaf",
        references: [{ file: p.ref }] });
      return r.media.estimate(CLIENT, req(ref));
    };
    const no: any = await f({ openaiImageOutputTokens: 4000 });
    expect(no).toMatchObject({ ok: false, code: "invalid-input" });
    expect(no.message).toContain("not found");
    // 4000 x 30, 6 characters x 5 and 2000 picture tokens x 8.
    expect(await f({ openaiImageOutputTokens: 4000,
      openaiImageInputTokens: 2000 })).toEqual(
      { ok: true, estimate: 120_000 + 30 + 16_000 });
  });
  it("sends a mask with the first picture and costs the usage",
    async () => {
      const s = scripted(() => answer({ input_tokens: 700,
        input_tokens_details: { text_tokens: 20, image_tokens: 680 },
        output_tokens: 1000, total_tokens: 1700 }));
      const g: any = await openaiImage.generate(ctx([
        pic(png(64, 64, 2)), pic(png(64, 64, 6), "mask")], s.http),
      asked, SHEET);
      const j = body(s.seen[0]!);
      expect(j.images).toHaveLength(1);
      expect(j.mask.image_url).toMatch(/^data:image\/png;base64,/);
      // 20 text x 5, 680 picture x 8, 1000 output x 30.
      expect(g).toMatchObject({ ok: true, made: { costBasis: "usage",
        cost: 100 + 5_440 + 30_000 } });
    });
  it("refuses a bad mask or too many pictures before any call",
    async () => {
      const s = scripted(() => answer());
      const go = (refs: object[]) => openaiImage.generate(
        ctx(refs, s.http), asked, SHEET) as Promise<any>;
      const cases: [object[], string][] = [
        [[pic(png(64, 64, 2))].concat([pic(png(64, 64, 2), "mask")]),
          "alpha"],
        [[pic(png(64, 64, 2)), pic(png(32, 32, 6), "mask")], "size"],
        [[pic(png(64, 64, 2)), pic(PNG, "mask", "image/jpeg")], "format"],
        [[pic(png(64, 64, 6), "mask")], "mask alone"],
        [Array.from({ length: 17 }, () => pic(PNG)), "16"],
      ];
      for (const [refs, word] of cases) {
        const g = await go(refs);
        expect(g).toMatchObject({ ok: false, code: "invalid-input" });
        expect(g.message).toContain(word);
      }
      expect(s.seen).toHaveLength(0);
    });
  it("refuses pictures without an input ceiling and reads headers",
    async () => {
      const s = scripted(() => answer());
      const g: any = await openaiImage.generate(
        ctx([pic(PNG)], s.http, { openaiImageInputTokens: 0 }),
        asked, SHEET);
      expect(g).toMatchObject({ ok: false, code: "invalid-input" });
      expect(pngInfo(png(30, 20, 4))).toEqual(
        { w: 30, h: 20, alpha: true });
      expect(pngInfo(PNG)).toBeUndefined();
      const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xc0, 0, 17, 8, 0, 20,
        0, 30, 3, 0, 0, 0, 0, 0, 0]);
      expect(jpegSize(jpg)).toEqual({ w: 30, h: 20 });
    });
});
