// A rented machine that will not end: the set-up of remote.test.ts,
// with RunPod refusing every DELETE.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { readTimeline } from "../../edit/src/timeline";
import { gateway } from "../src/gateway";
import { remoteBlenderEngine } from "../src/remote";
import { BASE, TOKEN, fakeEnv, seam, type Env } from "./support/fake";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "audit-pod-"));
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

type Seen = { calls: string[]; headers: string[]; body?: any };

/** RunPod scripted; a pod that `works` writes the runner's results. */
function rig(env: Env, works: boolean) {
  const seen: Seen = { calls: [], headers: [] };
  const pods = async (r: Request) => {
    seen.calls.push(`${r.method} ${new URL(r.url).pathname}`);
    seen.headers.push([...r.headers.keys()].join(","));
    if (r.method === "POST") {
      seen.body = await r.json();
      if (works) await finishPod(env, seen.body.env.JOB_URL);
      return Response.json({ id: "pod1", cost: 0.36,
        gpu: { id: seen.body.gpu.id } });
    }
    return new Response("no", { status: 500 });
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

describe("a render whose pod will not end", () => {
  it("keeps the film and names the pod", async () => {
    const env = await fakeEnv();
    const { http } = rig(env, true);
    const e = await engine(env, http);
    const r: any = await e.render(timeline(), { base: "/", work:
      path.join(dir, "out"), mode: "final" });
    expect(r.ok).toBe(true);
    expect(r.report.remote.notEnded).toContain("pod1");
  }, 120_000);
});
