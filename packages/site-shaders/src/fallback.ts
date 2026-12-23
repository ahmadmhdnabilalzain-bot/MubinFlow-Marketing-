// When the shader must not run, and what the page shows instead.
import { palette, toHex, type Rgb01 } from "./colour";

export type Hints = {
  webgl: boolean;
  reducedMotion: boolean;
  saveData?: boolean;
  lowPower?: boolean;
  deviceMemoryGb?: number;
  hardwareConcurrency?: number;
};
export type Mode = "shader" | "static";
export type Reason = "no-webgl" | "reduced-motion" | "low-power" | null;
export type Choice = { mode: Mode; reason: Reason };

const LOW_MEMORY_GB = 2;
const LOW_CORES = 2;

export function lowPowerHint(h: Hints): boolean {
  if (h.lowPower || h.saveData) return true;
  if (h.deviceMemoryGb !== undefined && h.deviceMemoryGb <= LOW_MEMORY_GB)
    return true;
  return h.hardwareConcurrency !== undefined
    && h.hardwareConcurrency <= LOW_CORES;
}

export function choose(h: Hints): Choice {
  if (!h.webgl) return { mode: "static", reason: "no-webgl" };
  if (h.reducedMotion) return { mode: "static", reason: "reduced-motion" };
  if (lowPowerHint(h)) return { mode: "static", reason: "low-power" };
  return { mode: "shader", reason: null };
}

const luminance = (c: Rgb01): number => {
  const [r, g, b] = c.map((v) => v <= 0.04045 ? v / 12.92
    : ((v + 0.055) / 1.055) ** 2.4) as Rgb01;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number, b: number): number =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

// The shade behind text: an accent is mixed into the ground until the
// text the ground asks for (white or black) still reads on it. A little
// above 4.5, so that two spots mixing do not fall under it.
function shaded(accent: Rgb01, ground: Rgb01): Rgb01 {
  const g = luminance(ground);
  const text = contrast(g, 1) >= contrast(g, 0) ? 1 : 0;
  const want = Math.min(5, contrast(g, text));
  for (let k = 20; k > 0; k--) {
    const mix = ground.map((v, i) => v + (accent[i]! - v) * (k / 20)) as
      Rgb01;
    if (contrast(luminance(mix), text) >= want) return mix;
  }
  return ground;
}

// A CSS background that stands in for the shader: soft radial blobs on
// the first colour, so it reads as the same family of picture.
export function cssGradient(hexes: readonly string[]): string {
  const [ground, ...accents] = palette(hexes) as [Rgb01, ...Rgb01[]];
  const base = toHex(ground);
  const spots = accents.map((c) => toHex(shaded(c, ground))).map((c, i, a) => {
    const x = Math.round(((i + 1) / (a.length + 1)) * 100);
    const y = i % 2 === 0 ? 25 : 75;
    return `radial-gradient(circle at ${x}% ${y}%, ${c} 0%, `
      + "transparent 60%)";
  });
  return [...spots, base].join(", ");
}

export function readHints(win: {
  matchMedia?: (q: string) => { matches: boolean };
  navigator?: Record<string, unknown>;
}, webgl: boolean): Hints {
  const nav = win.navigator ?? {};
  const conn = nav["connection"] as { saveData?: boolean } | undefined;
  const h: Hints = {
    webgl,
    reducedMotion: win.matchMedia?.(
      "(prefers-reduced-motion: reduce)").matches ?? false,
  };
  if (conn?.saveData) h.saveData = true;
  if (typeof nav["deviceMemory"] === "number")
    h.deviceMemoryGb = nav["deviceMemory"];
  if (typeof nav["hardwareConcurrency"] === "number")
    h.hardwareConcurrency = nav["hardwareConcurrency"];
  return h;
}
