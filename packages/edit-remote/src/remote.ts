// The Blender engine on a rented machine: the film's job file and
// media go to the file gateway, a RunPod pod renders it, the result
// comes back, and the pod is ended. It wraps the suite's own job
// builder; packages/edit is not changed.
import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { buildJob, DEFAULT_EXPORT, type ExportSettings, type LayerFile }
  from "../../edit/src/blender-job";
import { blenderChange } from "../../edit/src/blender-change";
import { totalFrames } from "../../edit/src/layout";
import { checkRanges, sources, type EngineTag, type Refused,
  type Rendered, type RenderOptions } from "../../edit/src/render";
import type { FinishingEngine } from "../../edit/src/finishing";
import type { Timeline } from "../../edit/src/timeline";
import type { Gateway, Http } from "./gateway";
import { claim, jobKey, paidJobsDir, type Claim }
  from "../../../tools/lib/paid-jobs.mjs";
import { bookEnd } from "../../../tools/lib/usage.mjs";
import { KIND, reapPods } from "./open-pods";
import { again, fetchResults, finish, type Ran } from "./results";
import { costOf, MAX_POD_MINUTES, PodMayRun, startPod, terminatePod,
  type Gpu }
  from "./runpod";
import { POD, stageFiles, stageManifest, unstage,
  type Media } from "./stage";

export const IMAGE = "ghcr.io/ahmadmhdnabilalzain-bot/mf-blender:latest";

export type RemoteOptions = { gateway: Gateway; image?: string;
  gpus?: Gpu[]; http?: Http; runpodBase?: string;
  export?: ExportSettings; layers?: Record<string, LayerFile>;
  pollMs?: number; maxMinutes?: number; now?: () => number;
  sleep?: (ms: number) => Promise<void>; jobId?: () => string;
  /** Where open pods are recorded. With the platform's fetch it is the
   * home folder; a caller with its own `http` names it, or none. */
  jobs?: string; requestMs?: number };

const refuse = (message: string): Refused => ({ ok: false,
  refusals: [{ where: "blender-remote", message }] });

export function remoteBlenderEngine(o: RemoteOptions): FinishingEngine {
  const info = { id: "blender-vse-remote", tier: "professional" as const,
    note: "Blender sequencer and compositor on a rented RunPod machine "
      + "(Secure Cloud), started for this edit and ended after it." };
  const engine: FinishingEngine = {
    info,
    async conform(t, e) {
      const r = await engine.render(t, { base: e.base, work: e.work,
        mode: "final" });
      return new Map(r.ok && r.file ? [["film", r.file]] : []);
    },
    change: (t, e, clip, patch, whole) => blenderChange(engine, t, e,
      clip, patch, whole ?? t),
    grade: (t, e, clip, grade) => engine.change(t, e, clip,
      grade ? { grade } : {}),
    stabilise: () => Promise.reject(new Error("stabilising is not "
      + "built in the Blender engine")),
    render: (t, ro) => render(t, ro, o, info),
  };
  return engine;
}

async function render(t: Timeline, ro: RenderOptions, o: RemoteOptions,
  info: EngineTag): Promise<Rendered | Refused> {
  if (t.look) return refuse("a look table is not built in the remote "
    + "Blender engine yet");
  fs.mkdirSync(ro.work, { recursive: true });
  const ctx = await sources(t, ro.base);
  if ("ok" in ctx) return ctx;
  const bad = checkRanges(t, ctx.infos);
  if (bad.length) return { ok: false, refusals: bad };
  const draft = ro.mode === "draft";
  const stills = ro.mode === "stills" ? (ro.times ?? []).map((s) =>
    Math.min(totalFrames(t), Math.round(s * t.canvas.fps) + 1)) : [];
  const ran = await onPod(t, ro, o, ctx, { draft, stills });
  if (!ran.ok) return ran;
  return finish(t, ro, ran, { draft, stills, info });
}

type Ctx = Exclude<Awaited<ReturnType<typeof sources>>, Refused>;

