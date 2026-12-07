// Repair: how much a shot shakes, steadying it, cleaning grain. The
// shake figure is the picture's global motion between frames (block
// matching on thumbnails) less its own smooth path, as a share of the
// frame width; it is what the proof's "steadier by" is measured in.
import { ff, rgbFrames, type Raw } from "./ff";

const W = 160;
const H = 90;
const RANGE = 8;

function gray(f: Uint8Array): Float32Array {
  const g = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    g[i] = 0.2126 * f[i * 3]! + 0.7152 * f[i * 3 + 1]!
      + 0.0722 * f[i * 3 + 2]!;
  }
  return g;
}

/** The shift (dx, dy), in pixels of the thumbnail, that best maps
 * frame `a` onto frame `b`, by least sum of differences in the centre. */
function shift(a: Float32Array, b: Float32Array): [number, number] {
  let best = { s: Infinity, dx: 0, dy: 0 };
  const m = RANGE + 2;
  for (let dy = -RANGE; dy <= RANGE; dy++) {
    for (let dx = -RANGE; dx <= RANGE; dx++) {
      let s = 0;
      for (let y = m; y < H - m; y += 2) {
        for (let x = m; x < W - m; x += 2) {
          s += Math.abs(a[y * W + x]! - b[(y + dy) * W + x + dx]!);
        }
      }
      if (s < best.s) best = { s, dx, dy };
    }
  }
  return [best.dx, best.dy];
}

/** The per-frame path of the picture, in thumbnail pixels. */
export function motionPath(raw: Raw): [number, number][] {
  const g = raw.data.map(gray);
  const out: [number, number][] = [[0, 0]];
  for (let i = 1; i < g.length; i++) {
    const [dx, dy] = shift(g[i - 1] as Float32Array, g[i] as Float32Array);
    const p = out[i - 1] as [number, number];
    out.push([p[0] + dx, p[1] + dy]);
  }
  return out;
}

/** Shake: RMS distance of the path from its own 15-frame average,
 * over the frame width. 0 is a locked tripod; a handheld wobble of a
 * few pixels in 480 reads about 0.005 to 0.02. */
export function shakeOf(path: [number, number][]): number {
  const r = 7;
  let s = 0;
  path.forEach((p, i) => {
    const w = path.slice(Math.max(0, i - r), i + r + 1);
    const mx = w.reduce((t, q) => t + q[0], 0) / w.length;
    const my = w.reduce((t, q) => t + q[1], 0) / w.length;
    s += (p[0] - mx) ** 2 + (p[1] - my) ** 2;
  });
  return Math.sqrt(s / Math.max(1, path.length)) / W;
}

/** Shake of a span of a file. */
export async function measureShake(file: string, ss = 0, t?: number):
Promise<number> {
  const raw = await rgbFrames(file, { w: W, h: H, ss,
    ...(t !== undefined ? { t } : {}), rate: 30 });
  return shakeOf(motionPath(raw));
}

let vidstab: boolean | undefined;

/** Whether this FFmpeg has the two-pass stabiliser (else `deshake`). */
export async function hasVidstab(): Promise<boolean> {
  vidstab ??= (await ff("ffmpeg", ["-hide_banner", "-filters"]))
    .out.includes("vidstabtransform");
  return vidstab;
}

export type Stabilise = { smoothing: number; zoom: number };
export type Denoise = { strength: number };

/** Pass one of the stabiliser, for a span of the clip's source. */
export async function detectShake(file: string, trf: string,
  ss: number, t: number): Promise<void> {
  await ff("ffmpeg", ["-v", "error", "-y", "-ss", String(ss), "-t",
    String(t), "-i", file, "-an", "-vf", `vidstabdetect=shakiness=7:`
    + `accuracy=15:result='${trf}'`, "-f", "null", "-"]);
}

/** The filters of the repairs, in order: steady, then clean. */
export async function fixFilters(o: { stabilise?: Stabilise | undefined;
  denoise?: Denoise | undefined; trf: string }): Promise<string[]> {
  const out: string[] = [];
  if (o.stabilise) {
    out.push(await hasVidstab()
      ? `vidstabtransform=input='${o.trf}':smoothing=`
        + `${Math.round(o.stabilise.smoothing)}:zoom=${o.stabilise.zoom}:`
        + "optzoom=1:interpol=bicubic"
      : "deshake=rx=24:ry=24:edge=mirror");
  }
  if (o.denoise) {
    const s = o.denoise.strength;
    out.push(`hqdn3d=${s}:${s}:${s * 1.5}:${s * 1.5}`);
  }
  return out;
}
