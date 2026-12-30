// The scheduling and campaigns order (LEDGER 5di, 4ry, 4re): the
// agency schedules and posts for the client, through the client's own
// linked accounts only, and only after the content order shows a piece
// approved (by the client, or by their silence there). A paid
// campaign runs in the client's own ad account on a budget the client
// signed in to approve; silence never approves money. Each tick takes
// the order as far as it goes: link, calendar, approve, post, campaign,
// monitor, report. Everything outside is a port; tests and live runs on
// fakes stand in for the real ones.
import { heldLine, heldPost } from "./schedule-post-holds";
import { postOf } from "./schedule-post-words";
import { delayMatter, delayed, delayPassed } from "./delay-lines";
import { deliveryHold } from "./talk-hold";
import { withOrderLock } from "./order-lock";
import { clearMatter, fileMatter } from "./team-matter";
import {
  freeInstants, STARTING_SLOTS, targetFault, periodBefore, periodRange,
} from "@payroll/marketing-connect-zernio";
import { marketingSchedulePrepublish } from "@payroll/marketing/marketing";
import { postUnitOf, type PostPayload } from "@payroll/marketing-queue";
import type { JobEnv, JobRan } from "./jobs";
import { closeWhenOver } from "./schedule-close";
import { campaign, monitor, report } from "./schedule-campaign";
import {
  COLL, fresh, gateCtx, gateOf, gulf, HOUR, MAX_TRIES, POST_TRIES, spent,
  tell, windowHours,
  type Run, type ScheduleConfig, type ScheduleState, type SchedulePorts,
  type Step, scheduleLock,
} from "./schedule-core";
import { syncPosts } from "./schedule-send";
import { confirmPosts } from "./schedule-post-confirm";
import { askTiktok } from "./schedule-post-tiktok";
import { heldBeforeQueue } from "./schedule-post-holds";
import { filmItems } from "./film-order";
import * as say from "./schedule-order-texts";

export * from "./schedule-core";

export const HOLDS = "schedule-hold";
export const NO_FORM = "no social form on the order";
export { runPostUnit } from "./schedule-send";

/** Posting accounts the client linked; one on a platform asked for. */
async function link(r: Run): Promise<"next" | "wait"> {
  const all = await r.p.zernio.accounts(r.cfg.profileId);
  const bad = targetFault(all.map((a) => ({ platform: a.platform,
    accountId: a.accountId })), all, r.cfg.profileId,
  r.cfg.agencyAccountIds);
  if (bad) throw new Error(`an account is not the client's: ${bad}`);
  const have = new Set(all.map((a) => a.platform));
  const missing = r.cfg.platforms.filter((x) => !have.has(x));
  r.s.linked = all;
  if (missing.length === 0 && all.length > 0) {
    r.s.baseline ??= await r.p.zernio.totals({ profileId: r.cfg.profileId,
      ...periodRange(periodBefore(r.cfg.periodStart, r.cfg.periodDays),
        r.cfg.periodDays) });
    return "next";
  }
  const fresh = missing.filter((m) => !r.s.asked.includes(m));
  if (fresh.length > 0) {
    const links = await Promise.all(fresh.map((m) =>
      r.p.connectUrl(r.client, r.order, m)));
    r.s.asked.push(...fresh);
    await tell(r, `link/${fresh.join("-")}`, say.linkAccounts(links));
  }
  return "wait";
}

/** A free Gulf time and the client's own account for every piece. A
 * piece goes out after its silence window could have ended, so that an
 * unanswered piece is approved before its time; one whose time went by
 * unsent is given a new time. */
