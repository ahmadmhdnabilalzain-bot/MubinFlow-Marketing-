// The social order's own records, and the doors made over them (LEDGER
// 4re, 4qx, 4ry). The job, the payment call-back and the client's
// screen are separate processes; they meet here, in records (files
// when the host gives a folder). Four collections: `social-facts` (the
// brief and the payment), `social-order` (the job's record), and
// `social-acts` (what the client did). `markSocialPaid` is the only way an
// order becomes paid, and it is called only by the verified Stripe
// path; the writer, the seat and the maker are injected seams.
import type { ServiceRecords } from "./records";
import { bestHoursOf } from "./social-insights";
import { splitOf, withSplit } from "./social-split";
import type {
  ClientAct, SocialFacts, SocialOrderPorts, SocialPiece, SocialRecord,
} from "./social-order-types";

export type FactsRecord = SocialFacts & { client: string; order: string;
  /** What the verified event said, kept as the proof of payment. */
  payment?: { event: string; amount?: number; currency?: string;
    at: string };
  /** The brief the client confirmed (read back to them first). */
  brief?: { business: string; sector: string; goals: string;
    /** Asked by the brief; none means English alone (4yz). */
    languages?: ("en" | "ar")[];
    tone: string; days: string[]; mustNotSay?: string[];
    claimRules?: string[]; offer?: string;
    /** Audience, pain, offers and filed proof, each with its source. */
    facts?: Record<string, { say: string; source: string }[]> };
  /** When they confirmed it; absent on an order filed without one. */
  briefConfirmedAt?: string;
};
type ActRow = ClientAct & { settled?: boolean };

const key = (c: string, o: string) => `${c}/${o}`;

/** Opens an order: the brief is not yet confirmed and nothing is paid. */
export async function openSocialOrder(r: ServiceRecords, o: {
  client: string; order: string; business: string; count: number;
  regulated: boolean; oneByOne?: boolean;
  /** Our own order: see SocialFacts.ownOrder. */
  ownOrder?: boolean;
  /** No picture of any kind before its words are approved. */
  wordsFirst?: boolean;
  /** The package's per-month mix (org/packages.json, 4wm). */
  perPeriod?: NonNullable<SocialFacts["perPeriod"]> }) {
  const was = await r.get<FactsRecord>("social-facts", key(o.client,
    o.order));
  if (was) return was;
  const f: FactsRecord = { ...o, briefConfirmed: false, paid: false };
  await r.put("social-facts", key(o.client, o.order), f);
  return f;
}

async function facts(r: ServiceRecords, c: string, o: string) {
  const f = await r.get<FactsRecord>("social-facts", key(c, o));
  if (!f) throw new Error(`no social order ${o}`);
  return f;
}

/** The client confirmed the read-back brief. */
export async function confirmSocialBrief(r: ServiceRecords, client: string,
  order: string, brief: NonNullable<FactsRecord["brief"]>,
  at = new Date().toISOString()) {
  const f = await facts(r, client, order);
  // a brief already confirmed keeps its date, or stays without one
  await r.put("social-facts", key(client, order), { ...f,
    briefConfirmed: true, brief,
    ...(f.briefConfirmed ? {} : { briefConfirmedAt: at }) });
}

/** Whether the order was opened in these records. */
export async function socialOrderOpen(r: ServiceRecords, client: string,
  order: string) {
  return (await r.get("social-facts", key(client, order))) !== undefined;
}

/** The record `paymentRecord` (packages/signup) makes of a verified
 * event: the one writer of the paid state (LEDGER 4qx). */
export type VerifiedPayment = { order: string; paid: boolean; event: {
  id: string; amount: number; currency: string; at: string } };

/** A verified payment pays the order, taken as `paymentRecord` made it:
 * this store writes no paid state of its own. Never called from a
 * screen, an action or a command. A second event changes nothing. */
