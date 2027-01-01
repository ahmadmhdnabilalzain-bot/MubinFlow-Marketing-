// The one question every outward door asks (owner, 25 December): nothing
// goes on or out while a talk about it has no final confirmation. One
// rule, failing closed: a talk of an order holds everything of that
// order, save a piece other than the one it names; another order's talk
// holds nothing; a talk that names no order holds every delivery of the
// client, and the pieces it names. No limit ends a talk (5ds). Let by,
// by name at their callers: a notice of a delay, an answer in a live
// chat, and what only stops or takes back.
import { marketingGoneTalks } from "./slot-live";
import { marketingTalkHeld, type MarketingTalk }
  from "@payroll/engine/marketing";
import {
  marketingOrderPlanKey, type MarketingAction,
  type MarketingCampaignSpec, type MarketingPost,
  type MarketingStoredDocument,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingFigureTalks } from "./talk-figures";
import type { MarketingWorkerPayload } from "./worker-payload";

/** Confirmed, and no ruling that says no: the work may go on. */
export const marketingTalkGoesOn = (t: MarketingTalk) =>
  marketingTalkHeld([t]) === null
  && !(t.stands === false && t.stopped !== undefined);

/** "I do not know the order": held by a talk of any order. */
export const MARKETING_ORDER_UNKNOWN = "order-unknown";
type Ids = readonly (string | undefined)[];
/** What names the order: its job numbers, sign-up orders or plan
 * periods. Naming none of them is the same as not knowing. */
export type MarketingOrderRef = { jobs?: Ids; orders?: Ids;
  periods?: Ids } | typeof MARKETING_ORDER_UNKNOWN;

/** What is about to go on or out. */
export type MarketingAbout = {
  order: MarketingOrderRef;
  /** What names the one piece it is (its documents, a post, a comment);
   * null: not about one piece. */
  piece: readonly string[] | null;
  /** Documents that govern it: a talk on one holds it. */
  governedBy?: readonly string[] | undefined;
  /** It hands something to the client. */
  delivery?: true;
  /** Only a talk about this very piece holds it: an answer in a live
   * chat. */
  only?: true;
};

/** The plan documents every ad action rests on. */
export const MARKETING_AD_PLAN = ["paid-media-plan", "budget-allocation",
  "campaign-build", "content-calendar"] as const;

export const MARKETING_TALK_OPEN = "talk-open";
const UNREAD = "the talks could not be read, so nothing goes";

type Reads = Pick<MarketingStoreOps, "list">;
type Built = Pick<MarketingPost, "builtFrom" | "id">;
const some = (all: readonly (string | undefined)[] | undefined) =>
  new Set((all ?? []).filter((x): x is string => x !== undefined));

type Meant = { jobs: Set<string>; orders: Set<string> };

/** The jobs and orders meant, each found from the other; unknown when
 * none is named. Null: it could not be read. */
async function meant(ops: Reads, client: string, of: MarketingOrderRef):
  Promise<Meant | typeof MARKETING_ORDER_UNKNOWN | null> {
  if (of === MARKETING_ORDER_UNKNOWN) return of;
  const jobs = some(of.jobs);
  const orders = some(of.orders);
  const periods = some(of.periods);
  if (periods.size > 0) {
    const p = await ops.list(client, "signup-order", (o) =>
      periods.has(marketingOrderPlanKey(o) ?? ""));
    if (!p.ok) return null;
    for (const r of p.records) orders.add(r.record.id);
  }
  if (jobs.size + orders.size === 0) return MARKETING_ORDER_UNKNOWN;
  const all = await ops.list(client, "job", () => true);
  if (!all.ok) return null;
  const found = all.records.map((r) => r.record);
  for (const j of found) {
    if (jobs.has(j.number) && j.order !== undefined) orders.add(j.order);
  }
  for (const j of found) {
    if (j.order !== undefined && orders.has(j.order)) jobs.add(j.number);
  }
  return { jobs, orders };
}

