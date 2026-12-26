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
  addDays, COLL, gulfDate, makePlan, type AdsRun, type AdsState,
} from "./ads-core";
import {
  budgetSays, endedSays, plannedEnd, stoppedSays, unpausedSays,
} from "./ads-budget-say";
import type {
  AdsPlan, AdsPlatform, AdsPlatformPlan, AdsPorts,
} from "./ads-ports";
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
 * name. `repeats`: answered and still so, it is asked again by the clock;
 * `dueBy`: an urgent row is due no later than this. */
async function tellRow(e: JobEnv, client: string, subject: string,
  figures: string, at: string, agreedAed: number, repeats: boolean,
  dueBy?: string) {
  const store = e.host.ports.store;
  if (!await marketingHeldAlarm(store, client, subject, WHAT, figures, at,
    "ads", "account-manager", repeats ? "ads-over-budget" : undefined)) {
    throw new Error(`nobody was told of ${subject}`);
  }
  for (let go = 0; go < 3; go += 1) {
    const got = await rowOf(e, client, subject);
    if (!got.ok) break;
    const was = got.record;
    const answerBy = dueBy && dueBy < was.answerBy ? dueBy : was.answerBy;
    if (was.agreedAed === agreedAed && was.answerBy === answerBy) return;
    if ((await store.replace(client, "alarm",
      { ...was, agreedAed, answerBy }, got.version)).ok) return;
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

const seenEnded = async (p: AdsPorts, c: Switch) => {
  const seen = await p.run.status?.(c.client, c.order, c.platform,
    c.built.campaignId).catch(() => "unknown");
  return seen === "paused" || seen === "ended";
};

/** A new order of the client that runs this platform since `since`. */
async function runsAnew(r: AdsRun, x: AdsPlatform, since: string) {
  for (const order of await r.p.order.orders(r.client)) {
    if (order === r.order) continue;
    const s = await r.e.records.get<AdsState>(COLL,
      `${r.client}/${order}`);
    if ((s?.launched[x]?.at ?? "") > since) return true;
  }
  return false;
}

/** When a campaign was stopped for good by us; a closed order's stop is
 * not one the client's budget is told against. */
function stoppedAt(c: Switch) {
  if (c.holds.closed || c.holds.retired) return undefined;
  return Object.entries(c.holds).filter(([k]) => k !== "crisis")
    .map(([, at]) => at).sort()[0];
}

/** A campaign the platform confirms stopped: its row ends, unless we
 * stopped it and the client's figure changed since. */
async function stoppedRow(r: AdsRun, c: Switch, subject: string,
  aed: number) {
  const x = c.platform, held = stoppedAt(c);
  if (held && aed > 0 && r.s.agreed![x]!.at > held
    && !await runsAnew(r, x, held)) {
    return tellRow(r.e, r.client, subject, stoppedSays(r, x, aed, held),
      r.at, aed, true);
  }
  await endRow(r.e, r.client, subject,
    "the campaign's pause is confirmed", r.at);
}

/** A campaign past its planned end, or one the daily run stopped: its
 * days are not read any more, only whether it still runs. */
async function ranOut(r: AdsRun, was: AdsPlatformPlan, c: Switch,
  subject: string, aed: number, stopped: string | undefined) {
  if (await seenEnded(r.p, c)) {
    return endRow(r.e, r.client, subject,
      "the platform says the campaign stopped", r.at);
  }
  const end = plannedEnd(r, was);
  await tellRow(r.e, r.client, subject, endedSays(r, was.platform, end,
    gulfDate(r.at) > end ? undefined : stopped), r.at, aed, true);
}

/** One campaign's row; true where it spends over what is allowed. */
async function oneRow(r: AdsRun, was: AdsPlatformPlan,
  next: AdsPlatformPlan | undefined, rs: RunState | null | undefined) {
  const x = was.platform, subject = subjectOf(r.order, x);
  const aed = next?.dailyAed ?? 0;
  if ((r.s.agreed ??= {})[x]?.aed !== aed) r.s.agreed[x] = { aed, at: r.at };
  await declared(r, subject, x);
  const c = await campaignOf(r, x);
  if (c && await confirmed(r.p, c)) {
    await stoppedRow(r, c, subject, aed);
    return false;
  }
  if (c?.holds.manager) {
    await tellRow(r.e, r.client, subject, unpausedSays(r, x), r.at, aed,
      true, c.holds.manager);
    return true;
  }
  const stopped = rs?.paused[x]?.at;
  // a day's grace: the run that stops it comes after this pass
  if (c && (stopped || gulfDate(r.at) > addDays(plannedEnd(r, was), 1))) {
    await ranOut(r, was, c, subject, aed, stopped);
    return false;
  }
  const says = budgetSays(r, was, next, rs?.days ?? {}, rs?.part);
  if (says) {
    await tellRow(r.e, r.client, subject, says.figures, r.at, aed,
      says.over || says.unread === true);
  } else {
    await endRow(r.e, r.client, subject,
      "the campaign and the budget agree again", r.at);
  }
  return says?.over === true;
}

/** Brings each running campaign's row up to the plan `now` asks for. */
async function budgetRows(r: AdsRun, old: AdsPlan, now: AdsPlan) {
  const rs = await r.e.records.get<RunState>(RUN, `${r.client}/${r.order}`);
  let over = false;
  for (const was of old.platforms) {
    if (!r.s.launched[was.platform]) continue;
    const next = now.platforms.find((p) => p.platform === was.platform);
    over = await oneRow(r, was, next, rs) || over;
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
