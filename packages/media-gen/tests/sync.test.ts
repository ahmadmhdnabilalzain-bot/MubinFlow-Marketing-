// Sync lip-sync against a scripted stand-in. No live call, no real key.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import {
  openSyncKey, syncEstimate, syncLipsync, syncModelOf, syncPriceOf,
} from "../src";
import type { CallContext, HttpRequest } from "../src";
import { json, MP4, scripted, type Handler } from "./kit";

const KEY = randomUUID();
const today = "2026-12-11";
const base = { model: "sync-3", video: { url: "https://x.test/v.mp4" },
  audio: { url: "https://x.test/a.wav" }, videoSeconds: 8,
  audioSeconds: 8, fps: 25, idempotencyKey: "job-1" };
const ctx = (http: CallContext["http"]): CallContext => ({
  client: "demo-bakery", key: KEY, http, timeoutMs: 1000,
  filmDelivery: "inline", sleep: async () => {}, ceilings: {},
  references: [] });
const body = (r: HttpRequest) => JSON.parse(r.body ?? "{}");

describe("the price, before the call", () => {
  it("is frames times the rate per frame, rounded up", () => {
    const e: any = syncEstimate(base, { today, maxMicros: 2_000_000 });
    expect(e.quote).toEqual({ frames: 200, seconds: 8,
      micros: 200 * 5_330 });
    expect(syncPriceOf("frame:lipsync-2", 10)).toBe(20_000);
  });
  it("bills the shorter track with cut_off and the longer with silence",
    () => {
      const o = { today, maxMicros: 9e6 };
      const q = (m: string) => (syncEstimate({ ...base, audioSeconds: 4,
        syncMode: m }, o) as any).quote.seconds;
      expect([q("cut_off"), q("silence"), q("bounce")])
        .toEqual([4, 8, 4]);
    });
  it("refuses over the ceiling, a stale table and bad options", () => {
    const say = (i: object, o = { today, maxMicros: 9e6 }) =>
      (syncEstimate(i, o) as any).message as string;
    expect(say(base, { today, maxMicros: 1000 })).toContain("over the");
    expect(say(base, { today: "2027-03-01", maxMicros: 9e6 }))
      .toContain("days old");
    expect(say({ ...base, temperature: 0.5 })).toContain("sync-3");
    expect(say({ ...base, model: "lipsync-2", reasoning: true }))
      .toContain("lipsync-2-pro");
    expect(say({ ...base, audioSeconds: 12 })).toContain("sync mode");
    expect(say({ ...base, videoSeconds: 90, audioSeconds: 90 }))
      .toContain("plan");
    expect(say({ ...base, video: {} })).toContain("url or an assetId");
    expect(say({ ...base, audio: { url: "http://x.test/a.wav" } }))
      .toContain("https");
  });
  it("joins the listed id to Sync's own model name", () => {
    expect(syncModelOf("sync_so/lipsync-3")).toBe("sync-3");
    expect(syncModelOf("sand/magi-2")).toBeUndefined();
  });
});

