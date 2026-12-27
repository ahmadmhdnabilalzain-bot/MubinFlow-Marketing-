// The net below every single mend. A paid order that is not delivered and
// not ended is cared for only by: an open row or matter nobody has answered,
// a clock that ends within a day or on a date the order's plan set, or an
// answer under an hour old. In every other state, known or not, it has one
// row "stands still" for the account manager, closed once it is cared for.
import {
  marketingHeldAlarm, marketingHeldOver, marketingShown,
} from "@payroll/marketing/marketing";
import { PLAN_DAYS, type AdsState } from "./ads-core";
import { logError } from "./error-log";
import type { JobEnv, JobState } from "./jobs";
import type { OrderRecord } from "./order-kind";
import { COLL as SCHEDULE } from "./schedule-core";
import { nextStep, type SearchOrder } from "./search-order";
import type { SocialRecord } from "./social-order-types";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

type Rec = Record<string, unknown> & { step?: string; closed?: boolean;
  done?: unknown; delivered?: boolean };
/** How one kind of order is read; the rule itself is one for all. */
type Kind = {
  /** Nothing is owed yet: the client has not paid. */
  unpaid(r: Rec): boolean;
  ended(r: Rec): boolean;
  /** Ends of windows the record holds only as a start. */
  windows(r: Rec): number[];
};

const BEFORE_PAYMENT = ["intake", "logo-job", "brief-confirm", "payment"];
const flow: Kind = {
  unpaid: (r) => BEFORE_PAYMENT.includes(r.step ?? ""),
  ended: (r) => r.closed === true || r.done === true || r.delivered === true,
  windows: () => [],
};
/** A client's step of a website or logo order closes itself in 30 days. */
const website: Kind = { ...flow, windows: (r) => {
  const o = r as unknown as OrderRecord;
  return o.waiting?.who === "client" ? [Date.parse(o.since) + 30 * DAY] : [];
} };
/** A shown piece, or shown ideas, approve themselves after the window. */
const social: Kind = { ...flow, windows: (r) => {
  const o = r as unknown as SocialRecord;
  if (typeof o.answerHours !== "number") return [];
  const shown = [...o.pieces ?? [], ...o.direction ? [o.direction] : []]
    .filter((p) => !("status" in p) || p.status === "waiting");
  return shown.flatMap((p) => p.shownAt
    ? [Date.parse(p.shownAt) + o.answerHours! * HOUR] : []);
} };
/** A running campaign is watched to the end of the days its plan covers. */
const ads: Kind = { ...flow, unpaid: () => false, windows: (r) => {
  const o = r as unknown as AdsState;
  return o.step === "running" && o.plan
    ? [Date.parse(o.plan.startDate) + PLAN_DAYS * DAY] : [];
} };
const search: Kind = { ...flow,
  unpaid: (r) => (r as unknown as SearchOrder).paid === false,
  ended: (r) => r.closed === true
    || nextStep(r as unknown as SearchOrder) === null };

/** Every order a client can buy. A logo order is kept as a website's. */
export const ORDER_KINDS: Record<string, Kind> = { "social-order": social,
  "website-order": website, "logo-order": website, "ads-order": ads,
  "search-order": search,
  [SCHEDULE]: { ...flow, unpaid: () => false } };

/** Fields that hold a date the client or the plan set. */
const PLANNED = /deadline|until|from|day|date|publish|slot|^at$|^to$/i;
const ISO = /^\d{4}-\d\d-\d\d(T[\d:.]+(Z|[+-]\d\d:\d\d))?$/;

/** The record's own dates that the plan set. */
function planned(v: unknown, name = ""): number[] {
  if (typeof v === "string") {
    return PLANNED.test(name) && ISO.test(v) ? [Date.parse(v)] : [];
  }
  if (v === null || typeof v !== "object") return [];
  return Object.entries(v).flatMap(([k, x]) =>
    planned(x, Array.isArray(v) ? name : k));
}

const names = (text: string, order: string) =>
  text.split(/[^\w-]+/).includes(order);
const rowOf = (order: string) => `stands-still ${order}`;

type Matter = { order?: string; client?: string; status?: string;
  at: string; reasons?: string[] };

/** A row or a matter about the order still asks somebody, or was answered
 * within the hour. Null where the rows cannot be read. */
async function asked(e: JobEnv, client: string, order: string, now: number) {
  const fresh = (at?: string) => at !== undefined
    && now - Date.parse(at) < HOUR;
  const alarms = await e.host.ports.store.list(client, "alarm");
  if (!alarms.ok) return null;
  const mine = alarms.records.map((x) => x.record).filter((a) =>
    names(`${a.subject} ${a.figures}`, order));
  const own = mine.filter((a) => a.subject === rowOf(order)
    || a.subject.startsWith(`${rowOf(order)} #`));
  const other = mine.some((a) => !own.includes(a)
    && (!a.closedAt && !a.answer || fresh(a.answer?.at)));
  let matter = false;
  for (const { key, value: m } of await e.records.list<Matter>(
    "senior-queue", `${client}/`)) {
    if (m.status !== "open" || m.order !== order
      && !names(`${key} ${m.reasons?.join(" ")}`, order)) continue;
    const work = await e.records.get<{ of?: string; done?: { at: string } }>(
      "senior-queue-work", key);
    matter ||= work?.of !== m.at || !work?.done || fresh(work.done.at);
  }
  return { own, cared: other || matter
    || own.some((a) => fresh(a.answer?.at)) };
}

/** A clock that will wake the order: near, or on a planned date. */
async function clocked(e: JobEnv, client: string, order: string, kind: Kind,
  rec: Rec, now: number) {
  const dated = [...planned(rec), ...kind.windows(rec)].some((t) => t > now);
  if (dated) return true;
  const jobs = await e.records.list<JobState>("job-state", `${client}/`);
  return jobs.some(({ value: j }) => j.job.endsWith(`:${order}`)
    && j.nextTryAt !== undefined && Date.parse(j.nextTryAt) > now
    && Date.parse(j.nextTryAt) - now <= DAY);
}

async function one(e: JobEnv, client: string, order: string, kind: Kind,
  rec: Rec, at: string) {
  const store = e.host.ports.store, now = Date.parse(at);
  const got = await asked(e, client, order, now);
  // unread rows are not "no rows": the next tick looks again
  if (got === null) return;
  const open = got.own.filter((a) => !a.closedAt && !a.answer);
  if (kind.ended(rec) || kind.unpaid(rec) || got.cared
    || await clocked(e, client, order, kind, rec, now)) {
    for (const a of open) {
      await marketingHeldOver(store, client, a.subject,
        "the order is cared for", at);
    }
    return;
  }
  if (open.length > 0) return;
  const n = got.own.length;
  await marketingHeldAlarm(store, client,
    n ? `${rowOf(order)} #${n + 1}` : rowOf(order), `order ${order}`,
    marketingShown(`order ${order} stands still at ${rec.step ?? "its step"}:`
      + " nothing is asked and no clock wakes it. Make what is missing or "
      + "end the order.", 400), at, "run", undefined, "step-stuck");
}

/** Run at every tick, after the order machines had their turn. */
export async function orderNet(e: JobEnv, client: string, at: string) {
  for (const [collection, kind] of Object.entries(ORDER_KINDS)) {
    for (const { key, value } of await e.records.list<Rec>(collection,
      `${client}/`)) {
      await one(e, client, key.slice(client.length + 1), kind, value, at)
        .catch((x: unknown) =>
          logError(x, { client, job: "order-net", ts: at }));
    }
  }
}
