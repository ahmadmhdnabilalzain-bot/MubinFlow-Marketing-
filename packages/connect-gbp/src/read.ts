// The reading side: `readResults` and `read` (questions `results`,
// `structure`, `account-state`). The answer is Google's data, passed
// on as data, with what Google did not give listed in `notRead`.
// A day metric whose value is left out of a dated figure is zero, by
// the time-series page; a day or a metric Google gave nothing for is
// not given, and is never shown as zero.
import { MarketingPlatformReadInput } from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
  type MarketingReadAnswer,
} from "@payroll/marketing/marketing";
import { asClient } from "./api";
import type { Ans, Json } from "./call";
import { daysBetween, dayBefore, isDay, minusDays } from "./days";
import { HOSTS, PLATFORM, type GbpCtx } from "./ctx";
import { DAY_GONE, DAY_METRICS, PAGE, READ_ON } from "./pages";
import { postFigures, reviewSummary, type NotRead } from "./read-more";
import { openSession, type Session } from "./session";

type Reads = Pick<MarketingConnector, "read" | "readResults">;
const MAX_SPAN = 366;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const part = (d: string) => d.split("-").map(Number) as [number, number,
  number];

function rangeQuery(from: string, to: string, metrics: readonly string[]) {
  const q = new URLSearchParams();
  metrics.forEach((m) => q.append("dailyMetrics", m));
  const [fy, fm, fd] = part(from), [ty, tm, td] = part(to);
  q.set("dailyRange.start_date.year", String(fy));
  q.set("dailyRange.start_date.month", String(fm));
  q.set("dailyRange.start_date.day", String(fd));
  q.set("dailyRange.end_date.year", String(ty));
  q.set("dailyRange.end_date.month", String(tm));
  q.set("dailyRange.end_date.day", String(td));
  return q;
}

const dayOf = (d: Json) => `${String(d?.year).padStart(4, "0")}-`
  + `${String(d?.month).padStart(2, "0")}-${String(d?.day)
    .padStart(2, "0")}`;

/** The days, metric by metric, from the multi-series answer. */
function daysFrom(json: Json, from: string, to: string, asked:
  readonly string[]) {
  const span = daysBetween(from, to);
  const rows = new Map(span.map((d) => [d, {} as Record<string, number>]));
  const notRead: NotRead[] = [];
  const series: Json[] = (json.multiDailyMetricTimeSeries ?? []).flatMap(
    (m: Json) => m.dailyMetricTimeSeries ?? []);
  for (const metric of asked) {
    const s = series.filter((x) => x.dailyMetric === metric);
    const dated: Json[] = s.flatMap((x) => x.timeSeries?.datedValues
      ?? []);
    if (!s.length) {
      notRead.push({ what: metric, why: "Google gave no series for it" });
      continue;
    }
    const seen = new Set<string>();
    for (const dv of dated) {
      const day = dayOf(dv.date), n = dv.value === undefined ? 0
        : Number(dv.value);
      if (rows.has(day) && Number.isFinite(n)) {
        rows.get(day)![metric] = n; seen.add(day);
      }
    }
    const gap = span.length - seen.size;
    if (gap > 0) notRead.push({ what: metric, why: `${gap} of ${
      span.length} days not given by Google` });
  }
  return { days: [...rows].map(([day, figures]) => ({ day, figures })),
    notRead };
}

async function results(ctx: GbpCtx, client: string, from: string,
  to: string, only: readonly string[], maxPosts: number):
  Ans<{ answer: MarketingReadAnswer }> {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const s = o.session;
  const at = await ctx.o.clock.now();
  const q = rangeQuery(from, to, only);
  const r = await asClient(ctx, client, s, { method: "GET",
    url: `${HOSTS.perf}/locations/${s.location}:`
      + `fetchMultiDailyMetricsTimeSeries?${q}` });
  if (!r.ok) return r;
  const d = daysFrom(r.json, from, to, only);
  const rest = await extras(ctx, client, s, from, to, maxPosts);
  if (!rest.ok) return rest;
  const notRead: NotRead[] = [...d.notRead, ...rest.notRead, ...GONE];
  return marketingOk({ answer: { asData: true, platform: PLATFORM,
    data: { platform: PLATFORM, readAt: at.ok ? at.instant : "",
      span: { from, to }, source: { page: PAGE.perf, readOn: READ_ON },
      account: { id: s.account, location: s.location, name: s.title },
      days: d.days, reviews: rest.reviews, posts: rest.posts, notRead } } });
}

const GONE: NotRead[] = [...DAY_GONE.map((m) => ({ what: m, why: "marked "
  + "deprecated on the metric page, so not asked for" })),
{ what: "search keywords and audience figures", why: "no page for them "
  + "was read in this unit" }];

async function extras(ctx: GbpCtx, client: string, s: Session,
  from: string, to: string, maxPosts: number): Ans<{ reviews: unknown;
  posts: unknown; notRead: NotRead[] }> {
  const rv = await reviewSummary(ctx, client, s);
  if (!rv.ok) return rv;
  const ps = await postFigures(ctx, client, s, from, to, maxPosts);
  if (!ps.ok) return ps;
  return marketingOk({ reviews: rv.reviews, posts: ps.posts,
    notRead: ps.notRead });
}

function spanOk(from: unknown, to: unknown): string | undefined {
  if (!isDay(from) || !isDay(to) || from > to) return "platform or days";
  return daysBetween(from, to).length > MAX_SPAN ? "at most "
    + `${MAX_SPAN} days at a time (this connector's own bound)`
    : undefined;
}

async function structure(ctx: GbpCtx, client: string):
  Ans<{ answer: MarketingReadAnswer }> {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const s = o.session;
  return marketingOk({ answer: { asData: true, platform: PLATFORM, data: {
    account: s.account, location: s.location, title: s.title ?? "" } } });
}

/** The reading operations. */
export function gbpReads(ctx: GbpCtx): Reads {
  const run = async (client: string, from: string, to: string,
    only: readonly string[], max: number) => {
    const e = spanOk(from, to);
    return e ? bad(e) : results(ctx, client, from, to, only, max);
  };
  return {
    readResults: async (client, i) => i?.platform !== PLATFORM
      ? bad("platform") : run(client, i.from, i.to, DAY_METRICS, 25),
    read: async (client, input) => {
      const p = marketingParse(MarketingPlatformReadInput, input,
        "invalid-input");
      if (!p.ok) return bad("a read-only question");
      const v = p.value;
      if (v.platform !== PLATFORM) return bad("platform");
      if (v.question === "structure") return structure(ctx, client);
      if (v.question !== "results") return marketingRefuse(
        "operation-not-offered", `the question "${v.question}" is not `
        + "one this connector answers");
      const now = await ctx.o.clock.now();
      const to = v.to ?? dayBefore(now.ok ? now.instant : "1970-01-01");
      const only = v.metrics?.length ? v.metrics : DAY_METRICS;
      const wrong = only.filter((m) => !(DAY_METRICS as readonly string[])
        .includes(m));
      if (wrong.length) return bad(`unknown metrics: ${wrong}`);
      return run(client, v.from ?? minusDays(to, 27), to, only,
        Math.min(100, Number(v.params?.maxPosts) || 25));
    },
  };
}
