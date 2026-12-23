// Straighten: rotate a clip by a small angle. `crop` zooms just enough
// to hide the corners; `pad` keeps the whole picture on a colour. The
// size and frame rate stay those of the source.
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import { ffmpeg, rgbAt } from "./ff";
import { probeSource } from "./probe";
import { needFilters } from "./redact";

export type StraightenOptions = { degrees: number;
  fit: "crop" | "pad";
  /** Pad colour as RRGGBB (a leading # or 0x is fine). Default black. */
  colour?: string };

export type StraightenResult = { output: string; seconds: number;
  width: number; height: number; fps: number;
  checks: { zoom: number; sizeKept: boolean; fpsKept: boolean;
    /** Crop: no corner shows the fill. Pad: every corner shows it. */
    cornersAsExpected: boolean } };

const MARK = "ff00ff";
const COLOUR = /^(?:#|0x)?[0-9a-fA-F]{6}$/;

/** Scale that keeps a rotated picture covering the whole frame. */
export function coverZoom(deg: number, W: number, H: number): number {
  const t = Math.abs(deg) * Math.PI / 180;
  return Math.cos(t) + Math.sin(t) * Math.max(W / H, H / W);
}

const rgbOf = (hex: string): [number, number, number] => {
  const n = parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** True when the 4x4 patch at (x, y) is within `tol` of the colour. */
function patchIs(f: Uint8Array, W: number, x: number, y: number,
  c: [number, number, number], tol: number): boolean {
  let d = 0;
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const p = ((y + j) * W + x + i) * 3;
      d += Math.abs((f[p] ?? 0) - c[0]) + Math.abs((f[p + 1] ?? 0) - c[1])
        + Math.abs((f[p + 2] ?? 0) - c[2]);
    }
  }
  return d / 48 < tol;
}

/** Rotates `input` into `output` by `degrees` (-45 to 45). */
export async function straighten(input: string, output: string,
  o: StraightenOptions): Promise<StraightenResult> {
  if (!Number.isFinite(o.degrees) || Math.abs(o.degrees) > 45) {
    throw new Error(`straighten: ${o.degrees} degrees is outside -45 to 45`);
  }
  if (o.fit !== "crop" && o.fit !== "pad") {
    throw new Error(`straighten: fit must be "crop" or "pad"`);
  }
  const given = o.colour ?? "000000";
  if (!COLOUR.test(given)) {
    throw new Error(`straighten: "${given}" is not an RRGGBB colour`);
  }
  const colour = given.replace(/^(#|0x)/, "");
  const src = await probeSource(input);
  if (!src.video) throw new Error(`straighten: ${input} has no picture`);
  const { width: W, height: H } = src.video;
  await needFilters("straighten", ["rotate", "scale"]);
  const zoom = o.fit === "crop" ? coverZoom(o.degrees, W, H) : 1;
  const fill = `0x${o.fit === "crop" ? MARK : colour}`;
  const grow = zoom > 1.0000001
    ? `scale=${Math.ceil(W * zoom) + 2}:${Math.ceil(H * zoom) + 2},` : "";
  const rot = `rotate=${o.degrees * Math.PI / 180}:ow=${W}:oh=${H}`
    + `:c=${fill}`;
  await ffmpeg(["-i", input, "-vf", chain(`${grow}${rot}`, END_709), "-map",
    "0:v",
    "-map", "0:a?", "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p",
    "-c:a", "copy", output]);
  const out = await probeSource(output);
  if (!out.video) throw new Error("straighten: the result has no picture");
  const f = await rgbAt(output, src.seconds / 2,
    W, H);
  const ref = rgbOf(o.fit === "crop" ? MARK : colour);
  const corners = [[0, 0], [W - 4, 0], [0, H - 4], [W - 4, H - 4]]
    .map(([x, y]) => patchIs(f, W, x as number, y as number, ref, 40));
  const cornersAsExpected = o.degrees === 0 ? true
    : o.fit === "crop" ? corners.every((c) => !c) : corners.every(Boolean);
  return { output, seconds: out.seconds, width: out.video.width,
    height: out.video.height, fps: out.video.fps,
    checks: { zoom, sizeKept: out.video.width === W && out.video.height === H,
      fpsKept: Math.abs(out.video.fps - src.video.fps) < 0.01,
      cornersAsExpected } };
}