async function onPod(t: Timeline, ro: RenderOptions, o: RemoteOptions,
  ctx: Ctx, x: { draft: boolean; stills: number[] }):
  Promise<Ran | Refused> {
  const gw = o.gateway;
  const jobs = o.jobs ?? (o.http ? undefined : paidJobsDir());
  await reapPods({ ...o, jobs });
  const key = jobs ? workKey(t, o, ctx, x) : "";
  let work = claim(jobs, key);
  // the same edit running twice at once: the second pod is recorded too
  if (jobs && !work.held) work = claim(jobs, `${key}-${randomUUID()}`);
  try {
    const had = await collect(o, ro, work, x.stills);
    if (had) return had;
    return await buy(t, ro, o, ctx, x, work);
  } finally {
    work.done();
  }
}

/** The same edit of the same media is the same paid work. */
function workKey(t: Timeline, o: RemoteOptions, ctx: Ctx,
  x: { draft: boolean; stills: number[] }): string {
  const sums = [...ctx.files.values()].map((f) => createHash("sha256")
    .update(fs.readFileSync(f)).digest("hex"));
  return jobKey(KIND, t, x, o.export ?? null, o.layers ?? null, sums);
}

/** A result already paid for and not yet fetched, or null. */
async function collect(o: RemoteOptions, ro: RenderOptions, work: Claim,
  stills: number[]): Promise<Ran | Refused | null> {
  const rec = work.rec;
  if (!rec?.id) return null;
  const got = await o.gateway.get(`jobs/${rec.id}/out/status.json`);
  const st = got ? JSON.parse(new TextDecoder().decode(got)) : null;
  if (!st?.ok) { work.drop(); return null; }
  let ran: Ran;
  try {
    ran = await again(o, () => fetchResults(o.gateway, ro, rec.id!, stills,
      { ...rec.remote, collected: true }));
  } catch (e) {
    // a result that is not there cannot be collected, ever
    if (/is missing/.test((e as Error).message)) work.drop();
    throw e;
  }
  work.drop();
  const media = rec.media as Media;
  return cleared(o.gateway, media, { ran, running: false, collected: true });
}

/** Stages the media and pays for one pod. */
async function buy(t: Timeline, ro: RenderOptions, o: RemoteOptions,
  ctx: Ctx, x: { draft: boolean; stills: number[] }, work: Claim):
  Promise<Ran | Refused> {
  const gw = o.gateway;
  const id = (o.jobId ?? randomUUID)();
  const media: Media = { in: [], out: [] };
  let done: Done;
  const note = (more: object) => work.put({ kind: KIND, id,
    name: `mf-${id}`, media, ...more });
  // recorded from the first upload on, and again as it goes
  media.save = () => note({});
  try {
    const url = await stageJob(t, ro, o, ctx, x, id, media);
    if (typeof url !== "string") {
      await unstage(gw, media.in);
      work.drop();
      return url;
    }
    done = await runPod(o, ro, id, url, x.stills, note);
  } catch (e) {
    // a pod that may be running still reads its inputs
    if (!(e instanceof PodMayRun)) {
      await unstage(gw, media.in);
      if (!await gw.get(`jobs/${id}/out/status.json`).catch(() => true)) {
        work.drop();
      }
    } else note({ orphan: true });
    throw e;
  }
  if (done.running) note({ orphan: true });
  else if (done.collected) work.drop();
  return cleared(gw, media, done);
}

/** What a pod run gave, and what it leaves open. */
type Done = { ran: Ran | Refused; running: boolean; collected: boolean };

/** Removes the job's media. A result not yet collected is kept: it is
 * paid for. So is everything a pod that did not end may still use. */
async function cleared(gw: Gateway, media: Media, d: Done):
  Promise<Ran | Refused> {
  if (d.running) return d.ran;
  const left = await unstage(gw, [...media.in,
    ...(d.collected ? media.out : [])]);
  if (!left || !d.ran.ok) return d.ran;
  return { ...d.ran, remote: { ...d.ran.remote, leftStaged: left } };
}

