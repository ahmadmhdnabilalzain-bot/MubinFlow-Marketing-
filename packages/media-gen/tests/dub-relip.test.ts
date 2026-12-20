// Dub, then follow the new sound with the mouth (cap map video-a, T15).
// Providers are scripted; no call leaves the machine.
import { beforeAll, describe, expect, it } from "vitest";
import {
  dubThenRelip, planRelip, RELIP_PROMPT, relipFilmCheck, relipLimits,
} from "../src";
import type { CallContext } from "../src";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { enc, json, scripted } from "./kit";

const CK = { check: { notes: [], sections: [] } };
const MP4 = Uint8Array.from([0, 0, 0, 32, ...enc("ftypisom"), 1, 2, 3]);
const FLAC = Uint8Array.from([...enc("fLaC"), 0, 0, 0, 0]);
const FAL = "https://queue.fal.run";
const OUT = "https://v3b.fal.media/files/out/0.mp4";

const ctx = (http: CallContext["http"]): CallContext => ({
  client: "demo-bakery", planId: "plan-call-1", key: "stand-in-key-0003",
  http, timeoutMs: 1000, sleep: async () => {}, ceilings: {},
  filmDelivery: "inline", references: [] });

const words = (v: unknown) => JSON.stringify(v);
const NO_PRICE = /USD|AED|dirham|\$|price|cost/i;
const NO_SYNC = /sync|perfect|flawless|exact(ly)? match/i;

function providers() {
  return scripted(
    (q) => q.url.endsWith("/v1/dubbing/project") ? json(201,
      { project_id: "p1", status: "queued" }) : undefined,
    (q) => q.method === "POST" && q.url.endsWith("/p1/language")
      ? json(200, { language_id: "l1", status: "queued" }) : undefined,
    (q) => q.url.endsWith("/p1/language/l1") ? json(200, { language_id:
      "l1", status: "completed", outputs: { lossless_audio:
      "https://signed.example.test/dub.flac" } }) : undefined,
    (q) => q.url === "https://signed.example.test/dub.flac"
      ? { status: 200, headers: {}, body: FLAC } : undefined,
    (q) => q.method === "POST" && q.url.startsWith(`${FAL}/`) ? json(200,
      { status: "IN_QUEUE", request_id: "r-1",
        status_url: `${FAL}/requests/r-1/status`,
        response_url: `${FAL}/requests/r-1`,
        cancel_url: `${FAL}/requests/r-1/cancel` }) : undefined,
    (q) => q.url.endsWith("/status") ? json(200,
      { status: "COMPLETED" }) : undefined,
    (q) => q.url === `${FAL}/requests/r-1` ? json(200,
      { video: { url: OUT } }) : undefined,
    (q) => q.url === OUT ? { status: 200, headers: {}, body: MP4 }
      : undefined);
}

describe("the plan of the second call", () => {
  it("carries the film and the dub audio, and keeps the picture", () => {
    const p: any = planRelip({ film: MP4, seconds: 8, dub: FLAC, ...CK });
    expect(p.endpoint).toBe("meta/muse-video-2/video-to-video");
    expect(p.body.video_urls).toHaveLength(1);
    expect(p.body.video_urls[0]).toMatch(/^data:video\/mp4;base64,/);
    expect(p.body.reference_audio_urls[0])
      .toMatch(/^data:audio\/flac;base64,/);
    expect(p.body.prompt).toBe(RELIP_PROMPT);
    expect(p.body).toMatchObject({ duration: 8, resolution: "720p" });
    expect(p.uploads.map((u: any) => u.field)).toEqual(
      ["video_urls", "reference_audio_urls"]);
    expect(p.cost).toBeGreaterThan(0);
  });
  it("refuses a film over the model's limit, in words", () => {
    const { max } = relipLimits();
    const p: any = planRelip({ film: MP4, seconds: max + 1, dub: FLAC,
      ...CK });
    expect(p.ok).toBe(false);
    expect(p.message).toContain(`${max} seconds`);
    expect(relipFilmCheck(max)).toBeNull();
    expect(relipFilmCheck(1)).toMatchObject({ ok: false });
    expect(relipFilmCheck(0)).toMatchObject({ ok: false });
  });
  it("refuses a dub that is not a sound and a film that is not one", () => {
    const a: any = planRelip({ film: MP4, seconds: 8, dub: MP4, ...CK });
    expect(a.message).toContain("takes a audio");
    const f: any = planRelip({ film: FLAC, seconds: 8, dub: FLAC, ...CK });
    expect(f.message).toContain("takes a video");
  });
  it("says no price and claims no sync, anywhere in its text", () => {
    const p: any = planRelip({ film: MP4, seconds: 8, dub: FLAC, ...CK });
    const texts = [RELIP_PROMPT, p.body.prompt,
      words(planRelip({ film: MP4, seconds: 99, dub: FLAC, ...CK })),
      words(relipFilmCheck(1))];
    for (const t of texts) {
      expect(t).not.toMatch(NO_PRICE);
      expect(t).not.toMatch(NO_SYNC);
    }
  });
});

