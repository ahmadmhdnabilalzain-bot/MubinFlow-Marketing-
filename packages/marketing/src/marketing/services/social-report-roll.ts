// The week's figures of one platform against the client's own earlier
// weeks. A day not read is left out, never counted as 0; a week with
// fewer than 4 days read is not judged; a figure the platform did not
// give on every day read is "not given", never filled in. The base and
// the days under it are shown with every change.
import {
  MARKETING_SOCIAL_REPORT_BASE_WEEKS, MARKETING_SOCIAL_REPORT_FLOWS,
  MARKETING_SOCIAL_REPORT_MIN_BASE_WEEKS, MARKETING_SOCIAL_REPORT_MIN_DAYS,
  marketingSocialWeekBefore, marketingSocialWeekDays,
  type MarketingSocialBase, type MarketingSocialChange,
  type MarketingSocialDay, type MarketingSocialFigure,
  type MarketingSocialPlatformWeek, type MarketingSocialReportFigure,
} from "./social-report-types";

const round = (n: number, dp = 2) => Math.round(n * 10 ** dp) / 10 ** dp;

type Sum = { total: number; days: number } | { why: string };

/** Adds a flow over the days read; not given if any read day lacks it. */
function sumFlow(days: MarketingSocialDay[],
  f: MarketingSocialReportFigure): Sum {
  let total = 0, n = 0;
  for (const d of days) {
    const v = d.figures?.[f];
    if (typeof v !== "number") {
      const why = v && typeof v === "object" ? v.notGiven : "no figure";
      return { why: `not given on ${d.day}: ${why}` };
    }
    total += v; n++;
  }
  return { total, days: n };
}

const readDays = (all: MarketingSocialDay[], week: string) => {
  const set = new Set(marketingSocialWeekDays(week));
  return all.filter((d) => set.has(d.day) && d.state === "read");
};

/** How a rate changed against its base. */
export function marketingSocialChange(rate: number, base: number):
  MarketingSocialChange {
  if (base === 0) return { pct: null, why: "the base is 0, so a change "
    + "in per cent is not given" };
  const pct = round((rate - base) / base * 100, 1);
  return { pct, direction: pct > 0 ? "up" : pct < 0 ? "down" : "level" };
}

function flowBase(all: MarketingSocialDay[], week: string,
  f: MarketingSocialReportFigure):
  MarketingSocialBase | { why: string } {
  const used: string[] = []; let total = 0, days = 0;
  for (let i = MARKETING_SOCIAL_REPORT_BASE_WEEKS; i >= 1; i--) {
    const w = marketingSocialWeekBefore(week, i), d = readDays(all, w);
    if (d.length < MARKETING_SOCIAL_REPORT_MIN_DAYS) continue;
    const s = sumFlow(d, f);
    if ("why" in s) continue;
    used.push(w); total += s.total; days += s.days;
  }
  return used.length < MARKETING_SOCIAL_REPORT_MIN_BASE_WEEKS
    ? { why: `fewer than ${MARKETING_SOCIAL_REPORT_MIN_BASE_WEEKS} `
      + "earlier weeks "
      + "of this client's own have enough days read" }
    : { weeks: used, days, total, rate: round(total / days) };
}

/** Followers is a level: its figure is the gain between the last day
 * read of the week and the last day read of the week before. */
function levelOf(all: MarketingSocialDay[], week: string): number | undefined {
  const d = readDays(all, week).filter((x) => typeof x.figures?.followers
    === "number").sort((a, b) => a.day < b.day ? 1 : -1)[0];
  return d ? d.figures!.followers as number : undefined;
}

function followers(all: MarketingSocialDay[], week: string):
  MarketingSocialFigure {
  const now = levelOf(all, week), before = levelOf(all,
    marketingSocialWeekBefore(week, 1));
  if (now === undefined || before === undefined) {
    return { state: "not-given", why: "followers were not read in this "
      + "week and the week before" };
  }
  const gain = now - before, used: string[] = []; let sum = 0;
  for (let i = MARKETING_SOCIAL_REPORT_BASE_WEEKS; i >= 1; i--) {
    const a = levelOf(all, marketingSocialWeekBefore(week, i));
    const b = levelOf(all, marketingSocialWeekBefore(week, i + 1));
    if (a === undefined || b === undefined) continue;
    used.push(marketingSocialWeekBefore(week, i)); sum += a - b;
  }
  const out = { state: "given" as const, figure: "followers" as const,
    total: gain, days: readDays(all, week).length, rate: gain };
  if (used.length < MARKETING_SOCIAL_REPORT_MIN_BASE_WEEKS) {
    return { ...out, change: { pct: null, why: "fewer than "
      + `${MARKETING_SOCIAL_REPORT_MIN_BASE_WEEKS} earlier weeks of `
      + "this client's "
      + "own have a followers reading at both ends" } };
  }
  const rate = round(sum / used.length);
  return { ...out, base: { weeks: used, days: used.length * 7, total: sum,
    rate }, change: marketingSocialChange(gain, rate) };
}

function flow(all: MarketingSocialDay[], week: string,
  f: MarketingSocialReportFigure):
  MarketingSocialFigure {
  const s = sumFlow(readDays(all, week), f);
  if ("why" in s) return { state: "not-given", why: s.why };
  const rate = round(s.total / s.days), b = flowBase(all, week, f);
  const base = "why" in b ? undefined : b;
  const change: MarketingSocialChange = "why" in b ? { pct: null, why: b.why }
    : marketingSocialChange(rate, b.rate);
  return { state: "given", figure: f, total: s.total, days: s.days, rate,
    ...(base ? { base } : {}), change };
}

/** The week of one platform, from its daily readings (this week's and
 * the earlier ones). A week with too few days read gives no figure. */
export function marketingSocialRollWeek(platform: string, week: string,
  all: MarketingSocialDay[]): MarketingSocialPlatformWeek {
  const days = readDays(all, week), want = marketingSocialWeekDays(week);
  const have = new Set(days.map((d) => d.day));
  const out: MarketingSocialPlatformWeek = { platform, week,
    daysRead: days.length,
    daysMissing: want.filter((d) => !have.has(d)),
    enough: days.length >= MARKETING_SOCIAL_REPORT_MIN_DAYS, figures: {} };
  if (!out.enough) return out;
  for (const f of MARKETING_SOCIAL_REPORT_FLOWS) {
    out.figures[f] = flow(all, week, f);
  }
  out.figures.followers = followers(all, week);
  return out;
}
