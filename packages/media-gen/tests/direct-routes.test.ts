// The Sync and Nano Banana 3 adapters through the router. Stand-ins
// only: no live call, no real key.
import { describe, expect, it } from "vitest";
import { defaultSlotName } from "../src";
import { adapterFor } from "../src/prepare";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import {
  b64, CLIENT, json, MP4, PNG, request, rig, scripted, sheet,
} from "./kit";
import type { Handler } from "./kit";

type Slots = Record<string, { name: string; ref?: string }>;

/** A rig whose key slots also hold a Sync key. */
async function wired(more: object = {}) {
  const r: any = await rig(more);
  const minted: any = marketingMintCapabilities({}, ["media-google",
    "media-elevenlabs", "media-higgsfield", "media-runpod",
    "media-sync"]);
  r.opts.keys.cap = minted.capabilities.adapter;
  for (const p of ["sync"] as const) {
    const sealed: any = await r.host.ports.secrets.seal("operator",
      { purpose: `media-${p}`, value: `${p}-test-key-0001` });
    (r.opts.keys.slots as Slots)[p] = { name: defaultSlotName(p),
      ref: sealed.ref };
  }
  return r;
}

describe("who makes what", () => {
  it("routes each model to its own adapter", () => {
    const find = (kind: any, provider: string, model: string) => {
      const a: any = adapterFor(request(kind,
        { requestSheet: "x", provider, model }));
      return a.table?.provider;
    };
    expect(find("video", "sync", "sync-3")).toBe("sync");
    expect(find("image", "fal", "nano_banana_3")).toBe("fal");
    expect(find("video", "fal", "alibaba/happy-wan/text-to-video"))
      .toBe("fal");
    expect(find("video", "fal", "muse_video_2_0")).toBe("fal");
    // No adapter exists for a removed provider (LEDGER 4pa, 4pc).
    for (const [kind, provider, model] of [
      ["image", "openai", "gpt-image-2.6-flare"],
      ["image", "byteplus", "dola-seedream-5-5-261028"],
      ["video", "byteplus", "dreamina-seedance-2-5-260628"],
      ["video", "fal", "bytedance/seedance-2.0/text-to-video"],
      ["video", "google", "gemini-omni-1.2-flash"],
      ["image", "google", "nano_banana_3"],
      ["video", "higgsfield", "happy_wan"]] as const) {
      expect(adapterFor(request(kind, { requestSheet: "x", provider,
        model })), model).toBe("none");
    }
  });
});

describe("Sync through the router", () => {
  const job = { video: { url: "https://x.test/v.mp4" },
    audio: { url: "https://x.test/a.wav" }, videoSeconds: 8,
    audioSeconds: 8, syncMode: "bounce" };
  const ask = (ref: string) => request("video", { requestSheet: ref,
    provider: "sync", model: "sync-3" });
  const made: Handler = (r) => r.method === "POST"
    ? json(201, { id: "g1", status: "PENDING" }) : undefined;
  const done: Handler = (r) => r.url.includes("/v2/generate/g1")
    ? json(200, { id: "g1", status: "COMPLETED",
      outputUrl: "https://out.test/o.mp4", outputDuration: 8 })
    : undefined;
  const file: Handler = (r) => r.url === "https://out.test/o.mp4"
    ? { status: 200, headers: {}, body: MP4 } : undefined;

  it("refuses when the client does not let material leave", async () => {
    const s = scripted(made, done, file);
    const r = await wired({ http: s.http });
    const ref = await sheet(r, { kind: "video",
      prompt: JSON.stringify(job) });
    expect(await r.media.generate(CLIENT, ask(ref))).toMatchObject({
      ok: false, code: "invalid-input" });
    expect(s.seen).toHaveLength(0);
  });
  it("prices by frame, then makes and stores the file", async () => {
    const s = scripted(made, done, file);
    const r = await wired({ http: s.http, mayLeave: async () => true });
    const ref = await sheet(r, { kind: "video",
      prompt: JSON.stringify(job) });
    const e: any = await r.media.estimate(CLIENT, ask(ref));
    expect(e).toMatchObject({ ok: true, estimate: 240 * 5_330 });
    const g: any = await r.media.generate(CLIENT, ask(ref));
    expect(g.ok).toBe(true);
    expect(s.seen[0]!.headers["x-api-key"]).toBe("sync-test-key-0001");
    expect(s.seen[0]!.headers["idempotency-key"]).toMatch(/^[0-9a-f]{40}$/);
    expect(s.seen[0]!.headers["idempotency-key"]).not.toContain("shot");
  });
  it("refuses a prompt that is not a job", async () => {
    const r = await wired({ mayLeave: async () => true });
    const ref = await sheet(r, { kind: "video", prompt: "make it talk" });
    const e: any = await r.media.estimate(CLIENT, ask(ref));
    expect(e).toMatchObject({ ok: false, code: "invalid-input" });
    expect(e.message).toContain("JSON");
  });
});

describe("Nano Banana 3 through the router", () => {
  it("prices Nano Banana 3 by table", async () => {
    const r = await wired();
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const e: any = await r.media.estimate(CLIENT, request("image", {
      requestSheet: ref, model: "nano_banana_3" }));
    expect(e.ok).toBe(true);
    expect(e.estimate).toBeGreaterThan(30_000);
  });
});
