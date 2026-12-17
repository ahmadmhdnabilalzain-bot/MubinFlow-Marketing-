// Speech to text against scripted stand-ins: Scribe, Gemini through
// the relay, the cross-check, and a Scribe answer made into SRT and
// VTT in English and Arabic. No live call, no real key.
import { describe, expect, it } from "vitest";
import {
  buildCues, LIMITS_WIDE, toSrt, toVtt,
} from "../../delivery-profiles/src/index";
import {
  crossCheck, geminiTranscribe, scribeTranscribe, speechToText,
  speechToTextChecked,
} from "../src";
import { checkTerms, multipart, scribeWords } from "../src/stt-scribe";
import { geminiPrompt, toSeconds } from "../src/stt-gemini";
import {
  marketingMemoryHost,
} from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { dec, enc, json, openGate, scripted } from "./kit";

const gate = { firstShot: openGate(), client: "c" };

const AUDIO = { bytes: new Uint8Array([1, 2, 3, 4]), mime: "audio/mpeg",
  name: "voice over.mp3" };
const RELAY = "https://relay.example.test";
const word = (text: string, start: number, end: number, extra = {}) =>
  ({ text, start, end, type: "word", logprob: -0.1, ...extra });
const space = { text: " ", start: 0, end: 0, type: "spacing" };

const EN_ANSWER = { language_code: "eng", language_probability: 0.99,
  audio_duration_secs: 5, text: "Fresh bread daily. Baked at dawn.",
  words: [word("Fresh", 0.1, 0.5, { speaker_id: "speaker_0" }), space,
    word("bread", 0.55, 0.9, { speaker_id: "speaker_0" }), space,
    word("daily.", 0.95, 1.5, { speaker_id: "speaker_0" }),
    { text: "(music)", start: 1.6, end: 2, type: "audio_event" },
    word("Baked", 2.2, 2.6, { speaker_id: "speaker_0" }),
    word("at", 2.65, 2.8, { speaker_id: "speaker_0" }),
    word("dawn.", 2.85, 3.4, { speaker_id: "speaker_0" })] };
const AR_TEXT = "مرحبا بكم في مخبزنا. نخبز الخبز الطازج كل صباح";
const AR_ANSWER = { language_code: "ara", language_probability: 0.97,
  audio_duration_secs: 6,
  words: AR_TEXT.split(" ").flatMap((t, i) => [word(t, 0.2 + i * 0.4,
    0.2 + i * 0.4 + 0.35), space]) };

const ok = (a: object) => () => json(200, a);

