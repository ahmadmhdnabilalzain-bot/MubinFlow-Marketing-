// The OpenAI picture adapter against a scripted stand-in. No live call.
import { describe, expect, it } from "vitest";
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
});