/** Whether talk `t` holds `a`: the only matching there is. */
function holds(t: MarketingTalk, a: MarketingAbout,
  m: Meant | typeof MARKETING_ORDER_UNKNOWN): boolean {
  // our own housekeeping (a stale price list) holds no client's order
  if (t.housekeeping) return false;
  const refs = [...[...t.ref ? [t.ref] : [], ...t.refs ?? []]
    .map((r) => r.artifact), ...t.piece ? [t.piece] : []];
  // an order road keeps its order's id as the talk's job number
  const named = [t.jobNumber, t.order]
    .filter((x): x is string => x !== undefined);
  const governed = refs.some((r) => a.governedBy?.includes(r) === true);
  const itsPiece = refs.some((r) => a.piece?.includes(r) === true);
  if (a.only) return itsPiece;
  if (named.length === 0) {
    return a.delivery === true
      || !t.aboutFigures && (governed || itsPiece);
  }
  if (m !== MARKETING_ORDER_UNKNOWN
    && !named.some((x) => m.jobs.has(x) || m.orders.has(x))) return false;
  // figures already read: only what hands them to the client waits
  if (t.aboutFigures) return a.delivery === true;
  // of the same order: only two different pieces let it by
  return refs.length === 0 || a.piece === null || itsPiece || governed;
}

/** The rule as the delivery roads ask it; null: it could not be
 * read. */
export async function marketingTalkDeliveryRule(ops: Reads,
  client: string, order: MarketingOrderRef):
  Promise<((t: MarketingTalk) => boolean) | null> {
  const m = await meant(ops, client, order);
  const all = await ops.list(client, "consult");
  if (m === null || !all.ok) return null;
  const gone = await marketingGoneTalks(ops, client,
    all.records.map((r) => r.record));
  return (t) => !gone.has(t.id)
    && holds(t, marketingAboutDelivery(order), m);
}

/** Why it may not go, or null. */
export async function marketingTalkShut(ops: Reads, client: string,
  about: MarketingAbout): Promise<string | null> {
  const open = await ops.list(client, "consult",
    (t) => !marketingTalkGoesOn(t));
  if (!open.ok) return UNREAD;
  if (open.records.length === 0) return null;
  const m = await meant(ops, client, about.order);
  if (m === null) return UNREAD;
  const talks = open.records.map((r) => r.record);
  // a gone slot's talk holds nothing of the delivery, only its own work
  const gone = about.delivery
    ? await marketingGoneTalks(ops, client, talks) : new Set<string>();
  const held = (await marketingFigureTalks(ops, client, talks))
    .filter((t) => !gone.has(t.id) && holds(t, about, m));
  return held.length === 0 ? null : "a talk about it is not yet "
    + `confirmed (${held.map((t) => t.jobNumber ?? t.order ? t.id
      : `${t.id}, which names no order`).join("; ")})`;
}

/** A post: its documents, and their jobs or periods. */
export async function marketingAboutPost(ops: Reads, client: string,
  post: Built): Promise<MarketingAbout> {
  const docs = await ops.list(client, "document", (d) =>
    post.builtFrom.some((r) => r.artifact === d.envelope.artifact
      && r.version === d.envelope.version));
  const piece = [...post.builtFrom.map((r) => r.artifact), post.id];
  // unread is not "in no order": the matter holds every order
  if (!docs.ok) return { piece, order: MARKETING_ORDER_UNKNOWN };
  const found = docs.records.map((r) => r.record);
  return { piece,
    order: { jobs: found.map((d) => d.jobNumber),
      periods: found.filter((d) => !d.jobNumber).map((d) => d.period) } };
}

