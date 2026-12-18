// The Higgsfield adapter against a scripted provider. No live call.
import { describe, expect, it } from "vitest";
import { HF_MODELS, happyWanEndpoint, hfModel } from "../src";
import {
  CLIENT, dec, json, MP4, PNG, request, rig, scripted, sheet,
} from "./kit";

const API = "https://api.higgsfield.ai";
const STORE = "https://storage.example.com/put-1";
const CDN = "https://cdn.example.com/out";
const FILM = "alibaba/happy-wan/image-to-video";
const T2V = "alibaba/happy-wan/text-to-video";
const RATES = "USD per second by resolution: 480p $0.05; 720p $0.10; "
  + "1080p $0.20. Price = (total measured input video seconds + output "
  + "seconds) × rate. Output seconds equal the requested duration.";
const req = (ref: string, o: object = {}) =>
  request("video", { requestSheet: ref, provider: "higgsfield",
    model: "happy_wan",
    asked: { width: 720, height: 1280, lengthSeconds: 5, format: "mp4" },
    ...o });
const accepted = () => json(200, { status: "queued", request_id: "r-1",
  status_url: `${API}/requests/r-1/status`,
  cancel_url: `${API}/requests/r-1/cancel` });

/** A provider that states its rates, waits `n` reads, then completes. */
function provider(rates: string, n: number, done: object, bytes = MP4) {
  let reads = 0;
  return scripted(
    (q) => q.url === `${API}/files/generate-upload-url` ? json(200,
      { public_url: "https://cdn.example.com/in/1.png", upload_url: STORE,
        upload_headers: { "Content-Type": "image/png" } }) : undefined,
    (q) => q.url === STORE ? { status: 200, headers: {},
      body: new Uint8Array() } : undefined,
    (q) => q.url.startsWith(`${API}/estimate/`) ? json(200,
      { type: "description", pricing_description: rates }) : undefined,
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
  it("holds the three Happy Wan workflows a sheet can fill", () => {
    expect(HF_MODELS.map((m) => m.id).sort()).toEqual([
      "alibaba/happy-wan/image-to-video",
      "alibaba/happy-wan/reference-to-video", T2V]);
    for (const m of HF_MODELS) {
      expect(m.page).toMatch(/^https:\/\/docs\.higgsfield\.ai\//);
    }
  });
  it("has no row for Muse, Prime or any other model", () => {
    expect(hfModel("alibaba/happy-wan-prime/text-to-video")).toBeUndefined();
    expect(hfModel("bytedance/seedance-2.5/text-to-video")).toBeUndefined();
    expect(hfModel("muse_video_2_0")).toBeUndefined();
  });
  it("picks the workflow by the references, never mixing", () => {
    expect(happyWanEndpoint([])).toEqual({ ok: true, id: T2V });
    expect(happyWanEndpoint(["first-frame", "last-frame"]))
      .toEqual({ ok: true, id: FILM });
    expect(happyWanEndpoint(["subject"])).toEqual({ ok: true,
      id: "alibaba/happy-wan/reference-to-video" });
    expect(happyWanEndpoint(["first-frame", "subject"]).ok).toBe(false);
  });
});

describe("estimate", () => {
  it("is the rate for the tier times the seconds", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    // 5 s at 720p: USD 0.10 a second.
    expect(await r.media.estimate(CLIENT, req(ref)))
      .toEqual({ ok: true, estimate: 500_000 });
    // 1080p: USD 0.20 a second.
    expect(await r.media.estimate(CLIENT, req(ref, { asked: {
      width: 1080, height: 1920, lengthSeconds: 10, format: "mp4" } })))
      .toEqual({ ok: true, estimate: 2_000_000 });
  });
  it("refuses Muse here, a bad length, and a model off the list",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      const bad = [{ model: "muse_video_2_0" },
        { model: "alibaba/happy-wan-prime/text-to-video" },
        { model: "alibaba/happy-wan/video-edit" },
        { asked: { width: 720, height: 1280, lengthSeconds: 46,
          format: "mp4" } }];
      for (const o of bad) {
        expect(await r.media.estimate(CLIENT, req(ref, o)))
          .toMatchObject({ ok: false, code: "invalid-input" });
      }
    });
  it("refuses a picture here: Nano Banana 3 makes pictures", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "image", prompt: "a jar" });
    const e: any = await r.media.estimate(CLIENT, request("image", {
      requestSheet: ref, provider: "higgsfield", model: "ideogram/v4.0" }));
    expect(e).toMatchObject({ ok: false, code: "invalid-input" });
    expect(e.message).toContain("not an allowed picture model");
  });
});

