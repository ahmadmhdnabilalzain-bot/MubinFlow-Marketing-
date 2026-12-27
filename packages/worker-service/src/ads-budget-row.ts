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
  budgetSays, closedSays, endedSays, plannedEnd, raiseSays, stoppedSays,
  unpausedSays, waitsSays,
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
const budgetSubject = (order: string, x: AdsPlatform | "closed") =>
  "ads budget " + createHash("sha256").update(`${order}/${x}`)
    .digest("hex").slice(0, 16);

const rowOf = (e: JobEnv, client: string, subject: string) =>
  e.host.ports.store.get(client, "alarm", `talk-held/${subject}`);

type Row = { figures: string; agreedAed: number;
  /** Answered and still so, it is asked again by the clock. */
  repeats: boolean;
  order: string;
  /** An urgent row is due no later than this. */
  dueBy?: string | undefined;
  noRun?: "stopped" | "crisis" };

/** Raises or brings up the row, and keeps on it what a done may name. */
async function tellRow(e: JobEnv, client: string, subject: string,
  at: string, row: Row) {
  const store = e.host.ports.store, { agreedAed, noRun, dueBy } = row;
  if (!await marketingHeldAlarm(store, client, subject, WHAT, row.figures,
    at, "ads", "account-manager",
    row.repeats ? "ads-over-budget" : undefined, undefined, undefined,
    row.order)) {
    throw new Error(`nobody was told of ${subject}`);
  }
  for (let go = 0; go < 3; go += 1) {
    const got = await rowOf(e, client, subject);
    if (!got.ok) break;
    const was = got.record;
    const answerBy = dueBy && dueBy < was.answerBy ? dueBy : was.answerBy;
    if (was.agreedAed === agreedAed && was.answerBy === answerBy
      && was.noRun === noRun) return;
    if ((await store.replace(client, "alarm",
      { ...was, agreedAed, answerBy, noRun }, got.version)).ok) return;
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
async function runsAnew(r: Pick<AdsRun, "e" | "p" | "client" | "order">,
  x: AdsPlatform, since: string) {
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

/** A campaign that was stopped, or is past its end: its row follows
 * whether the platform says it stopped and whether the client's figure
 * was raised since, whoever stopped it. True while it may still spend. */
async function stoppedRow(r: AdsRun, c: Switch, subject: string,
  aed: number, end: string) {
  const x = c.platform, held = stoppedAt(c);
  const done = held ? await confirmed(r.p, c) : await seenEnded(r.p, c);
  const from = r.s.atStop?.[x] ?? aed;
  const raised = aed > from
    && !await runsAnew(r, x, held ?? end);
  if (done && !raised) {
    await endRow(r.e, r.client, subject,
      "the campaign's stop is confirmed", r.at);
    return false;
  }
  const unsure = !held || c.holds.days ? endedSays(r, x, end)
    : unpausedSays(r, x);
  const figures = done ? stoppedSays(r, x, from, aed, held ?? end)
    : unsure + (raised ? `; ${raiseSays(from, aed, "day")}` : "");
  await tellRow(r.e, r.client, subject, r.at, { order: r.order, figures,
    agreedAed: aed, repeats: true, dueBy: done ? undefined : held,
    noRun: "stopped" });
  return !done;
}

/** One campaign's row; true where it spends over what is allowed. */
async function oneRow(r: AdsRun, was: AdsPlatformPlan,
  next: AdsPlatformPlan | undefined, rs: RunState | null | undefined) {
  const x = was.platform, subject = budgetSubject(r.order, x);
  const aed = next?.dailyAed ?? 0, before = r.s.agreed?.[x]?.aed;
  if (before !== aed) (r.s.agreed ??= {})[x] = { aed, at: r.at };
  await declared(r, subject, x);
  const c = await campaignOf(r, x), end = plannedEnd(r, was);
  // a day's grace: the run that stops it comes after this pass
  if (c && (stoppedAt(c) || gulfDate(r.at) > addDays(end, 1))) {
    // the lowest figure since the stop: any higher one is a raise
    if (before !== undefined) {
      (r.s.atStop ??= {})[x] = Math.min(r.s.atStop?.[x] ?? before, before,
        aed);
    }
    return stoppedRow(r, c, subject, aed, end);
  }
  const says = budgetSays(r, was, next, rs?.days ?? {}, rs?.part);
  if (says && c?.holds.crisis && !says.over && !says.unread) {
    await tellRow(r.e, r.client, subject, r.at, { order: r.order,
      agreedAed: aed,
      figures: waitsSays(r, x, aed), repeats: false, noRun: "crisis" });
  } else if (says) {
    await tellRow(r.e, r.client, subject, r.at, { order: r.order,
      figures: says.figures,
      agreedAed: aed, repeats: says.over || says.unread === true });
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

export type Raise = { from: number; to: number };

/** A month's budget raised since the order closed, from the lowest sum
 * since; none once a new order runs the platforms. */
export async function closedRaise(e: JobEnv, p: AdsPorts, client: string,
  order: string, plan: AdsPlan, closed: { at: string; lowest?: number }):
  Promise<Raise | undefined> {
  const form = (await p.order.config(client, order)).form;
  const to = form?.adBudget.monthlyAed ?? 0;
  const from = closed.lowest = Math.min(closed.lowest ?? plan.monthlyAed,
    to);
  if (to <= from) return undefined;
  for (const pp of plan.platforms) {
    if (await runsAnew({ e, p, client, order }, pp.platform, closed.at)) {
      return undefined;
    }
  }
  return { from, to };
}

/** A closed order's row ends with its campaign's confirmed pause; until
 * then it says the pause is not confirmed, and any raise. True where the
 * row is left open. */
export async function budgetClosed(e: JobEnv, p: AdsPorts,
  campaigns: Switch[], at: string, raise: Raise | undefined) {
  const { client, order, platform: x } = campaigns[0]!;
  const subject = budgetSubject(order, x);
  if (!(await rowOf(e, client, subject)).ok) return false;
  const each = await Promise.all(campaigns.map((c) => confirmed(p, c)));
  if (each.every(Boolean)) {
    await endRow(e, client, subject,
      "the campaign is paused: the order is closed", at);
    return false;
  }
  await tellRow(e, client, subject, at, { order, agreedAed: 0,
    repeats: true,
    noRun: "stopped", figures: "the order is closed and the pause is not "
      + `confirmed: the campaign may still spend (order ${order}, ${x})`
      + (raise ? `; ${raiseSays(raise.from, raise.to, "month")}` : "") });
  return true;
}

/** A raise on a closed order starts nothing: where no campaign's own row
 * carries it, one row says a new order is needed. */
export async function raisedAfterClose(e: JobEnv, client: string,
  order: string, raise: Raise | undefined, at: string) {
  const subject = budgetSubject(order, "closed");
  if (!raise) {
    return endRow(e, client, subject, "no raise is left to see to", at);
  }
  await tellRow(e, client, subject, at, { order, agreedAed: 0,
    repeats: false,
    noRun: "stopped", figures: closedSays(order, raise.from, raise.to) });
}