/** What an action would put out: its post, or its campaign's period. */
export async function marketingAboutAction(ops: Reads
  & Pick<MarketingStoreOps, "get">, a: MarketingAction,
  spec?: MarketingCampaignSpec): Promise<MarketingAbout> {
  const ads = { governedBy: MARKETING_AD_PLAN };
  if (spec) {
    return { order: { periods: [spec.period] }, piece: null, ...ads };
  }
  if (a.payload.type === "post" || a.payload.type === "boost") {
    const p = await ops.get(a.client, "post", a.payload.ref);
    if (p.ok) {
      const about = await marketingAboutPost(ops, a.client, p.record);
      return a.payload.type === "boost" ? { ...about, ...ads } : about;
    }
  }
  return { order: MARKETING_ORDER_UNKNOWN, piece: null, ...ads };
}

/** The client messages that are answers in a live chat: they go while a
 * talk is open. */
export const MARKETING_LIVE_CHAT: readonly string[] =
  ["support-reply", "support-received"];

/** What only stops or takes back goes while a talk is open. */
const AT_ONCE = ["pause", "removePost"];

/** What the worker's operation would put out; null: it goes at once. */
export async function marketingAboutOperation(ops: Reads
  & Pick<MarketingStoreOps, "get">, a: MarketingAction,
  p: MarketingWorkerPayload): Promise<MarketingAbout | null> {
  if (AT_ONCE.includes(p.op)) return null;
  // an answer in a live chat waits only on a talk about that very one
  if (p.op === "reply" || p.op === "moderate") {
    return { order: MARKETING_ORDER_UNKNOWN, only: true,
      piece: [p.op === "reply" ? p.conversationId : p.commentId] };
  }
  if (p.op === "publish" || p.op === "boost") {
    const about = await marketingAboutPost(ops, a.client, p.post);
    return p.op === "boost"
      ? { ...about, governedBy: MARKETING_AD_PLAN } : about;
  }
  if (p.op === "createCampaign" || p.op === "updateCampaign") {
    return marketingAboutAction(ops, a, p.spec);
  }
  if (p.op === "activate" || p.op === "raiseTotal") {
    const spec = await ops.get(a.client, "campaign-spec", p.campaign.spec);
    return marketingAboutAction(ops, a, spec.ok ? spec.record : undefined);
  }
  return marketingAboutAction(ops, a);
}

export const marketingAboutDocument = (d: Pick<MarketingStoredDocument,
  "envelope" | "jobNumber" | "period">): MarketingAbout => ({
  piece: [d.envelope.artifact],
  order: d.jobNumber ? { jobs: [d.jobNumber] }
    : { periods: [d.period] } });

/** A hand-over to the client of a job's or an order's work. */
export const marketingAboutDelivery = (order: MarketingOrderRef):
  MarketingAbout => ({ order, piece: null, delivery: true });

/** What a filed message to the client is about. */
export const marketingAboutMessage = (m: { jobNumber?: string | undefined;
  reason: string }): MarketingAbout => {
  const order = m.jobNumber ? { jobs: [m.jobNumber] }
    : MARKETING_ORDER_UNKNOWN;
  return m.reason === "delivery" ? marketingAboutDelivery(order)
    : { order, piece: null };
};

/** An order road's messages, by the head of their key. */
const BY_ORDER = ["order", "ads", "ads-preview", "logo", "schedule",
  "social", "search", "comment"];

/** What a worker's message to the client is about; null for a notice of
 * a delay, which always goes. */
export async function marketingAboutNote(ops: Reads, client: string,
  m: { key: string; kind?: string }): Promise<MarketingAbout | null> {
  if (m.kind === "delay") return null;
  // a note that names nothing is of an unknown order
  const [head, second, version, key] = (m.key ?? "").split("/");
  if (head !== "piece") {
    return { piece: null, order: BY_ORDER.includes(head!)
      ? { orders: [second] } : MARKETING_ORDER_UNKNOWN };
  }
  const l = await ops.list(client, "document", (d) =>
    d.envelope.artifact === second
    && d.envelope.version === Number(version)
    && (d.key ?? "-") === key);
  const d = l.ok ? l.records[0]?.record : undefined;
  return { piece: [second!], order: d
    ? marketingAboutDocument(d).order : MARKETING_ORDER_UNKNOWN };
}
