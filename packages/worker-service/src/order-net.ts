// The net below every single mend. A paid order that is not delivered and
// not ended is cared for only by: an open row or matter nobody has answered,
// a clock that ends within a day or on a date the order's plan set, or an
// answer under an hour old, or a job running. A step whose agent was silent
// three times is not cared for, though it is asked again. A wait on the
// client is left three days. In every other state, known or not, it has one
// row for the account manager: the same row again, never a second, closed
// once cared for.
import { HELD_TO } from "../../../tools/lib/held-to.mjs";
import { closeOwed } from "./order-close";
import { filed, filer } from "./order-net-row";
import { CLIENT_STEPS, logoState } from "./logo-order";
import { logoEvents } from "./logo-store";
import { filmAwaited, oursHeld } from "./ads-waits";
import { noticeLate, OUR_AD } from "./delay-late";
import {
  marketingHeldAlarm, marketingHeldOver, marketingShown,
} from "@payroll/marketing/marketing";
import { marketingAnswerBy } from "@payroll/engine/marketing";
import {
  marketingPeriodKey, type MarketingPlanPeriod, type MarketingTask,
} from "@payroll/contract";
import { PLAN_DAYS, type AdsState } from "./ads-core";
import { logError } from "./error-log";
import type { JobEnv, JobState } from "./jobs";
import type { OrderRecord } from "./order-kind";
import { CLOSES_ITSELF } from "./queue-kinds";
import { isClientStep } from "./order-steps";
import {
  COLL as SCHEDULE, type ScheduleState,
} from "./schedule-core";
import { pieceTurn } from "./social-turn";
import { nextStep, type SearchOrder } from "./search-order";
import type { SocialRecord } from "./social-order-types";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

type Rec = Record<string, unknown> & { step?: string; closed?: boolean;
  done?: unknown; delivered?: boolean };
/** What of an undelivered order nothing will wake (`stuck`, by name), and
 * since when only the client is waited on ("" where nothing says). The
 * clocks that count are named one by one here; no other date does. */
type Held = { stuck: string[]; client: string | null };
type Kind = {
  /** Nothing is owed yet: the client has not paid. */
  unpaid(r: Rec): boolean;
  ended(r: Rec): boolean;
  held(r: Rec, now: number): Held;
};

const clear: Held = { stuck: [], client: null };
const stuck = (name: string): Held => ({ stuck: [name], client: null });
const client = (since: unknown): Held =>
  ({ stuck: [], client: typeof since === "string" ? since : "" });
const YOURS = ", your answer";
const BEFORE_PAYMENT = ["intake", "logo-job", "brief-confirm", "payment"];
const flow = {
  unpaid: (r: Rec) => BEFORE_PAYMENT.includes(r.step ?? ""),
  ended: (r: Rec) => r.closed === true || r.done === true
    || r.delivered === true,
};
const website: Kind = { ...flow, held: (r, now) => {
  const o = r as unknown as OrderRecord;
  // the pick lock
  if (o.until && Date.parse(o.until) > now) return clear;
  return o.waiting?.who === "client" || !o.waiting && isClientStep(o.step)
    ? client(o.since) : stuck(o.step);
} };

/** A logo has client steps of its own: its brief, its facts, its review. */
const logo: Kind = { ...website, held: (r, now) =>
  (CLIENT_STEPS as readonly string[]).includes(r.step ?? "")
    ? client((r as { since?: string }).since) : website.held(r, now) };

/** The review window of what was shown; past it, nothing wakes it. */
function shownFor(o: SocialRecord, shownAt: string | undefined,
  now: number): Held | "waits" {
  if (typeof o.answerHours !== "number") return client(shownAt);
  return shownAt && Date.parse(shownAt) + o.answerHours * HOUR > now
    ? "waits" : client(null);
}

/** Each piece by itself: a ready one never covers a stuck one, and its
 * day of posting wakes nothing. */
