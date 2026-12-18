// The callback, fault and retention parts joined into a queued film.
// Stand-ins only: scripted queue, made-up secret, no network.
import { describe, expect, it } from "vitest";
import { jobGuard } from "../src";
import { memoryHookStore } from "../src/hook-receive";
import { signHook } from "../src/hook-verify";
import {
  CLIENT, json, MP4, request, rig, scripted, sheet, sha,
} from "./kit";

const API = "https://api.higgsfield.ai";
const FILE = "https://cdn.example.com/out/video.mp4";
const SECRET = "whsec_" + Buffer.from("join-secret-not-real")
  .toString("base64");
const NOW = 1_800_000_000;
const RATES = "USD per second by resolution: 480p $0.05; 720p $0.10; "
  + "1080p $0.20. Price = (total measured input video seconds + output "
  + "seconds) × rate.";
const req = (ref: string) => request("video", { requestSheet: ref,
  provider: "higgsfield", model: "happy_wan", asked: { width: 720,
    height: 1280, lengthSeconds: 5, format: "mp4" } });
const quoted = (q: any) => q.url.startsWith(`${API}/estimate/`)
  ? json(200, { type: "description", pricing_description: RATES })
  : undefined;
const accepted = () => json(200, { status: "queued", request_id: "r-1",
  status_url: `${API}/requests/r-1/status`,
  cancel_url: `${API}/requests/r-1/cancel` });
const submit = (q: any) => q.method === "POST"
  && !q.url.startsWith(`${API}/estimate/`) ? accepted() : undefined;
const done = (statusCode = 200) => (q: any) =>
  q.url.endsWith("/status") ? json(statusCode, { status: "completed",
    request_id: "r-1", video: { url: FILE } }) : undefined;
const films = [quoted, submit, done(),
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
    // The poll now skips its waiting reads: one read fetches the film.
    const s = scripted(...films);
    const r = await rig({ http: s.http, jobGuard: guard });
    const ref = await sheet(r, { kind: "video", prompt: "steam" });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g.ok).toBe(true);
    expect(s.seen.filter((x) => x.url.endsWith("/status")))
      .toHaveLength(1);
    expect(got).toEqual(["r-1"]);
  });
  it("settles from the poll when no callback comes", async () => {
    const got: string[] = [];
    const guard = jobGuard(async (f) => { got.push(f.requestId); });
    const s = scripted(...films);
    const r = await rig({ http: s.http, jobGuard: guard });
    const ref = await sheet(r, { kind: "video", prompt: "steam" });
    expect(((await r.media.generate(CLIENT, req(ref))) as any).ok)
      .toBe(true);
    expect(got).toEqual(["r-1"]);
  });
});

describe("faults and a paid create", () => {
  it("makes the paid create once even on a server error", async () => {
    const s = scripted(quoted, () => json(503, { error: "busy" }));
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    const g: any = await r.media.generate(CLIENT, req(ref));
    expect(g.ok).toBe(false);
    expect(s.seen.filter((x) => x.method === "POST"
      && !x.url.includes("/estimate/"))).toHaveLength(1);
  });
  it("retries a status read that fails, and stops when the breaker opens",
    async () => {
      let n = 0;
      const s = scripted(quoted, submit, (q) => q.url.endsWith("/status")
        ? (n++ < 1 ? json(503, {}) : done()(q)) : undefined,
      ...films.slice(3));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      expect(((await r.media.generate(CLIENT, req(ref))) as any).ok)
        .toBe(true);
      // one failed read, one that completes, one that fetches the film.
      expect(n).toBe(3);
      const dead = scripted(quoted, submit, (q) =>
        q.url.endsWith("/status") ? json(503, {}) : undefined);
      const r2 = await rig({ http: dead.http });
      const ref2 = await sheet(r2, { kind: "video", prompt: "x" });
      const g: any = await r2.media.generate(CLIENT, req(ref2));
      expect(g).toMatchObject({ ok: false, chargeUnknown: true });
      expect(dead.seen.filter((x) => x.method === "POST"
        && !x.url.includes("/estimate/"))).toHaveLength(1);
    });
});

describe("retention joins the provenance", () => {
  it("deletes the provider's copy only after ours matches", async () => {
    const asked: string[] = [];
    const s = scripted(...films);
    const r = await rig({ http: s.http, deleters: {
      higgsfield: async (id) => { asked.push(id); return { status: 200 }; }
    } });
    const ref = await sheet(r, { kind: "video", prompt: "steam" });
    const g: any = await r.media.generate(CLIENT, req(ref));
    const rec: any = JSON.parse(new TextDecoder().decode(
      ((await r.files.read(CLIENT, g.provenance)) as any).bytes));
    expect(rec.retention).toMatchObject({ record: "retention",
      requestId: "r-1", provider: "higgsfield" });
    expect(rec.resultHash).toBe(sha(MP4));
    expect(rec.retention.kept.some((k: any) => k.what === "our-copy"))
      .toBe(true);
    // Higgsfield offers a deletion call: it is made after ours matches.
    expect(asked).toEqual(["r-1"]);
    expect(rec.retention.outcome).not.toBe("not-offered");
  });
  it("deletes nothing when our stored copy cannot be checked",
    async () => {
      const asked: string[] = [];
      const s = scripted(...films);
      const r = await rig({ http: s.http, deleters: {
        higgsfield: async (id) => { asked.push(id); return { status: 200 }; }
    } });
      const ref = await sheet(r, { kind: "video", prompt: "steam" });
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
