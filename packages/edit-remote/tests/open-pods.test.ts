// A hung call gives up, a killed run's pod is found and ended at the
// next start, a lost result is collected rather than bought again, and
// staged media is deleted. RunPod is scripted.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { readUsage, withUsage } from "../../../tools/lib/usage.mjs";
import { readTimeline } from "../../edit/src/timeline";
import { gateway } from "../src/gateway";
import { remoteBlenderEngine } from "../src/remote";
import { reapPods } from "../src/open-pods";
import { startPod, terminatePod } from "../src/runpod";
import { BASE, TOKEN, fakeEnv, seam, type Env } from "./support/fake";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "open-pods-"));
const src = path.join(dir, "a.mp4");
beforeAll(() => {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "testsrc=s=320x180:r=30:d=2", "-f", "lavfi", "-i", "sine=d=2",
    "-shortest", "-pix_fmt", "yuv420p", src]);
});

function timeline() {
  const r = readTimeline({ canvas: { width: 320, height: 180, fps: 30 },
    sources: [{ id: "a", path: src }], tracks: [{ id: "v1", kind:
      "video", items: [{ id: "c1", source: "a", in: 0, out: 1 }] }] });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

const keyOf = (u: string) => decodeURIComponent(new URL(u).pathname
  .slice(3));
const hung = () => new Promise<Response>(() => {});

async function deletable() {
  const env = await fakeEnv();
  Object.assign(env.BUCKET, { delete: async (k: string) => {
    env.BUCKET.m.delete(k);
  } });
  return env;
}

async function finish(env: Env, jobUrl: string) {
  const m = JSON.parse(new TextDecoder().decode(
    env.BUCKET.m.get(keyOf(jobUrl))));
  const set = (u: string, d: Uint8Array) => env.BUCKET.m.set(keyOf(u), d);
  set(m.outputs.film, fs.readFileSync(src));
  set(m.outputs.report, new TextEncoder().encode("{}"));
  set(m.outputs.status, new TextEncoder().encode('{"ok":true}'));
}

const engine = (http: typeof fetch, jobs: string, more = {}) => {
  let t = 0;
  return remoteBlenderEngine({ http, jobs, gateway: gateway({ base: BASE,
    token: TOKEN, http }), now: () => t,
  sleep: async (ms) => { t += ms; }, pollMs: 60000, ...more });
};
const run = (e: ReturnType<typeof engine>, w: string) => e.render(
  timeline(), { base: "/", work: path.join(dir, w), mode: "final" });
const records = (jobs: string) => fs.existsSync(jobs)
  ? fs.readdirSync(jobs).filter((n) => n.endsWith(".json")) : [];

describe("a call that never answers", () => {
  it("is given up on: start, end and every gateway call", async () => {
    await expect(startPod({ image: "i", name: "mf-h", env: {},
      http: hung as typeof fetch, sleep: async () => {}, requestMs: 20 }))
      .rejects.toThrow(/timed out/);
    await expect(terminatePod("p", "http://x", hung as typeof fetch,
      async () => {}, 20)).rejects.toThrow(/timed out/);
    const gw = gateway({ base: BASE, token: TOKEN, signMs: 20,
      http: hung as typeof fetch });
    await expect(gw.get("a/b")).rejects.toThrow(/timed out/);
  });
});

describe("a pod a killed run left", () => {
  it("past its time limit is ended at the next start", async () => {
    const env = await deletable();
    const jobs = path.join(dir, "jobs-killed");
    fs.mkdirSync(jobs, { recursive: true });
    env.BUCKET.m.set("jobs/old/in/0-a.mp4", new Uint8Array([1]));
    fs.writeFileSync(path.join(jobs, "abc.json"), JSON.stringify({
      kind: "edit-pod", id: "old", name: "mf-old", pid: 2 ** 22 + 5, at: 1,
      media: { in: ["jobs/old/in/0-a.mp4"], out: [] } }));
    const calls: string[] = [];
    const http = seam(env, async (r) => {
      calls.push(`${r.method} ${new URL(r.url).pathname}`);
      if (r.method === "GET") return Response.json({ pods: [{ id: "left",
        name: "mf-old" }] });
      if (r.method === "DELETE") return Response.json({});
      const b = await r.json();
      await finish(env, b.env.JOB_URL);
      return Response.json({ id: "new", cost: 0.3, gpu: b.gpu });
    });
    const r = await run(engine(http, jobs), "w-killed");
    expect(r.ok).toBe(true);
    expect(calls.slice(0, 2)).toEqual(["GET /v2/pods",
      "DELETE /v2/pods/left"]);
    expect(env.BUCKET.m.has("jobs/old/in/0-a.mp4")).toBe(false);
    expect(records(jobs)).toEqual([]);
  }, 120_000);
});

describe("a result that was not collected", () => {
  it("is fetched next time, with no second pod", async () => {
    const env = await deletable();
    const jobs = path.join(dir, "jobs-lost");
    let pods = 0, down = true;
    const inner = seam(env, async (r) => {
      if (r.method !== "POST") return Response.json({});
      pods++;
      const b = await r.json();
      await finish(env, b.env.JOB_URL);
      return Response.json({ id: "pod1", cost: 0.3, gpu: b.gpu });
    });
    const http = (async (u: any, i?: RequestInit) => {
      const url = String(u instanceof Request ? u.url : u);
      if (down && url.includes("/o/") && url.includes("film.mp4")
        && (i?.method ?? "GET") === "GET") {
        return new Response("", { status: 500 });
      }
      return inner(u, i);
    }) as typeof fetch;
    await expect(run(engine(http, jobs), "w-lost")).rejects.toThrow();
    expect(records(jobs)).toHaveLength(1);
    down = false;
    const r: any = await run(engine(http, jobs), "w-lost2");
    expect(r.ok).toBe(true);
    expect(pods).toBe(1);
    expect(r.report.remote.collected).toBe(true);
    expect(records(jobs)).toEqual([]);
    expect([...env.BUCKET.m.keys()]).toEqual([]);
  }, 120_000);
});

describe("a pod that failed", () => {
  it("deletes what was staged and books its cost and reason", async () => {
    const env = await deletable();
    const jobDirAt = path.join(dir, "usage");
    const http = seam(env, async (r) => {
      if (r.method !== "POST") return Response.json({});
      const m = JSON.parse(new TextDecoder().decode(env.BUCKET.m.get(
        keyOf((await r.json()).env.JOB_URL))));
      env.BUCKET.m.set(keyOf(m.outputs.status), new TextEncoder().encode(
        '{"ok":false,"error":"no GPU"}'));
      return Response.json({ id: "pod-f", cost: 3600, gpu: { id: "x" } });
    });
    fs.mkdirSync(jobDirAt, { recursive: true });
    // the line the gateway files when the pod is started
    fs.writeFileSync(path.join(jobDirAt, "usage.jsonl"), `${JSON.stringify({
      callId: "c1", requestId: "pod-f", provider: "runpod", outcome: "ok",
      status: 200, costUsd: "unknown", estimateUsd: 0 })}\n`);
    let clock = 0;
    await withUsage({ job: "INT-pods", step: "edit", dir: jobDirAt },
      () => run(engine(http, path.join(dir, "jobs-f"),
        { now: () => (clock += 30_000) }), "w-f"));
    expect([...env.BUCKET.m.keys()]).toEqual([]);
    const [line, ...rest] = readUsage(jobDirAt) as any[];
    expect(rest).toEqual([]);
    expect(line.outcome).toBe("error");
    expect(line.reason).toContain("no GPU");
    expect(line.costUsd).toBeGreaterThan(0);
  }, 120_000);
});

describe("the gateway's delete", () => {
  it("removes only for the holder of the token", async () => {
    const env = await deletable();
    env.BUCKET.m.set("a/b", new Uint8Array([1]));
    const http = seam(env, async () => Response.json({}));
    const ask = (token: string, key: string) => http(`${BASE}/delete`, {
      method: "POST", headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify({ key }) });
    expect((await ask("wrong", "a/b")).status).toBe(401);
    expect((await ask(TOKEN, "../b")).status).toBe(400);
    expect(env.BUCKET.m.has("a/b")).toBe(true);
    expect((await ask(TOKEN, "a/b")).status).toBe(200);
    expect(env.BUCKET.m.has("a/b")).toBe(false);
  });
});

describe("a run killed while its media was still going up", () => {
  it("has that media deleted at the next start", async () => {
    const env = await deletable();
    const jobs = path.join(dir, "jobs-mid");
    const inner = seam(env, async () => Response.json({ pods: [] }));
    // the second upload never returns, as if the run died there
    let signs = 0, seen: any;
    const stuck = (async (u: any, i?: RequestInit) => {
      const url = String(u instanceof Request ? u.url : u);
      if (url.endsWith("/sign") && ++signs === 3) {
        seen = records(jobs).map((n) => JSON.parse(fs.readFileSync(
          path.join(jobs, n), "utf8")));
        throw new Error("stopped here");
      }
      return inner(u, i);
    }) as typeof fetch;
    await run(engine(stuck, jobs), "w-mid").catch(() => undefined);
    const media = `jobs/${seen[0].id}/in/0-a.mp4`;
    expect(seen[0].media.in).toContain(media);
    // the next start: the record as the killed run left it, long ago
    fs.writeFileSync(path.join(jobs, "dead.json"),
      JSON.stringify({ ...seen[0], startedAt: 1 }));
    env.BUCKET.m.set(media, new Uint8Array([1]));
    await reapPods({ jobs, http: inner, gateway: gateway({ base: BASE,
      token: TOKEN, http: inner }) });
    expect(env.BUCKET.m.has(media)).toBe(false);
    expect(records(jobs)).toEqual([]);
  }, 120_000);
});

describe("a young pod a killed run left", () => {
  it("is waited for and collected, with no second purchase", async () => {
    const env = await deletable();
    const jobs = path.join(dir, "jobs-young");
    let posts = 0, ends = 0, jobUrl = "";
    let manifest: Uint8Array = new Uint8Array();
    let kept: [string, string] | null = null, dead = true;
    let gone = false, reads = 0;
    const inner = seam(env, async (r) => {
      if (r.method === "DELETE") {
        ends++; gone = !dead; return Response.json({});
      }
      if (r.method === "GET") {
        return Response.json({ pods: [{ id: "p1", name: kept![1] }] });
      }
      posts++;
      jobUrl = (await r.json()).env.JOB_URL;
      manifest = env.BUCKET.m.get(keyOf(jobUrl))!;
      return Response.json({ id: "p1", cost: 0.3, gpu: { id: "x" } });
    });
    const http = (async (u: any, i?: RequestInit) => {
      const url = String(u instanceof Request ? u.url : u);
      if (dead && url.includes("status.json")) {
        const f = records(jobs)[0]!;
        const text = fs.readFileSync(path.join(jobs, f), "utf8");
        kept = [f, JSON.parse(text).name];
        fs.writeFileSync(path.join(dir, "young.json"), text);
        throw new Error("killed here");
      }
      // the render finishes a while later, unless its pod was ended
      if (!dead && !gone && url.includes("status.json") && ++reads === 4) {
        env.BUCKET.m.set(keyOf(jobUrl), manifest);
        await finish(env, jobUrl);
      }
      return inner(u, i);
    }) as typeof fetch;
    await run(engine(http, jobs), "w-y1").catch(() => undefined);
    // what a killed process leaves: its record, and its pod running
    fs.copyFileSync(path.join(dir, "young.json"), path.join(jobs, kept![0]));
    dead = false;
    const before = ends;
    const r: any = await run(engine(http, jobs), "w-y2");
    expect(r.ok).toBe(true);
    expect(posts).toBe(1);
    expect(ends).toBe(before + 1);
  }, 120_000);
});

describe("a pod that would not end", () => {
  it("is never joined by a second one for the same work", async () => {
    const env = await deletable();
    const jobs = path.join(dir, "jobs-stuck");
    let posts = 0, name = "";
    const http = seam(env, async (r) => {
      if (r.method === "DELETE") return new Response("", { status: 500 });
      if (r.method === "GET") {
        return Response.json({ pods: [{ id: "p1", name }] });
      }
      posts++;
      const b = await r.json();
      name = b.name;
      const m = JSON.parse(new TextDecoder().decode(env.BUCKET.m.get(
        keyOf(b.env.JOB_URL))));
      env.BUCKET.m.set(keyOf(m.outputs.status), new TextEncoder().encode(
        '{"ok":false,"error":"no GPU"}'));
      return Response.json({ id: "p1", cost: 0.3, gpu: b.gpu });
    });
    await run(engine(http, jobs), "w-s1");
    const again: any = await run(engine(http, jobs), "w-s2");
    expect(again.ok).toBe(false);
    expect(JSON.stringify(again)).toContain("no second one");
    expect(posts).toBe(1);
  }, 120_000);
});