async function calendar(r: Run): Promise<"next" | "wait"> {
  const pieces = await r.p.content(r.client, r.order);
  if (pieces.length === 0) return "wait";
  for (const x of pieces) r.s.shown[x.id] ??= x.fingerprint;
  const gone = (id: string) => !r.s.sent[id] && Date.parse(
    r.s.planned[id]!.publishAt) <= Date.parse(r.at);
  // a slot the month's calendar has since moved is taken up again
  const moved = (x: (typeof pieces)[number]) => !r.s.sent[x.id]
    && x.publishAt !== undefined
    && Date.parse(x.publishAt) > Date.parse(r.at)
    && Math.abs(Date.parse(x.publishAt)
      - Date.parse(r.s.planned[x.id]!.publishAt)) > 15 * 60_000;
  for (const x of pieces) if (r.s.planned[x.id]
    && (gone(x.id) || moved(x))) {
    (r.s.was ??= {})[x.id] = r.s.planned[x.id]!.publishAt;
    delete r.s.planned[x.id];
  }
  const taken = Object.values(r.s.planned).map((x) => new Date(x.publishAt));
  let made = 0;
  for (const x of pieces.filter((y) => !r.s.planned[y.id]
    && !spent(r.s, y.id))) {
    const mine = r.s.linked.filter((a) => a.platform === x.platform);
    const want = r.cfg.handles[x.platform];
    const acc = mine.find((a) => want !== undefined && a.username
      .replace(/^@/, "").toLowerCase() === want) ?? mine[0];
    const from = x.approval ? Date.parse(r.at) : Math.max(Date.parse(r.at),
      Date.parse(x.shownAt) + windowHours(r) * HOUR);
    // the month's own calendar decides the slot while it is ahead (4wm)
    const own = x.publishAt && Date.parse(x.publishAt) > Date.parse(r.at)
      ? new Date(x.publishAt) : undefined;
    const [t] = own ? [own]
      : freeInstants(STARTING_SLOTS, new Date(from), 1, taken);
    // a day shown that has passed: the client's yes gives the new one
    const lapsed = x.publishAt !== undefined && !own && !x.approval;
    if (!acc || !t || lapsed) continue;
    taken.push(t);
    r.s.planned[x.id] = { accountId: acc.accountId,
      publishAt: t.toISOString() };
    made++;
    const was = r.s.was?.[x.id];
    // one we hold past its time is given the next without a word
    if (was !== undefined && was !== t.toISOString()
      && (own || !r.s.held[x.id])) {
      delete r.s.was![x.id];
      await tell(r, `moved/${x.id}/${t.toISOString()}`,
        say.slotMoved(postOf(r.s, x.id), gulf(t.toISOString())));
    }
  }
  if (made > 0) {
    const times = Object.values(r.s.planned).map((x) => x.publishAt).sort();
    await tell(r, `calendar/${times.length}`, say.calendarReady(times.length,
      gulf(times[0]!)));
  }
  return "next";
}

/** Carries the content order's approval of each planned piece. The
 * content order is the only approver (the client's sign-in, or their
 * silence); scheduling reads it and never approves. A piece shown anew
 * is read anew: what was held of its earlier preview is dropped. */
async function approve(r: Run): Promise<"next" | "wait"> {
  const pieces = await r.p.content(r.client, r.order);
  const at = r.s.shownAt ??= {};
  for (const x of pieces) {
    if (at[x.id] !== undefined && at[x.id] !== x.shownAt) {
      r.s.shown[x.id] = x.fingerprint;
      delete r.s.approvals[x.id];
    }
    at[x.id] = x.shownAt;
    if (!r.s.planned[x.id] || r.s.approvals[x.id] || !x.approval) continue;
    r.s.approvals[x.id] = { ...x.approval,
      fingerprint: r.s.shown[x.id] ?? x.fingerprint };
  }
  return "next";
}

/** Clears each approved piece through the gate, then puts one unit in
 * the queue for it; a piece held waits, with its reasons. */
async function post(r: Run): Promise<"next" | "wait"> {
  const pieces = await r.p.content(r.client, r.order);
  // a post with no try left stays held: no further send, no new mail
  const ready = pieces.filter((x) => r.s.planned[x.id]
    && r.s.approvals[x.id] && !r.s.sent[x.id] && !spent(r.s, x.id));
  if (ready.length === 0) return "next";
  const talks = await deliveryHold(r.e, r.client, r.order);
  if (talks !== null) { r.s.held.post = [talks]; return "wait"; }
  delete r.s.held.post;
  const m = await r.p.maySpend(r.client, r.order, "post");
  if (!m.ok) { await tell(r, "pay", say.payFirst()); return "wait"; }
  const chosen = await askTiktok(r, ready);
  const res = marketingSchedulePrepublish(chosen.map((x) => gateOf(r, x)),
    gateCtx(r));
  // kept before anything is queued: a quick worker reads it at once
  await r.e.records.put(COLL, `${r.client}/${r.order}`, r.s);
  for (const x of res) {
    const piece = chosen.find((y) => y.id === x.piece)!;
    if (!x.clear) {
      r.s.held[piece.id] = x.findings.map((f) => f.code);
      await heldLine(r, piece.id, r.s.held[piece.id]!,
        heldPost(r, piece.id,
        [...r.s.held[piece.id]!, "check-refused"]));
      continue;
    }
    if (await heldBeforeQueue(r, piece)) continue;
    delete r.s.held[piece.id];
    const pl = r.s.planned[piece.id]!;
    await r.p.enqueue(postUnitOf(r.client, { piece: piece.id, platform:
      piece.platform, accountId: pl.accountId, publishAt: pl.publishAt,
    fingerprint: piece.fingerprint, caption: piece.caption,
    order: r.order, attempt: r.s.attempts[piece.id] ?? 0 },
    Date.parse(r.at)));
    r.s.sent[piece.id] = { at: r.at };
  }
  return "next";
}