/** Uploads the media and the job; the manifest's address. */
async function stageJob(t: Timeline, ro: RenderOptions, o: RemoteOptions,
  ctx: Ctx, x: { draft: boolean; stills: number[] }, id: string,
  media: Media): Promise<string | Refused> {
  const gw = o.gateway;
  const layerFiles = Object.values(o.layers ?? {}).flatMap((l) => l.files);
  const staged = await stageFiles(gw, id,
    [...ctx.files.values(), ...layerFiles], media);
  const rm = (f: string) => staged.remote.get(f) as string;
  const layers = Object.fromEntries(Object.entries(o.layers ?? {})
    .map(([k, l]) => [k, { ...l, files: l.files.map(rm) }]));
  const exp = { ...(o.export ?? DEFAULT_EXPORT), ...(x.draft
    ? { preset: "REALTIME" as const, quality: "MEDIUM" as const } : {}) };
  const b = buildJob({ t, base: ro.base, infos: ctx.infos, layers,
    files: new Map([...ctx.files].map(([k, f]) => [k, rm(f)])),
    export: exp, out: `${POD.out}/film.raw.mp4`, outDir: POD.out,
    device: { compositor: "GPU", gpus: [] }, stills: x.stills });
  if (!b.ok) return { ok: false, refusals: b.refusals };
  const job = { ...b.job, percentage: x.draft ? 50 : 100 };
  return stageManifest(gw, id, staged, job, x.stills, media);
}

async function runPod(o: RemoteOptions, ro: RenderOptions, id: string,
  jobUrl: string, stills: number[], note: (more: object) => void):
  Promise<Done> {
  const now = o.now ?? Date.now;
  const gw = o.gateway;
  const t0 = now();
  const pod = await startPod({ image: o.image ?? IMAGE, name: `mf-${id}`,
    env: { JOB_URL: jobUrl }, ...(o.gpus ? { gpus: o.gpus } : {}),
    ...(o.runpodBase ? { base: o.runpodBase } : {}),
    ...(o.http ? { http: o.http } : {}),
    ...(o.sleep ? { sleep: o.sleep } : {}),
    ...(o.requestMs ? { requestMs: o.requestMs } : {}) });
  /** Books the pod's time on the call that started it. */
  const book = (ok: boolean, reason?: string) => bookEnd(pod.id, { ok,
    costUsd: costOf(pod.usdPerHour, (now() - t0) / 1000),
    ...(reason ? { reason } : {}) });
  let ran: Ran | Refused;
  // nothing is left to collect where the pod itself said it failed
  let collected = false;
  note({ remote: { podId: pod.id, gpu: pod.gpu,
    usdPerHour: pod.usdPerHour } });
  try {
    const st = await waitFor(o, `jobs/${id}/out/status.json`, t0);
    const seconds = Math.round((now() - t0) / 1000);
    const remote = { podId: pod.id, gpu: pod.gpu, usdPerHour:
      pod.usdPerHour, seconds, costUsd: costOf(pod.usdPerHour, seconds) };
    ran = !st.ok ? refuse(`the pod failed: ${st.error ?? "no reason"}`)
      : await again(o, () => fetchResults(gw, ro, id, stills, remote));
    collected = ran.ok || !st.ok;
  } catch (e) {
    const left = await end(o, pod.id);
    book(false, (e as Error).message);
    if (!left) throw e;
    throw new PodMayRun(
      `${e instanceof Error ? e.message : String(e)}; ${left}`);
  }
  // A finished film is never thrown away because the pod would not end:
  // the report says which pod is still running.
  const left = await end(o, pod.id);
  book(ran.ok, ran.ok ? undefined : ran.refusals[0]!.message);
  const done = { running: left !== null, collected };
  if (!left) return { ...done, ran };
  if (ran.ok) return { ...done,
    ran: { ...ran, remote: { ...ran.remote, notEnded: left } } };
  return { ...done, ran: refuse(`${ran.refusals[0]!.message}; ${left}`) };
}

/** Ends the pod; the words to say where it would not end. */
async function end(o: RemoteOptions, id: string): Promise<string | null> {
  try {
    await terminatePod(id, o.runpodBase, o.http, o.sleep, o.requestMs);
    return null;
  } catch (e) {
    const said = `pod ${id} was NOT ended and is still billed: end it by `
      + `hand (${e instanceof Error ? e.message : String(e)})`;
    console.error(said);
    return said;
  }
}

async function waitFor(o: RemoteOptions, key: string, t0: number):
  Promise<{ ok: boolean; error?: string }> {
  const now = o.now ?? Date.now;
  const sleep = o.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const limit = (o.maxMinutes ?? MAX_POD_MINUTES - 5) * 60000;
  for (;;) {
    const got = await again(o, () => o.gateway.get(key));
    if (got) return JSON.parse(new TextDecoder().decode(got));
    if (now() - t0 > limit) return { ok: false, error: "time limit" };
    await sleep(o.pollMs ?? 5000);
  }
}
