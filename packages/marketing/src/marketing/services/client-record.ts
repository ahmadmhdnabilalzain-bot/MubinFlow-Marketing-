// Our own client record, the CRM inside the system (LEDGER 4qt): one
// read of everything we hold on a client, assembled from the records
// the flow wrote: the profile, every order with its states and dates,
// every message sent or received, the deliveries (the zip included),
// the revisions used, and the open follow-ups. Nothing here is typed
// by a person and nothing is stored twice: it is a view.
import type {
  MarketingClientMessage, MarketingFollowUp, MarketingJob,
  MarketingJobDelivery, MarketingJobEvent,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingStoreOps } from "../ports/store";
import { MARKETING_MONEY, marketingUnplacedMoney }
  from "../ports/stored-money";
import { MARKETING_ADJUSTMENT_ROUNDS } from "./job-adjust";

type A<T extends object> = Promise<MarketingAnswer<T, string>>;

export type MarketingOrderState = "open" | "delivered" | "closed";
export type MarketingRecordOrder = { job: string; kind: string;
  title: string; order?: string; paid?: string; openedAt: string;
  state: MarketingOrderState; closedAt?: string;
  history: { seq: number; at: string; kind: string; what: string }[];
  deliveries: { name: string; at: string; sha256: string;
    bytes: number; files: number }[];
  host: string | null;
  revisions: { used: number; included: number; left: number };
  /** Where the client links a host later: the hosting answer of the
   * job, which connects it and closes the follow-up. */
  linkUp: { via: "hosting-answer"; job: string } | null };
/** How to reach the client (LEDGER 4qw): the email signs them in by
 * code; the +971 mobile is kept here only, never to sign in or SMS. */
export type MarketingContact = { email: string; phone?: string };
export type MarketingClientRecord = { client: string; number?: string;
  contact?: MarketingContact;
  names?: { en: string; ar: string }; sector?: string;
  languages?: string[]; orders: MarketingRecordOrder[];
  messages: { id: string; at: string; direction: string; state: string;
    reason: string; job?: string }[];
  followUps: MarketingFollowUp[]; openFollowUps: MarketingFollowUp[];
  /** Money records of this client that are not read, and so not placed
   * in any order above. */
  moneyNotPlaced: number };

const rows = async <T>(r: Promise<{ ok: boolean;
  records?: { record: T }[] }>): Promise<T[]> => {
  const x = await r;
  return x.ok && x.records ? x.records.map((y) => y.record) : [];
};

function stateOf(h: MarketingJobEvent[]): MarketingOrderState {
  if (h.some((e) => e.kind === "closed")) return "closed";
  return h.some((e) => e.kind === "delivered") ? "delivered" : "open";
}

function orderOf(j: MarketingJob, h: MarketingJobEvent[],
  d: MarketingJobDelivery[], rounds: number, host: string | null,
  paid: Map<string, string>, open: boolean): MarketingRecordOrder {
  const closed = h.find((e) => e.kind === "closed");
  const used = Math.min(rounds, MARKETING_ADJUSTMENT_ROUNDS);
  return { job: j.number, kind: j.kind, title: j.title,
    ...(j.order ? { order: j.order } : {}),
    ...(j.order && paid.has(j.order) ? { paid: paid.get(j.order) as string }
      : {}), openedAt: j.openedAt, state: stateOf(h),
    ...(closed ? { closedAt: closed.at } : {}),
    history: h.map((e) => ({ seq: e.seq, at: e.at, kind: e.kind,
      what: e.what })),
    deliveries: d.map((x) => ({ name: x.name, at: x.at, sha256: x.sha256,
      bytes: x.bytes, files: x.files.length })), host,
    revisions: { used, included: MARKETING_ADJUSTMENT_ROUNDS,
      left: Math.max(0, MARKETING_ADJUSTMENT_ROUNDS - used) },
    linkUp: open ? { via: "hosting-answer", job: j.number } : null };
}

/** Everything we hold on one client, from the Store alone. */
export async function marketingClientRecord(s: MarketingStoreOps,
  client: string): A<{ record: MarketingClientRecord }> {
  const file = await s.get(client, "client-file", client);
  if (!file.ok) return marketingRefuse("no-client", "no such client");
  const profile = await s.get(client, "profile", client);
  const acct = await s.get(client, "signup-account", client);
  const [jobs, history, dels, hosts, rounds, msgs, ups, signups] =
    await Promise.all([rows(s.list(client, "job")),
      rows(s.list(client, "job-history")),
      rows(s.list(client, "job-delivery")),
      rows(s.list(client, "job-hosting")),
      rows(s.list(client, "job-adjustment")),
      rows(s.list(client, "client-message")),
      rows(s.list(client, "client-followup")),
      rows(s.list(client, "signup-order"))]);
  const paid = new Map(signups.map((o) => [o.id, o.state]));
  const orders = jobs.map((j) => orderOf(j,
    history.filter((e) => e.jobNumber === j.number),
    dels.filter((x) => x.jobNumber === j.number),
    rounds.filter((r) => r.jobNumber === j.number && !r.paidBy).length,
    hosts.find((x) => x.jobNumber === j.number)?.host ?? null, paid,
    ups.some((u) => u.jobNumber === j.number && u.state === "open")));
  const rec = view(client, file.record.number,
    profile.ok ? profile.record : undefined, orders, msgs, ups);
  if (acct.ok) {
    rec.contact = { email: acct.record.email,
      ...(acct.record.mobile ? { phone: acct.record.mobile } : {}) };
  }
  await Promise.all(MARKETING_MONEY.map((c) => s.list(client, c)));
  rec.moneyNotPlaced = marketingUnplacedMoney(client);
  return marketingOk({ record: rec });
}

function view(client: string, number: string,
  p: { names: { en: string; ar: string }; sector: string;
    languages: string[] } | undefined, orders: MarketingRecordOrder[],
  msgs: MarketingClientMessage[], ups: MarketingFollowUp[]):
  MarketingClientRecord {
  return { client, number, ...(p ? { names: p.names, sector: p.sector,
    languages: p.languages } : {}), orders,
  messages: msgs.map((m) => ({ id: m.id, at: m.at,
    direction: m.direction, state: m.state, reason: m.reason,
    ...(m.jobNumber ? { job: m.jobNumber } : {}) }))
    .sort((a, b) => a.at.localeCompare(b.at)),
  followUps: ups, openFollowUps: ups.filter((u) => u.state === "open"),
  moneyNotPlaced: 0 };
}
