// The search order as a job of the clock (LEDGER 5di, 4qp): each tick
// it takes every open search order of a client as far as it goes, with
// the real adapters of the host, keeps the order in the service's own
// records, and queues one plain message when the order reaches a client
// step, starts work, or is whole. No step waits on a person of ours.
import { rowSeat } from "@payroll/contract";
import { seatOf } from "./step-seats";
import { noteNudge, reminded } from "./silence-nudge";
import { delayMatter, delayed, delayPassed } from "./delay-lines";
import {
  marketingTalkReleased,
  marketingTalksHeldTold, marketingTalkWoken, marketingTalkRowsDone,
} from "@payroll/marketing/marketing";
import {
  changeMark, restMinutes, talkAnswered, WEEK_AT,
  unchanged,
} from "./stops";
import { clearMatter, FREES, spendMark, stoppedMatter }
  from "./team-matter";
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "./client-messages";
import { deliveryHold } from "./talk-hold";
import { clientTold } from "./client-told";
import { lessonsNote } from "./result-lessons-job";
import { withOrderLock } from "./order-lock";
import {
  barLinesFor, fileChannelFigures, fileHandOver, openClientRecord,
} from "./client-memory";
import { jobFailed, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import type { ServiceRecords } from "./records";
import { clientApprove, clientComment, searchLine, searchReportLink,
  type CommentAnswer } from "./search-client";
import { fixAct } from "./search-fix-step";
import { runWeekly, weeksDue } from "./search-weekly";
import {
  clientStep, newOrder, nextStep, tick, type Rules, type SearchBrief,
  type SearchOrder, type SearchPorts, release,
} from "./search-order";

const COLLECTION = "search-order";

/** What the host gives the job: the adapters and the approval rules. */
export type SearchJobPorts = SearchPorts & { rules: Rules };

const keyOf = (client: string, id: string) => `${client}/${id}`;

/** Starts an order (the chat calls this when the client chooses the
 * service); the same id is never started twice. */
export async function startSearchOrder(records: ServiceRecords,
  client: string, id: string, site: string, monthly: boolean,
  brief?: SearchBrief, languages?: SearchOrder["languages"]):
Promise<SearchOrder> {
  const had = await records.get<SearchOrder>(COLLECTION, keyOf(client, id));
  if (had) return had;
  const o = newOrder(id, client, site, monthly, brief, languages);
  await records.put(COLLECTION, keyOf(client, id), o);
  await openClientRecord(records, client);
  return o;
}

/** A step of the client's own, kept on the record (the chat and the
 * payment event call this). */
export async function recordClientStep(records: ServiceRecords,
  client: string, id: string, step: string, proof?: string) {
  return withOrderLock(records, lockOf(client, id), async () => {
    const o = await records.get<SearchOrder>(COLLECTION, keyOf(client, id));
    if (!o) return { ok: false as const, why: "no such order" };
    const r = clientStep(o, step, proof);
    if (r.ok) await records.put(COLLECTION, keyOf(client, id), o);
    return r;
  });
}

const lockOf = (client: string, id: string) =>
  `search/${keyOf(client, id)}`;

/** The outbox as the machine's `tell` door. */
const outbox = (e: JobEnv): NonNullable<SearchPorts["tell"]> => async (
  o, key, kind, line, at, link) => {
  await queueClientMessage(e, { client: o.client, key, kind, at, ...line,
    ...(link ? { link } : {}) });
};

const heard = (e: JobEnv): NonNullable<SearchPorts["heard"]> => (
  o, key, shownAt, now) => clientTold(e.host.ports, e.records, o.client,
  { base: key, keys: [key], shownAt, now });

const nudge = (e: JobEnv): NonNullable<SearchPorts["nudge"]> => ({
  reminded: (o, base, end, now) => reminded(e, o.client,
    { base, scope: `search/${o.id}`, end, now }),
  sent: (o, base, n) => noteNudge(e.records, o.client, base, n) });

/** Client memory for a search order: the hand-over joins the record, and
 * the month's report states the bar (its figures come from the
 * order's own Search Console read, filed first; English only, the
 * Arabic being held). */
const memory = (e: JobEnv): Pick<SearchPorts, "handedOver"
  | "barLine"> => ({
  handedOver: async (o, at) => {
    await fileHandOver(e.records, o.client, [{ id: `${o.id}/handover`,
      date: at.slice(0, 10), channel: "search", format: "change-set",
      idea: `search changes for ${o.site}`, hook: "the search pack" }]);
  },
  barLine: async (o, at) => {
    const c = o.facts?.searchConsole as Record<string, unknown> | undefined;
    const m: Record<string, number> = {};
    for (const k of ["clicks", "impressions"]) {
      if (typeof c?.[k] === "number") m[k] = c[k] as number;
    }
    if (Object.keys(m).length > 0) {
      await fileChannelFigures(e.records, o.client, at.slice(0, 7),
        "search", m);
    }
    const lines = await barLinesFor(e.records, o.client, at.slice(0, 7));
    // the month's results teach the agents (4wl); never fails the report
    await lessonsNote(e, o.client, "search", at.slice(0, 7), at,
      ["search"]);
    return lines.length ? `Against last period: ${lines.join("; ")}.` : "";
  } });

/** The client's act on the preview: approve it, or send comments (the
 * client app calls this; two rounds, then a new set is offered). */
export async function recordClientAct(e: JobEnv,
  client: string, id: string, at: string, act: { kind: "approve" }
    | { kind: "comment"; text: string }
    | { kind: "fix"; answer: "yes" | "no" | "rollback"; by?: string }):
  Promise<{ ok: true } | { ok: false; message: string }> {
  return withOrderLock(e.records, lockOf(client, id), () =>
    clientActs(e, client, id, at, act));
}

async function clientActs(e: JobEnv, client: string, id: string,
  at: string, act: Parameters<typeof recordClientAct>[4]):
  Promise<{ ok: true } | { ok: false; message: string }> {
  const o = await e.records.get<SearchOrder>(COLLECTION, keyOf(client, id));
  if (!o) return { ok: false, message: "no such order" };
  const ports = { tell: outbox(e) };
  let r: { ok: true } | CommentAnswer | { ok: false; why: string };
  if (act.kind === "approve") r = clientApprove(o);
  else if (act.kind === "fix") {
    r = await fixAct(o, ports, at, act.answer, act.by);
  } else r = await clientComment(o, ports, act.text, at);
  await e.records.put(COLLECTION, keyOf(client, id), o);
  if (r.ok) return { ok: true };
  return { ok: false, message: "message" in r ? r.message : r.why };
}

/** Says the filed report is ready, once: its key keeps a second send
 * from being queued, and the order keeps that it was said. */
async function tellReport(e: JobEnv, o: SearchOrder, at: string) {
  if (!o.report || o.report.told) return;
  await outbox(e)(o, `search/${o.id}/report`, "stage",
    searchLine("report"), at, searchReportLink(o));
  o.report.told = at;
  await e.records.put(COLLECTION, keyOf(o.client, o.id), o);
}

const words = (id: string) => marketingClientLine(`search.${id}`);

async function say(e: JobEnv, o: SearchOrder, id: string, at: string) {
  const w = words(id);
  await queueClientMessage(e, { client: o.client,
    key: `search/${o.id}/${id}`, kind: "stage", at, en: w.en, ar: w.ar });
}

/** A seat that fell silent on the order's talk is due: the order goes on
 * in this pass, resting or not, and that seat is asked. */
async function woke(e: JobEnv, o: SearchOrder, at: string) {
  let any = false;
  if (o.asking) {
    const next = await marketingTalkWoken(e.host.ports.store, o.client,
      o.asking, at);
    if (next !== o.asking) [o.asking, any] = [next, true];
  }
  for (const [i, t] of (o.talks ?? []).entries()) {
    const next = await marketingTalkWoken(e.host.ports.store, o.client, t,
      at);
    if (next !== t) { o.talks![i] = next; any = true; }
  }
  if (!any) return false;
  if (o.stuck) release(o);
  await e.records.put(COLLECTION, keyOf(o.client, o.id), o);
  return true;
}

async function one(e: JobEnv, p: SearchJobPorts, o: SearchOrder,
  at: string, out: JobRan[], again: boolean) {
  const was = o.done.length;
  if (o.talks) {
    o.talks = await Promise.all(o.talks.map((t) =>
      marketingTalkReleased(e.host.ports.store, o.client, t)));
  }
  const r = await tick(o, { ...p, tell: outbox(e), heard: heard(e),
    nudge: nudge(e),
    save: (x) => e.records.put(COLLECTION, keyOf(x.client, x.id), x),
    held: (client) => deliveryHold(e, client, o.id), ...memory(e),
    talkStore: e.host.ports.store }, at,
    p.rules, again || await wokenByHand(e, o, at));
  await marketingTalksHeldTold(e.host.ports.store, o.client, o.talks ?? [],
    `search order ${o.id}`, at, "search", o.id);
  await marketingTalkRowsDone(e.host.ports.store, o.client, o.talks ?? [],
    at);
  const rec = (state: JobRan["state"], slot: string) =>
    out.push({ job: `search-order:${o.id}`, slot, state });
  // the preview mail already tells the client what to do
  const fix = (id: string) => id.startsWith("fix-");
  if (r.waitingFor && r.waitingFor !== "client-approval"
    && !fix(r.waitingFor)) {
    if (r.waitingFor !== "payment" || await unpaid(e, o)) {
      await say(e, o, `msg.${r.waitingFor}`, at);
    }
  }
  else if (o.done.slice(was).some((id) => !fix(id))) {
    await say(e, o, "msg.working", at);
  }
  if (!nextStep(o, at)) await say(e, o, "msg.done", at);
  if (o.done.length > was) {
    delete o.stops;
    await delayPassed(e, o.client, delayMatter(delayJob(o), ""), at);
  }
  if (o.stuck) {
    o.stuckAt = at;
    o.mark = await changeMark(e, o.client);
  }
  await matterOf(e, o, at);
  await tellQuiet(e, o, at);
  await e.records.put(COLLECTION, keyOf(o.client, o.id), o);
  await tellReport(e, o, at);
  await tellReport(e, o, at);
  if (o.stuck) {
    // the step alone names the slot; the whole reason is the why
    out.push({ job: `search-order:${o.id}`, slot: o.stuck.split(":")[0]!,
      state: "gave-up", why: o.stuck });
    // a stop the client has heard of is not told again at each asking
    if (!again) await tellStop(e, o, at);
  }
  else if (r.held) {
    out.push({ job: `search-order:${o.id}`, slot: nextStep(o)!.id,
      state: "held", why: r.held });
  }
  else if (r.waitingFor) rec("waiting-client", r.waitingFor);
  else rec("done", nextStep(o)?.id ?? "whole");
}

/** The weekly notes of a monthly order that are due (S18): made from
 * what was read, queued once each, kept on the order. */
async function weekly(e: JobEnv, p: SearchJobPorts, o: SearchOrder,
  at: string, out: JobRan[]) {
  const made = await runWeekly(o, { tell: outbox(e), ...(p.week
    ? { week: p.week } : {}) }, at);
  if (made.length === 0) return;
  await e.records.put(COLLECTION, keyOf(o.client, o.id), o);
  for (const n of made) out.push({ job: `search-order:${o.id}`,
    slot: `weekly-${n}`, state: "done" });
}

/** Whether the order is still to be paid. A payment made at sign-up,
 * before the order could take it, is taken onto the order here. */
async function unpaid(e: JobEnv, o: SearchOrder): Promise<boolean> {
  if (o.paid) return false;
  const so = await e.host.ports.store.get(o.client, "signup-order", o.id);
  if (!so.ok) return so.code === "not-found";
  if (so.record.state !== "paid") return true;
  clientStep(o, "payment", so.record.id);
  return false;
}

const delayJob = (o: SearchOrder) => `search-order:${o.id}`;

/** How a stopped order stands, for the one place of delay lines. */
async function tellStop(e: JobEnv, o: SearchOrder, at: string) {
  await delayed(e, o.client, { matter: delayMatter(delayJob(o), ""), at,
    key: `delay/search/${o.id}`,
    again: (o.stops ?? 0) > 0,
    // the same count as a job's: three failures, then one a rest
    ...((o.stops ?? 0) + 3 >= WEEK_AT ? { team: true } : {}) });
}

const matterKey = (o: SearchOrder) =>
  `${o.client}/triage/search-order:${o.id}/stuck`;

/** A report that went out without its AI-answer check says so to the
 * client, and stands with the team. */
const shortOf = (o: SearchOrder): string | null =>
  (o.facts?.answers.state === "failed" ? `search-order:${o.id} report sent `
    + `without its AI-answer check: ${o.facts.answers.why}` : null);

/** What the team's matter says: why the order stands, or nothing where it
 * goes on. */
function standing(o: SearchOrder): string | null {
  if (o.stuck) return `search-order:${o.id} stopped: ${o.stuck}`;
  if (!o.quiet) return shortOf(o);
  return `search-order:${o.id} waits at ${o.quiet.step}: ${o.quiet.held
    ? "the draft is held by our review (4ts)" : "the seat gave no answer"}; `
    + "the clock asks again";
}

/** Tried out goes up; merely silent stays with the step's own agent. */
const ownerOf = (o: SearchOrder): string => (o.stuck || !o.quiet ? undefined
  : seatOf("search", o.quiet.step)) ?? "operations-manager";

/** The team's matter of an order that stands, cleared once it goes on. */
const matterOf = (e: JobEnv, o: SearchOrder, at: string) => {
  const why = standing(o);
  return why ? stoppedMatter(e, matterKey(o), { client: o.client,
    order: o.id, kind: "triage", at, reasons: [why, FREES],
    seat: rowSeat(ownerOf(o), `the search order ${o.id}`) })
    : clearMatter(e, matterKey(o));
};

/** A person marked the silent seat's matter done: ask at once. */
const wokenByHand = async (e: JobEnv, o: SearchOrder, at: string) =>
  Boolean(o.quiet) && await spendMark(e, matterKey(o), at);

/** The client hears once, when a second asking went unanswered too,
 * that the work is still on; the one place of delay lines says it, and
 * after a day that it is with our team. */
async function tellQuiet(e: JobEnv, o: SearchOrder, at: string) {
  if ((o.quiet?.tries ?? 0) < 2) return;
  await delayed(e, o.client, { matter: delayMatter(delayJob(o), ""), at,
    key: `delay/search/${o.id}/quiet` });
}

/** A stuck order rests, then has one more try by itself. */
async function rested(e: JobEnv, p: SearchJobPorts, o: SearchOrder,
  at: string): Promise<boolean> {
  // an order stuck before this rule starts its rest now
  const since = o.stuckAt ?? (o.stuckAt = at);
  const due = Date.parse(since) + restMinutes(o.stops ?? 0) * 60_000;
  // an answered talk, or the matter marked done, ends the rest
  const answered = await talkAnswered(e, o.client, since, o.id)
    || await spendMark(e, matterKey(o), at);
  let go = answered || Date.parse(at) >= due;
  // after a week of rest, only a change is worth paying for again
  if (go && !answered && await unchanged(e, o.client,
    { failures: (o.stops ?? 0) + 3, mark: o.mark ?? "" })) {
    go = false;
    o.stuckAt = at;
  }
  if (go) release(o);
  await e.records.put(COLLECTION, keyOf(o.client, o.id), o);
  return go;
}

/** Takes each open search order of a client forward as far as it goes. */
export async function searchJobs(e: JobEnv, _row: JobRow, client: string,
  at: string): Promise<JobRan[]> {
  const p = e.ports.searchOrders;
  if (!p) return [];
  const out: JobRan[] = [];
  for (const { key, value } of await e.records.list<SearchOrder>(
    COLLECTION)) {
    if (value.client !== client) continue;
    try {
      await withOrderLock(e.records, lockOf(client, value.id), async () => {
        // read again, now that no act can change it under us
        const o = await e.records.get<SearchOrder>(COLLECTION, key)
          ?? value;
        const again = await woke(e, o, at);
        if (!again && o.stuck && !await rested(e, p, o, at)) return;
        if (nextStep(o)) await one(e, p, o, at, out, again);
        if (weeksDue(o, at).length > 0) await weekly(e, p, o, at, out);
      });
    } catch (x) {
      out.push(jobFailed(`search-order:${value.id}`, client, at, x));
    }
  }
  return out;
}
