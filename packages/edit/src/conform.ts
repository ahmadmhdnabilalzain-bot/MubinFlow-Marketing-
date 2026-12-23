// Conform: each clip of the picture track becomes one intermediate
// file at the canvas size and rate with exactly its frames: cut to
// its range, repaired, graded, speed-changed, reversed or held. The
// studio then lays these on its own timeline.
import { chain, rgbTo709 } from "../../../tools/lib/rec709.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ffmpeg } from "./ff";
import { detectShake, fixFilters } from "./fix";
import { keyGraph } from "./key";
import { lookGraph } from "./lut";
import { gradeFilter, type Grade, type Mask } from "./grade";
import type { Placed } from "./layout";
import { setptsFor } from "./speed";
import type { Clip, Timeline } from "./timeline";

const num = (n: number) => Number(n.toFixed(5));

/** The grey mask of a shape as a filter: white inside, feathered. */
export function maskFilter(m: Mask): string {
  const dx = `(X/W-${num(m.x)})/${num(m.w / 2)}`;
  const dy = `(Y/H-${num(m.y)})/${num(m.h / 2)}`;
  const d = m.shape === "ellipse" ? `hypot(${dx},${dy})`
    : `max(abs(${dx}),abs(${dy}))`;
  const f = Math.max(0.01, m.feather);
  const v = `255*clip((1-${d})/${num(f)},0,1)`;
  return `format=gray,geq=lum='${m.invert ? `255-(${v})` : v}'`;
}

/** Applies `grade` only inside `mask`, from the label `in` to `out`. */
function localGraph(grade: Grade, mask: Mask, from: string, to: string):
string {
  const g = gradeFilter(grade) || "null";
  return `[${from}]split=3[l0][l1][l2];[l0]${g},format=gbrp[l3];`
    + `[l1]format=gbrp[l4];[l2]${maskFilter(mask)},format=gbrp[l5];`
    + `[l4][l3][l5]maskedmerge[${to}]`;
}

type Plan = { graph: string; args: string[] };

/** The reframe window as a crop of the source (before the scale). */
export function reframeFilter(c: Clip): string[] {
  const r = c.reframe;
  if (!r) return [];
  const z = r.zoom;
  const at = (s: string, c0: number) => `clip(${c0}*${s}-${s}/(2*${z}),`
    + `0,${s}-${s}/${z})`;
  return [`crop=iw/${z}:ih/${z}:${at("iw", r.x)}:${at("ih", r.y)}`];
}

/** The colour filters of a clip: its grade, then the film's. */
function colourOf(t: Timeline, c: Clip): string[] {
  const grade = c.grade ? gradeFilter(c.grade) : "";
  const film = t.grade ? gradeFilter(t.grade) : "";
  return [...(grade ? [grade] : []), ...(film ? [film] : [])];
}

/** The picture filters up to the colour, as one chain. A keyed clip
 * stops before the colour: it is keyed first, then graded. */
function headOf(t: Timeline, c: Clip, fix: string[]): string[] {
  const { width: w, height: h } = t.canvas;
  return ["setpts=PTS-STARTPTS", ...fix, ...reframeFilter(c),
    `scale=${w}:${h}:force_original_aspect_ratio=increase`,
    `crop=${w}:${h}`, "setsar=1", ...(c.key ? [] : colourOf(t, c))];
}

/** The time filters: speed, reverse, hold, then the rate and format. */
function tailOf(t: Timeline, p: Placed): string[] {
  const c = p.clip;
  const time = c.hold !== undefined
    ? ["trim=end_frame=1", "setpts=PTS-STARTPTS",
      `tpad=stop_mode=clone:stop_duration=${c.hold}`]
    : [...(c.reverse ? ["reverse"] : []), `setpts=${setptsFor(c,
      p.map as never)}`];
  return [...time, `fps=${t.canvas.fps}:round=near`];
}

/** The filter graph and input span of one clip. */
async function plan(t: Timeline, p: Placed, file: string, trf: string):
Promise<Plan> {
  const c = p.clip;
  const len = c.out - c.in;
  const span = c.hold !== undefined ? ["-ss", String(c.in), "-t",
    String(1 / t.canvas.fps + 0.05)] : ["-ss", String(c.in), "-t",
    String(len)];
  const fix = await fixFilters({ stabilise: c.fix?.stabilise,
    denoise: c.fix?.denoise, trf });
  const parts = [`[0:v]${headOf(t, c, fix).join(",")}[s0]`];
  let at = "s0";
  if (c.key) {
    parts.push(keyGraph(c.key, t.canvas, at, "sk"));
    at = "sk";
    const col = colourOf(t, c);
    if (col.length) parts.push(`[sk]${col.join(",")}[sc]`);
    if (col.length) at = "sc";
  }
  if (c.local) {
    parts.push(localGraph(c.local.grade, c.local.mask, at, "s1"));
    at = "s1";
  }
  if (t.look) {
    parts.push(lookGraph(t.look, at, "s2"));
    at = "s2";
  }
  parts.push(`[${at}]${chain(...tailOf(t, p), rgbTo709())}[v]`);
  return { graph: parts.join(";"), args: [...span, "-i", file] };
}

const sha1 = (v: string | Buffer) =>
  crypto.createHash("sha1").update(v).digest("hex");

/** What a conformed file depends on: the clip, the film's colour, the
 * look table's bytes, the canvas and the source file. */
function cacheKey(t: Timeline, p: Placed, file: string): string {
  const st = fs.statSync(file);
  const lut = t.look ? sha1(fs.readFileSync(t.look.lut)) : "";
  return sha1(JSON.stringify({ c: p.clip, f: p.frames, k: t.canvas,
    g: t.grade, l: t.look, lut, m: st.mtimeMs, s: st.size, file }))
    .slice(0, 16);
}

/** The file a clip conforms to, cached by what made it. */
export async function conformClip(t: Timeline, p: Placed, file: string,
  dir: string): Promise<string> {
  const key = cacheKey(t, p, file);
  const out = path.join(dir, `${p.clip.id}-${key}.mp4`);
  if (fs.existsSync(out)) return out;
  const trf = path.join(dir, `${p.clip.id}-${key}.trf`);
  if (p.clip.fix?.stabilise) {
    await detectShake(file, trf, p.clip.in, p.clip.out - p.clip.in);
  }
  const pl = await plan(t, p, file, trf);
  const part = `${out}.part.mp4`;
  await ffmpeg([...pl.args, "-filter_complex", pl.graph, "-map", "[v]",
    "-frames:v", String(p.frames), "-an", "-c:v", "libx264", "-crf", "10",
    "-preset", "fast", "-pix_fmt", "yuv420p", "-r", String(t.canvas.fps),
    part]);
  fs.renameSync(part, out);
  return out;
}

export type { Clip };
