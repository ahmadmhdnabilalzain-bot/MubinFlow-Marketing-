// Before and after: for any change to a clip, the same frames of the
// clip with and without it, side by side in one sheet (before above,
// after below), and the measures of each.
import fs from "node:fs";
import path from "node:path";
import { conformClip } from "./conform";
import { ffmpeg } from "./ff";
import { measureShake } from "./fix";
import { layout } from "./layout";
import { contactSheet, measureSpan } from "./look";
import type { Measures } from "./stats";
import { timelineSchema, videoTrack, type Clip, type Timeline }
  from "./timeline";

export type Change = { clip: string; sheet: string; times: number[];
  before: { measures: Measures; shake: number; file: string };
  after: { measures: Measures; shake: number; file: string };
  timeline: Timeline };

/** The timeline reduced to one clip (no join, no position). */
export function only(t: Timeline, clip: Clip): Timeline {
  const { join: _j, at: _a, ...rest } = clip;
  void _j; void _a;
  const next = structuredClone(t);
  next.tracks = [{ id: "v1", kind: "video", items: [rest as Clip] }];
  next.layers = []; next.finish = []; next.decisions = [];
  return timelineSchema.parse(next);
}

export type Conformer = (t: Timeline, clip: Clip, base: string,
  dir: string) => Promise<string>;

async function conformed(t: Timeline, clip: Clip, base: string,
  dir: string): Promise<string> {
  const one = only(t, clip);
  const p = layout(one)[0];
  const src = t.sources.find((s) => s.id === clip.source);
  if (!p || !src) throw new Error(`no source for clip "${clip.id}"`);
  return conformClip(one, p, path.resolve(base, src.path), dir);
}

/** Tries `patch` on a clip and shows it against the clip as it was.
 * The returned timeline has the patch applied. `whole` is the film
 * the "after" side is cut in, where the change is to the film (a look
 * over everything) and not to the clip. */
export async function tryChange(t: Timeline, base: string, work: string,
  clipId: string, patch: Partial<Clip>, whole: Timeline = t, n = 4,
  conform: Conformer = conformed): Promise<Change> {
  const clip = (videoTrack(t)?.items ?? []).find((c) => c.id === clipId);
  if (!clip) throw new Error(`no clip "${clipId}"`);
  const dir = path.join(work, "review");
  fs.mkdirSync(dir, { recursive: true });
  const after: Clip = { ...clip, ...patch };
  const [bf, af] = [await conform(t, clip, base, dir),
    await conform(whole, after, base, dir)];
  const secs = layout(only(t, clip))[0]!.frames / t.canvas.fps;
  const times = Array.from({ length: n }, (_, i) =>
    Number(((i + 0.5) * secs / n).toFixed(3)));
  const rows = await Promise.all([bf, af].map((f, i) => contactSheet(f,
    times, path.join(dir, `${clipId}-${i ? "after" : "before"}.png`),
    { cols: n, cell: 240 })));
  const sheet = path.join(dir, `${clipId}-before-after.png`);
  await ffmpeg([...rows.flatMap((r) => ["-i", r]), "-filter_complex",
    "[0:v][1:v]vstack=inputs=2", "-frames:v", "1", sheet]);
  const side = async (f: string) => ({ file: f, measures:
    await measureSpan(f, 0, secs), shake: await measureShake(f) });
  const next = structuredClone(whole);
  const v = videoTrack(next);
  if (v) v.items = v.items.map((c) => (c.id === clipId ? after : c)) as
    Clip[];
  return { clip: clipId, sheet, times, before: await side(bf),
    after: await side(af), timeline: timelineSchema.parse(next) };
}
