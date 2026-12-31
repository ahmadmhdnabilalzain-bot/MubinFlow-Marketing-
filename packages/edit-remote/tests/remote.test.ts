import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { readTimeline } from "../../edit/src/timeline";
import { gateway } from "../src/gateway";
import { remoteBlenderEngine } from "../src/remote";
import { BASE, TOKEN, fakeEnv, seam, type Env } from "./support/fake";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "edit-remote-"));
const src = path.join(dir, "a.mp4");
const film = path.join(dir, "film.mp4");

beforeAll(() => {
  const mk = (f: string) => execFileSync("ffmpeg", ["-v", "error", "-y",
    "-f", "lavfi", "-i", "testsrc=s=320x180:r=30:d=2", "-f", "lavfi",
    "-i", "sine=d=2", "-shortest", "-pix_fmt", "yuv420p", f]);
  mk(src);
  mk(film);
});

function timeline() {
  const r = readTimeline({ canvas: { width: 320, height: 180, fps: 30 },
    sources: [{ id: "a", path: src }], tracks: [{ id: "v1", kind:
      "video", items: [{ id: "c1", source: "a", in: 0, out: 1 }] }] });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

type Seen = { calls: string[]; headers: string[]; body?: any;
  job?: Uint8Array | undefined };

/** RunPod scripted; a pod that `works` writes the runner's results. */
function rig(env: Env, works: boolean) {
  const seen: Seen = { calls: [], headers: [] };
  const pods = async (r: Request) => {
    seen.calls.push(`${r.method} ${new URL(r.url).pathname}`);
    seen.headers.push([...r.headers.keys()].join(","));
    if (r.method === "POST") {
      seen.body = await r.json();
      // as the pod reads it, before it is deleted
      seen.job = env.BUCKET.m.get("jobs/job1/job.json");
      if (works) await finishPod(env, seen.body.env.JOB_URL);
      return Response.json({ id: "pod1", cost: 0.36,
        gpu: { id: seen.body.gpu.id } });
    }
    return Response.json({});
  };
  return { seen, http: seam(env, pods) };
}

async function finishPod(env: Env, jobUrl: string) {
  const key = decodeURIComponent(new URL(jobUrl).pathname.slice(3));
  const m = JSON.parse(new TextDecoder().decode(env.BUCKET.m.get(key)));
  const out = (u: string) => decodeURIComponent(new URL(u).pathname
    .slice(3));
  const set = (u: string, d: Uint8Array | string) => env.BUCKET.m.set(
    out(u), typeof d === "string" ? new TextEncoder().encode(d) : d);
  set(m.outputs.film, fs.readFileSync(film));
  set(m.outputs.report, JSON.stringify({ blender: "5.3.0" }));
  set(m.outputs.status, JSON.stringify({ ok: true }));
}

async function engine(env: Env, http: typeof fetch, extra = {}) {
  let t = 0;
  const gw = gateway({ base: BASE, token: TOKEN, http });
  return remoteBlenderEngine({ gateway: gw, http, jobId: () => "job1",
    now: () => t, sleep: async (ms) => { t += ms; }, pollMs: 60000,
    ...extra });
}

describe("the remote Blender engine", () => {
  it("renders on a pod, records the cost and ends the pod", async () => {
    const env = await fakeEnv();
    const { seen, http } = rig(env, true);
    const e = await engine(env, http);
    const r = await e.render(timeline(), { base: "/", work:
      path.join(dir, "w1"), mode: "final" });
    if (!r.ok) throw new Error(JSON.stringify(r.refusals));
    expect(r.engine?.id).toBe("blender-vse-remote");
    expect(r.draft).toBe(false);
    expect(fs.existsSync(r.file as string)).toBe(true);
    expect(r.measures.sha256).toMatch(/^[0-9a-f]{64}$/);
    const remote = (r.report as any).remote;
    expect(remote.gpu).toBe("NVIDIA RTX 2000 Ada Generation");
    expect(remote.usdPerHour).toBe(0.36);
    expect(remote.costUsd).toBeGreaterThanOrEqual(0);
    expect(seen.calls).toEqual(["POST /v2/pods", "DELETE /v2/pods/pod1"]);
    expect(seen.body).toMatchObject({ cloud: "SECURE", image:
      expect.stringContaining("mf-blender"), restarts: {
        terminateOnExit: true } });
    expect(seen.headers.every((h) => !h.includes("authorization")))
      .toBe(true);
  });

  it("sends the job with the pod's paths, not the local ones", async () => {
    const env = await fakeEnv();
    const { seen, http } = rig(env, true);
    const e = await engine(env, http);
    await e.render(timeline(), { base: "/", work: path.join(dir, "w2"),
      mode: "final" });
    const job = JSON.parse(new TextDecoder().decode(seen.job));
    expect(job.clips[0].file).toBe("/work/in/0-a.mp4");
    expect(job.out).toBe("/work/out/film.raw.mp4");
    expect(JSON.stringify(job)).not.toContain(dir);
  });

  it("ends the pod and refuses when the pod reports failure", async () => {
    const env = await fakeEnv();
    const { seen, http } = rig(env, false);
    env.BUCKET.m.set("jobs/job1/out/status.json", new TextEncoder()
      .encode(JSON.stringify({ ok: false, error: "no GPU" })));
    const e = await engine(env, http);
    const r = await e.render(timeline(), { base: "/", work:
      path.join(dir, "w3"), mode: "final" });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).toContain("no GPU");
    expect(seen.calls.at(-1)).toBe("DELETE /v2/pods/pod1");
  });

  it("gives up at the time limit and still ends the pod", async () => {
    const env = await fakeEnv();
    const { seen, http } = rig(env, false);
    const e = await engine(env, http, { maxMinutes: 3 });
    const r = await e.render(timeline(), { base: "/", work:
      path.join(dir, "w4"), mode: "final" });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).toContain("time limit");
    expect(seen.calls.at(-1)).toBe("DELETE /v2/pods/pod1");
  });

  it("tries the next card when one has no room", async () => {
    const env = await fakeEnv();
    const asked: string[] = [];
    const http = seam(env, async (r) => {
      if (r.method !== "POST") return Response.json({});
      const b = await r.json();
      asked.push(b.gpu.id);
      if (asked.length < 3) return new Response("no room", { status: 500 });
      await finishPod(env, b.env.JOB_URL);
      return Response.json({ id: "pod1", cost: 0.3, gpu: b.gpu });
    });
    const e = await engine(env, http);
    const r = await e.render(timeline(), { base: "/", work:
      path.join(dir, "w6"), mode: "final" });
    expect(r.ok).toBe(true);
    expect(asked.length).toBe(3);
  });

  it("refuses a missing source before any pod starts", async () => {
    const env = await fakeEnv();
    const { seen, http } = rig(env, true);
    const e = await engine(env, http);
    const t = timeline();
    t.sources[0]!.path = "/nowhere/x.mp4";
    const r = await e.render(t, { base: "/", work: path.join(dir, "w5"),
      mode: "final" });
    expect(r.ok).toBe(false);
    expect(seen.calls).toEqual([]);
  });
});

