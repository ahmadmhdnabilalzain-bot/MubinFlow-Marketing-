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
import { layout, totalFrames } from "../../edit/src/layout";
import { loudnessOf } from "../../edit/src/probe";
import { checkRanges, sources, type EngineTag, type Refused,
  type Rendered, type RenderOptions } from "../../edit/src/render";
import type { FinishingEngine } from "../../edit/src/finishing";
import type { Timeline } from "../../edit/src/timeline";
import type { Gateway, Http } from "./gateway";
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
  sleep?: (ms: number) => Promise<void>; jobId?: () => string };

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
type Ran = { ok: true; report: Record<string, unknown>;
  film: string | null; stills: string[]; remote: Record<string, unknown> };

async function onPod(t: Timeline, ro: RenderOptions, o: RemoteOptions,
  ctx: Ctx, x: { draft: boolean; stills: number[] }):
  Promise<Ran | Refused> {
  const gw = o.gateway;
  const id = (o.jobId ?? randomUUID)();
  const media: Media = { in: [], out: [] };
  let done: Done;
  try {
    const url = await stageJob(t, ro, o, ctx, x, id, media);
    if (typeof url !== "string") {
      await unstage(gw, media.in);
      return url;
    }
    done = await runPod(o, ro, id, url, x.stills);
  } catch (e) {
    // a pod that may be running still reads its inputs
    if (!(e instanceof PodMayRun)) await unstage(gw, media.in);
    throw e;
  }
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
  jobUrl: string, stills: number[]): Promise<Done> {
  const now = o.now ?? Date.now;
  const gw = o.gateway;
  const t0 = now();
  const pod = await startPod({ image: o.image ?? IMAGE, name: `mf-${id}`,
    env: { JOB_URL: jobUrl }, ...(o.gpus ? { gpus: o.gpus } : {}),
    ...(o.runpodBase ? { base: o.runpodBase } : {}),
    ...(o.http ? { http: o.http } : {}),
    ...(o.sleep ? { sleep: o.sleep } : {}) });
  let ran: Ran | Refused;
  // nothing is left to collect where the pod itself said it failed
  let collected = false;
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
    if (!left) throw e;
    throw new PodMayRun(
      `${e instanceof Error ? e.message : String(e)}; ${left}`);
  }
  // A finished film is never thrown away because the pod would not end:
  // the report says which pod is still running.
  const left = await end(o, pod.id);
  const done = { running: left !== null, collected };
  if (!left) return { ...done, ran };
  if (ran.ok) return { ...done,
    ran: { ...ran, remote: { ...ran.remote, notEnded: left } } };
  return { ...done, ran: refuse(`${ran.refusals[0]!.message}; ${left}`) };
}

/** Ends the pod; the words to say where it would not end. */
async function end(o: RemoteOptions, id: string): Promise<string | null> {
  try {
    await terminatePod(id, o.runpodBase, o.http, o.sleep);
    return null;
  } catch (e) {
    const said = `pod ${id} was NOT ended and is still billed: end it by `
      + `hand (${e instanceof Error ? e.message : String(e)})`;
    console.error(said);
    return said;
  }
}

/** A read that may be made again: the pod's work is already paid. */
async function again<T>(o: { sleep?: (ms: number) => Promise<void> },
  read: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await read();
    } catch (e) {
      if (i >= 3) throw e;
      await (o.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms))))(
        1000 * 2 ** i);
    }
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

async function fetchResults(gw: Gateway, ro: RenderOptions, id: string,
  stills: number[], remote: Record<string, unknown>): Promise<Ran> {
  const grab = async (name: string) => {
    const d = await gw.get(`jobs/${id}/out/${name}`);
    if (!d) throw new Error(`result ${name} is missing`);
    const f = path.join(ro.work, name);
    fs.writeFileSync(f, d);
    return f;
  };
  const rep = JSON.parse(fs.readFileSync(await grab("report.json"),
    "utf8"));
  const names = stills.map((f) => `still-${String(f).padStart(5, "0")}.png`);
  const files = await Promise.all(names.map(grab));
  const film = stills.length ? null : await grab("film.mp4");
  return { ok: true, report: rep, film, stills: files, remote };
}

async function finish(t: Timeline, ro: RenderOptions, a: Ran, x: {
  draft: boolean; stills: number[]; info: EngineTag }): Promise<Rendered> {
  const fps = t.canvas.fps;
  const total = totalFrames(t);
  const plan = layout(t).map((p) => ({ clip: p.clip.id,
    startSec: p.start / fps, seconds: p.frames / fps }));
  const base = { frames: total, seconds: total / fps,
    width: t.canvas.width, height: t.canvas.height, fps };
  const report = { ...a.report, remote: a.remote, engine: x.info };
  if (!a.film) return { ok: true, mode: "stills", engine: x.info,
    draft: false, report, file: null, plan, frames: a.stills.map((p, i) =>
      ({ path: p, atMs: Math.round(((x.stills[i] as number) - 1) / fps
        * 1000) })), measures: { ...base, bytes: null,
      loudnessLufs: null, sha256: null } };
  const l = await loudnessOf(a.film);
  return { ok: true, mode: ro.mode, engine: x.info, draft: x.draft,
    report, file: a.film, frames: [], plan, measures: { ...base,
      bytes: fs.statSync(a.film).size, loudnessLufs: l?.integrated ?? null,
      sha256: createHash("sha256").update(fs.readFileSync(a.film))
        .digest("hex") } };
}
