// The ElevenLabs speech gaps against a scripted stand-in: settings,
// formats, long text, pronunciation dictionaries. No live call.
import { describe, expect, it } from "vitest";
import {
  addRules, chooseFormat, createDictionary, joinAudio, locators,
  readFormat, speakLong, speakPart, splitText, voiceSettingsBody,
} from "../src";
import type { CallContext, HttpResponse } from "../src";
import { audio, enc, json, MP3, scripted } from "./kit";

export const ctx = (http: CallContext["http"]): CallContext => ({
  client: "demo-bakery", key: "stand-in-key-0001", http,
  timeoutMs: 1000, sleep: async () => {}, ceilings: {},
  filmDelivery: "inline", references: [] });
const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");
const fmt = (n: string) => readFormat(n)!;
const ok = (b: Uint8Array, id: string): HttpResponse => ({ status: 200,
  headers: { "content-type": "audio/mpeg", "request-id": id }, body: b });
const base = { voiceId: "voice-abc12345", model: "eleven_v4",
  language: "en", format: fmt("mp3_44100_128") };

describe("voice settings", () => {
  it("passes each setting through under the page's name", () => {
    expect(voiceSettingsBody({ stability: 0.4, similarityBoost: 0.8,
      style: 0.2, speakerBoost: false, speed: 1.1 })).toEqual({ ok: true,
      body: { stability: 0.4, similarity_boost: 0.8, style: 0.2,
        use_speaker_boost: false, speed: 1.1 } });
  });
  it("refuses a value outside the documented range", () => {
    for (const s of [{ speed: 1.3 }, { speed: 0.6 }, { stability: 1.1 },
      { style: -0.1 }, { similarityBoost: Number.NaN }]) {
      expect(voiceSettingsBody(s)).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
    expect(voiceSettingsBody({ speed: 0.7 }).ok).toBe(true);
    expect(voiceSettingsBody({ speed: 1.2 }).ok).toBe(true);
  });
  it("is sent in the request, and a bad one sends nothing", async () => {
    const s = scripted(() => ok(MP3, "r1"));
    const g: any = await speakPart(ctx(s.http), { ...base, text: "hi",
      settings: { stability: 0.3, speed: 0.9 } });
    expect(g.ok).toBe(true);
    expect(body(s.seen[0]!).voice_settings).toEqual({ stability: 0.3,
      speed: 0.9 });
    const bad: any = await speakPart(ctx(s.http), { ...base, text: "hi",
      settings: { speed: 2 } });
    expect(bad.ok).toBe(false);
    expect(s.seen).toHaveLength(1);
  });
});

describe("output formats by deliverable", () => {
  it("picks the format a deliverable needs", () => {
    expect(chooseFormat("social", undefined))
      .toMatchObject({ format: "mp3_44100_128", extension: "mp3" });
    expect(chooseFormat("video-edit", "creator"))
      .toMatchObject({ format: "wav_48000", extension: "wav" });
    expect(chooseFormat("phone", "free")).toMatchObject({
      format: "ulaw_8000", rate: 8000 });
  });
  it("refuses 44.1 kHz wav or pcm below Pro, and 192 kbps below Creator",
    () => {
      expect(chooseFormat("master", "creator")).toMatchObject({
        ok: false });
      expect(chooseFormat("pcm_44100", undefined)).toMatchObject({
        ok: false });
      expect(chooseFormat("master", "pro")).toMatchObject({
        format: "wav_44100" });
      expect(chooseFormat("mp3_44100_192", "starter")).toMatchObject({
        ok: false });
      expect(chooseFormat("mp3_44100_192", "creator")).toMatchObject({
        extension: "mp3" });
    });
  it("refuses a name the page does not list", () => {
    expect(chooseFormat("flac_44100", "pro")).toMatchObject({
      ok: false, code: "invalid-input" });
  });
  it("asks for the format in the query", async () => {
    const s = scripted(() => ok(MP3, "r1"));
    await speakPart(ctx(s.http), { ...base, text: "hi",
      format: fmt("wav_48000") });
    expect(s.seen[0]!.url).toContain("output_format=wav_48000");
  });
});

describe("long text", () => {
  const text = "One is here. Two is here! Three is here? "
    + "أربعة هنا. خمسة هنا؟ Six is here.";
  it("splits only at sentence ends, within the limit, losing nothing",
    () => {
      const parts = splitText(text, 30);
      expect(parts.every((p) => p.length <= 30)).toBe(true);
      expect(parts.join(" ")).toBe(text);
      expect(parts[0]!.endsWith("here.") || parts[0]!.endsWith("!"))
        .toBe(true);
    });
  it("cuts one over-long sentence at a space, not mid-word", () => {
    const long = "word ".repeat(30).trim();
    const parts = splitText(long, 40);
    expect(parts.every((p) => p.length <= 40)).toBe(true);
    expect(parts.join(" ")).toBe(long);
  });
  it("chains parts by request id and the next text", async () => {
    let n = 0;
    const s = scripted(() => ok(MP3, `req-${++n}`));
    const g: any = await speakLong(ctx(s.http), { ...base, text,
      maxChars: 30 });
    expect(g.ok).toBe(true);
    const sent = s.seen.map(body);
    expect(g.parts).toBe(sent.length);
    expect(sent[0].previous_request_ids).toBeUndefined();
    expect(sent[0].next_text).toBe(sent[1].text);
    expect(sent[1].previous_request_ids).toEqual(["req-1"]);
    expect(sent[1].previous_text).toBeUndefined();
    expect(sent.at(-1).next_text).toBeUndefined();
    expect(g.requestIds).toHaveLength(sent.length);
    expect(g.cost).toBe(g.characters * 80);
  });
  it("sends at most three earlier ids", async () => {
    let n = 0;
    const s = scripted(() => ok(MP3, `r${++n}`));
    await speakLong(ctx(s.http), { ...base, maxChars: 20,
      text: "Aaaa aaaa aaa. ".repeat(6) });
    expect(body(s.seen[5]!).previous_request_ids).toEqual(["r3", "r4",
      "r5"]);
  });
  it("tells what the made parts cost when a later one fails",
    async () => {
      let n = 0;
      const s = scripted(() => ++n < 3 ? ok(MP3, `r${n}`)
        : json(500, { detail: { message: "down" } }));
      const g: any = await speakLong(ctx(s.http), { ...base, maxChars: 20,
        text: "Aaaa aaaa aaa. ".repeat(4) });
      expect(g).toMatchObject({ ok: false, code: "render-refused" });
      expect(g.charged).toEqual({ cost: 2 * 14 * 80,
        costBasis: "by table" });
    });
  it("refuses a limit under the part size and a refused model", async () => {
    const s = scripted(() => ok(MP3, "r"));
    expect(await speakLong(ctx(s.http), { ...base, text, maxChars: 5 }))
      .toMatchObject({ ok: false });
    expect(await speakLong(ctx(s.http), { ...base, text,
      model: "eleven_multilingual_v2" })).toMatchObject({ ok: false });
    expect(await speakLong(ctx(s.http), { ...base, text,
      language: "fr" })).toMatchObject({ ok: false });
    expect(s.seen).toHaveLength(0);
  });
});

describe("joining without clicks", () => {
  const pcm = (v: number, n: number) => {
    const b = new Uint8Array(n * 2);
    const d = new DataView(b.buffer);
    for (let i = 0; i < n; i++) d.setInt16(i * 2, v, true);
    return b;
  };
  it("fades each pcm seam to silence and keeps every sample", () => {
    const j: any = joinAudio([pcm(8000, 400), pcm(-8000, 400)],
      fmt("pcm_24000"), 5);
    const v = new DataView(j.bytes.buffer);
    expect(j.bytes.length).toBe(1600);
    expect(v.getInt16(398 * 2, true)).toBe(0 + Math.round(8000 / 120));
    expect(v.getInt16(400 * 2, true)).toBe(0);
    expect(v.getInt16(100 * 2, true)).toBe(8000);
    expect(v.getInt16(700 * 2, true)).toBe(-8000);
    expect(Math.abs(v.getInt16(399 * 2, true))).toBeLessThan(100);
  });
  it("wraps joined wav with one header and reads wav parts", () => {
    const one = joinAudio([pcm(100, 50)], fmt("wav_24000"))!;
    expect(one).toMatchObject({ ok: true });
    const w: any = joinAudio([pcm(5, 60), pcm(5, 60)], fmt("pcm_24000"));
    const wav: any = joinAudio([
      joinAudioWrap(w.bytes), joinAudioWrap(w.bytes)], fmt("wav_24000"));
    expect(wav.ok).toBe(true);
    expect(wav.bytes.length).toBe(44 + w.bytes.length * 2);
    expect(String.fromCharCode(...wav.bytes.slice(0, 4))).toBe("RIFF");
  });
  it("runs mp3 frames together, dropping the tag and Info frame", () => {
    const frame = (fill: number) => {
      const f = new Uint8Array(417).fill(fill);
      f.set([0xff, 0xfb, 0x90, 0x64], 0);
      return f;
    };
    const info = frame(0);
    info.set(enc("Info"), 36);
    const id3 = new Uint8Array(10 + 4);
    id3.set(enc("ID3"), 0); id3[9] = 4;
    const a = new Uint8Array([...frame(1), ...frame(2)]);
    const b = new Uint8Array([...id3, ...info, ...frame(3)]);
    const j: any = joinAudio([a, b], fmt("mp3_44100_128"));
    expect(j.bytes.length).toBe(417 * 3);
    expect(j.bytes[417 * 2 + 10]).toBe(3);
  });
  it("refuses opus parts and odd pcm", () => {
    expect(joinAudio([MP3, MP3], fmt("opus_48000_64"))).toMatchObject({
      ok: false });
    expect(joinAudio([new Uint8Array(3), new Uint8Array(4)],
      fmt("pcm_24000"))).toMatchObject({ ok: false });
  });
});

import { wavWrap } from "../src/eleven-join";
const joinAudioWrap = (p: Uint8Array) => wavWrap(p, 24000);

describe("pronunciation dictionaries", () => {
  const rules = [{ from: "Mubin", alias: "moo-bin" },
    { from: "محمد", alias: "Muhammad", wordBoundaries: true },
    { from: "Zayed", phoneme: "ˈzɑːjɪd", alphabet: "ipa" as const }];
  it("creates one from rules and returns the id and version",
    async () => {
      const s = scripted(() => json(200, { id: "dict1", name: "brand",
        version_id: "ver1", version_rules_num: 3 }));
      const d: any = await createDictionary(ctx(s.http), "brand", rules);
      expect(d).toEqual({ ok: true, id: "dict1", versionId: "ver1",
        rules: 3 });
      expect(s.seen[0]!.url).toBe("https://api.elevenlabs.io/v1/"
        + "pronunciation-dictionaries/add-from-rules");
      expect(s.seen[0]!.headers["xi-api-key"]).toBe("stand-in-key-0001");
      expect(body(s.seen[0]!)).toEqual({ name: "brand", rules: [
        { string_to_replace: "Mubin", type: "alias", alias: "moo-bin" },
        { string_to_replace: "محمد", type: "alias", alias: "Muhammad",
          word_boundaries: true },
        { string_to_replace: "Zayed", type: "phoneme",
          phoneme: "ˈzɑːjɪd", alphabet: "ipa" }] });
    });
  it("adds rules and gets the new version", async () => {
    const s = scripted(() => json(200, { id: "dict1",
      version_id: "ver2", version_rules_num: 4 }));
    const d: any = await addRules(ctx(s.http), "dict1", rules.slice(0, 1));
    expect(d).toMatchObject({ ok: true, versionId: "ver2", rules: 4 });
    expect(s.seen[0]!.url).toContain("/dict1/add-rules");
  });
  it("refuses empty rules, an unknown alphabet and no name", async () => {
    const s = scripted(() => json(200, {}));
    const c = ctx(s.http);
    expect(await createDictionary(c, "x", [])).toMatchObject({ ok: false });
    expect(await createDictionary(c, "x", [{ from: "a", phoneme: "b",
      alphabet: "x" as any }])).toMatchObject({ ok: false });
    expect(await createDictionary(c, " ", rules)).toMatchObject({
      ok: false });
    expect(await createDictionary(c, "x", [{ from: " ", alias: "b" }]))
      .toMatchObject({ ok: false });
    expect(s.seen).toHaveLength(0);
  });
  it("applies by id and version, three at most", async () => {
    const ds = [1, 2, 3, 4].map((i) => ({ ok: true as const,
      id: `d${i}`, versionId: `v${i}`, rules: 1 }));
    const s = scripted(() => ok(MP3, "r"));
    await speakPart(ctx(s.http), { ...base, text: "hi",
      dictionaries: locators(ds) });
    expect(body(s.seen[0]!).pronunciation_dictionary_locators).toEqual([
      { pronunciation_dictionary_id: "d1", version_id: "v1" },
      { pronunciation_dictionary_id: "d2", version_id: "v2" },
      { pronunciation_dictionary_id: "d3", version_id: "v3" }]);
    const four = await speakPart(ctx(s.http), { ...base, text: "hi",
      dictionaries: ds.map((d) => ({ id: d.id })) });
    expect(four).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("the refusals of eleven-common, in every new call", () => {
  const call = (http: CallContext["http"]) => speakPart(ctx(http),
    { ...base, text: "hi" });
  it("names a refused key by its secret and hides the key", async () => {
    const g: any = await call(scripted(() => json(401, {})).http);
    expect(g).toMatchObject({ ok: false, code: "not-connected" });
    expect(JSON.stringify(g)).not.toContain("stand-in-key-0001");
  });
  it("passes the provider's words, scrubbed", async () => {
    const g: any = await call(scripted(() => json(402, { detail: {
      code: "quota_exceeded", message: "no credit stand-in-key-0001" }
    })).http);
    expect(g.message).toContain("quota_exceeded: no credit [key]");
  });
  it("marks a call with no answer as of unknown charge", async () => {
    const g: any = await call(async () => { throw new Error("x"); });
    expect(g).toMatchObject({ ok: false, chargeUnknown: true });
  });
  it("refuses an answer that is not audio, and empty audio as charged",
    async () => {
      expect(await call(scripted(() => json(200, {})).http))
        .toMatchObject({ ok: false, code: "render-refused" });
      const e: any = await call(scripted(() => audio(new Uint8Array(0)))
        .http);
      expect(e.charged).toEqual({ cost: 160, costBasis: "by table" });
    });
});
