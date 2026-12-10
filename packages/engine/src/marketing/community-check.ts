// Compare the figures an agent wrote in an engagement log with the ones
// computed from the records. The written figures are not trusted: each
// that differs is named. Within the rules we hold; this is no claim
// that the log is right beyond the records given.
import type { CommunityMetrics } from "./community-metrics";

export interface WrittenCommunityFigures {
  readonly shareInsidePercent?: number;
  readonly medianMinutes?: number;
  readonly p90Minutes?: number;
  readonly due?: number;
  readonly missed?: number;
}

export interface CommunityFigureProblem {
  readonly figure: string;
  readonly written: number;
  readonly computed: number | null;
}

/** Tolerance: a share to one point, minutes to half a minute. */
const TOL = { shareInsidePercent: 1, medianMinutes: 0.5, p90Minutes: 0.5,
  due: 0, missed: 0 } as const;

function computedOf(m: CommunityMetrics, key: keyof typeof TOL):
  number | null {
  switch (key) {
    case "shareInsidePercent": return m.shareInside === null ? null
      : m.shareInside * 100;
    case "medianMinutes": return m.medianMinutes;
    case "p90Minutes": return m.p90Minutes;
    case "due": return m.due;
    case "missed": return m.missed;
  }
}

/** Every written figure that differs from the computed one. A figure
 * written where nothing can be computed also differs. */
export function communityFigureProblems(written: WrittenCommunityFigures,
  computed: CommunityMetrics): CommunityFigureProblem[] {
  const out: CommunityFigureProblem[] = [];
  for (const key of Object.keys(TOL) as (keyof typeof TOL)[]) {
    const w = written[key];
    if (w === undefined) continue;
    const c = computedOf(computed, key);
    if (c === null || Math.abs(w - c) > TOL[key])
      out.push({ figure: key, written: w, computed: c });
  }
  return out;
}

export const communityFigureWords = (p: CommunityFigureProblem): string =>
  `${p.figure}: written ${p.written}, computed `
  + `${p.computed === null ? "nothing to compute" : p.computed}`;
