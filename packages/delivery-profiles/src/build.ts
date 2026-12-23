// Helpers that make a profile row short to write, and the encoder
// settings that follow from a row.
import { END_709 } from "../../../tools/lib/rec709.mjs";
import { pub } from "./facts";
import type { DeliveryProfile, Fact } from "./types";

type Spec = Omit<DeliveryProfile, "encode" | "keep" | "paid" | "facts">
  & { keep?: DeliveryProfile["keep"]; facts: Record<string, Fact> };

/** Facts that all come from one page: path names, one source. */
export const F = (src: string, ...paths: string[]) =>
  Object.fromEntries(paths.map((k) => [k, pub(src)]));

/** Ratio from width:height, with its label. */
export const ratio = (a: number, b: number, c: number, d: number,
  label: string) => ({ min: a / b, max: c / d, label });

const k = (n: number) => `${Math.round(n)}k`;

function videoArgs(p: DeliveryProfile): string[] {
  const fps = p.frameRate?.deliver ?? 30;
  const b = p.bitRateKbps;
  const target = b?.deliver ?? 8000;
  const cap = b?.max ?? Math.round(target * 1.5);
  const gop = p.video?.gopSeconds?.deliver ?? 2;
  const a = ["-c:v", "libx264", "-profile:v", "high", "-preset", "slow",
    "-pix_fmt", "yuv420p", "-b:v", k(target), "-maxrate", k(cap),
    "-bufsize", k(cap * 2), "-r", String(fps), "-bf", "2"];
  if (p.video?.closedGop) a.push("-g", String(Math.round(fps * gop)),
    "-flags", "+cgop", "-sc_threshold", "0");
  if (p.video?.bt709) a.push("-colorspace", "bt709", "-color_primaries",
    "bt709", "-color_trc", "bt709", "-color_range", "tv");
  return a;
}

function audioArgs(p: DeliveryProfile): string[] {
  const au = p.audio;
  const codec = au?.codec?.[0] === "opus" ? "libopus" : "aac";
  const rate = au?.sampleRateHz?.deliver ?? au?.sampleRateHz?.max ?? 48000;
  const kb = au?.bitRateKbps?.deliver ?? au?.bitRateKbps?.min ?? 128;
  return ["-c:a", codec, "-b:a", k(kb), "-ar", String(rate),
    "-ac", String(au?.channels?.at(-1) ?? 2)];
}

function filtersOf(p: DeliveryProfile): string[] {
  const d = p.pixels?.deliver;
  const out: string[] = [];
  if (d) out.push(`scale=${d.w}:${d.h}:flags=lanczos`, "setsar=1");
  // a film's chain ends by marking its colour
  if (p.kind === "video") out.push(END_709);
  return out;
}

/** The settings a finishing engine exports with, from the row. */
export function encodeFor(p: DeliveryProfile): DeliveryProfile["encode"] {
  if (p.kind === "document") return undefined;
  if (p.kind === "image") {
    const png = p.formats[0] === "png";
    return { tool: "ffmpeg", filters: filtersOf(p),
      image: png ? ["-c:v", "png", "-pix_fmt", "rgb24"]
        : ["-c:v", "mjpeg", "-q:v", "2", "-pix_fmt", "yuvj420p"],
      notes: ["Embed an sRGB profile with an image tool; ffmpeg does "
        + "not; keep the file under the profile's largest size."] };
  }
  const mov = ["-movflags", "+faststart"];
  if (p.video?.noEditLists) mov.push("-use_editlist", "0");
  const filters = filtersOf(p);
  const af = p.loudness ? [`loudnorm=I=${p.loudness.targetLufs}:TP=`
    + `${p.loudness.maxTruePeakDb}:LRA=11`] : undefined;
  return { tool: "ffmpeg", video: videoArgs(p),
    audio: p.audio ? [...audioArgs(p), ...(af ? ["-af", ...af] : [])]
      : ["-an"],
    filters, container: [p.formats[0] ?? "mp4", ...mov] };
}

/** A profile row: the spec, the encoder settings from it. */
export function row(paid: boolean, s: Spec): DeliveryProfile {
  const p = { keep: [], ...s, paid } as DeliveryProfile;
  const encode = encodeFor(p);
  return encode ? { ...p, encode } : p;
}
export const organic = (s: Spec) => row(false, s);
export const paid = (s: Spec) => row(true, s);
