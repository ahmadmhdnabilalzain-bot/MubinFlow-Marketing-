// Reads the daily readings the week and its baseline need, a key range
// for each platform, and rolls them up. Reads nothing else.
import type { MarketingPlatform } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingSocialRollWeek } from "./social-report-roll";
import {
  MARKETING_SOCIAL_REPORT_BASE_WEEKS, marketingSocialWeekBefore,
  marketingSocialWeekDays,
  type MarketingSocialDay, type MarketingSocialPlatformWeek,
} from "./social-report-types";

/** The weeks of a report for the platforms named, or why not. */
export async function marketingSocialReport(
  store: Pick<MarketingStoreOps, "range">, client: string, week: string,
  platforms: MarketingPlatform[]):
  Promise<{ ok: true; weeks: MarketingSocialPlatformWeek[] }
    | { ok: false; why: string }> {
  const days = marketingSocialWeekDays(week);
  const from = marketingSocialWeekDays(marketingSocialWeekBefore(week,
    MARKETING_SOCIAL_REPORT_BASE_WEEKS + 1))[0];
  if (days.length === 0 || !from) return { ok: false,
    why: `${week} is not a week like 2026-W49` };
  const weeks: MarketingSocialPlatformWeek[] = [];
  for (const p of platforms) {
    const r = await store.range(client, "daily-reading", {
      from: `${p}/${from}`, to: `${p}/${days[6]}`, limit: 1000 });
    if (!r.ok) return { ok: false, why: `the readings of ${p} cannot `
      + "be read" };
    const all: MarketingSocialDay[] = r.records.map((x) => ({ day: x.record.day,
      state: x.record.state, figures: x.record.figures }));
    weeks.push(marketingSocialRollWeek(p, week, all));
  }
  return { ok: true, weeks };
}
