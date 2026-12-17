// One number for how ready a site is to be quoted, so a client can
// see it move (a rival agency sells a "citation readiness score").
// It counts the findings of readiness(): each distinct finding on a
// page costs points by level, and the score never goes below 0. It is
// a reading of the page as served. It does not say a page will be
// cited, or that any engine has accepted the site.
import type { Finding } from "./readiness";

export const SCORE_COST = { fix: 15, check: 5, note: 1 } as const;

export interface MarketingReadinessScore {
  score: number; fixes: number; checks: number; notes: number;
  note: string;
}

export const READINESS_SCORE_NOTE = "A reading of the pages as served; "
  + "it does not say any page will be cited.";

/** 100 minus the cost of each distinct finding (id and page). */
export function marketingReadinessScore(fs: Finding[]):
  MarketingReadinessScore {
  const seen = new Set<string>();
  const n = { fix: 0, check: 0, note: 0 };
  for (const f of fs) {
    const k = `${f.id}|${f.page ?? ""}`;
    if (seen.has(k)) continue;
    seen.add(k);
    n[f.level] += 1;
  }
  const lost = n.fix * SCORE_COST.fix + n.check * SCORE_COST.check
    + n.note * SCORE_COST.note;
  return { score: Math.max(0, 100 - lost), fixes: n.fix,
    checks: n.check, notes: n.note, note: READINESS_SCORE_NOTE };
}
