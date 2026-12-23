// Spend watcher: reads day rows against the plan and raises alarm
// records in the shape the existing alarms use, with the figures shown.
// The figures come from the rows; nothing here is written by an agent.
import { marketingAnswerBy } from "./figures-alarms";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { mapSpendCampaigns } from "./spend-campaign-map";
import type { CampaignLookup, SpendMapCode } from "./spend-campaign-map";
import { storeSpendAlarms } from "./spend-alarm-store";
import type { SpendAlarmStore } from "./spend-alarm-store";
import type { SpendAlarm, SpendAlarmKind, SpendDay, SpendFinding,
  SpendPlan, SpendRules } from "./spend-watch-types";
import { SPEND_RULES } from "./spend-watch-types";
import { campaignDays, fmt, minor, sumDays } from "./spend-watch-math";
import { checkDaily, checkLifetime, checkNoResults, checkPace, checkRise }
  from "./spend-watch-checks";


const WORDS: Record<SpendAlarmKind, string> = {
  "spend-pace": "Spend is off the planned pace",
  "spend-daily-cap": "A day's spend went above the daily cap",
  "spend-lifetime-cap": "Spend is above the lifetime cap",
  "spend-cost-rise": "Cost per result jumped against the recent baseline",
  "spend-no-conversions": "The campaign is spending with no conversions",
};

/** Every finding for the plans, from the day rows, as of `today`. */
export function spendFindings(plans: readonly SpendPlan[],
  rows: readonly SpendDay[], today: string,
  rules: SpendRules = SPEND_RULES): SpendFinding[] {
  const out: SpendFinding[] = [];
  for (const plan of plans) {
    const days = campaignDays(rows, plan.campaignId);
    const name = days[0]?.campaignName ?? plan.campaignId;
    const make = (kind: SpendAlarmKind, figures: string): SpendFinding =>
      ({ kind, campaignId: plan.campaignId, campaignName: name, figures });
    for (const f of [
      checkPace(plan, days, today, rules, make),
      checkDaily(plan, days, make),
      checkLifetime(plan, days, make),
      checkRise(plan, days, today, rules, make),
      checkNoResults(plan, days, rules, make),
    ]) if (f) out.push(f);
  }
  return out;
}

/** One alarm for each kind and subject; one already open is not raised
 * again. `open` is the keys ("kind/subject") of alarms still open. */
export function spendAlarms(client: string, findings: readonly SpendFinding[],
  raisedAt: string, open: readonly string[] = []): SpendAlarm[] {
  const seen = new Set(open);
  const out: SpendAlarm[] = [];
  for (const f of findings) {
    const subject = f.campaignId.slice(0, 80);
    const key = `${f.kind}/${subject}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      client, kind: f.kind, subject, raisedAt,
      answerBy: marketingAnswerBy(raisedAt),
      figures: `${f.campaignName}: ${f.figures}`.slice(0, 400),
      clientWords: `${WORDS[f.kind]} (${f.campaignName}). Your account `
        + "manager is looking at it and will say what changes.",
      owner: "performance-lead",
    });
  }
  return out;
}

/** Day rows to alarms in one step. */
export const spendWatch = (client: string, plans: readonly SpendPlan[],
  rows: readonly SpendDay[], today: string, raisedAt: string,
  open: readonly string[] = [], rules: SpendRules = SPEND_RULES) =>
  spendAlarms(client, spendFindings(plans, rows, today, rules), raisedAt,
    open);

/** What the host supplies to watch and keep alarms. */
export interface SpendWatchHost {
  lookup: CampaignLookup;
  store: SpendAlarmStore;
}

/** Maps platform ids to ours, judges the rows, and stores the alarms
 * not already open. Refuses, storing nothing, on an unmapped id. */
export async function spendWatchStored(client: string,
  plans: readonly SpendPlan[], rows: readonly SpendDay[], today: string,
  raisedAt: string, host: SpendWatchHost,
  rules: SpendRules = SPEND_RULES): Promise<
  { ok: true; alarms: SpendAlarm[] } | MarketingRefusal<SpendMapCode>> {
  const mapped = await mapSpendCampaigns(rows, host.lookup);
  if (!mapped.ok) return mapped;
  const open = await host.store.openKeys(client);
  const alarms = spendAlarms(client,
    spendFindings(plans, mapped.rows, today, rules), raisedAt, open);
  await storeSpendAlarms(host.store, client, alarms);
  return { ok: true, alarms };
}

/** The client's own monthly figure (LEDGER 4hn): the agency refuses a
 * spend that would take the month above it. `monthly` and `ask` are in
 * major units; `month` is YYYY-MM; the rows are the month's day rows. */
export function spendWithinMonthly(monthly: number, month: string,
  rows: readonly SpendDay[], ask: number):
  { ok: true; left: number } | MarketingRefusal<"over-monthly-figure"> {
  const spent = sumDays(rows.filter((r) => r.date.startsWith(month))).spend;
  const left = minor(monthly) - spent;
  // a figure that is not a number allows nothing
  if (!Number.isFinite(left) || !Number.isFinite(ask) || !(monthly > 0)
    || ask < 0 || minor(ask) > left) {
    return marketingRefuse("over-monthly-figure",
      `${fmt(spent)} spent of the client's ${fmt(minor(monthly))} for `
      + `${month}; ${fmt(minor(ask))} more is refused.`);
  }
  return { ok: true, left: (left - minor(ask)) / 100 };
}
