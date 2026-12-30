// A task whose seat was not reached (silent, held, or our key refused)
// has had no run: nothing is kept or counted and it waits queued for the
// next walk. The team has one row at the third silence, at once for a
// refused key, closed by the answer.
import type { MarketingTask } from "@payroll/contract";
import type { MarketingOrchestratorPorts } from "./orchestrator";
import { marketingStandingRow } from "./standing-row";
import { marketingHeldOver } from "./talks-held";

type Ports = MarketingOrchestratorPorts;
const TOLD_AT = 3;
// one row for the client: a row of its own for each task would be handed
// up as a task, whose silent seat would file the next
const SUBJECT = "seat quiet";

async function saved(p: Ports, client: string, id: string,
  change: (t: MarketingTask) => MarketingTask) {
  const got = await p.store.get(client, "task", id);
  if (!got.ok) return false;
  return (await p.store.replace(client, "task", change(got.record),
    got.version)).ok;
}

/** Puts the task back and tells the team where it is due. */
export async function marketingSeatUnheard(p: Ports, task: MarketingTask,
  fault: unknown, at: string): Promise<boolean> {
  const f = fault as { account?: unknown; held?: unknown } | null;
  const key = f?.account === true;
  const silences = (task.silences ?? 0) + (f?.held ? 0 : 1);
  const back = await saved(p, task.client, task.id, (t) => ({ ...t,
    state: "queued" as const, ...silences ? { silences } : {} }));
  if (!back || (!key && silences < TOLD_AT)) return back;
  return await marketingStandingRow(p.store, task.client, {
    subject: SUBJECT, what: "your work",
    head: key ? `our key or credit was refused asking ${task.agent}.`
      : `${task.agent} has not answered ${silences} times.`,
    why: "The work waits and is asked again by itself." }, at)
    !== "failed";
}

/** A seat answered: the task's count goes and the row closes. */
export async function marketingSeatHeard(p: Ports, task: MarketingTask,
  at: string) {
  await saved(p, task.client, task.id,
    ({ silences: _s, ...rest }) => rest);
  if (!await marketingHeldOver(p.store, task.client, SUBJECT,
    "the seat answered", at)) {
    console.error(`the row of task ${task.id} was not closed`);
  }
}