describe("Scribe", () => {
  it("sends a multipart form with the key in one header", async () => {
    const s = scripted(ok(EN_ANSWER));
    const r: any = await scribeTranscribe({ key: "k-123", http: s.http },
      AUDIO, { language: "en", speakers: true, terms: ["MubinFlow"] });
    const req = s.seen[0]!;
    expect(req.url).toBe("https://api.elevenlabs.io/v1/speech-to-text");
    expect(req.headers["xi-api-key"]).toBe("k-123");
    expect(req.headers["content-type"]).toMatch(
      /^multipart\/form-data; boundary=/);
    const body = dec(req.bytes!);
    for (const f of ['name="model_id"\r\n\r\nscribe_v3',
      'name="timestamps_granularity"\r\n\r\nword',
      'name="diarize"\r\n\r\ntrue', 'name="language_code"\r\n\r\nen',
      'name="keyterms"\r\n\r\nMubinFlow',
      'filename="voice_over.mp3"']) expect(body).toContain(f);
    expect(r.ok).toBe(true);
  });
  it("gives words with times, speakers and confidence", async () => {
    const r: any = await scribeTranscribe(
      { key: "k", http: scripted(ok(EN_ANSWER)).http }, AUDIO);
    expect(r.transcript).toMatchObject({ service: "scribe",
      model: "scribe_v3", language: "eng", languageConfidence: 0.99,
      durationSeconds: 5 });
    expect(r.transcript.words.map((w: any) => w.text)).toEqual(
      ["Fresh", "bread", "daily.", "Baked", "at", "dawn."]);
    expect(r.transcript.words[0]).toMatchObject({ start: 0.1, end: 0.5,
      speaker: "speaker_0" });
    expect(r.transcript.words[0].confidence).toBeCloseTo(0.905, 2);
  });
  it("prices by the table: USD 0.20 an hour, 20% more with terms",
    async () => {
      const a: any = await scribeTranscribe(
        { key: "k", http: scripted(ok(EN_ANSWER)).http }, AUDIO);
      expect(a).toMatchObject({ cost: 278, costBasis: "by table" });
      const b: any = await scribeTranscribe(
        { key: "k", http: scripted(ok(EN_ANSWER)).http }, AUDIO,
        { terms: ["x"] });
      expect(b.cost).toBe(334);
    });
  it("refuses empty audio and bad key terms before any call", async () => {
    const s = scripted(ok(EN_ANSWER));
    const c = { key: "k", http: s.http };
    expect(await scribeTranscribe(c, { ...AUDIO, bytes: new Uint8Array() }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(await scribeTranscribe(c, AUDIO, { terms: ["a<b"] }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(checkTerms(["one two three four five six"])).not.toBeNull();
    expect(checkTerms(["x".repeat(51)])).not.toBeNull();
    expect(checkTerms(Array(1001).fill("a"))).not.toBeNull();
    expect(checkTerms(["MubinFlow"])).toBeNull();
    expect(s.seen).toHaveLength(0);
  });
  it("turns refusals into data without the key in them", async () => {
    const key = "secret-key-value";
    const run = (res: () => any) => scribeTranscribe(
      { key, http: scripted(res).http }, AUDIO);
    expect(await run(() => json(401, {}))).toMatchObject(
      { ok: false, code: "not-connected" });
    const bad: any = await run(() => json(422,
      { detail: `bad ${key}` }));
    expect(bad).toMatchObject({ ok: false, code: "render-refused" });
    expect(bad.message).not.toContain(key);
    expect(await run(() => json(200, { words: [word("a", 2, 1)] })))
      .toMatchObject({ ok: false, code: "render-refused" });
    const lost: any = await scribeTranscribe({ key, http: async () => {
      throw new Error("timed out"); } }, AUDIO);
    expect(lost).toMatchObject({ ok: false, chargeUnknown: true });
  });
  it("reads only spoken words and rejects bad times", () => {
    expect(scribeWords([space as any, word("a", 0, 1)])).toHaveLength(1);
    expect(scribeWords([word("a", -1, 1)])).toBeNull();
    expect(scribeWords([{ text: "a", start: 1 } as any])).toBeNull();
  });
  it("builds a form that ends with the closing boundary", () => {
    const b = dec(multipart("BB", [["a", "1"]], AUDIO));
    expect(b.startsWith("--BB\r\n")).toBe(true);
    expect(b.endsWith("\r\n--BB--\r\n")).toBe(true);
  });
});

describe("Gemini through the relay", () => {
  const answer = (words: unknown[], usage?: object) => json(200, {
    candidates: [{ content: { parts: [{ text: JSON.stringify(
      { language: "en", words }) }] } }],
    ...(usage ? { usageMetadata: usage } : {}) });
  it("calls the relay's address and sends no key", async () => {
    const s = scripted(() => answer([{ text: "hi", start: 0, end: 0.4 }]));
    const r: any = await geminiTranscribe(
      { key: "", http: s.http, relay: RELAY }, AUDIO, { speakers: true });
    expect(s.seen[0]!.url).toBe(`${RELAY}/generativelanguage.googleapis.`
      + "com/v1beta/models/gemini-transcribe-1:generateContent");
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBeUndefined();
    const b = JSON.parse(s.seen[0]!.body!);
    expect(b.contents[0].parts[1].inline_data).toEqual({
      mime_type: "audio/mpeg", data: "AQIDBA==" });
    expect(b.contents[0].parts[0].text).toContain("speaker");
    expect(b.generationConfig.responseMimeType).toBe("application/json");
    expect(r.transcript.words).toEqual([{ text: "hi", start: 0, end: 0.4 }]);
  });
  it("without a relay sends the key to Google", async () => {
    const s = scripted(() => answer([{ text: "hi", start: 0, end: 1 }]));
    await geminiTranscribe({ key: "g-key", http: s.http }, AUDIO);
    expect(s.seen[0]!.url.startsWith("https://generativelanguage."))
      .toBe(true);
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBe("g-key");
  });
  it("prices from reported usage, else by the table", async () => {
    const w = [{ text: "hi", start: 0, end: 60 }];
    const a: any = await geminiTranscribe({ key: "", relay: RELAY,
      http: scripted(() => answer(w, { promptTokenCount: 1500,
        candidatesTokenCount: 40 })).http }, AUDIO);
    expect(a).toMatchObject({ costBasis: "usage",
      cost: Math.ceil(1500 * 1.25 + 40 * 7.5) });
    const b: any = await geminiTranscribe({ key: "", relay: RELAY,
      http: scripted(() => answer(w)).http }, AUDIO);
    expect(b.costBasis).toBe("by table");
  });
  it("reads times given as MM:SS and refuses unusable ones", async () => {
    expect(toSeconds("01:02.5")).toBe(62.5);
    expect(toSeconds("1:01:01")).toBe(3661);
    expect(toSeconds("12.5s")).toBe(12.5);
    expect(toSeconds("soon")).toBeNull();
    const run = (w: unknown[]) => geminiTranscribe({ key: "", relay: RELAY,
      http: scripted(() => answer(w)).http }, AUDIO);
    const ok1: any = await run([{ text: "a", start: "00:01", end: "00:02" }]);
    expect(ok1.transcript.words[0]).toMatchObject({ start: 1, end: 2 });
    expect(await run([{ text: "a", start: 3, end: 2 }])).toMatchObject(
      { ok: false, code: "render-refused" });
  });
  it("refuses audio over the inline limit and failed calls", async () => {
    const big = { ...AUDIO, bytes: new Uint8Array(16 * 1024 * 1024) };
    expect(await geminiTranscribe({ key: "", relay: RELAY,
      http: scripted().http }, big)).toMatchObject(
      { ok: false, code: "invalid-input" });
    expect(await geminiTranscribe({ key: "", relay: RELAY,
      http: scripted(() => json(403, {})).http }, AUDIO))
      .toMatchObject({ ok: false, code: "not-connected" });
    expect(geminiPrompt({ language: "ar", terms: ["مخبز"] }))
      .toContain("The language is ar");
  });
});

describe("the cross-check", () => {
  const t = (service: "scribe" | "gemini", words: [string, number][]) => ({
    service, model: "m", language: "en", durationSeconds: 5,
    words: words.map(([text, start]) => ({ text, start,
      end: start + 0.3 })) });
  it("agrees on equal words whatever the marks or case", () => {
    const a = crossCheck(
      t("scribe", [["Fresh", 0], ["Bread.", 1]]),
      t("gemini", [["fresh", 0.1], ["bread", 1.1]]));
    expect(a.wordMatch).toBe(1);
    expect(a.meanStartGap).toBeCloseTo(0.1);
    expect(a.differences).toEqual([]);
  });
  it("names where the words part, with the time", () => {
    const a = crossCheck(
      t("scribe", [["baked", 0], ["at", 1], ["dawn", 2]]),
      t("gemini", [["baked", 0], ["by", 1], ["dawn", 2]]));
    expect(a.wordMatch).toBeCloseTo(2 / 3);
    expect(a.differences.map((d) => [d.main, d.other])).toEqual(
      expect.arrayContaining([["at", ""], ["", "by"]]));
    expect(a.differences[0]!.at).toBe(1);
  });
  it("ignores Arabic vowel marks", () => {
    const a = crossCheck(t("scribe", [["مرحبا", 0]]),
      t("gemini", [["مَرْحَبًا", 0]]));
    expect(a.wordMatch).toBe(1);
  });
});

describe("through the host's keys", () => {
  async function keys(connected: boolean) {
    const host = marketingMemoryHost();
    const sealed: any = await host.ports.secrets.seal("operator",
      { purpose: "media-elevenlabs", value: "eleven-secret-1" });
    const minted: any = marketingMintCapabilities({}, ["media-elevenlabs"]);
    return { secrets: host.ports.secrets, cap: minted.capabilities.adapter,
      holder: "operator", slots: { elevenlabs: { name: "eleven-key",
        ...(connected ? { ref: sealed.ref as string } : {}) } } };
  }
  it("opens the Scribe key for one call and sends it in one header",
    async () => {
      const s = scripted(ok(EN_ANSWER));
      const out: any = await speechToText({ ...gate, keys: await keys(true),
        http: s.http }, AUDIO);
      expect(out.ok).toBe(true);
      expect(s.seen[0]!.headers["xi-api-key"]).toBe("eleven-secret-1");
      expect(dec(s.seen[0]!.bytes!)).not.toContain("eleven-secret-1");
    });
  it("names the missing secret and makes no call when not connected",
    async () => {
      const s = scripted(ok(EN_ANSWER));
      const out: any = await speechToText({ ...gate, keys: await keys(false),
        http: s.http }, AUDIO);
      expect(out).toMatchObject({ ok: false, code: "not-connected" });
      expect(out.message).toContain("eleven-key");
      expect(s.seen).toHaveLength(0);
    });
  it("checks Scribe against Gemini and adds the two costs", async () => {
    const gem = json(200, { candidates: [{ content: { parts: [{ text:
      JSON.stringify({ language: "en", words: [
        { text: "Fresh", start: 0.1, end: 0.5 },
        { text: "bread", start: 0.5, end: 0.9 }] }) }] } }] });
    const s = scripted((r) => r.url.includes("elevenlabs")
      ? json(200, EN_ANSWER) : gem);
    const out: any = await speechToTextChecked({ ...gate,
      keys: await keys(true),
      http: s.http, geminiRelay: RELAY }, AUDIO, { language: "en" });
    expect(out.ok).toBe(true);
    expect(out.check.wordMatch).toBeCloseTo(2 / 6);
    expect(out.transcript.service).toBe("scribe");
    expect(out.cost).toBeGreaterThan(278);
    expect(s.seen.map((r) => r.url.startsWith(RELAY))).toEqual(
      [false, true]);
  });
  it("never sends Arabic to Gemini: no transcriber for Arabic",
    async () => {
      for (const o of [{ language: "ar" as const }, {}]) {
        const s = scripted((r) => r.url.includes("elevenlabs")
          ? json(200, AR_ANSWER) : json(500, {}));
        const out: any = await speechToTextChecked({ ...gate,
          keys: await keys(true), http: s.http, geminiRelay: RELAY },
        AUDIO, o);
        expect(out.ok).toBe(true);
        expect(out.checkFailed).toContain("no transcriber for Arabic");
        expect(out.check).toBeUndefined();
        expect(s.seen.every((q) => !q.url.startsWith(RELAY))).toBe(true);
      }
    });
  it("keeps Scribe's words when the second reading fails", async () => {
    const s = scripted((r) => r.url.includes("elevenlabs")
      ? json(200, EN_ANSWER) : json(500, { error: { message: "down" } }));
    const out: any = await speechToTextChecked({ ...gate,
      keys: await keys(true),
      http: s.http, geminiRelay: RELAY }, AUDIO);
    expect(out.ok).toBe(true);
    expect(out.checkFailed).toContain("500");
    expect(out.check).toBeUndefined();
  });
});

describe("a Scribe answer as caption files", () => {
  const caps = async (answer: object, lang: "en" | "ar") => {
    const r: any = await scribeTranscribe(
      { key: "k", http: scripted(ok(answer)).http }, AUDIO, { language: lang });
    const cues = buildCues(r.transcript.words, lang, LIMITS_WIDE[lang]);
    return { cues, srt: toSrt(cues), vtt: toVtt(cues) };
  };
  it("gives English SRT and VTT with the times in the answer", async () => {
    const { srt, vtt } = await caps(EN_ANSWER, "en");
    expect(srt).toBe("1\n00:00:00,100 --> 00:00:01,500\nFresh bread daily.\n"
      + "\n2\n00:00:02,200 --> 00:00:03,400\nBaked at dawn.\n");
    expect(vtt).toBe("WEBVTT\n\n1\n00:00:00.100 --> 00:00:01.500\n"
      + "Fresh bread daily.\n\n2\n00:00:02.200 --> 00:00:03.400\n"
      + "Baked at dawn.\n");
  });
  it("gives Arabic SRT and VTT, right to left, in order", async () => {
    const { cues, srt, vtt } = await caps(AR_ANSWER, "ar");
    expect(cues.every((c) => c.direction === "rtl")).toBe(true);
    expect(cues.map((c) => c.lines.join(" ")).join(" ")).toBe(AR_TEXT);
    expect(srt.startsWith("1\n00:00:00,200 --> ")).toBe(true);
    expect(srt).toContain("‫مرحبا بكم في مخبزنا.‬");
    expect(vtt.startsWith("WEBVTT\n\n1\n00:00:00.200 --> ")).toBe(true);
    expect(dec(enc(vtt))).toBe(vtt);
  });
});
