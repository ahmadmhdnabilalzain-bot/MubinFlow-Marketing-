// The one question every outward door asks (owner, 25 December): nothing
// goes on or out while a talk about it has no final confirmation. A talk
// about a piece holds that piece; a talk about an order holds that order;
// another order's talk, or one that names nothing, holds neither. No limit
// ends a talk (5ds).
import { marketingTalkHeld, type MarketingTalk }
  from "@payroll/engine/marketing";
import {
  marketingOrderPlanKey, type MarketingAction,
  type MarketingCampaignSpec, type MarketingPost,
  type MarketingStoredDocument,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";

/** Confirmed, and no ruling that says no: the work may go on. */
export const marketingTalkGoesOn = (t: MarketingTalk) =>
  marketingTalkHeld([t]) === null
  && !(t.stands === false && t.stopped !== undefined);

/** What is about to go on or out. */
export type MarketingAbout = {
  /** The documents the piece is, or is built from. */
  artifacts?: readonly string[] | undefined;
  jobs?: readonly (string | undefined)[];
  orders?: readonly (string | undefined)[];
  /** Plan periods: the sign-up orders they belong to are meant. */
  periods?: readonly (string | undefined)[];
  /** The whole job or order goes: a talk naming it holds it, whatever
   * document that talk is on. */
  whole?: true;
};

export const MARKETING_TALK_OPEN = "talk-open";
const UNREAD = "the talks could not be read, so nothing goes";

type Reads = Pick<MarketingStoreOps, "list">;
type Built = Pick<MarketingPost, "builtFrom">;
const some = (all: readonly (string | undefined)[] | undefined) =>
  new Set((all ?? []).filter((x): x is string => x !== undefined));

/** The jobs and orders meant, each found from the other. */
async function meant(ops: Reads, client: string, a: MarketingAbout) {
  const jobs = some(a.jobs);
  const orders = some(a.orders);
  const periods = some(a.periods);
  if (periods.size > 0) {
    const p = await ops.list(client, "signup-order", (o) =>
      periods.has(marketingOrderPlanKey(o) ?? ""));
    if (!p.ok) return null;
    for (const r of p.records) orders.add(r.record.id);
  }
  if (jobs.size + orders.size === 0) return { jobs, orders };
  const l = await ops.list(client, "job", (j) => jobs.has(j.number)
    || (j.order !== undefined && orders.has(j.order)));
  if (!l.ok) return null;
  for (const { record: j } of l.records) {
    jobs.add(j.number);
    if (j.order !== undefined) orders.add(j.order);
  }
  return { jobs, orders };
}

function holds(t: MarketingTalk, a: MarketingAbout,
  m: { jobs: Set<string>; orders: Set<string> }): boolean {
  const refs = [...t.ref ? [t.ref] : [], ...t.refs ?? []];
  // an order road keeps its order's id as the talk's job number
  const itsJob = t.jobNumber !== undefined
    && (m.jobs.has(t.jobNumber) || m.orders.has(t.jobNumber));
  if (a.whole && (itsJob || t.jobNumber === undefined
    && t.order !== undefined && m.orders.has(t.order))) return true;
  if (refs.length > 0) {
    return (t.jobNumber === undefined || m.jobs.size === 0 || itsJob)
      && refs.some((r) => a.artifacts?.includes(r.artifact) === true);
  }
  // a talk that names no document, job or order holds nothing going out
  return itsJob || (t.order !== undefined && m.orders.has(t.order));
}

/** Which talks hold the delivery of a job or an order: the same
 * question, asked of all of it. Null: it could not be read. */
export async function marketingTalkOfDelivery(ops: Reads, client: string,
  job: string | undefined, order: string | undefined):
  Promise<((t: MarketingTalk) => boolean) | null> {
  const m = await meant(ops, client, { jobs: [job], orders: [order] });
  if (!m) return null;
  const d = await ops.list(client, "document",
    (x) => x.jobNumber !== undefined && m.jobs.has(x.jobNumber));
  if (!d.ok) return null;
  const about: MarketingAbout = { whole: true,
    artifacts: d.records.map((r) => r.record.envelope.artifact) };
  return (t) => holds(t, about, m);
}

/** Why it may not go, or null. */
export async function marketingTalkShut(ops: Reads, client: string,
  about: MarketingAbout): Promise<string | null> {
  const open = await ops.list(client, "consult",
    (t) => !marketingTalkGoesOn(t));
  if (!open.ok) return UNREAD;
  if (open.records.length === 0) return null;
  const m = await meant(ops, client, about);
  if (!m) return UNREAD;
  const held = open.records.map((r) => r.record)
    .filter((t) => holds(t, about, m));
  return held.length === 0 ? null : "a talk about it is not yet "
    + `confirmed (${held.map((t) => t.id).join(", ")})`;
}

/** A post: its documents, and their jobs or periods. */
export async function marketingAboutPost(ops: Reads, client: string,
  post: Built): Promise<MarketingAbout> {
  const docs = await ops.list(client, "document", (d) =>
    post.builtFrom.some((r) => r.artifact === d.envelope.artifact
      && r.version === d.envelope.version));
  const found = docs.ok ? docs.records.map((r) => r.record) : [];
  return { artifacts: post.builtFrom.map((r) => r.artifact),
    jobs: found.map((d) => d.jobNumber),
    periods: found.filter((d) => !d.jobNumber).map((d) => d.period) };
}

/** What an action would put out: its post, or its campaign's period.
 * Anything else is held only by a talk of the whole client. */
export async function marketingAboutAction(ops: Reads
  & Pick<MarketingStoreOps, "get">, a: MarketingAction,
  spec?: MarketingCampaignSpec): Promise<MarketingAbout> {
  if (spec) return { periods: [spec.period] };
  if (a.payload.type !== "post" && a.payload.type !== "boost") return {};
  const p = await ops.get(a.client, "post", a.payload.ref);
  return p.ok ? marketingAboutPost(ops, a.client, p.record) : {};
}

export const marketingAboutDocument = (d: Pick<MarketingStoredDocument,
  "envelope" | "jobNumber" | "period">): MarketingAbout => ({
  artifacts: [d.envelope.artifact], jobs: [d.jobNumber],
  periods: d.jobNumber ? [] : [d.period] });

/** The messages that say something is ready or ask for a yes or money.
 * Every other kind, a delay notice first of all, goes at once. */
const WAITS = ["stage", "preview", "reminder", "approve-money",
  "approve-creative", "ads-release"];
const BY_ORDER = ["order", "ads", "ads-preview", "logo", "schedule",
  "social", "search", "comment"];

/** What a worker's note is about, or null when no talk holds it. */
export function marketingAboutNote(m: { key: string; kind?: string }):
  MarketingAbout | null {
  if (!WAITS.includes(m.kind ?? "")) return null;
  const [head, second] = m.key.split("/");
  if (head === "piece") return { artifacts: [second!] };
  return BY_ORDER.includes(head!) ? { orders: [second] } : null;
}