const STEPS: [Step, (r: Run) => Promise<"next" | "wait">][] = [
  ["link", link], ["calendar", calendar], ["approve", approve],
  ["post", post], ["campaign", campaign], ["monitor", monitor]];

/** No social form on the order: no platform and no handle is known, so
 * nothing is linked, planned or posted. The refusal is named and filed
 * for the owner's list, as a held website order is (`held`). */
async function noForm(e: JobEnv, job: string, key: string, at: string):
  Promise<JobRan> {
  const was = await e.records.get<{ since: string }>(HOLDS, key);
  await e.records.put(HOLDS, key, { why: NO_FORM, since: was?.since ?? at });
  return { job, slot: NO_FORM, state: "held" };
}

async function one(e: JobEnv, p: SchedulePorts, client: string,
  order: string, at: string): Promise<JobRan | null> {
  const job = `schedule-order:${order}`;
  let cfg: ScheduleConfig;
  try { cfg = await p.config(client, order); } catch (x) {
    // a failed read of the order never stops the other jobs of the client
    await e.records.put("schedule-config-fault", `${client}/${order}`,
      { at, why: String((x as Error).message) });
    await fileMatter(e, `${client}/${order}/config`, {
      seat: "operations-manager", client, order,
      kind: "schedule-config-fault", at, reasons: [
        String((x as Error).message)] });
    return { job, slot: "config", state: "retrying" };
  }
  await clearMatter(e, `${client}/${order}/config`);
  if (cfg.closed) return null;
  const key = `${client}/${order}`;
  if (cfg.noForm) return noForm(e, job, key, at);
  const hold = await e.records.get<{ why: string; since: string;
    cleared?: string }>(HOLDS, key);
  if (hold && !hold.cleared) await e.records.put(HOLDS, key,
    { ...hold, cleared: at });
  const s = await e.records.get<ScheduleState>(COLL, key) ?? fresh(at);
  s.shown ??= {};
  const r: Run = { e, p, client, order, at, cfg, s };
  let waiting: Step | "" = "";
  try {
    await syncPosts(r);
    await confirmPosts(r);
    for (const [name, fn] of STEPS) {
      s.step = name;
      const got = await fn(r);
      if (s.failures[name]) {
        await delayPassed(e, client,
          delayMatter(`schedule-order:${order}`, name), at);
      }
      delete s.failures[name];
      if (got === "wait") {
        waiting ||= name;
        if (name === "link") break;
      }
    }
    if (waiting !== "link") {
      await report(r);
      await closeWhenOver(r);
    }
    await filmItems(r);
  } catch (x) {
    s.failures[s.step] = (s.failures[s.step] ?? 0) + 1;
    s.held[s.step] = [String((x as Error).message)];
    if (s.failures[s.step]! === MAX_TRIES) {
      await delayed(e, client, {
        matter: delayMatter(job, s.step), at,
        key: `schedule/${order}/gave-up/${s.step}` });
    }
    await e.records.put(COLL, key, s);
    return { job, slot: s.step, state: s.failures[s.step]! >= MAX_TRIES
      ? "gave-up" : "retrying", why: s.held[s.step]![0]! };
  }
  await e.records.put(COLL, key, s);
  const stuck = Object.keys(s.attempts).find((id) =>
    spent(s, id) && !s.sent[id]);
  if (stuck) return { job, slot: `post:${stuck}`, state: "gave-up",
    why: `post ${stuck} not sent after ${POST_TRIES} tries: ${
      (s.held[stuck] ?? []).join(", ")}` };
  return { job, slot: waiting || s.step, state: waiting === "" ? "done"
    : s.held.post || s.held.campaign ? "held"
      : waiting === "calendar" ? "waiting-time" : "waiting-client" };
}

/** Takes each scheduling order of a client forward as far as it goes. */
export async function scheduleOrderJobs(e: JobEnv, p: SchedulePorts,
  client: string, at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.orders(client)) {
    // the worker and the runner both come here: one at a time
    const ran = await withOrderLock(e.records,
      scheduleLock(client, order), () => one(e, p, client, order, at));
    if (ran) out.push(ran);
  }
  return out;
}

/** The clock's adapter: the order jobs' own signature. */
export const scheduleJobs = async (e: JobEnv, _row: unknown,
  client: string, at: string): Promise<JobRan[]> =>
  e.ports.scheduleOrders
    ? scheduleOrderJobs(e, e.ports.scheduleOrders, client, at) : [];
