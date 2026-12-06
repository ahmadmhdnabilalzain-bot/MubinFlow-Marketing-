// The fal.ai film adapter against a scripted queue. No live call.
import { describe, expect, it } from "vitest";
import { CLIENT, json, MP4, request, rig, scripted, sheet } from "./kit";

const M = "bytedance/seedance-2.0/text-to-video";
const Q = "https://queue.fal.run/bytedance/seedance-2.0";
const FILE = "https://v3b.fal.media/files/b/x/video.mp4";
const req = (ref: string, o: object = {}) => request("video", {
  requestSheet: ref, provider: "fal", model: M, asked: { width: 720,
    height: 1280, lengthSeconds: 5, format: "mp4" }, ...o });
const accepted = () => json(200, { status: "IN_QUEUE", request_id: "r-1",
  status_url: `${Q}/requests/r-1/status`, response_url:
  `${Q}/requests/r-1`, cancel_url: `${Q}/requests/r-1/cancel` });

/** A queue that is waiting `n` reads, then complete with a film. */
function queue(n: number, result: object = { video: { url: FILE } },
  units = "5") {
  let reads = 0;
  return scripted(
    (q) => q.method === "POST" ? accepted() : undefined,
    (q) => q.url.endsWith("/status") ? json(reads++ < n ? 202 : 200,
      { status: reads <= n ? "IN_PROGRESS" : "COMPLETED" }) : undefined,
    (q) => q.url === `${Q}/requests/r-1` ? json(200, result,
      { "x-fal-billable-units": units }) : undefined,
    (q) => q.url === FILE ? { status: 200, headers: {}, body: MP4 }
      : undefined);
}

describe("a film through fal.ai's queue", () => {
  it("estimates seconds times the page's price", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "video", prompt: "steam" });
    expect(await r.media.estimate(CLIENT, req(ref))).toEqual(
      { ok: true, estimate: 5 * 303_400 });
    expect(await r.media.estimate(CLIENT, req(ref,
      { model: "bytedance/seedance-2.0/fast/text-to-video" }))).toEqual(
      { ok: true, estimate: 5 * 241_900 });
  });
  it("submits once, polls, reads the result and fetches the film",
    async () => {
      const s = queue(2);
      const waits: number[] = [];
      const r = await rig({ http: s.http, sleep: async (m) => {
        waits.push(m); } });
      const ref = await sheet(r, { kind: "video", prompt: "steam",
        seed: 4 });
      const g: any = await r.media.generate(CLIENT, req(ref));
      expect(g).toMatchObject({ ok: true, actualCost: 5 * 303_400,
        costBasis: "by table" });
      const posts = s.seen.filter((x) => x.method === "POST");
      expect(posts).toHaveLength(1);
      expect(posts[0]!.url).toBe(`https://queue.fal.run/${M}`);
      expect(posts[0]!.headers).toMatchObject({
        authorization: `Key ${r.key.fal}`, "x-fal-no-retry": "1",
        "x-fal-store-io": "0" });
      expect(JSON.parse(posts[0]!.body!)).toEqual({ prompt: "steam",
        duration: "5", resolution: "720p", aspect_ratio: "9:16",
        generate_audio: true, seed: 4 });
      expect(waits).toEqual([5000, 5000]);
      // The key never goes to the film's address.
      const fetched = s.seen.find((x) => x.url === FILE)!;
      expect(JSON.stringify(fetched)).not.toContain(r.key.fal);
      const rec: any = JSON.parse(new TextDecoder().decode(
        ((await r.files.read(CLIENT, g.provenance)) as any).bytes));
      expect(rec).toMatchObject({ provider: "fal", model: M,
        billableUnits: "5", modelReported: "not reported by the provider",
        chosenBy: "request" });
    });
  it("refuses sizes, lengths and references the page does not give",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      const ask = (a: object) => r.media.estimate(CLIENT,
        req(ref, { asked: a }));
      const ok = { width: 720, height: 1280, format: "mp4" };
      for (const a of [{ ...ok, lengthSeconds: 3 },
        { ...ok, lengthSeconds: 16 },
        { width: 1080, height: 1920, format: "mp4", lengthSeconds: 5 },
        { width: 700, height: 900, format: "mp4", lengthSeconds: 5 }]) {
        expect(await ask(a)).toMatchObject({ ok: false,
          code: "invalid-input" });
      }
      expect(await r.media.estimate(CLIENT, req(ref,
        { model: "fal-ai/kling-video/o3/standard/text-to-video" })))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
  it("will not send the key to an address off fal's hosts", async () => {
    const s = scripted(() => json(200, { status: "IN_QUEUE",
      request_id: "r-1", status_url: "https://evil.example/s",
      response_url: "https://evil.example/r",
      cancel_url: "https://evil.example/c" }));
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g.ok).toBe(false);
    expect(s.seen).toHaveLength(1);
  });
  it("cancels, never resubmits, when the film is not ready in time",
    async () => {
      const s = scripted((q) => q.method === "POST" ? accepted()
        : undefined, (q) => q.url.endsWith("/status")
        ? json(202, { status: "IN_PROGRESS" }) : undefined,
      (q) => q.method === "PUT" ? json(202, {}) : undefined);
      const r = await rig({ http: s.http, timeoutMs: 10_000 });
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      const g: any = await r.media.generate(CLIENT, req(ref));
      expect(g).toMatchObject({ ok: false, chargeUnknown: true });
      expect(s.seen.filter((x) => x.method === "POST")).toHaveLength(1);
      expect(s.seen.filter((x) => x.method === "PUT")).toHaveLength(1);
    });
  it("passes the words of a request that completed without a film",
    async () => {
      const s = queue(0, { detail: [{ loc: ["body"], msg: "bad prompt",
        type: "x" }] });
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      const g: any = await r.media.generate(CLIENT, req(ref));
      expect(g).toMatchObject({ ok: false, chargeUnknown: true });
    });
});
