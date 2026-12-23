// Deinterlace: `idet` measures whether the source is interlaced and
// its field order; `bwdif` then removes the combing. `frame` keeps the
// rate, `field` doubles it. A source that measures as progressive is
// refused unless `force` is set.
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import { ff, ffmpeg, rgbAt } from "./ff";
import { probeSource } from "./probe";
import { needFilters } from "./redact";

export type FieldOrder = "tff" | "bff";
export type Detection = { tff: number; bff: number; progressive: number;
  undetermined: number; interlaced: boolean;
  /** Dominant field order, or null when no frame measured interlaced. */
  order: FieldOrder | null };

export type DeinterlaceOptions = { mode: "frame" | "field";
  force?: boolean };

export type DeinterlaceResult = { output: string; seconds: number;
  width: number; height: number; fps: number; detected: Detection;
  checks: { fpsAsExpected: boolean; sizeKept: boolean;
    /** Comb measure of the middle frame, before and after. */
    combBefore: number; combAfter: number; combReduced: boolean } };

const count = (t: string, k: string) =>
  Number(new RegExp(`${k}:\\s+(\\d+)`).exec(t)?.[1] ?? 0);

/** Runs `idet` over the source and reads its multi-frame verdict. */
export async function detectInterlace(file: string): Promise<Detection> {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-an", "-vf", "idet", "-f", "null", "-"]);
  // idet prints a line at start (all zero) and the real one at the end
  const at = r.err.lastIndexOf("Multi frame detection:");
  if (at < 0) throw new Error("deinterlace: idet gave no result");
  const t = r.err.slice(at, r.err.indexOf("\n", at));
  const d = { tff: count(t, "TFF"), bff: count(t, "BFF"),
    progressive: count(t, "Progressive"),
    undetermined: count(t, "Undetermined") };
  const all = d.tff + d.bff + d.progressive + d.undetermined;
  if (all === 0) throw new Error("deinterlace: idet saw no frames");
  const interlaced = (d.tff + d.bff) / all > 0.5;
  const order = d.tff + d.bff === 0 ? null : d.tff >= d.bff ? "tff" : "bff";
  return { ...d, interlaced, order };
}

/** How comb-like a frame is: mean |2*row - row above - row below|. */
function comb(f: Uint8Array, W: number, H: number): number {
  let sum = 0;
  let n = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 0; x < W; x++) {
      const g = (yy: number) => (f[(yy * W + x) * 3 + 1] ?? 0);
      sum += Math.abs(2 * g(y) - g(y - 1) - g(y + 1));
      n++;
    }
  }
  return n ? sum / n : 0;
}

/** Deinterlaces `input` into `output` and measures the result. */
export async function deinterlace(input: string, output: string,
  o: DeinterlaceOptions): Promise<DeinterlaceResult> {
  if (o.mode !== "frame" && o.mode !== "field") {
    throw new Error(`deinterlace: mode must be "frame" or "field"`);
  }
  const src = await probeSource(input);
  if (!src.video) throw new Error(`deinterlace: ${input} has no picture`);
  await needFilters("deinterlace", ["idet", "bwdif"]);
  const detected = await detectInterlace(input);
  if (!detected.interlaced && !o.force) {
    throw new Error(`deinterlace: ${input} measured as progressive `
      + `(tff ${detected.tff}, bff ${detected.bff}, progressive `
      + `${detected.progressive}, undetermined ${detected.undetermined}); `
      + "pass force to deinterlace it anyway");
  }
  const mode = o.mode === "frame" ? "send_frame" : "send_field";
  const parity = detected.order ?? "auto";
  await ffmpeg(["-i", input, "-vf",
    chain(`bwdif=mode=${mode}:parity=${parity}`, END_709),
    "-map", "0:v", "-map", "0:a?", "-c:v", "libx264", "-crf", "14",
    "-pix_fmt", "yuv420p", "-c:a", "copy", output]);
  const out = await probeSource(output);
  if (!out.video) throw new Error("deinterlace: the result has no picture");
  const { width: W, height: H, fps } = src.video;
  const t = src.seconds / 2;
  const [a, c] = await Promise.all([rgbAt(input, t, W, H),
    rgbAt(output, t, W, H)]);
  const combBefore = comb(a, W, H);
  const combAfter = comb(c, W, H);
  const want = o.mode === "field" ? fps * 2 : fps;
  return { output, seconds: out.seconds, width: out.video.width,
    height: out.video.height, fps: out.video.fps, detected,
    checks: { fpsAsExpected: Math.abs(out.video.fps - want) < 0.05,
      sizeKept: out.video.width === W && out.video.height === H,
      combBefore, combAfter, combReduced: combAfter < combBefore * 0.7 } };
}
