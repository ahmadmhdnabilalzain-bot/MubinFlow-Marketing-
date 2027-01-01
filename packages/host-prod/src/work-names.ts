// What one piece of work is, for every kind of unit. Each kind declares
// it from its own payload; a kind with no entry does not compile, and a
// payload that lacks a named field is refused at enqueue, never given a
// name it would share. A stop's row is filed and closed under this name.
import type { MarketingTask } from "@payroll/contract";
import type { FinishPayload } from "@payroll/marketing/marketing";
import type { PostPayload } from "@payroll/marketing-queue";

/** What each kind's unit carries, as its enqueue site writes it. */
export type Payloads = {
  "agent-run": { task: MarketingTask };
  "due-action": null;
  "daily-read": { platform: string; day: string };
  "post-read": { post: string; mark: string };
  "alarm-pass": null;
  "alert-pass": null;
  "grant-renewal": { platform: string };
  "payment-callback": { body: string; signature: string };
  "website-order-start": { order: string };
  "profile-study": { order: string };
  "finish-act": FinishPayload;
  "social-post": PostPayload;
};

export type UnitKind = keyof Payloads;

/** The work is the pass itself: one name for the client. */
const PASS = null;

const field = (of: unknown, name: string): string => {
  if (typeof of !== "string" || !of) {
    throw new Error(`the unit's payload names no ${name}`);
  }
  return of;
};

/** The payment a call-back is about: its checkout session, which the
 * provider keeps when it sends the event again. */
function paymentOf(body: string): string {
  const e = JSON.parse(field(body, "body")) as { id?: string;
    data?: { object?: { id?: string } }; session?: string };
  return field(e.data?.object?.id ?? e.session ?? e.id, "payment");
}

/** The stored timeline a film was made from, by its file's name. */
const cutOf = (ref: string) =>
  ref.slice(ref.lastIndexOf("/") + 1).replace(/\.[a-z0-9]+$/, "");

/** The placements a deliverable is for: one film's, or each picture's. */
const placed = (i: FinishPayload["input"]) =>
  [...(i.profile ? [i.profile] : []), ...[...i.profiles ?? []].sort()];

/** What a finishing act makes. A piece's id is its slot in a calendar
 * and comes again in another job or month, so the job (where the task
 * is billed to one) and the period stand before it; a draft is not the
 * deliverable, and each timeline and each profile is a deliverable of
 * its own. A fresh try has a new key and the same name. */
const made = (p: FinishPayload): string => [
  ...(p.run?.task?.jobNumber ? [p.run.task.jobNumber] : []),
  field(p.run?.task?.period, "period"),
  field(p.job?.piece, "piece"), field(p.job?.act, "act"),
  cutOf(field(p.input?.timeline, "timeline")), ...placed(p.input),
  ...(p.job?.engine === "draft" ? ["draft"] : []),
].join(".");

export const WORK: { [K in UnitKind]:
  ((p: Payloads[K]) => string) | typeof PASS } = {
  "agent-run": (p) => field(p.task?.id, "task"),
  "due-action": PASS,
  "daily-read": (p) => field(p.platform, "platform"),
  "post-read": (p) => `${field(p.post, "post")}.${field(p.mark, "mark")}`,
  "alarm-pass": PASS,
  "alert-pass": PASS,
  "grant-renewal": (p) => field(p.platform, "platform"),
  "payment-callback": (p) => paymentOf(p.body),
  "website-order-start": (p) => field(p.order, "order"),
  "profile-study": (p) => field(p.order, "order"),
  "finish-act": made,
  "social-post": (p) => [field(p.order, "order"), field(p.piece, "piece"),
    field(p.platform, "platform"), field(p.accountId, "account")].join("."),
};

const isKind = (k: string): k is UnitKind => Object.hasOwn(WORK, k);

/** The name of a stop's row: the kind, and the work where the kind is
 * not itself one pass. Throws where the kind or its payload cannot say. */
export function rowNameOf(u: { kind: string; payload?: unknown }): string {
  if (!isKind(u.kind)) {
    throw new Error(`the kind ${u.kind} declares no piece of work`);
  }
  const of = WORK[u.kind] as ((p: unknown) => string) | null;
  if (of === PASS) return u.kind;
  return `${u.kind}-${of((u.payload ?? {}) as unknown)}`;
}

/** The name for a unit already in the queue. One stored before its kind
 * had to name its work is named by its kind and its own id, so that its
 * stop still has a row and the round goes on. */
export function storedRowName(u: { kind: string; payload?: unknown;
  id?: string }): string {
  try {
    return rowNameOf(u);
  } catch (e) {
    if (!u.id) throw e;
    console.warn(`the unit ${u.id} is named by its id: ${String(e)}`);
    return `${u.kind}-${u.id}`;
  }
}
