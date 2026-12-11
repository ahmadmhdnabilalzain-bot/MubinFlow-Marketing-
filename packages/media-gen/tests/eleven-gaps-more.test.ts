// Voice isolation, the voice changer and dubbing against a scripted
// stand-in. No live call, no real key.
import { describe, expect, it } from "vitest";
import {
  addDubLanguage, changeVoice, createDub, dubEstimate, fetchDubFile,
  isolateVoice, pollDub, readFormat,
} from "../src";
import type { CallContext, HttpResponse } from "../src";
import { ELEVEN_MORE_PRICES } from "../src/eleven-prices";
import { priceOf } from "../src/prices";
import { audio, dec, enc, json, MP3, scripted } from "./kit";

const ctx = (http: CallContext["http"], sleeps: number[] = []):
CallContext => ({ client: "demo-bakery", key: "stand-in-key-0002", http,
  timeoutMs: 1000, sleep: async (ms) => { sleeps.push(ms); },
  ceilings: {}, filmDelivery: "inline", references: [] });
const rec = { bytes: enc("RIFFdata"), filename: "take.wav",
  mime: "audio/wav", seconds: 61 };

describe("voice isolation", () => {
  it("sends the recording as multipart and prices by whole minute",
    async () => {
      const s = scripted(() => audio(MP3));
      const g: any = await isolateVoice(ctx(s.http), rec);
      expect(g).toMatchObject({ ok: true, cost: 2 * 120_000 });
      const r = s.seen[0]!;
      expect(r.url).toBe("https://api.elevenlabs.io/v1/audio-isolation");
      expect(r.headers["content-type"]).toMatch(
        /^multipart\/form-data; boundary=/);
      expect(r.headers["xi-api-key"]).toBe("stand-in-key-0002");
      const text = dec(r.bytes!);
      expect(text).toContain('name="audio"; filename="take.wav"');
      expect(text).toContain("RIFFdata");
    });
  it("says pcm_s16le_16 when the recording is that", async () => {
    const s = scripted(() => audio(MP3));
    await isolateVoice(ctx(s.http), { ...rec,
      fileFormat: "pcm_s16le_16" });
    expect(dec(s.seen[0]!.bytes!)).toContain(
      'name="file_format"\r\n\r\npcm_s16le_16');
  });
  it("refuses an empty or over-long recording before sending",
    async () => {
      const s = scripted(() => audio(MP3));
      expect(await isolateVoice(ctx(s.http), { ...rec,
        bytes: new Uint8Array(0) })).toMatchObject({ ok: false });
      expect(await isolateVoice(ctx(s.http), { ...rec,
        seconds: 3601 })).toMatchObject({ ok: false });
      expect(s.seen).toHaveLength(0);
    });
  it("meets the refusals of eleven-common", async () => {
    const f = (h: CallContext["http"]) => isolateVoice(ctx(h), rec);
    expect(await f(scripted(() => json(403, {})).http)).toMatchObject({
      ok: false, code: "not-connected" });
    const p: any = await f(scripted(() => json(422, { detail: [{
      msg: "bad file stand-in-key-0002" }] })).http);
    expect(p.message).toContain("bad file [key]");
    expect(await f(async () => { throw new Error("x"); }))
      .toMatchObject({ ok: false, chargeUnknown: true });
    expect(await f(scripted(() => json(200, { a: 1 })).http))
      .toMatchObject({ ok: false, code: "render-refused" });
    const e: any = await f(scripted(() => audio(new Uint8Array(0))).http);
    expect(e.charged.cost).toBe(240_000);
  });
});

