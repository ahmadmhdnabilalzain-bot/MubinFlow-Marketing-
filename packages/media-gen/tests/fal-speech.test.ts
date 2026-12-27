// Dubbing through fal; speech through fal is closed. Scripted: no
// live call.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { planFalDub, planFalSpeech, runFalDub } from "../src";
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

describe("speech through fal is closed", () => {
  it("is not chosen when only a fal key is set, and sends nothing",
    async () => {
      const s = speechQueue();
      const r = await rig({ http: s.http },
        { fal: true, elevenlabs: false });
      const ref = await sheet(r, { kind: "voice", prompt: "مرحبا بكم",
        voice });
      const g: any = await r.media.generate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(g.ok).toBe(false);
      expect(s.seen).toHaveLength(0);
    });
  it("speaks through ElevenLabs when its key is set", async () => {
    const s = speechQueue();
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "voice", prompt: "hello",
      voice: { ...voice, language: "en" } });
    await r.media.generate(CLIENT, request("voice",
      { requestSheet: ref }));
    expect(s.seen[0]!.url).toContain("api.elevenlabs.io");
  });
  it("refuses a plan of a spoken line, in words", () => {
    const p: any = planFalSpeech({ text: "hello", voice: "v-en-1",
      language: "en" });
    expect(p.ok).toBe(false);
    expect(p.message).toMatch(/straight to ElevenLabs/);
  });
  it("still refuses a dub in a language it does not offer", () => {
    const d: any = planFalDub({ film: MP4, seconds: 4, language: "ur" });
    expect(d.message).toMatch(/Arabic \(ar\) only/);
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
      const c = { client: "x", planId: "p-1",
      work: "piece", key: "k", http: s.http,
        timeoutMs: 1000, sleep: async () => {}, ceilings: {},
        filmDelivery: "inline", references: [] } as CallContext;
      const got: any = await runFalDub(c, p);
      expect(got.ok).toBe(true);
      expect(s.seen.some((x) => x.url.includes("elevenlabs.io")))
        .toBe(false);
      expect(s.seen[0]!.url).toBe(`${FAL}/fal-ai/elevenlabs/dubbing`);
    });
});

describe("a dub whose store never happened", () => {
  it("is collected again, and released only when told", async () => {
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "speech-jobs-"));
    const s = speechQueue();
    const ctx = { client: CLIENT, jobs, planId: "plan-1",
    work: "piece", key: "id:secret",
      http: s.http, timeoutMs: 10_000, filmDelivery: "inline",
      sleep: async () => {}, ceilings: {}, references: [] } as never;
    const op = planFalDub({ film: MP4, seconds: 4, language: "ar" }) as never;
    const sent = () => s.seen.filter((r) => r.method === "POST").length;
    expect((await runFalDub(ctx, op)).ok).toBe(true);
    const second: any = await runFalDub(ctx, op);
    expect(sent()).toBe(1);
    second.stored();
    await runFalDub(ctx, op);
    expect(sent()).toBe(2);
  });
});
