// The Blender shot renderer on our RunPod Serverless worker
// (`engines/gpu-studio`, job kind "blender"). It runs the same
// `engines/blender/render_shot.py` as `blender.ts`, one frame a job so
// that each answer stays under RunPod's 10 MB /run limit (RunPod docs,
// serverless/workers/handler-functions, "Payload limits"). A pour is
// still simulated here, in Rapier, and Blender draws the result. The
// key and the endpoint id are the host's: nothing here reads them from
// the environment, and `guard` is the host's money check, asked once
// before any job is sent.
import { mkdirSync, writeFileSync } from "node:fs";
import { gatedFetch } from "../../../../tools/lib/usage.mjs";
import { compileShot } from "./compile";
import { ModelRefused, modelOverLimit, type ModelFacts,
  type ModelResult } from "./glb";
import { framePath, type RenderOptions, type RenderResult,
  type ShotRenderer } from "./renderer";
import type { ShotInput } from "./schema";
import { simulateRapier } from "./sim-rapier";
import { validateShot } from "./validate";

const BASE = "https://api.runpod.ai/v2";
const END = ["COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"];

export type RunpodShotDeps = {
  endpointId: string;
  key: string;
  /** The platform's fetch if unset; a test passes a stand-in. */
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  /** The host's money check for `frames` frames: words to refuse the
   * render, or undefined to go ahead. Without it nothing is sent. */
  guard: (frames: number, samples?: number) => string | undefined;
  /** Most milliseconds to wait for one frame; 900,000 if unset. */
  maxWaitMs?: number;
  /** Most milliseconds for one call; 60,000 if unset. */
  requestMs?: number;
};

type Out = { name: string; kind: string; text?: string; data_b64?: string };
type Status = { status?: string; output?: { ok?: boolean; error?: string;
  files?: Out[] }; error?: string };

