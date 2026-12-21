// Per platform, what the month's ads report says about cost and credit
// (LEDGER 4wz). From the platforms' own figures: the cost of each result.
// From the client's recorded customer paths (the attribution package):
// each platform's share by the Markov removal effect, with Shapley
// beside it; from the client's recorded values: the dirhams credited
// for each dirham spent, as a range between the two methods. It claims
// no cause (contribution only, as the package says). Missing data gives
// null, never a guess: the words say "not recorded".
import {
  attribute, MAX_SHAPLEY_CHANNELS, type AttributionReport, type Journey,
} from "@payroll/marketing-attribution";

export type PlatformRow = { platform: string; now: { spendAed: number;
  results: number } };

export type PlatformFigure = {
  platform: string; spendAed: number; results: number;
  /** Dirhams for each result the platform shows; null when none shown. */
  costPerResultAed: number | null;
  /** Whole per cent of the converted paths credited to the platform. */
  markov: number | null; shapley: number | null;
  /** Dirhams of recorded value credited for each dirham spent, between
   * the two methods; null when a value, a share or a spend is missing. */
  returnPerAed: { low: number; high: number } | null;
};

export const OTHER = "other";
const two = (v: number) => Math.round(v * 100) / 100;

/** The attribution of the paths, by method. Shapley takes 14 channels
 * or fewer: more than that, every place that is not one of the order's
 * platforms is one place, "other", so it never fails. */
export function attributeSafe(js: Journey[], platforms: string[]):
AttributionReport {
  const names = new Set(js.flatMap((j) => j.path));
  if (names.size <= MAX_SHAPLEY_CHANNELS) return attribute(js);
  const fold = (c: string) => platforms.includes(c) ? c : OTHER;
  return attribute(js.map((j) => ({ ...j, path: j.path.map(fold) })));
}

const sharePct = (rep: AttributionReport, m: "markov" | "shapley",
  platform: string): number => {
  const credit = rep.methods[m], total = rep.conversions;
  return (credit[platform] ?? 0) * 100 / total;
};

/** One figure per platform of the order. `rep` is null when there are
 * too few paths to share credit; `valueAed` is null when the client's
 * records give no value in dirhams. */
export function platformFigures(rows: PlatformRow[],
  rep: AttributionReport | null, valueAed: number | null):
  PlatformFigure[] {
  return rows.map((r) => {
    const { spendAed, results } = r.now;
    const mk = rep ? sharePct(rep, "markov", r.platform) : null;
    const sh = rep ? sharePct(rep, "shapley", r.platform) : null;
    const both = mk === null || sh === null ? null : [mk, sh];
    const ok = both !== null && valueAed !== null && spendAed > 0;
    return { platform: r.platform, spendAed, results,
      costPerResultAed: results > 0 ? two(spendAed / results) : null,
      markov: mk === null ? null : Math.round(mk),
      shapley: sh === null ? null : Math.round(sh),
      returnPerAed: !ok ? null : {
        low: two(Math.min(...both) / 100 * valueAed / spendAed),
        high: two(Math.max(...both) / 100 * valueAed / spendAed) } };
  });
}
