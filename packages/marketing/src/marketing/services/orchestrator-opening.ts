// What an operator's notice is keyed by, so that one opening of a matter
// is told once however many ticks see it, and the next is told again.
import type { MarketingStore } from "../ports";
import { marketingKeyedId } from "./common";
import type { MarketingOrchestratorPorts as Ports } from "./orchestrator";
import { marketingTellOnce } from "./orchestrator-keep";
import { marketingSetTask } from "./orchestrator-tasks";

/** An opening is kept beside the read faults, under ids of its own. */
export const MARKETING_OPENING = "opening ";
const idOf = (client: string, what: string) =>
  `${MARKETING_OPENING}${marketingKeyedId("opening", client, what)}`;

/** What names the open opening of `what`: `mine` where this call begins
 * it, kept until `marketingOpeningOver`. Where the store will not say,
 * one name: one notice, not one a tick. */
export async function marketingOpening(store: MarketingStore,
  client: string, what: string, mine: string, at: string):
  Promise<string> {
  const id = idOf(client, what);
  const had = await store.get(client, "read-fault", id);
  if (had.ok) return had.record.what;
  if (had.code !== "not-found") return "unread";
  // count 1: below the count at which a read has its own row
  const made = await store.create(client, "read-fault",
    { client, id, what: mine, count: 1, since: at, at });
  return made.ok ? mine : "unread";
}

export async function marketingOpeningOver(store: MarketingStore,
  client: string, what: string): Promise<void> {
  const id = idOf(client, what);
  const had = await store.get(client, "read-fault", id);
  if (had.ok) await store.remove(client, "read-fault", id, had.version);
}

/** The failures of a task are one opening until it is stopped or done. */
export const marketingFailuresOf = (task: string) => `failures of ${task}`;

/** Blocks the task for `reason`; one already blocked for it keeps its
 * instant, which is returned: the opening of this block. */
export async function marketingBlockedSince(p: Ports, client: string,
  id: string, reason: "budget" | "payment", at: string): Promise<string> {
  const t = await p.store.get(client, "task", id);
  if (t.ok && t.record.state === "blocked"
    && t.record.blockedReason === reason && t.record.blockedAt) {
    return t.record.blockedAt;
  }
  await marketingSetTask(p.store, client, id, "blocked", { reason, at });
  return at;
}

/** A task stopped again, after more runs or later, is told again. */
export async function marketingTellStopped(p: Ports, client: string, id: string,
  at: string) {
  await marketingOpeningOver(p.store, client, marketingFailuresOf(id));
  const runs = await p.store.list(client, "agent-run",
    (x) => x.task === id);
  await marketingTellOnce(p, client, id, "stopped",
    `${runs.ok ? runs.records.length : ""} ${at}`);
}

/** The bound on runs, told once for each count of runs it is hit at. */
export async function marketingTellBound(p: Ports, client: string,
  period: string, used: number) {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice",
    refersTo: [marketingKeyedId("bound", client, period)],
    idempotencyKey: marketingKeyedId("bound-hit", client, period,
      String(used)) });
}
