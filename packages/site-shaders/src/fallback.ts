// When the shader must not run, and what the page shows instead.
import { palette, toHex } from "./colour";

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

// A CSS background that stands in for the shader: soft radial blobs on
// the first colour, so it reads as the same family of picture.
export function cssGradient(hexes: readonly string[]): string {
  const cols = palette(hexes).map(toHex);
  const base = cols[0] as string;
  const spots = cols.slice(1).map((c, i, a) => {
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
