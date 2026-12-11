// The capacity view: from the effort record and the hot list, what each
// agent has done in this period and the last, what is open on it now,
// and a flag where its open tasks are over twice what it finishes in an
// ordinary period. The host's own view; no agent writes any of it.
import type {
  MarketingAgentId, MarketingEffortRow, MarketingEffortSum,
} from "@payroll/contract";
import { marketingHotList } from "./hot-list";
import type { MarketingToolEnv } from "./toolhost-types";

/** The agents who may read the view: the operations manager. */
export const MARKETING_CAPACITY_READERS: readonly MarketingAgentId[] =
  ["operations-manager"];

/** Open tasks over this many times the usual finished a period are
 * flagged. */
export const MARKETING_CAPACITY_RATIO = 2;

/** One agent's line. */
export type MarketingCapacityRow = {
  agent: string; current: MarketingEffortSum; last: MarketingEffortSum;
  open: number; blocked: number;
  /** Tasks finished in an ordinary period, over the periods booked. */
  average: number; flag: boolean;
};

const none = (): MarketingEffortSum => ({ tasks: 0, runs: 0, cost: 0 });

/** The month before `YYYY-MM`. */
export function marketingPeriodBefore(period: string): string {
  const [y, m] = period.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

function sumOf(rows: MarketingEffortRow[]): MarketingEffortSum {
  return rows.reduce((s, r) => ({ tasks: s.tasks + 1,
    runs: s.runs + r.runs, cost: s.cost + r.cost }), none());
}

/** The view over the rows and the open tasks `open` of each agent
 * (all, and the blocked among them). The flag needs a history: an
 * agent that has finished nothing is not flagged, only shown. */
export function marketingCapacityRows(all: MarketingEffortRow[],
  period: string, open: Map<string, { open: number; blocked: number }>):
  MarketingCapacityRow[] {
  const before = marketingPeriodBefore(period);
  const periods = Math.max(1, new Set(all.map((r) => r.period)).size);
  const agents = new Set([...all.map((r) => r.agent as string),
    ...open.keys()]);
  return [...agents].sort().map((agent) => {
    const mine = all.filter((r) => r.agent === agent);
    const o = open.get(agent) ?? { open: 0, blocked: 0 };
    return { agent, ...o, average: mine.length / periods,
      current: sumOf(mine.filter((r) => r.period === period)),
      last: sumOf(mine.filter((r) => r.period === before)),
      flag: mine.length > 0
        && o.open * periods > MARKETING_CAPACITY_RATIO * mine.length };
  });
}

/** The capacity view of the caller's client, for the task's period or
 * the one asked. Null where the record or the tasks cannot be read. */
export async function marketingCapacityView(env: MarketingToolEnv,
  period?: string) {
  const { client } = env.run;
  const [l, hot] = await Promise.all([
    env.ports.store.list(client, "effort"),
    marketingHotList(env.ports.store, [client])]);
  if (!l.ok || !hot.ok || hot.unread.length > 0) return null;
  const open = new Map<string, { open: number; blocked: number }>();
  for (const r of hot.rows) {
    const o = open.get(r.agent) ?? { open: 0, blocked: 0 };
    open.set(r.agent, { open: o.open + 1,
      blocked: o.blocked + Number(r.state === "blocked") });
  }
  const p = period ?? env.run.task.period;
  return { period: p, last: marketingPeriodBefore(p),
    flagWhen: `open tasks over ${MARKETING_CAPACITY_RATIO} times the `
      + "average finished in a period",
    rows: marketingCapacityRows(l.records.map((x) => x.record), p, open) };
}