// kept by what is rendered, not by any words: two at once are one pod
describe("the remote Blender engine, two runs at once", () => {
  it("starts one pod; the other is told it is under way", async () => {
    const env = await fakeEnv();
    const { seen, http } = rig(env, true);
    // the first pod's start is held until the second run has its answer
    let posted = () => {}, go = () => {};
    const started = new Promise<void>((r) => { posted = r; });
    const gate = new Promise<void>((r) => { go = r; });
    const held: typeof fetch = async (a, b) => {
      const r = new Request(a, b);
      if (r.method === "POST" && r.url.endsWith("/v2/pods")) {
        posted();
        await gate;
      }
      return http(r);
    };
    const jobs = fs.mkdtempSync(path.join(dir, "paid-"));
    const run = async (work: string) => (await engine(env, held, { jobs }))
      .render(timeline(), { base: "/", work: path.join(dir, work),
        mode: "final" });
    const first = run("t1");
    await started;
    const second = await run("t2");
    go();
    expect(second.ok).toBe(false);
    expect((await first).ok).toBe(true);
    expect(seen.calls.filter((c) => c === "POST /v2/pods"))
      .toHaveLength(1);
  });
});

describe("the remote Blender engine pays once for one content", () => {
  const pods = (seen: Seen) =>
    seen.calls.filter((c) => c === "POST /v2/pods").length;

  it("answers a repeat from the film kept in its work folder",
    async () => {
      const env = await fakeEnv();
      const { seen, http } = rig(env, true);
      const jobs = fs.mkdtempSync(path.join(dir, "paid-"));
      const work = path.join(dir, "again");
      const run = async (t: ReturnType<typeof timeline>) =>
        (await engine(env, http, { jobs })).render(t,
          { base: "/", work, mode: "final" });
      const first: any = await run(timeline());
      // a caller may change the film it was given: the kept one is served
      fs.writeFileSync(first.file, "changed by the caller");
      const second: any = await run(timeline());
      expect(second.ok).toBe(true);
      expect(second.measures.sha256).toBe(first.measures.sha256);
      expect(second.report.remote.costUsd).toBe(0);
      expect(pods(seen)).toBe(1);
      const other = timeline();
      other.canvas.width = 640;
      await run(other);
      expect(pods(seen)).toBe(2);
    });
});

describe("a film kept before its record is let go", () => {
  const pods = (seen: Seen) =>
    seen.calls.filter((c) => c === "POST /v2/pods").length;
  const rigged = async (work: string) => {
    const env = await fakeEnv();
    const { seen, http } = rig(env, true);
    const jobs = fs.mkdtempSync(path.join(dir, "paid-"));
    const run = async (width = 320, extra = {}) => {
      const t = timeline();
      t.canvas.width = width;
      const e = await engine(env, http, { jobs, ...extra });
      return e.render(t, { base: "/", work: path.join(dir, work),
        mode: "final" });
    };
    return { seen, run };
  };

  it("dies while the film is copied: no second pod", async () => {
    for (const [work, op] of [["die1", "copyFileSync"],
      ["die2", "renameSync"]] as const) {
      const { seen, run } = await rigged(work);
      const spy = vi.spyOn(fs, op).mockImplementationOnce(() => {
        throw new Error("the run dies here");
      });
      await run().catch(() => null);
      spy.mockRestore();
      expect((await run()).ok).toBe(true);
      expect(pods(seen)).toBe(1);
    }
  });

  it("asks a new renderer image anew, and keeps every content", async () => {
    const { seen, run } = await rigged("many");
    await run(320);
    await run(640);
    expect((await run(320)).ok).toBe(true);
    expect(pods(seen)).toBe(2);
    await run(320, { image: "example.com/renderer:next" });
    expect(pods(seen)).toBe(3);
  });
});
