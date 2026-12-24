// Performance to winning traits to next briefs. Rank ads by one metric
// with a minimum-impressions guard, say which traits lift the result,
// flag ads seen too often, and turn the winners into brief seeds that
// name traits only (no copy, no ad ids, no spend). A null metric is
// "not measured": it is held apart and never read as 0.
import { ctr, cvr, cpa, TRAIT_NAMES, type CreativeRow,
  type TraitName } from "./creative-rows";

export type Metric = "ctr" | "cvr" | "cpa";
const READ = { ctr, cvr, cpa } as const;
/** cpa is a cost: the lowest wins. The others: the highest wins. */
const LOWER_WINS: Record<Metric, boolean> = { ctr: false, cvr: false,
  cpa: true };

export type WinnerOptions = { metric: Metric; minImpressions: number;
  /** At or over this frequency, with cost per result up, an ad is
   * tired; frequency alone is a warning, not proof. */
  maxFrequency: number };
export const DEFAULTS: WinnerOptions = { metric: "ctr",
  minImpressions: 1000, maxFrequency: 3 };

export type Ranked = { row: CreativeRow;
  /** Null only for cpa: it spent and got no result, so it is last. */
  value: number | null; rank: number; tired: boolean };
export type AdHeld = { row: CreativeRow; why: string };
export type Ranking = { ranked: Ranked[]; tooFew: AdHeld[];
  notMeasured: AdHeld[] };

/** Cost per result is worse than before; spend with no result now is
 * worse than any figure. Without an earlier figure: not known to be. */
function costRose(r: CreativeRow): boolean {
  const before = r.costPerResultBefore;
  if (before === undefined || before === null) return false;
  if (r.conversions === 0) return (r.spend ?? 0) > 0;
  const now = cpa(r);
  return now !== null && now > before;
}

/** Rank ads; ties share a rank, then order by impressions, then id. */
export function rankAds(rows: CreativeRow[],
  o: Partial<WinnerOptions> = {}): Ranking {
  const opt = { ...DEFAULTS, ...o };
  const out: Ranking = { ranked: [], tooFew: [], notMeasured: [] };
  const live: Ranked[] = [];
  for (const row of rows) {
    if ((row.impressions ?? 0) < opt.minImpressions) {
      out.tooFew.push({ row, why: row.impressions === null
        ? "impressions not reported"
        : `under ${opt.minImpressions} impressions` });
      continue;
    }
    const v = READ[opt.metric](row);
    const nothing = opt.metric === "cpa" && row.conversions === 0
      && row.spend !== null;
    if (v === null && !nothing) {
      out.notMeasured.push({ row, why: `${opt.metric} not measured` });
      continue;
    }
    live.push({ row, value: v, rank: 0, tired: row.frequency !== null
      && row.frequency >= opt.maxFrequency && costRose(row) });
  }
  out.ranked = inOrder(live, opt.metric);
  return out;
}

/** A cost is compared inside its own currency only. */
const moneyOf = (r: Ranked, metric: Metric) =>
  metric === "cpa" ? r.row.currency : "";

const better = (a: number | null, b: number | null, sign: number) =>
  a === null || b === null ? Number(a === null) - Number(b === null)
    : sign * (a - b);

function inOrder(live: Ranked[], metric: Metric): Ranked[] {
  const sign = LOWER_WINS[metric] ? 1 : -1;
  live.sort((a, b) =>
    moneyOf(a, metric).localeCompare(moneyOf(b, metric))
    || better(a.value, b.value, sign)
    || (b.row.impressions ?? 0) - (a.row.impressions ?? 0)
    || a.row.adId.localeCompare(b.row.adId));
  let first = 0;
  live.forEach((r, i) => {
    const prev = live[i - 1];
    if (!prev || moneyOf(prev, metric) !== moneyOf(r, metric)) first = i;
    r.rank = i > first && prev!.value === r.value
      ? prev!.rank : i - first + 1;
  });
  return live;
}

export type Lift = { trait: TraitName; value: string; ads: number;
  /** For cpa: the currency the cost was read in. */
  currency?: string;
  /** The trait's figure over that of all ranked ads. For cpa, spend
   * over results on both sides; null when its ads got no result. */
  lift: number | null };

const sum = (a: Ranked[], f: (r: Ranked) => number) =>
  a.reduce((s, r) => s + f(r), 0);

/** The mean of a rate; for cpa, all the money over all the results. */
function figure(a: Ranked[], metric: Metric): number | null {
  if (metric !== "cpa") return sum(a, (r) => r.value!) / a.length;
  const got = sum(a, (r) => r.row.conversions!);
  return got > 0 ? sum(a, (r) => r.row.spend!) / got : null;
}

function byTrait(ranked: Ranked[]): Map<string, Ranked[]> {
  const groups = new Map<string, Ranked[]>();
  for (const r of ranked) {
    for (const t of TRAIT_NAMES) {
      const v = r.row.traits[t];
      if (v === undefined) continue;
      groups.set(`${t}\u0000${v}`, [...(groups.get(`${t}\u0000${v}`)
        ?? []), r]);
    }
  }
  return groups;
}

/** Lifts among ads whose money (if any) is one currency. */
function liftsOf(ranked: Ranked[], metric: Metric): Lift[] {
  const all = figure(ranked, metric);
  if (all === null || all === 0) return [];
  const out: Lift[] = [];
  for (const [k, g] of byTrait(ranked)) {
    if (g.length < 2) continue;
    const [trait, value] = k.split("\u0000") as [TraitName, string];
    const own = figure(g, metric);
    out.push({ trait, value, ads: g.length,
      lift: own === null ? null : own / all,
      ...(metric === "cpa" ? { currency: g[0]!.row.currency } : {}) });
  }
  const dir = LOWER_WINS[metric] ? 1 : -1;
  return out.sort((a, b) => better(a.lift, b.lift, dir)
    || a.trait.localeCompare(b.trait) || a.value.localeCompare(b.value));
}

/** Lift of each trait value with two ads. For cpa a lift under 1 is
 * the good side; the best comes first, currency by currency. */
export function traitLift(ranked: Ranked[],
  metric: Metric = DEFAULTS.metric): Lift[] {
  const money = [...new Set(ranked.map((r) => moneyOf(r, metric)))].sort();
  return money.flatMap((m) =>
    liftsOf(ranked.filter((r) => moneyOf(r, metric) === m), metric));
}

/** A next-brief seed: traits to keep and one to try. No creative text. */
export type BriefSeed = { seed: number; keep: Partial<Record<TraitName,
  string>>; vary: TraitName | null; because: string };

/** Up to `n` seeds: each keeps one winner's traits, varies one. */
export function briefSeeds(ranking: Ranking, n = 3): BriefSeed[] {
  const wins = ranking.ranked.filter((r) => !r.tired && r.value !== null)
    .sort((a, b) => a.rank - b.rank);
  const seeds: BriefSeed[] = [];
  const used = new Set<string>();
  for (const w of wins) {
    if (seeds.length >= n) break;
    const sig = JSON.stringify(TRAIT_NAMES.map((t) => w.row.traits[t]));
    if (used.has(sig) || Object.keys(w.row.traits).length === 0) continue;
    used.add(sig);
    const names = TRAIT_NAMES.filter((t) => w.row.traits[t] !== undefined);
    const vary = names.length > 1 ? names[seeds.length % names.length]!
      : null;
    const keep = { ...w.row.traits };
    if (vary) delete keep[vary];
    seeds.push({ seed: seeds.length + 1, keep, vary,
      because: `rank ${w.rank} of ${ranking.ranked.length}` });
  }
  return seeds;
}
