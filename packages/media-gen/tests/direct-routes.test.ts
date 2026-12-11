// The BytePlus, Sync, Nano Banana 3 and GPT Image 2.6 adapters through
// the router. Stand-ins only: no live call, no real key.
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

/** A rig whose key slots also hold BytePlus and Sync keys. */
async function wired(more: object = {}) {
  const r: any = await rig(more);
  const minted: any = marketingMintCapabilities({}, ["media-google",
    "media-elevenlabs", "media-openai", "media-fal", "media-higgsfield",
    "media-runpod", "media-byteplus", "media-sync"]);
  r.opts.keys.cap = minted.capabilities.adapter;
  for (const p of ["byteplus", "sync"] as const) {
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
    expect(find("image", "byteplus", "dola-seedream-5-5-261028"))
      .toBe("byteplus");
    expect(find("video", "byteplus", "dreamina-seedance-2-5-260628"))
      .toBe("byteplus");
    expect(find("video", "sync", "sync-3")).toBe("sync");
    expect(find("image", "google", "gemini-nano-banana-3")).toBe("google");
    expect(find("image", "openai", "gpt-image-2.6-flare")).toBe("openai");
    expect(adapterFor(request("image", { requestSheet: "x",
      provider: "byteplus", model: "nope" }))).toBe("none");
  });
});

describe("Seedream through the router", () => {
  const ask = (ref: string, o: object = {}) => request("image", {
    requestSheet: ref, provider: "byteplus",
    model: "dola-seedream-5-5-261028",
    asked: { width: 1536, height: 1024, format: "png" }, ...o });
  const answer = () => json(200, { data: [{ b64_json: b64(PNG),
    size: "1536x1024" }], usage: { generated_images: 1 } });

  it("prices, calls once and stores with the key in the header",
    async () => {
      const s = scripted(() => answer());
      const r = await wired({ http: s.http });
      const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
      const e: any = await r.media.estimate(CLIENT, ask(ref));
      expect(e).toMatchObject({ ok: true, estimate: 20_000 });
      const g: any = await r.media.generate(CLIENT, ask(ref));
      expect(g.ok).toBe(true);
      expect(s.seen).toHaveLength(1);
      expect(s.seen[0]!.headers.authorization).toBe(
        "Bearer byteplus-test-key-0001");
      expect(JSON.parse(s.seen[0]!.body!).size).toBe("1536x1024");
    });
  it("refuses 4K without the brief, and sends nothing", async () => {
    const s = scripted(() => answer());
    const r = await wired({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    const q = ask(ref, { asked: { width: 3840, height: 2160,
      format: "png" } });
    expect(await r.media.estimate(CLIENT, q)).toMatchObject({
      ok: false, code: "invalid-input" });
    expect(s.seen).toHaveLength(0);
  });
  it("says not connected when the key is missing", async () => {
    const r = await wired();
    delete (r.opts.keys.slots as Slots).byteplus;
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    expect(await r.media.generate(CLIENT, ask(ref))).toMatchObject({
      ok: false, code: "not-connected" });
  });
});

describe("Seedance through the router", () => {
  const ask = (ref: string, o: object = {}) => request("video", {
    requestSheet: ref, provider: "byteplus",
    model: "dreamina-seedance-2-5-260628",
    asked: { width: 1280, height: 720, lengthSeconds: 5, format: "mp4" },
    ...o });
  it("prices tokens, makes one task and fetches the film", async () => {
    const s = scripted(
      (r) => r.method === "POST" ? json(200, { id: "cgt-1" }) : undefined,
      (r) => r.url.endsWith("/tasks/cgt-1") ? json(200, { id: "cgt-1",
        status: "succeeded", content: { video_url: "https://f.test/f.mp4" },
        usage: { completion_tokens: 100_000 } }) : undefined,
      (r) => r.url === "https://f.test/f.mp4" ? { status: 200,
        headers: {}, body: MP4 } : undefined);
    const r = await wired({ http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "a baker" });
    const e: any = await r.media.estimate(CLIENT, ask(ref));
    expect(e).toMatchObject({ ok: true, estimate: 1_155_600 });
    const g: any = await r.media.generate(CLIENT, ask(ref));
    expect(g.ok).toBe(true);
    const post = JSON.parse(s.seen[0]!.body!);
    expect(post).toMatchObject({ resolution: "720p", ratio: "16:9",
      duration: 5, generate_audio: false });
  });
  it("refuses a length below the model's minimum, before any call",
    async () => {
      const s = scripted(() => json(200, {}));
      const r = await wired({ http: s.http });
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      const q = ask(ref, { asked: { width: 1280, height: 720,
        lengthSeconds: 2, format: "mp4" } });
      const e: any = await r.media.estimate(CLIENT, q);
      expect(e.message).toContain("4 to 30");
      expect(s.seen).toHaveLength(0);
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

describe("Nano Banana 3 and GPT Image 2.6 through the router", () => {
  it("prices Nano Banana 3 by table", async () => {
    const r = await wired();
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const e: any = await r.media.estimate(CLIENT, request("image", {
      requestSheet: ref, model: "gemini-nano-banana-3" }));
    expect(e.ok).toBe(true);
    expect(e.estimate).toBeGreaterThan(30_000);
  });
  it("sends GPT Image 2.6 to the current adapter", async () => {
    const out = json(200, { output_format: "png", data: [{ b64_json:
      b64(PNG) }], usage: { output_tokens: 1000, input_tokens_details: {
      text_tokens: 10, image_tokens: 0 } } });
    const s = scripted(() => out);
    const r = await wired({ http: s.http, ceilings: {
      openaiImageOutputTokens: 4000 } });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const q = request("image", { requestSheet: ref, provider: "openai",
      model: "gpt-image-2.6-flare" });
    const g: any = await r.media.generate(CLIENT, q);
    expect(g.ok).toBe(true);
    expect(JSON.parse(s.seen[0]!.body!)).toMatchObject({
      model: "gpt-image-2.6-flare", n: 1, quality: "high" });
  });
});
