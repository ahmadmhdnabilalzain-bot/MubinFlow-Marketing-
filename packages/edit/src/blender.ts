// The Blender engine: the film is built in Blender's sequencer and
// compositor without a screen and rendered with the settings it is
// given. Blender is a separate program (the `bpy` module in its own
// Python): nothing of it ships with the product. A render at the
// canvas size with export settings is not a draft; the draft mode
// (half size, fast preset) says so.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildJob, DEFAULT_EXPORT, type Device, type ExportSettings,
  type LayerFile } from "./blender-job";
import { writeOcio } from "./blender-ocio";
import type { FinishingEngine } from "./finishing";
import { ffmpeg } from "./ff";
import { loudnessOf } from "./probe";
import { checkRanges, sources, type Ctx, type EngineTag, type Refused,
  type Rendered, type RenderOptions } from "./render";
import { layout, totalFrames } from "./layout";
import type { Timeline } from "./timeline";
import { blenderChange } from "./blender-change";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "../engines/blender/finish.py");

/** Blender's Python: MARKETING_BPY_PYTHON, MUBINFLOW_BPY_PYTHON, or
 * the one packages/studio/three-d/scripts/install-blender.sh makes. */
export function findBlenderPython(): string | undefined {
  return [process.env.MARKETING_BPY_PYTHON,
    process.env.MUBINFLOW_BPY_PYTHON,
    path.join(homedir(), ".cache/mubinflow-bpy/bin/python")]
    .find((p) => p && fs.existsSync(p));
}

