// The host's model setting: each kind and purpose names its provider
// and model; the record says who chose and what the provider reported.
import { describe, expect, it } from "vitest";
import {
  b64, CLIENT, dec, imageAnswer, json, PNG, request, rig, scripted, sheet,
} from "./kit";

const record = async (r: any, ref: string) => JSON.parse(dec(
  (await r.files.read(CLIENT, ref)).bytes));

describe("the model is a setting, not fixed in an adapter", () => {
  it("sends a draft and a finished piece to the models set for them",
    async () => {
      const s = scripted((q) => q.url.includes("openai")
        ? json(200, { output_format: "png", data: [{ b64_json: b64(PNG) }],
          usage: { output_tokens: 100, input_tokens_details: {
            text_tokens: 1, image_tokens: 0 } } }) : imageAnswer());
      const r = await rig({ http: s.http, ceilings: {
        openaiImageOutputTokens: 4000 }, models: { image: {
        draft: { provider: "google", model: "gemini-nano-banana-2.1" },
        finished: { provider: "openai", model: "gpt-image-2.6-sunburst" },
      } } });
      const draft = await sheet(r, { kind: "image", prompt: "a",
        purpose: "draft" });
      const done = await sheet(r, { kind: "image", prompt: "a",
        purpose: "finished" });
      // The request names Google both times; the setting decides.
      const ask = (ref: string) => request("image", { requestSheet: ref });
      const a: any = await r.media.generate(CLIENT, ask(draft));
      const b: any = await r.media.generate(CLIENT, ask(done));
      expect(s.seen.map((x) => new URL(x.url).host)).toEqual(
        ["generativelanguage.googleapis.com", "api.openai.com"]);
      expect(await record(r, a.provenance)).toMatchObject({
        provider: "google", chosenBy: "setting", purpose: "draft",
        modelReported: "gemini-nano-banana-2.1" });
      expect(await record(r, b.provenance)).toMatchObject({
        provider: "openai", model: "gpt-image-2.6-sunburst",
        chosenBy: "setting", purpose: "finished",
        modelReported: "not reported by the provider" });
    });
  it("treats a sheet with no purpose as finished, and the estimate "
    + "follows the setting", async () => {
    const r = await rig({ models: { image: { finished: {
      provider: "openai", model: "gpt-image-2.6-flare" } } },
    ceilings: { openaiImageOutputTokens: 1000 } });
    const ref = await sheet(r, { kind: "image", prompt: "ab" });
    expect(await r.media.estimate(CLIENT,
      request("image", { requestSheet: ref }))).toEqual(
      { ok: true, estimate: 30_010 });
  });
  it("uses the request's own choice where no setting names a model",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig({ http: s.http, models: {} });
      const ref = await sheet(r, { kind: "image", prompt: "a" });
      const g: any = await r.media.generate(CLIENT,
        request("image", { requestSheet: ref }));
      expect((await record(r, g.provenance)).chosenBy).toBe("request");
    });
  it("refuses a setting that names a provider with no adapter",
    async () => {
      const r = await rig({ models: { image: { finished: {
        provider: "nobody" as any, model: "m" } } } });
      const ref = await sheet(r, { kind: "image", prompt: "a" });
      expect(await r.media.estimate(CLIENT,
        request("image", { requestSheet: ref }))).toMatchObject({
        ok: false, code: "not-connected" });
    });
  it("refuses the v4 Turbo voice while its limit is not found",
    async () => {
      const r = await rig({ models: { voice: { finished: {
        provider: "elevenlabs", model: "eleven_v4_turbo" } } } });
      const ref = await sheet(r, { kind: "voice", prompt: "hi", voice: {
        id: "voice-abc12345", language: "en" } });
      const e: any = await r.media.estimate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(e).toMatchObject({ ok: false, code: "invalid-input" });
      expect(e.message).toContain("not found");
    });
});
