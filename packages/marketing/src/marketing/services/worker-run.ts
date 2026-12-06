// One client's run: sweep, lease what is due, read the facts afresh,
// ask the engine what may go, then for each action in the engine's
// order read the level and link again, claim, call and store. No
// failure inside one action ends the run.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
} from "@payroll/contract";
import {
  marketingDue, marketingLevelStops, marketingMayCarryOutBatch,
} from "@payroll/engine/marketing";
import type { MarketingWorkerCapability } from "../ports";
import { marketingWorkerCarry } from "./worker-carry";
import { marketingWorkerClaim } from "./worker-claim";
import {
  marketingWorkerFinish, type MarketingWorkerCtx,
  type MarketingWorkerResult,
} from "./worker-finish";
import {
  marketingWorkerBatchInput, marketingWorkerDueInput,
} from "./worker-judge";
import {
  marketingWorkerFacts, type MarketingWorkerFacts,
} from "./worker-facts";
import {
  marketingWorkerAlready, marketingWorkerPayload,
  type MarketingWorkerPayload,
} from "./worker-payload";
import { marketingWorkerSpend } from "./worker-spend";

/** How far a lease runs, and how many actions one run takes. */
const LEASE_MINUTES = 10;
const BATCH_LIMIT = 50;
const MINUTE = 60_000;

type Lease = { action: MarketingAction; version: number };
const BACK = ["daily-limit", "shared-quota"];
const REFUSED = ["unknown-class", "not-in-product", "not-owner",
  "never-automatic", "policy-fault", "replies-not-agents",
  "payload-not-carried", "payload-mismatch", "payload-changed",
  "payload-not-for-class", "amount-mismatch"];

/** How a refusal ends a turn: later, held for a person, or for good. */
function ending(code: string): "put-back" | "held" | "refused" {
  return BACK.includes(code) ? "put-back"
    : REFUSED.includes(code) ? "refused" : "held";
}

const kindOf = (a: MarketingAction) => MARKETING_ACTION_CLASSES
  .find((c) => c.id === a.classId)?.kind ?? "";
const isPaid = (a: MarketingAction) => a.amount !== undefined
  || kindOf(a) === "paid";

/** What the run holds while it works. */
export type MarketingWorkerRun = {
  c: MarketingWorkerCtx; cap: MarketingWorkerCapability;
  f: MarketingWorkerFacts; appDone: Record<string, string[]>;
  /** Every action of this run, and those it has already carried out. */
  all: MarketingAction[]; carried: Set<string>;
};

/** Runs a step for one action; if it throws, the lease is given back
 * and the run goes on. */
async function safely(r: MarketingWorkerRun, l: Lease,
  step: () => Promise<MarketingWorkerResult>) {
  try {
    return await step();
  } catch {
    const a = l.action;
    await r.c.deps.store.returnLease(a.client, a.id, l.version)
      .catch(() => undefined);
    return { client: a.client, action: a.id, outcome: "put-back" as const,
      code: "worker-fault" };
  }
}

const stop = (r: MarketingWorkerRun, l: Lease, code: string,
  persons?: unknown) => marketingWorkerFinish(r.c, l, {
  outcome: ending(code), code, tell: !BACK.includes(code),
  ...(persons ? { persons: persons as never } : {}) });

/** Ends the turn of every leased action that cannot be judged at all. */
async function screen(r: MarketingWorkerRun, leased: Lease[]) {
  const out: MarketingWorkerResult[] = [], rest: Lease[] = [];
  const payloads = new Map<string, MarketingWorkerPayload>();
  for (const l of leased) {
    out.push(...await safelyScreen(r, l, rest, payloads));
  }
  return { out, rest, payloads };
}

async function safelyScreen(r: MarketingWorkerRun, l: Lease,
  rest: Lease[], payloads: Map<string, MarketingWorkerPayload>) {
  const a = l.action;
  const res = await safely(r, l, async () => {
    const p = await marketingWorkerPayload(r.c.deps.store, a);
    if (!p.ok) return stop(r, l, p.code);
    if (marketingLevelStops(r.f.level, kindOf(a))) {
      return stop(r, l, "level-zero");
    }
    if (isPaid(a) && !marketingWorkerSpend(r.f)) {
      return stop(r, l, "facts-unreadable");
    }
    if (marketingWorkerAlready(p.payload)) {
      return marketingWorkerFinish(r.c, l, { outcome: "done",
        code: "already-done", attempts: Math.max(1, a.attempts) });
    }
    payloads.set(a.id, p.payload);
    rest.push(l);
    return undefined as never;
  });
  return res === undefined ? [] : [res];
}

