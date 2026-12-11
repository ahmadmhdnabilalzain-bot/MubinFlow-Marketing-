// Accessible text and ground pairs from a ramp: a pair passes only
// when both WCAG 2.x and APCA agree, because the two disagree most
// on mid tones and on dark grounds.
import { apcaLc, LC_NEED, type LcUse } from "./apca";
import { contrast } from "./colour";
import type { Step } from "./oklch";

export type PairRead = { text: string; ground: string; wcag: number;
  lc: number; pass: boolean; use: LcUse };

const WCAG_NEED: Record<LcUse, number> = { body: 4.5, large: 3,
  other: 3, mark: 3 };

/** Read one pair for a use (body, large, other, mark). */
export function readPair(text: string, ground: string,
  use: LcUse = "body"): PairRead {
  const wcag = contrast(text, ground), lc = apcaLc(text, ground);
  return { text, ground, wcag, lc, use,
    pass: wcag >= WCAG_NEED[use] && Math.abs(lc) >= LC_NEED[use] };
}

/** The ramp step closest to the ground in lightness that still
 * passes both tests for `use`; null when none does. */
export function pickText(r: Step[], ground: string,
  use: LcUse = "body"): PairRead | null {
  const reads = r.map((s) => readPair(s.hex, ground, use))
    .filter((p) => p.pass);
  if (reads.length === 0) return null;
  return reads.reduce((a, b) => (a.wcag <= b.wcag ? a : b));
}

/** Every step of the ramp read against one ground, in ramp order. */
export function readRamp(r: Step[], ground: string,
  use: LcUse = "body"): (PairRead & { step: string })[] {
  return r.map((s) => ({ ...readPair(s.hex, ground, use),
    step: s.name }));
}