const social: Kind = { ...flow, held: (r, now) => {
  const o = r as unknown as SocialRecord;
  const out: Held = { stuck: [], client: null };
  // passed and waiting its turn behind one with the client or changing
  const asked = (o.pieces ?? []).some((p) => p.status === "waiting"
    || p.status === "revising");
  // the month is shown a day after the scripts' window: while one is with
  // the client, what is already made waits with it
  const reading = !o.making?.shownAt && o.scripts
    && Date.parse(o.scripts.deadline) + DAY > now
    && (o.pieces ?? []).some((p) => pieceTurn(p) === "client-script");
  for (const p of o.pieces ?? []) {
    if (p.status === "approved") continue;
    if (reading && p.status === "held" && p.check === "passed") continue;
    // our remade film asks the client; a film waiting for our own look
    // has its item on the team's page
    if (p.status === "waiting" && p.awaitsYes) {
      out.client = [out.client, p.shownAt ?? ""].filter(Boolean)
        .sort()[0] ?? "";
      continue;
    }
    if (p.status === "waiting" && p.lookAwaited) continue;
    if (asked && p.status === "held" && p.check === "passed") continue;
    const script = p.check === "script" && o.scripts
      && Date.parse(o.scripts.deadline) > now;
    if (script && pieceTurn(p) !== "client-script") continue;
    // within its window or past it, an open script is the client's
    if (pieceTurn(p) === "client-script") {
      out.client = [out.client, p.scripting!.openedAt].filter(Boolean)
        .sort()[0]!;
      continue;
    }
    const shown = pieceTurn(p) === "client-piece"
      ? shownFor(o, p.shownAt, now) : null;
    if (shown === "waits") continue;
    if (shown && typeof o.answerHours !== "number") {
      out.client = [out.client, shown.client].filter(Boolean)
        .sort()[0] ?? "";
    } else out.stuck.push(p.id);
  }
  // a month being made is shown by the end of its making window
  const making = o.making && !o.making.shownAt
    && Date.parse(o.making.deadline) > now;
  if (making && !(o.pieces ?? []).some((p) => p.status === "held"
    && (p.check === "unprepared" || p.check === "returned"))) return clear;
  if (o.pieces?.length) {
    const ready = o.pieces.every((p) => p.status === "approved");
    return ready ? stuck("delivery") : out;
  }
  if (!o.direction || o.direction.chosen) return stuck(o.step);
  const ideas = shownFor(o, o.direction.shownAt, now);
  return ideas === "waits" ? clear : ideas;
} };

/** A running campaign is watched to the end of the days its plan covers. */
const adsStep = (o: AdsState, now: number): Held => {
  // a step of the client's that failed on our side is ours until it passes
  if (["link", "creatives", "money"].includes(o.step)
    && !o.failures?.[o.step]) return client(o.since);
  return o.step === "running" && o.plan
    && Date.parse(o.plan.startDate) + PLAN_DAYS * DAY > now
    ? clear : stuck(o.step);
};

/** An ad held on our side is late on us, whatever step the others are at;
 * a film file awaited from the client raises no row. */
const ads: Kind = { ...flow, unpaid: () => false, held: (r, now) => {
  const o = r as unknown as AdsState;
  const step = filmAwaited(o) && !o.failures?.[o.step] ? clear
    : adsStep(o, now);
  return oursHeld(o).length
    ? { ...step, stuck: [...step.stuck, OUR_AD] } : step;
} };

const search: Kind = { ...flow,
  unpaid: (r) => (r as unknown as SearchOrder).paid === false,
  ended: (r) => r.closed === true || r.done === true
    || nextStep(r as unknown as SearchOrder) === null,
  held: (r, now) => {
    const o = r as unknown as SearchOrder;
    // the report waits for its month to end: nothing is ours to do yet
    const next = nextStep(o, new Date(now).toISOString());
    if (!next) return clear;
    return next.who === "client" ? client(o.shownAt) : stuck(next.id);
  } };

/** A post wakes its order at its own time, approved or handed to the
 * publisher; after the posts, the report does. A post not yet approved is
 * the client's turn. */