/** Judges the one action again on today's level and link, claims it,
 * and carries it out. */
async function carryOne(r: MarketingWorkerRun, l: Lease,
  payload: MarketingWorkerPayload) {
  // What this run holds is judged one action at a time: the others of
  // the run not yet carried out are left out of what is committed.
  const pending = r.all.filter((a) => !r.carried.has(a.id));
  const a = l.action;
  const fresh = await marketingWorkerFacts(r.c.deps, a.client,
    r.f.today, r.c.now, [a]);
  if (!fresh.ok) {
    await r.c.deps.store.returnLease(a.client, a.id, l.version);
    return { client: a.client, action: a.id, outcome: "put-back" as const,
      code: fresh.code };
  }
  const f = fresh.facts;
  const link = f.connections.find((x) => x.platform === a.platform);
  if (marketingLevelStops(f.level, kindOf(a))) return stop(r, l, "level-zero");
  if (a.platform && link?.state !== "linked") {
    return stop(r, l, "connection-not-linked");
  }
  const claim = await marketingWorkerClaim(r.c.deps, f, r.c.now, l,
    pending);
  if (!claim.ok) {
    return claim.lost ? { client: a.client, action: a.id,
      outcome: "lost" as const } : stop(r, l, claim.code, claim.persons);
  }
  return marketingWorkerCarry(r.c, r.cap, claim.lease, payload,
    { budget: f.budget, reserve: claim.reserve });
}

/** Ends the turn of an action the engine would not allow today. */
const refused = (r: MarketingWorkerRun, l: Lease,
  v: { [k: string]: unknown }) => stop(r, l, String(v["code"]),
  v["persons"]);

/** Renews the client's run lease; false when it has been lost. */
async function keepLease(r: MarketingWorkerRun, l: Lease) {
  const got = await r.c.deps.store.renewRunLease(r.cap, l.action.client,
    r.c.lock).catch(() => undefined);
  return got?.ok === true;
}

/** A worker that lost its lease stops: the action goes back untouched. */
async function giveBack(r: MarketingWorkerRun, l: Lease):
Promise<MarketingWorkerResult> {
  const a = l.action;
  await r.c.deps.store.returnLease(a.client, a.id, l.version)
    .catch(() => undefined);
  return { client: a.client, action: a.id, outcome: "put-back",
    code: "run-lease-lost" };
}

/** Carries out each allowed action in order. */
async function carryAll(r: MarketingWorkerRun, chosen: Lease[],
  verdicts: { action: string; answer: { ok: boolean;
    [k: string]: unknown } }[], payloads: Map<string,
  MarketingWorkerPayload>) {
  const out: MarketingWorkerResult[] = [];
  let held = true;
  for (const l of chosen) {
    held = held && await keepLease(r, l);
    if (!held) {
      out.push(await giveBack(r, l));
      continue;
    }
    const v = verdicts.find((x) => x.action === l.action.id)!.answer;
    const res = await safely(r, l, () => v.ok
      ? carryOne(r, l, payloads.get(l.action.id)!)
      : refused(r, l, v));
    if (res.outcome === "done" || res.outcome === "awaiting-holder") {
      r.carried.add(l.action.id);
    }
    out.push(res);
    if (res.outcome === "done" && l.action.platform) {
      const p = l.action.platform;
      r.appDone[p] = [...r.appDone[p] ?? [], r.c.now];
    }
  }
  return out;
}

/** Puts leased actions back for later, for a reason of the run. */
async function back(r: MarketingWorkerRun, ls: Lease[], code: string) {
  const out: MarketingWorkerResult[] = [];
  for (const l of ls) {
    out.push(await safely(r, l, () => marketingWorkerFinish(r.c, l,
      { outcome: "put-back", code })));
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
    out.push(await safely(r, l, () => stop(r, l, h.code)));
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
  today: string, leased: Lease[], appDone: Record<string, string[]>,
): Promise<MarketingWorkerResult[]> {
  const f = await marketingWorkerFacts(c.deps, client, today, c.now,
    leased.map((l) => l.action));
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
    appDone, all: leased.map((l) => l.action), carried: new Set<string>() };
  return marketingWorkerJudged(run, leased);
}