describe("what is kept and for how long", () => {
  const go = async (keepSeconds: number | undefined) => {
    const s = provider(RATES, 0, { video: { url: `${CDN}/v.mp4` } });
    const r = await rig({ http: s.http, mayLeave: async () => true,
      ...(keepSeconds === undefined ? {} : { keepSeconds }) });
    const ref = await sheet(r, { kind: "video", prompt: "a jar" });
    await r.media.generate(CLIENT, req(ref));
    return s.seen.find((x) => x.headers["hf-expires-after"])!;
  };
  it("asks for a longer keep only when the host sets one", async () => {
    expect((await go(7200)).headers["hf-expires-after"]).toBe("7200");
  });
  it("never goes below the page's floor of 3600", async () => {
    expect((await go(60)).headers["hf-expires-after"]).toBe("3600");
    expect((await go(undefined)).headers["hf-expires-after"])
      .toBe("3600");
  });
});

describe("a film from an approved still", () => {
  it("uploads the still, quotes, submits once, waits and stores",
    async () => {
      const s = provider(RATES, 2, { video: { url: `${CDN}/v.mp4` } });
      const r = await rig({ http: s.http, mayLeave: async () => true });
      const g: any = await r.media.generate(CLIENT,
        req(await sheetWithStill(r)));
      // 5 s at 720p, from the stated rate.
      expect(g).toMatchObject({ ok: true, actualCost: 500_000,
        costBasis: "quote" });
      const posts = s.seen.filter((x) => x.url === `${API}/${FILM}`);
      expect(posts).toHaveLength(1);
      const body = JSON.parse(posts[0]!.body!);
      expect(body).toEqual({ image_url: "https://cdn.example.com/in/1.png",
        duration: 5, resolution: "720p", aspect_ratio: "9:16",
        generate_audio: false, prompt: "slow push in" });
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
  it("sends a text clip to the text workflow, with no media", async () => {
    const s = provider(RATES, 0, { video: { url: `${CDN}/v.mp4` } });
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "a baker" });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g.ok).toBe(true);
    const posts = s.seen.filter((x) => x.url === `${API}/${T2V}`);
    expect(posts).toHaveLength(1);
    // The fields the page for text to video lists, and no others.
    expect(JSON.parse(posts[0]!.body!)).toEqual({ prompt: "a baker",
      duration: 5, resolution: "720p", aspect_ratio: "9:16",
      generate_audio: false });
  });
  it("makes nothing when the stated rate no longer matches the table",
    async () => {
      const s = provider(RATES.replace("720p $0.10", "720p $0.30"), 0,
        { video: { url: `${CDN}/v.mp4` } });
      const r = await rig({ http: s.http, mayLeave: async () => true });
      const g: any = await r.media.generate(CLIENT,
        req(await sheetWithStill(r)));
      expect(g).toMatchObject({ ok: false, code: "invalid-input" });
      expect(g.message).toContain("read the page again");
      expect(s.seen.some((x) => x.url === `${API}/${FILM}`)).toBe(false);
    });
  it("refuses a film from a still with no first frame in the sheet",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      // Naming the workflow outright, with no still, is refused.
      expect(await r.media.estimate(CLIENT, req(ref, { model: FILM })))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
});

describe("what goes wrong", () => {
  it("passes a failed request's words and never resubmits", async () => {
    const s = scripted(
      (q) => q.url.startsWith(`${API}/estimate/`) ? json(200,
        { usd: "0.50" }) : undefined,
      (q) => q.method === "POST" && !q.url.includes("/requests/")
        ? accepted() : undefined,
      (q) => q.url.endsWith("/status") ? json(200, { status: "nsfw",
        request_id: "r-1" }) : undefined);
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g).toMatchObject({ ok: false, code: "render-refused" });
    expect(g.message).toContain("nsfw");
    expect(g.chargeUnknown).toBeUndefined();
    expect(s.seen.filter((x) => x.url === `${API}/${T2V}`)).toHaveLength(1);
  });
  it("names the secret when the key is missing", async () => {
    const r = await rig({}, { higgsfield: false });
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    expect(await r.media.generate(CLIENT, req(ref)))
      .toMatchObject({ ok: false, code: "not-connected" });
  });
});
