// The one path that takes money from a card: a plan approval and a
// top-up both go through it. First a claim is made in the Store, a
// pending charge under a key of client, period and attempt, inside the
// client's lock; only then is the provider called, with that same key.
// The plan or top-up is in force once the provider has said yes.
import {
  MarketingCharge, type MarketingSigner,
} from "@payroll/contract";
import {
  marketingClaimVerdict, marketingMoneyToFils,
} from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import {
  marketingAuditNow, marketingKeyedId, marketingNow,
  marketingTellOperator, marketingTellUser,
} from "./common";
import { marketingResolveClaim, MARKETING_CLAIM_MINUTES }
  from "./billing-claim";
import { marketingInvoiceFor } from "./billing-invoice";
import { marketingTalkShut } from "./talk-door";
import {
  marketingApprovalOf, marketingBillingRefuse,
  type MarketingBillingAnswer, type MarketingBillingEnv,
} from "./billing-types";

/** What one charge is for, and what goes in force with it. */
export type MarketingTake = {
  client: string; signer: MarketingSigner; cardRef: string;
  /** Names the thing charged for: the approval or the top-up. */
  id: string; amount: string; part: object;
  /** What the claim's key is made of, before the attempt number. */
  keyParts: string[];
  /** Asked inside the claim's lock: false and nothing is claimed. */
  still?: ((tx: MarketingStoreOps) => Promise<boolean>) | undefined;
  /** Puts the plan or top-up in force beside its charge. */
  bind: (tx: MarketingStoreOps, chargeId: string, state?: string) =>
  Promise<MarketingAnswer<object, string>>;
};

type Env = MarketingBillingEnv;
type Taken = MarketingBillingAnswer<{ charge: MarketingCharge;
  already: boolean }>;
type Claim = { chargeId: string; charge: MarketingCharge };
const who = (t: MarketingTake) =>
  ({ kind: "signer", signer: t.signer }) as const;
const approvalOf = marketingApprovalOf;

type Got = { v: string; held: MarketingCharge | null };

/** Claims the first free attempt for this approval. A claim found
 * pending, whoever made it, is settled by asking the provider under its
 * key (`marketingResolveClaim`); only the call that makes a claim is let
 * through to the provider. */
async function claim(e: Env, t: MarketingTake):
  Promise<MarketingBillingAnswer<{ claim: Claim | null; done?:
    MarketingCharge; recorded?: MarketingCharge }>> {
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const owner = { client: t.client, approval: t.id, bind: t.bind };
  for (let attempt = 1; attempt <= 50; attempt++) {
    const chargeId = marketingKeyedId(...t.keyParts, String(attempt));
    const pre = await e.ports.store.get(t.client, "charge", chargeId);
    if (pre.ok && pre.record.state === "pending") {
      const o = await marketingResolveClaim(e, owner, pre.record,
        e.claimMinutes ?? MARKETING_CLAIM_MINUTES);
      if (o.kind === "next") continue;
      if (o.kind === "wait") {
        return marketingBillingRefuse("charge-pending",
          "the payment is in progress or being confirmed; nothing is in "
          + "force yet");
      }
      return o.recorded ? marketingOk({ claim: null, recorded: o.charge })
        : marketingOk({ claim: null, done: o.charge });
    }
    const tx = await e.ports.store.transaction(t.client,
      (s) => judge(s, t, chargeId, now.instant));
    if (!tx.ok) return marketingBillingRefuse("store-failed", tx.message);
    const out = tx as unknown as Got;
    if (out.v === "next") continue;
    if (out.v === "stale") {
      return marketingBillingRefuse("yes-stale",
        "what was approved has changed: a new approval is needed");
    }
    if (out.v === "busy") {
      return marketingBillingRefuse("period-already-charged",
        "this period's plan is already charged or being charged; "
        + "ask for a top-up");
    }
    if (out.v === "done") return marketingOk({ claim: null,
      done: out.held as MarketingCharge });
    if (out.v !== "new") {
      return marketingBillingRefuse("charge-pending",
        "the payment is in progress; nothing is in force yet");
    }
    return marketingOk({ claim: { chargeId,
      charge: pendingClaim(t, chargeId, now.instant) } });
  }
  return marketingBillingRefuse("store-failed", "too many failed attempts");
}

