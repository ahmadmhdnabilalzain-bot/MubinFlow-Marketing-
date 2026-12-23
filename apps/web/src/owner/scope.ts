// A report's range and filters, read from the address and applied to
// the facts before any dataset is made from them.
import type { CostFact, Facts, OrderFact, RunFact, SupportFact,
  TaskFact }
  from "./facts";
import type { Filters } from "./model";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[A-Za-z0-9._-]{1,100}$/;

type Q = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined): string | undefined =>
  (Array.isArray(v) ? v[0] : v) || undefined;

/** The filters an address names; anything odd is left out. */
export function filtersOf(q: Q): Filters {
  const f: Filters = {};
  const from = one(q.from), to = one(q.to);
  if (from && DAY.test(from)) f.from = from;
  if (to && DAY.test(to)) f.to = to;
  for (const k of ["client", "agent", "state", "id"] as const) {
    const v = one(q[k]);
    if (v && ID.test(v)) f[k] = v;
  }
  return f;
}

export const queryOf = (f: Filters): string => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v) p.set(k, v);
  return p.toString();
};

const inRange = (day: string, f: Filters): boolean => {
  const d = day.slice(0, 10);
  return (!f.from || d >= f.from) && (!f.to || d <= f.to);
};

/** The facts inside the range and the filters. Records with a day are
 * cut by it; clients, orders and runs by their client, agent, state. */
export function scoped(x: Facts, f: Filters): Facts {
  const mine = (c: string) => !f.client || c === f.client;
  const orders = x.orders.filter((o: OrderFact) => mine(o.client)
    && inRange(o.start, f) && (!f.state || o.state === f.state));
  const runs = x.runs.filter((r: RunFact) => mine(r.client)
    && inRange(r.day, f) && (!f.agent || r.agent === f.agent));
  const costs = x.costs.filter((c: CostFact) => mine(c.client)
    && inRange(c.day, f) && (!f.agent || c.agent === f.agent));
  const tasks = x.tasks.filter((t: TaskFact) => mine(t.client)
    && inRange(t.createdAt, f) && (!f.agent || t.agent === f.agent));
  const support = x.support.filter((s: SupportFact) => mine(s.client)
    && inRange(s.at, f) && (!f.state || s.state === f.state));
  const entries = (x.entries ?? []).filter((e) => mine(e.client)
    && inRange(e.at, f));
  const decisions = (x.decisions ?? []).filter((d) => mine(d.client)
    && inRange(d.at, f));
  const inbox = (x.inbox ?? []).filter((i) => mine(i.client)
    && inRange(i.at, f));
  return { ...x, orders, runs, costs, tasks, support, entries, decisions,
    inbox,
    clients: x.clients.filter((c) => mine(c.client)),
    standing: x.standing.filter((s) => mine(s.client)) };
}