describe("both calls", () => {
  // the pre-make gate is open for these fakes, injected in code (4tr)
  beforeAll(() => injectGate(openGate()));
  it("dubs, then sends film and audio to the second call", async () => {
    const s = providers();
    const g: any = await dubThenRelip(ctx(s.http), { film: MP4,
      seconds: 8, language: "ar", sourceLanguage: "en", ...CK });
    expect(g.message ?? "").toBe("");
    expect(g.ok).toBe(true);
    expect(g.files[0]).toEqual(MP4);
    expect(g.dub.audio).toEqual(FLAC);
    const fal = s.seen.find((q) => q.url.startsWith(`${FAL}/meta/`))!;
    const sent = JSON.parse(fal.body!);
    expect(sent.video_urls[0]).toMatch(/^data:video\/mp4/);
    expect(sent.reference_audio_urls[0]).toMatch(/^data:audio\/flac/);
    expect(s.seen.findIndex((q) => q.url.includes("dubbing")))
      .toBeLessThan(s.seen.findIndex((q) => q.url.startsWith(FAL)));
  });
  it("refuses a long film before the dub is bought", async () => {
    const s = providers();
    const g: any = await dubThenRelip(ctx(s.http), { film: MP4,
      seconds: 45, language: "ar", ...CK });
    expect(g.ok).toBe(false);
    expect(s.seen).toHaveLength(0);
  });
  it("refuses a film the second call cannot take before the dub", async () => {
    const png = Uint8Array.from([0x89, ...enc("PNG"), 1, 2, 3]);
    const s = providers();
    const g: any = await dubThenRelip(ctx(s.http), { film: png,
      seconds: 8, language: "ar", ...CK });
    expect(g.ok).toBe(false);
    expect(g.message).toMatch(/film/);
    expect(s.seen).toHaveLength(0);
    const big = new Uint8Array(100e6 + 1);
    big.set(MP4);
    const h: any = await dubThenRelip(ctx(s.http), { film: big,
      seconds: 8, language: "ar", ...CK });
    expect(h.ok).toBe(false);
    expect(s.seen).toHaveLength(0);
  });
  it("refuses a film length that is not a number, with no call", async () => {
    const s = providers();
    for (const seconds of [Number.NaN, Infinity, -3, 0]) {
      const g: any = await dubThenRelip(ctx(s.http), { film: MP4,
        seconds, language: "ar", ...CK });
      expect(g.ok).toBe(false);
    }
    expect(s.seen).toHaveLength(0);
  });
  it("keeps the paid dub when the second call fails", async () => {
    const s = scripted(
      (q) => q.url.endsWith("/v1/dubbing/project") ? json(201,
        { project_id: "p1", status: "queued" }) : undefined,
      (q) => q.method === "POST" && q.url.endsWith("/p1/language")
        ? json(200, { language_id: "l1", status: "queued" }) : undefined,
      (q) => q.url.endsWith("/p1/language/l1") ? json(200, { language_id:
        "l1", status: "completed", outputs: { lossless_audio:
        "https://signed.example.test/dub.flac" } }) : undefined,
      (q) => q.url === "https://signed.example.test/dub.flac"
        ? { status: 200, headers: {}, body: FLAC } : undefined,
      (q) => q.url.startsWith(`${FAL}/`) ? json(422,
        { detail: "bad input" }) : undefined);
    const g: any = await dubThenRelip(ctx(s.http), { film: MP4,
      seconds: 8, language: "ar", ...CK });
    expect(g.ok).toBe(false);
    expect(g.dub.audio).toEqual(FLAC);
    expect(typeof g.dub.estimate).toBe("number");
  });
});
