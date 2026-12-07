// The job file for the Blender engine: the suite's timeline turned
// into frames, speeds, grades (as CDL), layers and a sound plan that
// engines/blender/finish.py builds in Blender without a screen.
import { toCdl } from "./cdl";
import { layout, totalFrames } from "./layout";
import type { SourceInfo } from "./probe";
import type { Refusal, Timeline } from "./timeline";
import { speedMap } from "./speed";
import { soundPlan } from "./soundplan";

export const BLENDER_JOINS = ["dissolve", "dip", "push", "slide", "wipe",
  "zoom", "whip", "light-leak", "luma"] as const;

/** A graphic from the studio with transparency: a still (PNG), a PNG
 * sequence (in order) or a movie that carries alpha. */
export type LayerFile = { kind: "still" | "sequence" | "movie";
  files: string[] };

/** The export settings the finish is made with (a delivery profile
 * gives these; without one the defaults are a good H.264 file). */
export type ExportSettings = { container: "MPEG4" | "QUICKTIME"
  | "MATROSKA"; codec: "H264" | "H265" | "PRORES"; quality: "LOSSLESS"
  | "PERCEPTUAL_LOSSLESS" | "HIGH" | "MEDIUM" | "LOW"; preset: "BEST"
  | "GOOD" | "REALTIME"; audioCodec: "AAC" | "PCM"; audioBitrate: number;
  gop: number; /** A bit rate in place of a quality, where a profile gives
   * one. */ videoKbps?: number };

export const DEFAULT_EXPORT: ExportSettings = { container: "MPEG4",
  codec: "H264", quality: "HIGH", preset: "GOOD", audioCodec: "AAC",
  audioBitrate: 192, gop: 30 };

export type Device = { compositor: "CPU" | "GPU"; gpus: string[] };

export type JobIn = { t: Timeline; base: string;
  files: Map<string, string>; infos: Map<string, SourceInfo>;
  layers: Record<string, LayerFile>; export: ExportSettings;
  out: string; outDir: string; device: Device; stills?: number[] };

const cdl = (g: Parameters<typeof toCdl>[0] | undefined) => g
  ? (({ slope, offset, power, saturation, contrast }) => ({ slope, offset,
    power, saturation, contrast }))(toCdl(g)) : null;

/** What this engine does not build, said plainly. */
export function unbuilt(t: Timeline): Refusal[] {
  const out: Refusal[] = [];
  for (const c of t.tracks.flatMap((x) => x.kind === "video"
    ? x.items : [])) {
    if (c.local) out.push({ where: c.id, message: "a grade inside a "
      + "mask is not built in the Blender engine" });
    if (c.fix?.stabilise || c.fix?.denoise) out.push({ where: c.id,
      message: "stabilising and denoising are not built in the Blender "
      + "engine" });
    if (c.join && !(BLENDER_JOINS as readonly string[])
      .includes(c.join.kind)) out.push({ where: c.id, message:
      `no join "${c.join.kind}"; built: ${BLENDER_JOINS.join(", ")}` });
  }
  if (t.finish.length) out.push({ where: "finish", message: "studio "
    + "finish steps are not run by the Blender engine" });
  return out;
}

/** Retiming keys: [content frames in, result frames out], or null
 * where the clip runs at its own speed. Pieces are the suite's speed
 * map (a constant speed is one piece), so a ramp is the same ramp. */
function retimeKeys(p: ReturnType<typeof layout>[number], srcFps: number,
  fps: number): [number, number][] | null {
  const c = p.clip;
  if (c.hold !== undefined) return null;
  if (!c.ramp && c.speed === 100 && srcFps === fps) return null;
  const m = p.map ?? speedMap({ ...c, ramp: undefined }, c.out - c.in);
  const keys = m.pieces.map(([s, r]) => [Math.round(s * srcFps),
    Math.round(r * fps)] as [number, number]);
  const last = keys.at(-1) as [number, number];
  keys[keys.length - 1] = [last[0], p.frames];
  return keys.filter((k, i) => i === 0 || (k[0] > (keys[i - 1] as
    [number, number])[0] && k[1] > (keys[i - 1] as [number, number])[1]));
}

function clipJob(i: JobIn, p: ReturnType<typeof layout>[number]) {
  const c = p.clip;
  const src = i.infos.get(c.source)?.video;
  if (!src) throw new Error(`no picture in "${c.source}"`);
  const fps = i.t.canvas.fps;
  const lo = Math.min(src.frames - 2, Math.round(c.in * src.fps));
  const hi = c.hold !== undefined ? Math.min(src.frames, lo + p.frames)
    : Math.min(src.frames, Math.max(lo + 1, Math.round(c.out * src.fps)));
  const retime = retimeKeys(p, src.fps, fps);
  return { id: c.id, file: i.files.get(c.source), start: p.start + 1,
    frames: p.frames, srcFps: src.fps, srcFrames: src.frames,
    srcW: src.width, srcH: src.height, inFrame: lo, outFrame: hi,
    retime, hold: c.hold !== undefined, reverse: c.reverse,
    reframe: c.reframe ?? null, grade: cdl(c.grade),
    join: c.join && p.joinFrames ? { kind: c.join.kind,
      props: c.join.props } : null, joinFrames: p.joinFrames };
}

function layerJobs(i: JobIn): unknown[] | Refusal {
  const fps = i.t.canvas.fps;
  const out: unknown[] = [];
  for (const l of i.t.layers) {
    const f = i.layers[l.id];
    if (!f) return { where: l.id, message: "a layer needs a file from "
      + "the studio with transparency; none was given" };
    out.push({ id: l.id, ...f, start: Math.round(l.at * fps) + 1,
      frames: Math.round(l.seconds * fps) });
  }
  return out;
}

/** The job, or what stops it. */
export function buildJob(i: JobIn): { ok: true; job: object }
| { ok: false; refusals: Refusal[] } {
  const bad = unbuilt(i.t);
  if (bad.length) return { ok: false, refusals: bad };
  const layers = layerJobs(i);
  if (!Array.isArray(layers)) return { ok: false, refusals: [layers] };
  const t = i.t;
  const frames = totalFrames(t);
  const fps = t.canvas.fps;
  const sound = soundPlan(t, i.infos).map((s) => ({ id: s.id,
    file: i.files.get(s.source), start: Math.round(s.start * fps) + 1,
    inFrame: Math.round(s.inSec * fps), frames: Math.round(s.seconds * fps),
    keys: s.keys }));
  return { ok: true, job: { canvas: t.canvas, frames,
    clips: layout(t).map((p) => clipJob(i, p)),
    film: { grade: cdl(t.grade), look: t.look
      ? { strength: t.look.strength } : null },
    layers, sound, export: i.export, device: i.device, out: i.out,
    outDir: i.outDir, stills: i.stills ?? [] } };
}
