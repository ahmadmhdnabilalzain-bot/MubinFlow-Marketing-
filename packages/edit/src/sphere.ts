// Sphere view: a flat (rectilinear) view out of an equirectangular
// 360 video, aimed by yaw, pitch and roll with a field of view. Only
// the aim given is used; nothing tracks a subject.
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import { ffmpeg, rgbAt } from "./ff";
import { probeSource } from "./probe";
import { needFilters } from "./redact";

export type SphereOptions = { yaw: number; pitch: number; roll: number;
  /** Horizontal and vertical field of view, degrees, above 0, below 180. */
  hFov: number; vFov: number; width: number; height: number };

export type SphereResult = { output: string; seconds: number;
  width: number; height: number; fps: number;
  checks: { sourceRatio: number; sizeAsAsked: boolean; fpsKept: boolean;
    /** The measured frame is not one flat colour. */
    hasPicture: boolean } };

type Range = [string, number, number, number];

/** Refuses a field outside its range, with the range in the reason. */
function checkRanges(o: SphereOptions) {
  const rows: Range[] = [["yaw", o.yaw, -180, 180],
    ["pitch", o.pitch, -90, 90], ["roll", o.roll, -180, 180]];
  for (const [n, v, lo, hi] of rows) {
    if (!Number.isFinite(v) || v < lo || v > hi) {
      throw new Error(`sphere: ${n} ${v} is outside ${lo} to ${hi}`);
    }
  }
  for (const [n, v] of [["hFov", o.hFov], ["vFov", o.vFov]] as const) {
    if (!Number.isFinite(v) || v <= 0 || v >= 180) {
      throw new Error(`sphere: ${n} ${v} must be above 0 and below 180`);
    }
  }
  for (const [n, v] of [["width", o.width], ["height", o.height]] as const) {
    if (!Number.isInteger(v) || v < 16 || v > 8192 || v % 2) {
      throw new Error(`sphere: ${n} ${v} must be an even whole number `
        + "from 16 to 8192");
    }
  }
}

/** Makes the flat view of `input` into `output` and measures it. */
export async function sphereView(input: string, output: string,
  o: SphereOptions): Promise<SphereResult> {
  checkRanges(o);
  const src = await probeSource(input);
  if (!src.video) throw new Error(`sphere: ${input} has no picture`);
  const ratio = src.video.width / src.video.height;
  if (Math.abs(ratio - 2) > 0.02) {
    throw new Error(`sphere: the source is ${src.video.width}x`
      + `${src.video.height}; an equirectangular 360 frame is 2:1`);
  }
  await needFilters("sphere", ["v360"]);
  const v = `v360=input=e:output=flat:yaw=${o.yaw}:pitch=${o.pitch}`
    + `:roll=${o.roll}:h_fov=${o.hFov}:v_fov=${o.vFov}`
    + `:w=${o.width}:h=${o.height}`;
  await ffmpeg(["-i", input, "-vf", chain(v, END_709), "-map", "0:v", "-map",
    "0:a?",
    "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "copy",
    output]);
  const out = await probeSource(output);
  if (!out.video) throw new Error("sphere: the result has no picture");
  const f = await rgbAt(output, src.seconds / 2, out.video.width,
    out.video.height);
  const seen = new Set<number>();
  for (let i = 0; i < f.length; i += 3 * 37) seen.add(f[i] ?? 0);
  return { output, seconds: out.seconds, width: out.video.width,
    height: out.video.height, fps: out.video.fps,
    checks: { sourceRatio: ratio,
      sizeAsAsked: out.video.width === o.width
        && out.video.height === o.height,
      fpsKept: Math.abs(out.video.fps - src.video.fps) < 0.01,
      hasPicture: seen.size > 3 } };
}
