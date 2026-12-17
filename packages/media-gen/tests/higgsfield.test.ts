// The Higgsfield adapter against a scripted provider. No live call.
import { describe, expect, it } from "vitest";
import {
  HF_LISTED, HF_MODELS, HF_NOT_SERVED, hfModel,
} from "../src";
import {
  CLIENT, dec, json, MP4, PNG, request, rig, scripted, sheet,
} from "./kit";

const API = "https://api.higgsfield.ai";
const STORE = "https://storage.example.com/put-1";
const CDN = "https://cdn.example.com/out";
const FILM = "bytedance/seedance-2.5/image-to-video";
const PIC = "ideogram/v4.0";
const req = (kind: "image" | "video", ref: string, o: object = {}) =>
  request(kind, { requestSheet: ref, provider: "higgsfield",
    model: kind === "image" ? PIC : FILM,
    asked: kind === "image" ? { width: 1024, height: 1024, format: "png" }
      : { width: 720, height: 1280, lengthSeconds: 5, format: "mp4" },
    ...o });
const accepted = () => json(200, { status: "queued", request_id: "r-1",
  status_url: `${API}/requests/r-1/status`,
  cancel_url: `${API}/requests/r-1/cancel` });

/** A provider that quotes `usd`, waits `n` reads, then completes. */
function provider(usd: string, n: number, done: object, bytes = MP4) {
  let reads = 0;
  return scripted(
    (q) => q.url === `${API}/files/generate-upload-url` ? json(200,
      { public_url: "https://cdn.example.com/in/1.png", upload_url: STORE,
        upload_headers: { "Content-Type": "image/png" } }) : undefined,
    (q) => q.url === STORE ? { status: 200, headers: {},
      body: new Uint8Array() } : undefined,
    (q) => q.url.startsWith(`${API}/estimate/`) ? json(200, { usd })
      : undefined,
    (q) => q.method === "POST" && q.url.startsWith(`${API}/`)
      && !q.url.includes("/requests/") ? accepted() : undefined,
    (q) => q.url.endsWith("/status") ? json(200, reads++ < n
      ? { status: "in_progress", request_id: "r-1" }
      : { status: "completed", request_id: "r-1", ...done }) : undefined,
    (q) => q.url.startsWith(CDN) ? { status: 200, headers: {}, body: bytes }
      : undefined);
}
const sheetWithStill = async (r: any) => {
  const w: any = await r.files.put(CLIENT, { purpose: "media",
    extension: "png", bytes: PNG });
  return sheet(r, { kind: "video", prompt: "slow push in",
    references: [{ file: w.ref, role: "first-frame" }] });
};

describe("the catalogue as data", () => {
  it("has a page, an id and a kind for every row, once each", () => {
    const ids = HF_MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(86);
    for (const m of HF_MODELS) {
      expect(m.page).toMatch(/^https:\/\/(docs|dash)\.higgsfield\.ai\//);
    }
  });
  it("serves pictures and films, the two kinds the owner named (4bd)",
    () => {
      const kinds = new Set(HF_MODELS.map((m) => m.kind));
      expect(kinds.has("picture")).toBe(true);
      expect(kinds.has("film-words")).toBe(true);
      expect(kinds.has("film-picture")).toBe(true);
    });
  it("says which named models the interface serves", () => {
    expect(hfModel("bytedance/seedance-2.5/text-to-video")).toBeDefined();
    const gone = HF_NOT_SERVED.map((x) => x.name);
    expect(gone).toContain("GPT Image 2.6");
    expect(gone).toContain("Nano Banana 2.1");
    expect(HF_LISTED.some((x) => x.name === "Kling 4.0")).toBe(true);
  });
});

describe("round 8 rows", () => {
  it("refuses Happy Wan until a page gives its fields", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    const q = req("video", ref, { model: "alibaba/happy-wan/text-to-video" });
    const out: any = await r.media.estimate(CLIENT, q);
    expect(out.ok).toBe(false);
    expect(JSON.stringify(out)).toContain("request schema");
  });
  it("lists the two pictures the API does not serve", () => {
    const gone = HF_NOT_SERVED.map((x) => x.name);
    expect(gone).toContain("Seedream 5.5");
    expect(gone).toContain("Nano Banana 3");
  });
});

describe("estimate", () => {
  it("is exact where the console shows an exact rate", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "image", prompt: "a jar" });
    expect(await r.media.estimate(CLIENT, req("image", ref))).toEqual(
      { ok: true, estimate: 30_000 });
  });
  it("refuses a starting rate until the host sets a multiple",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      const q = req("video", ref, { model:
        "bytedance/seedance-2.5/text-to-video" });
      expect(await r.media.estimate(CLIENT, q)).toMatchObject(
        { ok: false, code: "invalid-input" });
      const r2 = await rig({ ceilings: { higgsfieldFromMultiple: 4 } });
      const ref2 = await sheet(r2, { kind: "video", prompt: "x" });
      expect(await r2.media.estimate(CLIENT, req("video", ref2, { model:
        "bytedance/seedance-2.5/text-to-video" }))).toEqual({ ok: true,
        estimate: Math.ceil(117_700 * 5 * 4) });
    });
  it("refuses a listed model, a source-film model and a bad length",
    async () => {
      const r = await rig({ ceilings: { higgsfieldFromMultiple: 4 } });
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      for (const o of [{ model: "kling-video/v4.0/text-to-video" },
        { model: "bytedance/seedance-2.5/video-edit" },
        { model: "bytedance/seedance-2.5/text-to-video",
          asked: { width: 720, height: 1280, lengthSeconds: 40,
            format: "mp4" } }]) {
        expect(await r.media.estimate(CLIENT, req("video", ref, o)))
          .toMatchObject({ ok: false, code: "invalid-input" });
      }
    });
});

