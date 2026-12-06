// One walk over a client: the lease, then read, plan and take a step
// until nothing is left for an agent.
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingAnswer } from "../ports";
import { marketingKeyedId } from "./common";
import type {
  MarketingOrchestratorCode, MarketingOrchestratorDeps,
  MarketingOrchestratorOptions, MarketingOrchestratorPorts,
  MarketingWalk,
} from "./orchestrator";
import {
  marketingReadView, type MarketingView,
} from "./orchestrator-facts";
import { marketingExpertApprovals } from "./queue-expert";
import { marketingRunStep } from "./orchestrator-run";
import { marketingStepsOf, marketingTriggers } from "./orchestrator-steps";

/** What a walk is made of. */
export type MarketingWalkEnv = {
  ports: MarketingOrchestratorPorts; deps: MarketingOrchestratorDeps;
  options: MarketingOrchestratorOptions; owner: string;
};
type Walked = MarketingAnswer<{ walk: MarketingWalk },
  MarketingOrchestratorCode>;
const isAgent = (s: MarketingStep) => s.by !== "person" && s.by !== "client";

async function failClosed(e: MarketingWalkEnv, client: string,
  period: string, message: string) {
  await e.ports.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [marketingKeyedId("facts", client,
      period)], idempotencyKey: `facts-${client}-${period}` });
  return marketingRefuse("facts-unreadable" as const, message);
}

async function takeOne(e: MarketingWalkEnv, view: MarketingView,
  todo: MarketingStep[], w: MarketingWalk): Promise<boolean> {
  const limit = e.options.maxRuns ?? 100;
  for (const step of todo) {
    const r = await marketingRunStep(e.ports, e.deps, view, step, w, limit,
      e.options.retries ?? 1);
    if (r === "ran") return true;
    if (r === "bound") { w.boundReached = true; return false; }
  }
  return false;
}

async function loop(e: MarketingWalkEnv, client: string,
  period: string): Promise<Walked> {
  const w: MarketingWalk = { skipped: false, ran: [], stopped: [],
    waiting: [], boundReached: false };
  const { ports, options } = e;
  for (;;) {
    const v = await marketingReadView(ports, ports.store, client, period);
    if (!v.ok) return failClosed(e, client, period, v.message);
    const trig = await marketingTriggers(ports.store, v.view);
    const s = marketingStepsOf(v.view, trig);
    if (!s.ok) return failClosed(e, client, period, s.message);
    w.waiting = s.steps.filter((x) => !isAgent(x));
    // the client's own choice to let the expert decide, asked first
    const ex = await marketingExpertApprovals(ports, v.view, w.waiting);
    w.held = ex.held;
    if (ex.approved > 0) continue;
    const todo = (options.order ?? ((x) => [...x]))(s.steps.filter(isAgent));
    if (!await takeOne(e, v.view, todo, w)) return marketingOk({ walk: w });
  }
}

/** Takes the client's run lease, walks, and gives the lease back. */
export async function marketingWalk(e: MarketingWalkEnv, client: string,
  period: string): Promise<Walked> {
  // One lease holder for each walk: the same owner renews, so two walks
  // of one orchestrator at once would both be let in.
  const holder = `${e.owner}:${crypto.randomUUID()}`;
  const lease = await e.ports.store.acquireRunLease(e.deps.run, client,
    { owner: holder, ttlSeconds: e.options.leaseSeconds ?? 300,
      purpose: "orchestrator" });
  if (!lease.ok) {
    return lease.code === "lease-held" ? marketingOk({ walk: { skipped:
      true, ran: [], stopped: [], waiting: [], boundReached: false } })
      : marketingRefuse("store-failed", lease.message);
  }
  try {
    return await loop(e, client, period);
  } finally {
    await e.ports.store.releaseRunLease(e.deps.run, client,
      { owner: holder, purpose: "orchestrator" });
  }
}
