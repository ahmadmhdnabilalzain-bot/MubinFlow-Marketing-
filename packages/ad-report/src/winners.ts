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
  /** An ad at or over this frequency is flagged tired. */
  maxFrequency: number };
export const DEFAULTS: WinnerOptions = { metric: "ctr",
  minImpressions: 1000, maxFrequency: 3 };

export type Ranked = { row: CreativeRow; value: number; rank: number;
  tired: boolean };
export type AdHeld = { row: CreativeRow; why: string };
export type Ranking = { ranked: Ranked[]; tooFew: AdHeld[];
  notMeasured: AdHeld[] };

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
    if (v === null) {
      out.notMeasured.push({ row, why: `${opt.metric} not measured` });
      continue;
    }
    live.push({ row, value: v, rank: 0, tired: row.frequency !== null
      && row.frequency >= opt.maxFrequency });
  }
  const sign = LOWER_WINS[opt.metric] ? 1 : -1;
  live.sort((a, b) => sign * (a.value - b.value)
    || (b.row.impressions ?? 0) - (a.row.impressions ?? 0)
    || a.row.adId.localeCompare(b.row.adId));
  live.forEach((r, i) => {
    r.rank = i > 0 && live[i - 1]!.value === r.value
      ? live[i - 1]!.rank : i + 1;
  });
  out.ranked = live;
  return out;
}

export type Lift = { trait: TraitName; value: string; ads: number;
  /** Mean metric of ads with it over the mean of all ranked ads. */
  lift: number };

/** Lift of each trait value (two ads of it and a nonzero mean). For
 *  cpa a lift under 1 is the good side; the best comes first. */
export function traitLift(ranked: Ranked[],
  metric: Metric = DEFAULTS.metric): Lift[] {
  if (ranked.length === 0) return [];
  const mean = (a: Ranked[]) =>
    a.reduce((s, r) => s + r.value, 0) / a.length;
  const all = mean(ranked);
  if (all === 0) return [];
  const groups = new Map<string, Ranked[]>();
  for (const r of ranked) {
    for (const t of TRAIT_NAMES) {
      const v = r.row.traits[t];
      if (v === undefined) continue;
      groups.set(`${t}\u0000${v}`, [...(groups.get(`${t}\u0000${v}`)
        ?? []), r]);
    }
  }
  const out: Lift[] = [];
  for (const [k, g] of groups) {
    if (g.length < 2) continue;
    const [trait, value] = k.split("\u0000") as [TraitName, string];
    out.push({ trait, value, ads: g.length, lift: mean(g) / all });
  }
  const dir = LOWER_WINS[metric] ? 1 : -1;
  return out.sort((a, b) => dir * (a.lift - b.lift)
    || a.trait.localeCompare(b.trait) || a.value.localeCompare(b.value));
}

/** A next-brief seed: traits to keep and one to try. No creative text. */
export type BriefSeed = { seed: number; keep: Partial<Record<TraitName,
  string>>; vary: TraitName | null; because: string };

/** Up to `n` seeds: each keeps one winner's traits, varies one. */
export function briefSeeds(ranking: Ranking, n = 3): BriefSeed[] {
  const wins = ranking.ranked.filter((r) => !r.tired);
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