/** One call with a time limit, the reading of the answer included. */
export async function runpodCall(d: RunpodShotDeps, method: string,
  url: string, body?: object): Promise<any> {
  const f = d.fetch ?? gatedFetch;
  const ms = d.requestMs ?? 60_000;
  const signal = AbortSignal.timeout(ms);
  let res: Response, text: string;
  try {
    res = await f(url, { method, signal, headers: {
      authorization: `Bearer ${d.key}`,
      "content-type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}) });
    text = await res.text();
  } catch (e) {
    if (!signal.aborted) throw e;
    throw new Error(`runpod gave no answer within ${ms} ms; a job sent `
      + "may still run and be charged");
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error("runpod did not accept the key");
  }
  if (!res.ok) throw new Error(`runpod HTTP ${res.status}`);
  return JSON.parse(text);
}

const MAX_FAILED_READS = 5;

async function finished(d: RunpodShotDeps, id: string): Promise<Status> {
  const sleep = d.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const base = `${BASE}/${d.endpointId}`;
  const cancel = () => runpodCall(d, "POST", `${base}/cancel/${id}`)
    .catch(() => undefined);
  let spent = 0, gap = 1000, failed = 0;
  for (;;) {
    let s: Status = {};
    try {
      s = await runpodCall(d, "GET", `${base}/status/${id}`);
      failed = 0;
    } catch (e) {
      // The job runs on (and is charged) while a read fails: ask again,
      // and stop it rather than leave it behind.
      if (++failed >= MAX_FAILED_READS) { await cancel(); throw e; }
    }
    if (s.status && END.includes(s.status)) return s;
    if (spent >= (d.maxWaitMs ?? 900_000)) {
      await cancel();
      throw new Error(`runpod job ${id} did not finish in time and was `
        + "cancelled; the time it ran may be charged");
    }
    await sleep(gap); spent += gap; gap = Math.min(gap * 2, 15_000);
  }
}

/** The worker job for one frame. `{work}` is the worker's folder. */
export function frameJob(job: object, n: number, samples?: number,
  tracks?: unknown) {
  const args = ["{work}/job.json", "{work}/out", "--frames", `${n}:${n}`,
    "--step", "1"];
  if (samples) args.push("--samples", String(samples));
  const files: Record<string, string> = { "job.json": JSON.stringify(
    { ...job, textureDir: "." }) };
  if (tracks) {
    files["tracks-in.json"] = JSON.stringify(tracks);
    args.push("--tracks", "{work}/tracks-in.json");
  }
  return { kind: "blender", script: "three-d/render_shot.py", args, files,
    collect: "out" };
}

/** The worker job for the model: one GLB of the compiled shot. */
export function modelJob(job: object) {
  return { kind: "blender", script: "three-d/export_glb.py",
    args: ["{work}/job.json", "{work}/out"],
    files: { "job.json": JSON.stringify({ ...job, textureDir: "." }) },
    collect: "out" };
}

async function submit(d: RunpodShotDeps, input: object): Promise<Out[]> {
  const base = `${BASE}/${d.endpointId}`;
  const sub = await runpodCall(d, "POST", `${base}/run`, { input, policy: {
    executionTimeout: 900_000, ttl: 1_800_000 } });
  const s = await finished(d, String(sub.id));
  if (s.status !== "COMPLETED" || !s.output?.ok) {
    throw new Error(`runpod blender ${sub.id} ended ${s.status}: ${
      String(s.output?.error ?? s.error ?? "no reason given")
        .slice(0, 400)}`);
  }
  return s.output.files ?? [];
}

/** Sends the model job, checks the facts, and writes both files only
 * when they are inside the limits. */
async function oneModel(d: RunpodShotDeps, input: object,
  outDir: string): Promise<ModelResult> {
  const by = new Map((await submit(d, input)).map((f) => [f.name, f]));
  const glb = by.get("model.glb"), json = by.get("model.json");
  if (!glb?.data_b64 || !json) {
    throw new ModelRefused("the worker returned no model file");
  }
  const raw = json.text ?? (json.data_b64
    ? Buffer.from(json.data_b64, "base64").toString("utf8") : "null");
  const facts = JSON.parse(raw) as ModelFacts | null;
  if (!facts) throw new ModelRefused("the worker returned no model facts");
  const over = modelOverLimit(facts);
  if (over) throw new ModelRefused(over);
  const file = `${outDir}/model.glb`, factsFile = `${outDir}/model.json`;
  writeFileSync(file, Buffer.from(glb.data_b64, "base64"));
  writeFileSync(factsFile, JSON.stringify(facts));
  return { file, factsFile, facts };
}

async function oneFrame(d: RunpodShotDeps, input: object, n: number,
  outDir: string) {
  const by = new Map((await submit(d, input)).map((f) => [f.name, f]));
  const png = by.get(`frame_${String(n).padStart(4, "0")}.png`);
  if (!png?.data_b64) throw new Error("the worker returned no frame");
  const file = framePath(outDir, n);
  writeFileSync(file, Buffer.from(png.data_b64, "base64"));
  const timing = JSON.parse(by.get("timing.json")?.text ?? "{}");
  const tracks = JSON.parse(by.get("trajectory.json")?.text ?? "null");
  return { file, seconds: Number(timing.frames?.[0]?.[1] ?? 0), tracks,
    sim: Number(timing.simSeconds ?? 0) };
}

export function runpodBlenderRenderer(d: RunpodShotDeps): ShotRenderer {
  return {
    name: "blender",
    async available() {
      return d.endpointId && d.key ? { ok: true } : { ok: false,
        reason: "the RunPod studio endpoint or key is not set" };
    },
    async model(input: ShotInput, outDir: string): Promise<ModelResult> {
      const c = compileShot(validateShot(input));
      // A model job is one GPU job: priced as one frame.
      const refused = d.guard(1, (input as any).render?.samples);
      if (refused) throw new Error(refused);
      mkdirSync(outDir, { recursive: true });
      return oneModel(d, modelJob(c), outDir);
    },
    async render(input: ShotInput, o: RenderOptions): Promise<RenderResult> {
      const shot = validateShot(input);
      const c = compileShot(shot);
      const from = o.from ?? 1, to = o.to ?? c.frames, step = o.step ?? 1;
      const frames: number[] = [];
      for (let n = from; n <= to; n += step) frames.push(n);
      const refused = d.guard(frames.length,
        o.samples ?? (shot as any).render?.samples);
      if (refused) throw new Error(refused);
      mkdirSync(o.outDir, { recursive: true });
      const t0 = Date.now();
      const poured = c.instances.some((i) => i.spawn !== undefined);
      let tracks = o.tracks ?? (poured ? await simulateRapier(c)
        : undefined);
      const res: RenderResult = { engine: "blender", files: [],
        secondsTotal: 0, secondsPerFrame: [], tracks: undefined as never,
        simSeconds: 0 };
      for (const n of frames) {
        const r = await oneFrame(d, frameJob(c, n, o.samples, tracks), n,
          o.outDir);
        res.files.push(r.file); res.secondsPerFrame.push(r.seconds);
        tracks = tracks ?? r.tracks; res.simSeconds = r.sim;
      }
      res.tracks = tracks as never;
      res.secondsTotal = (Date.now() - t0) / 1000;
      return res;
    },
  };
}
