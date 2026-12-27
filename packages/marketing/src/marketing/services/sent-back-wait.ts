// A maker of a returned post whose run ended with nothing handed in is
// asked again by the standing rule, for as long as it takes, and the
// account manager has one row all that time.
import type { MarketingAgentRun, MarketingTask } from "@payroll/contract";
import { marketingClientRow } from "./consent-row";
import type { MarketingStore, MarketingStoreOps } from "../ports";

/** Minutes after a run that ended: twice at once, then ever longer,
 * the last repeating. */
const WAIT_MINUTES = [0, 0, 10, 60, 360];

/** The change that sent this task's own document back with its post. */
async function sentBack(tx: MarketingStoreOps, client: string,
  task: MarketingTask) {
  if (task.step !== "submit") return undefined;
  const l = await tx.list(client, "client-change", (c) =>
    c.about.type === "piece" && !!c.about.returned?.some((r) =>
      r.artifact === task.artifact && r.version === task.version
      && r.key === task.key));
  return l.ok ? l.records.at(-1)?.record : undefined;
}

const nameOf = (artifact: string) => artifact.replace("-deliverable", "");

/** `due`: run it now; `waits`: not yet. Undefined where the task is no
 * ended run of a returned post's maker. */
export async function marketingSentBackWait(tx: MarketingStoreOps,
  client: string, task: MarketingTask,
  runs: readonly MarketingAgentRun[], now: string):
  Promise<"due" | "waits" | undefined> {
  const ended = task.state === "done" || task.state === "failed"
    || (task.state === "blocked" && task.blockedReason !== "consult");
  if (!ended || !runs.length) return undefined;
  const change = await sentBack(tx, client, task);
  if (!change) return undefined;
  const what = nameOf(task.artifact);
  const told = await marketingClientRow(tx as MarketingStore, client,
    `maker ${change.id} ${task.artifact}`, `The ${what} is not signed: `
    + "its maker ended a run with nothing handed in, and is asked again.",
    now);
  if (!told) throw new Error("the account manager could not be told");
  const wait = WAIT_MINUTES[Math.min(runs.length, WAIT_MINUTES.length) - 1]!;
  const last = Math.max(...runs.map((r) => Date.parse(r.endedAt
    ?? r.startedAt)));
  return Date.parse(now) >= last + wait * 60_000 ? "due" : "waits";
}
