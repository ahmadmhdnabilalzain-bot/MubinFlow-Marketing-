// The orchestrator: for one client and period it reads the facts, asks
// the engine for the open steps, makes one task for each step an agent
// takes and runs the agent through the Runner with the tool host. It
// stops at every step that waits for a person. It holds no rule.
import { MarketingClientId, MarketingPeriod } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { z } from "zod";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingWorkerCapability,
} from "../ports";
import {
  marketingDoor, marketingKeyedId, marketingRefuseInternal,
  marketingSafely,
} from "./common";
import type { MarketingMeter } from "./meter";
import { marketingReadView } from "./orchestrator-facts";
import { marketingRunStep } from "./orchestrator-run";
import {
  marketingStepsOf, marketingTriggers, type MarketingTriggerSources,
} from "./orchestrator-steps";
import type { MarketingToolHostFactory } from "./toolhost";

/** Why the orchestrator refused. */
export type MarketingOrchestratorCode =
  | "bad-input" | "card-number-refused" | "facts-unreadable"
  | "store-failed" | "internal-error";

/** The ports the orchestrator is built over, and nothing else. */
export type MarketingOrchestratorPorts = Pick<MarketingPorts,
  "store" | "clock" | "audit" | "notify" | "runner">;

/** What it is given besides ports. */
export type MarketingOrchestratorDeps = {
  worker: MarketingWorkerCapability; tools: MarketingToolHostFactory;
  meter: Pick<MarketingMeter, "mayAttempt" | "recordCost">;
  carriesArabic: (body: unknown) => boolean;
};

/** Its own choices. */
export type MarketingOrchestratorOptions = MarketingTriggerSources & {
  /** Who holds the run lease; a fresh id if unset. */
  owner?: string;
  /** Most runs for one client and period; 100 if unset. */
  maxRuns?: number; leaseSeconds?: number;
  /** Which of the steps open now to take first; the first if unset. */
  order?: (steps: readonly MarketingStep[]) => MarketingStep[];
};

/** What one walk did. */
export type MarketingWalk = {
  skipped: boolean;
  ran: { task: string; step: string; artifact: string; agent: string;
    state: string }[];
  stopped: { task: string; why: string }[];
  waiting: MarketingStep[]; boundReached: boolean;
};

const In = z.object({ client: MarketingClientId, period: MarketingPeriod });
const isAgent = (s: MarketingStep) => s.by !== "person" && s.by !== "client";

/** Makes the orchestrator over the ports it needs. */
export function marketingOrchestrator(ports: MarketingOrchestratorPorts,
  deps: MarketingOrchestratorDeps,
  options: MarketingOrchestratorOptions = {}) {
  const owner = options.owner ?? crypto.randomUUID();
  const max = options.maxRuns ?? 100;
  const walk = async (client: string, period: string):
    Promise<MarketingAnswer<{ walk: MarketingWalk },
      MarketingOrchestratorCode>> => {
    const lease = await ports.store.acquireRunLease(deps.worker, client,
      { owner, ttlSeconds: options.leaseSeconds ?? 300 });
    if (!lease.ok) {
      return lease.code === "lease-held" ? marketingOk({ walk: { skipped:
        true, ran: [], stopped: [], waiting: [], boundReached: false } })
        : marketingRefuse("store-failed", lease.message);
    }
    try {
      return await loop(client, period);
    } finally {
      await ports.store.releaseRunLease(deps.worker, client, { owner });
    }
  };
  const loop = async (client: string, period: string):
    Promise<MarketingAnswer<{ walk: MarketingWalk },
      MarketingOrchestratorCode>> => {
    const w: MarketingWalk = { skipped: false, ran: [], stopped: [],
      waiting: [], boundReached: false };
    for (;;) {
      const v = await marketingReadView(ports, ports.store, client, period);
      if (!v.ok) return failClosed(client, period, v.message);
      const trig = await marketingTriggers(ports.store, v.view, options);
      const s = marketingStepsOf(v.view, trig, deps.carriesArabic);
      if (!s.ok) return failClosed(client, period, s.message);
      w.waiting = s.steps.filter((x) => !isAgent(x));
      const todo = (options.order ?? ((x) => [...x]))(
        s.steps.filter(isAgent));
      const done = await takeOne(client, v.view, todo, w, max);
      if (!done) return marketingOk({ walk: w });
    }
  };
  const takeOne = async (client: string, view: Parameters<
    typeof marketingRunStep>[2], todo: MarketingStep[], w: MarketingWalk,
  limit: number): Promise<boolean> => {
    for (const step of todo) {
      const r = await marketingRunStep(ports, deps, view, step, w, limit);
      if (r === "ran") return true;
      if (r === "bound") { w.boundReached = true; return false; }
    }
    return false;
  };
  const failClosed = async (client: string, period: string,
    message: string) => {
    await ports.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: [marketingKeyedId("facts",
        client, period)], idempotencyKey: `facts-${client}-${period}` });
    return marketingRefuse("facts-unreadable" as const, message);
  };
  return {
    /** Walks one client and period until every step open waits for a
     * person, or is stopped; a client another orchestrator holds is
     * skipped. */
    runClient: async (input: unknown) => {
      const p = marketingDoor(In, input);
      if (!p.ok) return p;
      return marketingSafely(() => walk(p.value.client, p.value.period),
        marketingRefuseInternal);
    },
  };
}

/** The orchestrator as made. */
export type MarketingOrchestrator =
  ReturnType<typeof marketingOrchestrator>;