describe("the voice changer", () => {
  const args = { voiceId: "voice-abc12345", model: "model-sts",
    format: readFormat("mp3_44100_128")! };
  it("sends voice, model, settings and seed, with the format in the query",
    async () => {
      const s = scripted(() => audio(MP3));
      const g: any = await changeVoice(ctx(s.http), rec, { ...args,
        settings: { stability: 0.6 }, seed: 5,
        removeBackgroundNoise: true });
      expect(g.ok).toBe(true);
      expect(s.seen[0]!.url).toBe("https://api.elevenlabs.io/v1/"
        + "speech-to-speech/voice-abc12345?output_format=mp3_44100_128");
      const t = dec(s.seen[0]!.bytes!);
      expect(t).toContain('name="model_id"\r\n\r\nmodel-sts');
      expect(t).toContain('{"stability":0.6}');
      expect(t).toContain('name="seed"\r\n\r\n5');
      expect(t).toContain('name="remove_background_noise"\r\n\r\ntrue');
    });
  it("refuses a missing model, a bad setting and a bad seed", async () => {
    const s = scripted(() => audio(MP3));
    const c = ctx(s.http);
    expect(await changeVoice(c, rec, { ...args, model: "" }))
      .toMatchObject({ ok: false });
    expect(await changeVoice(c, rec, { ...args,
      settings: { speed: 5 } })).toMatchObject({ ok: false });
    expect(await changeVoice(c, rec, { ...args, seed: -1 }))
      .toMatchObject({ ok: false });
    expect(s.seen).toHaveLength(0);
  });
  it("is priced by the minute and meets a refusal", async () => {
    const s = scripted(() => json(401, {}));
    expect(await changeVoice(ctx(s.http), rec, args)).toMatchObject({
      ok: false, code: "not-connected" });
    const o: any = await changeVoice(ctx(scripted(() => audio(MP3)).http),
      { ...rec, seconds: 30 }, args);
    expect(o.cost).toBe(120_000);
  });
});

