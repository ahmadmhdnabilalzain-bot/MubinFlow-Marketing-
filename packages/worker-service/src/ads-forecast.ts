// The forecast the ads plan carries: from the approved budget and the
// platform, a reach and click range read from the pack's rates, every
// figure an estimate with its source line, never a promise (owner's
// no-claim rule). A budget below a platform's own minimum is refused.
// The sector is recorded; the pack holds no sector rate (it says so),
// so the market-wide median is used and the table says that.
import {
  marketingRateReach, MarketingRateRow,
} from "@payroll/engine/marketing";
import type { MarketingRate } from "@payroll/engine/marketing";
import type { AdsPlan, AdsPlatform, AdsPlatformPlan } from "./ads-ports";

/** The dirham is pegged at 3.6725 to the dollar (costing pack,
 * currency-and-rounding.md, source S7). */
export const USD_AED = 3.6725;
const PEG = "https://centralbank.ae/en/forex-eibor/exchange-rates/";
const aed = (usd: number) => Math.round(usd * USD_AED * 100) / 100;

/** A figure range: always an estimate, never without a source. */
export type Range = { low: number; planning: number; high: number;
  unit: string; label: "estimate"; sources: string[] };
export type Minimum = { dailyAed: number; label: "estimate";
  sources: string[] };
export type ForecastPlatform = { platform: AdsPlatform; totalAed: number;
  dailyAed: number; days: number; impressions?: Range; clicks?: Range;
  minimum?: Minimum; refused?: string; notes: string[] };
/** When the first days run above range, the platform is paused. */
export type PauseRule = { afterDays: number; basis: string;
  rule: string };
export type AdsForecast = { label: "estimate"; made: string;
  sector?: string; platforms: ForecastPlatform[]; pause: PauseRule;
  notes: string[] };

type Row = { cpm?: MarketingRate; cpc?: MarketingRate; min?: Minimum };

const meta = (id: string, metric: "cpm" | "cpc", lo: number, mid: number,
  hi: number, src: string) => MarketingRateRow.parse({ id, platform: "meta",
  metric, low: aed(lo), planning: aed(mid), high: aed(hi),
  basis: "published", source: src, dateRead: "2026-12-11" });
const min = (usd: number | null, nativeAed: number | null, src: string):
  Minimum => ({ dailyAed: nativeAed ?? aed(usd ?? 0), label: "estimate",
  sources: [src, PEG] });

const YT =
  "https://support.google.com/google-ads/answer/13695777";
const TT =
  "https://ads.tiktok.com/help/article/budget-and-bidding-faq";
const SNAP =
  "https://developers.snap.com/marketing-api/Ads-API/ad-squads";
const IN = "https://business.linkedin.com/advertise/ads/"
  + "best-practices/maximize-your-budget";
const S15 = "https://www.superads.ai/facebook-ads-costs/cpm-cost-per-mille/"
  + "united-arab-emirates";
const S16 = "https://www.superads.ai/facebook-ads-costs/cpc-cost-per-click/"
  + "united-arab-emirates";
/** Rates held, by platform (each read on the page named, never typed
 * from memory): Meta UAE median CPM and CPC, December 2025 to November
 * 2026 (tier X, a vendor's model, so only a place-setting estimate);
 * the daily minimums the platforms' own pages give. */
export const FORECAST_ROWS: Partial<Record<AdsPlatform, Row>> = {
  meta: { cpm: meta("meta-cpm", "cpm", 6.7, 10.5, 17.4, S15),
    cpc: meta("meta-cpc", "cpc", 0.52, 0.71, 0.98, S16) },
  youtube: { min: min(5, null, YT) },
  tiktok: { min: min(50, null, TT) },
  linkedin: { min: min(10, null, IN) },
  snapchat: { min: min(null, 5, SNAP) },
};

const range = (r: MarketingRate, n: number, unit: string): Range | null => {
  const x = marketingRateReach(r, n);
  if (!x.ok) return null;
  return { low: x.fewest, planning: x.planning, high: x.most, unit,
    label: "estimate", sources: [r.source, PEG] };
};