describe("a generation", () => {
  const made: Handler = (r) => r.method === "POST"
    ? json(201, { id: "g1", status: "PENDING" }) : undefined;
  const file: Handler = (r) => r.url === "https://out.test/o.mp4"
    ? { status: 200, headers: {}, body: MP4 } : undefined;
  const get = (status: string, more: object = {}): Handler => (r) =>
    r.url.includes("/v2/generate/g1") ? json(200, { id: "g1", status,
      ...more }) : undefined;

  it("sends the key in one header, then polls and fetches", async () => {
    let n = 0;
    const poll: Handler = (r) => r.url.includes("/v2/generate/g1")
      ? json(200, { id: "g1", ...(++n < 2 ? { status: "PROCESSING" }
        : { status: "COMPLETED", outputUrl: "https://out.test/o.mp4",
          outputDuration: 8 }) }) : undefined;
    const s = scripted(made, poll, file);
    const g: any = await syncLipsync(ctx(s.http), { ...base,
      syncMode: "cut_off" }, { today, maxMicros: 2e6 });
    expect(g).toMatchObject({ ok: true, id: "g1", cost: 200 * 5_330 });
    expect(Array.from(g.bytes)).toEqual(Array.from(MP4));
    const [post, p1, p2, f] = s.seen;
    expect(post!.url).toBe("https://api.sync.so/v2/generate");
    expect(post!.headers["x-api-key"]).toBe(KEY);
    expect(post!.headers["idempotency-key"]).toBe("job-1");
    expect(body(post!)).toEqual({ model: "sync-3", input: [
      { type: "video", url: "https://x.test/v.mp4" },
      { type: "audio", url: "https://x.test/a.wav" }],
    options: { sync_mode: "cut_off" } });
    expect(p1!.url).toContain("?wait=true&timeout=10");
    expect(p2!.method).toBe("GET");
    expect(f!.headers["x-api-key"]).toBeUndefined();
  });
  it("sends nothing when the price check refuses", async () => {
    const s = scripted(made);
    const g: any = await syncLipsync(ctx(s.http), base,
      { today, maxMicros: 10 });
    expect(g).toMatchObject({ ok: false, code: "invalid-input" });
    expect(s.seen).toHaveLength(0);
  });
  it("says in plain words why a call was refused, with no key",
    async () => {
      const say = async (status: number, b: object) => {
        const s = scripted(() => json(status, b));
        const g: any = await syncLipsync(ctx(s.http), base,
          { today, maxMicros: 2e6 });
        return g;
      };
      const pay = await say(402, { errorCode: "unpaid_usage_limit_reached",
        message: `no ${KEY}` });
      expect(pay.message).toContain("billing");
      expect(pay.message).not.toContain(KEY);
      const busy = await say(429, { errorCode: "concurrency_limit_reached",
        message: "too many", retryAfterSeconds: 7 });
      expect(busy.message).toContain("try again in 7 s");
      expect(await say(401, {})).toMatchObject({ code: "not-connected" });
    });
  it("reports NO_OP and FAILED without claiming a charge", async () => {
    for (const st of ["NO_OP", "FAILED", "REJECTED"]) {
      const s = scripted(made, get(st, { error: "no face",
        errorCode: "generation_no_face" }));
      const g: any = await syncLipsync(ctx(s.http), base,
        { today, maxMicros: 2e6 });
      expect(g.ok).toBe(false);
      expect(g.message).toContain(st);
      expect(g.message).toContain("not found");
      expect(g.charged).toBeUndefined();
    }
  });
  it("marks a lost create call as charge unknown", async () => {
    const g: any = await syncLipsync(ctx(async () => {
      throw new Error("timed out");
    }), base, { today, maxMicros: 2e6 });
    expect(g).toMatchObject({ ok: false, chargeUnknown: true });
    expect(g.message).toContain("job-1");
  });
  it("keeps the cost when the file fetch fails", async () => {
    const s = scripted(made, get("COMPLETED", { outputDuration: 8,
      outputUrl: "https://out.test/o.mp4" }),
    (r) => r.url === "https://out.test/o.mp4"
      ? json(500, {}) : undefined);
    const g: any = await syncLipsync(ctx(s.http), base,
      { today, maxMicros: 2e6 });
    expect(g.charged).toEqual({ cost: 200 * 5_330,
      costBasis: "by table" });
  });
});

describe("the key", () => {
  it("opens through the Secrets port and names a missing secret",
    async () => {
      const host = marketingMemoryHost();
      const sealed: any = await host.ports.secrets.seal("operator",
        { purpose: "media-sync", value: KEY });
      const minted: any = marketingMintCapabilities({}, ["media-sync"]);
      const k = (ref?: string) => ({ secrets: host.ports.secrets,
        cap: minted.capabilities.adapter, holder: "operator",
        slots: { sync: { name: "media-sync-key",
          ...(ref ? { ref } : {}) } } as any });
      expect(await openSyncKey(k(sealed.ref))).toEqual({ ok: true,
        key: KEY });
      const no: any = await openSyncKey(k());
      expect(no.message).toContain("media-sync-key");
      expect(no.message).not.toContain(KEY);
    });
});
