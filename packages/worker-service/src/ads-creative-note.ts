// The creative reading of the ads order (W-AD-SCRIPTS): the analyst's
// reading order and turn-off rule (skills/marketing-analyst/frameworks/
// creative-test-reading.md) as plain advisory sentences for the weekly
// report. ADVICE ONLY: nothing here pauses, deletes or edits an ad
// (4uo: the order may pause a campaign by its own rules, never delete).

/** What one ad (or one set of ads) has shown so far. Plays are 3-second
 * and 15-second plays; absent when the platform does not give them. */
export type AdRow = { id: string; spendAed: number; results: number;
  impressions: number; clicks: number; plays3?: number | undefined;
  plays15?: number | undefined; targetCostAed?: number | undefined;
  days: number; credit: boolean;
  /** Whether the whole ad set reaches its target cost per result. */
  setMeetsTarget?: boolean; frequencyNew?: number };

export const FAIR_TIMES = 3, FAIR_DAYS = 7, FREQ_HIGH = 2;
const pct = (n: number, d: number) => d > 0 ? n / d : null;

/** The rates in the reading order: spend, cost per result, cost per
 * click, click rate, hook rate, hold rate (null when not readable). */
export function rates(r: AdRow) {
  return { spendAed: r.spendAed,
    costPerResult: r.results > 0 ? r.spendAed / r.results : null,
    costPerClick: r.clicks > 0 ? r.spendAed / r.clicks : null,
    clickRate: pct(r.clicks, r.impressions),
    hookRate: r.plays3 === undefined ? null : pct(r.plays3, r.impressions),
    holdRate: r.plays15 === undefined || !r.plays3 ? null
      : pct(r.plays15, r.plays3) };
}

const trails = (x: number | null, all: (number | null)[]) => {
  const v = all.filter((y): y is number => y !== null).sort((a, b) => a - b);
  return x !== null && v.length >= 2 && x < v[Math.floor(v.length / 2)]!;
};

/** Advisory sentences for a set of ads; [] when there is nothing to say. */
export function creativeNotes(rows: AdRow[]): string[] {
  const rs = rows.map(rates), out: string[] = [];
  rows.forEach((r, i) => {
    const x = rs[i]!, t = r.targetCostAed;
    const fair = t !== undefined && r.spendAed >= FAIR_TIMES * t
      && r.days >= FAIR_DAYS;
    if (t === undefined) out.push(`${r.id}: no target cost per result is `
      + "set, so the turn-off rule waits; read hook and hold only");
    else if (!fair) out.push(`${r.id}: not a fair shot yet (needs `
      + `${FAIR_TIMES} times the target spent and ${FAIR_DAYS} days)`);
    else if (r.setMeetsTarget === false && r.results === 0 && !r.credit
      && trails(x.hookRate, rs.map((y) => y.hookRate))
      && trails(x.holdRate, rs.map((y) => y.holdRate))) {
      out.push(`${r.id}: a candidate to pause by the team: the set misses `
        + "its target, the ad spent three times target with no result, "
        + "its hook and hold trail, and it gets no credit. Pause it only, "
        + "never delete it.");
    }
    if ((r.frequencyNew ?? 0) > FREQ_HIGH) out.push(`${r.id}: frequency `
      + `${r.frequencyNew} on new people: add ads, not money`);
  });
  return out;
}
