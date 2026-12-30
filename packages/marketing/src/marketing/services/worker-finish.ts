// How an action's turn ends: stored in one step, then audited and the
// right person told. One path for every ending, so none is forgotten.
// An ending that cannot be audited says the entry is owed.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingAction } from "@payroll/contract";
import { marketingHeldAlarm } from "./talks-held";
import { marketingWorkerAnswer } from "./worker-answer";
import {
  marketingWorkerSettle, type MarketingWorkerReserve,
  type MarketingWorkerWrites,
} from "./worker-store";
import {
  marketingWorkerAudit, marketingWorkerTell, marketingWorkerWhom,
  type MarketingWorkerDeps,
} from "./worker-tell";

/** How a turn ended. */
export type MarketingWorkerOutcome =
  | "done" | "awaiting-holder" | "put-back" | "held" | "refused"
  | "expired" | "lost";

/** What one action came to in a run. */
export type MarketingWorkerResult = {
  client: string; action: string; outcome: MarketingWorkerOutcome;
  code?: string;
};

/** Everything a run knows while it ends an action's turn. */
export type MarketingWorkerCtx = {
  deps: MarketingWorkerDeps; now: string; owner: string;
  retryMinutes: readonly number[];
  /** Who holds the client's run, and for how long at a time. */
  lock: { owner: string; ttlSeconds: number };
};

type Lease = { action: MarketingAction; version: number };
/** How an action's turn is to end. */
export type MarketingWorkerEnding = {
  outcome: Exclude<MarketingWorkerOutcome, "lost">; code?: string;
  attempts?: number; answer?: unknown; dueAt?: string;
  writes?: MarketingWorkerWrites; giving?: MarketingWorkerReserve;
  persons?: readonly ("client" | "operator")[]; tell?: boolean;
  from?: MarketingAction["state"];
  item?: MarketingAction["item"]; keep?: Record<string, string>;
};

const STATE = { done: "done", "awaiting-holder": "awaiting-holder", "put-back":
  "stored", held: "held", refused: "refused", expired: "cancelled",
} as const;
const AUDITED = ["done", "awaiting-holder", "held", "refused", "expired"];

/** A post's send that ends unmade: one row says why, so no post waits
 * with nobody knowing. */
const UNSENT = ["held", "refused", "expired"];

export async function marketingUnsentRow(
  store: MarketingWorkerDeps["store"], a: MarketingAction, code: string,
  at: string) {
  if (!await marketingHeldAlarm(store, a.client, `send ${a.id}`,
    "a post of yours", `A post was not sent at its date (${code}). Take `
    + "it up: put right what stopped it, or agree a new date with the "
    + "client.", at, "run", HELD_TO)) {
    throw new Error(`action ${a.id}: not sent, and nobody was told`);
  }
}

const codeOf = (a: MarketingAction) =>
  (a.answerData as { code?: unknown } | null)?.code;

/** Ends a turn: store, audit, tell. A lost lease writes nothing. A hold
 * that repeats its reason is neither audited nor told again. */
export async function marketingWorkerFinish(
  c: MarketingWorkerCtx, lease: Lease, e: MarketingWorkerEnding,
): Promise<MarketingWorkerResult> {
  const a = lease.action;
  const base = { client: a.client, action: a.id };
  const again = e.outcome === "held" && e.code !== undefined
    && codeOf(a) === e.code;
  const audited = AUDITED.includes(e.outcome) && !again;
  const answer = { at: c.now, outcome: e.outcome,
    ...(e.code ? { code: e.code } : {}),
    ...(audited ? { auditOwed: true } : {}),
    ...(e.answer === undefined ? {}
      : { answer: marketingWorkerAnswer(e.answer, e.keep) }) };
  const stored = await marketingWorkerSettle(c.deps, a.client, lease,
    { state: STATE[e.outcome], attempts: e.attempts ?? a.attempts, answer,
      ...(e.dueAt ? { dueAt: e.dueAt } : {}),
      ...(e.outcome === "awaiting-holder" ? { awaitingSince: c.now } : {}),
      ...(e.item ? { item: e.item } : {}),
    }, e.writes,
    e.from ?? "leased", e.giving);
  if (!stored) return { ...base, outcome: "lost" };
  if (audited) await marketingWorkerSettleAudit(c, lease, answer);
  const code = e.code ?? e.outcome;
  if (!again && (e.outcome === "awaiting-holder" || e.tell)) {
    await marketingWorkerTell(c.deps, a.client, c.owner, a, code,
      marketingWorkerWhom(code, e.persons));
  }
  if (!again && UNSENT.includes(e.outcome) && a.payload.type === "post") {
    await marketingUnsentRow(c.deps.store, a, code, c.now);
  }
  return { ...base, outcome: e.outcome, ...(e.code ? { code: e.code } : {}) };
}

/** Writes the entry the turn owes and clears the debt; if the entry
 * cannot be written the debt stays on the action for the next run. */
export async function marketingWorkerSettleAudit(
  c: MarketingWorkerCtx, lease: Lease, answer: Record<string, unknown>,
): Promise<void> {
  const a = lease.action;
  if (!await marketingWorkerAudit(c.deps, a.client, a, c.now,
    String(answer["outcome"]))) return;
  const g = await c.deps.store.get(a.client, "action", a.id);
  if (!g.ok) return;
  const { auditOwed: _o, ...paid } = answer;
  await c.deps.store.replace(a.client, "action", { ...g.record,
    answerData: paid as never }, g.version);
}