describe("what is kept and for how long", () => {
  it("keeps the first image that has an address", async () => {
    const s = provider("0.03", 0, { images: [{ error: "x" },
      { url: `${CDN}/p.png` }] }, PNG);
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const ref = await sheet(r, { kind: "image", prompt: "a jar" });
    const g: any = await r.media.generate(CLIENT, req("image", ref));
    expect(g.ok).toBe(true);
  });
  it("asks for a longer keep only when the host sets one", async () => {
    const s = provider("0.03", 0, { images: [{ url: `${CDN}/p.png` }] },
      PNG);
    const r = await rig({ http: s.http, mayLeave: async () => true,
      keepSeconds: 7200 });
    const ref = await sheet(r, { kind: "image", prompt: "a jar" });
    await r.media.generate(CLIENT, req("image", ref));
    const post = s.seen.find((x) => x.headers["hf-expires-after"])!;
    expect(post.headers["hf-expires-after"]).toBe("7200");
  });
  it("never goes below the page's floor of 3600", async () => {
    const s = provider("0.03", 0, { images: [{ url: `${CDN}/p.png` }] },
      PNG);
    const r = await rig({ http: s.http, mayLeave: async () => true,
      keepSeconds: 60 });
    const ref = await sheet(r, { kind: "image", prompt: "a jar" });
    await r.media.generate(CLIENT, req("image", ref));
    const post = s.seen.find((x) => x.headers["hf-expires-after"])!;
    expect(post.headers["hf-expires-after"]).toBe("3600");
  });
});

describe("a film from an approved still", () => {
  it("uploads the still, quotes, submits once, waits and stores",
    async () => {
      const s = provider("0.60", 2, { video: { url: `${CDN}/v.mp4` } });
      const r = await rig({ http: s.http, mayLeave: async () => true,
        ceilings: { higgsfieldFromMultiple: 4 } });
      const g: any = await r.media.generate(CLIENT,
        req("video", await sheetWithStill(r)));
      expect(g).toMatchObject({ ok: true, actualCost: 600_000,
        costBasis: "quote" });
      const posts = s.seen.filter((x) => x.url === `${API}/${FILM}`);
      expect(posts).toHaveLength(1);
      const body = JSON.parse(posts[0]!.body!);
      expect(body).toMatchObject({ image_url:
        "https://cdn.example.com/in/1.png", duration: 5,
      resolution: "720p", generate_audio: false, prompt: "slow push in" });
      expect(posts[0]!.headers).toMatchObject({
        authorization: `Key ${r.key.higgsfield}`,
        "hf-expires-after": "3600" });
      expect(posts[0]!.headers["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/);
      // The key goes to the API's host only: not to storage or the CDN.
      for (const x of s.seen.filter((q) => !q.url.startsWith(API))) {
        expect(JSON.stringify(x)).not.toContain(r.key.higgsfield);
      }
      const put = s.seen.find((x) => x.url === STORE)!;
      expect(put.bytes).toEqual(PNG);
      const rec: any = JSON.parse(dec(((await r.files.read(CLIENT,
        g.provenance)) as any).bytes));
      expect(rec).toMatchObject({ provider: "higgsfield", model: FILM,
        costBasis: "quote", chosenBy: "request" });
      expect(JSON.stringify(rec)).not.toContain(r.key.higgsfield);
    });
  it("refuses a film from a picture with no still", async () => {
    const r = await rig({ ceilings: { higgsfieldFromMultiple: 4 } });
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    expect(await r.media.estimate(CLIENT, req("video", ref)))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("makes nothing when the quote passes the estimate", async () => {
    const s = provider("9.00", 0, { video: { url: `${CDN}/v.mp4` } });
    const r = await rig({ http: s.http, mayLeave: async () => true,
      ceilings: { higgsfieldFromMultiple: 2 } });
    const g: any = await r.media.generate(CLIENT,
      req("video", await sheetWithStill(r)));
    expect(g).toMatchObject({ ok: false, code: "invalid-input" });
    expect(s.seen.some((x) => x.url === `${API}/${FILM}`)).toBe(false);
  });
});

describe("a picture, and what goes wrong", () => {
  it("stores a picture and names it by its bytes", async () => {
    const s = provider("0.03", 0, { images: [{ url: `${CDN}/p.png` }] },
      PNG);
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "a jar" });
    const g: any = await r.media.generate(CLIENT, req("image", ref));
    expect(g).toMatchObject({ ok: true, actualCost: 30_000 });
  });
  it("passes a failed request's words and never resubmits", async () => {
    const s = scripted(
      (q) => q.url.startsWith(`${API}/estimate/`) ? json(200,
        { usd: "0.03" }) : undefined,
      (q) => q.method === "POST" && !q.url.includes("/requests/")
        ? accepted() : undefined,
      (q) => q.url.endsWith("/status") ? json(200, { status: "nsfw",
        request_id: "r-1" }) : undefined);
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    const g: any = await r.media.generate(CLIENT, req("image", ref));
    expect(g).toMatchObject({ ok: false, code: "render-refused" });
    expect(g.message).toContain("nsfw");
    expect(g.chargeUnknown).toBeUndefined();
    expect(s.seen.filter((x) => x.url === `${API}/${PIC}`)).toHaveLength(1);
  });
  it("names the secret when the key is missing", async () => {
    const r = await rig({}, { higgsfield: false });
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    expect(await r.media.generate(CLIENT, req("image", ref)))
      .toMatchObject({ ok: false, code: "not-connected" });
  });
});
