// How an action's turn ends: stored in one step, then audited and the
// right person told. One path for every ending, so none is forgotten.
import type { MarketingAction } from "@payroll/contract";
import { marketingWorkerAnswer } from "./worker-answer";
import {
  marketingWorkerSettle, type MarketingWorkerWrites,
} from "./worker-store";
import {
  marketingWorkerAudit, marketingWorkerTell, marketingWorkerWhom,
  type MarketingWorkerDeps,
} from "./worker-tell";

/** How a turn ended. */
export type MarketingWorkerOutcome =
  | "done" | "awaiting-holder" | "put-back" | "held" | "refused"
  | "lost";

/** What one action came to in a run. */
export type MarketingWorkerResult = {
  client: string; action: string; outcome: MarketingWorkerOutcome;
  code?: string;
};

/** Everything a run knows while it ends an action's turn. */
export type MarketingWorkerCtx = {
  deps: MarketingWorkerDeps; now: string; owner: string;
  retryMinutes: readonly number[];
};

type Lease = { action: MarketingAction; version: number };
type Ending = {
  outcome: Exclude<MarketingWorkerOutcome, "lost">; code?: string;
  attempts?: number; answer?: unknown; dueAt?: string;
  writes?: MarketingWorkerWrites;
  persons?: readonly ("client" | "operator")[]; tell?: boolean;
};

const STATE = { done: "done", "awaiting-holder": "held", "put-back":
  "stored", held: "held", refused: "refused" } as const;

/** Ends a turn: store, audit, tell. A lost lease writes nothing. */
export async function marketingWorkerFinish(
  c: MarketingWorkerCtx, lease: Lease, e: Ending,
): Promise<MarketingWorkerResult> {
  const a = lease.action;
  const base = { client: a.client, action: a.id };
  const answer = { at: c.now, outcome: e.outcome,
    ...(e.code ? { code: e.code } : {}),
    ...(e.answer === undefined ? {}
      : { answer: marketingWorkerAnswer(e.answer) }) };
  const stored = await marketingWorkerSettle(c.deps, a.client, lease,
    { state: STATE[e.outcome], attempts: e.attempts ?? a.attempts, answer,
      ...(e.dueAt ? { dueAt: e.dueAt } : {}) }, e.writes);
  if (!stored) return { ...base, outcome: "lost" };
  if (e.outcome !== "put-back") {
    await marketingWorkerAudit(c.deps, a.client, a, c.now);
  }
  const code = e.code ?? e.outcome;
  if (e.outcome === "awaiting-holder" || e.tell) {
    await marketingWorkerTell(c.deps, a.client, c.owner, a, code,
      marketingWorkerWhom(code, e.persons));
  }
  return { ...base, outcome: e.outcome, ...(e.code ? { code: e.code } : {}) };
}
