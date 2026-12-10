// Schedule core: the forward and backward passes of the critical path
// method on whole working days. Source read (2026-12-10): the
// `project-plan` template of this repository (task ids, days, `after`
// lists, critical path, float, buffer); the method is the standard
// one: earliest times forward, latest times back, float as the gap.
import { marketingScheduleRefuse } from "./schedule-days";
import type { MarketingScheduleRefusal } from "./schedule-days";

/** One task: its id, days of work, and the ids it follows. */
export type MarketingScheduleTask = {
  id: string;
  days: number;
  after: readonly string[];
};

/** Offsets are whole working days from day 0 of the plan; a task
 * holds days [es, ef - 1]. Float is `ls - es`. */
export type MarketingTimed = {
  id: string; days: number; es: number; ef: number;
  ls: number; lf: number; float: number;
};

/** The whole days a task holds: a milestone (0) holds none. */
export const marketingSpan = (days: number) => Math.ceil(days);

/** The tasks in an order where each follows what it needs, or a
 * refusal for an id that repeats, is unknown, or a loop. */
export function marketingOrder(tasks: readonly MarketingScheduleTask[]):
  MarketingScheduleTask[] | MarketingScheduleRefusal {
  const byId = new Map<string, MarketingScheduleTask>();
  for (const t of tasks) {
    if (typeof t.id !== "string" || t.id === ""
      || !Number.isFinite(t.days) || t.days < 0) {
      return marketingScheduleRefuse("bad-task",
        "A task needs an id and a number of days, not below zero.");
    }
    if (byId.has(t.id)) {
      return marketingScheduleRefuse("duplicate-task",
        `The task ${t.id} is listed twice.`);
    }
    byId.set(t.id, t);
  }
  const out: MarketingScheduleTask[] = [];
  const state = new Map<string, "open" | "done">();
  const visit = (t: MarketingScheduleTask): string | null => {
    if (state.get(t.id) === "done") return null;
    if (state.get(t.id) === "open") return `cycle:${t.id}`;
    state.set(t.id, "open");
    for (const a of t.after) {
      const p = byId.get(a);
      if (!p) return `unknown:${a}`;
      const bad = visit(p);
      if (bad) return bad;
    }
    state.set(t.id, "done");
    out.push(t);
    return null;
  };
  for (const t of tasks) {
    const bad = visit(t);
    if (bad?.startsWith("cycle")) {
      return marketingScheduleRefuse("cycle",
        `The tasks loop back on ${bad.slice(6)}.`);
    }
    if (bad) {
      return marketingScheduleRefuse("unknown-task",
        `A task follows ${bad.slice(8)}, which is not in the plan.`);
    }
  }
  return out;
}

/** Earliest and latest offsets for every task, with float. */
export function marketingTimes(tasks: readonly MarketingScheduleTask[]):
  { ok: true; timed: MarketingTimed[]; length: number }
  | MarketingScheduleRefusal {
  const order = marketingOrder(tasks);
  if (!Array.isArray(order)) return order;
  const es = new Map<string, number>();
  const ef = new Map<string, number>();
  for (const t of order) {
    const start = Math.max(0, ...t.after.map((a) => ef.get(a)!));
    es.set(t.id, start);
    ef.set(t.id, start + marketingSpan(t.days));
  }
  const length = Math.max(0, ...ef.values());
  const lf = new Map<string, number>();
  for (const t of [...order].reverse()) {
    const later = order.filter((s) => s.after.includes(t.id));
    lf.set(t.id, Math.min(length, ...later.map(
      (s) => lf.get(s.id)! - marketingSpan(s.days))));
  }
  const timed = order.map((t): MarketingTimed => {
    const f = lf.get(t.id)!;
    const ls = f - marketingSpan(t.days);
    return { id: t.id, days: t.days, es: es.get(t.id)!,
      ef: ef.get(t.id)!, ls, lf: f, float: ls - es.get(t.id)! };
  });
  return { ok: true, timed, length };
}