describe("dubbing", () => {
  const project = json(201, { project_id: "p1", status: "queued" });
  const target = (status: string, extra: object = {}) => json(200, {
    language_id: "l1", project_id: "p1", target_language: "ar", status,
    ...extra });
  it("creates a project, defaulting to dubbing_v2, with key terms",
    async () => {
      const s = scripted(() => project);
      const g: any = await createDub(ctx(s.http), { seconds: 90,
        source: { url: "https://example.test/ad.mp4" },
        keyterms: ["Mubin", "Gulf Bakery"], sourceLanguage: "en" });
      expect(g).toEqual({ ok: true, projectId: "p1", status: "queued" });
      expect(s.seen[0]!.url).toBe(
        "https://api.elevenlabs.io/v1/dubbing/project");
      const t = dec(s.seen[0]!.bytes!);
      expect(t).toContain('name="model_id"\r\n\r\ndubbing_v2');
      expect(t).toContain('name="source_url"\r\n\r\nhttps://example.test');
      expect(t).toContain('name="keyterms"\r\n\r\nMubin');
      expect(t).toContain('name="keyterms"\r\n\r\nGulf Bakery');
    });
  it("refuses a bad key term, a non-https url and no length", async () => {
    const s = scripted(() => project);
    const c = ctx(s.http);
    const src = { url: "https://example.test/a.mp4" };
    expect(await createDub(c, { seconds: 9, source: src,
      keyterms: ["a<b"] })).toMatchObject({ ok: false });
    expect(await createDub(c, { seconds: 9, source: src,
      keyterms: ["one two three four five six"] }))
      .toMatchObject({ ok: false });
    expect(await createDub(c, { seconds: 9,
      source: { url: "http://example.test/a.mp4" } }))
      .toMatchObject({ ok: false });
    expect(await createDub(c, { seconds: 0, source: src }))
      .toMatchObject({ ok: false });
    expect(s.seen).toHaveLength(0);
  });
  it("sends a file source as a multipart file", async () => {
    const s = scripted(() => project);
    await createDub(ctx(s.http), { seconds: 5, model: "dubbing_v1",
      source: { bytes: enc("MOVIE"), filename: "a.mp4",
        mime: "video/mp4" } });
    const t = dec(s.seen[0]!.bytes!);
    expect(t).toContain('name="file"; filename="a.mp4"');
    expect(t).toContain("dubbing_v1");
  });
  it("adds a language, the billed call, with cloning strength",
    async () => {
      const s = scripted(() => target("queued"));
      const g: any = await addDubLanguage(ctx(s.http), "p1", "ar", 8);
      expect(g).toMatchObject({ ok: true, languageId: "l1",
        status: "queued" });
      expect(s.seen[0]!.url).toBe(
        "https://api.elevenlabs.io/v1/dubbing/project/p1/language");
      expect(JSON.parse(s.seen[0]!.body!)).toEqual({
        target_language: "ar", voice_settings: { cloning_strength: 8 } });
      expect(await addDubLanguage(ctx(s.http), "p1", "ar", 11))
        .toMatchObject({ ok: false });
    });
  it("polls until completed, waiting between reads", async () => {
    const states = ["queued", "processing", "completed"];
    const s = scripted((r) => r.method === "GET" ? target(
      states.shift()!, { outputs: {
        lossless_audio: "https://files.example.test/a.flac",
        subtitles: "https://files.example.test/a.vtt" } }) : undefined);
    const waits: number[] = [];
    const g: any = await pollDub(ctx(s.http, waits), "p1", "l1");
    expect(g).toMatchObject({ ok: true, status: "completed",
      audioUrl: "https://files.example.test/a.flac",
      subtitlesUrl: "https://files.example.test/a.vtt" });
    expect(waits).toEqual([10_000, 10_000]);
    expect(s.seen[0]!.url).toBe(
      "https://api.elevenlabs.io/v1/dubbing/project/p1/language/l1");
  });
  it("reports a failed dub in the provider's words, and a slow one as "
    + "of unknown charge", async () => {
    const f = scripted(() => target("failed",
      { error: { message_type: "error", error: "no speech" } }));
    const g: any = await pollDub(ctx(f.http), "p1", "l1");
    expect(g.message).toContain("failed: no speech");
    const slow = scripted(() => target("processing"));
    const h: any = await pollDub(ctx(slow.http), "p1", "l1", 3);
    expect(h).toMatchObject({ ok: false, chargeUnknown: true });
    expect(slow.seen).toHaveLength(3);
  });
  it("fetches the signed file without the key", async () => {
    const s = scripted(() => audio(MP3));
    const g: any = await fetchDubFile(ctx(s.http),
      "https://files.example.test/a.flac");
    expect(g).toMatchObject({ ok: true });
    expect(s.seen[0]!.headers).toEqual({});
    expect(await fetchDubFile(ctx(s.http), "http://x.test/a"))
      .toMatchObject({ ok: false });
    const gone: any = await fetchDubFile(ctx(scripted(() => ({
      status: 403, headers: {}, body: enc("") } as HttpResponse)).http),
    "https://files.example.test/a.flac");
    expect(gone).toMatchObject({ ok: false, code: "not-connected" });
  });
  it("meets the refusals of eleven-common when creating", async () => {
    const src = { url: "https://example.test/a.mp4" };
    const go = (h: CallContext["http"]) => createDub(ctx(h),
      { seconds: 5, source: src });
    expect(await go(scripted(() => json(401, {})).http))
      .toMatchObject({ ok: false, code: "not-connected" });
    expect(await go(scripted(() => json(402, { detail: { code: "quota",
      message: "stand-in-key-0002" } })).http))
      .toMatchObject({ ok: false, code: "render-refused" });
    expect(await go(async () => { throw new Error("x"); }))
      .toMatchObject({ ok: false, chargeUnknown: true });
    expect(await go(scripted(() => json(201, {})).http))
      .toMatchObject({ ok: false });
  });
  it("estimates by the minute of source and the languages", () => {
    expect(dubEstimate("dubbing_v2", 90, 3)).toBe(2 * 3 * 2_200_000);
    expect(dubEstimate("dubbing_v1", 30, 0)).toBe(500_000);
    expect(priceOf(ELEVEN_MORE_PRICES, "dubbing_v1_watermark", 1))
      .toBe(330_000);
    expect(priceOf(ELEVEN_MORE_PRICES, "voice_changer", 2))
      .toBe(240_000);
  });
});
