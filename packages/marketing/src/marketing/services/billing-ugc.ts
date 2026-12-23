// An open UGC request (LEDGER 4nq, 4gb, 4no): the client's payment is
// held while it is open, taken when a creator accepts, let go when none
// does by the deadline. A hold let go is not a refund: the card was
// never debited. No path here gives money back.
import {
  MarketingUgcRequest, type MarketingSigner,
} from "@payroll/contract";
import {
  marketingUgcDeadline,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingKeyedId, marketingNow,
  marketingTellOperator, marketingTellUser,
} from "./common";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv as Env,
} from "./billing-types";
import { MarketingUgcAcceptIn, MarketingUgcPostIn } from "./ugc-input";

export type Ugc = MarketingUgcRequest;
type A<T extends object> = Promise<MarketingBillingAnswer<T>>;
const COLLECTION = "ugc-request" as const;

/** The idempotency key of one step of one request. */
export const ugcKey = (step: string, client: string, id: string) =>
  marketingKeyedId("ugc", step, client, id);

const plus = (iso: string, days: number) => new Date(Date.parse(iso)
  + days * 86_400_000).toISOString();

/** The client owner posts a request; the payment is held, not taken. */
export async function marketingUgcPost(e: Env, input: unknown):
  A<{ request: Ugc; already: boolean }> {
  const d = marketingDoor(MarketingUgcPostIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await e.ports.identity.require(i.session, i.client,
    ["client-owner"]);
  if (!who.ok) return marketingBillingRefuse(who.code, who.message);
  const had = await e.ports.store.get(i.client, COLLECTION, i.id);
  if (had.ok) return marketingOk({ request: had.record, already: true });
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const win = await e.ports.payments.holdWindow();
  if (!win.ok) return marketingBillingRefuse("no-hold", win.message);
  if (i.deadlineDays > win.days - 1) {
    return marketingBillingRefuse("too-long", `the deadline must be at `
      + `most ${win.days - 1} days: the provider keeps a hold ${win.days}`);
  }
  const held = await e.ports.payments.authorise(e.cap, i.client, {
    idempotencyKey: ugcKey("hold", i.client, i.id), cardRef: i.cardRef,
    amount: i.amount });
  if (!held.ok) {
    return marketingBillingRefuse(held.code === "no-hold" ? "no-hold"
      : held.code === "timeout" ? "timeout" : "payment-failed",
    held.message);
  }
  // the same key answers the first hold again, even one since let go
  if (held.charge.state !== "authorised") {
    return marketingBillingRefuse("payment-failed", "the hold of this "
      + "request was let go; post it as a new request");
  }
  return keepPosted(e, i, who.signer, now.instant, held.charge.providerRef,
    win.days);
}

/** Every strike against a creator, whichever client's request it was
 * (LEDGER 4gb: the ban is from the agency); null when unreadable. */
export async function ugcStrikes(e: Env, creator: string) {
  const all = await e.ports.store.operatorViewClientIds();
  if (!all.ok) return null;
  const out = [];
  for (const client of all.clients) {
    const l = await e.ports.store.list(client, "ugc-strike",
      (s) => s.creator === creator);
    if (!l.ok) return null;
    out.push(...l.records.map((x) => x.record));
  }
  return out;
}

async function keepPosted(e: Env, i: ReturnType<
  typeof MarketingUgcPostIn.parse>, signer: MarketingSigner, at: string,
  providerRef: string, windowDays: number):
  A<{ request: Ugc; already: boolean }> {
  const deadline = marketingUgcDeadline(at, i.deadlineDays)!;
  const rec = MarketingUgcRequest.safeParse({ id: i.id, client: i.client,
    by: signer, criteria: i.criteria, amount: i.amount, state: "open",
    postedAt: at, deadlineDays: i.deadlineDays, deadline,
    hold: { providerRef, idempotencyKey: ugcKey("hold", i.client, i.id),
      heldAt: at, holdEnds: plus(at, windowDays), state: "held" } });
  const made = rec.success ? await e.ports.store.create(i.client,
    COLLECTION, rec.data) : null;
  if (!rec.success || !made?.ok) {
    // Nothing was debited; let the hold go rather than leave it.
    await e.ports.payments.releaseHold(e.cap, i.client, {
      idempotencyKey: ugcKey("release", i.client, i.id), providerRef });
    return marketingBillingRefuse("store-failed",
      "the request could not be kept; the hold was let go");
  }
  await marketingTellOperator(e.ports, i.client, ["ugc-open", i.id]);
  await marketingAuditNow(e.ports, i.client, { kind: "signer", signer },
    "charge", [i.id]);
  return marketingOk({ request: rec.data, already: false });
}

/** A creator accepts, recorded by the operator: the first takes it and
 * the held payment is taken. A creator who went quiet on it, or is
 * banned, cannot take it. */
export async function marketingUgcAccept(e: Env, input: unknown):
  A<{ request: Ugc }> {
  const d = marketingDoor(MarketingUgcAcceptIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await e.ports.identity.require(i.session, i.client,
    ["operator"]);
  if (!who.ok) return marketingBillingRefuse(who.code, who.message);
  const held = await e.ports.store.get(i.client, COLLECTION, i.request);
  if (!held.ok) return marketingBillingRefuse("not-found", "no such request");
  const r = held.record;
  if (r.state !== "open" && r.state !== "reopened") {
    return marketingBillingRefuse(r.state === "accepted" ? "already-taken"
      : "not-open", `the request is ${r.state}`);
  }
  const strikes = await ugcStrikes(e, i.creator);
  if (!strikes) {
    return marketingBillingRefuse("store-failed", "cannot read the strikes");
  }
  if (strikes.some((s) => s.kind === "ban")
    || r.silent.includes(i.creator)) {
    return marketingBillingRefuse("creator-banned",
      "the creator is banned, or went quiet on this request");
  }
  return take(e, i, held, who.signer);
}

async function take(e: Env, i: ReturnType<typeof MarketingUgcAcceptIn.parse>,
  held: { record: Ugc; version: number }, signer: MarketingSigner):
  A<{ request: Ugc }> {
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const r = held.record;
  if (r.hold.state === "held") {
    const got = await e.ports.payments.captureHold(e.cap, i.client, {
      idempotencyKey: ugcKey("capture", i.client, i.request),
      providerRef: r.hold.providerRef, amount: r.amount });
    if (!got.ok) {
      return marketingBillingRefuse(got.code === "timeout" ? "timeout"
        : "payment-failed", got.message);
    }
  }
  const next = MarketingUgcRequest.safeParse({ ...r, state: "accepted",
    creator: i.creator, acceptedAt: now.instant,
    hold: { ...r.hold, state: "captured" } });
  if (!next.success) return marketingBillingRefuse("bad-input", "request");
  const w = await e.ports.store.replace(i.client, COLLECTION, next.data,
    held.version);
  if (!w.ok) return marketingBillingRefuse("already-taken",
    "another creator took it first");
  await marketingTellUser(e.ports, i.client, r.by, "to-read",
    ["ugc-accepted", r.id]);
  await marketingAuditNow(e.ports, i.client, { kind: "signer", signer },
    "move", [r.id]);
  return marketingOk({ request: next.data });
}
