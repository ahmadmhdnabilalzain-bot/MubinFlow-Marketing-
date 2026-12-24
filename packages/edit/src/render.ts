// Render: stills, then a draft, then the final, as the render tool
// does today. The timeline is checked, its clips conformed, its sound
// mixed, and the studio renders the film; the same timeline and the
// same files make the same bytes.
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import fs from "node:fs";
import path from "node:path";
import { marketingStudioRender, marketingStudioValidate }
  from "@payroll/marketing-studio";
import { composition, lay } from "./compose";
import { conformClip } from "./conform";
import { ffmpeg } from "./ff";
import { sha256File } from "./hash-file";
import { layout, totalFrames } from "./layout";
import { mixSound } from "./mix";
import { gateRender } from "./render-gate";
import type { NarrationJoin, NarrationTiming }
  from "./narration-join-check";
import { loudnessOf, probeSource, type SourceInfo } from "./probe";
import { videoTrack, type Clip, type Refusal, type Timeline }
  from "./timeline";

export type Mode = "stills" | "draft" | "final";
export type EngineTag = { id: string; tier: "draft" | "professional";
  note: string };

export type Rendered = { ok: true; mode: Mode; engine?: EngineTag;
  /** True for a draft: of the engine's tier, or of the mode asked. */
  draft?: boolean;
  /** What the engine says about how it ran (device, version). */
  report?: Record<string, unknown>;
  file: string | null;
  frames: { path: string; atMs: number }[]; measures: {
    frames: number; seconds: number; width: number; height: number;
    fps: number; bytes: number | null; loudnessLufs: number | null;
    sha256: string | null }; plan: { clip: string; startSec: number;
    seconds: number; voiceSec?: number }[] };
export type Refused = { ok: false; refusals: Refusal[] };

export type Ctx = { files: Map<string, string>;
  infos: Map<string, SourceInfo> };

/** Resolves and measures the sources; refuses what is missing. */
export async function sources(t: Timeline, base: string):
Promise<Ctx | Refused> {
  const files = new Map<string, string>();
  const infos = new Map<string, SourceInfo>();
  const refusals: Refusal[] = [];
  for (const s of t.sources) {
    const f = path.resolve(base, s.path);
    if (!fs.existsSync(f)) {
      refusals.push({ where: s.id, message: `no file ${s.path}` });
      continue;
    }
    files.set(s.id, f);
    infos.set(s.id, await probeSource(f));
  }
  return refusals.length ? { ok: false, refusals } : { files, infos };
}

/** Whether a moving clip has too few frames of its own for the film's
 * rate. Only the broadcast pairs pass (29.97 for 30, 23.976 for 24):
 * anything wider repeats a frame often enough to be seen. A planned
 * freeze or a still is no case. */
function repeats(t: Timeline, c: Clip, v: { fps: number; frames: number }) {
  const speed = Math.min(c.speed, c.ramp?.to ?? c.speed) / 100;
  return c.hold === undefined && v.frames > 1
    && v.fps * speed < t.canvas.fps * 0.995;
}

/** Ranges against what the files hold; the checks a schema cannot. */
export function checkRanges(t: Timeline, infos: Map<string, SourceInfo>):
Refusal[] {
  const out: Refusal[] = [];
  for (const c of videoTrack(t)?.items ?? []) {
    const i = infos.get(c.source);
    if (!i?.video) out.push({ where: c.id, message: "no picture in "
      + `source "${c.source}"` });
    else if (repeats(t, c, i.video)) {
      const slow = Math.min(c.speed, c.ramp?.to ?? c.speed);
      out.push({ where: c.id, message: `"${c.source}" has ${
        i.video.fps.toFixed(2)} frames a second at ${slow} % for a ${
        t.canvas.fps} film: frames would repeat; keep the source's rate, `
        + "slow less, or plan a freeze (hold)" });
    }
    else if (c.hold === undefined && c.out > i.seconds + 0.05) {
      out.push({ where: c.id, message: `out ${c.out} s is after the end `
        + `of "${c.source}" (${i.seconds.toFixed(2)} s)` });
    }
  }
  return out;
}

