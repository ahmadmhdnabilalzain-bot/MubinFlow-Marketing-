// The agents' runs in order, what ran beside what, the tools each
// called and what was refused.
import type { HostKit } from "../kit";
import { no, yes, type Result } from "./common";
import type { CostView, LookRow, TaskRow } from "./types";

const T = (s: string | undefined) => (s ? Date.parse(s) : NaN);

function overlap(a: TaskRow, b: TaskRow): boolean {
  const [s1, e1, s2, e2] = [T(a.startedAt), T(a.endedAt), T(b.startedAt),
    T(b.endedAt)];
  if ([s1, e1, s2, e2].some(Number.isNaN)) return false;
  return s1 < e2 && s2 < e1;
}

/** Every task of a client, in order of making, with its runs. */
export async function tasksOf(k: HostKit, client: string):
  Promise<Result<{ tasks: TaskRow[]; cost: CostView }>> {
  const { store } = k.ports;
  const [t, r, c] = await Promise.all([store.list(client, "task"),
    store.list(client, "agent-run"), store.list(client, "cost-entry")]);
  if (!t.ok) return no(t.code, t.message);
  if (!r.ok) return no(r.code, r.message);
  const runs = r.records.map((x) => x.record);
  const rows: TaskRow[] = t.records.map((x) => x.record)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((task) => {
      const mine = runs.filter((u) => u.task === task.id)
        .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
      const notes = k.notes(client, task.id);
      const tools = notes.flatMap((n) => n.tools);
      const ended = mine.map((u) => u.endedAt).filter(Boolean).sort().at(-1);
      return { id: task.id, agent: task.agent, artifact: task.artifact,
        step: task.step, version: task.version, state: task.state,
        todo: task.todo, createdAt: task.createdAt,
        ...(task.blockedReason ? { blockedReason: task.blockedReason }
          : {}),
        ...(mine[0] ? { startedAt: mine[0].startedAt } : {}),
        ...(ended ? { endedAt: ended } : {}),
        costMicros: mine.reduce((s, u) => s + Number(u.actualCost), 0),
        notes, calls: tools.length,
        refused: tools.filter((x) => !x.accepted).length, beside: [] };
    });
  for (const a of rows) {
    a.beside = rows.filter((b) => b.id !== a.id && overlap(a, b))
      .map((b) => b.id);
  }
  const byAgent = new Map<string, { micros: number; runs: number }>();
  for (const u of runs) {
    const x = byAgent.get(u.agent) ?? { micros: 0, runs: 0 };
    byAgent.set(u.agent, { micros: x.micros + Number(u.actualCost),
      runs: x.runs + 1 });
  }
  const entries = c.ok ? c.records.map((x) => x.record) : [];
  return yes({ tasks: rows, cost: {
    runsMicros: runs.reduce((s, u) => s + Number(u.actualCost), 0),
    entries: entries.length,
    entriesAed: entries.reduce((s, e) => s + Number(e.costAed), 0),
    byAgent: [...byAgent].map(([agent, v]) => ({ agent, ...v }))
      .sort((a, b) => b.micros - a.micros) } });
}

/** The looks at pages, with the pictures each one kept. */
export async function looksOf(k: HostKit, client: string,
  tasks: TaskRow[]): Promise<Result<LookRow[]>> {
  const l = await k.ports.store.list(client, "site-look");
  if (!l.ok) return no(l.code, l.message);
  const kept = new Map<string, string[]>();
  for (const t of tasks) {
    for (const n of t.notes) {
      for (const c of n.tools) {
        if (c.look !== undefined) kept.set(`${t.id}/${c.look}`,
          c.pictures ?? []);
      }
    }
  }
  return yes(l.records.map((x) => x.record)
    .sort((a, b) => a.at.localeCompare(b.at)).map((x) => ({
      task: x.task, n: x.n, address: x.address, view: x.view,
      whose: x.whose, at: x.at,
      pictures: kept.get(`${x.task}/${x.n}`) ?? [] })));
}
