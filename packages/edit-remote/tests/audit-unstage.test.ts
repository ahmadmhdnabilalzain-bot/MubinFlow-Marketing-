// The client media a render job put on the gateway is removed when the
// job is finished, and nothing else is. RunPod is scripted.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { readTimeline } from "../../edit/src/timeline";
import { gateway } from "../src/gateway";
import { remoteBlenderEngine } from "../src/remote";
import { BASE, TOKEN, fakeEnv, seam, type Env } from "./support/fake";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "audit-unstage-"));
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
type Then = "works" | "fails" | "film-missing" | "stays";

/** One render; the pod does what `then` says. */
async function render(env: Env, then: Then) {
  env.BUCKET.m.set("jobs/other/in/theirs.mp4", new Uint8Array([1]));
  const pods = async (r: Request) => {
    if (r.method === "DELETE") return new Response("{}",
      { status: then === "stays" ? 500 : 200 });
    const b = await r.json();
    const key = keyOf(b.env.JOB_URL);
    const m = JSON.parse(new TextDecoder().decode(env.BUCKET.m.get(key)));
    const set = (u: string, d: Uint8Array) => env.BUCKET.m.set(keyOf(u), d);
    if (then === "works" || then === "stays") {
      set(m.outputs.film, fs.readFileSync(src));
      set(m.outputs.report, new TextEncoder().encode("{}"));
    }
    set(m.outputs.status, new TextEncoder().encode(JSON.stringify(
      then === "fails" ? { ok: false, error: "no GPU" } : { ok: true })));
    return Response.json({ id: "pod1", cost: 0.3, gpu: b.gpu });
  };
  const http = seam(env, pods);
  let t = 0;
  const e = remoteBlenderEngine({ http, jobId: () => "job1",
    gateway: gateway({ base: BASE, token: TOKEN, http }),
    now: () => t, sleep: async (ms) => { t += ms; }, pollMs: 60000 });
  return e.render(timeline(), { base: "/", work:
    path.join(dir, then), mode: "final" }) as Promise<any>;
}

/** The job's keys under `part` that still hold anything. */
const held = (env: Env, part: string) => [...env.BUCKET.m]
  .filter(([k, v]) => k.startsWith(`jobs/job1/${part}`) && v.length > 0)
  .map(([k]) => k);

describe("what a render job leaves on the gateway", () => {
  it.each(["works", "fails"] as const)("removes its media when the job "
    + "%s", async (then) => {
    const env = await fakeEnv();
    const r = await render(env, then);
    expect(r.ok).toBe(then === "works");
    expect(held(env, "in/")).toEqual([]);
    expect(held(env, "out/film")).toEqual([]);
    expect(env.BUCKET.m.has("jobs/other/in/theirs.mp4")).toBe(true);
  }, 120_000);

  it("keeps a paid result that was not collected", async () => {
    const env = await fakeEnv();
    await expect(render(env, "film-missing")).rejects.toThrow(/missing/);
    expect(held(env, "in/")).toEqual([]);
    expect(held(env, "out/")).toContain("jobs/job1/out/status.json");
  }, 120_000);

  it("keeps what a pod that did not end may still read", async () => {
    const env = await fakeEnv();
    const r = await render(env, "stays");
    expect(r.ok).toBe(true);
    expect(held(env, "in/")).toHaveLength(1);
  }, 120_000);

  it("says so when the gateway will not remove", async () => {
    const env = await fakeEnv();
    const put = env.BUCKET.put;
    env.BUCKET.put = async (k, body) => {
      const b = new Uint8Array(await new Response(body as BodyInit)
        .arrayBuffer());
      if (b.length === 0) throw new Error("locked");
      return put(k, b);
    };
    const r = await render(env, "works");
    expect(r.ok).toBe(true);
    expect(r.report.remote.leftStaged).toContain("jobs/job1/in/0-a.mp4");
  }, 120_000);
});