async function pool<T>(n: number, jobs: (() => Promise<T>)[]) {
  const out: T[] = [];
  let next = 0;
  const run = async () => {
    for (let i = next++; i < jobs.length; i = next++) {
      out[i] = await (jobs[i] as () => Promise<T>)();
    }
  };
  await Promise.all(Array.from({ length: n }, run));
  return out;
}

/** The half-size copy: the draft. */
async function halve(film: string, out: string) {
  await ffmpeg(["-i", film, "-vf", chain("scale=trunc(iw/4)*2:trunc(ih/4)*2",
    END_709),
    "-c:v", "libx264", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags",
    "+faststart", "-c:a", "copy", out]);
}

async function sha(file: string) {
  return sha256File(file);
}

export type RenderOptions = { base: string; work: string; mode: Mode;
  times?: number[]; workers?: number;
  /** A narrated cut: the gate's receipt and the line of each clip. */
  narration?: NarrationJoin };

/** Renders a timeline. */
export async function renderTimeline(t: Timeline, o: RenderOptions):
Promise<Rendered | Refused> {
  const gate = await gateRender(t, o);
  if ("ok" in gate) return gate;
  const { ctx } = gate;
  fs.mkdirSync(o.work, { recursive: true });
  const placed = layout(t);
  const dir = path.join(o.work, "conformed");
  fs.mkdirSync(dir, { recursive: true });
  const done = await pool(3, placed.map((p) => () => conformClip(t, p,
    ctx.files.get(p.clip.source) as string, dir)));
  const conformed = new Map(placed.map((p, i) => [p.clip.id,
    done[i] as string]));
  const total = totalFrames(t);
  const mixFile = path.join(o.work, "mix.wav");
  const heard = await mixSound(t, placed, ctx.files, ctx.infos, mixFile,
    total / t.canvas.fps);
  const comp = composition(t, conformed, heard ? mixFile : null);
  const v = marketingStudioValidate(comp);
  if (!v.ok) return { ok: false, refusals: v.refusals.map((r) => ({
    where: r.where, message: r.message })) };
  const file = lay(o.work);
  fs.writeFileSync(file, JSON.stringify(comp));
  const film = path.join(o.work, "film.mp4");
  await marketingStudioRender(file, film, o.workers ?? 3);
  return finish(t, o, film, placed, total, gate.voices);
}

async function finish(t: Timeline, o: RenderOptions, film: string,
  placed: ReturnType<typeof layout>, total: number,
  voices: NarrationTiming[]): Promise<Rendered> {
  const fps = t.canvas.fps;
  const plan = placed.map((p) => ({ clip: p.clip.id,
    startSec: p.start / fps, seconds: p.frames / fps,
    ...voiceOf(voices, p.clip.id) }));
  const base = { frames: total, seconds: total / fps,
    width: t.canvas.width, height: t.canvas.height, fps };
  if (o.mode === "stills") {
    const frames = [];
    for (const s of o.times ?? []) {
      const f = path.join(o.work, `still-${s}.png`);
      await ffmpeg(["-ss", String(s), "-i", film, "-frames:v", "1", f]);
      frames.push({ path: f, atMs: Math.round(s * 1000) });
    }
    return { ok: true, mode: "stills", file: null, frames, plan,
      measures: { ...base, bytes: null, loudnessLufs: null, sha256: null } };
  }
  const out = o.mode === "draft" ? path.join(o.work, "draft.mp4") : film;
  if (o.mode === "draft") await halve(film, out);
  const l = await loudnessOf(out);
  return { ok: true, mode: o.mode, file: out, frames: [], plan,
    measures: { ...base, bytes: fs.statSync(out).size,
      loudnessLufs: l?.integrated ?? null, sha256: await sha(out) } };
}

const voiceOf = (v: NarrationTiming[], clip: string) => {
  const r = v.find((x) => x.clip === clip);
  return r ? { voiceSec: r.voiceSec } : {};
};
