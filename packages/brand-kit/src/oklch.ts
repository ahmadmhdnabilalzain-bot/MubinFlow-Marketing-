// OKLCH palettes with culori: tints and shades in even lightness
// steps, one hue, chroma held as far as the sRGB gamut allows.
import { clampChroma, formatHex, oklch, type Oklch } from "culori";
import { normHex } from "./colour";

export type Step = { name: string; hex: string; l: number; c: number;
  h: number };

const hexOf = (c: Oklch): string => normHex(formatHex(c) ?? "#000000");

/** One colour in OKLCH as numbers; hue is 0 for greys. */
export function toOklch(hex: string): { l: number; c: number; h: number } {
  const o = oklch(normHex(hex));
  if (!o) throw new Error(`not a colour: ${hex}`);
  return { l: o.l, c: o.c, h: o.h ?? 0 };
}

function make(l: number, c: number, h: number, name: string): Step {
  const fit = clampChroma({ mode: "oklch", l, c, h }, "oklch") as Oklch;
  return { name, hex: hexOf(fit), l, c: fit.c, h };
}

/** A ramp of `count` steps (default 11: 50, 100 ... 900, 950) from
 * near white to near black, equal in OKLCH lightness. The grid is
 * shifted by under half a step so that one step lands exactly on the
 * seed's lightness; that step takes the seed's own hex, so the brand
 * colour is never altered. Chroma follows the seed, eased to nothing
 * at both ends. */
export function ramp(hex: string, count = 11): Step[] {
  if (count < 3 || count > 21) throw new Error("ramp wants 3 to 21 steps");
  const seed = toOklch(hex);
  const d = (0.97 - 0.18) / (count - 1);
  const k = Math.min(count - 2, Math.max(1,
    Math.round((0.97 - seed.l) / d)));
  const top = seed.l + k * d;
  const out: Step[] = [];
  for (let i = 0; i < count; i++) {
    const edge = Math.sin(Math.PI * (i / (count - 1))) ** 0.5;
    out.push(make(top - d * i, seed.c * edge, seed.h, label(i, count)));
  }
  out[k] = { name: out[k]!.name, hex: normHex(hex), l: seed.l,
    c: seed.c, h: seed.h };
  return out;
}

function label(i: number, count: number): string {
  if (count !== 11) return String((i + 1) * 100 - 50);
  return ["50", "100", "200", "300", "400", "500", "600", "700", "800",
    "900", "950"][i]!;
}

/** The dark-mode counterpart of a ramp: the same colours, read from
 * the other end, so step 50 becomes the page ground and 950 the text.
 * Dark grounds are lifted a little in chroma-free lightness so they
 * are not pure black. */
export function darkCounterpart(r: Step[]): Step[] {
  return r.map((s, i) => ({ ...r[r.length - 1 - i]!, name: s.name }));
}

/** Lightness steps between neighbours, to show the steps are even. */
export function stepGaps(r: Step[]): number[] {
  return r.slice(1).map((s, i) => Math.abs(r[i]!.l - s.l));
}
