// Product plate-lock: the client's real product picture is placed over
// the generated frames, on a track that follows the product through
// the shot, so its label and logo are the client's pixels and are never
// redrawn by a model. The picture is scaled and moved, not repainted.
import { END_709 } from "../../../tools/lib/rec709.mjs";
import fs from "node:fs";
import { ffmpeg } from "./ff";

/** One point of the track: where the picture's top left corner is and
 * how wide it is, in output pixels, at second `t` of the shot. */
export type TrackPoint = { t: number; x: number; y: number; w: number };

export type PlateLock = {
  /** The generated shot (video). */
  video: string;
  /** The client's own product picture, with transparency if cut out. */
  product: string;
  track: TrackPoint[];
  out: string;
};

/** A piecewise-linear value of `t` through the points, as an ffmpeg
 * expression. The value holds before the first and after the last. */
function line(pts: TrackPoint[], k: "x" | "y" | "w"): string {
  const f = (n: number) => n.toFixed(4);
  const last = pts[pts.length - 1] as TrackPoint;
  let e = f(last[k]);
  for (let i = pts.length - 2; i >= 0; i--) {
    const a = pts[i] as TrackPoint; const b = pts[i + 1] as TrackPoint;
    const span = b.t - a.t;
    e = `if(lt(t,${f(b.t)}),${f(a[k])}+(${f(b[k] - a[k])})*(t-${f(a.t)})`
      + `/${f(span)},${e})`;
  }
  const first = pts[0] as TrackPoint;
  return `if(lt(t,${f(first.t)}),${f(first[k])},${e})`;
}

/** Why a plate-lock is refused, or null. */
export function refusePlate(p: PlateLock): string | null {
  if (!fs.existsSync(p.product)) {
    return "the client's product picture is missing: nothing is drawn "
      + "in its place";
  }
  if (!fs.existsSync(p.video)) return "the generated shot is missing";
  if (p.track.length === 0) return "the product has no track";
  for (const [i, pt] of p.track.entries()) {
    if (![pt.t, pt.x, pt.y, pt.w].every(Number.isFinite) || pt.w <= 0
      || pt.t < 0) return `track point ${i + 1} is not a position`;
    const prev = p.track[i - 1];
    if (prev && pt.t <= prev.t) return "track times must rise";
  }
  return null;
}

/** The ffmpeg filter graph that places and follows the picture. */
export function plateFilter(track: TrackPoint[]): string {
  return `[1:v]format=rgba,scale=w='${line(track, "w")}':h=-2:`
    + `eval=frame[p];[0:v][p]overlay=x='${line(track, "x")}':`
    + `y='${line(track, "y")}':eval=frame:format=auto:shortest=1,`
    + `${END_709}[v]`;
}

/** Writes the shot with the product plate locked over it. Returns a
 * refusal in words, or null when the file is written. */
export async function plateLock(p: PlateLock): Promise<string | null> {
  const why = refusePlate(p);
  if (why) return why;
  await ffmpeg(["-i", p.video, "-loop", "1", "-i", p.product,
    "-filter_complex", plateFilter(p.track), "-map", "[v]",
    "-map", "0:a?", "-c:a", "copy", "-c:v", "libx264", "-crf", "10",
    "-pix_fmt", "yuv420p", p.out]);
  return null;
}