export async function markSocialPaid(r: ServiceRecords, client: string,
  order: string, rec: VerifiedPayment) {
  // a payment record pays the order it names and no other
  if (rec.order !== order) throw new Error(
    `the payment names order ${rec.order}, not ${order}`);
  const f = await facts(r, client, order);
  if (f.paid) return f;
  const next = { ...f, paid: rec.paid === true, payment: { event: rec.event.id,
    amount: rec.event.amount, currency: rec.event.currency,
    at: rec.event.at } };
  await r.put("social-facts", key(client, order), next);
  return next;
}

let seq = 0;
/** The client's act on a piece, written by the screen. */
export async function recordSocialAct(r: ServiceRecords, client: string,
  order: string, a: { piece: string; kind: "approve" | "script-approve";
    edits?: number }
    | { piece: string; kind: "comment" | "script-edit" | "direction";
      text: string; edits?: number },
  at: string): Promise<string> {
  const id = `${Date.parse(at)}-${String(++seq).padStart(4, "0")}`;
  await r.put("social-acts", `${key(client, order)}/${id}`,
    { ...a, id, at } satisfies ActRow);
  return id;
}

/** The team's recorded act on a piece held by the buyer check: it is
 * taken up again and goes on, with who said so on its record. */
export async function recordTeamRelease(r: ServiceRecords, client: string,
  order: string, piece: string, by: string, at: string): Promise<string> {
  const id = `${Date.parse(at)}-${String(++seq).padStart(4, "0")}`;
  await r.put("social-acts", `${key(client, order)}/${id}`,
    { id, at, piece, kind: "team-release", by } satisfies ActRow);
  return id;
}

/** What the client's screen shows of one piece of an order. */
export async function socialPieceView(r: ServiceRecords, client: string,
  order: string, piece: string) {
  const rec = await r.get<SocialRecord>("social-order", key(client, order));
  return rec?.pieces.find((p) => p.id === piece);
}

/** The pieces of an order and where each stands, for the client. */
export async function socialPieces(r: ServiceRecords, client: string,
  order: string) {
  return (await r.get<SocialRecord>("social-order", key(client, order)))
    ?.pieces ?? [];
}

/** The orders a client holds (their keys start with the client). */
const ordersOf = async (r: ServiceRecords, c: string) =>
  (await r.list<FactsRecord>("social-facts")).filter((x) =>
    x.value.client === c).map((x) => x.value.order);
export { ordersOf as socialOrdersOf };

/** What the order needs of the product beyond its records. */
export type SocialSeams = Pick<SocialOrderPorts, "makeSet" | "senior"
  | "repair" | "revise" | "deliver" | "makePlan" | "makeVideo"
  | "checkScript" | "attachFile" | "makeNext" | "comments"
  | "directions" | "buyerGaps" | "retake" | "missing">;

/** The ports of the job, over records, with the seams injected. */
export function recordsPorts(r: ServiceRecords, s: SocialSeams):
  SocialOrderPorts {
  return { ...s,
    orders: (c) => ordersOf(r, c),
    bestHours: (c, o) => bestHoursOf(r, c, o),
    facts: async (c, o) => { const f = await facts(r, c, o);
      const d = await r.get<{ day: string }>("social-first-day",
        key(c, o));
      const mix = withSplit(f.perPeriod, await splitOf(r, c, o));
      return { ...f, ...(f.payment ? { paidAt: f.payment.at } : {}),
        ...(d ? { firstDay: d.day } : {}),
        ...(mix ? { perPeriod: mix } : {}) }; },
    acts: async (c, o) => (await r.list<ActRow>("social-acts"))
      .filter((x) => x.key.startsWith(`${key(c, o)}/`)
        && !x.value.settled).map((x) => x.value as ClientAct),
    settle: async (c, o, id) => {
      const k = `${key(c, o)}/${id}`;
      const a = await r.get<ActRow>("social-acts", k);
      if (a) await r.put("social-acts", k, { ...a, settled: true });
    } };
}

export type { SocialPiece };
