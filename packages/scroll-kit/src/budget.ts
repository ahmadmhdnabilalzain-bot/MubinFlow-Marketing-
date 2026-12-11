// The transfer budget of a set of frames. The vendor's figure is
// about 32 MiB for desktop and 16 MiB for mobile; shorten or
// re-encode before raising (pack file motion-design/repo-patterns.md
// section 5, read 2026-12-10).
import type { Manifest } from "./types";

export const MIB = 1024 * 1024;
export const BUDGET_MIB = { desktop: 32, mobile: 16 } as const;

export type Budget = { totalBytes: number; mib: number; limitMib: number;
  ok: boolean; avgFrameBytes: number; advice: string | null };

/** Measured from the files written, never estimated. */
export function transferBudget(sets: Manifest[],
  target: keyof typeof BUDGET_MIB = "desktop", limitMib?: number): Budget {
  const limit = limitMib ?? BUDGET_MIB[target];
  const total = sets.reduce((a, m) => a + m.totalBytes, 0);
  const count = sets.reduce((a, m) => a + m.frames.count, 0);
  const avg = count ? Math.round(total / count) : 0;
  const ok = total <= limit * MIB;
  const keep = avg ? Math.floor((limit * MIB) / avg) : 0;
  return { totalBytes: total, mib: Math.round((total / MIB) * 100) / 100,
    limitMib: limit, ok, avgFrameBytes: avg,
    advice: ok ? null : `over by ${Math.round((total - limit * MIB) / MIB
      * 100) / 100} MiB: keep about ${keep} frames at this size, `
      + "or lower the width or quality" };
}
