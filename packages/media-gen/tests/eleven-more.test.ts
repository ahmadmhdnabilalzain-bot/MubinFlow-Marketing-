// Music and voice models named outright, and sound effects. No live call.
import { describe, expect, it } from "vitest";
import {
  audio, CLIENT, json, MP3, request, rig, scripted, sheet,
} from "./kit";

const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");
const voice = { id: "voice-abc12345", language: "ar", form: "standard" };

describe("music names its model", () => {
  it("always sends model_id, and refuses the one to be removed",
    async () => {
      const s = scripted(() => audio(MP3));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "music", prompt: "oud, calm" });
      const ask = (model: string) => request("music", { requestSheet: ref,
        model, asked: { lengthSeconds: 30, format: "mp3" } });
      for (const m of ["music_v2_5", "music_v2"]) {
        await r.media.generate(CLIENT, ask(m));
      }
      expect(s.seen.map((x) => body(x).model_id)).toEqual(
        ["music_v2_5", "music_v2"]);
      for (const m of ["music_v1", ""]) {
        const e: any = await r.media.estimate(CLIENT, ask(m));
        expect(e).toMatchObject({ ok: false });
      }
      const e: any = await r.media.estimate(CLIENT, ask("music_v1"));
      expect(e.message).toContain("2027-01-31");
      expect(s.seen).toHaveLength(2);
    });
});

describe("a sound effect", () => {
  const ask = (ref: string, o: object = {}) =>
    request("sound", { requestSheet: ref, ...o });
  it("names v3, sends the length and loop, and costs the table's rate",
    async () => {
      const s = scripted(() => audio(MP3));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "sound", loop: true,
        prompt: "rain on a window" });
      const g: any = await r.media.generate(CLIENT, ask(ref));
      expect(s.seen[0]!.url).toBe("https://api.elevenlabs.io/v1/"
        + "sound-generation?output_format=mp3_44100_128");
      expect(s.seen[0]!.headers["xi-api-key"]).toBe(r.key.elevenlabs);
      expect(body(s.seen[0]!)).toEqual({ text: "rain on a window",
        duration_seconds: 4, model_id: "eleven_text_to_sound_v3",
        loop: true });
      expect(g).toMatchObject({ ok: true, actualCost: 120_000,
        costBasis: "by table" });
    });
  it("refuses the model to be removed, bad lengths and a seed",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "sound", prompt: "x" });
      const bad = [{ model: "eleven_text_to_sound_v2" },
        { asked: { lengthSeconds: 0.2, format: "mp3" } },
        { asked: { lengthSeconds: 31, format: "mp3" } },
        { asked: { format: "mp3" } },
        { asked: { lengthSeconds: 3, format: "wav" } }];
      for (const o of bad) {
        expect(await r.media.estimate(CLIENT, ask(ref, o)))
          .toMatchObject({ ok: false, code: "invalid-input" });
      }
      const sd = await sheet(r, { kind: "sound", prompt: "x", seed: 1 });
      expect(await r.media.estimate(CLIENT, ask(sd))).toMatchObject(
        { ok: false });
      expect(await r.media.estimate(CLIENT, ask(ref, { model:
        "eleven_text_to_sound_v2" }) )).toMatchObject({ ok: false });
    });
  it("passes the provider's words and a missing key by name",
    async () => {
      const bad = scripted(() => json(422, { detail: [{ msg:
        "text too long", type: "x", loc: [] }] }));
      const r = await rig({ http: bad.http });
      const ref = await sheet(r, { kind: "sound", prompt: "x" });
      const g: any = await r.media.generate(CLIENT, ask(ref));
      expect(g).toMatchObject({ ok: false, code: "render-refused" });
      expect(g.message).toContain("text too long");
      const none = await rig({}, { elevenlabs: false });
      const ref2 = await sheet(none, { kind: "sound", prompt: "x" });
      expect(await none.media.generate(CLIENT, ask(ref2)))
        .toMatchObject({ ok: false, code: "not-connected" });
    });
});

describe("what a voice may ask, by model", () => {
  const ask = async (r: any, o: object, v: object = voice) =>
    r.media.estimate(CLIENT, request("voice", { requestSheet:
      await sheet(r, { kind: "voice", prompt: "x", voice: v }), ...o }));
  it("takes en and ar standard on eleven_v4, never a Gulf form",
    async () => {
      const r = await rig();
      expect(await ask(r, {})).toMatchObject({ ok: true });
      expect(await ask(r, {}, { ...voice, language: "en" }))
        .toMatchObject({ ok: true });
      expect(await ask(r, {}, { ...voice, form: "gulf" }))
        .toMatchObject({ ok: false });
    });
  it("refuses v4 turbo (no limit found) and multilingual v2",
    async () => {
      const r = await rig();
      expect(await ask(r, { model: "eleven_v4_turbo" })).toMatchObject(
        { ok: false });
      const m: any = await ask(r, { model: "eleven_multilingual_v2" });
      expect(m).toMatchObject({ ok: false, code: "invalid-input" });
      expect(m.message).toContain("language_code is not supported");
    });
});
