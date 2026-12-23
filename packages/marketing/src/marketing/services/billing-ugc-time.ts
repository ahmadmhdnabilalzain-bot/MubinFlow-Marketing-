// The clock's part of an open UGC request (LEDGER 4nq, 4gb): the
// deadline that lets an unaccepted hold go, and the creator who went
// quiet for 3 working days, warned or banned, the request reopened.
import {
  MarketingUgcRequest, MarketingUgcStrike,
} from "@payroll/contract";
import {
  marketingUgcDeadline, marketingUgcDue, marketingUgcSilent,
  marketingUgcStrike,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingNow, marketingTellOperator,
  marketingTellUser, MARKETING_METER_ACTOR,
} from "./common";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv as Env,
} from "./billing-types";
import { ugcKey, ugcStrikes, type Ugc } from "./billing-ugc";
import { MarketingUgcSweepIn } from "./ugc-input";

type A<T extends object> = Promise<MarketingBillingAnswer<T>>;
const COLLECTION = "ugc-request" as const;

async function load(e: Env, input: unknown) {
  const d = marketingDoor(MarketingUgcSweepIn, input);
  if (!d.ok) return d;
  const held = await e.ports.store.get(d.value.client, COLLECTION,
    d.value.request);
  return held.ok ? marketingOk({ ...held, client: d.value.client })
    : marketingBillingRefuse("not-found", "no such request");
}

/** At the deadline: an unaccepted request lets its hold go (the client
 * is told they were not charged); an accepted one whose payment is
 * taken goes to the operator, and stays open until delivered. */
export async function marketingUgcSweep(e: Env, input: unknown):
  A<{ request: Ugc; did: "waited" | "recorded" | "released" | "escalated" }> {
  const l = await load(e, input);
  if (!l.ok) return l;
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const r = l.record;
  if (r.state !== "open" && r.state !== "reopened") {
    return marketingOk({ request: r, did: "waited" as const });
  }
  const taken = await takenUnsaved(e, l, r);
  if (taken) return taken;
  const due = marketingUgcDue({ now: now.instant, deadline: r.deadline,
    captured: r.hold.state === "captured" });
  if (due === "wait") return marketingOk({ request: r,
    did: "waited" as const });
  if (due === "operator") return escalate(e, l, r);
  const gone = await e.ports.payments.releaseHold(e.cap, l.client, {
    idempotencyKey: ugcKey("release", l.client, r.id),
    providerRef: r.hold.providerRef });
  if (!gone.ok) {
    return marketingBillingRefuse(gone.code === "timeout" ? "timeout"
      : "payment-failed", gone.message);
  }
  const next = MarketingUgcRequest.parse({ ...r, state: "lapsed",
    hold: { ...r.hold, state: "released" } });
  const w = await e.ports.store.replace(l.client, COLLECTION, next, l.version);
  if (!w.ok) return marketingBillingRefuse("store-failed", w.message);
  await marketingTellUser(e.ports, l.client, r.by, "to-read",
    ["ugc-hold-released", r.id]);
  await marketingAuditNow(e.ports, l.client, MARKETING_METER_ACTOR, "release",
    [r.id]);
  return marketingOk({ request: next, did: "released" as const });
}

/** A payment the provider has taken while the record still holds it
 * (the save after the capture failed): recorded, so it is never taken
 * again; the request stays open to a creator. */
async function takenUnsaved(e: Env, l: { client: string; version: number },
  r: Ugc): Promise<MarketingBillingAnswer<{ request: Ugc;
  did: "recorded" }> | null> {
  if (r.hold.state !== "held") return null;
  const seen = await e.ports.payments.readCharge(l.client, r.hold.providerRef);
  if (!seen.ok || seen.charge.state !== "succeeded") return null;
  const next = MarketingUgcRequest.parse({ ...r, state: "reopened",
    hold: { ...r.hold, state: "captured" } });
  const w = await e.ports.store.replace(l.client, COLLECTION, next, l.version);
  if (!w.ok) return marketingBillingRefuse("store-failed", w.message);
  await marketingTellOperator(e.ports, l.client, ["ugc-taken-unsaved", r.id]);
  await marketingAuditNow(e.ports, l.client, MARKETING_METER_ACTOR, "charge",
    [r.id]);
  return marketingOk({ request: next, did: "recorded" as const });
}

async function escalate(e: Env, l: { client: string; version: number },
  r: Ugc): A<{ request: Ugc; did: "escalated" }> {
  if (r.escalated) {
    return marketingOk({ request: r, did: "escalated" as const });
  }
  const next = MarketingUgcRequest.parse({ ...r, escalated: true });
  const w = await e.ports.store.replace(l.client, COLLECTION, next, l.version);
  if (!w.ok) return marketingBillingRefuse("store-failed", w.message);
  await marketingTellOperator(e.ports, l.client, ["ugc-no-creator", r.id]);
  return marketingOk({ request: next, did: "escalated" as const });
}

/** A creator who accepted and has been silent for 3 working days: a
 * warning, then a ban; the request reopens to the others under the
 * same number of days. */
export async function marketingUgcQuiet(e: Env, input: unknown):
  A<{ request: Ugc; strike: "warning" | "ban" | null }> {
  const l = await load(e, input);
  if (!l.ok) return l;
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const r = l.record;
  if (r.state !== "accepted" || !r.creator || !r.acceptedAt
    || !marketingUgcSilent({ acceptedAt: r.acceptedAt, now: now.instant })) {
    return marketingOk({ request: r, strike: null });
  }
  const strikes = await ugcStrikes(e, r.creator);
  if (!strikes) {
    return marketingBillingRefuse("store-failed", "cannot read the strikes");
  }
  // a retry of this very silence is not counted against itself
  const kind = marketingUgcStrike(strikes.filter((s) =>
    s.client !== l.client || s.request !== r.id).length);
  const made = await e.ports.store.create(l.client, "ugc-strike",
    MarketingUgcStrike.parse({ creator: r.creator, request: r.id,
      client: l.client, kind, at: now.instant }));
  if (!made.ok && made.code !== "exists") {
    return marketingBillingRefuse("store-failed", made.message);
  }
  const { creator: _c, acceptedAt: _a, ...rest } = r;
  const next = MarketingUgcRequest.parse({ ...rest, state: "reopened",
    silent: [...r.silent, r.creator], escalated: false,
    deadline: marketingUgcDeadline(now.instant, r.deadlineDays) });
  const w = await e.ports.store.replace(l.client, COLLECTION, next, l.version);
  if (!w.ok) return marketingBillingRefuse("store-failed", w.message);
  await marketingTellOperator(e.ports, l.client,
    [`ugc-creator-${kind}`, r.id]);
  return marketingOk({ request: next, strike: kind });
}
