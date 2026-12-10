// The ElevenLabs adapters against a scripted stand-in. No live call.
import { describe, expect, it } from "vitest";
import {
  audio, CLIENT, json, MP3, request, rig, scripted, sheet,
} from "./kit";

const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");
const voice = { id: "voice-abc12345", language: "ar", form: "standard" };

describe("a spoken line from Eleven v4", () => {
  it("sends the words, the language and the key in one header",
    async () => {
      const s = scripted(() => audio(MP3));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "voice", prompt: "مرحبا بكم",
        voice, seed: 7 });
      const g: any = await r.media.generate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(s.seen).toHaveLength(1);
      expect(s.seen[0]!.url).toBe("https://api.elevenlabs.io/v1/"
        + "text-to-speech/voice-abc12345?output_format=mp3_44100_128");
      expect(s.seen[0]!.headers["xi-api-key"]).toBe(r.key.elevenlabs);
      expect(body(s.seen[0]!)).toEqual({ text: "مرحبا بكم",
        model_id: "eleven_v4", language_code: "ar", seed: 7 });
      expect(g).toMatchObject({ ok: true, actualCost: 9 * 80,
        costBasis: "by table" });
    });
  it("sends Hindi and Urdu, which the v4 page lists", async () => {
    for (const language of ["hi", "ur"]) {
      const s = scripted(() => audio(MP3));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "voice", prompt: "hello",
        voice: { ...voice, language } });
      const g: any = await r.media.generate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(g.ok).toBe(true);
      expect(body(s.seen[0]!).language_code).toBe(language);
    }
  });
  it("estimates from the character count at the table's price",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "voice", voice: { ...voice,
        language: "en" }, prompt: "x".repeat(1000) });
      expect(await r.media.estimate(CLIENT, request("voice",
        { requestSheet: ref }))).toEqual({ ok: true, estimate: 80_000 });
    });
  it("refuses a Gulf form, a missing voice and too many characters",
    async () => {
      const r = await rig();
      const ask = async (b: object) => r.media.estimate(CLIENT,
        request("voice", { requestSheet: await sheet(r, b) }));
      const gulf = await ask({ kind: "voice", prompt: "x",
        voice: { ...voice, form: "gulf" } });
      expect(gulf).toMatchObject({ ok: false, code: "invalid-input" });
      expect((gulf as any).message).toContain("no Gulf form");
      expect(await ask({ kind: "voice", prompt: "x" }))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(await ask({ kind: "voice", voice,
        prompt: "x".repeat(10_001) }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
  it("passes ElevenLabs' words for a refusal, and a bad key by name",
    async () => {
      const pay = scripted(() => json(402, { detail: { type:
        "payment_required", code: "quota_exceeded",
        message: "not enough credits" } }));
      const r = await rig({ http: pay.http });
      const ref = await sheet(r, { kind: "voice", voice, prompt: "x" });
      const g: any = await r.media.generate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(g).toMatchObject({ ok: false, code: "render-refused" });
      expect(g.message).toContain("quota_exceeded: not enough credits");
      const bad = scripted(() => json(401, { detail: { message: "no" } }));
      const r2 = await rig({ http: bad.http });
      const ref2 = await sheet(r2, { kind: "voice", voice, prompt: "x" });
      const h: any = await r2.media.generate(CLIENT,
        request("voice", { requestSheet: ref2 }));
      expect(h).toMatchObject({ ok: false, code: "not-connected" });
      expect(h.message).toContain('secret "media-elevenlabs-key"');
      expect(JSON.stringify(h)).not.toContain(r2.key.elevenlabs);
    });
  it("treats an answer that is not audio as a refusal", async () => {
    const s = scripted(() => json(200, { ok: 1 }));
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "voice", voice, prompt: "x" });
    expect(await r.media.generate(CLIENT, request("voice",
      { requestSheet: ref }))).toMatchObject({ ok: false,
      code: "render-refused" });
  });
});

describe("a piece of music from Eleven Music", () => {
  const ask = (len: number, model = "music_v2_5") => ({
    asked: { lengthSeconds: len, format: "mp3" as const }, model });
  it("asks for milliseconds, C2PA signing and instrumental",
    async () => {
      const s = scripted(() => audio(MP3));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "music", prompt: "warm oud",
        instrumental: true });
      const g: any = await r.media.generate(CLIENT, request("music",
        { requestSheet: ref, ...ask(30) }));
      expect(s.seen[0]!.url).toBe("https://api.elevenlabs.io/v1/music"
        + "?output_format=mp3_48000_192");
      expect(body(s.seen[0]!)).toEqual({ prompt: "warm oud",
        music_length_ms: 30_000, model_id: "music_v2_5",
        force_instrumental: true, sign_with_c2pa: true });
      expect(g).toMatchObject({ ok: true, actualCost: 150_000,
        costBasis: "by table", mark: expect.stringContaining("C2PA") });
    });
  it("rounds a part minute up, and refuses a seed or over five minutes",
    async () => {
      const r = await rig();
      const run = async (len: number, more: object = {}) =>
        r.media.estimate(CLIENT, request("music", { ...ask(len),
          requestSheet: await sheet(r, { kind: "music", prompt: "x",
            ...more }) }));
      expect(await run(61)).toEqual({ ok: true, estimate: 300_000 });
      expect(await run(301)).toMatchObject({ ok: false });
      expect(await run(30, { seed: 3 })).toMatchObject({ ok: false });
    });
});
