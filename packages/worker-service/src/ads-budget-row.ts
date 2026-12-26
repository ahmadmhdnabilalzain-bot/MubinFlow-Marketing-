// A campaign already running keeps its cap when the client changes the
// budget. The account manager is told on one row a campaign, whose words
// follow the state as it now is; it closes when the two agree again, or
// when the campaign's pause is confirmed. A raised budget may be declined
// with words. Money over the budget is told again by the clock, and a
// declared figure is checked against what the campaign then spends.
import { createHash } from "node:crypto";
import {
  marketingHeldAlarm, marketingHeldOver,
} from "@payroll/marketing/marketing";
import {
  addDays, gulfDate, makePlan, type AdsRun,
} from "./ads-core";
import { budgetSays, stoppedSays } from "./ads-budget-say";
import type { AdsPlan, AdsPlatform, AdsPorts } from "./ads-ports";
import { RUN, type RunState } from "./ads-run";
import {
  countsLive, settle, switchKey, SWITCH, wanted, want, type Switch,
} from "./ads-switch";
import type { JobEnv } from "./jobs";

const WHAT = "your ad budget";
const subjectOf = (order: string, x: AdsPlatform) => "ads budget "
  + createHash("sha256").update(`${order}/${x}`).digest("hex")
    .slice(0, 16);

const rowOf = (e: JobEnv, client: string, subject: string) =>
  e.host.ports.store.get(client, "alarm", `talk-held/${subject}`);

/** Raises or brings up the row, and keeps on it the figure a done must
 * name. */
async function tellRow(e: JobEnv, client: string, subject: string,
  figures: string, at: string, agreedAed: number, over: boolean) {
  const store = e.host.ports.store;
  if (!await marketingHeldAlarm(store, client, subject, WHAT, figures, at,
    "ads", "account-manager", over ? "ads-over-budget" : undefined)) {
    throw new Error(`nobody was told of ${subject}`);
  }
  for (let go = 0; go < 3; go += 1) {
    const got = await rowOf(e, client, subject);
    if (!got.ok) break;
    if (got.record.agreedAed === agreedAed) return;
    if ((await store.replace(client, "alarm",
      { ...got.record, agreedAed }, got.version)).ok) return;
  }
  throw new Error(`the figure of ${subject} could not be kept`);
}

async function endRow(e: JobEnv, client: string, subject: string,
  why: string, at: string) {
  if (!await marketingHeldOver(e.host.ports.store, client, subject, why,
    at)) throw new Error(`${subject} could not be closed`);
}

/** The platform's own state says paused or ended: nothing short of it,
 * a pause call's answer included, ends a row. */
async function confirmed(p: AdsPorts, s: Switch) {
  if (wanted(s) !== "ended" || countsLive(s) || !p.run.status) return false;
  const seen = await p.run.status(s.client, s.order, s.platform,
    s.built.campaignId).catch(() => "unknown");
  return seen === "paused" || seen === "ended";
}

const campaignOf = (r: AdsRun, x: AdsPlatform) => r.e.records.get<Switch>(
  SWITCH, switchKey(r.client, r.order, r.s.built[x]?.campaignId ?? ""));

/** A "done" on the row: the figure now set, or, at 0, the manager's pause,
 * which is made here. */
async function declared(r: AdsRun, subject: string, x: AdsPlatform) {
  const got = await rowOf(r.e, r.client, subject);
  const a = got.ok ? got.record.answer : undefined;
  if (a?.reply?.do !== "done") return;
  const id = r.s.built[x]!.campaignId;
  if (a.reply.dailyAed === 0) {
    await want(r.e, r.client, r.order, id, (s) => {
      s.holds.manager ??= a.at; });
    await settle(r.e, r.p, r.client, r.order, id, r.at);
  } else if (a.at > (r.s.setByHand?.[x]?.at ?? "")) {
    (r.s.setByHand ??= {})[x] = { aed: a.reply.dailyAed, at: a.at };
  }
}

/** Compares the budget the client now asks, and what is spent, with what
 * each launched campaign has set, before anything else a pass does. */
export async function budgetCheck(r: AdsRun) {
  const old = r.s.plan;
  if (!old || !Object.keys(r.s.launched).length) return;
  await budgetRows(r, old, makePlan(r.order, r.cfg.form, r.s.linked,
    addDays(gulfDate(r.at), 1), r.at, r.s.planNo ?? 1));
}

/** Brings each running campaign's row up to the plan `now` asks for. */
async function budgetRows(r: AdsRun, old: AdsPlan, now: AdsPlan) {
  const rs = await r.e.records.get<RunState>(RUN, `${r.client}/${r.order}`);
  let over = false;
  for (const was of old.platforms) {
    const x = was.platform;
    if (!r.s.launched[x]) continue;
    const subject = subjectOf(r.order, x);
    const next = now.platforms.find((p) => p.platform === x);
    const aed = next?.dailyAed ?? 0;
    if ((r.s.agreed ??= {})[x]?.aed !== aed) {
      r.s.agreed[x] = { aed, at: r.at };
    }
    await declared(r, subject, x);
    const c = await campaignOf(r, x);
    if (c && await confirmed(r.p, c)) {
      // the client's figure changed since the manager stopped it
      const since = r.s.agreed[x]!.at;
      if (aed > 0 && c.holds.manager && since > c.holds.manager) {
        await tellRow(r.e, r.client, subject, stoppedSays(r, x, aed), r.at,
          aed, false);
        continue;
      }
      await endRow(r.e, r.client, subject,
        "the campaign's pause is confirmed", r.at);
      continue;
    }
    const says = budgetSays(r, was, next, rs?.days ?? {});
    over ||= says?.over === true;
    if (says) {
      await tellRow(r.e, r.client, subject, says.figures, r.at, aed,
        says.over || says.unread === true);
    } else {
      await endRow(r.e, r.client, subject,
        "the campaign and the budget agree again", r.at);
    }
  }
  if (over) r.s.overBudget = true;
  else delete r.s.overBudget;
}

/** A closed order's row ends with its campaign's confirmed pause; until
 * then it says the pause is not confirmed. */
export async function budgetClosed(e: JobEnv, p: AdsPorts,
  campaigns: Switch[], at: string) {
  const { client, order, platform: x } = campaigns[0]!;
  const subject = subjectOf(order, x);
  if (!(await rowOf(e, client, subject)).ok) return;
  const each = await Promise.all(campaigns.map((c) => confirmed(p, c)));
  if (each.every(Boolean)) {
    return endRow(e, client, subject,
      "the campaign is paused: the order is closed", at);
  }
  await tellRow(e, client, subject, "the order is closed and the pause is "
    + `not confirmed: the campaign may still spend (order ${order}, ${x})`,
  at, 0, true);
}
