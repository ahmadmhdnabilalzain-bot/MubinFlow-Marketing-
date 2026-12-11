// Audience holdout: when the ads can be switched off for a random slice
// of known people (a customer list, a remarketing pool), compare the
// slice that saw ads with the slice that did not. Two proportions.
import { normalInv } from "./stats";

export interface HoldoutInput {
  audienceSize: number;
  /** Conversion rate of the held-out group, 0 to 1. */
  baselineRate: number;
  /** Share of the audience held out, 0 to 1. Default 0.1. */
  holdoutShare?: number;
  alpha?: number;
  power?: number;
}

/** People needed in each arm to see `relativeLift` over baseline. */
export function sampleSizePerArm(baselineRate: number, relativeLift: number,
  alpha = 0.05, power = 0.8): number {
  const p1 = baselineRate;
  const p2 = baselineRate * (1 + relativeLift);
  const pbar = (p1 + p2) / 2;
  const a = normalInv(1 - alpha / 2) * Math.sqrt(2 * pbar * (1 - pbar));
  const b = normalInv(power)
    * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return Math.ceil(((a + b) ** 2) / ((p2 - p1) ** 2));
}

/** Smallest relative lift an audience split can see (bisection). */
export function holdoutMdl(inp: HoldoutInput): number | null {
  const share = inp.holdoutShare ?? 0.1;
  const held = inp.audienceSize * share;
  const shown = inp.audienceSize - held;
  const arm = Math.min(held, shown);
  const need = (l: number) => sampleSizePerArm(inp.baselineRate, l,
    inp.alpha, inp.power);
  const top = Math.min(10, 0.99 / inp.baselineRate - 1);
  if (need(top) > arm) return null;
  let lo = 1e-4;
  let hi = top;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (need(mid) > arm) lo = mid; else hi = mid;
  }
  return hi;
}

/** Same person, same answer: hash an id with a salt per test. */
export function inHoldout(id: string, share: number, salt: string): boolean {
  let h = 2166136261;
  for (const ch of `${salt}:${id}`) {
    h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  }
  return h / 4294967296 < share;
}
