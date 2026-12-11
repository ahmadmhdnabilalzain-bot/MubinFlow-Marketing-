// Spend watcher: the five checks. Each takes one campaign's plan and
// its day rows and returns a finding with the figures, or nothing.
import type { SpendDay, SpendFinding, SpendPlan, SpendRules }
  from "./spend-watch-types";
import { costPerResult, daysBetween, fmt, minor, sumDays }
  from "./spend-watch-math";

type Make = (kind: SpendFinding["kind"], figures: string) => SpendFinding;
const cur = (p: SpendPlan) => p.currency;

/** Pacing: spend to date against spend due to date on a straight line.
 * "Ahead" and "behind" mean outside the margin; inside it is "on". */
export function paceStanding(plan: SpendPlan, days: readonly SpendDay[],
  today: string, rules: SpendRules) {
  if (plan.totalBudget === undefined) return null;
  const total = daysBetween(plan.startDate, plan.endDate) + 1;
  const done = Math.min(total, Math.max(0, daysBetween(plan.startDate,
    today) + 1));
  if (total < 1 || done < 1) return null;
  const due = Math.round(minor(plan.totalBudget) * done / total);
  const actual = sumDays(days.filter((d) => d.date <= today)).spend;
  const margin = Math.round(due * rules.paceMargin);
  const standing = actual > due + margin ? "ahead"
    : actual < due - margin ? "behind" : "on";
  return { standing, due, actual, margin, done, total } as const;
}

export function checkPace(plan: SpendPlan, days: readonly SpendDay[],
  today: string, rules: SpendRules, make: Make) {
  const p = paceStanding(plan, days, today, rules);
  if (!p || p.standing === "on") return null;
  return make("spend-pace", `${p.standing}: spent ${fmt(p.actual)} ${cur(plan)}`
    + `, due ${fmt(p.due)} by day ${p.done} of ${p.total}, margin `
    + `${fmt(p.margin)} (${rules.paceMargin * 100}%), budget `
    + `${fmt(minor(plan.totalBudget ?? 0))}.`);
}

/** A day above the daily cap; reports the worst such day. */
export function checkDaily(plan: SpendPlan, days: readonly SpendDay[],
  make: Make) {
  if (plan.dailyCap === undefined) return null;
  const cap = minor(plan.dailyCap);
  const over = days.filter((d) => minor(d.spend) > cap);
  if (over.length === 0) return null;
  const w = over.reduce((a, b) => b.spend > a.spend ? b : a);
  return make("spend-daily-cap", `${over.length} day(s) above the daily cap `
    + `of ${fmt(cap)} ${cur(plan)}; worst ${w.date}: ${fmt(minor(w.spend))}.`);
}

/** Lifetime spend at or above the cap. */
export function checkLifetime(plan: SpendPlan, days: readonly SpendDay[],
  make: Make) {
  if (plan.lifetimeCap === undefined) return null;
  const cap = minor(plan.lifetimeCap);
  const spent = sumDays(days).spend;
  if (spent <= cap) return null;
  return make("spend-lifetime-cap", `lifetime spend ${fmt(spent)} `
    + `${cur(plan)} is above the cap of ${fmt(cap)} (over by `
    + `${fmt(spent - cap)}).`);
}

/** Cost per result for the last full read day against the baseline of
 * the days before it. Needs a baseline with enough conversions. */
export function checkRise(plan: SpendPlan, days: readonly SpendDay[],
  today: string, rules: SpendRules, make: Make) {
  const last = days.filter((d) => d.date <= today).slice(-1)[0];
  if (!last) return null;
  const base = days.filter((d) => d.date < last.date
    && daysBetween(d.date, last.date) <= rules.baselineDays);
  const b = sumDays(base);
  const baseCpr = costPerResult(b.known, b.conversions);
  const nowCpr = last.conversions === null ? null
    : costPerResult(minor(last.spend), last.conversions);
  if (baseCpr === null || nowCpr === null
    || b.conversions < rules.baselineMinConversions) return null;
  if (nowCpr <= baseCpr * (1 + rules.cprRise)) return null;
  return make("spend-cost-rise", `cost per result ${fmt(nowCpr)} ${cur(plan)}`
    + ` on ${last.date} against baseline ${fmt(baseCpr)} (${b.conversions} `
    + `results over ${base.length} day(s)); rise `
    + `${Math.round((nowCpr / baseCpr - 1) * 100)}%, limit `
    + `${rules.cprRise * 100}%.`);
}

/** Spending past the threshold since the last conversion (or ever). */
export function checkNoResults(plan: SpendPlan, days: readonly SpendDay[],
  rules: SpendRules, make: Make) {
  let since = 0;
  let n = 0;
  for (const d of [...days].reverse()) {
    if (d.conversions === null || d.conversions > 0) break;
    since += minor(d.spend); n += 1;
  }
  if (since <= minor(rules.noConversionSpend)) return null;
  return make("spend-no-conversions", `${fmt(since)} ${cur(plan)} spent over`
    + ` ${n} day(s) with no conversion; threshold `
    + `${fmt(minor(rules.noConversionSpend))}.`);
}