const schedule: Kind = { ...flow, unpaid: () => false, held: (r, now) => {
  const o = r as unknown as ScheduleState;
  const posts = Object.entries(o.planned ?? {});
  // the publisher is given an hour past the time to say it is out
  const due = posts.some(([id, p]) => o.sent?.[id]
    ? !o.sent[id].seen && Date.parse(p.publishAt) + HOUR > now
    : o.approvals?.[id] && Date.parse(p.publishAt) > now);
  if (due) return clear;
  // the client's yes is awaited by the content order: its row is the one
  if (posts.some(([id]) => !o.sent?.[id] && !o.approvals?.[id]
    && o.shownAt?.[id])) return clear;
  // the client links their accounts; with nothing planned yet the content
  // order's row is the one. A step that fails is ours until it passes
  if (!o.failures?.[o.step]) {
    if (o.step === "link") return client(o.since);
    if (o.step === "calendar" && posts.length === 0) return clear;
  }
  const report = o.reportAt && Date.parse(o.reportAt) > now
    && posts.every(([id]) => o.sent?.[id]);
  return report ? clear : stuck(o.step);
} };

/** Every order a client can buy. A logo order is kept as a website's. */
export const ORDER_KINDS: Record<string, Kind> = { "social-order": social,
  "website-order": website, "logo-order": logo, "ads-order": ads,
  "search-order": search, [SCHEDULE]: schedule };

const names = (text: string, order: string) =>
  text.split(/[^\w-]+/).includes(order);
const rowOf = (order: string) => `stands-still ${order}`;

type Matter = { order?: string; client?: string; status?: string;
  kind?: string; at: string; reasons?: string[] };

/** A row or a matter about the order still asks somebody, or was answered
 * within the hour. Null where the rows cannot be read. */
async function asked(e: JobEnv, client: string, order: string, now: number) {
  const fresh = (at?: string) => at !== undefined
    && now - Date.parse(at) < HOUR;
  const alarms = await e.host.ports.store.list(client, "alarm");
  if (!alarms.ok) return null;
  const mine = alarms.records.map((x) => x.record).filter((a) =>
    names(`${a.subject} ${a.figures}`, order));
  const own = mine.filter((a) => a.subject === rowOf(order));
  const other = mine.some((a) => !own.includes(a)
    && (!a.closedAt && !a.answer || fresh(a.answer?.at)));
  let matter = false;
  for (const { key, value: m } of await e.records.list<Matter>(
    "senior-queue", `${client}/`)) {
    if (CLOSES_ITSELF.has(m.kind ?? "")) continue;
    if (m.status !== "open" || m.order !== order
      && !names(`${key} ${m.reasons?.join(" ")}`, order)) continue;
    const work = await e.records.get<{ of?: string; done?: { at: string } }>(
      "senior-queue-work", key);
    matter ||= work?.of !== m.at || !work?.done || fresh(work.done.at);
  }
  return { own, cared: other || matter
    || own.some((a) => fresh(a.answer?.at)) };
}

/** A job of the order, whatever follows its name: the judge of a made
 * step has a job of its own (`website-order:<order>:judge:2`). */
const ofOrder = (job: string, order: string) =>
  job.split(":").includes(order);

/** Silent asks of one step after which the team is told of it. */
const SILENT_ASKS = 3;

/** The order's own job runs again by itself within the day (`near`). A
 * seat that stays silent is asked again too, and may be for ever: after
 * its third silence it cares for nothing, and `mute` says since when. */
async function retried(e: JobEnv, client: string, order: string,
  now: number) {
  const jobs = (await e.records.list<JobState>("job-state", `${client}/`))
    .map((x) => x.value).filter((j) => ofOrder(j.job, order)
      && j.nextTryAt !== undefined && Date.parse(j.nextTryAt) > now
      && Date.parse(j.nextTryAt) - now <= DAY);
  const mute = jobs.filter((j) => (j.silent ?? 0) >= SILENT_ASKS);
  return { near: mute.length < jobs.length,
    mute: mute.map((j) => j.silentSince ?? "").sort()[0] };
}

/** A job of this kind holds its lease: it is at work across this tick. */
async function running(e: JobEnv, client: string, kind: string) {
  const store = e.host.ports.store;
  const mine = { owner: `${e.owner}-net`, purpose: `job-${kind}` };
  const got = await store.acquireRunLease(e.host.run, client,
    { ...mine, ttlSeconds: 1 });
  if (!got.ok) return got.code === "lease-held";
  await store.releaseRunLease(e.host.run, client, mine);
  return false;
}