/** The GPUs the machine has (nvidia-smi), or none. */
export function listGpus(): string[] {
  try {
    return execFileSync("nvidia-smi", ["-L"], { encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"] }).split("\n")
      .map((l) => /GPU \d+: ([^(]+)/.exec(l)?.[1]?.trim())
      .filter((x): x is string => !!x);
  } catch { return []; }
}

type Run = { code: number; err: string };

function run(py: string, job: string, env: NodeJS.ProcessEnv): Promise<Run> {
  return new Promise((resolve, reject) => {
    const p = spawn(py, ["-I", SCRIPT, "--", job], { env,
      stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.stdout.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => resolve({ code: code ?? 1,
      err: err.slice(-4000) }));
  });
}

const GPU_FAIL = /Unable to initialize|libEGL|No GPU|GPU context/i;

export type BlenderOptions = { python?: string; export?: ExportSettings;
  /** Graphics from the studio, by layer id (with transparency). */
  layers?: Record<string, LayerFile>; gpu?: "auto" | "off" };

async function sha(file: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

/** Blender writes the time it ran into the file. A stream copy
 * without that tag makes the same film the same bytes: the only thing
 * FFmpeg does here, and it does not touch the picture or the sound.
 * No edit list and negative composition offsets keep the picture's
 * start at zero, as the delivery profiles' checker needs. */
async function stamp(raw: string, out: string) {
  await ffmpeg(["-i", raw, "-map", "0", "-c", "copy", "-map_metadata",
    "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact", "-flags:a",
    "+bitexact", "-use_editlist", "0", "-movflags",
    "+faststart+negative_cts_offsets", out]);
  fs.rmSync(raw);
}

export function blenderEngine(o: BlenderOptions = {}): FinishingEngine {
  const info = { id: "blender-vse", tier: "professional" as const,
    note: "Blender sequencer and compositor, without a screen: the "
      + "finish. A render at the canvas size with export settings is "
      + "not a draft." };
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

async function render(t: Timeline, ro: RenderOptions, o: BlenderOptions,
  info: EngineTag): Promise<Rendered | Refused> {
  const py = o.python ?? findBlenderPython();
  if (!py) return { ok: false, refusals: [{ where: "blender", message:
    "Blender (bpy) not found: run packages/studio/three-d/scripts/"
    + "install-blender.sh or set MARKETING_BPY_PYTHON" }] };
  fs.mkdirSync(ro.work, { recursive: true });
  const ctx = await sources(t, ro.base);
  if ("ok" in ctx) return ctx;
  const bad = checkRanges(t, ctx.infos);
  if (bad.length) return { ok: false, refusals: bad };
  const gpus = o.gpu === "off" ? [] : listGpus();
  const draft = ro.mode === "draft";
  const stills = ro.mode === "stills" ? (ro.times ?? []).map((s) =>
    Math.min(totalFrames(t), Math.round(s * t.canvas.fps) + 1)) : [];
  const out = path.join(ro.work, draft ? "draft.mp4" : "film.mp4");
  const exp = { ...(o.export ?? DEFAULT_EXPORT), ...(draft
    ? { preset: "REALTIME" as const, quality: "MEDIUM" as const } : {}) };
  const raw = `${out}.blender.mp4`;
  const a = await go(py, t, ro, ctx, { layers: o.layers ?? {}, exp,
    out: raw, stills, gpus, draft });
  if (!a.ok) return a;
  if (!stills.length) await stamp(raw, out);
  return done(t, ro, a, { out, stills, draft, info, exp });
}

type Ran = { ok: true; report: Record<string, unknown> };

async function go(py: string, t: Timeline, ro: RenderOptions,
  ctx: Ctx, x: { layers:
  Record<string, LayerFile>; exp: ExportSettings; out: string;
  stills: number[]; gpus: string[]; draft: boolean }):
  Promise<Ran | Refused> {
  const want: Device["compositor"] = x.gpus.length ? "GPU" : "CPU";
  for (const compositor of want === "GPU" ? ["GPU", "CPU"] : ["CPU"]) {
    const device = { compositor: compositor as Device["compositor"],
      gpus: x.gpus };
    const b = buildJob({ t, base: ro.base, files: ctx.files, infos: ctx.infos,
      layers: x.layers, export: x.exp,
    out: x.out, outDir: ro.work, device, stills: x.stills });
    if (!b.ok) return { ok: false, refusals: b.refusals };
    const job = path.join(ro.work, "job.json");
    fs.writeFileSync(job, JSON.stringify({ ...b.job, percentage:
      x.draft ? 50 : 100 }));
    const r = await run(py, job, { ...process.env, ...writeOcio(py, t,
      ro.work) });
    if (r.code === 0 && !(compositor === "GPU" && GPU_FAIL.test(r.err))) {
      const rep = JSON.parse(fs.readFileSync(path.join(ro.work,
        "report.json"), "utf8"));
      return { ok: true, report: { ...rep, deviceUsed: compositor,
        ...(compositor === "CPU" && want === "GPU" ? { fellBack:
          "the GPU compositor could not start; ran on the CPU" } : {}) } };
    }
    if (compositor === "CPU") return { ok: false, refusals: [{ where:
      "blender", message: `exit ${r.code}: ${r.err.slice(-600)}` }] };
  }
  return { ok: false, refusals: [{ where: "blender", message: "no run" }] };
}

async function done(t: Timeline, ro: RenderOptions, a: Ran, x: {
  out: string; stills: number[]; draft: boolean; info: EngineTag;
  exp: ExportSettings }): Promise<Rendered> {
  const fps = t.canvas.fps;
  const total = totalFrames(t);
  const plan = layout(t).map((p) => ({ clip: p.clip.id,
    startSec: p.start / fps, seconds: p.frames / fps }));
  const base = { frames: total, seconds: total / fps,
    width: t.canvas.width, height: t.canvas.height, fps };
  const rep = { ...a.report, export: x.exp, engine: x.info };
  if (ro.mode === "stills") {
    return { ok: true, mode: "stills", engine: x.info, draft: false,
      report: rep, file: null, plan, frames: x.stills.map((f) => ({
        path: path.join(ro.work, `still-${String(f).padStart(5, "0")}.png`),
        atMs: Math.round((f - 1) / fps * 1000) })),
      measures: { ...base, bytes: null, loudnessLufs: null, sha256: null } };
  }
  const l = await loudnessOf(x.out);
  return { ok: true, mode: ro.mode, engine: x.info, draft: x.draft,
    report: rep, file: x.out, frames: [], plan, measures: { ...base,
      bytes: fs.statSync(x.out).size, loudnessLufs: l?.integrated ?? null,
      sha256: await sha(x.out) } };
}