async function judge(s: MarketingStoreOps, t: MarketingTake,
  chargeId: string, at: string): Promise<MarketingAnswer<Got, string>> {
  const held = await s.get(t.client, "charge", chargeId);
  const rec = held.ok ? held.record : null;
  const v = marketingClaimVerdict({ approval: t.id,
    held: rec ? { state: rec.state, approval: approvalOf(rec) } : null });
  if (v === "new") {
    if (t.still && !await t.still(s)) {
      return marketingOk({ v: "stale", held: null });
    }
    const made = await s.create(t.client, "charge",
      pendingClaim(t, chargeId, at));
    if (!made.ok) return made;
  }
  if (v === "done") {
    const b = await t.bind(s, chargeId, "succeeded");
    if (!b.ok && b.code !== "exists") return b;
  }
  return marketingOk({ v, held: rec });
}

function pendingClaim(t: MarketingTake, chargeId: string, at: string) {
  return MarketingCharge.parse({ id: chargeId, client: t.client,
    providerRef: chargeId, amount: t.amount, state: "pending",
    for: t.part, chargedAt: at });
}

/** The period a charge pays for: the approval's, or the top-up's. */
async function periodOf(e: Env, t: MarketingTake) {
  const own = (t.part as { approval?: { period?: string } }).approval;
  if (own) return own.period;
  const up = await e.ports.store.get(t.client, "top-up", t.id);
  return up.ok ? up.record.period : undefined;
}

/** Settles what was already asked of the provider for this thing,
 * before anything else is judged: money taken is recorded as taken. It
 * never asks for money. */
export async function marketingSettlePending(e: Env, t: MarketingTake):
  Promise<"paid" | "wait" | "none"> {
  for (let attempt = 1; attempt <= 50; attempt++) {
    const id = marketingKeyedId(...t.keyParts, String(attempt));
    const pre = await e.ports.store.get(t.client, "charge", id);
    if (!pre.ok) return "none";
    if (approvalOf(pre.record) !== t.id) continue;
    if (pre.record.state === "succeeded") return "paid";
    if (pre.record.state !== "pending") continue;
    const o = await marketingResolveClaim(e, { client: t.client,
      approval: t.id, bind: t.bind }, pre.record,
    e.claimMinutes ?? MARKETING_CLAIM_MINUTES);
    if (o.kind === "wait") return "wait";
    if (o.kind === "next") continue;
    if (o.recorded) await recorded(e, t, o.charge);
    return "paid";
  }
  return "none";
}

/** Charges once for a claim and puts the record in force; says whether
 * it was already so. */
export async function marketingTake(e: Env, t: MarketingTake):
  Promise<Taken> {
  // before any claim: nothing is charged while a talk about it is open
  const shut = await marketingTalkShut(e.ports.store, t.client,
    { order: { periods: [await periodOf(e, t)] }, piece: null,
      governedBy: (t.part as { approval?: { documents?: { artifact:
        string }[] } }).approval?.documents?.map((d) => d.artifact) });
  if (shut) return marketingBillingRefuse("talk-open", shut);
  const c = await claim(e, t);
  if (!c.ok) return c;
  if (c.recorded) return recorded(e, t, c.recorded);
  if (!c.claim) {
    const done = c.done as MarketingCharge;
    if (approvalOf(done) !== t.id) {
      return marketingBillingRefuse("period-already-charged",
        "this period's plan is already charged; ask for a top-up");
    }
    return marketingOk({ charge: done, already: true });
  }
  const { chargeId } = c.claim;
  const r = await e.ports.payments.charge(e.cap, t.client, {
    idempotencyKey: chargeId, cardRef: t.cardRef, amount: t.amount });
  if (!r.ok) {
    const code = r.code === "declined" || r.code === "timeout"
      ? r.code : "payment-failed";
    if (code === "declined") await close(e, t, chargeId);
    return failed(e, t, chargeId, code, r.message);
  }
  const pc = r.charge;
  if (marketingMoneyToFils(pc.amount) !== marketingMoneyToFils(t.amount)) {
    await marketingTellOperator(e.ports, t.client,
      ["amount-mismatch", chargeId]);
    return marketingBillingRefuse("amount-mismatch",
      "the provider took another amount");
  }
  if (pc.state !== "pending" && pc.state !== "succeeded") {
    await close(e, t, chargeId);
    return failed(e, t, chargeId, "declined", "the provider did not take it");
  }
  return settle(e, t, chargeId, pc);
}

async function failed(e: Env, t: MarketingTake, chargeId: string,
  code: "declined" | "timeout" | "payment-failed", message: string):
  Promise<Taken> {
  await marketingTellUser(e.ports, t.client, t.signer, "failure-notice",
    ["charge-failed", t.id]);
  await marketingAuditNow(e.ports, t.client, who(t), "charge",
    [chargeId, t.id]);
  return marketingBillingRefuse(code, message);
}

