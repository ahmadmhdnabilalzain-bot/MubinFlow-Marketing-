// The DaVinci Resolve Studio engine, written against Resolve's
// scripting interface (docs/finishing-resolve.md) through
// ResolveSession. It takes the timeline in as the suite's own OTIO
// file, grades with SetCDL and a LUT or a saved grade, lays the suite's
// mixed sound under the film, and renders through Resolve's queue.
// Proved against a recorded stand-in; the live proof needs a machine
// with a GPU and a licence (MARKETING_RESOLVE_LIVE=1) and is not run
// here. Refuses what the scripting document does not allow.
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_EXPORT, type ExportSettings } from "./blender-job";
import { toCdl } from "./cdl";
import type { FinishingEngine } from "./finishing";
import { layout, totalFrames } from "./layout";
import { mixSound } from "./mix";
import { toOtio } from "./otio";
import { loudnessOf } from "./probe";
import { checkRanges, sources, type Refused, type Rendered,
  type RenderOptions } from "./render";
import type { CdlWire, JobStatus, ResolveSession } from "./resolve-api";
import type { Timeline } from "./timeline";

const TIER = { id: "resolve-studio", tier: "professional" as const,
  note: "DaVinci Resolve Studio through its scripting interface: the "
    + "finish. A render at the canvas size is not a draft." };

export type ResolveOptions = { session: ResolveSession;
  export?: ExportSettings; /** A .drx with two nodes, for a look. */
  gradeTemplate?: string; pollMs?: number; timeoutMs?: number };

const no = (where: string, message: string): Refused => ({ ok: false,
  refusals: [{ where, message }] });

const wire = (c: ReturnType<typeof toCdl>): CdlWire => ({ slope: c.slope,
  offset: c.offset, power: c.power, saturation: c.saturation });

/** The clip's grade then the film's, as one CDL on one node (a node
 * cannot be added by script); exact where the powers are 1. */
export function oneCdl(clip: CdlWire | null, film: CdlWire | null):
CdlWire | null | "power" {
  if (!clip || !film) return clip ?? film;
  if ([...clip.power, ...film.power].some((p) => p !== 1)) return "power";
  const slope = clip.slope.map((s, i) => s * film.slope[i]!);
  const offset = clip.offset.map((o, i) => o * film.slope[i]! +
    film.offset[i]!);
  return { slope, offset, power: [1, 1, 1], saturation: clip.saturation
    * film.saturation } as CdlWire;
}

const FORMATS: Record<string, string> = { MPEG4: "mp4", QUICKTIME: "mov",
  MATROSKA: "mkv" };

export function resolveEngine(o: ResolveOptions): FinishingEngine {
  const unsupported = () => Promise.reject(new Error("the Resolve engine "
    + "has no clip-level before and after; use the Blender engine's"));
  return { info: TIER,
    conform: () => Promise.resolve(new Map()),
    change: unsupported, grade: unsupported, stabilise: unsupported,
    render: (t, ro) => render(t, ro, o) };
}

async function grades(t: Timeline, s: ResolveSession, o: ResolveOptions):
Promise<Refused | string[]> {
  const notes: string[] = [];
  const film = t.grade ? toCdl(t.grade) : null;
  const clips = layout(t);
  for (const [i, p] of clips.entries()) {
    const own = p.clip.grade ? toCdl(p.clip.grade) : null;
    const c = oneCdl(own && wire(own), film && wire(film));
    if (c === "power") return no(p.clip.id, "a clip grade and a film "
      + "grade with a power other than 1 cannot share one node");
    if ((own?.contrast ?? 1) !== 1 || (film?.contrast ?? 1) !== 1) {
      notes.push("contrast is not carried by the CDL");
    }
    if (c && !await s.cdl({ clip: i + 1, node: 1, cdl: c })) {
      return no(p.clip.id, "SetCDL returned false");
    }
  }
  return lookStep(t, s, o, notes);
}

async function lookStep(t: Timeline, s: ResolveSession, o: ResolveOptions,
  notes: string[]): Promise<Refused | string[]> {
  if (!t.look) return notes;
  if (!o.gradeTemplate) return no("look", "a look needs a saved grade "
    + "(.drx) with two nodes as `gradeTemplate`: the scripting document "
    + "has no call to add a node");
  const ok = await s.savedGrade({ clip: 0, file: o.gradeTemplate })
    && await s.lut({ clip: 0, node: 2, path: path.resolve(t.look.lut) });
  return ok ? notes : no("look", "the saved grade or the LUT was refused");
}

