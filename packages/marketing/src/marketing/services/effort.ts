// The effort record: when a task is marked done the host books one
// row for it, from the task and the runs it already recorded. No agent
// writes it. A replay finds the row and writes nothing more. A cancelled task
// books nothing.
import type {
  MarketingAgentId, MarketingEffortKind, MarketingEffortRow,
  MarketingEffortSum, MarketingTask,
} from "@payroll/contract";
import type { MarketingToolEnv } from "./toolhost-types";

/** The kind of a task, from its artifact and step. */
export function marketingEffortKind(t: MarketingTask):
  MarketingEffortKind {
  if (t.artifact === "escalation") return "escalation";
  const a: string = t.artifact;
  if (a === "meeting" || a === "consult") return a;
  if (t.step === "review") return "review";
  return t.step === "sign-off" ? "sign-off" : "work";
}

/** The source of a task: its first source document, or null. */
function jobRefOf(t: MarketingTask): string | null {
  const r = t.builtFrom[0];
  return r === undefined ? null : `${r.artifact}@${r.version}`;
}

/** The job a task is booked under. A consult task takes the one its
 * question named, else its asker's. */
async function jobOf(env: MarketingToolEnv, t: MarketingTask):
  Promise<string | null> {
  if (t.artifact !== "consult" || t.key === undefined) return jobRefOf(t);
  const { store } = env.ports;
  const c = await store.get(t.client, "consult", t.key);
  if (c.ok && c.record.jobRef !== undefined) return c.record.jobRef;
  const a = c.ok ? await store.get(t.client, "task", c.record.askerTask)
    : null;
  return a?.ok ? jobRefOf(a.record) : jobRefOf(t);
}

/** Books the row of a task that has just been marked done. The same
 * task books once: the store refuses a second row under its key. */
export async function marketingEffortBook(env: MarketingToolEnv,
  t: MarketingTask): Promise<boolean> {
  const { ports } = env;
  if (t.state !== "done") return false;
  const [runs, now, job] = await Promise.all([
    ports.store.list(t.client, "agent-run", (r) => r.task === t.id),
    ports.clock.now(), jobOf(env, t)]);
  if (!runs.ok || !now.ok) return false;
  const rs = runs.records.map((x) => x.record);
  const starts = rs.map((r) => r.startedAt).sort();
  const row: MarketingEffortRow = { client: t.client, task: t.id,
    agent: t.agent, artifact: t.artifact, kind: marketingEffortKind(t),
    jobRef: job, period: t.period, runs: rs.length,
    cost: rs.reduce((n, r) => n + r.actualCost, 0),
    startedAt: starts[0] ?? t.createdAt, endedAt: now.instant };
  const w = await ports.store.create(t.client, "effort", row);
  return w.ok || w.code === "exists";
}

/** One group of a view: its key and its sums. */
export type MarketingEffortGroup = { key: string } & MarketingEffortSum;

const add = (s: MarketingEffortSum, r: MarketingEffortRow) => ({
  tasks: s.tasks + 1, runs: s.runs + r.runs, cost: s.cost + r.cost });

function sumBy(rows: MarketingEffortRow[],
  key: (r: MarketingEffortRow) => string): MarketingEffortGroup[] {
  const m = new Map<string, MarketingEffortSum>();
  for (const r of rows) {
    m.set(key(r), add(m.get(key(r)) ?? { tasks: 0, runs: 0, cost: 0 }, r));
  }
  return [...m].sort(([a], [b]) => a < b ? -1 : 1)
    .map(([k, v]) => ({ key: k, ...v }));
}

/** The view: the rows of a period (all periods if none) summed by
 * client, by agent and by kind, and in all. The sums equal the rows. */
export function marketingEffortSums(all: MarketingEffortRow[],
  period?: string) {
  const rows = all.filter((r) => period === undefined
    || r.period === period);
  return { period: period ?? null, rows: rows.length,
    total: sumBy(rows, () => "all")[0] ?? { key: "all", tasks: 0,
      runs: 0, cost: 0 },
    byClient: sumBy(rows, (r) => r.client),
    byAgent: sumBy(rows, (r) => r.agent),
    byKind: sumBy(rows, (r) => r.kind) };
}

/** The agents who may read the view: those who plan the work. */
export const MARKETING_EFFORT_READERS: readonly MarketingAgentId[] =
  ["operations-manager", "project-manager", "account-manager"];

/** The effort view of the caller's client, for a period. */
export async function marketingEffortView(env: MarketingToolEnv,
  period?: string) {
  const l = await env.ports.store.list(env.run.client, "effort");
  if (!l.ok) return null;
  return marketingEffortSums(l.records.map((r) => r.record), period);
}
