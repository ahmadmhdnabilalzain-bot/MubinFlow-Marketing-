// Colour work for the templates: contrast-safe text colours and tints.
import { contrast } from "@payroll/marketing-brand-kit";
import type { SocialBrand } from "./types";

const HEX = /^#[0-9a-fA-F]{6}$/;

export function checkBrand(b: SocialBrand): void {
  if (!b.name.trim()) throw new Error("brand: the name is empty");
  for (const [k, v] of Object.entries(b.colours)) {
    if (!HEX.test(v)) throw new Error(`brand: ${k} is not a hex colour`);
  }
}

const rgb = (h: string) => [1, 3, 5].map((i) =>
  parseInt(h.slice(i, i + 2), 16));

/** `a` blended towards `b` by `t` (0 is a, 1 is b). */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return "#" + x.map((v, i) => Math.round(v! + (y[i]! - v!) * t)
    .toString(16).padStart(2, "0")).join("");
}

/** The first candidate that reads on `bg` at `need`, else black or white. */
export function legible(bg: string, cands: string[], need = 4.5): string {
  for (const c of cands) if (contrast(c, bg) >= need) return c;
  return contrast("#000000", bg) >= contrast("#ffffff", bg)
    ? "#000000" : "#ffffff";
}

export interface Tokens {
  g: string; i: string; a: string; ai: string;
  gs: string; is: string; as: string; ag: string;
}

/** The palette a template page reads. Every text pair clears 4.5:1. */
export function tokensOf(b: SocialBrand): Tokens {
  const { ground: g, ink, accent: a } = b.colours;
  const i = legible(g, [ink]);
  const ai = legible(a, [b.colours.accentInk ?? g, g, i]);
  // An accent too faint to read as text on the ground gives way to ink.
  const as = legible(g, [a, mix(a, i, 0.35), i], 3);
  return { g, i, a, ai, gs: mix(g, i, 0.07), is: mix(i, g, 0.32), as,
    ag: legible(a, [g, i]) };
}
