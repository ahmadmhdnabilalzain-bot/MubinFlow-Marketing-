// The callback, fault and retention parts joined into a queued film.
// Stand-ins only: scripted queue, made-up secret, no network.
import { beforeAll, describe, expect, it } from "vitest";
import { jobGuard } from "../src";
import { memoryHookStore } from "../src/hook-receive";
import { signHook } from "../src/hook-verify";
import {
  CLIENT, json, MP4, request, rig, scripted, sheet, sha, still,
} from "./kit";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

const M = "happy_wan";
const Q = "https://queue.fal.run/requests-base";
const FILE = "https://v3b.fal.media/files/b/x/video.mp4";
const SECRET = "whsec_" + Buffer.from("join-secret-not-real")
  .toString("base64");
const NOW = 1_800_000_000;
const req = (ref: string) => request("video", { requestSheet: ref,
  provider: "fal", model: M, asked: { width: 720, height: 1280,
    lengthSeconds: 5, format: "mp4" } });
const accepted = () => json(200, { status: "IN_QUEUE", request_id: "r-1",
  status_url: `${Q}/requests/r-1/status`,
  response_url: `${Q}/requests/r-1`, cancel_url: `${Q}/requests/r-1/cancel` });
const done = (statusCode = 200) => (q: any) =>
  q.url.endsWith("/status") ? json(statusCode, { status: "COMPLETED" })
    : undefined;
const films = [
  (q: any) => q.method === "POST" ? accepted() : undefined,
  (q: any) => q.url === `${Q}/requests/r-1`
    ? json(200, { video: { url: FILE } }) : undefined,
  (q: any) => q.url === FILE ? { status: 200, headers: {}, body: MP4 }
    : undefined,
];

describe("a verified callback and the poll settle a job once", () => {
  it("records the job once whichever comes first", async () => {
    const got: string[] = [];
    const guard = jobGuard(async (f) => { got.push(f.requestId); });
    const cfg = guard.hook({ secret: SECRET, store: memoryHookStore(),
      now: () => NOW * 1000 });
    const body = JSON.stringify({ request_id: "r-1", status: "completed",
      video: { url: FILE } });
    const h = { "webhook-id": "m1", "webhook-timestamp": String(NOW),
      "webhook-signature": signHook(SECRET, "m1", NOW, body) };
    expect((await guard.receive(cfg, h, body)).status).toBe(200);
    expect(guard.settled("r-1")).toBe(true);
    // The poll now skips its status reads and still fetches the film.
    const s = scripted(...films);
    const r = await rig({
      mayLeave: async () => true, http: s.http, jobGuard: guard });
    const ref = await sheet(r, { kind: "video", prompt: "steam",
      references: await still(r) });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g.ok).toBe(true);
    expect(s.seen.some((x) => x.url.endsWith("/status"))).toBe(false);
    expect(got).toEqual(["r-1"]);
  });
  it("settles from the poll when no callback comes", async () => {
    const got: string[] = [];
    const guard = jobGuard(async (f) => { got.push(f.requestId); });
    const s = scripted(done(), ...films);
    const r = await rig({
      mayLeave: async () => true, http: s.http, jobGuard: guard });
    const ref = await sheet(r, { kind: "video", prompt: "steam",
      references: await still(r) });
    expect(((await r.media.generate(CLIENT, req(ref))) as any).ok)
      .toBe(true);
    expect(got).toEqual(["r-1"]);
  });
});

describe("faults and a paid create", () => {
  it("makes the paid create once even on a server error", async () => {
    const s = scripted(() => json(503, { error: "busy" }));
    const r = await rig({ mayLeave: async () => true, http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "x",
      references: await still(r) });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g.ok).toBe(false);
    expect(s.seen.filter((x) => x.method === "POST")).toHaveLength(1);
  });
  it("retries a status read that fails, and stops when the breaker opens",
    async () => {
      let n = 0;
      const s = scripted((q) => q.method === "POST" ? accepted()
        : undefined, (q) => q.url.endsWith("/status")
        ? (n++ < 1 ? json(503, {}) : json(200, { status: "COMPLETED" }))
        : undefined, ...films.slice(1));
      const r = await rig({ mayLeave: async () => true, http: s.http });
      const ref = await sheet(r, { kind: "video", prompt: "x",
      references: await still(r) });
      expect(((await r.media.generate(CLIENT, req(ref))) as any).ok)
        .toBe(true);
      expect(n).toBe(2);
      const dead = scripted((q) => q.method === "POST" ? accepted()
        : undefined, (q) => q.url.endsWith("/status") ? json(503, {})
        : undefined);
      const r2 = await rig({ mayLeave: async () => true, http: dead.http });
      const ref2 = await sheet(r2, { kind: "video", prompt: "x",
      references: await still(r2) });
      const g: any = await r2.media.generate(CLIENT, req(ref2));
      expect(g).toMatchObject({ ok: false, chargeUnknown: true });
      expect(dead.seen.filter((x) => x.method === "POST")).toHaveLength(1);
    });
});

describe("retention joins the provenance", () => {
  it("deletes the provider's copy only after ours matches", async () => {
    const asked: string[] = [];
    const s = scripted(done(), ...films);
    const r = await rig({ mayLeave: async () => true, http: s.http, deleters: {
      fal: async (id) => { asked.push(id); return { status: 200 }; } } });
    const ref = await sheet(r, { kind: "video", prompt: "steam",
      references: await still(r) });
    const g: any = await r.media.generate(CLIENT, req(ref));
    const rec: any = JSON.parse(new TextDecoder().decode(
      ((await r.files.read(CLIENT, g.provenance)) as any).bytes));
    expect(rec.retention).toMatchObject({ record: "retention",
      requestId: "r-1", provider: "fal" });
    expect(rec.resultHash).toBe(sha(MP4));
    expect(rec.retention.kept.some((k: any) => k.what === "our-copy"))
      .toBe(true);
    // fal offers no deletion call, so none was made.
    expect(asked).toEqual([]);
    expect(rec.retention.outcome).toBe("not-offered");
  });
  it("deletes nothing when our stored copy cannot be checked",
    async () => {
      const asked: string[] = [];
      const s = scripted(done(), ...films);
      const r = await rig({
        mayLeave: async () => true, http: s.http, deleters: {
        fal: async (id) => { asked.push(id); return { status: 200 }; } } });
      const ref = await sheet(r, { kind: "video", prompt: "steam",
      references: await still(r) });
      const real = r.opts.files.read.bind(r.opts.files);
      r.opts.files.read = async (c, f) => f.includes("media")
        ? { ...(await real(c, f)), bytes: new Uint8Array([1]) } as any
        : real(c, f);
      const g: any = await r.media.generate(CLIENT, req(ref));
      const rec: any = JSON.parse(new TextDecoder().decode(
        ((await real(CLIENT, g.provenance)) as any).bytes));
      expect(rec.retention.outcome).toBe("not-verified");
      expect(asked).toEqual([]);
    });
});