/** Ends a claim as failed, so the next approval takes the next attempt.
 * If it cannot be written the claim stays pending, and the next approval
 * settles it by asking the provider (`marketingResolveClaim`). */
async function close(e: Env, t: MarketingTake, chargeId: string) {
  await e.ports.store.transaction(t.client, async (s) => {
    const cur = await s.get(t.client, "charge", chargeId);
    if (!cur.ok) return cur;
    return s.replace(t.client, "charge",
      { ...cur.record, state: "failed" }, cur.version);
  });
}

/** A charge this call found paid at the provider and recorded: what a
 * paid charge sets going, and the answer for the approval asking. */
async function recorded(e: Env, t: MarketingTake, c: MarketingCharge):
  Promise<Taken> {
  const own = approvalOf(c) === t.id;
  const r = await after(e, t, c.id, c);
  if (own) return r;
  return marketingBillingRefuse("period-already-charged",
    "this period's plan is already charged; ask for a top-up");
}

type PC = { providerRef: string; at: string; state: string };

async function settle(e: Env, t: MarketingTake, chargeId: string,
  pc: PC): Promise<Taken> {
  const [day, s] = await Promise.all([e.ports.clock.localDate(),
    e.settings()]);
  if (!day.ok) return marketingBillingRefuse("no-clock", day.message);
  const issued = pc.state === "succeeded"
    ? await e.ports.store.issueInvoiceNumber(e.cap, { issuer: s.operatorClient,
      year: Number(day.date.slice(0, 4)), client: t.client,
      charge: chargeId }) : null;
  if (issued && !issued.ok) {
    return marketingBillingRefuse("store-failed", issued.message);
  }
  let paid: MarketingCharge | null = null;
  let raced = false;
  const tx = await e.ports.store.transaction(t.client, async (st) => {
    const cur = await st.get(t.client, "charge", chargeId);
    if (!cur.ok) return cur;
    if (cur.record.state !== "pending") { raced = true; return marketingOk(); }
    const invoice = issued ? marketingInvoiceFor({
      issued: issued.invoiceNumber, gross: t.amount, date: day.date,
      tax: s.tax }) : null;
    const next = MarketingCharge.safeParse({ ...cur.record,
      providerRef: pc.providerRef, chargedAt: pc.at,
      state: pc.state, ...(invoice ? { invoice } : {}) });
    if (!next.success || (pc.state === "succeeded" && !invoice)) {
      return { ok: false as const, code: "invalid-record",
        message: "the charge does not fit its schema" };
    }
    const bound = await t.bind(st, chargeId, pc.state);
    if (!bound.ok) return bound;
    paid = next.data;
    return st.replace(t.client, "charge", next.data, cur.version);
  });
  if (raced) return alreadyDone(e, t, chargeId);
  if (!tx.ok || !paid) {
    await marketingTellOperator(e.ports, t.client,
      ["charge-unrecorded", chargeId]);
    return marketingBillingRefuse("store-failed", tx.ok ? "not recorded"
      : tx.message);
  }
  return after(e, t, chargeId, paid);
}

async function alreadyDone(e: Env, t: MarketingTake, chargeId: string):
  Promise<Taken> {
  const held = await e.ports.store.get(t.client, "charge", chargeId);
  if (!held.ok || held.record.state !== "succeeded") {
    return marketingBillingRefuse("charge-pending",
      "the payment is being confirmed");
  }
  // Another call recorded the charge first: put this approval in force.
  const bound = await e.ports.store.transaction(t.client,
    (s) => t.bind(s, chargeId, "succeeded").then((b) =>
      b.ok || b.code === "exists" ? marketingOk() : b));
  return bound.ok ? marketingOk({ charge: held.record, already: true })
    : marketingBillingRefuse("store-failed", bound.message);
}

async function after(e: Env, t: MarketingTake, chargeId: string,
  c: MarketingCharge): Promise<Taken> {
  if (c.state === "pending") {
    await marketingTellUser(e.ports, t.client, t.signer, "to-read",
      ["charge-confirming", chargeId]);
    return marketingBillingRefuse("charge-pending",
      "the payment is being confirmed; nothing is in force yet");
  }
  const fin = await e.ports.finance.record(t.client,
    { kind: "charge", charge: c });
  if (!fin.ok) {
    await marketingTellOperator(e.ports, t.client,
      ["finance-failed", chargeId]);
  }
  await marketingAuditNow(e.ports, t.client, who(t), "charge",
    [chargeId, t.id]);
  await marketingTellUser(e.ports, t.client, t.signer, "to-read",
    ["charged", chargeId]);
  return marketingOk({ charge: c, already: false });
}
