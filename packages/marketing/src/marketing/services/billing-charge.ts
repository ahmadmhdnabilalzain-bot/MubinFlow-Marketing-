// The one path that takes money from a card: a plan approval and a
// top-up both go through it. First a claim is made in the Store, a
// pending charge under a key of client, period and attempt, inside the
// client's lock; only then is the provider called, with that same key.
// The plan or top-up is in force once the provider has said yes.
import {
  MarketingCharge, type MarketingSigner,
} from "@payroll/contract";
import {
  marketingClaimMark, marketingClaimVerdict, marketingMoneyToFils,
} from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import {
  marketingAuditNow, marketingKeyedId, marketingNow,
  marketingTellOperator, marketingTellUser,
} from "./common";
import { marketingInvoiceFor } from "./billing-invoice";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

/** What one charge is for, and what goes in force with it. */
export type MarketingTake = {
  client: string; signer: MarketingSigner; cardRef: string;
  /** Names the thing charged for: the approval or the top-up. */
  id: string; amount: string; part: object;
  /** What the claim's key is made of, before the attempt number. */
  keyParts: string[];
  /** Puts the plan or top-up in force beside its charge. */
  bind: (tx: MarketingStoreOps, chargeId: string) =>
  Promise<MarketingAnswer<object, string>>;
};

type Env = MarketingBillingEnv;
type Taken = MarketingBillingAnswer<{ charge: MarketingCharge;
  already: boolean }>;
type Claim = { chargeId: string; charge: MarketingCharge };
const who = (t: MarketingTake) =>
  ({ kind: "signer", signer: t.signer }) as const;
const approvalOf = (c: MarketingCharge) =>
  c.for.kind === "plan" ? c.for.planApproval : c.for.topUp;

type Got = { v: string; held: MarketingCharge | null; take: boolean };

/** Claims the first free attempt for this approval, or finds its own.
 * Only the call that makes the claim, or takes over one whose call got
 * no answer, is let through to the provider. */
async function claim(e: Env, t: MarketingTake):
  Promise<MarketingBillingAnswer<{ claim: Claim | null; done?:
    MarketingCharge }>> {
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  for (let attempt = 1; attempt <= 50; attempt++) {
    const chargeId = marketingKeyedId(...t.keyParts, String(attempt));
    const tx = await e.ports.store.transaction(t.client,
      (s) => judge(s, t, chargeId, now.instant));
    if (!tx.ok) return marketingBillingRefuse("store-failed", tx.message);
    const out = tx as unknown as Got;
    if (out.v === "next") continue;
    if (out.v === "busy") {
      return marketingBillingRefuse("period-already-charged",
        "this period's plan is already charged or being charged; "
        + "ask for a top-up");
    }
    if (out.v === "done") return marketingOk({ claim: null,
      done: out.held as MarketingCharge });
    if (!out.take) {
      return marketingBillingRefuse("charge-pending",
        "the payment is in progress or being confirmed; nothing is in "
        + "force yet");
    }
    return marketingOk({ claim: { chargeId,
      charge: out.held ?? pendingClaim(t, chargeId, now.instant) } });
  }
  return marketingBillingRefuse("store-failed", "too many failed attempts");
}

async function judge(s: MarketingStoreOps, t: MarketingTake,
  chargeId: string, at: string): Promise<MarketingAnswer<Got, string>> {
  const held = await s.get(t.client, "charge", chargeId);
  const v = marketingClaimVerdict({ approval: t.id,
    held: held.ok ? { state: held.record.state,
      approval: approvalOf(held.record) } : null });
  const rec = held.ok ? held.record : null;
  if (v === "new") {
    const made = await s.create(t.client, "charge",
      pendingClaim(t, chargeId, at));
    if (!made.ok) return made;
    return marketingOk({ v, held: rec, take: true });
  }
  if (v !== "resume" || !rec) return marketingOk({ v, held: rec,
    take: false });
  const mark = marketingClaimMark({ chargeId,
    providerRef: rec.providerRef });
  if (mark !== "resumable") return marketingOk({ v, held: rec,
    take: false });
  const w = await s.replace(t.client, "charge",
    { ...rec, providerRef: chargeId }, held.ok ? held.version : 0);
  return w.ok ? marketingOk({ v, held: rec, take: true }) : w;
}

function pendingClaim(t: MarketingTake, chargeId: string, at: string) {
  return MarketingCharge.parse({ id: chargeId, client: t.client,
    providerRef: chargeId, amount: t.amount, state: "pending",
    for: t.part, chargedAt: at });
}

/** Charges once for a claim and puts the record in force; says whether
 * it was already so. */
export async function marketingTake(e: Env, t: MarketingTake):
  Promise<Taken> {
  const c = await claim(e, t);
  if (!c.ok) return c;
  if (!c.claim) return marketingOk({ charge: c.done as MarketingCharge,
    already: true });
  const { chargeId } = c.claim;
  const r = await e.ports.payments.charge(e.cap, t.client, {
    idempotencyKey: chargeId, cardRef: t.cardRef, amount: t.amount });
  if (!r.ok) {
    const code = r.code === "declined" || r.code === "timeout"
      ? r.code : "payment-failed";
    if (code === "declined") await close(e, t, chargeId);
    else await mark(e, t, chargeId);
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
 * Tried three times; if it cannot be written the operator is told. */
async function close(e: Env, t: MarketingTake, chargeId: string) {
  for (let n = 0; n < 3; n++) {
    const r = await e.ports.store.transaction(t.client, async (s) => {
      const cur = await s.get(t.client, "charge", chargeId);
      if (!cur.ok) return cur;
      return s.replace(t.client, "charge",
        { ...cur.record, state: "failed" }, cur.version);
    });
    if (r.ok) return;
  }
  await marketingTellOperator(e.ports, t.client,
    ["claim-unclosed", chargeId]);
}

/** Marks a claim whose call got no answer, so that the same approval
 * may ask again with the same key and no one else may. */
async function mark(e: Env, t: MarketingTake, chargeId: string) {
  await e.ports.store.transaction(t.client, async (s) => {
    const cur = await s.get(t.client, "charge", chargeId);
    if (!cur.ok) return cur;
    return s.replace(t.client, "charge", { ...cur.record,
      providerRef: `timeout-${chargeId}` }, cur.version);
  });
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
    const bound = await t.bind(st, chargeId);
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
  return held.ok && held.record.state === "succeeded"
    ? marketingOk({ charge: held.record, already: true })
    : marketingBillingRefuse("charge-pending",
      "the payment is being confirmed");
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
