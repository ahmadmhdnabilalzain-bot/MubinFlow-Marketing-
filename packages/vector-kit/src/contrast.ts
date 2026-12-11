// Contrast of a mark against a set of backgrounds (WCAG 2 formula).
import { renderPng } from "./render";

export type Rgb = [number, number, number];

export function parseColour(c: string): Rgb {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) throw new Error(`colour ${c} is not a hex value`);
  let h = m[1]!;
  if (h.length === 3) h = [...h].map((x) => x + x).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}

/** Relative luminance, 0 (black) to 1 (white). */
export function luminance([r, g, b]: Rgb): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2 contrast ratio, 1 to 21, whichever colour is lighter. */
export function contrastRatio(fg: string | Rgb, bg: string | Rgb): number {
  const a = luminance(typeof fg === "string" ? parseColour(fg) : fg);
  const b = luminance(typeof bg === "string" ? parseColour(bg) : bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export type BackgroundResult = {
  background: string; png: Buffer;
  /** Mean ink colour of the mark over this background (hex). */
  ink: string;
  /** Contrast of the mean ink colour, and of the weakest ink pixel. */
  contrast: number; worst: number;
  /** 3:1 is the WCAG 2.1 floor for graphics (1.4.11). */
  passes: boolean;
};

const hex = (c: Rgb) => "#" + c.map((v) => Math.round(v).toString(16)
  .padStart(2, "0")).join("");

/** Colour of the ink in a transparent render, and every ink pixel. */
function inkOf(rgba: Uint8ClampedArray): { mean: Rgb; all: Rgb[] } {
  const sum = [0, 0, 0], all: Rgb[] = [];
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3]! < 128) continue;
    const px: Rgb = [rgba[i]!, rgba[i + 1]!, rgba[i + 2]!];
    px.forEach((v, k) => { sum[k]! += v; });
    all.push(px);
  }
  const n = Math.max(1, all.length);
  return { mean: sum.map((v) => v / n) as Rgb, all };
}

/** Render the mark on each background; give the contrast and a PNG. */
export async function onBackgrounds(svg: string, colours: string[],
  heightPx = 256): Promise<BackgroundResult[]> {
  const bare = await renderPng(svg, heightPx);
  const { mean, all } = inkOf(bare.rgba);
  const out: BackgroundResult[] = [];
  for (const background of colours) {
    const bg = parseColour(background);
    const shot = await renderPng(svg, heightPx, background);
    const contrast = contrastRatio(mean, bg);
    const worst = all.length
      ? Math.min(...sample(all).map((c) => contrastRatio(c, bg))) : 1;
    out.push({ background, png: shot.png, ink: hex(mean), contrast,
      worst, passes: contrast >= 3 });
  }
  return out;
}

/** Distinct ink colours, so a large mark is not scanned pixel by pixel. */
function sample(all: Rgb[]): Rgb[] {
  const seen = new Map<string, Rgb>();
  for (const c of all) seen.set(c.join(","), c);
  return [...seen.values()];
}