/** The words of a client wait past its three days; null within them. */
async function awaited(e: JobEnv, client: string, order: string,
  since: string, at: string) {
  const key = `${client}/${order}`;
  const seen = since || (await e.records.get<{ since: string }>("order-net",
    key))?.since || at;
  if (!since) await e.records.put("order-net", key, { since: seen });
  return Date.parse(at) - Date.parse(seen) < 3 * DAY ? null
    : `waiting for the client since ${seen.slice(0, 10)}: remind them.`;
}

/** What the team reads of an agent that stays silent. */
const mutes = (since: string) => `its agent has not answered since ${
  since.slice(0, 16).replace("T", " ")} UTC. It is asked again by itself; `
  + "find out why it is silent.";

async function one(e: JobEnv, client: string, order: string,
  name: string, rec: Rec, at: string) {
  const store = e.host.ports.store, now = Date.parse(at);
  const kind = ORDER_KINDS[name]!;
  const got = await asked(e, client, order, now);
  // unread rows are not "no rows": the next tick looks again
  if (got === null) return;
  // a monthly step waits for its date: the client is not kept waiting
  await noticeLate(e, { client, kind: name, order, step: rec.step ?? "",
    pieces: (rec as { pieces?: { id: string }[] }).pieces ?? [],
    stuck: kind.ended(rec) || kind.unpaid(rec) ? []
      : kind.held(rec, now).stuck.filter((x) => !x.startsWith("monthly")),
  }, at);
  const [row] = got.own;
  const open = row && !row.closedAt && !row.answer;
  const again = await retried(e, client, order, now);
  const cared = kind.ended(rec) || kind.unpaid(rec) || got.cared
    || await running(e, client, name) || again.near;
  const held = cared ? clear : kind.held(rec, now);
  const why = held.stuck.length
    ? again.mute !== undefined ? mutes(again.mute)
      : `nothing wakes ${held.stuck.join(", ")}. Make what is missing or `
        + "end the order."
    : held.client === null ? null
      : await awaited(e, client, order, held.client, at);
  // another rule's row is its own to close and to word
  const by = await filer(e, client, order);
  const theirs = by !== undefined && by !== name;
  if (why === null) {
    if (open && !theirs) {
      await marketingHeldOver(store, client, row.subject,
        "the order is cared for", at);
    }
    return;
  }
  const said = `order ${order} stands still at ${rec.step ?? "its step"}: `
    + why;
  if (open && (theirs || row.figures.startsWith(said))) return;
  // the same row, with how often it has been opened
  const times = row ? (row.history?.length ?? 0) + (open ? 1 : 2) : 1;
  await filed(e, client, order, name);
  // the client's own line says whose turn it is
  await marketingHeldAlarm(store, client, rowOf(order),
    held.stuck.length ? `order ${order}` : `order ${order}${YOURS}`,
    marketingShown(times > 1 ? `${said} (time ${times})` : said, 400), at,
    "run", HELD_TO, "step-stuck");
}

const FILE = "logo-order-file";
const RECORDS = [...Object.keys(ORDER_KINDS), FILE];

/** The one answer to "what is this order called": its sign-up id, and the
 * number of each job opened for it (a website's and a logo's records and
 * jobs are filed by job number). */
export const orderIds = (order: string,
  jobs: readonly { record: { number: string;
    order?: string | undefined } }[]) =>
  [order, ...jobs.filter((j) => j.record.order === order)
    .map((j) => j.record.number)];

type Order = { service?: string | undefined; paidAt?: string | undefined;
  planned?: string | undefined; period?: MarketingPlanPeriod | undefined };

/** A task that has moved, or is too young to have had to: filing one is
 * not working it. */
const worked = (t: MarketingTask, now: string) => t.state === "running"
  || t.state === "done" || t.state === "waiting-for-person"
  || (t.state === "blocked" && t.blockedReason === "consult")
  // one working day to start in
  || (t.state === "queued" && now < marketingAnswerBy(t.createdAt));

/** A tier order, sold with no service, has no machine of its own: the
 * team's work on its period, filed since it was paid, is its start. Null
 * where the tasks cannot be read. */