function one(pp: AdsPlatformPlan): ForecastPlatform {
  const row = FORECAST_ROWS[pp.platform] ?? {};
  const out: ForecastPlatform = { platform: pp.platform,
    totalAed: pp.totalAed, dailyAed: pp.dailyAed, days: pp.days,
    notes: [] };
  if (row.min) {
    out.minimum = row.min;
    if (pp.dailyAed < row.min.dailyAed) out.refused = `AED `
      + `${pp.dailyAed} a day is under the platform's own minimum of AED `
      + `${row.min.dailyAed} a day (an estimate: ${row.min.sources[0]})`;
  }
  const imp = row.cpm && range(row.cpm, pp.totalAed, "impressions");
  const clk = row.cpc && range(row.cpc, pp.totalAed, "clicks");
  if (imp) out.impressions = imp;
  if (clk) out.clicks = clk;
  if (!imp && !clk) out.notes.push("the pack holds no sourced rate for "
    + "this platform, so no reach or click figure is shown");
  return out;
}

/** The forecast of a plan. Pure: the same plan gives the same table. */
export function forecastPlan(plan: Pick<AdsPlan, "platforms">,
  at: string, sector?: string): AdsForecast {
  return { label: "estimate", made: at.slice(0, 10),
    ...(sector ? { sector } : {}), platforms: plan.platforms.map(one),
    pause: { afterDays: 3, basis: "our own setting, not a rate",
      rule: "if the first days cost more per click or per thousand than "
        + "the high end of the range, the platform is paused and the "
        + "client is asked" },
    notes: ["every figure is an estimate from a published median, not a "
      + "promise of results", sector ? `sector ${sector}: the pack holds `
      + "no sector rate, so the market-wide median is used"
      : "no sector was given: the market-wide median is used"] };
}

/** What the first days showed on one platform. */
export type Seen = { days: number; spendAed: number; clicks: number;
  impressions: number };
/** The pause rule applied: which cost is above the range, or null. */
export function pauseKind(f: AdsForecast, platform: AdsPlatform,
  seen: Seen): { kind: "click" | "thousand"; high: number } | null {
  const p = f.platforms.find((x) => x.platform === platform);
  const row = FORECAST_ROWS[platform];
  if (!p || !row || seen.days < f.pause.afterDays || seen.spendAed <= 0) {
    return null;
  }
  if (row.cpc) {
    const per = seen.clicks > 0 ? seen.spendAed / seen.clicks : Infinity;
    if (per > row.cpc.high) return { kind: "click", high: row.cpc.high };
  }
  if (row.cpm && seen.impressions > 0) {
    const per = seen.spendAed / seen.impressions * 1000;
    if (per > row.cpm.high) return { kind: "thousand", high: row.cpm.high };
  }
  return null;
}

/** The pause rule applied: why the platform must pause, or null. */
export function pauseCheck(f: AdsForecast, platform: AdsPlatform,
  seen: Seen): string | null {
  const k = pauseKind(f, platform, seen);
  if (!k) return null;
  return k.kind === "click" ? `cost per click is above the range `
    + `(an estimate of up to AED ${k.high})`
    : `cost per thousand is above the range `
    + `(an estimate of up to AED ${k.high})`;
}

/** The platforms the forecast refuses, with the reason. */
export const refusals = (f: AdsForecast): string[] => f.platforms
  .filter((p) => p.refused).map((p) => `${p.platform}: ${p.refused}`);

const n = (x: number) => x.toLocaleString("en-GB");
/** The forecast table as plain lines, each with its source. */
export function forecastLines(f: AdsForecast, withSources = true):
string[] {
  const src = (x: string[]) => withSources
    ? `; source ${x.join(", ")}` : "";
  const out = [`Forecast (all figures are estimates, made ${f.made})`];
  for (const p of f.platforms) {
    for (const r of [p.impressions, p.clicks]) if (r) out.push(`${p.platform} `
      + `${r.unit}: ${n(r.low)} to ${n(r.high)}, planning ${n(r.planning)} `
      + `(estimate${src(r.sources)})`);
    if (p.minimum) out.push(`${p.platform} daily minimum: AED `
      + `${p.minimum.dailyAed} (estimate${src(p.minimum.sources)})`);
    if (p.refused) out.push(`${p.platform} refused: ${p.refused}`);
    for (const t of p.notes) out.push(`${p.platform}: ${t}`);
  }
  out.push(`Pause rule (${f.pause.basis}): after ${f.pause.afterDays} `
    + `days, ${f.pause.rule}`, ...f.notes);
  return out;
}
