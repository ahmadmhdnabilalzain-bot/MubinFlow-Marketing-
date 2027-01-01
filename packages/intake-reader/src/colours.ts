// A logo file's main colours, counted from its drawn pixels by code:
// an SVG or a picture. What cannot be drawn gives none, never a guess.
import { svgRefusal } from "./svg";

const SIDE = 200;
/** A colour under this share of the drawn pixels is an edge's blend. */
const LEAST = 0.04;
/** Colours nearer than this, summed over the channels, are one. */
const NEAR = 60;
const MOST = 4;

type Bin = { sum: number[]; n: number };
const far = (a: Bin, b: Bin) => [0, 1, 2].reduce((d, i) =>
  d + Math.abs(a.sum[i]! / a.n - b.sum[i]! / b.n), 0);
const hex = (b: Bin) => b.sum.map((s) => Math.round(s / b.n)
  .toString(16).padStart(2, "0")).join("").toUpperCase();

/** The opaque pixels, gathered by colour, most covering first. */
function gathered(data: Uint8Array): Bin[] {
  const exact = new Map<number, Bin>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 200) continue;
    const key = data[i]! << 16 | data[i + 1]! << 8 | data[i + 2]!;
    const bin = exact.get(key) ?? { sum: [0, 0, 0], n: 0 };
    for (let c = 0; c < 3; c += 1) bin.sum[c]! += data[i + c]!;
    bin.n += 1;
    exact.set(key, bin);
  }
  const out: Bin[] = [];
  for (const b of [...exact.values()].sort((a, z) => z.n - a.n)) {
    const near = out.find((k) => far(k, b) < NEAR);
    if (!near) out.push(b);
    else {
      near.sum = near.sum.map((s, i) => s + b.sum[i]!);
      near.n += b.n;
    }
  }
  return out;
}

const paper = (b: Bin) => b.sum.every((s) => s / b.n > 240);

/** The file's own colours, six capital digits each; none when it cannot
 * be drawn. White beside another colour is the paper, not the mark. */
export async function logoColours(bytes: Uint8Array, extension: string):
  Promise<string[]> {
  const ext = extension.toLowerCase();
  if (!/^(svg|png|jpe?g|webp)$/.test(ext)) return [];
  if (ext === "svg" && svgRefusal(bytes)) return [];
  try {
    const { default: sharp } = await import("sharp");
    const data = await sharp(Buffer.from(bytes), { density: 144 })
      .resize({ width: SIDE, height: SIDE, fit: "inside" })
      .ensureAlpha().toColourspace("srgb").raw().toBuffer();
    const bins = gathered(data);
    const all = bins.reduce((n, b) => n + b.n, 0);
    const kept = bins.filter((b) => b.n >= all * LEAST);
    const mark = kept.filter((b) => !paper(b));
    return (mark.length > 0 ? mark : kept).slice(0, MOST).map(hex);
  } catch { return []; }
}
