// Voice and dub through fal when no ElevenLabs key is set. Scripted:
// no live call.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  dubThenRelip, planFalDub, planFalSpeech, runFalSpeech,
} from "../src";
import type { CallContext } from "../src";
import { CLIENT, enc, json, MP3, MP4, request, rig, scripted, sheet }
  from "./kit";

const FAL = "https://queue.fal.run";
const FILE = "https://v3b.fal.media/files/out/0.mp3";
const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");

function speechQueue(out: object = { audio: { url: FILE } }) {
  return scripted(
    (q) => q.method === "POST" && q.url.startsWith(`${FAL}/`)
      ? json(200, { status: "IN_QUEUE", request_id: "r-1",
        status_url: `${FAL}/requests/r-1/status`,
        response_url: `${FAL}/requests/r-1`,
        cancel_url: `${FAL}/requests/r-1/cancel` }) : undefined,
    (q) => q.url.endsWith("/status") ? json(200,
      { status: "COMPLETED" }) : undefined,
    (q) => q.url === `${FAL}/requests/r-1` ? json(200, out) : undefined,
    (q) => q.url === FILE ? { status: 200, headers: {}, body: MP3 }
      : undefined);
}

const voice = { id: "9BWtsMINqrJLrRacOk9x", language: "ar", form: "standard" };

describe("speech through fal", () => {
  it("is chosen when no ElevenLabs key is set and a fal key is",
    async () => {
      const s = speechQueue();
      const r = await rig({ http: s.http },
        { fal: true, elevenlabs: false });
      const ref = await sheet(r, { kind: "voice", prompt: "مرحبا بكم",
        voice });
      const g: any = await r.media.generate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(s.seen[0]!.url).toBe(
        `${FAL}/fal-ai/elevenlabs/tts/eleven-v3`);
      expect(s.seen.some((x) => x.url.includes("elevenlabs.io")))
        .toBe(false);
      expect(body(s.seen[0]!)).toMatchObject({ text: "مرحبا بكم",
        voice: "9BWtsMINqrJLrRacOk9x", language_code: "ar" });
      expect(g).toMatchObject({ ok: true, costBasis: "by table",
        actualCost: 900 });
    });
  it("stays with ElevenLabs when its key is set", async () => {
    const s = speechQueue();
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "voice", prompt: "hello",
      voice: { ...voice, language: "en" } });
    await r.media.generate(CLIENT, request("voice",
      { requestSheet: ref }));
    expect(s.seen[0]!.url).toContain("api.elevenlabs.io");
  });
  it("carries the voice and the language in the plan", () => {
    const p: any = planFalSpeech({ text: "hello", voice: "Roger",
      language: "en" });
    expect(p).toMatchObject({ fn: "speech", voice: "Roger",
      language: "en", cost: 500,
      endpoint: "fal-ai/elevenlabs/tts/eleven-v3" });
    expect(p.body).toMatchObject({ voice: "Roger", language_code: "en" });
  });
  it("refuses a language it does not offer, in words", () => {
    const p: any = planFalSpeech({ text: "x", voice: "Roger",
      language: "hi" });
    expect(p.ok).toBe(false);
    expect(p.message).toMatch(/English \(en\) or Arabic \(ar\) only/);
    const d: any = planFalDub({ film: MP4, seconds: 4, language: "ur" });
    expect(d.message).toMatch(/Arabic \(ar\) only/);
  });
  it("refuses a render with no plan id, before any call", async () => {
    const s = speechQueue();
    const op: any = planFalSpeech({ text: "hi", voice: "Aria",
      language: "en" });
    const c = { client: "x", key: "k", http: s.http, timeoutMs: 1000,
      sleep: async () => {}, ceilings: {}, filmDelivery: "inline",
      references: [] } as CallContext;
    const got: any = await runFalSpeech(c, op);
    expect(got.ok).toBe(false);
    expect(s.seen).toHaveLength(0);
  });
});

describe("a dub through fal", () => {
  it("plans by the second and dubs without an ElevenLabs call",
    async () => {
      const p: any = planFalDub({ film: MP4, seconds: 4.04,
        language: "ar", sourceLanguage: "en" });
      expect(p.cost).toBe(50_000);
      expect(p.body).toMatchObject({ target_lang: "ar",
        source_lang: "en" });
      const s = speechQueue({ audio: { url: FILE } });
      const c = { client: "x", planId: "p-1", key: "k", http: s.http,
        timeoutMs: 1000, sleep: async () => {}, ceilings: {},
        filmDelivery: "inline", references: [] } as CallContext;
      const bad: any = await dubThenRelip(c, { film: MP4,
        seconds: 4, language: "ar", via: "fal",
        check: { notes: [], sections: [] } });
      expect(bad.ok).toBe(false);
      expect(s.seen.some((x) => x.url.includes("elevenlabs.io")))
        .toBe(false);
      expect(s.seen[0]!.url).toBe(`${FAL}/fal-ai/elevenlabs/dubbing`);
    });
});

describe("speech whose store never happened", () => {
  it("is collected again, and released only when told", async () => {
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "speech-jobs-"));
    const s = speechQueue();
    const ctx = { client: CLIENT, jobs, planId: "plan-1", key: "id:secret",
      http: s.http, timeoutMs: 10_000, filmDelivery: "inline",
      sleep: async () => {}, ceilings: {}, references: [] } as never;
    const op = planFalSpeech({ text: "hello", voice: "Roger",
      language: "en" }) as never;
    const sent = () => s.seen.filter((r) => r.method === "POST").length;
    expect((await runFalSpeech(ctx, op)).ok).toBe(true);
    const second: any = await runFalSpeech(ctx, op);
    expect(sent()).toBe(1);
    second.stored();
    await runFalSpeech(ctx, op);
    expect(sent()).toBe(2);
  });
});
