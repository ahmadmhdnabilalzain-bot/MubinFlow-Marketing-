// A grade as ASC CDL: slope, offset and power for each of red, green
// and blue, and one saturation: the values a professional grading
// program reads. Slope is the gain with exposure and white balance
// folded in; offset is the lift; power is the inverse of gamma.
// Contrast about mid-gray is not part of the CDL: it travels beside it
// as `contrast` and is named as not carried by the CDL.
import { gains, gradeSchema, type Grade } from "./grade";

export type Cdl = { slope: [number, number, number];
  offset: [number, number, number]; power: [number, number, number];
  saturation: number; contrast: number };

const r5 = (n: number) => Number(n.toFixed(6));
const tri = (v: number[]) => v.map(r5) as [number, number, number];

/** The CDL values of a grade. */
export function toCdl(g: Grade): Cdl {
  const p = 1 / g.gamma;
  return { slope: tri(gains(g)), offset: tri(g.lift),
    power: tri([p, p, p]), saturation: r5(g.saturation),
    contrast: r5(g.contrast) };
}

/** A grade from CDL values: the slope becomes the gain, the offset
 * the lift, the power's mean the gamma. Exposure, warmth and tint are
 * already inside the slope, so they come back neutral. */
export function fromCdl(c: Cdl): Grade {
  const p = (c.power[0] + c.power[1] + c.power[2]) / 3;
  return gradeSchema.parse({ gain: c.slope, lift: c.offset,
    gamma: r5(1 / p), saturation: c.saturation, contrast: c.contrast });
}

/** The CDL as the text a CMX3600 comment carries. */
export function cdlLines(c: Cdl): string[] {
  const t = (v: number[]) => `(${v.map((x) => x.toFixed(6)).join(" ")})`;
  return [`*ASC_SOP ${t(c.slope)}${t(c.offset)}${t(c.power)}`,
    `*ASC_SAT ${c.saturation.toFixed(6)}`];
}

/** Reads the two comment lines back; null where either is missing. */
export function readCdlLines(lines: string[]): Cdl | null {
  const sop = lines.map((l) => /^\*\s*ASC_SOP\s+(.*)$/.exec(l)?.[1])
    .find(Boolean);
  const sat = lines.map((l) => /^\*\s*ASC_SAT\s+(\S+)/.exec(l)?.[1])
    .find(Boolean);
  if (!sop || !sat) return null;
  const g = [...sop.matchAll(/\(([^)]*)\)/g)].map((m) => (m[1] as string)
    .trim().split(/\s+/).map(Number));
  if (g.length !== 3 || g.some((x) => x.length !== 3
    || x.some(Number.isNaN))) return null;
  return { slope: g[0] as Cdl["slope"], offset: g[1] as Cdl["offset"],
    power: g[2] as Cdl["power"], saturation: Number(sat), contrast: 1 };
}