async function teamBegun(e: JobEnv, client: string, o: Order, at: string) {
  const key = o.planned ?? (o.period && marketingPeriodKey(o.period));
  if (o.service !== undefined || !key) return false;
  const got = await e.host.ports.store.list(client, "task");
  return got.ok ? got.records.some(({ record: t }) => t.period === key
    && Date.parse(t.createdAt) >= Date.parse(o.paidAt!)
    && worked(t, at)) : null;
}

/** The rule below, as the filer of its rows. */
const BEFORE = "unbegun";

/** A paid order no machine has begun an hour after its payment. */
async function unbegun(e: JobEnv, client: string, at: string) {
  const store = e.host.ports.store, now = Date.parse(at);
  const paid = await store.list(client, "signup-order");
  const jobs = await store.list(client, "job");
  if (!paid.ok || !jobs.ok) return;
  const states = await e.records.list<JobState>("job-state", `${client}/`);
  for (const { record: o } of paid.records) {
    const mine = await filer(e, client, o.id) === BEFORE;
    if (o.state !== "paid" || !o.paidAt) {
      if (mine) {
        await marketingHeldOver(store, client, rowOf(o.id),
          "the order no longer waits to start", at);
      }
      continue;
    }
    if (now - Date.parse(o.paidAt) < HOUR) continue;
    const ids = orderIds(o.id, jobs.records);
    let begun = states.some((s) => ids.some((id) =>
      ofOrder(s.value.job, id)));
    for (const c of RECORDS) {
      for (const id of ids) {
        begun ||= await e.records.get(c, `${client}/${id}`) !== undefined;
      }
    }
    const team = begun ? false : await teamBegun(e, client, o, at);
    if (team === null) continue;
    if (begun || team) {
      // a row filed before its machine began is over
      if (mine) {
        await marketingHeldOver(store, client, rowOf(o.id),
          "its work has begun", at);
      }
      continue;
    }
    const got = await asked(e, client, o.id, now);
    // a row that names the order by its job number asks of it too
    let told = false;
    for (const id of ids.slice(1)) {
      told ||= (await asked(e, client, id, now))?.cared ?? true;
    }
    if (got === null || got.cared || told) continue;
    const [row] = got.own;
    if (row && !row.closedAt && !row.answer) continue;
    await filed(e, client, o.id, BEFORE);
    await marketingHeldAlarm(store, client, rowOf(o.id), `order ${o.id}`,
      marketingShown(`order ${o.id} stands still: paid ${
        o.paidAt.slice(0, 10)}, and no machine has begun it.`, 400), at,
      "run", HELD_TO, "step-stuck");
  }
}

/** A logo order whose makers cannot serve is listed to no job, so it has
 * no record of its own: its events say whose turn it is. */
async function unmade(e: JobEnv, client: string, at: string) {
  for (const { key } of await e.records.list(FILE, `${client}/`)) {
    const order = key.slice(client.length + 1);
    if (await e.records.get("logo-order", key)) continue;
    const step = logoState(await logoEvents(e.records).list(client, order),
      at).step;
    const ours = step !== "done"
      && !(CLIENT_STEPS as readonly string[]).includes(step);
    await noticeLate(e, { client, kind: "logo-order", order, step,
      pieces: [], stuck: ours ? [step] : [] }, at);
  }
}

/** Run at every tick, after the order machines had their turn. */
export async function orderNet(e: JobEnv, client: string, at: string) {
  await closeOwed(e, client, at, Object.keys(ORDER_KINDS)).catch((x: unknown) =>
    logError(x, { client, job: "order-net", ts: at }));
  await unbegun(e, client, at).catch((x: unknown) =>
    logError(x, { client, job: "order-net", ts: at }));
  await unmade(e, client, at).catch((x: unknown) =>
    logError(x, { client, job: "order-net", ts: at }));
  for (const collection of Object.keys(ORDER_KINDS)) {
    for (const { key, value } of await e.records.list<Rec>(collection,
      `${client}/`)) {
      await one(e, client, key.slice(client.length + 1), collection, value,
        at)
        .catch((x: unknown) =>
          logError(x, { client, job: "order-net", ts: at }));
    }
  }
}
