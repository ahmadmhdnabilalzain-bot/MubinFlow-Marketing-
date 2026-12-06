// One client's run: lease what is due, read the facts afresh, ask
// the engine what may go, carry out only that, in its order.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
} from "@payroll/contract";
import {
  marketingDue, marketingMayCarryOutBatch,
} from "@payroll/engine/marketing";
import type { MarketingWorkerCapability } from "../ports";
import { marketingWorkerCarry } from "./worker-carry";
import {
  marketingWorkerFinish, type MarketingWorkerCtx,
  type MarketingWorkerResult,
} from "./worker-finish";
import {
  marketingWorkerBatchInput, marketingWorkerDueInput,
  marketingWorkerProtective,
} from "./worker-judge";
import {
  marketingWorkerFacts, type MarketingWorkerFacts,
} from "./worker-facts";
import { marketingWorkerPayload, type MarketingWorkerPayload }
  from "./worker-payload";
import { marketingWorkerSpend } from "./worker-spend";
import { marketingWorkerBump } from "./worker-store";

/** How far a lease runs, and how many actions one run takes. */
const LEASE_MINUTES = 10;
const BATCH_LIMIT = 50;
const MINUTE = 60_000;

type Lease = { action: MarketingAction; version: number };
const BACK = ["daily-limit", "shared-quota"];
const REFUSED = ["unknown-class", "not-in-product", "not-owner",
  "never-automatic", "policy-fault", "replies-not-agents",
  "payload-not-carried", "payload-mismatch", "payload-changed"];

/** How a refusal ends a turn: later, held for a person, or for good. */
function ending(code: string): "put-back" | "held" | "refused" {
  return BACK.includes(code) ? "put-back"
    : REFUSED.includes(code) ? "refused" : "held";
}

const isPaid = (a: MarketingAction) => a.amount !== undefined
  || MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId)?.kind
  === "paid";

/** What the run holds while it works. */
export type MarketingWorkerRun = {
  c: MarketingWorkerCtx; cap: MarketingWorkerCapability;
  f: MarketingWorkerFacts; appDone: Record<string, number>;
};

/** Ends the turn of every leased action that cannot be judged at all. */
async function screen(r: MarketingWorkerRun, leased: Lease[]) {
  const out: MarketingWorkerResult[] = [], rest: Lease[] = [];
  const payloads = new Map<string, MarketingWorkerPayload>();
  const stop = async (l: Lease, code: string, tell = true) =>
    out.push(await marketingWorkerFinish(r.c, l, {
      outcome: ending(code), code, tell }));
  for (const l of leased) {
    const a = l.action, p = await marketingWorkerPayload(
      r.c.deps.store, a);
    if (!p.ok) await stop(l, p.code);
    // engine: missing. Level 0 (paused, or no approved plan) stops
    // every outward action, a released one too; the engine lets a
    // person's release through, so the worker holds all but the
    // protective classes.
    else if (r.f.level === 0 && !marketingWorkerProtective(a)) {
      await stop(l, "level-zero");
    } else if (isPaid(a) && !marketingWorkerSpend(r.f)) {
      await stop(l, "facts-unreadable");
    } else {
      payloads.set(a.id, p.payload);
      rest.push(l);
    }
  }
  return { out, rest, payloads };
}

/** Ends the turn of an action the engine would not allow today. */
function refused(r: MarketingWorkerRun, l: Lease,
  v: { [k: string]: unknown }) {
  const code = String(v["code"]);
  return marketingWorkerFinish(r.c, l, { outcome: ending(code), code,
    tell: true,
    ...(v["persons"] ? { persons: v["persons"] as never } : {}) });
}

/** Carries out each allowed action in order, usage kept running. */
async function carryAll(r: MarketingWorkerRun, chosen: Lease[],
  verdicts: { action: string; answer: { ok: boolean; [k: string]:
  unknown } }[], payloads: Map<string, MarketingWorkerPayload>) {
  const usage = new Map(r.f.usage.map((u) => [u.record, u]));
  const out: MarketingWorkerResult[] = [];
  for (const l of chosen) {
    const a = l.action, v = verdicts.find((x) => x.action === a.id)!.answer;
    if (!v.ok) {
      out.push(await refused(r, l, v));
      continue;
    }
    const rec = a.allowedBy.by === "standing" ? a.allowedBy.record : "";
    const basis = String(v["basis"] ?? v["via"]);
    const res = await marketingWorkerCarry(r.c, r.cap, l,
      payloads.get(a.id)!, { basis, today: r.f.today, budget: r.f.budget,
        usage: usage.get(rec) });
    out.push(res);
    const took = res.outcome === "done" || res.outcome
      === "awaiting-holder";
    if (took && basis === "standing" && usage.has(rec)) {
      usage.set(rec, marketingWorkerBump(usage.get(rec)!, a.amount,
        r.f.today));
    }
    if (took && a.platform) {
      r.appDone[a.platform] = (r.appDone[a.platform] ?? 0) + 1;
    }
  }
  return out;
}

/** Puts leased actions back for later, for a reason of the run. */
async function back(r: MarketingWorkerRun, ls: Lease[], code: string) {
  const out: MarketingWorkerResult[] = [];
  for (const l of ls) {
    out.push(await marketingWorkerFinish(r.c, l,
      { outcome: "put-back", code }));
  }
  return out;
}

/** Judges and carries out one client's leased set. */
export async function marketingWorkerJudged(
  r: MarketingWorkerRun, leased: Lease[],
): Promise<MarketingWorkerResult[]> {
  const { out, rest, payloads } = await screen(r, leased);
  const due = marketingDue(marketingWorkerDueInput(r.f, r.c.now,
    rest.map((l) => l.action), r.appDone));
  if (!due.ok) return [...out, ...await back(r, rest, due.code)];
  for (const h of due.held) {
    const l = rest.find((x) => x.action.id === h.action)!;
    out.push(await marketingWorkerFinish(r.c, l, {
      outcome: ending(h.code), code: h.code, tell: !BACK.includes(h.code),
    }));
  }
  const chosen = due.now.map((id) => rest.find((x) => x.action.id === id)!);
  const batch = marketingMayCarryOutBatch(marketingWorkerBatchInput(r.f,
    chosen.map((l) => l.action), rest.map((l) => l.action)));
  if (!batch.ok) return [...out, ...await back(r, chosen, batch.code)];
  return [...out, ...await carryAll(r, chosen, batch.results as never,
    payloads)];
}

/** Leases a client's due actions; the result of the lease itself. */
export async function marketingWorkerLease(
  c: MarketingWorkerCtx, client: string,
) {
  const until = new Date(Date.parse(c.now) + LEASE_MINUTES * MINUTE)
    .toISOString();
  return c.deps.store.leaseDue(client,
    { now: c.now, until, limit: BATCH_LIMIT });
}

/** Reads facts afresh for a client and runs its leased set. */
export async function marketingWorkerRunLeased(
  c: MarketingWorkerCtx, cap: MarketingWorkerCapability, client: string,
  today: string, leased: Lease[], appDone: Record<string, number>,
): Promise<MarketingWorkerResult[]> {
  const f = await marketingWorkerFacts(c.deps.store, client, today);
  if (!f.ok) {
    const out: MarketingWorkerResult[] = [];
    for (const l of leased) {
      await c.deps.store.returnLease(client, l.action.id, l.version);
      out.push({ client, action: l.action.id, outcome: "put-back",
        code: f.code });
    }
    return out;
  }
  const run = { c: { ...c, owner: f.facts.owner }, cap, f: f.facts,
    appDone };
  return marketingWorkerJudged(run, leased);
}
