// The orchestrator: for one client and period it reads the facts, asks
// the engine for the open steps, makes one task for each step an agent
// takes and runs the agent through the Runner with the tool host. It
// stops at every step that waits for a person. It holds no rule.
import { marketingWakeClient } from "./talks-ask";
import { MarketingClientId, MarketingPeriod } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { z } from "zod";
import {
  marketingOk, marketingRefuse, type MarketingPorts,
  type MarketingRunCapability,
} from "../ports";
import {
  marketingDoor, marketingRefuseInternal, marketingSafely,
} from "./common";
import type { MarketingJudged } from "./judge-loop";
import type { MarketingLessonStore } from "./lesson-store";
import type { MarketingMeter } from "./meter";
import {
  marketingCollect, marketingWalk, type MarketingWalkEnv,
} from "./orchestrator-walk";
import {
  marketingTalkTurns, marketingTalkWake,
} from "./talk-turns-run";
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
  run: MarketingRunCapability;
  tools: MarketingToolHostFactory;
  meter: Pick<MarketingMeter, "mayAttempt" | "recordCost">;
  /** Asked before a step that spends; unpaid period: the step waits.
   * Unset: no payment gate (tests of other things). */
  maySpend?: (client: string, period: string) =>
    Promise<{ ok: true } | { ok: false; reason: string }>;
  /** Approved lessons shown at a task's start; none if unset. */
  lessons?: MarketingLessonStore;
  /** Judges the piece a maker has made, files the verdict and gives it
   * back, for the round asked (LEDGER 4oi). Unset: the flow does not
   * judge (paid judging is held, LEDGER 4oj); the store's gates still
   * refuse a visual piece without a passing verdict. */
  judge?: (i: { client: string; step: MarketingStep; round: number }) =>
    Promise<MarketingJudged>;
};

/** Its own choices. */
export type MarketingOrchestratorOptions = {
  /** Who holds the run lease; a fresh id if unset. */
  owner?: string;
  /** Most runs for one client and period; 100 if unset. */
  maxRuns?: number; leaseSeconds?: number;
  /** A period's own ceiling, where `maxRuns` is one turn's share. */
  periodRuns?: number;
  /** Times a failed run is tried again; 1 if unset. */
  retries?: number;
  /** Which of the steps open now to take first; the first if unset. */
  order?: (steps: readonly MarketingStep[]) => MarketingStep[];
  /** Most steps of agents run side by side; 4 if unset, 1 for one at
   * a time. Steps on one piece never run side by side. */
  parallel?: number;
  /** A bound that is reached tells the operator nothing: for a service
   * that cuts a walk short on purpose, to give another client its turn. */
  /** Only the open talks run: no step of the plan is made. */
  talksOnly?: boolean;
  quietBound?: boolean;
  /** Documents (artifact ids) the walk may take steps on; every step
   * on another document is left, and reported as left. Unset: all. */
  only?: readonly string[];
};

/** What one walk did. */
export type MarketingWalk = {
  skipped: boolean;
  ran: { task: string; step: string; artifact: string; agent: string;
    state: string; batch?: number; startedAt?: string;
    endedAt?: string }[];
  stopped: { task: string; why: string }[];
  waiting: MarketingStep[]; boundReached: boolean;
  /** Steps on documents outside `only`, none of which was taken. */
  left?: MarketingStep[];
  /** Pieces the expert could not approve for the client, and why. */
  held?: { artifact: string; version: number; key?: string | undefined;
    why: string;
    /** Every round's verdict, when the judge's loop held the piece. */
    verdicts?: readonly unknown[] }[];
};

const In = z.object({ client: MarketingClientId, period: MarketingPeriod });

/** Makes the orchestrator over the ports it needs. */
export function marketingOrchestrator(ports: MarketingOrchestratorPorts,
  deps: MarketingOrchestratorDeps,
  options: MarketingOrchestratorOptions = {}) {
  let env: MarketingWalkEnv;
  try {
    // Read once, so a getter that throws or changes cannot reach a walk.
    env = { ports, deps: { ...deps }, options: { ...options },
      owner: options.owner ?? crypto.randomUUID() };
  } catch {
    const bad = async (_input: unknown) => marketingRefuse(
      "internal-error" as const, "the options cannot be read");
    return { runClient: bad, takeUp: bad, talkTurns: bad,
      wakeTalks: bad };
  }
  return {
    /** Walks one client and period until every step open waits for a
     * person, or is stopped; a client another orchestrator holds is
     * skipped. */
    runClient: async (input: unknown) => {
      return marketingSafely(async () => {
        const p = marketingDoor(In, input);
        if (!p.ok) return p;
        return marketingWalk(env, p.value.client, p.value.period);
      }, marketingRefuseInternal);
    },
    /** Runs the talk turns that run unpaid, whatever the period. */
    talkTurns: async (client: string) => marketingSafely(async () =>
      marketingOk({ walk: await marketingTalkTurns(env, client) }),
    marketingRefuseInternal),
    /** Asks each due silent side of the client's talks once. */
    wakeTalks: async (client: string, clientAt?: string) =>
      marketingSafely(async () =>
      marketingOk({
        woken: await marketingWakeClient(env, client, clientAt) }),
    marketingRefuseInternal),
    /** Keeps the runs placed earlier and since ended, for a client
     * and period; how many were taken up. */
    takeUp: async (input: unknown) => {
      return marketingSafely(async () => {
        const p = marketingDoor(In, input);
        if (!p.ok) return p;
        const taken = await marketingCollect(env, p.value.client,
          p.value.period);
        await marketingTalkWake(env, p.value.client);
        return marketingOk({ taken });
      }, marketingRefuseInternal);
    },
  };
}

/** The orchestrator as made. */
export type MarketingOrchestrator =
  ReturnType<typeof marketingOrchestrator>;