async function wait(s: ResolveSession, job: string, o: ResolveOptions):
Promise<JobStatus> {
  const end = Date.now() + (o.timeoutMs ?? 6 * 3600e3);
  for (;;) {
    const st = await s.status({ job });
    if (st.state === "complete" || st.state === "failed"
      || st.state === "cancelled") return st;
    if (Date.now() > end) {
      await s.stop();
      return { state: "cancelled", percent: st.percent,
        error: "timed out" };
    }
    await new Promise((r) => setTimeout(r, o.pollMs ?? 5000));
  }
}

async function render(t: Timeline, ro: RenderOptions, o: ResolveOptions):
Promise<Rendered | Refused> {
  if (ro.mode === "stills") return no("mode", "stills are made by the "
    + "Blender or draft engine; Resolve here renders the film");
  fs.mkdirSync(ro.work, { recursive: true });
  const ctx = await sources(t, ro.base);
  if ("ok" in ctx) return ctx;
  const bad = checkRanges(t, ctx.infos);
  if (bad.length) return { ok: false, refusals: bad };
  const s = o.session;
  const hello = await s.hello();
  if (!hello.studio) return no("resolve", "DaVinci Resolve Studio is "
    + `needed; this is "${hello.product}"`);
  const abs = structuredClone(t);
  abs.sources = t.sources.map((x) => ({ ...x,
    path: ctx.files.get(x.id) as string }));
  const otio = path.join(ro.work, "film.otio");
  fs.writeFileSync(otio, JSON.stringify(toOtio(abs)));
  const mix = path.join(ro.work, "mix.wav");
  const placed = layout(t);
  const heard = await mixSound(t, placed, ctx.files, ctx.infos, mix,
    totalFrames(t) / t.canvas.fps);
  const steps = await setup(t, s, o, { otio, files: [...ctx.files.values()],
    mix: heard ? mix : null });
  if ("ok" in steps) return steps;
  return queue(t, ro, o, { hello, notes: steps });
}

type Setup = { otio: string; files: string[]; mix: string | null };

async function setup(t: Timeline, s: ResolveSession, o: ResolveOptions,
  x: Setup): Promise<Refused | string[]> {
  const { width, height, fps } = t.canvas;
  await s.project({ name: t.title ?? "film", width, height, fps });
  const m = await s.media({ files: x.files });
  if (m.missing.length) return no("media", `missing: ${m.missing.join()}`);
  const tl = await s.timeline({ file: x.otio, format: "otio",
    name: t.title ?? "film" });
  if (tl.clips !== layout(t).length) return no("timeline", `Resolve took `
    + `${tl.clips} clips, the film has ${layout(t).length}`);
  const g = await grades(t, s, o);
  if (!Array.isArray(g)) return g;
  if (x.mix && !await s.sound({ file: x.mix, samples: Math.round(
    totalFrames(t) / fps * 48000) })) return no("sound", "the mix was "
    + "refused");
  return g;
}

async function queue(t: Timeline, ro: RenderOptions, o: ResolveOptions,
  x: { hello: Awaited<ReturnType<ResolveSession["hello"]>>;
    notes: string[] }): Promise<Rendered | Refused> {
  const e = o.export ?? DEFAULT_EXPORT;
  const s = o.session;
  const name = "film";
  const { job } = await s.render({ targetDir: ro.work, name,
    format: FORMATS[e.container] ?? "mp4", codec: e.codec,
    width: t.canvas.width, height: t.canvas.height, fps: t.canvas.fps,
    quality: e.quality, settings: {} });
  if (!await s.start({ jobs: [job] })) {
    return no("render", "StartRendering returned false");
  }
  const st = await wait(s, job, o);
  await s.close();
  if (st.state !== "complete") return no("render", `${st.state}: `
    + `${st.error ?? ""}`);
  return finish(t, ro, path.join(ro.work, `${name}.mp4`), x);
}

async function finish(t: Timeline, ro: RenderOptions, file: string,
  x: { hello: { product: string; version: string; gpus: string[] };
    notes: string[] }): Promise<Rendered | Refused> {
  if (!fs.existsSync(file)) return no("render", `no file at ${file}`);
  const fps = t.canvas.fps;
  const total = totalFrames(t);
  const { createHash } = await import("node:crypto");
  const l = await loudnessOf(file).catch(() => null);
  return { ok: true, mode: ro.mode, engine: TIER, draft: false,
    report: { resolve: x.hello, notes: [...new Set(x.notes)] }, file,
    frames: [], plan: layout(t).map((p) => ({ clip: p.clip.id,
      startSec: p.start / fps, seconds: p.frames / fps })),
    measures: { frames: total, seconds: total / fps,
      width: t.canvas.width, height: t.canvas.height, fps,
      bytes: fs.statSync(file).size, loudnessLufs: l?.integrated ?? null,
      sha256: createHash("sha256").update(fs.readFileSync(file))
        .digest("hex") } };
}
