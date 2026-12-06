// The facts the engine's spend rules read, built from the Store's
// records: campaigns as created, actions that spend, and the period's
// spend entries. The engine counts; this only gathers.
import { marketingGulfDate } from "../ports";
import type { MarketingWorkerFacts } from "./worker-facts";

type Answer = { at?: unknown } | null;

function doneAt(a: { answerData?: unknown; dueAt: string }): string {
  const at = (a.answerData as Answer)?.at;
  return typeof at === "string" ? at : a.dueAt;
}

/** The spend facts of the period, or nothing when no budget is set. */
export function marketingWorkerSpend(f: MarketingWorkerFacts) {
  if (f.budget === undefined) return undefined;
  const open = ["stored", "held", "leased", "done"];
  const actions = f.actions.filter((a) => a.amount !== undefined
    && open.includes(a.state)
    && (a.state !== "done"
      || marketingGulfDate(doneAt(a)).slice(0, 7) === f.period))
    .map((a) => ({ id: a.id, amount: a.amount!, state: a.state,
      payload: { type: a.payload.type },
      ...(a.platform ? { platform: a.platform } : {}),
      ...(f.newTotals[a.id] ? { newTotal: f.newTotals[a.id]! } : {}),
      ...(a.item ? { item: a.item } : {}) }));
  return { budget: f.budget, period: f.period, actions,
    campaigns: f.campaigns.map((c) => ({ id: c.id, total: c.total,
      totalEnforced: c.totalEnforced })), entries: f.entries };
}

/** The instants the platform's actions were carried out. */
export function marketingWorkerDoneAt(
  actions: readonly { platform?: string | undefined; state: string;
    answerData?: unknown; dueAt: string }[],
  platform: string,
): string[] {
  return actions.filter((a) => a.platform === platform
    && a.state === "done").map(doneAt);
}

/** When the client's last action was carried out, or nothing. */
export function marketingWorkerLastServed(
  actions: readonly { state: string; answerData?: unknown;
    dueAt: string }[],
): string | undefined {
  const done = actions.filter((a) => a.state === "done").map(doneAt);
  return done.length === 0 ? undefined : done.sort().at(-1);
}
