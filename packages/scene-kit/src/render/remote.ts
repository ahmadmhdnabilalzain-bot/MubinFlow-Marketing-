// Runs the scene's Blender passes on the GPU studio (Runpod endpoint,
// `engines/gpu-studio`, job kind "blender") for agents with no local
// Blender. Same files and manifest as `renderScene`. The key and the
// endpoint are the host's; the polling follows the studio's other
// clients (`studio/three-d/src/blender-runpod.ts`).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bookEnd, gatedFetch } from "../../../../tools/lib/usage.mjs";
import {
  claim, heldUnknown, inProgress, jobKey, mayHaveBeenTaken, paidJobsDir,
  scope, unknownWords, type Claim,
} from "../../../../tools/lib/paid-jobs.mjs";
import { limitedFetch } from "../../../../tools/lib/within.mjs";
import { compileScene, type RenderJob } from "./job";
import type { Manifest, RenderOutput } from "./runner";
import type { SceneSpec } from "./spec";

const BASE = "https://api.runpod.ai/v2";
const END = ["COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"];
/** Where the studio image keeps these scripts (Dockerfile COPY). */
export const REMOTE_SCRIPT = "scene-kit/render_scene.py";

export interface StudioDeps {
  endpointId: string;
  key: string;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  /** Most milliseconds to wait for the job; 900,000 if unset. */
  maxWaitMs?: number;
  /** Most milliseconds for one call; 120,000 if unset. */
  requestMs?: number;
  /** Where open jobs are recorded; the home folder if unset and no
   * `fetch` is given. */
  jobs?: string;
  /** Whose scene it is: one client never collects another's. */
  client?: string;
}

interface Out { name: string; kind: string; text?: string;
  data_b64?: string; uploaded?: boolean }
interface Status { status?: string; error?: string;
  output?: { ok?: boolean; error?: string; files?: Out[] } }

async function call(d: StudioDeps, method: string, url: string,
  body?: object): Promise<any> {
  const f = limitedFetch(d.fetch ?? gatedFetch, d.requestMs ?? 120_000,
    "runpod");
  const res = await f(url, { method, headers: {
    authorization: `Bearer ${d.key}`, "content-type": "application/json" },
  ...(body ? { body: JSON.stringify(body) } : {}) });
  const text = await res.text();
  if (res.status === 401 || res.status === 403) {
    throw new Error("runpod did not accept the key");
  }
  if (!res.ok) throw new Error(`runpod HTTP ${res.status}`);
  return JSON.parse(text);
}

async function finished(d: StudioDeps, id: string): Promise<Status> {
  const sleep = d.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const base = `${BASE}/${d.endpointId}`;
  let spent = 0, gap = 1000, failed = 0;
  for (;;) {
    let s: Status = {};
    try {
      s = await call(d, "GET", `${base}/status/${id}`);
      failed = 0;
    } catch (e) {
      // the job runs on and is paid: a dropped read is read again
      if (/HTTP 404|accept the key/.test((e as Error).message)
        || ++failed >= 5) throw e;
    }
    if (s.status && END.includes(s.status)) return s;
    if (spent >= (d.maxWaitMs ?? 900_000)) {
      await call(d, "POST", `${base}/cancel/${id}`).catch(() => undefined);
      throw new Error(`runpod job ${id} did not finish in time and was `
        + "cancelled; the time it ran may be charged");
    }
    await sleep(gap); spent += gap; gap = Math.min(gap * 2, 15_000);
  }
}

/** Refuses what a job file cannot carry to the studio. */
export function remoteRefusal(spec: SceneSpec): string | undefined {
  if (spec.objects.some((o) => o.model)) return "a model file cannot go "
    + "to the GPU studio: it takes text files only; use product shapes";
  const bg = spec.background;
  if (bg && typeof bg === "object" && "hdri" in bg) return "an hdri "
    + "background is a local file and cannot go to the GPU studio";
  return undefined;
}

/** The studio job: the scene as job.json, the scripts from the image. */
export function sceneJob(job: RenderJob) {
  return { kind: "blender", script: REMOTE_SCRIPT,
    args: ["render", "{work}/job.json", "{work}/out"],
    files: { "job.json": JSON.stringify(job) }, collect: "out" };
}

/** The end of the job for this scene: one already sent is read, not
 * sent again, unless the provider no longer has it. */
async function end(d: StudioDeps, input: object, open: Claim):
Promise<{ id: string; s: Status }> {
  const had = open.rec?.id;
  if (had) {
    try { return { id: had, s: await finished(d, had) }; } catch (e) {
      if (!/HTTP 404/.test((e as Error).message)) throw e;
    }
  }
  let sub;
  // noted before it is sent: a run killed now does not buy it again
  open.put({ unknown: true });
  try {
    sub = await call(d, "POST", `${BASE}/${d.endpointId}/run`, { input,
      policy: { executionTimeout: d.maxWaitMs ?? 900_000,
        ttl: 1_800_000 } });
  } catch (e) {
    if (!mayHaveBeenTaken(e)) open.drop();
    throw e;
  }
  const id = String(sub.id);
  open.put({ id, keepMs: 2 * 3_600_000 });
  return { id, s: await finished(d, id) };
}

/** The whole path on the GPU studio: spec in, files and manifest out. */
export async function renderSceneRemote(spec: SceneSpec, outDir: string,
  d: StudioDeps): Promise<RenderOutput> {
  const refused = remoteRefusal(spec);
  if (refused) throw new Error(refused);
  const job = compileScene(spec);
  const jobs = d.jobs ?? (d.fetch ? undefined : paidJobsDir());
  const input = sceneJob(job);
  const key = jobs ? jobKey("scene", scope(d.client), d.endpointId, input)
    : "";
  const open = claim(jobs, key);
  if (open.busy) throw new Error(inProgress("this scene"));
  try {
    if (heldUnknown(open.rec)) throw new Error(unknownWords(jobs!, key));
    const { id, s } = await end(d, input, open);
    if (s.status !== "COMPLETED" || !s.output?.ok) {
      const why = `runpod blender ${id} ended ${s.status}: ${
        String(s.output?.error ?? s.error ?? "no reason given")
          .slice(0, 400)}`;
      open.drop();
      bookEnd(id, { ok: false, reason: why });
      throw new Error(why);
    }
    const out = written(s, job, outDir);
    open.drop();
    return out;
  } finally {
    open.done();
  }
}

/** The files of a finished job, written, and its manifest. */
function written(s: Status, job: RenderJob, outDir: string): RenderOutput {
  mkdirSync(outDir, { recursive: true });
  for (const f of s.output?.files ?? []) writeOut(outDir, f);
  const manifest = JSON.parse(readText(s.output?.files ?? [],
    "manifest.json")) as Manifest;
  return { job, manifest, dir: outDir };
}

function bytes(f: Out): Buffer {
  if (f.uploaded) throw new Error(`${f.name} was uploaded, not returned`);
  return f.text !== undefined ? Buffer.from(f.text, "utf8")
    : Buffer.from(f.data_b64 ?? "", "base64");
}

function writeOut(dir: string, f: Out): void {
  writeFileSync(path.join(dir, path.basename(f.name)), bytes(f));
}

function readText(files: Out[], name: string): string {
  const f = files.find((x) => x.name === name);
  if (!f) throw new Error(`the studio returned no ${name}`);
  return bytes(f).toString("utf8");
}
