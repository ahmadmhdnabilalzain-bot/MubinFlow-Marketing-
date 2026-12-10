// Rates and the trend over runs. Per language and per product (never
// blended: a strong English result must not cover an Arabic gap), the
// mention rate and the own-site citation rate over answers that came
// back, shown with counts. Failed runs are counted apart and left out
// of every rate. A rate is written as "not named in N of N" when the
// brand never appears, and a trend needs at least two dated points
// with at least MIN_ANSWERS answers each, else it says so
// (skills/ai-search/measurement.md, read 2026-12-10).
import type {
  MarketingAiAnswerLanguage, MarketingAiRecord,
} from "./ai-answer-types";

export const MARKETING_AI_MIN_ANSWERS = 5;

export type MarketingAiRates = {
  language: MarketingAiAnswerLanguage;
  product: string;
  answers: number;
  failed: number;
  named: number;
  ownCited: number;
  mentionRate: number | null;
  citationRate: number | null;
  /** Mean place when named (1 is first), null when never named. */
  meanPosition: number | null;
  /** Rivals by answers naming them, most first. */
  competitors: { name: string; answers: number }[];
  /** Cited domains by answers citing them, most first. */
  topDomains: { domain: string; answers: number }[];
  /** Plain words for a report. */
  line: string;
};

const ratio = (n: number, d: number): number | null =>
  d === 0 ? null : Math.round((n / d) * 10000) / 10000;

function tally(m: Map<string, number>, key: string): void {
  m.set(key, (m.get(key) ?? 0) + 1);
}

function ranked(m: Map<string, number>): [string, number][] {
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function lineFor(r: Omit<MarketingAiRates, "line">): string {
  const lang = r.language === "ar" ? "Arabic" : "English";
  if (r.answers === 0) {
    return `${lang}, ${r.product}: no answer came back (${r.failed} `
      + "failed); nothing can be said.";
  }
  const named = r.named === 0
    ? `not named in ${r.answers} of ${r.answers}`
    : `named in ${r.named} of ${r.answers}`;
  return `${lang}, ${r.product}: ${named}; own site cited in `
    + `${r.ownCited} of ${r.answers}; ${r.failed} failed.`;
}

/** Rates for one run or any chosen set of records. */
export function marketingAiRates(
  records: readonly MarketingAiRecord[],
): MarketingAiRates[] {
  const groups = new Map<string, MarketingAiRecord[]>();
  for (const r of records) {
    const k = `${r.language}\u0000${r.product}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups.values()].map(rates)
    .sort((a, b) => a.language.localeCompare(b.language)
      || a.product.localeCompare(b.product));
}

function rates(g: MarketingAiRecord[]): MarketingAiRates {
  const ok = g.filter((r) => r.read);
  const rivals = new Map<string, number>();
  const domains = new Map<string, number>();
  let named = 0, own = 0, places = 0;
  for (const r of ok) {
    const read = r.read!;
    if (read.named) { named++; places += read.position ?? 0; }
    if (read.ownCited) own++;
    for (const c of new Set(read.competitors)) tally(rivals, c);
    for (const d of new Set(read.sources.map((s) => s.domain))) {
      tally(domains, d);
    }
  }
  const base = { language: g[0]!.language, product: g[0]!.product,
    answers: ok.length, failed: g.length - ok.length, named,
    ownCited: own, mentionRate: ratio(named, ok.length),
    citationRate: ratio(own, ok.length),
    meanPosition: named === 0 ? null
      : Math.round((places / named) * 100) / 100,
    competitors: ranked(rivals).map(([name, answers]) =>
      ({ name, answers })),
    topDomains: ranked(domains).slice(0, 10).map(([domain, answers]) =>
      ({ domain, answers })) };
  return { ...base, line: lineFor(base) };
}

export type MarketingAiTrendPoint = { date: string; run: number;
  rates: MarketingAiRates };

export type MarketingAiTrend = {
  language: MarketingAiAnswerLanguage;
  product: string;
  points: MarketingAiTrendPoint[];
  /** Change in mention rate, last point less first; null if unread. */
  change: number | null;
  direction: "up" | "down" | "flat" | "not-enough-data";
  note: string;
};

/** Mention-rate trend per language and product over dated runs. A
 * change under 0.1 (ten points) is "flat": answers vary run to run. */
export function marketingAiTrend(
  records: readonly MarketingAiRecord[],
): MarketingAiTrend[] {
  const keys = new Map<string, MarketingAiRecord[]>();
  for (const r of records) {
    const k = `${r.language}\u0000${r.product}`;
    keys.set(k, [...(keys.get(k) ?? []), r]);
  }
  return [...keys.values()].map(trendOf)
    .sort((a, b) => a.language.localeCompare(b.language)
      || a.product.localeCompare(b.product));
}

function trendOf(g: MarketingAiRecord[]): MarketingAiTrend {
  const byPoint = new Map<string, MarketingAiRecord[]>();
  for (const r of g) {
    const k = `${r.date}\u0000${r.run}`;
    byPoint.set(k, [...(byPoint.get(k) ?? []), r]);
  }
  const all = [...byPoint.values()].map((rs) => ({
    date: rs[0]!.date, run: rs[0]!.run, rates: rates(rs) }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.run - b.run);
  const points = all.filter((p) =>
    p.rates.answers >= MARKETING_AI_MIN_ANSWERS);
  const base = { language: g[0]!.language, product: g[0]!.product,
    points: all };
  if (points.length < 2) {
    return { ...base, change: null, direction: "not-enough-data",
      note: `A trend needs two runs of at least `
        + `${MARKETING_AI_MIN_ANSWERS} answers; this has `
        + `${points.length}.` };
  }
  const a = points[0]!.rates.mentionRate!;
  const z = points[points.length - 1]!.rates.mentionRate!;
  const change = Math.round((z - a) * 10000) / 10000;
  const direction = Math.abs(change) < 0.1 ? "flat"
    : change > 0 ? "up" : "down";
  return { ...base, change, direction,
    note: `Mention rate ${a} to ${z} over ${points.length} runs `
      + `(${points[0]!.date} to ${points[points.length - 1]!.date}).` };
}
